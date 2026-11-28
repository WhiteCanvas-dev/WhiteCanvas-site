#!/usr/bin/env node
// Extension API カタログ（.vitepress/data/extension-api.ts）と WhiteCanvas 本体を突き合わせるスクリプト。
//
// 1. 同梱 Extension（本体の extensions/core と extensions/bundled）のソースから API・Hook の使用状況を集計し、
//    .vitepress/data/extension-usage.generated.json に書き出す（extension-api.ts がこれを読んで usedBy を埋める）
// 2. 本体とカタログの差分（未掲載 API・削除された API・Hook・同梱 Extension）を警告する
//
// 差分は警告のみで、常に exit 0 で終わる（ビルドを止めない）。本体リポジトリが見つからない環境
// （GitHub Actions のデプロイなど。本体は private で checkout されない）では、警告を 1 行出して
// 既存の生成ファイルをそのまま使う。
//
// 使い方:
//   npm run sync-api
//   WHITECANVAS_DIR=/path/to/WhiteCanvas npm run sync-api   # 本体の場所を明示する（既定はサイトの隣の ../WhiteCanvas）
//
// 外部依存なし（Node 24。データの .ts は Node の型注釈除去でそのまま import する）。

import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const SITE_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const WC_DIR = resolve(process.env.WHITECANVAS_DIR || join(SITE_DIR, '..', 'WhiteCanvas'))
const DATA_FILE = join(SITE_DIR, '.vitepress', 'data', 'extension-api.ts')
const OUT_FILE = join(SITE_DIR, '.vitepress', 'data', 'extension-usage.generated.json')

// 集計対象の Extension 置き場。本体は同梱の有無でフォルダを分けている（本体の T172）:
// core = コア・bundled = 同梱・extras = 同梱しない公式・dev = 開発用。サイトでは同梱分だけを紹介するので
// core と bundled だけを読む（以前は extensions/extensions に同梱しないものが混ざっていて、ID の一覧で除いていた）
const EXTENSION_ROOTS = ['extensions/core', 'extensions/bundled']
// 読まないディレクトリ。Native のビルド産物・依存・同梱バイナリにはソースが無く、走査が遅くなるだけ
const SKIP_DIRS = new Set(['target', 'node_modules', 'bin', '.git'])
// 読むファイル（拡張子で判定することで .wce や exe などのバイナリを避ける）
const JS_EXTS = ['.js', '.mjs', '.cjs']

// ─────────────────────────────────────────────────────────────
// 意図的にカタログから外しているもの（警告を抑制する）。理由を必ず書く
// ─────────────────────────────────────────────────────────────

/** 本体の APP_API_JS にあるがカタログに載せない app.* 関数 */
const IGNORE_UNLISTED_API = new Map([
  ['app.ui.openWindow', 'devtools などコアバンドル型 WebView 専用。ユーザー Extension には別ウィンドウを提供しない方針（api-reference でも公開 API 扱いしていない）'],
])

/** カタログにあるが本体の APP_API_JS に無くても警告しない signature のキー */
const IGNORE_MISSING_API = new Map([])

/** コアが発火しているがカタログの Hook 一覧に載せないもの */
const IGNORE_UNLISTED_HOOKS = new Map([])

/**
 * カタログに載っているがコアの発火箇所が grep で見つからない Hook。
 * 発火関数を経由せずに呼ばれるものなど、存在は確認済みのものだけを入れる
 */
const IGNORE_MISSING_HOOKS = new Map([
  // app.ffmpeg.start のジョブの知らせ。ffmpeg_jobs.rs が Hook 名と payload の組をチャネルに送り（notify_tx.send(("ffmpeg-job-…", payload))）、
  // 受け取った側が Hook 名を変数で fire_scoped に渡すので、発火関数の第 2 引数の文字列リテラルとしては見つからない
  ['ffmpeg-job-progress', 'ffmpeg_jobs.rs がチャネル経由で発火する（Hook 名は変数で渡る）。本体の api-reference §1.5 に記載あり'],
  ['ffmpeg-job-done', 'ffmpeg_jobs.rs がチャネル経由で発火する（Hook 名は変数で渡る）。本体の api-reference §1.5 に記載あり'],
])

