// JS API・Hook の一覧を、AI に読ませるための Markdown にして reference/api.md・hooks.md に書き込む。
//
// 2 つのページは、画面では部品（ExtensionApiCatalog）がデータ（.vitepress/data/extension-api.ts）から表を組み立てるので、
// Markdown の本文には一覧が無い。そのままだと、AI 向けのファイル（llms-full.txt・各ページの .md。vitepress-plugin-llms）に
// 一覧が入らない。そこで、同じデータから作った文を <llm-only> の中に書く（画面の HTML からはプラグインが外す）。
//
// prebuild で毎回流す。データを直したら作り直される。中身が変わらなければファイルは書き換えない。
//   node scripts/gen-llm-catalog.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { namespaces, hooks } from '../.vitepress/data/extension-api.ts'

const START = '<!-- llm-catalog:start（scripts/gen-llm-catalog.mjs が書く。手で直さない） -->'
const END = '<!-- llm-catalog:end -->'

const code = (s) => '`' + s + '`'
const fence = (s) => '```js\n' + s.trim() + '\n```'

function apiMarkdown() {
  const out = ['## API の一覧（AI 向け）', '']
  for (const ns of namespaces) {
    out.push(`### ${ns.name}`, '', ns.summary, '')
    for (const m of ns.methods) {
      out.push(`#### ${code(m.signature)}${m.status === 'deprecated' ? '（非推奨）' : ''}`, '')
      out.push(`- 権限: ${m.permission ? code(m.permission) : '不要'}`)
      if (m.returns) out.push(`- 戻り値: ${m.returns}`)
      out.push('', m.summary, '')
      if (m.example) out.push(fence(m.example), '')
    }
  }
  return out.join('\n')
}

function hooksMarkdown() {
  const out = ['## Hook の一覧（AI 向け）', '']
  for (const h of hooks) {
    out.push(`### ${code(h.name)}（${h.category}）`, '')
    out.push(`- payload: ${h.payload}`)
    if (h.returns) out.push(`- 戻り値: ${h.returns}`)
    out.push('', h.summary, '')
  }
  return out.join('\n')
}

function write(file, body) {
  const raw = readFileSync(file, 'utf8')
  const eol = raw.includes('\r\n') ? '\r\n' : '\n'
  const src = raw.replace(/\r\n/g, '\n')
  const block = `${START}\n<llm-only>\n\n${body}\n</llm-only>\n${END}`
  const i = src.indexOf(START)
  const j = src.indexOf(END)
  const next = i >= 0 && j > i ? src.slice(0, i) + block + src.slice(j + END.length) : src.replace(/\n*$/, '\n\n') + block + '\n'
  if (next === src) return console.log(`[llm-catalog] ${file} は最新です`)
  writeFileSync(file, eol === '\r\n' ? next.replace(/\n/g, '\r\n') : next)
  console.log(`[llm-catalog] ${file} を書き直しました`)
}

write('reference/api.md', apiMarkdown())
write('reference/hooks.md', hooksMarkdown())
