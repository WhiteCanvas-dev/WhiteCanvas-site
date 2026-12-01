// 数十万件でも速い: マソンリー表示（7 列）の一覧をホイールで流していく様子
// 準備: 検索を外し（search-set.json に空）、masonry-columns.json で 7 列にしておく。左右のパネルは閉じる。
//   node cdp-record.mjs 9333 localhost:1420/ fast recipes/video/fast.mjs --screen WhiteCanvas
//
// スクロールバーで大きく飛ぶ操作は入れない（飛んだ先は、一覧が画像を読み込み直すまで 2 秒ほど空の枠が映り、速さが伝わらないため）

// 録画の前に一覧を一度流してサムネイルを読み込ませておき、始める位置へ戻して、見えている画像が揃うまで待つ
export async function prepare({ evaluate, sleep }) {
  await evaluate(`const s=document.querySelector('.tab-container--active .media-grid-scroll'); const sl=(ms)=>new Promise(r=>setTimeout(r,ms));
    for (let y=0; y<9000; y+=s.clientHeight*0.8) { s.scrollTop=y; await sl(300); }
    s.scrollTop=900; return 1;`)
  for (let i = 0; i < 40; i++) {
    const done = await evaluate("const s=document.querySelector('.tab-container--active .media-grid-scroll'); const r=s.getBoundingClientRect(); const imgs=[...s.querySelectorAll('img')].filter(im=>{const b=im.getBoundingClientRect(); return b.bottom>r.top && b.top<r.bottom}); return imgs.length>0 && imgs.every(im=>im.complete && im.naturalWidth>0);")
    if (done) break
    await sleep(250)
  }
  await sleep(500)
}

export default async ({ evaluate, glide, wheel, sleep }) => {
  // 先頭には試験で足した「ルートが見つかりません」の項目があるので、少し下（prepare で 900px）から始める
  const g = await evaluate("const s=document.querySelector('.tab-container--active .media-grid-scroll'); const r=s.getBoundingClientRect(); return {l:r.left,t:r.top,w:r.width,h:r.height};")
  await sleep(600)
  const cx = g.l + g.w * 0.55
  const cy = g.t + g.h * 0.5
  await glide(cx - 200, cy + 200, cx, cy, 400)
  // ホイールで何度か流す（prepare で読み込ませた範囲の中で）
  for (let burst = 0; burst < 5; burst++) {
    for (let i = 0; i < 12; i++) { await wheel(cx, cy, 120); await sleep(16) }
    await sleep(650)
  }
  await sleep(800)
}
