// タブ: タブを行き来しても、それぞれの検索の条件が残っている様子（ライブラリ = 動物 → 新しいタブ = 動画だけ → CoverFlow → ライブラリ）
// 準備: tabs-setup.json（ライブラリを tag:被写体/動物 に、新しいタブを足して type:video に）
//   node cdp-record.mjs 9333 localhost:1420/ tabs recipes/video/tabs.mjs --screen WhiteCanvas
// 最後に矢印を開始の位置へ戻し、ライブラリのタブで終わる（最初のコマとつながり、くり返し再生のつなぎ目が分からない）

const START = { x: 1000, y: 650 }
const ORDER = [['新しいタブ', 1800], ['CoverFlow', 2000], ['ライブラリ', 1600]]

// タブの帯はタブの数だけ描かれていて、見えているのは 1 つだけ。見えているもの（幅のあるもの）から探す
const TAB_JS = (name) => `[...document.querySelectorAll('.tab-bar__tabs .tab-item')].find(t=>t.getBoundingClientRect().width>0 && t.textContent.trim().startsWith(${JSON.stringify(name)}))`

// 一度ずつ開いて画像を読み込ませ（初めて開いたタブは空の枠がしばらく映る）、ライブラリに戻して矢印を開始の位置に置く
export async function prepare({ evaluate, move, sleep }) {
  for (const [name] of ORDER) {
    await evaluate(`${TAB_JS(name)}?.click(); return 1;`)
    await sleep(2500)
  }
  await move(START.x, START.y)
  await sleep(800)
}

export default async ({ evaluate, glide, click, sleep }) => {
  const tab = (name) => evaluate(`const t=${TAB_JS(name)}; if(!t) return null; const b=t.getBoundingClientRect(); return {x:b.left+b.width*0.4, y:b.top+b.height/2};`)
  let cur = { ...START }
  await sleep(1200)
  for (const [name, wait] of ORDER) {
    const p = await tab(name)
    if (!p) continue
    await glide(cur.x, cur.y, p.x, p.y, 420)
    cur = p
    await sleep(200)
    await click(p.x, p.y)
    // 矢印を少し下げて、タブの中身を見せる
    await sleep(250)
    const away = { x: p.x + 60, y: p.y + 140 }
    await glide(cur.x, cur.y, away.x, away.y, 300)
    cur = away
    await sleep(wait)
  }
  await glide(cur.x, cur.y, START.x, START.y, 500)
  await sleep(400)
}
