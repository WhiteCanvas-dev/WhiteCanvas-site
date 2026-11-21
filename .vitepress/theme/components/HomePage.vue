<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import ChangelogList from './ChangelogList.vue'
import Shots from './Shots.vue'
import HeroFlow from './HeroFlow.vue'

// トップページ。推しポイントを 1 つずつ大きなセクションにして、文章とスクリーンショットを並べる。
// スクリーンショットは public/screenshots/home/ に置き、POINT_IMAGES（または Point.image）に public/ からの
// パスを書く（無いセクションは同じ大きさの枠だけを出す）。クリックで拡大できる（Shots.vue）

interface Point {
  id: string
  title: string
  body: string
  /** 本文の下に並べる 3 つの要点（チェック付き） */
  checks: string[]
  /** 要点の下に小さく添える注（例外を書く。無ければ出さない） */
  note?: string
  link: { text: string; href: string }
  /** public/ からのパス（例: '/screenshots/home/search.webp'）。無ければ POINT_IMAGES、それも無ければ枠だけを出す */
  image?: string
}

/** 1 つの推しポイントに出すスクリーンショット。複数ならスライドショーになる（Shots.vue） */
interface PointShot {
  src: string
  label?: string
  /** 強調する範囲（画像に対する % の [x, y, w, h]）。Shots.vue 参照 */
  mark?: [number, number, number, number]
  /** 枠に出す範囲。省略すると mark の周りを出す */
  focus?: [number, number, number, number]
}

interface Copy {
  eyebrow: string
  title: string
  lead: string
  download: string
  guide: string
  placeholder: string
  newsTitle: string
  newsAll: string
  points: Point[]
  /** 大見出しにしない機能の短い紹介（カードの一覧。押すと「できること」の該当の節へ） */
  /** 大見出しにするほどではないが前に出したい売り（整理の土台と AI のあいだに置く一列） */
  highlights: { title: string; items: { icon: string; title: string; body: string; href: string }[] }
  more: { title: string; items: { title: string; body: string; href: string }[]; link: { text: string; href: string } }
  /** 導入前に確認（動く環境・入れ方・同梱物・料金） */
  reqs: { title: string; items: { title: string; body: string }[]; link: { text: string; href: string } }
}

/** 推しポイントごとのスクリーンショット（ja / en 共通。画面は日本語 UI） */
/**
 * 冒頭のカバーフローに流す画面（Skin・表示モードを取り混ぜる）。ラベルは ja / en。
 * 画像は public/screenshots/hero/（幅 1280px の軽量版）。ライトテーマの画面は撮り直してから足す
 */
const HERO_ITEMS: { src: string; ja: string; en: string }[] = [
  { src: '/screenshots/hero/hero.webp', ja: 'デフォルト表示（ダーク）', en: 'Default view (Dark)' },
  { src: '/screenshots/hero/skin-coverflow.webp', ja: 'Skin: CoverFlow', en: 'Skin: CoverFlow' },
  { src: '/screenshots/hero/light-paper.webp', ja: 'テーマ: ペーパー（フィット表示）', en: 'Theme: Paper (fit view)' },
  { src: '/screenshots/hero/skin-cinema.webp', ja: 'Skin: Cinema', en: 'Skin: Cinema' },
  { src: '/screenshots/hero/light-snow.webp', ja: 'テーマ: スノー（マソンリー表示）', en: 'Theme: Snow (masonry view)' },
  { src: '/screenshots/hero/skin-archive.webp', ja: 'Skin: Archive Shelf', en: 'Skin: Archive Shelf' },
]
const POINT_IMAGES: Record<string, PointShot[]> = {
  // フォルダツリー（左パネル）
  'files-stay': [{ src: '/screenshots/home/files-stay.webp', mark: [3.7, 13.6, 19.1, 61.4], focus: [0, 4, 50, 80] }],
  // 枚数の多さが伝わる 7 列のマソンリー表示（強調なし）
  fast: [{ src: '/screenshots/features/view-masonry.webp' }],
  // 右パネルの AI メタデータ
  'ai-images': [{ src: '/screenshots/home/ai-images.webp', mark: [67.5, 52, 32, 39.5] }],
  // 書庫（1 行目の左 4 つ。書庫のバッジ）と、その中身（立方体のバッジ）が並ぶ一覧。両方が入るよう少し引いて、強調はしない
  archives: [{ src: '/screenshots/home/archives.webp', focus: [0, 8, 78, 78] }],
  // 左パネルの AI チャット
  'ai-chat': [{ src: '/screenshots/home/ai-chat.webp', mark: [3.5, 12.5, 19.5, 85], focus: [0, 6, 48, 80] }],
  // 設定 → MCP サーバー の上半分
  mcp: [{ src: '/screenshots/home/mcp.webp', mark: [14.5, 6.5, 38.5, 43.5] }],
  // 左パネルの Extension 一覧
  extensions: [{ src: '/screenshots/home/extensions.webp', mark: [3.5, 12.5, 19.5, 85], focus: [0, 6, 48, 80] }],
  // Skin は 3 種をスライドショーで見せる（できることページと同じ画像。間隔は SLIDESHOW_MS）
  skins: [
    { src: '/screenshots/features/skin-coverflow.webp', label: 'CoverFlow' },
    { src: '/screenshots/features/skin-cinema.webp', label: 'Cinema' },
    { src: '/screenshots/features/skin-archive.webp', label: 'Archive Shelf' },
  ],
  // 設定 → ソース（ローカル / 別ドライブ / NAS のフォルダが並ぶ）
  local: [{ src: '/screenshots/home/local.webp', mark: [14, 10.5, 47, 40] }],
}
/** 複数枚のポイントは、タブではなくこの間隔のスライドショーにする */
const SLIDESHOW_MS = 4000

/**
 * 各項目の見出しの上に添える英字の小見出し（ja / en 共通）。番号（01〜）と一緒に出す。
 * 差し色はコーラル（--vp-c-brand-1）の 1 色に絞り、番号とチェックにだけ使う（以前は項目ごとに 9 色を使い分けていた）。
 * 虹色は上の「WhiteCanvas」の文字（ブランド）だけに残す
 */