/** 本体にあるがカタログの bundledExtensions に載せない Extension ID */
const IGNORE_UNLISTED_EXTENSIONS = new Map([
  ['archive-pack', 'Pack（type: "bundle"）。入れ物で、自分では動かず API も Hook も使わない（中身の archive-rar・archive-7z は同梱しない公式の extras）'],
])

/** カタログにあるが本体に無くても警告しない Extension ID */
const IGNORE_MISSING_EXTENSIONS = new Map([])

// ─────────────────────────────────────────────────────────────
// 共通
// ─────────────────────────────────────────────────────────────

const warnings = { api: 0, hooks: 0, extensions: 0 }

function warn(kind, message) {
  warnings[kind]++
  console.warn(`  ⚠ ${message}`)
}

/** ファイルを再帰的に列挙する（SKIP_DIRS は降りない） */
function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name)
    const st = statSync(full)
    if (st.isDirectory()) {
      if (!SKIP_DIRS.has(name)) walk(full, out)
    } else {
      out.push(full)
    }
  }
  return out
}

/** キー順・配列順を安定ソートした連想配列にする（生成 JSON の差分を小さくするため） */
function sortedRecord(map) {
  const obj = {}
  for (const key of [...map.keys()].sort()) obj[key] = [...map.get(key)].sort()
  return obj
}

function addTo(map, key, value) {
  if (!map.has(key)) map.set(key, new Set())
  map.get(key).add(value)
}

/**
 * JS のコメントを取り除く。コメント内の `app.x.y(` の言及（説明文や使い方の例）を
 * 使用として数えないため。文字列・テンプレートリテラルの中の `//`（URL など）は残す。
 * 正規表現リテラルは厳密に扱っていないが、同梱 Extension の範囲では問題ないことを確認済み
 */
function stripJsComments(src) {
  let out = ''
  let i = 0
  const n = src.length
  while (i < n) {
    const c = src[i]
    const next = src[i + 1]
    if (c === '/' && next === '/') {
      while (i < n && src[i] !== '\n') i++
      continue
    }
    if (c === '/' && next === '*') {
      const end = src.indexOf('*/', i + 2)
      const stop = end === -1 ? n : end + 2
      // 行番号がずれないよう改行だけ残す
      out += src.slice(i, stop).replace(/[^\n]/g, '')
      i = stop
      continue
    }
    if (c === '"' || c === "'" || c === '`') {
      const quote = c
      out += c
      i++
      while (i < n && src[i] !== quote) {
        if (src[i] === '\\') {
          out += src[i] + (src[i + 1] ?? '')
          i += 2
          continue
        }
        // 通常の文字列は改行で終わる（閉じ忘れで以降を全部文字列扱いしないため）
        if (quote !== '`' && src[i] === '\n') break
        out += src[i]
        i++
      }
      if (i < n && src[i] === quote) {
        out += quote
        i++
      }
      continue
    }
    out += c
    i++
  }
  return out
}

