// 使い方: node cdp-record.mjs <port> <urlの部分一致> <出力名（拡張子なし）> <操作のモジュール.mjs> [--out <dir>] [--width 1600] [--webm-crf 36] [--mp4-crf 26] [--no-cursor] [--keep-frames]
//
// WhiteCanvas の窓（メインでもビューアーでも）に CDP で直接つなぎ、画面の配信（Page.startScreencast）で録画する。
// 操作のモジュールを動かしている間のコマを集め、ffmpeg で WebM（VP9）と MP4（H.264）に書き出す。
// サイトの <Shots> の動画（ShotMedia.vue）に使う。
//
// - 操作のモジュールは `export default async (rec) => { ... }` の形（録画の前に済ませたい準備は `export async function prepare(rec)`）。rec に次のものが入る:
//     rec.evaluate(式)            ページで JS を評価して値を返す（await 可）
//     rec.move(x, y)              本物のマウスの移動（CSS px。:hover や mousemove が動く）
//     rec.glide(x1, y1, x2, y2, ms)  なめらかに移動
//     rec.click(x, y)             クリック
//     rec.wheel(x, y, dy)         ホイール
//     rec.sleep(ms)
//     rec.send(method, params)    CDP をそのまま
// - 画面にマウスの矢印は映らないので、録画の間だけページに矢印を描く（--no-cursor で描かない）。
// - 録画の前に窓を前面に出す（裏に隠れていると WebView2 が描画を止め、コマが来ない）。
// - WebM（VP9）は配布用の ffmpeg（LGPL 版）では作れないので、本体の src-tauri/binaries/gyan-8.1.1 の ffmpeg を使う
//   （環境変数 WC_FFMPEG で差し替えられる）。
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { spawn, spawnSync } from 'node:child_process'
import { findWindowRect } from './win-rect.mjs'
import { pathToFileURL } from 'node:url'

const argv = process.argv.slice(2)
const opt = (k, def) => { const i = argv.indexOf(k); if (i < 0) return def; const v = argv[i + 1]; argv.splice(i, 2); return v }
const flag = (k) => { const i = argv.indexOf(k); if (i < 0) return false; argv.splice(i, 1); return true }
const outDir = opt('--out', 'screenshots-src/video')
const width = Number(opt('--width', '1600'))
// 圧縮の強さ（大きいほど小さく粗くなる）。写真が細かく並ぶ画面は大きくなりやすいので、上げて調整する
const webmCrf = opt('--webm-crf', '36')
const mp4Crf = opt('--mp4-crf', '26')
const noCursor = flag('--no-cursor')
const keepFrames = flag('--keep-frames')
// 手で操作する録画: 操作のレシピの代わりに、指定した秒数だけ録る（--delay 秒のあとに始める。始めと終わりにビープ）
const manualSec = Number(opt('--manual', '0'))
const delaySec = Number(opt('--delay', '0'))
// OS の画面から取り込むときの窓の名前（"WhiteCanvas" = メイン、"WhiteCanvas Viewer" = ビューアー）
const screenTitle = opt('--screen', null)
const [port, match, name, actionFile] = argv
if (!port || !match || !name || (!actionFile && !manualSec)) {
  console.error('使い方: node cdp-record.mjs <port> <urlの部分一致> <出力名> <操作.mjs> [--out dir] [--width 1600] [--no-cursor] [--keep-frames]')
  process.exit(1)
}
const FFMPEG = process.env.WC_FFMPEG ?? 'C:/workspace/WhiteCanvas/src-tauri/binaries/gyan-8.1.1/ffmpeg-x86_64-pc-windows-msvc.exe'

// ── CDP につなぐ ──
const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()
const target = targets.find((x) => x.type === 'page' && x.url.includes(match))
if (!target) { console.error('target not found', targets.map((x) => x.url)); process.exit(1) }
const ws = new WebSocket(target.webSocketDebuggerUrl)
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej })
let seq = 0
const pending = new Map()
const listeners = new Map()
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data)
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); return }
  if (m.method && listeners.has(m.method)) listeners.get(m.method)(m.params)
}
const send = (method, params = {}) => new Promise((res, rej) => {
  const i = ++seq
  pending.set(i, (m) => (m.error ? rej(new Error(`${method}: ${m.error.message}`)) : res(m.result)))
  ws.send(JSON.stringify({ id: i, method, params }))
})
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
async function evaluate(expr) {
  const r = await send('Runtime.evaluate', { expression: `(async()=>{${expr}})()`, awaitPromise: true, returnByValue: true })
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text)
  return r.result?.value
}