/**
 * 項目のまとまり（ジャンル）。まとまりごとに全幅の帯にして、帯の背景を 1 つおきに少しだけ変える（Showcase+ のサイトを参考にした）。
 * 項目はこの順に並ぶ（番号もこの順。copy の points の並びは使わない）
 */
const GROUPS: { key: string; eyebrow: string; ja: string; en: string; ids: string[] }[] = [
  { key: 'library', eyebrow: 'Library', ja: '整理の土台', en: 'The foundation', ids: ['files-stay', 'fast', 'archives'] },
  { key: 'ai', eyebrow: 'AI', ja: 'AI と一緒に', en: 'Working with AI', ids: ['ai-images', 'ai-chat', 'mcp'] },
  { key: 'customize', eyebrow: 'Customize', ja: '自分好みに', en: 'Make it yours', ids: ['extensions', 'skins'] },
  { key: 'privacy', eyebrow: 'Privacy', ja: '手元で完結', en: 'Stays on your machine', ids: ['local'] },
]

/** 「ここも便利」のアイコン（Lucide の線画。ISC ライセンス）。中身は固定の文字列なので v-html で描く */
const HIGHLIGHT_ICONS: Record<string, string> = {
  tabs: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 8h20"/><path d="M6 4v4"/><path d="M10 4v4"/>',
  profiles: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  drive: '<path d="M22 12H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/><path d="M6 16h.01"/><path d="M10 16h.01"/>',
  tree: '<path d="M20 10a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-2.5a1 1 0 0 1-.8-.4l-.9-1.2A1 1 0 0 0 15 3h-2a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1Z"/><path d="M20 21a1 1 0 0 0 1-1v-3a1 1 0 0 0-1-1h-2.9a1 1 0 0 1-.88-.55l-.42-.85a1 1 0 0 0-.92-.6H13a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1Z"/><path d="M3 5a2 2 0 0 0 2 2h3"/><path d="M3 3v13a2 2 0 0 0 2 2h3"/>',
}

const POINT_EYEBROWS: Record<string, string> = {
  'files-stay': 'Files in place',
  fast: 'Speed at scale',
  'ai-images': 'AI metadata',
  archives: 'Archives',
  'ai-chat': 'AI chat',
  mcp: 'MCP server',
  extensions: 'Extensions',
  skins: 'Skins',
  local: 'Local first',
}