/** カタログの signature から app.<ns>.<method> のキーを取り出す（extension-api.ts の apiKeysOf と同じ規則） */
function apiKeysOf(signature) {
  // 'app.meta.extractImage(mediaId) / extractVideo(mediaId)' のように 1 項目に複数の関数を並べた形もある
  const head = signature.match(/^app\.(\w+)\.(\w+)\s*\(/)
  if (!head) return []
  const keys = [`app.${head[1]}.${head[2]}`]
  for (const m of signature.matchAll(/\/\s*(\w+)\s*\(/g)) keys.push(`app.${head[1]}.${m[1]}`)
  return keys
}

// ─────────────────────────────────────────────────────────────
// 本体の存在確認
// ─────────────────────────────────────────────────────────────

const JS_RUNTIME_RS = join(WC_DIR, 'src-tauri', 'src', 'js_runtime.rs')
if (!existsSync(JS_RUNTIME_RS) || !EXTENSION_ROOTS.every((r) => existsSync(join(WC_DIR, r)))) {
  console.warn(`[sync-api] WhiteCanvas 本体が見つからないためスキップします（${WC_DIR}）。既存の ${relative(SITE_DIR, OUT_FILE)} を使います`)
  process.exit(0)
}

console.log(`[sync-api] 本体: ${WC_DIR}`)

// ─────────────────────────────────────────────────────────────
// 1. 同梱 Extension の使用状況を集計
// ─────────────────────────────────────────────────────────────

/** @type {{ id: string, dir: string, kind: string }[]} */
const extensions = []
for (const root of EXTENSION_ROOTS) {
  const rootDir = join(WC_DIR, root)
  for (const name of readdirSync(rootDir).sort()) {
    const dir = join(rootDir, name)
    const manifestPath = join(dir, 'manifest.json')
    if (!statSync(dir).isDirectory() || !existsSync(manifestPath)) continue
    let manifest
    try {
      manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
    } catch (e) {
      console.warn(`  ⚠ manifest.json を読めません: ${relative(WC_DIR, manifestPath)}（${e.message}）`)
      continue
    }
    if (typeof manifest.id !== 'string' || manifest.id === '') {
      console.warn(`  ⚠ manifest.json に id がありません: ${relative(WC_DIR, manifestPath)}`)
      continue
    }
    extensions.push({ id: manifest.id, dir, manifest })
  }
}

const apiUsage = new Map()
const hookUsage = new Map()

// `app.<ns>.<method>` の参照。呼び出し `app.x.y(` だけでなく、`forEach(app.thumb.deleteFrames)` のような
// 関数参照の受け渡しも使用として数える（別名代入・分割代入は同梱 Extension で使われていないことを確認済み）
const API_REF_RE = /(?<![\w$.])app\.([A-Za-z_$][\w$]*)\.([A-Za-z_$][\w$]*)\b/g
// Hook の購読。APP_API_JS では app.hooks.register(name, fn) と、settings-changed を購読する
// app.settings.onChange(fn) の 2 つが __wc_hook_reg を呼ぶ
const HOOK_REGISTER_RE = /(?<![\w$.])app\.hooks\.register\(\s*(['"`])([^'"`]+)\1/g
const SETTINGS_ON_CHANGE_RE = /(?<![\w$.])app\.settings\.onChange\s*\(/

for (const ext of extensions) {
  const hooks = Array.isArray(ext.manifest.hooks) ? ext.manifest.hooks : []
  for (const h of hooks) if (typeof h === 'string') addTo(hookUsage, h, ext.id)

  const files = walk(ext.dir).filter((f) => JS_EXTS.some((e) => f.endsWith(e)))
  for (const file of files) {
    const code = stripJsComments(readFileSync(file, 'utf8'))
    for (const m of code.matchAll(API_REF_RE)) addTo(apiUsage, `app.${m[1]}.${m[2]}`, ext.id)
    for (const m of code.matchAll(HOOK_REGISTER_RE)) addTo(hookUsage, m[2], ext.id)
    if (SETTINGS_ON_CHANGE_RE.test(code)) addTo(hookUsage, 'settings-changed', ext.id)
  }
}

const generated = { api: sortedRecord(apiUsage), hooks: sortedRecord(hookUsage) }
const json = JSON.stringify(generated, null, 2) + '\n'
const previous = existsSync(OUT_FILE) ? readFileSync(OUT_FILE, 'utf8') : null
if (previous !== json) {
  writeFileSync(OUT_FILE, json)
  console.log(`[sync-api] ${relative(SITE_DIR, OUT_FILE)} を更新しました（API ${apiUsage.size} 件 / Hook ${hookUsage.size} 件 / Extension ${extensions.length} 件）`)
} else {
  console.log(`[sync-api] ${relative(SITE_DIR, OUT_FILE)} は最新です（API ${apiUsage.size} 件 / Hook ${hookUsage.size} 件 / Extension ${extensions.length} 件）`)
}

// ─────────────────────────────────────────────────────────────
// 2. 本体とカタログの差分チェック（警告のみ）
// ─────────────────────────────────────────────────────────────

let data
try {
  data = await import(pathToFileURL(DATA_FILE).href)
} catch (e) {
  console.warn(`[sync-api] ${relative(SITE_DIR, DATA_FILE)} を読めないため差分チェックをスキップします（${e.message}）`)
  process.exit(0)
}

// ── API ──────────────────────────────────────────────────────

/** APP_API_JS の `var app = (function () { ... return { ns: { method: function ... } } })()` から app.* を取り出す */
function parseAppApi(rs) {
  const start = rs.indexOf('const APP_API_JS: &str = r#"')
  const end = rs.indexOf('"#;', start)
  if (start === -1 || end === -1) throw new Error('js_runtime.rs に APP_API_JS が見つかりません')
  const js = stripJsComments(rs.slice(start, end))
  const appStart = js.indexOf('var app = (function')
  if (appStart === -1) throw new Error('APP_API_JS に `var app = (function` が見つかりません')
  const body = js.slice(appStart)

  // return { の直下（深さ 1）が名前空間、その直下（深さ 2）の `name: function` がメソッド。
  // インデントではなく波括弧の深さで判定する（整形が変わっても壊れないように）
  const ret = body.search(/return\s*\{/)
  const keys = new Set()
  let depth = 0
  let ns = null
  const src = body.slice(ret + body.slice(ret).indexOf('{'))
  const tokenRe = /([A-Za-z_$][\w$]*)\s*:\s*(\{|function\b)|\{|\}|(['"`])(?:\\.|(?!\3).)*\3/gs
  for (const m of src.matchAll(tokenRe)) {
    const tok = m[0]
    if (m[3]) continue // 文字列リテラル
    if (m[1]) {
      if (depth === 1 && m[2] === '{') ns = m[1]
      else if (depth === 2 && m[2] === 'function' && ns) keys.add(`app.${ns}.${m[1]}`)
      if (m[2] === '{') depth++
      continue
    }
    if (tok === '{') depth++
    else if (tok === '}') {
      depth--
      if (depth === 1) ns = null
      if (depth === 0) break
    }
  }
  return keys
}

const coreApi = parseAppApi(readFileSync(JS_RUNTIME_RS, 'utf8'))
const catalogApi = new Map() // app.x.y → signature
for (const ns of data.namespaces) {
  for (const m of ns.methods) {
    const keys = apiKeysOf(m.signature)
    if (keys.length === 0) warn('api', `signature から app.<ns>.<method> を読み取れません: ${m.signature}`)
    for (const k of keys) catalogApi.set(k, m.signature)
  }
}

console.log(`\n[API] 本体 ${coreApi.size} 件 / カタログ ${catalogApi.size} 件`)
for (const key of [...coreApi].sort()) {
  if (catalogApi.has(key) || IGNORE_UNLISTED_API.has(key)) continue
  warn('api', `未掲載: ${key}（本体の APP_API_JS にあるがカタログに無い）`)
}
for (const [key, sig] of [...catalogApi].sort()) {
  if (coreApi.has(key) || IGNORE_MISSING_API.has(key)) continue
  warn('api', `本体に無い: ${key}（カタログの「${sig}」。削除・改名された可能性）`)
}
// 同梱 Extension が使っているのに本体に無い呼び出し（typo や削除済み API の呼び残し）
for (const key of [...apiUsage.keys()].sort()) {
  if (coreApi.has(key)) continue
  warn('api', `本体に無い API を同梱 Extension が参照: ${key}（${[...apiUsage.get(key)].sort().join(', ')}）`)
}

// ── Hook ─────────────────────────────────────────────────────

// コアの Hook 発火は hook.rs の fire_notification / fire_scoped / fire_fanout_collect / fire_collect_by_extension /
// fire_interceptor / fire_pipeline のいずれかを通る（第 2 引数が Hook 名）。フロントエンド起点の Hook（selection-changed・
// media-focused・*-action）は Tauri コマンド fire_hook 経由で、Hook 名は呼び出し側の hookName にある。
// 右クリックメニューの actionHook は Hook 名が変数なので文字列リテラルの抽出には掛からない
const RUST_FIRE_RE = /\bfire_(?:notification|scoped|fanout_collect|collect_by_extension|interceptor|pipeline)\s*\(\s*[^,()]+,\s*"([^"]+)"/g
const FRONT_FIRE_RE = /invoke\s*(?:<[^>]*>)?\s*\(\s*['"]fire_hook['"]\s*,\s*\{\s*hookName\s*:\s*['"`]([^'"`]+)['"`]/g

const coreHooks = new Map() // Hook 名 → 発火箇所（相対パス）
for (const file of walk(join(WC_DIR, 'src-tauri', 'src')).filter((f) => f.endsWith('.rs'))) {
  const rs = readFileSync(file, 'utf8')
  for (const m of rs.matchAll(RUST_FIRE_RE)) addTo(coreHooks, m[1], relative(WC_DIR, file).replaceAll('\\', '/'))
}
for (const file of walk(join(WC_DIR, 'src')).filter((f) => /\.(ts|vue|js)$/.test(f))) {
  const src = readFileSync(file, 'utf8')
  for (const m of src.matchAll(FRONT_FIRE_RE)) addTo(coreHooks, m[1], relative(WC_DIR, file).replaceAll('\\', '/'))
}

const catalogHooks = new Set(data.hooks.map((h) => h.name))
console.log(`\n[Hook] 本体の発火 ${coreHooks.size} 件 / カタログ ${catalogHooks.size} 件`)
for (const name of [...coreHooks.keys()].sort()) {
  if (catalogHooks.has(name) || IGNORE_UNLISTED_HOOKS.has(name)) continue
  warn('hooks', `未掲載: ${name}（発火: ${[...coreHooks.get(name)].sort().join(', ')}）`)
}
for (const name of [...catalogHooks].sort()) {
  if (coreHooks.has(name) || IGNORE_MISSING_HOOKS.has(name)) continue
  warn('hooks', `本体で発火が見つからない: ${name}（削除・改名された可能性）`)
}

// ── 同梱 Extension ────────────────────────────────────────────

const coreExtIds = new Set(extensions.map((e) => e.id))
const catalogExtIds = new Set(data.bundledExtensions.map((e) => e.id))
console.log(`\n[同梱 Extension] 本体 ${coreExtIds.size} 件 / カタログ ${catalogExtIds.size} 件`)
for (const id of [...coreExtIds].sort()) {
  if (catalogExtIds.has(id) || IGNORE_UNLISTED_EXTENSIONS.has(id)) continue
  warn('extensions', `未掲載: ${id}（本体の ${EXTENSION_ROOTS.join(' / ')} にあるがカタログに無い）`)
}
for (const id of [...catalogExtIds].sort()) {
  if (coreExtIds.has(id) || IGNORE_MISSING_EXTENSIONS.has(id)) continue
  warn('extensions', `本体に無い: ${id}（削除・改名された可能性）`)
}

const total = warnings.api + warnings.hooks + warnings.extensions
console.log(
  `\n[sync-api] 差分 ${total} 件（API ${warnings.api} / Hook ${warnings.hooks} / 同梱 Extension ${warnings.extensions}）` +
    (total > 0 ? '。カタログを更新するか、意図的な除外ならスクリプトの除外リストに理由付きで追加してください' : ''),
)
