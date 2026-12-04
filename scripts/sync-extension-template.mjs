#!/usr/bin/env node
// Extension のリポジトリに入れるファイル（Release のワークフロー一式）を、WhiteCanvas 本体から
// public/extension-template/ に写すスクリプト。「ビルドと配布」→「一覧に載せる」のページが、
// これを ZIP・ファイル単位のダウンロードと、本文のコード表示に使う。
//
// 写すもの（本体の正）:
//   scripts/ext-repo-template/.github/workflows/release.yml → release.yml
//   scripts/pack-wce.mjs                                    → pack-wce.mjs
//   scripts/ext-repo-template/.gitattributes                → gitattributes（public に . で始まる名前を置かない）
//   scripts/ext-repo-template/.gitignore                    → gitignore
//   scripts/ext-repo-template/AGENTS.md・CLAUDE.md           → AGENTS.md・CLAUDE.md（AI のエージェント向け。「AI で作る」のページが使う）
//   必須の 2 つ（release.yml・pack-wce.mjs）を、リポジトリに置く形（.github/…）で固めた whitecanvas-extension-template.zip
//   （.gitattributes・.gitignore は作者がすでに持っていることが多く、上書きすると消えるので ZIP に入れない。
//    入れるかは作者が判断する。ページでは個別のファイルと中身を示す）
//
// 本体の ZIP の作り方（pack-wce.mjs の buildZip）を使うので、同じ中身なら同じ ZIP になり、差分が出ない。
// 本体が見つからない環境（GitHub Actions のデプロイ。本体は非公開で checkout されない）では、
// 1 行の警告を出して、コミット済みのファイルをそのまま使う（常に exit 0。ビルドを止めない）。
//
// 使い方:
//   npm run sync-template
//   WHITECANVAS_DIR=/path/to/WhiteCanvas npm run sync-template   # 本体の場所（既定はサイトの隣の ../WhiteCanvas）

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const SITE_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const WC_DIR = resolve(process.env.WHITECANVAS_DIR || join(SITE_DIR, '..', 'WhiteCanvas'))
const OUT_DIR = join(SITE_DIR, 'public', 'extension-template')
const ZIP_NAME = 'whitecanvas-extension-template.zip'

// [本体からのパス, public に置く名前, ZIP の中のパス（null なら ZIP に入れない）]
const FILES = [
  ['scripts/ext-repo-template/.github/workflows/release.yml', 'release.yml', '.github/workflows/release.yml'],
  ['scripts/pack-wce.mjs', 'pack-wce.mjs', '.github/scripts/pack-wce.mjs'],
  ['scripts/ext-repo-template/.gitattributes', 'gitattributes', null],
  ['scripts/ext-repo-template/.gitignore', 'gitignore', null],
  ['scripts/ext-repo-template/AGENTS.md', 'AGENTS.md', null],
  ['scripts/ext-repo-template/CLAUDE.md', 'CLAUDE.md', null],
]

/** 中身が同じなら書かない（日時だけの差分を作らない）。書いたら true */
function writeIfChanged(path, data) {
  if (existsSync(path) && Buffer.compare(readFileSync(path), data) === 0) return false
  writeFileSync(path, data)
  return true
}

async function main() {
  const missing = FILES.map(([from]) => from).filter((from) => !existsSync(join(WC_DIR, from)))
  if (missing.length > 0) {
    console.warn(`[sync-template] 本体が見つからないので、コミット済みのファイルを使います（${WC_DIR}）`)
    return
  }
  mkdirSync(OUT_DIR, { recursive: true })
  // 改行は LF にそろえる（Windows の作業ツリーが CRLF でも、配るファイルと ZIP が環境で変わらないように）
  const read = (from) => Buffer.from(readFileSync(join(WC_DIR, from), 'utf8').replace(/\r\n/g, '\n'), 'utf8')
  const changed = []
  const entries = []
  for (const [from, name, inZip] of FILES) {
    const data = read(from)
    if (writeIfChanged(join(OUT_DIR, name), data)) changed.push(name)
    if (inZip) entries.push([inZip, data])
  }
  const { buildZip } = await import(pathToFileURL(join(WC_DIR, 'scripts', 'pack-wce.mjs')).href)
  entries.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
  if (writeIfChanged(join(OUT_DIR, ZIP_NAME), buildZip(entries))) changed.push(ZIP_NAME)
  console.log(changed.length > 0 ? `[sync-template] 更新しました: ${changed.join(', ')}` : '[sync-template] 最新です')
}

main().catch((e) => {
  // ビルドは止めない。理由だけ残してコミット済みのファイルを使う
  console.warn(`[sync-template] 失敗したので、コミット済みのファイルを使います: ${e.message}`)
})