// ── マウス ──
let cursorOn = false
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2)
async function move(x, y) {
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'none' })
  // 矢印は送った位置へ直接動かす（Skin などの iframe の上では、親のページに mousemove が来ないため）
  if (cursorOn) send('Runtime.evaluate', { expression: `window.__wcRecCursor?.(${x},${y})` }).catch(() => undefined)
}
/**
 * なめらかに移動する。ゆっくり動き出してゆっくり止まる（人の手の動きに近づける）。
 * 矢印はページの中で requestAnimationFrame で動かす（命令を 1 歩ずつ送って描くと、届き方がばらついてカクついて見えるため）。
 * 本物のマウスの移動（:hover や mousemove を起こす）は、経過時間に合わせた位置を並行して送る
 */
async function glide(x1, y1, x2, y2, ms) {
  if (cursorOn) send('Runtime.evaluate', { expression: `window.__wcRecGlide?.(${x1},${y1},${x2},${y2},${ms})` }).catch(() => undefined)
  const start = Date.now()
  for (;;) {
    const t = Math.min(1, (Date.now() - start) / ms)
    const e = ease(t)
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x1 + (x2 - x1) * e, y: y1 + (y2 - y1) * e, button: 'none' })
    if (t >= 1) break
    await sleep(16)
  }
}
async function click(x, y) {
  await move(x, y)
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 })
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 })
}
async function wheel(x, y, dy) {
  await send('Input.dispatchMouseEvent', { type: 'mouseWheel', x, y, deltaX: 0, deltaY: dy })
}

// 録画の間だけ、マウスの位置に矢印を描く（本物のカーソルは画面の配信に映らないため）
const CURSOR_JS = `
  if (!document.getElementById('__wc-rec-cursor')) {
    const c = document.createElement('div');
    c.id = '__wc-rec-cursor';
    c.style.cssText = 'position:fixed;left:0;top:0;width:22px;height:22px;z-index:2147483647;pointer-events:none;display:none;filter:drop-shadow(0 1px 2px rgba(0,0,0,.5))';
    c.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M4 2l15 11.5-6.6.9 3.9 7.3-2.6 1.4-3.9-7.4L4 20z" fill="#fff" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/></svg>';
    document.documentElement.appendChild(c);
    let anim = 0;
    const put = (x, y) => { c.style.display = 'block'; c.style.transform = 'translate(' + x + 'px,' + y + 'px)'; };
    window.__wcRecCursor = (x, y) => { cancelAnimationFrame(anim); put(x, y); };
    // 手で操作しているときは、本物のマウスの動きに合わせる
    window.addEventListener('mousemove', (e) => { if (window.__wcRecFollow) { cancelAnimationFrame(anim); put(e.clientX, e.clientY); } }, true);
    window.__wcRecGlide = (x1, y1, x2, y2, ms) => {
      cancelAnimationFrame(anim);
      const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
      const t0 = performance.now();
      const step = (now) => {
        const t = Math.min(1, (now - t0) / ms);
        const e = ease(t);
        put(x1 + (x2 - x1) * e, y1 + (y2 - y1) * e);
        if (t < 1) anim = requestAnimationFrame(step);
      };
      anim = requestAnimationFrame(step);
    };
  }
  return 1;`

// ── 録画 ──
const frameDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wc-rec-'))
const frames = []
listeners.set('Page.screencastFrame', (p) => {
  const file = path.join(frameDir, `f${String(frames.length).padStart(5, '0')}.jpg`)
  fs.writeFileSync(file, Buffer.from(p.data, 'base64'))
  frames.push({ file, t: p.metadata.timestamp })
  send('Page.screencastFrameAck', { sessionId: p.sessionId }).catch(() => undefined)
})

await send('Page.enable')
await send('Page.bringToFront')
if (!noCursor) { await evaluate(CURSOR_JS); cursorOn = true }
const mod = actionFile && actionFile !== '-' ? await import(pathToFileURL(path.resolve(actionFile)).href) : {}
const beep = (hz) => spawnSync('powershell', ['-NoProfile', '-Command', `[console]::beep(${hz},250)`])
const action = manualSec
  ? async ({ sleep }) => { beep(1200); await sleep(manualSec * 1000); beep(700) }
  : mod.default
if (manualSec && !noCursor) await evaluate('window.__wcRecFollow = true; return 1;')
if (delaySec) { console.log(`${delaySec} 秒後に録画を始めます`); await sleep(delaySec * 1000) }
const rec = { evaluate, move, glide, click, wheel, sleep, send }
// 録画を始める前に済ませておく準備（動画の位置を動かすなど。最初のコマ = poster に映したくないもの）
if (mod.prepare) await mod.prepare(rec)

