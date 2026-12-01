// 数十万件でも速い: マソンリー表示（7 列）の一覧をホイールで一気に流す → スクロールバーで下のほうへ飛ぶ（画像が読み込まれる）
//   → スクロールバーで先頭へ戻す。最初と最後のコマ（一覧の先頭・上の帯・矢印の位置）をそろえて、くり返し再生でつながるようにする
// 準備: search-set.json（path:Pictures。試験で足した W:/ren の「ルートが見つかりません」を外す）・masonry-columns.json（7 列）・パネルを閉じる
//   node cdp-record.mjs 9333 localhost:1420/ fast recipes/video/fast.mjs --screen WhiteCanvas
// 飛んだ先の「空の枠 → 画像が出そろう」も見せたいので、飛んだ先は読み込ませておかない（アプリを起動し直した直後に録る）

const START = { x: 1100, y: 640 }
const SCROLL = '.tab-container--active .media-grid-scroll'

// 先頭のあたりの画像を読み込ませ、上の帯を出したうえで（下げてから先頭へ戻す）、矢印を開始の位置に置く
export async function prepare({ evaluate, move, sleep }) {
  await evaluate(`const s=document.querySelector('${SCROLL}'); const sl=(ms)=>new Promise(r=>setTimeout(r,ms));
    for (let y=0; y<6000; y+=s.clientHeight*0.8) { s.scrollTop=y; await sl(300); }
    s.scrollTop=0; await sl(400); s.scrollTop=240; await sl(300); s.scrollTop=0; await sl(300); return 1;`)
  for (let i = 0; i < 40; i++) {
    const done = await evaluate(`const s=document.querySelector('${SCROLL}'); const r=s.getBoundingClientRect(); const imgs=[...s.querySelectorAll('img')].filter(im=>{const b=im.getBoundingClientRect(); return b.bottom>r.top && b.top<r.bottom}); return imgs.length>0 && imgs.every(im=>im.complete && im.naturalWidth>0);`)
    if (done) break
    await sleep(250)
  }
  await move(START.x, START.y)
  await sleep(800)
}

export default async ({ evaluate, glide, wheel, send, sleep }) => {
  let cur = { ...START }
  await sleep(900)

  // 1. ホイールで一気に流す
  for (let burst = 0; burst < 3; burst++) {
    for (let i = 0; i < 12; i++) { await wheel(cur.x, cur.y, 120); await sleep(16) }
    await sleep(450)
  }
  await sleep(300)

  // スクロールバーの位置とつまみ。上の帯が隠れる・戻ると一覧の高さが変わるので、つかむたびに測り直す
  const measure = () => evaluate(`const s=document.querySelector('${SCROLL}'); const r=s.getBoundingClientRect(); const h=s.clientHeight; const th=Math.max(20, h*h/s.scrollHeight); return {x:r.right-5, top:r.top, h, thumbY: r.top + (s.scrollTop/s.scrollHeight)*h + th/2, th};`)
  // つまみをつかんで、y0 から y1 まで動かす（矢印もページの中で同じ時間で動かす）
  let bar = await measure()
  const drag = async (y0, y1, steps = 24) => {
    await glide(cur.x, cur.y, bar.x, y0, 400)
    cur = { x: bar.x, y: y0 }
    await sleep(200)
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: bar.x, y: y0, button: 'left', clickCount: 1 })
    await evaluate(`window.__wcRecGlide?.(${bar.x},${y0},${bar.x},${y1},${steps * 18}); return 1;`)
    for (let i = 1; i <= steps; i++) {
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: bar.x, y: y0 + (y1 - y0) * (i / steps), button: 'left', buttons: 1 })
      await sleep(18)
    }
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: bar.x, y: y1, button: 'left', clickCount: 1 })
    cur = { x: bar.x, y: y1 }
  }

  // 2. スクロールバーで下のほうへ飛ぶ → 空の枠が並び、画像が読み込まれる
  await drag(bar.thumbY, bar.top + bar.h * 0.75)
  await sleep(2600)

  // 3. スクロールバーで先頭へ戻す（上の帯も戻る）
  bar = await measure()
  await drag(bar.thumbY, bar.top + 2)
  await sleep(1200)

  // 4. 矢印を開始の位置へ戻して終わる
  await glide(cur.x, cur.y, START.x, START.y, 550)
  await sleep(500)
}
