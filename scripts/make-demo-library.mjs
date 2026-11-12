#!/usr/bin/env node
// サイトのスクリーンショット用に、ストック素材（pexels / lummi / Met / NASA / Commons の写真・動画。ファイル名に
// 出どころとカテゴリが入っている）を、実際のライブラリらしいフォルダ構成と名前で並べ直す。
// 同じドライブならハードリンクで置くので容量は増えず、元のフォルダはそのまま。
//
//   node scripts/make-demo-library.mjs --from <素材フォルダ> --out <出力フォルダ> [--ai <AI メタ付き PNG のフォルダ>]
//   例: node scripts/make-demo-library.mjs --from "D:/My Document/Download/Browser down/test/_wc-site-media/media" --out "D:/Pictures"
//
// 出力:
//   Photos/{Animals,People,Food,City,Ocean,Nature,Night,Space}/<カテゴリ>-NNN.jpg
//   Design/{Abstract,Pastel}/…   Art/{Ukiyo-e,Landscapes,Still Life,Impressionism}/<題名>.jpg
//   Places/<題名>.jpg   NASA/{Galaxies,Earth,Mars}/<題名>.jpg   Videos/{Nature,Ocean,City,NASA}/…   AI Generated/*.png

import { readdirSync, mkdirSync, linkSync, copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { crc32, deflateRawSync } from 'node:zlib'
import { join, extname, basename } from 'node:path'

const args = process.argv.slice(2)
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null }
const from = opt('--from'); const out = opt('--out'); const aiDir = opt('--ai')
if (!from || !out) { console.error('使い方: node scripts/make-demo-library.mjs --from <素材> --out <出力> [--ai <PNG のフォルダ>]'); process.exit(1) }

// 出どころ + カテゴリ → 置き場所。名前にする題名が無いものは <cat>-NNN
const BY_CATEGORY = {
  animal: 'Photos/Animals', animals: 'Photos/Animals',
  people: 'Photos/People', portrait: 'Photos/People',
  food: 'Photos/Food', city: 'Photos/City', ocean: 'Photos/Ocean',
  nature: 'Photos/Nature', landscape: 'Photos/Nature', desert: 'Photos/Nature', macro: 'Photos/Nature',
  dark: 'Photos/Night', neon: 'Photos/Night', 'neon-night': 'Photos/Night',
  space: 'Photos/Space', 'space-aurora': 'Photos/Space',
  abstract: 'Design/Abstract', pastel: 'Design/Pastel',
}
const MET = { ukiyoe: 'Art/Ukiyo-e', landscape: 'Art/Landscapes', stilllife: 'Art/Still Life', impressionism: 'Art/Impressionism' }
const NASA = { galaxy: 'NASA/Galaxies', nebula: 'NASA/Galaxies', earth: 'NASA/Earth', mars: 'NASA/Mars', video: 'Videos/NASA' }

// ファイル名を { folder, base } に。base が null なら連番にする
function classify(file) {
  const ext = extname(file).toLowerCase()
  const isVideo = ext === '.mp4'
  const core = file.replace(/^[0-9a-f]{4}-/, '').replace(/-[0-9a-f]{6}\.[a-z0-9]+$/i, '')
  let m
  if ((m = /^ai-lummi-([a-z]+)-lummi-/.exec(core))) return { folder: BY_CATEGORY[m[1]], cat: m[1], ext }
  if ((m = /^(?:wp-)?(?:pexels|unsplash)-([a-z-]+?)-(?:pexels|unsplash)-/.exec(core))) {
    const cat = m[1].split('-')[0] === 'neon' || m[1] === 'space-aurora' ? m[1] : m[1].split('-')[0]
    const folder = isVideo ? `Videos/${(BY_CATEGORY[cat] || 'Photos/Other').split('/')[1]}` : BY_CATEGORY[cat]
    return { folder: folder || 'Photos/Other', cat: cat.split('-')[0], ext }
  }
  if ((m = /^met-([a-z]+)-(.+)$/.exec(core))) return { folder: MET[m[1]] || 'Art/Other', title: m[2], ext }
  if ((m = /^nasa-([a-z]+)-(.+)$/.exec(core))) return { folder: NASA[m[1]] || 'NASA/Other', title: m[2], ext }
  if ((m = /^commons-(?:quality|featured)-(.+?)(?:-jpg)?$/.exec(core))) return { folder: 'Places', title: m[1], ext }
  return { folder: 'Other', cat: 'file', ext }
}

