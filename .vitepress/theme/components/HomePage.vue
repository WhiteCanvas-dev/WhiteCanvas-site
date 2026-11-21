<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import ChangelogList from './ChangelogList.vue'
import Shots from './Shots.vue'
import HeroFlow from './HeroFlow.vue'
import HomeAccordion from './HomeAccordion.vue'
import HomeShowcase from './HomeShowcase.vue'
import type { HomeItem, HomeShot } from './homeTypes'

// トップページ。売りを 6 つのまとまりに分け、まとまりごとに見せ方を変える（同じ形が続くと単調になるため。Slack のトップを参考にした）:
//   集めて整理する = 切り替え式の項目 + 大きな画面 + 大きな数字（HomeAccordion）
//   ひと目で分かる = タブ + 全幅の大きな画面（HomeShowcase）
//   サクサク探せる = 画面付きのカード 4 枚
//   AI と一緒に   = 本文と大きな画面を左右に並べる（以前からの形。Point）
//   自分好みに     = Extension と Skin の 2 枚並び + 「作って配れる」の帯
//   手元で安心     = アイコン + 一言を 3 つ（画面なし）
// スクリーンショットは SHOTS に public/ からのパスを書く（無い項目は同じ大きさの枠だけを出す）。クリックで拡大できる（Shots.vue）

