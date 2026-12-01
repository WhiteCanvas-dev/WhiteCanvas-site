// AI チャット: 頼む文を打って送る → 見つかったものを一覧に出す → 続けてタグ付けを頼み、確かめてから付く様子
// 準備（README の AI チャットの環境で）:
//   drive.mjs eval recipes/search-set.json --vars '{"__wcQuery":"path:Photos"}'   一覧を写真だけにしておく
//   AI チャットのパネルを開き、会話を消しておく
// 会話はモック（mock-ai.provider）が返す。プロバイダーとモデルの欄はモックの名前が出るので、録画の間は隠す。
//   node cdp-record.mjs 9333 localhost:1420/ ai-chat recipes/video/ai-chat.mjs
//
// パネルの中で押したボタンが押した直後に消えると、「パネルの外を押した」と見なされてパネルが閉じる（本体の T310 の注意）。
// 確かめるカードのボタンは押すと消えるので、本物のクリックではなく要素の click() で押す（矢印は動かして見せる）。
const SEARCH = '動物の写真を探して'
const TAG = '最初の 3 枚に「お気に入り」のタグを付けて'

// モックの名前が出る欄は、録画の前に隠しておく（最初のコマにも映さない）
export async function prepare({ evaluate, sleep }) {
  await evaluate("if(!document.getElementById('__wc-rec-hide')){ const s=document.createElement('style'); s.id='__wc-rec-hide'; s.textContent='.aic-top{display:none!important}'; document.head.appendChild(s); } return 1;")
  await sleep(300)
}

export default async ({ evaluate, glide, click, sleep }) => {
  const center = async (sel) => evaluate(`const e=document.querySelector(${JSON.stringify(sel)}); if(!e) return null; e.scrollIntoView({block:'nearest'}); const r=e.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2};`)
  const type = async (text) => {
    for (let i = 1; i <= text.length; i++) {
      await evaluate(`const ta=document.querySelector('.aic textarea[name=message]'); ta.value=${JSON.stringify(text)}.slice(0,${i}); ta.dispatchEvent(new Event('input',{bubbles:true})); return 1;`)
      await sleep(70)
    }
  }
  const send = () => evaluate("document.querySelector('.aic textarea[name=message]').dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true})); return 1;")
  const waitFor = async (expr, ms = 15000) => {
    const end = Date.now() + ms
    while (Date.now() < end) { if (await evaluate(`return !!(${expr});`)) return true; await sleep(150) }
    return false
  }
  // 矢印をボタンまで動かしてから、要素の click() で押す
  let at = null
  const press = async (sel) => {
    const p = await center(sel)
    if (!p) return false
    await glide(at?.x ?? p.x + 200, at?.y ?? p.y - 200, p.x, p.y, 380)
    at = p
    await sleep(250)
    await evaluate(`document.querySelector(${JSON.stringify(sel)}).click(); return 1;`)
    return true
  }

  await sleep(700)

  const ta = await center('.aic textarea[name=message]')
  await glide(ta.x + 300, ta.y - 360, ta.x, ta.y, 450)
  at = ta
  await click(ta.x, ta.y)
  await type(SEARCH)
  await sleep(400)
  await send()
  await waitFor("/件見つかりました/.test(document.querySelector('.aic-log').textContent)")
  await sleep(1400)
  // 見つかったものを一覧に出す
  await press('.aic-log [data-action=apply-query]')
  await sleep(2200)

  const ta2 = await center('.aic textarea[name=message]')
  await glide(at.x, at.y, ta2.x, ta2.y, 380)
  at = ta2
  await type(TAG)
  await sleep(400)
  await send()
  await waitFor("document.querySelector('.aic-log [data-action=confirm-run]')")
  await sleep(1300)
  await press('.aic-log [data-action=confirm-run]')
  await sleep(3200)
  await evaluate("document.getElementById('__wc-rec-hide')?.remove(); return 1;")
}
