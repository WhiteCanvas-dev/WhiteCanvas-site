// 使い方: node encode-video.mjs <元の動画> <出力名> [--from 秒] [--to 秒] [--width 1600] [--fps 60] [--webm-crf 36] [--mp4-crf 26] [--crop x,y,w,h] [--webm-maxrate 1600k] [--hold 秒] [--out public/screenshots/video]
//
// screen-record.mjs で録った元（<名前>-raw.mp4）から、サイトに置く WebM（VP9）・MP4（H.264）・最初の 1 枚（WebP）を書き出す。
// --from / --to で使う範囲を切り出す（秒）。HomePage.vue の videoOf('<出力名>') がこの名前で読む。
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const argv = process.argv.slice(2)
const opt = (k, def) => { const i = argv.indexOf(k); if (i < 0) return def; const v = argv[i + 1]; argv.splice(i, 2); return v }
const from = opt('--from', null)
const to = opt('--to', null)
const width = opt('--width', '1600')
const fps = opt('--fps', '60')
const webmCrf = opt('--webm-crf', '36')
const mp4Crf = opt('--mp4-crf', '26')
const outDir = opt('--out', 'public/screenshots/video')
// 使う範囲だけを切り出す（% の x,y,w,h。サイトで一部を大きく見せるなら、その範囲だけにすると小さくできる）
const crop = opt('--crop', null)
// VP9 のビットレートの上限（例 1600k）。葉の揺れなど細かく動く映像は、crf だけだと MP4 より大きくなることがある
const webmMaxrate = opt('--webm-maxrate', '0')
// 最後のコマを止めて見せる秒数（余韻）
const hold = Number(opt('--hold', '0'))
const [input, name] = argv
if (!input || !name) {
  console.error('使い方: node encode-video.mjs <元の動画> <出力名> [--from 秒] [--to 秒] [--width 1600] [--fps 60] [--webm-crf 36] [--mp4-crf 26] [--out dir]')
  process.exit(1)
}
const FFMPEG = process.env.WC_FFMPEG ?? 'C:/workspace/WhiteCanvas/src-tauri/binaries/gyan-8.1.1/ffmpeg-x86_64-pc-windows-msvc.exe'
fs.mkdirSync(outDir, { recursive: true })

const range = [...(from ? ['-ss', from] : []), ...(to ? ['-to', to] : [])]
// 色の範囲はテレビの範囲（tv）にそろえる（フルレンジのままの VP9 は Chrome がデコードに失敗する）
const cropF = crop ? (() => { const [cx, cy, cw, ch] = crop.split(',').map(Number); return `crop=trunc(iw*${cw / 100}/2)*2:trunc(ih*${ch / 100}/2)*2:iw*${cx / 100}:ih*${cy / 100},` })() : ''
const vf = `${cropF}scale=${width}:-2:flags=lanczos:in_range=auto:out_range=tv,fps=${fps}${hold ? `,tpad=stop_mode=clone:stop_duration=${hold}` : ''},format=yuv420p`
const color = ['-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-an']
const run = (args) => {
  const r = spawnSync(FFMPEG, ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: 'inherit' })
  if (r.status !== 0) { console.error('ffmpeg に失敗'); process.exit(2) }
}
const webm = path.join(outDir, `${name}.webm`)
const mp4 = path.join(outDir, `${name}.mp4`)
const webp = path.join(outDir, `${name}.webp`)
run([...range, '-i', input, '-vf', vf, ...color, '-c:v', 'libvpx-vp9', '-b:v', webmMaxrate, '-crf', webmCrf, '-row-mt', '1', '-deadline', 'good', '-cpu-used', '2', webm])
run([...range, '-i', input, '-vf', vf, ...color, '-c:v', 'libx264', '-crf', mp4Crf, '-preset', 'slow', '-movflags', '+faststart', mp4])
run(['-i', mp4, '-frames:v', '1', '-c:v', 'libwebp', '-quality', '82', webp])
const kb = (f) => Math.round(fs.statSync(f).size / 1024)
console.log(JSON.stringify({ webm: `${webm} (${kb(webm)}KB)`, mp4: `${mp4} (${kb(mp4)}KB)`, webp }))
