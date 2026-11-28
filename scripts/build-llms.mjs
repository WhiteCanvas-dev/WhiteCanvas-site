// AI に読ませるためのファイルを、読む人ごとに分けて書き出す（ビルドのあと。postbuild）。
//
//   llms-guide.txt   使う人向け: ガイド（使い方）とダウンロード
//   llms-develop.txt 作る人向け: 開発（Extension・Skin の作り方）とリファレンス
//   llms-full.txt    両方
//   llms.txt         上の 3 つと、ページの一覧
//
// 各ページの Markdown（dist/**/*.md）は vitepress-plugin-llms が書く。プラグインの llms.txt・llms-full.txt は
// 1 つにまとめることしかできず、ページの並びも名前順なので、ここで作り直す（config.ts でプラグインの分は止めてある）。
// ページの並びはサイドバーと同じにする（AI も、人が読む順に読んだほうが話がつながる）。
// サイドバーの並びは config.ts で組み立てているので、ビルドした HTML のサイドバーから読む（並びを 2 か所に書かない）。
//   node scripts/build-llms.mjs
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const DIST = '.vitepress/dist'
const BASE = '/WhiteCanvas-site/'

// そのページのサイドバーに並ぶページを、上から順に返す（見出しへのリンク #… は除く）
function sidebarPages(htmlFile) {
  const h = readFileSync(join(DIST, htmlFile), 'utf8')
  const start = h.indexOf('class="VPSidebar')
  if (start < 0) throw new Error(`${htmlFile} にサイドバーがありません`)
  const side = h.slice(start, h.indexOf('</aside>', start))
  const paths = [...side.matchAll(/href="([^"#]+)"/g)].map((m) => m[1])
  return [...new Set(paths)].map((p) => {
    // /WhiteCanvas-site/develop/ → develop.md（プラグインはフォルダの index を親の名前で書く）
    const rel = p.slice(BASE.length)
    return rel.endsWith('/') ? rel.slice(0, -1) + '.md' : rel.replace(/\.html$/, '.md')
  })
}

// 1 ページ分の Markdown。先頭の url の行は、ページの区切りが分かるように残し、
// 見出しの {#id} はサイトの中のリンク用で AI には要らないので外す
function page(md) {
  const file = join(DIST, md)
  if (!existsSync(file)) throw new Error(`${md} がありません（vitepress-plugin-llms が書いていない）`)
  return readFileSync(file, 'utf8')
    .replace(/\r\n/g, '\n')
    .replace(/^(#{1,6} .*?) \{#[^}]+\}$/gm, '$1')
    .trim()
}

const title = (md) => (page(md).match(/^# (.+)$/m) || [, md])[1]

const sections = [
  { name: 'ガイド（使い方）', pages: [...sidebarPages('guide/what-is-whitecanvas.html'), 'download.md'] },
  { name: '開発（Extension・Skin の作り方）', pages: sidebarPages('develop/index.html') },
  { name: 'リファレンス', pages: sidebarPages('reference/api.html') },
]
const [guide, develop, reference] = sections

const header = (what) =>
  `# WhiteCanvas — ${what}\n\n` +
  '> AI 生成画像・動画のための統合メディア管理アプリ WhiteCanvas のドキュメントです。\n' +
  '> 各ページの先頭の url の行が、ページの区切りです。'

function bundle(file, what, secs) {
  const body = secs.flatMap((s) => s.pages.map(page)).join('\n\n')
  const text = `${header(what)}\n\n${body}\n`
  writeFileSync(join(DIST, file), text)
  return { file, chars: text.length, pages: secs.reduce((n, s) => n + s.pages.length, 0) }
}

const outputs = [
  bundle('llms-guide.txt', '使い方（ガイド）', [guide]),
  bundle('llms-develop.txt', 'Extension・Skin の作り方（開発とリファレンス）', [develop, reference]),
  bundle('llms-full.txt', 'すべてのページ', sections),
]

const man = (n) => `約 ${Math.round(n / 10000)} 万文字`
const [g, d, f] = outputs
const index = [
  '# WhiteCanvas',
  '',
  '> AI 生成画像・動画のための統合メディア管理アプリ WhiteCanvas の、使い方（ガイド）と Extension・Skin の作り方（開発・リファレンス）。',
  '',
  '読む目的に合わせて、次のどれか 1 つを読んでください。',
  '',
  `- [llms-guide.txt](${BASE}llms-guide.txt): 使い方を知りたいとき（ガイド ${g.pages} ページ・${man(g.chars)}）`,
  `- [llms-develop.txt](${BASE}llms-develop.txt): Extension・Skin を作るとき（開発とリファレンス ${d.pages} ページ・${man(d.chars)}）`,
  `- [llms-full.txt](${BASE}llms-full.txt): すべて（${f.pages} ページ・${man(f.chars)}）`,
  '',
  '1 ページだけ読むときは、下の一覧の各ページ（Markdown）を読んでください。',
  '',
  ...sections.flatMap((s) => [`## ${s.name}`, '', ...s.pages.map((p) => `- [${title(p)}](${BASE}${p})`), '']),
].join('\n')
writeFileSync(join(DIST, 'llms.txt'), index)

for (const o of outputs) console.log(`[llms] ${o.file}: ${o.pages} ページ・${o.chars} 文字`)
console.log('[llms] llms.txt を書きました')