interface Point {
  id: string
  title: string
  body: string
  /** 本文の下に並べる 3 つの要点（チェック付き） */
  checks: string[]
  /** 要点の下に小さく添える注（例外を書く。無ければ出さない） */
  note?: string
  link: { text: string; href: string }
  /** public/ からのパス（例: '/screenshots/home/search.webp'）。無ければ SHOTS、それも無ければ枠だけを出す */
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

/** まとまりの見出し（英字の小見出し・見出し・リード文） */
interface SectionHead {
  eyebrow: string
  title: string
  lead: string
}
interface Sections {
  library: SectionHead & { items: HomeItem[]; stat: { value: string; label: string } }
  visual: SectionHead & { items: HomeItem[] }
  everyday: SectionHead & { items: HomeItem[] }
  ai: SectionHead
  customize: SectionHead & { items: HomeItem[]; strip: { title: string; body: string; link: { text: string; href: string } } }
  privacy: SectionHead & { items: HomeItem[]; note: string }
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
  /** AI のまとまりの項目（本文と大きな画面を左右に並べる） */
  points: Point[]
  sections: Sections
  /** 大見出しにしない機能の短い紹介（カードの一覧。押すと「できること」の該当の節へ） */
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
/** 項目ごとの画面（ja / en 共通。画面は日本語 UI）。キーは項目の id。無い項目は枠だけを出す */
const SHOTS: Record<string, HomeShot[]> = {
  // ── 集めて整理する ──
  // フォルダツリー（左パネル）
  'files-stay': [{ src: '/screenshots/home/files-stay.webp', mark: [3.7, 13.6, 19.1, 61.4], focus: [0, 4, 50, 80] }],
  // タグの付与ダイアログ（階層のツリー）
  tags: [{ src: '/screenshots/features/tags-dialog.webp' }],
  // 枚数の多さが伝わる 7 列のマソンリー表示（強調なし）
  fast: [{ src: '/screenshots/features/view-masonry.webp' }],
  // ── ひと目で分かる ──
  thumbs: [
    { src: '/screenshots/features/view-grid.webp', label: 'Grid' },
    { src: '/screenshots/features/view-justified.webp', label: 'Fit' },
    { src: '/screenshots/features/view-masonry.webp', label: 'Masonry' },
  ],
  // 右パネルのコンタクトシート
  'contact-sheet': [{ src: '/screenshots/features/video-contact-sheet.webp', mark: [80, 38, 19.5, 9.5], focus: [52, 12, 48, 60] }],
  // ビューアーのシークバーのプレビュー
  sprite: [{ src: '/screenshots/features/video-sprite.webp', mark: [36, 81, 12, 13.5], focus: [20, 50, 50, 50] }],
  viewer: [
    { src: '/screenshots/features/viewer-image.webp', label: 'Image' },
    { src: '/screenshots/features/viewer-spread.webp', label: 'Two-page spread' },
  ],
  // ── サクサク探せる ──
  // 検索欄と、入力中の候補のあたりを大きく
  search: [{ src: '/screenshots/features/search-suggest.webp', mark: [6.6, 7, 92.2, 21], focus: [0, 2, 62, 40] }],
  // 書庫（1 行目の左 4 つ。書庫のバッジ）と、その中身（立方体のバッジ）が並ぶ一覧
  archives: [{ src: '/screenshots/home/archives.webp', focus: [0, 8, 58, 40] }],
  // フォルダツリーの上の方を大きく
  tree: [{ src: '/screenshots/home/files-stay.webp', mark: [3.7, 13.6, 19.1, 61.4], focus: [0, 10, 42, 46] }],
  // ── AI と一緒に ──
  // 右パネルの AI メタデータ
  'ai-images': [{ src: '/screenshots/home/ai-images.webp', mark: [67.5, 52, 32, 39.5] }],
  // 左パネルの AI チャット
  'ai-chat': [{ src: '/screenshots/home/ai-chat.webp', mark: [3.5, 12.5, 19.5, 85], focus: [0, 6, 48, 80] }],
  // 設定 → MCP サーバー の上半分
  mcp: [{ src: '/screenshots/home/mcp.webp', mark: [14.5, 6.5, 38.5, 43.5] }],
  // ── 自分好みに ──
  // 左パネルの Extension 一覧
  extensions: [{ src: '/screenshots/home/extensions.webp', mark: [3.5, 12.5, 19.5, 85], focus: [0, 6, 48, 80] }],
  // Skin は 3 種をスライドショーで見せる（間隔は SLIDESHOW_MS）
  skins: [
    { src: '/screenshots/features/skin-coverflow.webp', label: 'CoverFlow' },
    { src: '/screenshots/features/skin-cinema.webp', label: 'Cinema' },
    { src: '/screenshots/features/skin-archive.webp', label: 'Archive Shelf' },
  ],
}
/** SHOTS のラベル（英語で書く）の日本語。ここに無いもの（Skin の名前など）はそのまま出す */
const SHOT_LABELS_JA: Record<string, string> = {
  Grid: 'グリッド',
  Fit: 'フィット',
  Masonry: 'マソンリー',
  Image: '画像',
  'Two-page spread': '見開き',
}
/** 複数枚の画面は、タブではなくこの間隔のスライドショーにする */
const SLIDESHOW_MS = 4000

/** 手元で安心のアイコン（Lucide の線画。ISC ライセンス）。中身は固定の文字列なので v-html で描く */
const ICONS: Record<string, string> = {
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  briefcase: '<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/>',
  profiles: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
}

/** AI の項目の見出しの上に添える英字の小見出し（ja / en 共通） */
const POINT_EYEBROWS: Record<string, string> = {
  'ai-images': 'AI metadata',
  'ai-chat': 'AI chat',
  mcp: 'MCP server',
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
  sections: {
    library: {
      eyebrow: 'Library',
      title: '集めて整理する',
      lead: 'フォルダを登録するだけ。元のファイルには触れずに、タグや評価を重ねて自分だけのライブラリに。',
      items: [
        {
          id: 'files-stay',
          title: '置いた場所のまま、整理を重ねる',
          body: '元のファイルの名前も場所も中身も変えません。タグや評価はアプリの中に記録し、追加・移動・名前の変更も監視して追従します。',
          link: { text: 'ライブラリとソース', href: '/guide/features#library-and-sources' },
        },
        {
          id: 'drive',
          title: 'ドライブを外しても大丈夫',
          body: '外付けドライブや NAS を外しても、タグも評価もそのまま。つなぎ直せば、元どおりに並びます。',
          link: { text: '取り込みとファイル監視', href: '/guide/features#取り込みとファイル監視' },
        },
        {
          id: 'tags',
          title: '階層タグで分類',
          body: '「親 / 子」のタグで分類し、まとめて付け外し。子のタグを付ければ、親のタグも一緒に付きます。',
          link: { text: 'タグ', href: '/guide/features#tags' },
        },
        {
          id: 'fast',
          title: '数十万件でも速い',
          body: '全文検索のインデックスと仮想スクロールで、大きなライブラリでも軽快。サムネイルは裏で作られるので、取り込んですぐ使えます。',
          link: { text: '検索', href: '/guide/features#search' },
        },
      ],
      stat: { value: '約 0.5 秒', label: '16 万件のライブラリで、一覧が出るまで（HDD での計測値）' },
    },
    visual: {
      eyebrow: 'Visual',
      title: 'ひと目で分かる',
      lead: '開かなくても、中身が見える。一覧のサムネイルから動画のコマ、ビューアーまで、見て選べる作りです。',
      items: [
        {
          id: 'thumbs',
          title: 'サムネイル',
          body: '画像も動画も書庫の表紙も、一覧に並べて見渡せます。表示はグリッド・フィット・マソンリーの 3 種類。',
          link: { text: 'サムネイル', href: '/guide/features#thumbnails' },
        },
        {
          id: 'contact-sheet',
          title: 'コンタクトシート',
          body: '動画から等間隔に取り出したコマを一覧に。再生しなくても中身が分かり、コマを押せばその場面から再生できます。',
          link: { text: '動画のプレビュー', href: '/guide/features#video-previews' },
        },
        {
          id: 'sprite',
          title: 'スプライト',
          body: 'ビューアーのシークバーにマウスを乗せると、その位置の場面が浮かびます。見たいところへ迷わず飛べます。',
          link: { text: '動画のプレビュー', href: '/guide/features#video-previews' },
        },
        {
          id: 'viewer',
          title: 'ビューアー',
          body: '画像・動画・書庫を 1 つの窓で。書庫は見開き・右綴じにも対応し、漫画も読みやすく。',
          link: { text: 'ビューアー', href: '/guide/features#ビューアー' },
        },
      ],
    },
    everyday: {
      eyebrow: 'Navigate',
      title: '迷わずたどり着く',
      lead: '探す・開く・行き来する。毎日の操作を、軽く速く。',
      items: [
        {
          id: 'search',
          title: '検索構文で絞り込み',
          body: '`tag:`・`rating:`・`size:`・`prompt:` を組み合わせて、ほしい 1 枚へ。',
          link: { text: '検索構文', href: '/guide/features#search-syntax' },
        },
        {
          id: 'tabs',
          title: 'タブで並べて行き来',
          body: '検索もフォルダもタブで開いて切り替え。タブごとに別の Skin も使えます。',
          link: { text: '一覧表示とタブ', href: '/guide/features#一覧表示とタブ' },
        },
        {
          id: 'archives',
          title: '書庫を開かずに中まで',
          body: 'zip・rar の中の画像を、展開せずに 1 枚ずつ並べます。タグも評価も 1 枚ずつ。',
          note: '※ 初期設定では自動展開がオフです。',
          link: { text: '書庫のバーチャル展開', href: '/guide/features#virtual-expansion-of-archives' },
        },
        {
          id: 'tree',
          title: 'いつものフォルダの形で',
          body: '元のフォルダの並びのまま、ツリーから辿って絞り込み。',
          link: { text: 'ライブラリとソース', href: '/guide/features#library-and-sources' },
        },
      ],
    },
    ai: {
      eyebrow: 'AI',
      title: 'AI と一緒に',
      lead: 'AI で作った画像の整理も、AI に頼む整理も。',
    },
    customize: {
      eyebrow: 'Customize',
      title: '自分好みに',
      lead: '機能も見た目も、足して引いて、自分の道具に。',
      items: [
        {
          id: 'extensions',
          title: 'Extension で、機能を足して引く',
          body: '機能の多くは Extension。使わないものは外して身軽に。新しいツールやサービスへの対応も、Extension 1 つで。',
          checks: ['必要な機能だけを選ぶ', '本体の更新を待たずに新しいサービスと連携'],
          link: { text: 'Extension', href: '/guide/extensions' },
        },
        {
          id: 'skins',
          title: 'Skin で、見せ方を丸ごと替える',
          body: '写真は一覧で見渡し、動画は横に流れる棚で選び、漫画は本棚から手に取るように。デザインは自由自在。',
          checks: ['写真・動画・漫画、それぞれの見せ方', 'タブごとに Skin を使い分け'],
          link: { text: 'Skin', href: '/guide/features#skins' },
        },
      ],
      strip: {
        title: '自分で作って、みんなに配れる',
        body: 'Extension は JavaScript で、重い処理はネイティブのプログラムで。Skin は HTML・CSS・JavaScript で。サンプルと手引きをそろえていて、作ったものは一覧に載せて配れます。',
        link: { text: 'Extension 開発', href: '/develop/' },
      },
    },
    privacy: {
      eyebrow: 'Privacy',
      title: '手元で安心',
      lead: 'アカウントもクラウドも要りません。ライブラリは、すべてあなたのパソコンの中に。',
      items: [
        {
          id: 'local',
          icon: 'shield',
          title: 'アカウント不要',
          body: 'サインインもクラウドも要りません。ライブラリ・タグ・設定は、すべてこのパソコンの中に。',
          link: { text: 'ダウンロード', href: '/download' },
        },
        {
          id: 'portable',
          icon: 'briefcase',
          title: 'フォルダごと持ち運べる',
          body: 'インストール不要。アプリのフォルダを写せば、別の PC でもそのまま使えます。',
          link: { text: 'ダウンロード', href: '/download' },
        },
        {
          id: 'profiles',
          icon: 'profiles',
          title: '用途ごとにライブラリを分ける',
          body: '仕事用と趣味用を丸ごと分けて。別ウィンドウで同時にも開けます。',
          link: { text: 'プロファイル', href: '/guide/features#library-and-sources' },
        },
      ],
      note: '※ Extension によっては外部と通信します（クラウドの AI を使う AI チャットなど）。',
    },
  },
  more: {
    title: 'そのほかの機能',
    link: { text: 'さらに詳しく', href: '/guide/features' },
    items: [
      { title: 'Web ブックマーク', body: 'YouTube などの動画も、ライブラリに並べて管理。', href: '/guide/features#web-ブックマーク' },
      { title: 'AI でタグを提案', body: 'パソコンの中の AI が画像を見て、付けるタグを提案。', href: '/guide/features#ai-タグ付け' },
      { title: '生成ツールもタブで', body: 'Stable Diffusion WebUI などを、アプリのタブの中で開ける。', href: '/guide/features#一覧表示とタブ' },
      { title: 'キーボード操作', body: '1〜5 で評価、Delete でゴミ箱。手を止めずに整理。', href: '/guide/features#keyboard-shortcuts' },
      { title: '評価と閲覧履歴', body: '★ の評価と、見た回数・最後に見た日で並べ替え。', href: '/guide/features#評価と閲覧履歴' },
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
      id: 'ai-images',
      title: 'AI 生成画像のために',
      checks: ['生成の設定を自動で読み取り', 'プロンプト・モデルで絞り込み', 'LoRA や重みも見やすく表示'],
      body: 'プロンプトまで、検索できる。A1111・ComfyUI で作った画像から、プロンプトやモデルを自動で読み取ります。`prompt:` や `model:` で、あの日の 1 枚にすぐたどり着けます。',
      link: { text: 'AI メタデータ', href: '/guide/features#ai-metadata' },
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
  sections: {
    library: {
      eyebrow: 'Library',
      title: 'Collect and organize',
      lead: 'Just register a folder. Without touching the original files, layer tags and ratings on top to make the library your own.',
      items: [
        {
          id: 'files-stay',
          title: 'Organize on top, files stay put',
          body: 'Your original files keep their names, locations and contents. Tags and ratings are stored inside the app, and additions, moves and renames are followed automatically.',
          link: { text: 'Library and sources', href: '/en/guide/features#library-and-sources' },
        },
        {
          id: 'drive',
          title: 'Unplug drives without worry',
          body: 'Disconnect an external drive or NAS and your tags and ratings stay. Plug it back in and everything is listed as before.',
          link: { text: 'Importing and file watching', href: '/en/guide/features#importing-and-file-watching' },
        },
        {
          id: 'tags',
          title: 'Tags in a hierarchy',
          body: 'Organize with parent / child tags and add or remove them in bulk. Adding a child tag adds its parent too.',
          link: { text: 'Tags', href: '/en/guide/features#tags' },
        },
        {
          id: 'fast',
          title: 'Fast at hundreds of thousands',
          body: 'A full-text index and virtual scrolling keep even large libraries light. Thumbnails are made in the background, so you can start right after importing.',
          link: { text: 'Search', href: '/en/guide/features#search' },
        },
      ],
      stat: { value: '~0.5 s', label: 'to show the list in a 160,000-item library (measured on an HDD)' },
    },
    visual: {
      eyebrow: 'Visual',
      title: 'See it at a glance',
      lead: 'See what is inside without opening it. From thumbnails to video frames and the viewer, everything is made for choosing by eye.',
      items: [
        {
          id: 'thumbs',
          title: 'Thumbnails',
          body: 'Images, videos and archive covers, all laid out to take in at once. Three views: grid, fit and masonry.',
          link: { text: 'Thumbnails', href: '/en/guide/features#thumbnails' },
        },
        {
          id: 'contact-sheet',
          title: 'Contact sheets',
          body: 'Frames taken at even intervals across a video, laid out in a grid. See what is inside without playing it, and click a frame to play from there.',
          link: { text: 'Video previews', href: '/en/guide/features#video-previews' },
        },
        {
          id: 'sprite',
          title: 'Sprites',
          body: 'Hover over the seek bar in the viewer and the scene at that point appears. Jump straight to the part you want.',
          link: { text: 'Video previews', href: '/en/guide/features#video-previews' },
        },
        {
          id: 'viewer',
          title: 'Viewer',
          body: 'Images, videos and archives in one window. Archives open as two-page spreads, right-to-left too, so manga reads naturally.',
          link: { text: 'Viewer', href: '/en/guide/features#viewer' },
        },
      ],
    },
    everyday: {
      eyebrow: 'Navigate',
      title: 'Get there without getting lost',
      lead: 'Search, open, switch. Everyday work, light and quick.',
      items: [
        {
          id: 'search',
          title: 'Narrow down with search syntax',
          body: 'Combine `tag:`, `rating:`, `size:` and `prompt:` to get to the one you want.',
          link: { text: 'Search syntax', href: '/en/guide/features#search-syntax' },
        },
        {
          id: 'tabs',
          title: 'Side by side in tabs',
          body: 'Open searches and folders in tabs and switch between them. Each tab can use its own skin.',
          link: { text: 'Browsing and tabs', href: '/en/guide/features#browsing-and-tabs' },
        },
        {
          id: 'archives',
          title: 'Inside archives, unopened',
          body: 'Images inside zip and rar files are listed one by one without extracting. Tag and rate each image.',
          note: '* Auto-expansion is off by default.',
          link: { text: 'Virtual expansion', href: '/en/guide/features#virtual-expansion-of-archives' },
        },
        {
          id: 'tree',
          title: 'Your folders, as they are',
          body: 'Browse and filter from a tree that follows your own folder layout.',
          link: { text: 'Library and sources', href: '/en/guide/features#library-and-sources' },
        },
      ],
    },
    ai: {
      eyebrow: 'AI',
      title: 'Working with AI',
      lead: 'Organize images made with AI, and let AI do the organizing.',
    },
    customize: {
      eyebrow: 'Customize',
      title: 'Make it yours',
      lead: 'Add and remove features and looks until it fits you.',
      items: [
        {
          id: 'extensions',
          title: 'Extensions: add and remove features',
          body: 'Most features are extensions. Drop what you do not use and travel light. Support for a new tool or service is just one extension away.',
          checks: ['Pick only the features you need', 'Connect new services without waiting for an app update'],
          link: { text: 'Extensions', href: '/en/guide/extensions' },
        },
        {
          id: 'skins',
          title: 'Skins: change the whole view',
          body: 'Take in photos at a glance, pick videos from a scrolling shelf, and reach for manga as if from a bookshelf. The design is entirely up to you.',
          checks: ['A view for photos, videos and manga', 'A different skin for each tab'],
          link: { text: 'Skins', href: '/en/guide/features#skins' },
        },
      ],
      strip: {
        title: 'Build your own and share it',
        body: 'Write extensions in JavaScript, with native programs for heavy work, and skins in HTML, CSS and JavaScript. Samples and guides are ready, and what you build can be listed for everyone.',
        link: { text: 'Extension development', href: '/en/develop/' },
      },
    },
    privacy: {
      eyebrow: 'Privacy',
      title: 'Safe on your machine',
      lead: 'No account, no cloud. Your whole library lives on your own PC.',
      items: [
        {
          id: 'local',
          icon: 'shield',
          title: 'No account',
          body: 'No sign-in, no cloud. Your library, tags and settings all stay on this PC.',
          link: { text: 'Download', href: '/en/download' },
        },
        {
          id: 'portable',
          icon: 'briefcase',
          title: 'Carry the whole folder',
          body: 'No installation. Copy the app folder and it works the same on another PC.',
          link: { text: 'Download', href: '/en/download' },
        },
        {
          id: 'profiles',
          icon: 'profiles',
          title: 'A library for each purpose',
          body: 'Keep work and hobby completely apart, and open both at once in separate windows.',
          link: { text: 'Profiles', href: '/en/guide/features#library-and-sources' },
        },
      ],
      note: '* Some extensions connect to outside services (for example, AI chat with a cloud AI).',
    },
  },
  more: {
    title: 'More features',
    link: { text: 'Learn more', href: '/en/guide/features' },
    items: [
      { title: 'Web bookmarks', body: 'Keep YouTube and other online videos in your library too.', href: '/en/guide/features#web-bookmarks' },
      { title: 'AI tag suggestions', body: 'An AI on your PC looks at images and suggests tags.', href: '/en/guide/features#ai-tagging' },
      { title: 'Generators in tabs', body: 'Open Stable Diffusion WebUI and similar tools in an app tab.', href: '/en/guide/features#browsing-and-tabs' },
      { title: 'Keyboard shortcuts', body: 'Rate with 1–5, trash with Delete. Organize without stopping.', href: '/en/guide/features#keyboard-shortcuts' },
      { title: 'Ratings and history', body: 'Sort by star rating, view count or last viewed.', href: '/en/guide/features#ratings-and-viewing-history' },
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
      id: 'ai-images',
      title: 'Made for AI-generated images',
      checks: ['Generation settings read automatically', 'Filter by prompt or model', 'LoRAs and weights shown clearly'],
      body: 'Search all the way down to the prompt. Prompts and models are read automatically from images made with A1111 and ComfyUI. Use `prompt:` and `model:` to get straight to that one image.',
      link: { text: 'AI metadata', href: '/en/guide/features#ai-metadata' },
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
    const shots: PointShot[] | undefined = p.image ? [{ src: p.image }] : SHOTS[p.id]
    // alt はポイントの見出し。タブがあるときはラベルも添える
    const plain = p.title.replace(/\n/g, '')
    return { ...p, shots: shots?.map((s) => ({ ...s, alt: s.label ? `${plain}: ${s.label}` : plain })) }
  }),
)
/** 項目に画面（SHOTS）を付ける。alt は項目の見出し（複数枚ならラベルも添える） */
function withShots(items: HomeItem[]): HomeItem[] {
  return items.map((it) => {
    const shots = SHOTS[it.id]
    if (!shots) return it
    const ja = lang.value.startsWith('ja')
    return {
      ...it,
      shots: shots.map((sh) => {
        const label = sh.label && ja ? (SHOT_LABELS_JA[sh.label] ?? sh.label) : sh.label
        return { ...sh, label, alt: label ? `${it.title}: ${label}` : it.title }
      }),
    }
  })
}
const sections = computed(() => {
  const sc = copy.value.sections
  return {
    ...sc,
    library: { ...sc.library, items: withShots(sc.library.items) },
    visual: { ...sc.visual, items: withShots(sc.visual.items) },
    everyday: { ...sc.everyday, items: withShots(sc.everyday.items) },
    customize: { ...sc.customize, items: withShots(sc.customize.items) },
  }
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

    <!-- 1. 集めて整理する: 切り替え式の項目 + 大きな画面 + 大きな数字 -->
    <section id="library" class="band tinted">
      <div class="home-inner">
        <header class="sec-head">
          <p class="band-head"><span class="band-eyebrow">{{ sections.library.eyebrow }}</span></p>
          <h2 class="sec-title">{{ sections.library.title }}</h2>
          <p class="sec-lead">{{ sections.library.lead }}</p>
        </header>
        <HomeAccordion :items="sections.library.items" :stat="sections.library.stat" :placeholder="copy.placeholder" :render-inline="renderInline" />
      </div>
    </section>

    <!-- 2. ひと目で分かる: タブ + 全幅の大きな画面（文字は一言だけ） -->
    <section id="visual" class="band">
      <div class="home-inner">
        <header class="sec-head">
          <p class="band-head"><span class="band-eyebrow">{{ sections.visual.eyebrow }}</span></p>
          <h2 class="sec-title">{{ sections.visual.title }}</h2>
          <p class="sec-lead">{{ sections.visual.lead }}</p>
        </header>
        <HomeShowcase :items="sections.visual.items" :placeholder="copy.placeholder" :render-inline="renderInline" />
      </div>
    </section>

    <!-- 3. サクサク探せる: 画面付きのカード 4 枚 -->
    <section id="everyday" class="band tinted">
      <div class="home-inner">
        <header class="sec-head">
          <p class="band-head"><span class="band-eyebrow">{{ sections.everyday.eyebrow }}</span></p>
          <h2 class="sec-title">{{ sections.everyday.title }}</h2>
          <p class="sec-lead">{{ sections.everyday.lead }}</p>
        </header>
        <div class="card-grid">
          <article v-for="it in sections.everyday.items" :id="it.id" :key="it.id" class="card">
            <Shots v-if="it.shots" class="card-shot" :items="it.shots" />
            <div v-else class="card-placeholder" role="img" :aria-label="`${copy.placeholder}: ${it.title}`">
              <span>{{ copy.placeholder }}</span>
            </div>
            <h3 class="card-title">{{ it.title }}</h3>
            <p class="card-body" v-html="renderInline(it.body)" />
            <p v-if="it.note" class="card-note">{{ it.note }}</p>
            <a v-if="it.link" class="point-link card-link" :href="withBase(it.link.href)">{{ it.link.text }} →</a>
          </article>
        </div>
      </div>
    </section>

    <!-- 4. AI と一緒に: 本文と大きな画面を左右に並べる（以前からの形） -->
    <section id="ai" class="band">
      <div class="home-inner">
        <header class="sec-head">
          <p class="band-head"><span class="band-eyebrow">{{ sections.ai.eyebrow }}</span></p>
          <h2 class="sec-title">{{ sections.ai.title }}</h2>
          <p class="sec-lead">{{ sections.ai.lead }}</p>
        </header>
    <section v-for="(p, pi) in points" :id="p.id" :key="p.id" class="point" :class="{ reverse: pi % 2 === 1 }">
      <div class="point-text">
        <p class="point-kicker">
          <span class="point-eyebrow">{{ POINT_EYEBROWS[p.id] }}</span>
        </p>
        <h3 class="point-title">{{ p.title }}</h3>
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
    </section>

    <!-- 5. 自分好みに: Extension と Skin の 2 枚並び + 「作って配れる」の帯 -->
    <section id="customize" class="band tinted">
      <div class="home-inner">
        <header class="sec-head">
          <p class="band-head"><span class="band-eyebrow">{{ sections.customize.eyebrow }}</span></p>
          <h2 class="sec-title">{{ sections.customize.title }}</h2>
          <p class="sec-lead">{{ sections.customize.lead }}</p>
        </header>
        <div class="duo">
          <article v-for="it in sections.customize.items" :id="it.id" :key="it.id" class="duo-panel">
            <Shots v-if="it.shots" class="duo-shot" :items="it.shots" :auto="SLIDESHOW_MS" />
            <h3 class="duo-title">{{ it.title }}</h3>
            <p class="duo-body">{{ it.body }}</p>
            <ul v-if="it.checks" class="point-checks">
              <li v-for="c in it.checks" :key="c">{{ c }}</li>
            </ul>
            <a v-if="it.link" class="point-link" :href="withBase(it.link.href)">{{ it.link.text }} →</a>
          </article>
        </div>
        <div class="strip">
          <div>
            <h3 class="strip-title">{{ sections.customize.strip.title }}</h3>
            <p class="strip-body">{{ sections.customize.strip.body }}</p>
          </div>
          <a class="btn primary strip-btn" :href="withBase(sections.customize.strip.link.href)">{{ sections.customize.strip.link.text }} →</a>
        </div>
      </div>
    </section>

    <!-- 6. 手元で安心: アイコン + 一言を 3 つ（画面なし） -->
    <section id="privacy" class="band">
      <div class="home-inner">
        <header class="sec-head">
          <p class="band-head"><span class="band-eyebrow">{{ sections.privacy.eyebrow }}</span></p>
          <h2 class="sec-title">{{ sections.privacy.title }}</h2>
          <p class="sec-lead">{{ sections.privacy.lead }}</p>
        </header>
        <div class="trio">
          <a v-for="it in sections.privacy.items" :id="it.id" :key="it.id" class="hl" :href="withBase(it.link?.href ?? '/')">
            <svg class="hl-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" v-html="ICONS[it.icon ?? '']" />
            <span class="hl-title">{{ it.title }}</span>
            <span class="hl-body">{{ it.body }}</span>
          </a>
        </div>
        <p class="trio-note">{{ sections.privacy.note }}</p>
      </div>
    </section>

    <!-- そのほかの機能（大見出しにしない機能の短い紹介。押すと「できること」の該当の節へ） -->
    <div class="band tinted">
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
    <div class="band">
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

/* まとまりの見出し: 英字の小見出し・大きな見出し・リード文 */
.sec-head {
  max-width: 46em;
}

.sec-head .band-head {
  margin-bottom: 14px;
}

.sec-title {
  margin: 0;
  padding: 0;
  border: 0;
  font-family: var(--home-heading-font);
  font-size: clamp(30px, 3.6vw, 48px);
  font-weight: 900;
  line-height: 1.25;
  letter-spacing: -0.03em;
  color: var(--vp-c-text-1);
}

.sec-lead {
  margin: 16px 0 0;
  font-family: var(--home-body-font);
  font-size: clamp(15px, 1.4vw, 18px);
  line-height: 1.9;
  color: var(--home-body-color);
}

/* サクサク探せる: 画面付きのカード */
.card-grid {
  display: grid;
  /* 4 列だと 1 枚の画面が小さすぎるので 2 列（2 × 2） */
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
  margin-top: 36px;
}

.card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px 16px 22px;
  border-radius: 16px;
  background: var(--vp-c-bg);
}

.card-placeholder {
  display: grid;
  place-items: center;
  aspect-ratio: 16 / 10;
  border-radius: 10px;
  border: 1px dashed var(--vp-c-divider);
  font-size: 12px;
  letter-spacing: 0.08em;
  color: var(--vp-c-text-3);
}

.card-title {
  margin: 8px 0 0;
  padding: 0;
  border: 0;
  font-family: var(--home-heading-font);
  font-size: 19px;
  font-weight: 900;
  letter-spacing: -0.02em;
  line-height: 1.4;
}

.card-body {
  margin: 0;
  font-size: 14px;
  line-height: 1.75;
  color: var(--home-body-color);
}

.card-body :deep(code) {
  font-size: 0.85em;
  padding: 1px 5px;
  border-radius: 4px;
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-1);
}

.card-note {
  margin: 0;
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.card-link {
  margin-top: auto;
  padding-top: 4px;
}

/* 自分好みに: 2 枚並び */
.duo {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 28px;
  margin-top: 36px;
}

.duo-panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 20px 20px 28px;
  border-radius: 20px;
  background: var(--vp-c-bg);
}

.duo-title {
  margin: 10px 0 0;
  padding: 0;
  border: 0;
  font-family: var(--home-heading-font);
  font-size: clamp(20px, 2vw, 26px);
  font-weight: 900;
  letter-spacing: -0.02em;
  line-height: 1.35;
}

.duo-body {
  margin: 0;
  font-family: var(--home-body-font);
  font-size: 15px;
  line-height: 1.9;
  color: var(--home-body-color);
}

.duo-panel .point-checks {
  margin: 4px 0 0;
}

/* 「作って配れる」の帯: 差し色を薄く敷いて目立たせる */
.strip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 32px;
  margin-top: 28px;
  padding: 32px 36px;
  border-radius: 20px;
  background: var(--vp-c-brand-soft);
}

.strip-title {
  margin: 0;
  padding: 0;
  border: 0;
  font-family: var(--home-heading-font);
  font-size: clamp(20px, 2vw, 26px);
  font-weight: 900;
  letter-spacing: -0.02em;
}

.strip-body {
  max-width: 48em;
  margin: 10px 0 0;
  font-size: 15px;
  line-height: 1.8;
  color: var(--home-body-color);
}

.strip-btn {
  flex-shrink: 0;
}

/* 手元で安心: アイコン + 一言を 3 つ */
.trio {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 40px;
  margin-top: 36px;
}

.trio-note {
  margin: 28px 0 0;
  font-size: 12px;
  color: var(--vp-c-text-3);
}

@media (max-width: 860px) {
  .duo,
  .trio {
    grid-template-columns: 1fr;
  }

  .trio {
    gap: 28px;
  }

  .strip {
    flex-direction: column;
    align-items: flex-start;
    padding: 24px;
  }
}

@media (max-width: 560px) {
  .card-grid {
    grid-template-columns: 1fr;
  }
}

/* アイコン + 見出し + 一言（手元で安心で使う） */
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
