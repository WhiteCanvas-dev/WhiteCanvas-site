// features.md（ja/en）の各セクション末尾（次の見出しの前）に <Shots> を 1 行ずつ差し込む。
// 既にある <Shots> 行（と直後の空行）は消してから入れ直す。サイトのルートで実行する:
//   node scripts/screenshots/insert-shots.mjs
// SPECS が「どの画像のどこを強調しているか」の一覧になっているので、撮り直したらここを直す
import { readFileSync, writeFileSync } from 'node:fs'
const F = '/screenshots/features/'
const H = '/screenshots/home/'
// 1 枚: [src, ja ラベル, en ラベル, mark?, focus?]（mark / focus は画像に対する % の [x, y, w, h]）
const S = (src, ja, en, mark, focus, ratio) => ({ src, ja, en, mark, focus, ratio })
// [ja 見出し, en 見出し, 差し込む前の行の条件（省略時は次の見出し）, 枚]
const SPECS = [
  ['## 動画のプレビュー（コンタクトシートとスプライト）', '## Video previews (contact sheets and sprites)', null, [
    S('video-contact-sheet.webp', '右パネルのコンタクトシート', 'Contact sheet in the right panel', [80, 38, 19.5, 9.5], [52, 12, 48, 60]),
    S('video-sprite.webp', 'シークバーのプレビュー（スプライト）', 'Seek-bar preview (sprite)', [36, 81, 12, 13.5], [20, 50, 50, 50]),
  ]],
  ['# ライブラリとソース', '# Library and sources', null, [
    S(H + 'local.webp', 'ソースの設定', 'Source settings', [14, 10.5, 47, 40]),
    S(H + 'files-stay.webp', 'フォルダツリー', 'Folder tree', [3.7, 13.6, 19.1, 61.4], [0, 4, 50, 80]),
  ]],
  ['## 一覧表示とタブ', '## Browsing and tabs', null, [
    S('view-grid.webp', 'グリッド', 'Grid'), S('view-justified.webp', 'フィット', 'Fit'), S('view-masonry.webp', 'マソンリー', 'Masonry'),
  ]],
  ['### カラーテーマ', '### Color themes', null, [
    S('theme-dark.webp', 'ダーク', 'Dark'), S('theme-graphite.webp', 'グラファイト', 'Graphite'), S('theme-midnight.webp', 'ミッドナイト', 'Midnight'),
    S('theme-paper.webp', 'ペーパー', 'Paper'), S('theme-snow.webp', 'スノー', 'Snow'), S('theme-mist.webp', 'ミスト', 'Mist'),
  ]],
  ['### アイコンパネル', '### Icon bar', null, [
    // 1920×342 の帯。16:10 の枠には左端の「…」メニューの周りだけが入る
    S('nav-overflow.webp', '「…」に畳まれた項目', 'Items folded into …', [3.5, 60, 17.5, 33], undefined, 5.61),
    S('nav-contextmenu.webp', '右クリックメニュー', 'Context menu', [1.8, 23.5, 16.8, 7.8]),
    S('nav-toolbar.webp', '検索バーの横に移した状態', 'Moved next to the search bar', [96.8, 3.2, 3, 4.2], [58, 0, 42, 26]),
  ]],
  ['# サムネイルとプレビュー', '# Thumbnails and previews', null, [
    S('thumb-queue.webp', 'キューモニター（進捗）', 'Queue monitor (Progress)', [21.8, 20, 56.3, 60]),
  ]],
  ['## タグ', '## Tags', (l) => l.startsWith('::: tip'), [
    S('tags-panel.webp', '右パネルの候補ツリー', 'Suggestion tree in the right panel', [68, 69, 31.5, 27]),
    S('tags-dialog.webp', '「タグを付与」ダイアログ', 'Assign tags dialog', [35, 23.2, 30, 53.6]),
  ]],
  ['## 検索', '## Search', null, [
    S('search-suggest.webp', '入力中の候補', 'Suggestions while typing', [6.6, 7, 92.2, 21]),
    S('search-ext.webp', 'ext: の下の候補', 'Keys under ext:', [6.6, 7, 92.2, 10]),
  ]],
  ['# ビューアー', '# Viewer', null, [
    S('viewer-image.webp', '画像', 'Image'),
    S('viewer-detail.webp', '右パネル', 'Right panel', [70.8, 0, 29.2, 39]),
    S('viewer-spread.webp', '書庫の見開き', 'Archive spread'),
  ]],
  ['## 書庫のバーチャル展開', '## Virtual expansion of archives', null, [
    S('virtual-expansion-dialog.webp', '展開するファイルを選ぶ', 'Choosing entries to expand'),
    S('virtual-expansion-grid.webp', '展開後の一覧', 'Expanded items in the grid'),
  ]],
  ['### AI メタデータ', '### AI metadata', null, [
    S(H + 'ai-images.webp', 'プロンプトの表示', 'Prompt display', [67.5, 52, 32, 39.5]),
  ]],
  ['### AI タグ付け', '### AI tagging', (l) => l.startsWith('::: info'), [
    S('ai-tagger.webp', '候補ダイアログ', 'Suggestions dialog', [30.3, 30.2, 39.5, 39.4]),
  ]],
  ['### AI チャット', '### AI chat', null, [
    S(H + 'ai-chat.webp', 'AI チャット', 'AI chat', [3.5, 12.5, 19.5, 85], [0, 6, 48, 80]),
  ]],
  ['## MCP サーバー', '## MCP server', null, [
    S(H + 'mcp.webp', 'MCP サーバーの設定', 'MCP server settings', [14.5, 6.5, 38.5, 43.5]),
  ]],
  ['## バックアップと設定の移行', '## Backup and moving settings', null, [
    S('backup.webp', 'バックアップの設定', 'Backup settings', [14.5, 6.5, 38.5, 37.5]),
  ]],
  ['## 通知', '## Notifications', null, [
    S('notifications.webp', '通知センター', 'Notification center', [77.5, 3.4, 22, 22.5]),
  ]],
]
const q = (s) => `'${s.replace(/'/g, "\\'")}'`
const arr = (a) => `[${a.join(', ')}]`
function line(items, which) {
  const objs = items.map((s) => {
    const parts = [`src: ${q(s.src)}`, `label: ${q(which === 0 ? s.ja : s.en)}`]
    if (s.mark) parts.push(`mark: ${arr(s.mark)}`)
    if (s.focus) parts.push(`focus: ${arr(s.focus)}`)
    if (s.ratio) parts.push(`ratio: ${s.ratio}`)
    return `{ ${parts.join(', ')} }`
  }).join(', ')
  return `<Shots dir="${F}" :items="[${objs}]" />`
}
// 「できること」は話題ごとのページに分けた。見出しを、どのページにあるかで探して差し込む
const PAGES = ['library', 'browsing', 'thumbnails', 'viewer', 'files', 'more-features']
function apply(dir, which) {
  const files = PAGES.map((p) => `${dir}/${p}.md`)
  const docs = files.map((file) => {
    const raw = readFileSync(file, 'utf8')
    const eol = raw.includes('\r\n') ? '\r\n' : '\n'
    return { file, eol, lines: raw.split(eol) }
  })
  for (const d of docs) applyOne(d, which, docs)
  for (const d of docs) writeFileSync(d.file, d.lines.join(d.eol))
  console.log(`${dir}: ${SPECS.length} inserted`)
}
function applyOne(doc, which, docs) {
  if (doc !== docs[0]) return
  for (const d of docs) {
    // このスクリプトが入れた <Shots> 行（dir が機能一覧の画像のもの）と、その直後の空行を消す。
    // dir を付けずに手で置いた <Shots>（設定画面などの画像）は消さない
    const mine = (l) => l.startsWith('<Shots dir="' + F + '"')
    d.lines = d.lines.filter((l, i, a) => !(mine(l) || (l === '' && i > 0 && mine(a[i - 1]))))
  }
  for (const spec of SPECS) {
    const head = spec[which]
    const stop = spec[2]
    const d = docs.find((x) => x.lines.some((l) => l === head || l.startsWith(head + ' ')))
    if (!d) throw new Error(`heading not found: ${head}`)
    const lines = d.lines
    const start = lines.findIndex((l) => l === head || l.startsWith(head + ' '))
    let end = lines.findIndex((l, i) => i > start && (l.startsWith('## ') || l.startsWith('### ') || (stop && stop(l))))
    if (end < 0) end = lines.length
    lines.splice(end, 0, line(spec[3], which), '')
  }
}
apply('guide', 0)
apply('en/guide', 1)
