// サムネイル: 画像・動画・書庫の表紙が並んだ一覧を、グリッド → フィット → マソンリー → グリッドと切り替える様子
// 準備: 右パネルは閉じる
//   node cdp-record.mjs 9333 localhost:1420/ thumbs recipes/video/thumbs.mjs --screen WhiteCanvas

// D:/Pictures のソースだけ（path:Pictures）に絞ってグリッド表示にし、一覧の先頭を出しておく。
// 試験で足した W:/ren のソースの「ルートが見つかりません」の項目を外すため。
// 表示の切り替えボタンの行は、一覧を下へスクロールすると隠れ、上へスクロールしたとき（位置が実際に上へ動いたとき）にだけ戻る。
// 前に下へ流したままだと先頭でも隠れているので、少し下げてから先頭へ戻して出しておく
// 矢印の開始の位置。最後にここへ戻して、くり返し再生のつなぎ目を分からなくする（最初と最後のコマを同じにする）
const START = { x: 1000, y: 650 }

export async function prepare({ evaluate, move, sleep }) {
  await evaluate("const sl=(ms)=>new Promise(r=>setTimeout(r,ms)); for (const p of document.querySelectorAll('.tab-container--active .search-bar__pill-remove')) { p.click(); await sl(300); } await window.__TAURI_INTERNALS__.invoke('plugin:event|emit',{event:'wc:search-set-query',payload:{query:'path:Pictures'}}); await sl(1200); document.querySelectorAll('.tab-container--active .view-toggle__btn')[0]?.click(); await sl(800); const s=document.querySelector('.tab-container--active .media-grid-scroll'); if(s){ s.scrollTop=240; await sl(300); s.scrollTop=0; await sl(300); } return 1;")
  // 最初のコマから矢印が映るよう、開始の位置に置いておく
  await move(START.x, START.y)
  await sleep(1500)
}

export default async ({ evaluate, glide, click, sleep }) => {
  let cur = { ...START }
  await sleep(1200)
  // 表示をフィット → マソンリー → グリッドと切り替える（右上のボタン）
  for (const n of [1, 2, 0]) {
    const b = await evaluate(`const e=document.querySelectorAll('.tab-container--active .view-toggle__btn')[${n}]; const r=e.getBoundingClientRect(); return {x:r.left+r.width/2, y:r.top+r.height/2};`)
    await glide(cur.x, cur.y, b.x, b.y, 420)
    cur = b
    await sleep(200)
    await click(b.x, b.y)
    // 切り替えたら、矢印を少しよけて一覧を見せる
    await sleep(300)
    const away = { x: b.x - 260, y: b.y + 160 }
    await glide(cur.x, cur.y, away.x, away.y, 350)
    cur = away
    await sleep(1600)
  }
  // 開始の位置へ戻して終わる（グリッド表示・同じ位置の矢印で、最初のコマとつながる）
  await glide(cur.x, cur.y, START.x, START.y, 500)
  await sleep(400)
}