const ja: Copy = {
  eyebrow: 'WhiteCanvas',
  title: 'すべての画像・動画を、\n1 枚のキャンバスに。',
  lead: 'ローカルに置いたままのファイルを、高速に整理・検索・閲覧。\nExtension・Skin で、あなただけの管理環境を。',
  download: 'ダウンロード',
  guide: 'できることを見る',
  placeholder: 'スクリーンショット',
  newsTitle: '最新情報',
  newsAll: 'すべての更新情報',
  highlights: {
    title: 'ここも便利',
    items: [
      { icon: 'tabs', title: 'タブで並べて行き来', body: '検索もフォルダも、タブで開いて切り替え。タブごとに別の Skin も。', href: '/guide/features#一覧表示とタブ' },
      { icon: 'profiles', title: '用途ごとにライブラリを分ける', body: '仕事用と趣味用を丸ごと分けて。別ウィンドウで同時に開けます。', href: '/guide/features#library-and-sources' },
      { icon: 'drive', title: '外しても、記録は消えない', body: '外付けドライブや NAS を外しても、タグも評価もそのまま。つなげば元どおり。', href: '/guide/features#取り込みとファイル監視' },
      { icon: 'tree', title: 'いつものフォルダの形で', body: '元のフォルダの並びのまま、ツリーから辿って絞り込み。', href: '/guide/features#library-and-sources' },
    ],
  },
  more: {
    title: 'そのほかの機能',
    link: { text: 'さらに詳しく', href: '/guide/features' },
    items: [
      { title: 'タグを階層で', body: '「親 / 子」のタグで分類。付け外しはまとめて。', href: '/guide/features#tags' },
      { title: '検索構文', body: '`tag:`・`rating:`・`size:` などを組み合わせて絞り込み。', href: '/guide/features#search-syntax' },
      { title: '動画の中身をコマで', body: 'コンタクトシートとスプライトで、再生せずに中身を確認。', href: '/guide/features#video-previews' },
      { title: 'ビューアー', body: '画像・動画・書庫を 1 つの窓で。見開き・右綴じにも。', href: '/guide/features#ビューアー' },
      { title: 'Web ブックマーク', body: 'YouTube などの動画も、ライブラリに並べて管理。', href: '/guide/features#web-ブックマーク' },
      { title: 'ゴミ箱', body: '消したファイルも、あとから元の場所へ戻せる。', href: '/guide/features#trash' },
      { title: 'カラーテーマ', body: 'ダーク・ライトの配色を選ぶ。自分で作ることも。', href: '/guide/features#color-themes' },
      { title: 'バックアップ', body: 'ライブラリと設定を書き出して、いつでも戻せる。', href: '/guide/features#バックアップと設定の移行' },
    ],
  },
  reqs: {
    title: '導入前に確認',
    items: [
      { title: 'Windows 10 / 11（x64）', body: 'macOS・Linux は対象外です。' },
      { title: 'インストール不要', body: 'ZIP を展開して起動するだけ。管理者権限も要りません。' },
      { title: '必要なものは同梱', body: '動画の処理に使う FFmpeg も入っています。ダウンロードしてすぐに使い始められます。' },
      { title: '無料・商用利用可', body: '仕事でも使えます。使う前に利用規約をお読みください。' },
    ],
    link: { text: 'ダウンロードと動く環境', href: '/download' },
  },
  points: [
    {
      id: 'files-stay',
      title: 'ファイルは、\n置いた場所のまま',
      checks: ['ファイルに勝手に触らない', '好きな情報を重ねて管理', '変更を監視して追従'],
      body: '元のファイルの名前も場所も中身も変えません。タグや評価はアプリの中に記録します。フォルダを登録するだけで取り込み、追加・移動・削除も監視して追従。元のフォルダ構造の上に、自分だけの整理を重ねられます。',
      link: { text: 'ライブラリとソース', href: '/guide/features#library-and-sources' },
    },
    {
      id: 'fast',
      title: '数十万件でも、\n軽く速く',
      checks: ['数十万件でも、さっと検索', '大量のファイルでも軽快', 'サムネイルは裏で作成'],
      body: '数十万件でも、待たせない。全文検索のインデックスと仮想スクロールで、大きなライブラリでも軽快に。サムネイルは裏で作られるので、取り込んですぐ使い始められます。',
      link: { text: '検索', href: '/guide/features#search' },
    },
    {
      id: 'ai-images',
      title: 'AI 生成画像のために',
      checks: ['生成の設定を自動で読み取り', 'プロンプト・モデルで絞り込み', 'LoRA や重みも見やすく表示'],
      body: 'プロンプトまで、検索できる。A1111・ComfyUI で作った画像から、プロンプトやモデルを自動で読み取ります。`prompt:` や `model:` で、あの日の 1 枚にすぐたどり着けます。',
      link: { text: 'AI メタデータ', href: '/guide/features#ai-metadata' },
    },
    {
      id: 'archives',
      title: '書庫も、\n開かずにそのまま',
      checks: ['展開しないから、ディスクを汚さない', '中の 1 枚ずつにタグと評価', '対応形式は Extension で自由自在'],
      note: '※ 初期設定では自動展開がオフです。',
      body: '書庫は、開かずに中まで。アーカイブファイルの中の画像を、展開せずに 1 枚ずつのメディアとして並べます。選択した画像だけ管理も可能。',
      link: { text: '書庫のバーチャル展開', href: '/guide/features#virtual-expansion-of-archives' },
    },
    {
      id: 'ai-chat',
      title: '話しかけるだけで、\n整理が進む',
      checks: ['ひと言で、まとめて整理', '使う AI を選べる', 'チャットはアプリの中に'],
      body: '「先月取り込んだ夕焼けの写真を探して、風景タグを付けて」。頼むだけで、検索・タグ付け・評価までまとめて片付きます。Claude も、OpenAI 互換も、ローカルの AI も。',
      link: { text: 'AI チャット', href: '/guide/features#ai-chat' },
    },
    {
      id: 'mcp',
      title: 'いつもの AI から、\nライブラリへ',
      checks: ['Claude Desktop などからつながる', '接続はこのパソコンの中だけ', 'AI に見せる範囲は自分で決める'],
      body: 'いつもの AI が、ライブラリの係に。内蔵の MCP サーバーで、Claude Desktop など MCP に対応した AI アプリから、検索も整理もそのまま頼めます。',
      link: { text: 'MCP サーバー', href: '/guide/features#mcp-server' },
    },
    {
      id: 'extensions',
      title: 'Extension で、\n自分の道具に',
      checks: ['必要な機能だけを選ぶ', '本体の更新を待たずに新しいサービスと連携', '自分で作って、みんなに配る'],
      body: '機能は、足して引ける。機能の多くは Extension なので、使わないものは外して身軽にできます。新しいツールやサービスへの対応も、Extension 1 つで。',
      link: { text: 'Extension 開発', href: '/develop/' },
    },
    {
      id: 'skins',
      title: '見た目も、\n中身に合わせて',
      checks: ['写真・動画・漫画、それぞれの見せ方', '配色も気分で切り替え', '自分だけの Skin も作れる'],
      body: '中身が変われば、見せ方も変わる。Skin 1 つで、タブの画面がまるごと別物に。写真は一覧で見渡し、動画は横に流れる棚で選び、漫画は本棚から手に取るように。',
      link: { text: 'Skin', href: '/guide/features#skins' },
    },
    {
      id: 'local',
      title: 'データは、\nすべて手元に',
      checks: ['サインイン不要', '情報はどこにも送らない', 'フォルダごと持ち運べる'],
      note: '※ Extension によっては外部と通信します（クラウドの AI を使う AI チャットなど）。',
      body: 'アカウントも、クラウドも要りません。ライブラリ・タグ・サムネイル・設定は、すべてアプリのフォルダの中に。アプリのフォルダを写せば、別の PC でもそのまま。',
      link: { text: 'ダウンロード', href: '/download' },
    },
  ],
}

