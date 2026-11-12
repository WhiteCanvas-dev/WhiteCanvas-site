#!/usr/bin/env node
// ビルド済みサイト（.vitepress/dist）のリンクのうち、見出しなどを指す `#...` の行き先が実在するかを調べる。
//
// VitePress のリンク切れチェック（ignoreDeadLinks）はページの存在しか見ず、`#...` の先までは調べない。
// 見出しの文言を変えたときや、見出しの ID の作り方とリンクの書き方がずれたとき（濁点の分解など）に
// 押しても移動しないリンクが残るので、ビルドの後（postbuild）にここで検出する。
//
// 対象は本文（<main>。トップページは #VPContent）とサイドバー（<nav class="nav">）。右側の目次はブラウザ側で作られるので対象外。
// 見つかったら一覧を出して exit 1（ビルドを失敗させる）。
//
// 使い方:
//   npm run check-anchors           # npm run build の後に自動で実行される
//   node scripts/check-anchors.mjs  # 単体で実行する

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const SITE_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const DIST_DIR = join(SITE_DIR, '.vitepress', 'dist')
// .vitepress/config.ts の base と揃える
const BASE = '/WhiteCanvas-site/'

if (!existsSync(DIST_DIR)) {
  console.error(`[check-anchors] ${relative(SITE_DIR, DIST_DIR)} がありません。先に npm run build を実行してください`)
  process.exit(1)
}

/** dist 配下の .html を再帰的に列挙する */
function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name)
    if (statSync(full).isDirectory()) return walk(full)
    return full.endsWith('.html') ? [full] : []
  })
}

const htmlCache = new Map()
function readHtml(file) {
  if (!htmlCache.has(file)) htmlCache.set(file, readFileSync(file, 'utf8'))
  return htmlCache.get(file)
}

const idCache = new Map()
function idsOf(file) {
  if (!idCache.has(file)) {
    idCache.set(file, new Set([...readHtml(file).matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])))
  }
  return idCache.get(file)
}

/** リンクのパス部分から、行き先の .html を求める（サイト外へのリンクは null） */
function resolveTarget(fromFile, path) {
  if (path === '') return fromFile
  if (!path.startsWith(BASE)) return null
  const rel = decodeURIComponent(path.slice(BASE.length))
  if (rel === '' || rel.endsWith('/')) return join(DIST_DIR, rel, 'index.html')
  return join(DIST_DIR, rel.endsWith('.html') ? rel : `${rel}.html`)
}

const problems = []
let checked = 0
for (const file of walk(DIST_DIR)) {
  const html = readHtml(file)
  const regions = [
    // トップページ（layout: home）には <main> が無いので、本文の入れ物（#VPContent）からフッターの手前までを見る
    ['本文', html.match(/<main[\s\S]*?<\/main>/)?.[0] ?? html.match(/<div[^>]*\sid="VPContent"[\s\S]*?(?=<footer|$)/)?.[0]],
    ['サイドバー', html.match(/<nav class="nav"[\s\S]*?<\/nav>/)?.[0]],
  ]
  for (const [where, region] of regions) {
    if (!region) continue
    for (const [, href] of region.matchAll(/href="([^"]*#[^"]+)"/g)) {
      const [path, hash] = href.split('#')
      const target = resolveTarget(file, path)
      if (target === null) continue
      checked++
      const page = relative(DIST_DIR, file).replaceAll('\\', '/')
      if (!existsSync(target)) {
        problems.push(`${page}（${where}）: ${href} — ページがありません`)
        continue
      }
      const id = decodeURIComponent(hash)
      if (!idsOf(target).has(id)) problems.push(`${page}（${where}）: ${href} — 「#${id}」が行き先にありません`)
    }
  }
}

const unique = [...new Set(problems)]
if (unique.length > 0) {
  console.error(`[check-anchors] 行き先の無い # リンクが ${unique.length} 件あります（${checked} 件を確認）`)
  for (const p of unique) console.error(`  ✗ ${p}`)
  process.exit(1)
}
console.log(`[check-anchors] # リンク ${checked} 件、すべて行き先があります`)
