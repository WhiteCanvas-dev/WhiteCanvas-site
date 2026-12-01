// Skin: CoverFlow — ホイールで高速に横へ流す → スクラバーで一気に飛ぶ → 中央をダブルクリックして専用プレーヤーで開く
// 準備: switch-tab.json で CoverFlow のタブへ（Skin が外れていたら skin-apply.json で当てる）
//   node cdp-record.mjs 9333 localhost:1420/ skin-coverflow recipes/video/skin-coverflow.mjs --screen WhiteCanvas

// 最後にプレーヤーで開くアイテムの位置（スクラバーの value = 番号 - 1）。demo のライブラリの portrait-027.jpg
const TARGET_VALUE = 1099

// Skin の中で JS を動かす（sandbox の iframe なので、親のページからは触れない。ドライバの frame: "skin" を使う）
const skinEval = async (script) => (await (await fetch('http://127.0.0.1:8391/eval', {
  method: 'POST', headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ frame: 'skin', script }),
})).json()).result

// 録画の前に、開いているプレーヤーを閉じて先頭へ戻しておく（前に流した位置が残っていると、スクラバーで飛ぶ距離が短くなる）
export async function prepare({ sleep }) {
  await skinEval("document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true})); return 1;")
  await sleep(500)
  await skinEval("const e=document.querySelector('.cf-scrubber__range'); e.value=e.min||0; e.dispatchEvent(new Event('input',{bubbles:true})); e.dispatchEvent(new Event('change',{bubbles:true})); return 1;")
  await sleep(2000)
}

export default async ({ evaluate, glide, wheel, send, sleep }) => {
  const f = await evaluate("const r=document.querySelector('.tab-container--active iframe.skin-frame').getBoundingClientRect(); return {l:r.left,t:r.top,w:r.width,h:r.height};")
  const cx = f.l + f.w * 0.5
  const cy = f.t + f.h * 0.42
  await sleep(400)
  await glide(cx + 260, cy + 260, cx, cy, 380)
  await sleep(200)
  // 1. ホイールで高速に横へ流す
  for (let i = 0; i < 18; i++) { await wheel(cx, cy, 100); await sleep(110) }
  await sleep(700)

  // 2. 下のスクラバー（input[type=range]）をつかんで、右のほうへ一気に動かす。飛んだ先が読み込まれるところまで見せる
  const s = await skinEval("const e=document.querySelector('.cf-scrubber__range'); const b=e.getBoundingClientRect(); return {l:b.left,t:b.top,w:b.width,h:b.height,v:+e.value,min:+e.min||0,max:+e.max};")
  const y = f.t + s.t + s.h / 2
  // つまみの位置（つまみの幅の半分ほど内側から始まる）
  const xAt = (v) => f.l + s.l + 8 + (s.w - 16) * ((v - s.min) / (s.max - s.min || 1))
  const x0 = xAt(s.v)
  // 最後にプレーヤーで開くアイテム（portrait-027.jpg。demo で 1,100 番目 = value 1099）の位置へ飛ぶ
  const x1 = xAt(TARGET_VALUE)
  await glide(cx, cy, x0, y, 400)
  await sleep(200)
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: x0, y, button: 'left', clickCount: 1 })
  const steps = 22
  await evaluate(`window.__wcRecGlide?.(${x0},${y},${x1},${y},${steps * 18}); return 1;`)
  for (let i = 1; i <= steps; i++) {
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x0 + (x1 - x0) * (i / steps), y, button: 'left', buttons: 1 })
    await sleep(18)
  }
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: x1, y, button: 'left', clickCount: 1 })
  // 1 画素で 1 つ近く動くので、離した位置が開きたいアイテムからずれていたら、ぴったりの位置に直す
  await sleep(300)
  await skinEval(`const e=document.querySelector('.cf-scrubber__range'); if(+e.value!==${TARGET_VALUE}){ e.value=${TARGET_VALUE}; e.dispatchEvent(new Event('input',{bubbles:true})); e.dispatchEvent(new Event('change',{bubbles:true})); } return 1;`)
  // 飛んだ先の画像が出そろうまで
  await sleep(1700)

  // 3. 中央のアイテムをダブルクリックして、専用プレーヤー（カバーフローの上に出るパネル）で開く
  await glide(x1, y, cx, cy, 450)
  await sleep(250)
  for (const n of [1, 2]) {
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: cx, y: cy, button: 'left', clickCount: n })
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: cx, y: cy, button: 'left', clickCount: n })
    await sleep(60)
  }
  // プレーヤーを見せる（矢印は邪魔にならない右下へよける）
  await sleep(600)
  await glide(cx, cy, f.l + f.w * 0.9, f.t + f.h * 0.9, 500)
  await sleep(2600)
}