const en: Copy = {
  eyebrow: 'WhiteCanvas',
  title: 'All your images and videos,\non a single canvas.',
  lead: 'Organize, search, and browse files right where they are —\nfast. Make it your own with extensions and skins.',
  download: 'Download',
  guide: 'See what it can do',
  placeholder: 'Screenshot',
  newsTitle: 'Latest updates',
  newsAll: 'All updates',
  highlights: {
    title: 'Also handy',
    items: [
      { icon: 'tabs', title: 'Side by side in tabs', body: 'Open searches and folders in tabs and switch between them. Each tab can use its own skin.', href: '/en/guide/features#browsing-and-tabs' },
      { icon: 'profiles', title: 'A library for each purpose', body: 'Keep work and hobby completely apart, and open both at once in separate windows.', href: '/en/guide/features#library-and-sources' },
      { icon: 'drive', title: 'Unplug without losing anything', body: 'Disconnect an external drive or NAS and your tags and ratings stay. Plug it back in and all is as before.', href: '/en/guide/features#importing-and-file-watching' },
      { icon: 'tree', title: 'Your folders, as they are', body: 'Browse and filter from a tree that follows your own folder layout.', href: '/en/guide/features#library-and-sources' },
    ],
  },
  more: {
    title: 'More features',
    link: { text: 'Learn more', href: '/en/guide/features' },
    items: [
      { title: 'Tags in a hierarchy', body: 'Organize with parent / child tags, and add or remove them in bulk.', href: '/en/guide/features#tags' },
      { title: 'Search syntax', body: 'Combine `tag:`, `rating:`, `size:` and more to narrow down.', href: '/en/guide/features#search-syntax' },
      { title: 'Videos at a glance', body: 'Contact sheets and sprites show what is inside without playing.', href: '/en/guide/features#video-previews' },
      { title: 'Viewer', body: 'Images, videos and archives in one window, with two-page spreads.', href: '/en/guide/features#viewer' },
      { title: 'Web bookmarks', body: 'Keep YouTube and other online videos in your library too.', href: '/en/guide/features#web-bookmarks' },
      { title: 'Trash', body: 'Deleted files can go back where they were, any time.', href: '/en/guide/features#trash' },
      { title: 'Color themes', body: 'Pick a dark or light palette, or make your own.', href: '/en/guide/features#color-themes' },
      { title: 'Backup', body: 'Export your library and settings, and restore them whenever you like.', href: '/en/guide/features#backup-and-moving-settings' },
    ],
  },
  reqs: {
    title: 'Before you start',
    items: [
      { title: 'Windows 10 / 11 (x64)', body: 'macOS and Linux are not supported.' },
      { title: 'No installation', body: 'Unzip and run. No administrator rights needed.' },
      { title: 'Everything included', body: 'FFmpeg for video processing is bundled. Download and start right away.' },
      { title: 'Free, commercial use OK', body: 'Use it for work too. Please read the terms of use first.' },
    ],
    link: { text: 'Download and requirements', href: '/en/download' },
  },
  points: [
    {
      id: 'files-stay',
      title: 'Your files stay where they are',
      checks: ['Never touches your files on its own', 'Layer on whatever info you like', 'Watches for changes and keeps up'],
      body: 'Your original files keep their names, locations and contents. Tags and ratings are stored inside the app. Register a folder to import it, and additions, moves and deletions are followed automatically. Layer your own organization on top of your existing folders.',
      link: { text: 'Library and sources', href: '/en/guide/features#library-and-sources' },
    },
    {
      id: 'fast',
      title: 'Fast, even with hundreds of thousands',
      checks: ['Quick search across hundreds of thousands', 'Light, even with huge numbers of files', 'Thumbnails made in the background'],
      body: 'Hundreds of thousands of files, no waiting. A full-text index and virtual scrolling keep even large libraries light. Thumbnails are made in the background, so you can start right after importing.',
      link: { text: 'Search', href: '/en/guide/features#search' },
    },
    {
      id: 'ai-images',
      title: 'Made for AI-generated images',
      checks: ['Generation settings read automatically', 'Filter by prompt or model', 'LoRAs and weights shown clearly'],
      body: 'Search all the way down to the prompt. Prompts and models are read automatically from images made with A1111 and ComfyUI. Use `prompt:` and `model:` to get straight to that one image.',
      link: { text: 'AI metadata', href: '/en/guide/features#ai-metadata' },
    },
    {
      id: 'archives',
      title: 'Archives, without unpacking',
      checks: ['No extracting, no clutter on your disk', 'Tags and ratings for each image inside', 'Add formats freely with extensions'],
      note: '* Auto-expansion is off by default.',
      body: 'Look inside archives without opening them. Images inside archive files are listed as individual media items, without extracting anything. You can also manage just the images you pick.',
      link: { text: 'Virtual expansion', href: '/en/guide/features#virtual-expansion-of-archives' },
    },
    {
      id: 'ai-chat',
      title: 'Just ask, and it gets organized',
      checks: ['One sentence, and it gets organized', 'Choose the AI you use', 'The chat lives inside the app'],
      body: '“Find the sunset photos I imported last month and tag them landscape.” Just ask, and searching, tagging and rating are handled in one go. Claude, OpenAI-compatible services, or local AI.',
      link: { text: 'AI chat', href: '/en/guide/features#ai-chat' },
    },
    {
      id: 'mcp',
      title: 'Your library, from the AI you already use',
      checks: ['Connect from Claude Desktop and more', 'Connections stay on this computer', 'You decide what the AI can see'],
      body: 'Your usual AI becomes your library assistant. With the built-in MCP server, ask Claude Desktop and other MCP-compatible AI apps to search and organize, just as they are.',
      link: { text: 'MCP server', href: '/en/guide/features#mcp-server' },
    },
    {
      id: 'extensions',
      title: 'Make it your own with extensions',
      checks: ['Pick only the features you need', 'Connect new services without waiting for an app update', 'Build your own and share it with everyone'],
      body: 'Add features, remove features. Most of WhiteCanvas is built from extensions, so you can drop what you do not use and travel light. Support for a new tool or service is just one extension away.',
      link: { text: 'Extension development', href: '/en/develop/' },
    },
    {
      id: 'skins',
      title: 'A look that fits what you collect',
      checks: ['A view for photos, videos and manga', 'Switch color themes to suit your mood', 'Build a skin of your own'],
      body: 'Different things deserve different views. One skin turns a tab into a whole new screen: take in photos at a glance, pick videos from a scrolling shelf, and reach for manga as if from a bookshelf.',
      link: { text: 'Skins', href: '/en/guide/features#skins' },
    },
    {
      id: 'local',
      title: 'Your data stays with you',
      checks: ['No sign-in', 'Your information goes nowhere', 'Carry the whole folder anywhere'],
      note: '* Some extensions connect to outside services (for example, AI chat with a cloud AI).',
      body: 'No account, no cloud. Your library, tags, thumbnails and settings all live inside the app folder. Copy that folder, and it works the same on another PC.',
      link: { text: 'Download', href: '/en/download' },
    },
  ],
}

const { lang } = useData()
const copy = computed(() => (lang.value.startsWith('ja') ? ja : en))
const prefix = computed(() => (lang.value.startsWith('ja') ? '' : '/en'))
/**
 * 冒頭の背景の流れる線（画像を使わず SVG で描く。動かさない）。
 * 左下（カバーフローの裏）から右上へ昇るコーラルの束と、上から右下へ落ちる青紫の束を、文字の無い右上で交差させる。線の位置は決まった式で出すので、毎回同じ絵になる
 */
