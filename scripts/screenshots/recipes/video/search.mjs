// 検索構文: 検索欄を押すと絞り込みの一覧が出て、tag: と打つとタグの候補が並び、続けて打つと絞られ、選ぶと一覧が絞られる様子
// 準備: switch-tab.json でライブラリのタブへ。右パネルは閉じる
//   node cdp-record.mjs 9333 localhost:1420/ search recipes/video/search.mjs --screen WhiteCanvas

// 検索の条件を外し、グリッド表示で一覧の先頭を出しておく
export async function prepare({ evaluate, sleep }) {
  await evaluate("const sl=(ms)=>new Promise(r=>setTimeout(r,ms)); for (const p of document.querySelectorAll('.tab-container--active .search-bar__pill-remove')) { p.click(); await sl(300); } await window.__TAURI_INTERNALS__.invoke('plugin:event|emit',{event:'wc:search-set-query',payload:{query:''}}); await sl(800); const btn=document.querySelectorAll('.tab-container--active .view-toggle__btn')[0]; btn?.click(); await sl(500); const s=document.querySelector('.tab-container--active .media-grid-scroll'); /* 先頭の段には試験で足した「ルートが見つかりません」の項目があるので、1 段ぶん下から */ if(s) s.scrollTop=320; const inp=document.querySelector('.tab-container--active .search-bar__input'); inp.blur(); return 1;")
  await sleep(1500)
}

export default async ({ evaluate, glide, click, sleep }) => {
  const box = (sel) => evaluate(`const e=document.querySelector(${JSON.stringify(sel)}); if(!e) return null; const b=e.getBoundingClientRect(); return {x:b.left+Math.min(b.width/2, 160), y:b.top+b.height/2};`)
  // 1 文字ずつ打つ（入力欄の値を入れて input を送る。日本語の変換の途中は見せない）
  const type = async (text, base = '') => {
    for (let i = 1; i <= text.length; i++) {
      await evaluate(`const inp=document.querySelector('.tab-container--active .search-bar__input'); const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set; set.call(inp, ${JSON.stringify(base)} + ${JSON.stringify(text)}.slice(0,${i})); inp.dispatchEvent(new Event('input',{bubbles:true})); return 1;`)
      await sleep(110)
    }
  }

  await sleep(600)
  // 1. 検索欄を押す
  const inp = await box('.tab-container--active .search-bar__input')
  let cur = { x: inp.x + 500, y: inp.y + 400 }
  await glide(cur.x, cur.y, inp.x, inp.y, 450)
  cur = inp
  await click(inp.x, inp.y)
  await evaluate("document.querySelector('.tab-container--active .search-bar__input').focus(); return 1;")
  // 開いただけで、本体の絞り込み（上）と Extension の絞り込み（下）が分かれて並ぶ（本体 T326）。少し見せる
  await sleep(1800)
  // 2. tag: と打つと、タグの候補が並ぶ
  await type('tag:')
  await sleep(1300)
  // 3. 続けて「動」と打つと、候補が絞られる
  await type('動', 'tag:')
  await sleep(900)
  // 4. 候補の「動物」を押す → 「tag: 動物」の札が付き、一覧が絞られる
  const item = await box('.sb-dropdown__item')
  if (item) {
    await glide(cur.x, cur.y, item.x, item.y, 350)
    cur = item
    await sleep(250)
    await click(item.x, item.y)
  }
  await sleep(500)
  // 選んだあとも候補の一覧（ほかの書き方）が開いたままになるので閉じる（絞られた一覧を見せるため）
  await evaluate("const inp=document.querySelector('.tab-container--active .search-bar__input'); inp.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true})); inp.blur(); inp.dispatchEvent(new FocusEvent('blur')); return 1;")
  await sleep(1400)
  // 矢印をよけて見せる
  await glide(cur.x, cur.y, cur.x + 900, cur.y + 700, 450)
  await sleep(1000)
}
