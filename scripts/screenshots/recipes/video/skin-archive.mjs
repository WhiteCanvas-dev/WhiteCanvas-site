// Skin: Archive Shelf — フォルダの移動（Photos に入る → パンくずで戻る → Archives に入る）→ 書庫を★でお気に入りに入れる → お気に入りタブ
// 準備: switch-tab.json で Archive Shelf のタブへ（Skin が外れていたら skin-apply.json で当てる）
//   node cdp-record.mjs 9333 localhost:1420/ skin-archive recipes/video/skin-archive.mjs --screen WhiteCanvas
// 表紙のダブルクリック（ビューアー）は別の窓に開くので、メインの窓の録画には映らない。ここでは扱わない

// ★を付けて見せる書庫（Archives の中）。録る前にお気に入りから外しておく
const TARGET = 'Earth from Orbit'
// ★の色のポップアップで選ぶ色（左から何番目か。0 から）
const COLOR_INDEX = 2

// Skin の中で JS を動かす（sandbox の iframe なので、親のページからは触れない。ドライバの frame: "skin" を使う）
const skinEval = async (script) => (await (await fetch('http://127.0.0.1:8391/eval', {
  method: 'POST', headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ frame: 'skin', script }),
})).json()).result
const rectJs = (expr) => `const e=${expr}; if(!e) return null; const b=e.getBoundingClientRect(); return {x:b.left+b.width/2, y:b.top+b.height/2};`
// 名前（.arc-book__title）が name のカード
const bookJs = (name) => `[...document.querySelectorAll('.arc-book__title')].find(e=>e.textContent.trim()===${JSON.stringify(name)})?.closest('.arc-book')`
const coverOf = (name) => skinEval(rectJs(`${bookJs(name)}?.querySelector('.arc-book__cover')`))
const favOf = (name) => skinEval(rectJs(`${bookJs(name)}?.querySelector('.arc-book__fav')`))
const crumbOf = (name) => skinEval(rectJs(`[...document.querySelectorAll('.arc-crumbs__item')].find(e=>e.textContent.trim()===${JSON.stringify(name)})`))

// 「全て」タブで Archives の中へ行き、TARGET のお気に入りを外してから、ソース（Pictures）の直下へ戻しておく
export async function prepare({ sleep }) {
  const step = async (script, ms = 900) => { await skinEval(script); await sleep(ms) }
  await step("document.querySelectorAll('.arc-toggle')[0].click(); return 1;", 400)
  await step("const c=[...document.querySelectorAll('.arc-crumbs__item')].find(e=>e.textContent.trim()==='Pictures'); if(c && !c.disabled) c.click(); return 1;", 1200)
  await step(`const b=${bookJs('Archives')}; b?.querySelector('.arc-book__cover')?.click(); return 1;`, 1500)
  // ★が付いていれば、色のポップアップの ✕ で外す
  await step(`const b=${bookJs(TARGET)}; const f=b?.querySelector('.arc-book__fav'); if(f && f.classList.contains('arc-book__fav--active')) f.click(); return 1;`, 500)
  await step("document.querySelector('.arc-star-picker__remove')?.click(); return 1;", 500)
  await step("const c=[...document.querySelectorAll('.arc-crumbs__item')].find(e=>e.textContent.trim()==='Pictures'); if(c && !c.disabled) c.click(); const s=document.querySelector('.arc-shelf-scroll'); if(s) s.scrollTop=0; return 1;", 1500)
}

export default async ({ evaluate, glide, click, sleep }) => {
  const f = await evaluate("const r=document.querySelector('.tab-container--active iframe.skin-frame').getBoundingClientRect(); return {l:r.left,t:r.top,w:r.width,h:r.height};")
  const at = (p) => ({ x: f.l + p.x, y: f.t + p.y })
  let cur = { x: f.l + f.w * 0.5, y: f.t + f.h * 0.85 }
  const go = async (p, ms = 380) => { await glide(cur.x, cur.y, p.x, p.y, ms); cur = p }
  const press = async (p, ms = 380) => { if (!p) return false; await go(at(p), ms); await sleep(250); await click(cur.x, cur.y); return true }

  await sleep(500)
  // 1. フォルダの移動: Photos に入る → パンくずで Pictures に戻る → Archives に入る
  await press(await coverOf('Photos'), 450)
  await sleep(1400)
  await press(await crumbOf('Pictures'), 450)
  await sleep(1200)
  await press(await coverOf('Archives'), 450)
  await sleep(1400)

  // 2. 書庫に乗せて、右上の★を押し、色を選んでお気に入りに入れる
  await go(at(await coverOf(TARGET)), 400)
  await sleep(500)
  await press(await favOf(TARGET), 250)
  await sleep(700)
  await press(await skinEval(rectJs(`document.querySelectorAll('.arc-star-picker__star')[${COLOR_INDEX}]`)), 350)
  await sleep(1000)

  // 3. お気に入りタブに切り替えて表示する
  await press(await skinEval(rectJs("document.querySelectorAll('.arc-toggle')[1]")), 450)
  await sleep(1300)
  // 入れた書庫に乗せて見せる
  const added = await coverOf(TARGET)
  if (added) { await go(at(added), 450); await sleep(1000) }
  await go({ x: f.l + f.w * 0.92, y: f.t + f.h * 0.9 }, 450)
  await sleep(800)
}
