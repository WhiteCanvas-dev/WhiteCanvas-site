// 使い方: node screen-record.mjs <窓の名前> <出力名> [--seconds 10] [--delay 5] [--fps 60] [--out screenshots-src/video]
//
// WhiteCanvas の窓の範囲を、OS の画面から ffmpeg の ddagrab（Desktop Duplication API）で録る。手で操作して録るとき用。
// CDP の画面の配信（cdp-record.mjs）と違い、窓の中が重くてもコマが抜けにくく、本物のカーソルも映る。
// 窓は前面に出しておく（ほかの窓が重なると、それも映る）。始めと終わりにビープを鳴らす。
//
//   <窓の名前>   窓のタイトル（"WhiteCanvas Viewer" = ビューアー、"WhiteCanvas" = メイン）
//   出力は <out>/<出力名>-raw.mp4（ほぼ劣化なしの元。切り出しは encode-video.mjs で）
//
// 窓の位置は物理ピクセルで取る（表示倍率 150% でも合う）。窓はメインのモニター（DISPLAY1）にある前提。
import { spawn, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { findWindowRect } from './win-rect.mjs'

const argv = process.argv.slice(2)
const opt = (k, def) => { const i = argv.indexOf(k); if (i < 0) return def; const v = argv[i + 1]; argv.splice(i, 2); return v }
const seconds = Number(opt('--seconds', '10'))
const delay = Number(opt('--delay', '5'))
const fps = Number(opt('--fps', '60'))
const outDir = opt('--out', 'screenshots-src/video')
const [title, name] = argv
if (!title || !name) {
  console.error('使い方: node screen-record.mjs <窓の名前> <出力名> [--seconds 10] [--delay 5] [--fps 60] [--out dir]')
  process.exit(1)
}
const FFMPEG = process.env.WC_FFMPEG ?? 'C:/workspace/WhiteCanvas/src-tauri/binaries/gyan-8.1.1/ffmpeg-x86_64-pc-windows-msvc.exe'

// ── 窓の位置（物理ピクセル）を取り、前面に出す ──
const rect = findWindowRect(title)
if (!rect) { console.error(`窓が見つからない: ${title}`); process.exit(1) }
const { x, y, w, h } = rect
console.log(`窓: ${x},${y} ${w}x${h}`)

const beep = (hz) => spawnSync('powershell', ['-NoProfile', '-Command', `[console]::beep(${hz},250)`])
fs.mkdirSync(outDir, { recursive: true })
const raw = path.join(outDir, `${name}-raw.mp4`)

if (delay) { console.log(`${delay} 秒後に録画を始めます（${seconds} 秒）`); await new Promise((r) => setTimeout(r, delay * 1000)) }

// ddagrab は GPU の上の画面をそのまま取る。CPU に下ろしてから、ほぼ劣化なし（crf 12・速い設定）で書く
const src = `ddagrab=output_idx=0:framerate=${fps}:draw_mouse=1:offset_x=${x}:offset_y=${y}:video_size=${w}x${h},hwdownload,format=bgra`
const args = ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'lavfi', '-i', src, '-t', String(seconds),
  '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '12', '-pix_fmt', 'yuv420p',
  '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', raw]
beep(1200)
const ff = spawn(FFMPEG, args, { stdio: ['ignore', 'inherit', 'inherit'] })
const code = await new Promise((r) => ff.on('close', r))
beep(700)
if (code !== 0) { console.error('ffmpeg に失敗'); process.exit(2) }
console.log(JSON.stringify({ raw, kb: Math.round(fs.statSync(raw).size / 1024) }))
