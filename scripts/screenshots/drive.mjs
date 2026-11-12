// run-whitecanvas ドライバ（WhiteCanvas 本体の .claude/skills/run-whitecanvas/driver.mjs）に
// レシピを投げる薄いラッパー。日本語やバックスラッシュを含む JSON を curl の -d に直書きすると
// 壊れるので、ファイルから読んで fetch で送る。
//
//   node scripts/screenshots/drive.mjs launch [profile] [--window WxH]   アプリを起動（既定 demo・1600x1000）
//   node scripts/screenshots/drive.mjs eval <recipe.json|.js> [--vars '{"__wcShot":{...}}'] [--frame skin|page]
//   node scripts/screenshots/drive.mjs shot <name.jpg> [--to <dir>]       スクリーンショットを撮って <dir> にコピー
//   node scripts/screenshots/drive.mjs invoke <cmd> ['<args json>']       Tauri コマンドを直接呼ぶ
//   node scripts/screenshots/drive.mjs wait '<truthy になる式>' [timeoutMs]
//   node scripts/screenshots/drive.mjs quit                               アプリを閉じてドライバも止める
//
// --vars は window.__wc* に入れる値（レシピが参照する）。レシピの先頭コメントか README の一覧を見る。
// .js のレシピ（ビューアー用）は cdp-shot.mjs に渡す想定だが、メインウィンドウで動かしたいときはここでも使える。
import { readFileSync, copyFileSync, mkdirSync, existsSync } from 'node:fs'
import { basename, join } from 'node:path'

const BASE = process.env.WC_DRIVER_URL ?? 'http://127.0.0.1:8391'
const args = process.argv.slice(2)
const cmd = args.shift()
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args.splice(i, 2)[1] : null }

async function post(path, body) {
  const r = await fetch(BASE + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body ?? {}) })
  const text = await r.text()
  try { return JSON.parse(text) } catch { return text }
}
const show = (v) => console.log(typeof v === 'string' ? v : JSON.stringify(v))

switch (cmd) {
  case 'launch': {
    const win = opt('--window')
    const profile = args[0] ?? 'demo'
    if (profile === 'default') { console.error('default プロファイルは実データ用なので起動しない'); process.exit(1) }
    const body = { profile }
    if (win) { const [w, h] = win.split('x').map(Number); body.window = { width: w, height: h } }
    show(await post('/launch', body))
    break
  }
  case 'eval': {
    const vars = opt('--vars')
    const frame = opt('--frame')
    const file = args[0]
    if (!file) { console.error('レシピのファイルを指定する'); process.exit(1) }
    if (vars) {
      // レシピが読む window.__wc* を先に入れておく
      const obj = JSON.parse(vars)
      const script = Object.entries(obj).map(([k, v]) => `window.${k}=${JSON.stringify(v)};`).join('') + ' return 1;'
      await post('/eval', { script })
    }
    const raw = readFileSync(file, 'utf8')
    const body = file.endsWith('.json') ? JSON.parse(raw) : { script: raw }
    if (frame) body.frame = frame
    show(await post('/eval', body))
    break
  }
  case 'shot': {
    const to = opt('--to')
    const name = args[0]
    if (!name) { console.error('保存名（foo.jpg / foo.png）を指定する'); process.exit(1) }
    const r = await fetch(`${BASE}/screenshot?name=${encodeURIComponent(name)}`).then((x) => x.json())
    if (to && r.path) {
      if (!existsSync(to)) mkdirSync(to, { recursive: true })
      const dst = join(to, basename(name))
      copyFileSync(r.path, dst)
      r.copied = dst
    }
    show(r)
    break
  }
  case 'invoke': {
    show(await post('/invoke', { cmd: args[0], args: args[1] ? JSON.parse(args[1]) : {} }))
    break
  }
  case 'wait': {
    show(await post('/wait', { script: args[0], timeoutMs: Number(args[1] ?? 15000), intervalMs: 200 }))
    break
  }
  case 'quit': {
    show(await post('/quit'))
    break
  }
  default:
    console.error('使い方は先頭のコメントを参照')
    process.exit(1)
}