type HeroLine = { d: string; w: number; o: number }
/** 等間隔だと楽器の弦のように見えるので、間隔を少しだけ揺らす（j は揺らした番号） */
const jitter = (i: number): number => i + Math.sin(i * 2.3) * 0.45
function lineBundle(count: number, at: (j: number, t: number) => string): HeroLine[] {
  return Array.from({ length: count }, (_, i) => {
    const t = i / (count - 1)
    // 太さと濃さは束の真ん中ほど強く、端ほど細く薄く
    const center = 1 - Math.abs(t - 0.5) * 2
    return { d: at(jitter(i), t), w: 0.6 + center * 1.8 + (i % 3 === 0 ? 0.8 : 0), o: 0.18 + center * 0.5 }
  })
}
const heroLines = {
  coral: lineBundle(18, (j) => `M -60 ${740 + j * 14} C 520 ${640 + j * 9}, 960 ${390 + j * 5}, 1700 ${150 + j * 15}`),
  violet: lineBundle(15, (j) => `M ${780 + j * 26} -60 C ${930 + j * 12} 160, ${1080 + j * 4} 330, ${1360 + j * 20} 960`),
}

const heroItems = computed(() =>
  HERO_ITEMS.map((it) => ({ src: it.src, label: lang.value.startsWith('ja') ? it.ja : it.en })),
)
const points = computed(() =>
  copy.value.points.map((p) => {
    const shots: PointShot[] | undefined = p.image ? [{ src: p.image }] : POINT_IMAGES[p.id]
    // alt はポイントの見出し。タブがあるときはラベルも添える
    const plain = p.title.replace(/\n/g, '')
    return { ...p, shots: shots?.map((s) => ({ ...s, alt: s.label ? `${plain}: ${s.label}` : plain })) }
  }),
)
/** 帯の通し番号（背景を 1 つおきに変えるため）。最初のまとまりのあとに「ここも便利」の帯が 1 本入るので、2 つ目以降は 1 つずれる */
const bandIndex = (gi: number): number => (gi === 0 ? 0 : gi + 1)

/** まとまりごとの項目。番号（num）と、画面を左右どちらに置くか（reverse）は、まとまりをまたいで通しで数える */
const groups = computed(() => {
  let n = 0
  return GROUPS.map((g) => ({
    key: g.key,
    eyebrow: g.eyebrow,
    title: lang.value.startsWith('ja') ? g.ja : g.en,
    points: g.ids
      .map((id) => points.value.find((p) => p.id === id))
      .filter((p): p is NonNullable<typeof p> => !!p)
      .map((p) => {
        n += 1
        return { ...p, num: String(n).padStart(2, '0'), reverse: n % 2 === 0 }
      }),
  }))
})

