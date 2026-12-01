// コンタクトシート: 右パネルのコマを押すと、その場面から 5 秒を無音でくり返す様子（別のコマを押すと、その場面へ替わる）
// 準備: search-set.json（type:video）→ library-state.json（{"__wcShot":{"view":0,"panel":true,"cell":0}}）で
//       nature-002.mp4 を選んで右パネルを開いておく（コンタクトシートは contact-sheet-9.json で 9 枚にしてある）
//   node cdp-record.mjs 9333 localhost:1420/ contact-sheet recipes/video/contact-sheet.mjs --screen WhiteCanvas
// 書き出すときは右半分（一覧の右側と右パネル）を切り出す: encode-video.mjs --crop 50,6,50,50

export default async ({ evaluate, glide, click, sleep }) => {
  const cell = (n) => evaluate(`const c=document.querySelectorAll('.tab-container--active .scs__cell')[${n}]; if(!c) return null; const b=c.getBoundingClientRect(); return {x:b.left+b.width/2, y:b.top+b.height/2};`)
  let cur = await evaluate("const b=document.querySelector('.tab-container--active .scs').getBoundingClientRect(); return {x:b.left-250, y:b.top+60};")
  await sleep(700)
  // 左上・真ん中・右下のコマを順に押す
  for (const n of [1, 4, 8]) {
    const p = await cell(n)
    if (!p) break
    await glide(cur.x, cur.y, p.x, p.y, 420)
    cur = p
    await sleep(200)
    await click(p.x, p.y)
    await sleep(2800)
  }
}