// --screen: 画面の配信ではなく、OS の画面から窓の範囲を ddagrab で取り込む（窓の中が重くてもコマが抜けない）。
// 自動操作では OS のカーソルは動かないので映さず（draw_mouse=0）、ページに描く矢印で見せる。
// 出力は <out>/<名前>-raw.mp4 だけ（サイト用の書き出しは encode-video.mjs で）
if (screenTitle) {
  const rect = findWindowRect(screenTitle)
  if (!rect) { console.error(`窓が見つからない: ${screenTitle}`); process.exit(1) }
  fs.mkdirSync(outDir, { recursive: true })
  const raw = path.join(outDir, `${name}-raw.mp4`)
  const src = `ddagrab=output_idx=0:framerate=60:draw_mouse=0:offset_x=${rect.x}:offset_y=${rect.y}:video_size=${rect.w}x${rect.h},hwdownload,format=bgra`
  const ff = spawn(FFMPEG, ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'lavfi', '-i', src,
    '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '12', '-pix_fmt', 'yuv420p',
    '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', raw], { stdio: ['pipe', 'inherit', 'inherit'] })
  const closed = new Promise((r) => ff.on('close', r))
  // ffmpeg が取り込みを始めるまで少し待つ
  await sleep(800)
  try {
    await action(rec)
    await sleep(500)
  } finally {
    ff.stdin.write('q')
    ff.stdin.end()
  }
  // 矢印は ffmpeg が止まりきってから消す（止める合図のあとも数コマ取り込むので、先に消すと最後のコマから矢印が消える）
  const code = await closed
  cursorOn = false
  if (!noCursor) await evaluate("document.getElementById('__wc-rec-cursor')?.remove(); delete window.__wcRecCursor; return 1;").catch(() => undefined)
  ws.close()
  if (code !== 0) { console.error('ffmpeg に失敗'); process.exit(2) }
  console.log(JSON.stringify({ raw, kb: Math.round(fs.statSync(raw).size / 1024), window: rect }))
  process.exit(0)
}

await send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: 3840, maxHeight: 2400, everyNthFrame: 1 })
const startedAt = Date.now() / 1000
try {
  await action(rec)
} finally {
  await send('Page.stopScreencast').catch(() => undefined)
  cursorOn = false
  if (!noCursor) await evaluate("document.getElementById('__wc-rec-cursor')?.remove(); delete window.__wcRecCursor; return 1;").catch(() => undefined)
}
const endedAt = Date.now() / 1000
ws.close()
if (frames.length < 2) { console.error(`コマが ${frames.length} 枚しか来なかった（窓が隠れていないか確かめる）`); process.exit(2) }

// ── 書き出し ──
// 画面の配信は描き変わったときだけコマを送るので、コマごとの長さを concat の duration で渡す（止まっている間も長さを保つ）
const list = []
const t0 = Math.min(frames[0].t, startedAt)
for (let i = 0; i < frames.length; i++) {
  const next = i + 1 < frames.length ? frames[i + 1].t : endedAt
  list.push(`file '${frames[i].file.replace(/\\/g, '/')}'`)
  list.push(`duration ${Math.max(0.001, next - frames[i].t).toFixed(4)}`)
}
// concat は最後の duration を使わないので、最後のコマをもう 1 度書く
list.push(`file '${frames[frames.length - 1].file.replace(/\\/g, '/')}'`)
const listFile = path.join(frameDir, 'list.txt')
fs.writeFileSync(listFile, list.join('\n'))
fs.mkdirSync(outDir, { recursive: true })
// 画面の配信のコマは JPEG（フルレンジ）。そのまま VP9 にすると Chrome がデコードに失敗する（PIPELINE_ERROR_DECODE）ので、
// 色の範囲をテレビの範囲（tv）に直し、色の情報も bt709 と書いておく
const vf = `scale=${width}:-2:flags=lanczos:in_range=auto:out_range=tv,format=yuv420p`
const base = ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', listFile, '-vf', vf, '-fps_mode', 'vfr', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-an']
const webm = path.join(outDir, `${name}.webm`)
const mp4 = path.join(outDir, `${name}.mp4`)
for (const [args, out] of [
  [['-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', webmCrf, '-row-mt', '1', '-deadline', 'good', '-cpu-used', '2'], webm],
  [['-c:v', 'libx264', '-crf', mp4Crf, '-preset', 'slow', '-movflags', '+faststart'], mp4],
]) {
  const r = spawnSync(FFMPEG, [...base, ...args, out], { stdio: 'inherit' })
  if (r.status !== 0) { console.error('ffmpeg に失敗:', out); process.exit(3) }
}
// 最初の 1 枚（poster 用）も書き出す
const posterJpg = path.join(outDir, `${name}-poster.jpg`)
fs.copyFileSync(frames[0].file, posterJpg)
const kb = (f) => Math.round(fs.statSync(f).size / 1024)
console.log(JSON.stringify({
  frames: frames.length,
  seconds: +(endedAt - t0).toFixed(1),
  webm: `${webm} (${kb(webm)}KB)`,
  mp4: `${mp4} (${kb(mp4)}KB)`,
  poster: posterJpg,
}))
if (!keepFrames) fs.rmSync(frameDir, { recursive: true, force: true })
else console.log('frames:', frameDir)