// "Lady-of-the-Evening-Faces-Y-gao" → "Lady of the Evening Faces Y gao"（長すぎれば切る）
function titleName(t) {
  return t.replace(/-+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60).trim()
}

function place(src, dest) {
  mkdirSync(join(dest, '..'), { recursive: true })
  if (existsSync(dest)) return 'skip'
  try { linkSync(src, dest); return 'link' } catch (e) {
    if (e.code === 'EXDEV' || e.code === 'EPERM') { copyFileSync(src, dest); return 'copy' }
    throw e
  }
}

const files = readdirSync(from).filter((f) => /\.(jpe?g|png|mp4)$/i.test(f)).sort()
const counters = new Map()
const used = new Set()
const stats = { link: 0, copy: 0, skip: 0 }
const perFolder = new Map()
for (const f of files) {
  const c = classify(f)
  let base
  if (c.title) {
    base = titleName(c.title)
    // 同じ題名が既にあれば同じ作品（Commons の quality / featured の重複など）とみなして置かない
    if (used.has(`${c.folder}/${base}${c.ext}`)) { stats.skip++; continue }
  } else {
    const key = `${c.folder}/${c.cat}`
    const n = (counters.get(key) || 0) + 1
    counters.set(key, n)
    base = `${c.cat}-${String(n).padStart(3, '0')}`
  }
  const rel = `${c.folder}/${base}${c.ext}`
  used.add(rel)
  const r = place(join(from, f), join(out, rel))
  stats[r]++
  perFolder.set(c.folder, (perFolder.get(c.folder) || 0) + 1)
}

// AI メタ付き PNG（WhiteCanvas 本体の scripts/make-test-media.mjs が作るもの）
if (aiDir && existsSync(aiDir)) {
  const names = { 'a1111-a.png': 'stable-diffusion-001.png', 'comfy-a.png': 'comfyui-001.png', 'comfy-b.png': 'comfyui-002.png', 'comfy-c.png': 'comfyui-003.png' }
  for (const [src, dest] of Object.entries(names)) {
    const p = join(aiDir, src)
    if (!existsSync(p)) continue
    const r = place(p, join(out, 'AI Generated', dest))
    stats[r]++
    perFolder.set('AI Generated', (perFolder.get('AI Generated') || 0) + 1)
  }
}