/** `code` だけをインラインのコードとして描く（文言はこのファイルの固定文字列なので HTML エスケープ以外は不要） */
function renderInline(text: string): string {
  const escaped = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  return escaped.replace(/`([^`]+)`/g, '<code>$1</code>')
}
</script>

<template>
  <div class="wc-home">
    <div class="hero-wrap">
    <!-- 背景の流れる線（飾り。読み上げない・押せない） -->
    <svg class="hero-lines" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <filter id="hero-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <radialGradient id="hero-core" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stop-color="var(--hero-line-core)" stop-opacity="0.55" />
          <stop offset="1" stop-color="var(--hero-line-core)" stop-opacity="0" />
        </radialGradient>
      </defs>
      <!-- 交差するあたりの光 -->
      <ellipse cx="1140" cy="330" rx="380" ry="110" transform="rotate(12 1140 330)" fill="url(#hero-core)" />
      <!-- ぼかした太い線を下に敷き、上に細い線を重ねて光って見せる -->
      <g class="hero-violet" fill="none" stroke="currentColor" stroke-linecap="round">
        <g filter="url(#hero-glow)">
          <path v-for="(l, i) in heroLines.violet" :key="`vg${i}`" :d="l.d" :stroke-width="l.w * 4" :stroke-opacity="l.o * 0.5" />
        </g>
        <path v-for="(l, i) in heroLines.violet" :key="`v${i}`" :d="l.d" :stroke-width="l.w" :stroke-opacity="l.o" />
      </g>
      <g class="hero-coral" fill="none" stroke="currentColor" stroke-linecap="round">
        <g filter="url(#hero-glow)">
          <path v-for="(l, i) in heroLines.coral" :key="`cg${i}`" :d="l.d" :stroke-width="l.w * 4" :stroke-opacity="l.o * 0.5" />
        </g>
        <path v-for="(l, i) in heroLines.coral" :key="`c${i}`" :d="l.d" :stroke-width="l.w" :stroke-opacity="l.o" />
      </g>
    </svg>
    <header class="hero home-inner">
      <p class="eyebrow">{{ copy.eyebrow }}</p>
      <h1 class="title">{{ copy.title }}</h1>
      <p class="lead">{{ copy.lead }}</p>
      <div class="actions">
        <a class="btn primary" :href="withBase(`${prefix}/download`)">{{ copy.download }}</a>
        <a class="btn ghost" :href="withBase(`${prefix}/guide/features`)">{{ copy.guide }} →</a>
      </div>
      <HeroFlow :items="heroItems" />
    </header>
    </div>

    <template v-for="(g, gi) in groups" :key="g.key">
    <div class="band" :class="{ tinted: bandIndex(gi) % 2 === 0 }">
      <div class="home-inner">
        <p class="band-head">
          <span class="band-eyebrow">{{ g.eyebrow }}</span>
          <span class="band-title">{{ g.title }}</span>
        </p>
    <section v-for="p in g.points" :id="p.id" :key="p.id" class="point" :class="{ reverse: p.reverse }">
      <div class="point-text">
        <p class="point-kicker">
          <span class="point-num">{{ p.num }}</span>
          <span class="point-eyebrow">{{ POINT_EYEBROWS[p.id] }}</span>
        </p>
        <h2 class="point-title">{{ p.title }}</h2>
        <p class="point-body" v-html="renderInline(p.body)" />
        <ul class="point-checks">
          <li v-for="c in p.checks" :key="c" v-html="renderInline(c)" />
        </ul>
        <p v-if="p.note" class="point-note">{{ p.note }}</p>
        <a class="point-link" :href="withBase(p.link.href)">{{ p.link.text }} →</a>
      </div>
      <Shots v-if="p.shots" class="point-shot" :items="p.shots" :auto="SLIDESHOW_MS" />
      <div v-else class="shot" role="img" :aria-label="`${copy.placeholder}: ${p.title}`">
        <span class="shot-label">{{ copy.placeholder }}</span>
      </div>
    </section>
      </div>
    </div>

    <!-- ここも便利（大見出しにするほどではないが前に出したい売り）。整理の土台のすぐあと、AI の前 -->
    <div v-if="gi === 0" class="band">
      <div class="home-inner">
        <p class="band-head">
          <span class="band-eyebrow">Highlights</span>
          <span class="band-title">{{ copy.highlights.title }}</span>
        </p>
        <div class="hl-grid">
          <a v-for="h in copy.highlights.items" :key="h.title" class="hl" :href="withBase(h.href)">
            <svg class="hl-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" v-html="HIGHLIGHT_ICONS[h.icon]" />
            <span class="hl-title">{{ h.title }}</span>
            <span class="hl-body">{{ h.body }}</span>
          </a>
        </div>
      </div>
    </div>
    </template>

    <!-- そのほかの機能（大見出しにしない機能の短い紹介。押すと「できること」の該当の節へ） -->
    <div class="band" :class="{ tinted: bandIndex(groups.length) % 2 === 0 }">
      <div class="home-inner">
        <p class="band-head">
          <span class="band-eyebrow">More</span>
          <span class="band-title">{{ copy.more.title }}</span>
        </p>
        <div class="mini-grid">
          <a v-for="m in copy.more.items" :key="m.title" class="mini" :href="withBase(m.href)">
            <span class="mini-title">{{ m.title }}</span>
            <span class="mini-body" v-html="renderInline(m.body)" />
          </a>
        </div>
        <a class="point-link reqs-link" :href="withBase(copy.more.link.href)">{{ copy.more.link.text }} →</a>
      </div>
    </div>

    <!-- 導入前に確認（動く環境・入れ方・同梱物・料金） -->
    <div class="band" :class="{ tinted: bandIndex(groups.length + 1) % 2 === 0 }">
      <div class="home-inner">
        <p class="band-head">
          <span class="band-eyebrow">Before you start</span>
          <span class="band-title">{{ copy.reqs.title }}</span>
        </p>
        <div class="mini-grid">
          <div v-for="(r, ri) in copy.reqs.items" :key="r.title" class="mini req">
            <span class="point-num">{{ String(ri + 1).padStart(2, '0') }}</span>
            <span class="mini-title">{{ r.title }}</span>
            <span class="mini-body">{{ r.body }}</span>
          </div>
        </div>
        <a class="point-link reqs-link" :href="withBase(copy.reqs.link.href)">{{ copy.reqs.link.text }} →</a>
      </div>
    </div>

    <!-- 更新情報（changelog/*.md）の新しいものから 3 件。追加は changelog/ にファイルを置くだけ -->
    <section class="news home-inner">
      <div class="news-head">
        <h2 class="news-title">{{ copy.newsTitle }}</h2>
        <a class="point-link" :href="withBase(`${prefix}/changelog/`)">{{ copy.newsAll }} →</a>
      </div>
      <ChangelogList :limit="3" />
    </section>
  </div>
</template>

<style scoped>
/*
 * 文字組みは Cursor のトップページを参考に、見出しも本文も太くしない（和文は 500）。
 * 字間はわずかに詰め、説明文は見出しと同じ大きさで色だけを薄くする
 */
.wc-home {
  /* 見出しは Zen Kaku Gothic New の太字、本文（リード文・各項目の本文）はしっぽり明朝 B1、ボタンやリンクなどは Noto Sans JP。
     書体を部分ごとに変えて、単調に見えないようにする */
  --home-font: 'Noto Sans JP', var(--vp-font-family-base);
  --home-heading-font: 'Zen Kaku Gothic New', var(--vp-font-family-base);
  --home-body-font: 'Shippori Mincho B1', 'Noto Serif JP', serif;
  /* 本文の色。VitePress の薄い文字の色（--vp-c-text-2）を見出しの色に少しだけ寄せて、読みやすくする（ライト・ダークどちらでも） */
  --home-body-color: color-mix(in srgb, var(--vp-c-text-1) 85%, var(--vp-c-text-2));
  /* 中身の最大幅と左右の余白。Showcase+ のサイトにそろえた（中身は最大 1450px、余白は画面の 6%・24〜110px） */
  --home-max: 1450px;
  --home-gutter: clamp(24px, 6vw, 110px);
  /* 帯の背景（1 つおき）。ライトはほんのり暖かい灰色、ダークは地より一段明るく */
  --home-band: var(--vp-c-bg-mute);
  padding: 0 0 96px;
  font-family: var(--home-font);
  font-feature-settings: 'palt';
  color: var(--vp-c-text-1);
}

/* 中央の幅（冒頭・各まとまりの中・最新情報） */
.home-inner {
  box-sizing: content-box;
  max-width: var(--home-max);
  margin: 0 auto;
  padding-left: var(--home-gutter);
  padding-right: var(--home-gutter);
}

.hero {
  position: relative;
  padding-top: 96px;
  padding-bottom: 72px;
}

/* 冒頭の背景の流れる線。冒頭の全幅に敷き、文字・カバーフローの裏に置く */
.hero-wrap {
  position: relative;
  overflow: hidden;
  /* ライトは淡く（白い地に濃い線は強すぎる）、ダークは光らせる */
  --hero-line-violet: #6d6af0;
  --hero-line-coral: var(--vp-c-brand-1);
  --hero-line-core: #ffffff;
  --hero-line-opacity: 0.45;
}

:global(html.dark .wc-home .hero-wrap) {
  --hero-line-violet: #8f8cff;
  --hero-line-core: #c9d6ff;
  --hero-line-opacity: 0.85;
}

.hero-lines {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  /* 文字とカバーフローの上の方まで（カバーフローの下まで伸ばすと縦長になり、絵が拡大されて線が見切れる） */
  height: 75%;
  pointer-events: none;
  opacity: var(--hero-line-opacity);
  /* 下の端は地の色へ溶かす（次の帯との境目に線が切れて見えないように） */
  mask-image: linear-gradient(to bottom, #000 60%, transparent);
}

/* 狭い画面では線が文字の裏を通るので、半分の濃さにする */
@media (max-width: 860px) {
  .hero-lines {
    opacity: calc(var(--hero-line-opacity) * 0.5);
  }
}

.hero-violet {
  color: var(--hero-line-violet);
}

.hero-coral {
  color: var(--hero-line-coral);
}

:global(html.dark .wc-home) {
  --home-band: var(--vp-c-bg-soft);
}

/* まとまり（ジャンル）の帯。1 つおきに背景を少しだけ変える */
.band {
  padding: 72px 0;
}

.band.tinted {
  background: var(--home-band);
}

.band-head {
  display: flex;
  align-items: baseline;
  gap: 14px;
  margin: 0 0 8px;
}

.band-eyebrow {
  font-family: 'Outfit', var(--home-font);
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 0.24em;
  text-transform: uppercase;
  color: var(--vp-c-text-1);
}

.band-title {
  font-family: var(--home-heading-font);
  font-size: 14px;
  font-weight: 700;
  color: var(--vp-c-text-2);
}

.eyebrow {
  margin: 0 0 24px;
  font-family: 'Outfit', var(--home-font);
  font-size: clamp(34px, 3.8vw, 54px);
  line-height: 1.1;
  font-weight: 700;
  letter-spacing: -0.01em;
  /* 始まりと終わりを同じ色にしたグラデーションを横に並べて流す（つなぎ目が見えないように） */
  background: linear-gradient(90deg, #e87c6e, #f0a857, #6bbf8a, #4a90e2, #9b7ec8, #e06090, #e87c6e);
  background-size: 300% auto;
  background-repeat: repeat-x;
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  animation: home-gradient 20s linear infinite;
  width: fit-content;
}

/*
 * 背景の幅は文字の 3 倍なので、background-position の % は (文字幅 - 背景幅) = -2 倍の幅に対する割合になる。
 * 150% でちょうど背景 1 枚分（3 倍の幅）ずれ、次の 1 枚の先頭と同じ見た目になるので、最初に戻っても色が飛ばない。
 * 以前の 100% では 2 倍分しかずれず、ループの境目で色がパッと切り替わっていた
 */
@keyframes home-gradient {
  from {
    background-position: 0% center;
  }
  to {
    background-position: 150% center;
  }
}

.title {
  margin: 0;
  max-width: 20em;
  font-size: clamp(36px, 5.2vw, 68px);
  line-height: 1.18;
  font-family: var(--home-heading-font);
  font-weight: 900;
  letter-spacing: -0.035em;
  white-space: pre-line;
  word-break: auto-phrase;
}

.lead {
  margin: 24px 0 0;
  max-width: 36em;
  font-size: clamp(16px, 1.6vw, 19px);
  line-height: 1.8;
  font-family: var(--home-body-font);
  font-weight: 500;
  letter-spacing: 0.01em;
  color: var(--home-body-color);
  white-space: pre-line;
  word-break: auto-phrase;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 32px;
}

.btn {
  display: inline-flex;
  align-items: center;
  height: 44px;
  padding: 0 22px;
  border-radius: 999px;
  font-size: 15px;
  font-weight: 500;
  letter-spacing: 0.02em;
  text-decoration: none;
  transition: background-color 0.2s, color 0.2s, border-color 0.2s;
}

.btn.primary {
  background: var(--vp-c-text-1);
  color: var(--vp-c-bg);
}

.btn.primary:hover {
  background: var(--vp-c-brand-1);
  color: #fff;
}

.btn.ghost {
  color: var(--vp-c-text-1);
  border: 1px solid var(--vp-c-divider);
}

.btn.ghost:hover {
  border-color: var(--vp-c-text-2);
}

/* スクリーンショット（画像が無いうちは同じ比率の枠） */
.shot {
  display: grid;
  place-items: center;
  width: 100%;
  aspect-ratio: 16 / 10;
  border-radius: 12px;
  border: 1px solid var(--vp-c-divider);
  background:
    radial-gradient(120% 80% at 0% 0%, var(--vp-c-brand-soft), transparent 60%),
    var(--vp-c-bg-soft);
  object-fit: cover;
}

/* Shots の枠は大きく角を取り、トップページでは影で浮かせる */
.point-shot :deep(.shots-frame) {
  border-radius: 16px;
  box-shadow: 0 24px 64px -24px rgba(0, 0, 0, 0.35);
}

.point-shot {
  margin: 0;
  min-width: 0;
}

.shot-label {
  font-size: 13px;
  letter-spacing: 0.08em;
  color: var(--vp-c-text-3);
}

/* 推しポイント：左に文章（上下中央）、右に大きなスクリーンショット */
.point {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 8fr);
  gap: 56px;
  align-items: center;
  /* 項目はカードにせず、まとまりの帯の上に直接置く（帯の背景で区切る）。左右の余白は .home-inner が持つ */
  padding: 40px 0;
  /* #skins などで飛んできたとき、固定ヘッダーの下に隠れないようにする */
  scroll-margin-top: calc(var(--vp-nav-height) + 24px);
}

.point-text {
  padding-left: 8px;
}

/* 1 つおきに画面を左に置き、読むリズムを付ける（広い画面だけ） */
.point.reverse {
  grid-template-columns: minmax(0, 8fr) minmax(0, 5fr);
}

.point.reverse .point-text {
  order: 2;
  padding-left: 0;
  padding-right: 8px;
}

.point-title,
.point-body {
  margin: 0;
  font-size: clamp(15px, 1.5vw, 19px);
  line-height: 1.6;
  font-weight: 500;
  letter-spacing: -0.005em;
  word-break: auto-phrase;
}

.point-title {
  /* 見出しは極太で大きく、字間を詰める（2 行に分けて、本文との差をはっきり付ける） */
  margin-top: 14px;
  font-size: clamp(26px, 3vw, 42px);
  line-height: 1.28;
  font-family: var(--home-heading-font);
  font-weight: 900;
  letter-spacing: -0.035em;
  color: var(--vp-c-text-1);
  white-space: pre-line;
  /* .vp-doc の見出しの装飾を受けないよう、ここで打ち消す */
  border: 0;
  padding: 0;
}

/* 番号と英字の小見出し。番号だけを差し色（コーラル）にする */
.point-kicker {
  display: flex;
  align-items: baseline;
  gap: 12px;
  margin: 0;
  font-family: 'Outfit', var(--home-font);
  line-height: 1;
}

.point-num {
  font-size: 15px;
  font-weight: 800;
  letter-spacing: 0.02em;
  color: var(--vp-c-brand-1);
}

.point-eyebrow {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--vp-c-text-2);
}

/* 3 つの要点（チェックは差し色） */
.point-checks {
  margin: 18px 0 0;
  padding: 0;
  list-style: none;
  display: grid;
  gap: 8px;
}

.point-checks li {
  position: relative;
  padding-left: 26px;
  font-size: 14px;
  line-height: 1.6;
  font-weight: 500;
  color: var(--vp-c-text-1);
}

.point-checks li::before {
  content: '';
  position: absolute;
  left: 2px;
  top: 0.42em;
  width: 11px;
  height: 6px;
  border-left: 2px solid var(--vp-c-brand-1);
  border-bottom: 2px solid var(--vp-c-brand-1);
  transform: rotate(-45deg);
}

/* 要点の下の小さな注（例外の書き添え） */
.point-note {
  margin: 12px 0 0;
  font-size: 12px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}

.point-checks :deep(code) {
  font-size: 0.85em;
  padding: 1px 6px;
  border-radius: 4px;
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-1);
}

.point-body {
  /* 見出しとの間 */
  margin-top: 10px;
  /* 本文は見出しより一段小さく */
  font-size: clamp(14px, 1.25vw, 16px);
  font-family: var(--home-body-font);
  font-weight: 500;
  color: var(--home-body-color);
}

.point-body :deep(code) {
  font-size: 0.85em;
  padding: 1px 6px;
  border-radius: 4px;
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-1);
}

.point-link {
  display: inline-block;
  margin-top: 20px;
  font-size: 15px;
  font-weight: 500;
  color: var(--vp-c-brand-1);
  text-decoration: none;
}

.point-link:hover {
  text-decoration: underline;
}

.point .shot {
  border-color: transparent;
  background:
    radial-gradient(120% 80% at 100% 0%, var(--vp-c-brand-soft), transparent 60%),
    var(--vp-c-bg);
}

@media (max-width: 860px) {
  .hero {
    padding-top: 56px;
    padding-bottom: 48px;
  }

  .band {
    padding: 48px 0;
  }

  .point {
    grid-template-columns: 1fr;
    gap: 24px;
    padding: 24px 0;
  }

  .point-text {
    padding-left: 0;
  }

  .point.reverse {
    grid-template-columns: 1fr;
  }

  .point.reverse .point-text {
    order: 0;
    padding-right: 0;
  }
}

/* ここも便利: カードにせず、アイコン + 見出し + 一言を横に 4 つ。押すと「できること」の該当の節へ */
.hl-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 40px;
  margin-top: 32px;
}

.hl {
  display: flex;
  flex-direction: column;
  gap: 10px;
  color: var(--vp-c-text-1);
  text-decoration: none;
}

.hl-icon {
  width: 40px;
  height: 40px;
  padding: 9px;
  border-radius: 12px;
  color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  transition: transform 0.2s;
}

.hl:hover .hl-icon {
  transform: translateY(-2px);
}

.hl:hover .hl-title {
  color: var(--vp-c-brand-1);
}

.hl-title {
  font-family: var(--home-heading-font);
  font-size: 20px;
  font-weight: 900;
  letter-spacing: -0.02em;
  line-height: 1.4;
  transition: color 0.2s;
}

.hl-body {
  font-size: 14px;
  line-height: 1.7;
  color: var(--home-body-color);
}

@media (max-width: 1100px) {
  .hl-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 32px;
  }
}

@media (max-width: 560px) {
  .hl-grid {
    grid-template-columns: 1fr;
    gap: 24px;
  }
}

/* そのほかの機能・導入前に確認のカード。帯の背景より一段浮かせる */
.mini-grid {
  display: grid;
  /* 8 枚・4 枚が割り切れるよう 4 列に固める（狭い画面は 2 列、スマホは 1 列） */
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
  margin-top: 24px;
}

.mini {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 22px 22px 24px;
  border-radius: 14px;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  color: var(--vp-c-text-1);
  text-decoration: none;
  transition: border-color 0.2s, transform 0.2s;
}

.band:not(.tinted) .mini {
  background: var(--home-band);
  border-color: transparent;
}

a.mini:hover {
  border-color: var(--vp-c-brand-1);
  transform: translateY(-2px);
}

.mini-title {
  font-family: var(--home-heading-font);
  font-size: 18px;
  font-weight: 900;
  letter-spacing: -0.02em;
}

.mini-body {
  font-size: 14px;
  line-height: 1.65;
  color: var(--home-body-color);
}

.mini-body :deep(code) {
  font-size: 0.85em;
  padding: 1px 5px;
  border-radius: 4px;
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-1);
}

.req .point-num {
  font-family: 'Outfit', var(--home-font);
}

@media (max-width: 1100px) {
  .mini-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 560px) {
  .mini-grid {
    grid-template-columns: 1fr;
  }
}

/* 最新情報 */
.news {
  margin-top: 96px;
}

.news-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
}

.news-title {
  margin: 0;
  font-size: clamp(26px, 3vw, 42px);
  font-family: var(--home-heading-font);
  font-weight: 900;
  letter-spacing: -0.02em;
  border: 0;
  padding: 0;
}

.news-head .point-link {
  margin-top: 0;
}
</style>
