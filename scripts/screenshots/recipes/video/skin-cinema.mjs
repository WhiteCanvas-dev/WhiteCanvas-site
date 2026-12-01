// Skin: Cinema — 上の大きな枠で動画が流れる → 棚のカードに乗せる → 詳細画面（コンタクトシートのコマが並ぶ）→ 閉じる → 「すべて見る」
// 準備: switch-tab.json で Cinema のタブへ（Skin が外れていたら skin-apply.json で当てる）。
//       詳細画面のコマは、その動画のコンタクトシートがあるときだけ出る（棚の先頭の動画のぶんを作っておく）
//   node cdp-record.mjs 9333 localhost:1420/ skin-cinema recipes/video/skin-cinema.mjs --screen WhiteCanvas

// Skin の中で JS を動かす（sandbox の iframe なので、親のページからは触れない。ドライバの frame: "skin" を使う）
const skinEval = async (script) => (await (await fetch('http://127.0.0.1:8391/eval', {
  method: 'POST', headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ frame: 'skin', script }),
})).json()).result
// Skin の中の要素の真ん中（iframe の中の座標）。n 番目（0 から）
const centerOf = (sel, n = 0) => skinEval(`const e=document.querySelectorAll(${JSON.stringify(sel)})[${n}]; if(!e) return null; const b=e.getBoundingClientRect(); return {x:b.left+b.width/2, y:b.top+b.height/2, w:b.width, h:b.height};`)

// 詳細画面・すべて見るが開いていたら閉じて、上の枠のプレビューが流れ始めて少し進むまで待つ
// （最初の 1 枚が暗い画面にならないように。アプリはメインの窓にフォーカスがある間だけ自動のプレビューを流す）
export async function prepare({ send, sleep }) {
  await skinEval("document.querySelector('.cinema-shelf-view-back-btn')?.click(); if(document.querySelector('.cinema-detail-overlay')) document.querySelector('.cinema-detail-overlay').click(); return 1;")
  // 画面が下へスクロールされたままだと、ヒーローが隠れて棚の位置もずれるので、一番上へ戻す
  await skinEval("for (const e of [document.scrollingElement, ...document.querySelectorAll('*')]) { if (e && e.scrollTop > 0) e.scrollTop = 0 } return 1;")
  await send('Page.bringToFront')
  await sleep(500)
  for (let i = 0; i < 40; i++) {
    const t = await skinEval("const v=document.querySelector('.preview-clip__video'); return v && !v.paused ? v.currentTime : -1;")
    if (t > 1.2) break
    await sleep(250)
  }
}

export default async ({ evaluate, glide, click, sleep }) => {
  const f = await evaluate("const r=document.querySelector('.tab-container--active iframe.skin-frame').getBoundingClientRect(); return {l:r.left,t:r.top,w:r.width,h:r.height};")
  const at = (p) => ({ x: f.l + p.x, y: f.t + p.y })
  let cur = { x: f.l + f.w * 0.5, y: f.t + f.h * 0.4 }
  const go = async (p, ms = 400) => { await glide(cur.x, cur.y, p.x, p.y, ms); cur = p }

  // 1. 上の大きな枠のプレビューを見せる
  await sleep(2000)

  // 2. 「最近追加」の棚のカードに乗せる（2 枚目 → 1 枚目）
  const card1 = await centerOf('.cinema-shelf__card', 0)
  const card2 = await centerOf('.cinema-shelf__card', 1)
  await go(at(card2), 450)
  await sleep(700)
  await go(at(card1), 350)
  await sleep(800)

  // 3. 乗せたカードの「詳細」ボタンを押して、詳細画面を開く
  const btn = await centerOf('.cinema-shelf__hover-detail-btn')
  if (btn) {
    await go(at(btn), 350)
    await sleep(200)
    await click(cur.x, cur.y)
  }
  await sleep(1300)
  // コンタクトシートのコマの上を、左から右へなぞる
  const c0 = await centerOf('.cinema-detail-cs__cell', 0)
  const cells = await skinEval("return document.querySelectorAll('.cinema-detail-cs__cell').length;")
  if (c0 && cells > 1) {
    const cN = await centerOf('.cinema-detail-cs__cell', cells - 1)
    await go(at(c0), 450)
    await sleep(300)
    await go(at(cN), 1600)
    await sleep(700)
  } else {
    await sleep(2000)
  }

  // 4. 詳細画面の外側を押して閉じる（左上の暗い所）
  await go({ x: f.l + f.w * 0.04, y: f.t + f.h * 0.12 }, 450)
  await sleep(150)
  await click(cur.x, cur.y)
  await sleep(900)

  // 5. 棚の「すべて見る」を押して、一覧を出す
  const all = await centerOf('.cinema-shelf__view-all-btn', 0)
  if (all) {
    await go(at(all), 450)
    await sleep(200)
    await click(cur.x, cur.y)
  }
  await sleep(2200)
  // 矢印をよけて見せる
  await go({ x: f.l + f.w * 0.92, y: f.t + f.h * 0.92 }, 450)
  await sleep(900)
}