// ── 書庫（並べた写真から zip / cbz を作る。バーチャル展開の画面用） ─────────────────────
function dosDateTime(d) {
  const time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1)
  const date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate()
  return { time, date }
}
// store / deflate、UTF-8 名、`/` 区切りの最小の zip（Compress-Archive は区切りが `\\` になることがある）
function writeZip(dest, entries) {
  const { time, date } = dosDateTime(new Date(2026, 0, 1, 12, 0, 0))
  const locals = []; const centrals = []; let offset = 0
  for (const { name, data } of entries) {
    const nameBuf = Buffer.from(name, 'utf8')
    const deflated = deflateRawSync(data)
    const useDeflate = deflated.length < data.length
    const body = useDeflate ? deflated : data
    const method = useDeflate ? 8 : 0
    const crc = crc32(data) >>> 0
    const lh = Buffer.alloc(30)
    lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(20, 4); lh.writeUInt16LE(0x0800, 6); lh.writeUInt16LE(method, 8)
    lh.writeUInt16LE(time, 10); lh.writeUInt16LE(date, 12); lh.writeUInt32LE(crc, 14)
    lh.writeUInt32LE(body.length, 18); lh.writeUInt32LE(data.length, 22); lh.writeUInt16LE(nameBuf.length, 26); lh.writeUInt16LE(0, 28)
    const ch = Buffer.alloc(46)
    ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt16LE(20, 4); ch.writeUInt16LE(20, 6); ch.writeUInt16LE(0x0800, 8); ch.writeUInt16LE(method, 10)
    ch.writeUInt16LE(time, 12); ch.writeUInt16LE(date, 14); ch.writeUInt32LE(crc, 16)
    ch.writeUInt32LE(body.length, 20); ch.writeUInt32LE(data.length, 24); ch.writeUInt16LE(nameBuf.length, 28)
    ch.writeUInt16LE(0, 30); ch.writeUInt16LE(0, 32); ch.writeUInt16LE(0, 34); ch.writeUInt16LE(0, 36); ch.writeUInt32LE(0, 38); ch.writeUInt32LE(offset, 42)
    locals.push(lh, nameBuf, body); centrals.push(ch, nameBuf)
    offset += lh.length + nameBuf.length + body.length
  }
  const cd = Buffer.concat(centrals)
  const eocd = Buffer.alloc(22)
  eocd.writeUInt32LE(0x06054b50, 0); eocd.writeUInt16LE(0, 4); eocd.writeUInt16LE(0, 6)
  eocd.writeUInt16LE(entries.length, 8); eocd.writeUInt16LE(entries.length, 10)
  eocd.writeUInt32LE(cd.length, 12); eocd.writeUInt32LE(offset, 16); eocd.writeUInt16LE(0, 20)
  writeFileSync(dest, Buffer.concat([...locals, cd, eocd]))
}
// フォルダの画像を名前順に最大 n 枚、001.jpg のようなページ名で詰める
function archiveFrom(folder, n, dest) {
  const dir = join(out, folder)
  if (!existsSync(dir)) return 0
  const files = readdirSync(dir).filter((f) => /\.(jpe?g|png)$/i.test(f)).sort().slice(0, n)
  const entries = files.map((f, i) => ({ name: `${String(i + 1).padStart(3, '0')}${extname(f).toLowerCase()}`, data: readFileSync(join(dir, f)) }))
  mkdirSync(join(out, 'Archives'), { recursive: true })
  writeZip(join(out, 'Archives', dest), entries)
  return entries.length
}
const archives = [
  ['Art/Ukiyo-e', 12, 'Ukiyo-e Collection.cbz'],
  ['NASA/Galaxies', 18, 'Hubble Gallery.zip'],
  ['Places', 20, 'Travel Places.cbz'],
  ['Design/Pastel', 16, 'Pastel Moods.cbz'],
  ['Photos/Animals', 14, 'Wildlife Notes.cbz'],
  ['Photos/People', 12, 'Portraits Vol.1.cbz'],
  ['Photos/Food', 10, 'Kitchen Table.cbz'],
  ['Photos/City', 12, 'City Walks.cbz'],
  ['Photos/Ocean', 10, 'Blue Hours.cbz'],
  ['Photos/Nature', 14, 'Field Guide.cbz'],
  ['Photos/Night', 12, 'After Dark.cbz'],
  ['Photos/Space', 10, 'Night Sky.zip'],
  ['Art/Impressionism', 10, 'Impressionists.cbz'],
  ['Art/Landscapes', 12, 'Landscape Paintings.cbz'],
  ['NASA/Earth', 8, 'Earth from Orbit.zip'],
  ['Design/Abstract', 16, 'Abstract Forms.cbz'],
]
for (const [folder, n, dest] of archives) {
  const c = archiveFrom(folder, n, dest)
  if (c) perFolder.set('Archives', (perFolder.get('Archives') || 0) + 1)
}

console.log(`出力先: ${out}`)
for (const [k, v] of [...perFolder.entries()].sort()) console.log(`  ${k.padEnd(22)} ${String(v).padStart(4)} 件`)
console.log(`ハードリンク ${stats.link} / コピー ${stats.copy} / 既存のまま ${stats.skip}`)
