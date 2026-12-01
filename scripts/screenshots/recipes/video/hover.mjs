// シーンプレビュー: 一覧の動画のサムネイルにマウスを乗せると、その場で少し再生される様子（設定「マウスを乗せたときの動き」が既定のプレビュー）
// 準備: video-only.json（「動画」のボタンで動画だけにし、グリッド表示に。--vars '{"__wcView":0}'）・右パネルと左パネルを閉じる
//   node cdp-record.mjs 9333 localhost:1420/ hover recipes/video/hover.mjs --screen WhiteCanvas
// 乗せる順は CELLS（一覧の番号）。最初と最後のコマをそろえるため、矢印は START から出て START へ戻る

const START = { x: 1180, y: 1060 }
const CELLS = [4, 10, 11, 16]
const DWELL = 3200

const cellAt = (n) => `const c=document.querySelectorAll('.tab-container--active .thumbnail-cell')[${n}]; if(!c) return null; const b=c.getBoundingClientRect(); return {x:b.left+b.width*0.55, y:b.top+b.height*0.5};`

// 乗せる動画を一度読み込ませておく（最初の乗せで読み込み待ちが映らないように）
export async function prepare({ evaluate, move, sleep }) {
  for (const n of CELLS) {
    const p = await evaluate(cellAt(n))
    if (!p) continue
    await move(p.x, p.y)
    await sleep(2500)
  }
  await move(START.x, START.y)
  await sleep(1500)
}

export default async ({ evaluate, glide, sleep }) => {
  let cur = { ...START }
  await sleep(800)
  for (const n of CELLS) {
    const p = await evaluate(cellAt(n))
    if (!p) continue
    await glide(cur.x, cur.y, p.x, p.y, 550)
    cur = p
    await sleep(DWELL)
  }
  await glide(cur.x, cur.y, START.x, START.y, 600)
  await sleep(900)
}
