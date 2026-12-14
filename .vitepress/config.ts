import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createMarkdownRenderer, defineConfig, disposeMdItInstance, type DefaultTheme } from 'vitepress'
import llmstxt from 'vitepress-plugin-llms'

const SRC_DIR = fileURLToPath(new URL('../', import.meta.url))

/**
 * 本番ビルドで除外する、下書き（frontmatter に draft: true）の更新情報。一覧から外すだけでなく、
 * ページ自体も作らない（URL を直接開かれたり、サイト内検索に載ったりしないように）。dev サーバーでは確認のために残す
 */
function draftChangelogFiles(): string[] {
  const isBuild = process.argv.includes('build') || process.env.NODE_ENV === 'production'
  if (!isBuild) return []
  return ['changelog', 'en/changelog'].flatMap((dir) => {
    const abs = join(SRC_DIR, dir)
    if (!existsSync(abs)) return []
    return readdirSync(abs)
      .filter((name) => name.endsWith('.md'))
      .filter((name) => /^draft:\s*true\s*$/m.test(readFileSync(join(abs, name), 'utf8').split(/^---\s*$/m)[1] ?? ''))
      .map((name) => `${dir}/${name}`)
  })
}

/**
 * 見出しの ID を作る関数。VitePress 標準と同じ処理の最後に NFC 正規化だけを足している。
 * 標準は NFKD で分解したあと結合文字（U+0300–036F）だけを消すため、日本語の濁点・半濁点（U+3099 / U+309A）が
 * 分解されたまま残り、「で」が「て + ゛」の ID になる。本文に普通に書いた `#skin-で使える-api` のような
 * リンクと一致せず、押しても移動しなくなるので、最後に合成し直す。
 */
function slugify(str: string): string {
  return str
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[\u0000-\u001f]/g, '')
    .replace(/[\s~`!@#$%^&*()\-_+=[\]{}|\\;:"'“”‘’<>,.?/]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/^(\d)/, '_$1')
    .toLowerCase()
    .normalize('NFC')
}

const MARKDOWN_OPTIONS = { anchor: { slugify } }

/** サイドバーのリンク（`/en/develop/` など）から、そのページの見出し（h2）を子項目として返す関数 */
type HeadingLookup = (link: string) => DefaultTheme.SidebarItem[] | undefined

/**
 * 各ページの h2 をサイドバーの子項目にするため、Markdown を VitePress と同じレンダラーで解析して
 * 見出しの文言と ID を取り出す。ID を自前で slug 化すると、日本語や `{#id}` 指定で本文のアンカーと
 * ずれるため、VitePress 自身のパーサーに任せる。
 * 表示は custom.css で「開いているページの分だけ」に絞る。dev サーバーでは、見出しを変えても
 * 設定を読み直すまで（サーバー再起動まで）サイドバーには反映されない。
 */
async function withHeadingLookup<T>(build: (lookup: HeadingLookup) => T): Promise<T> {
  // コードのハイライトは不要なので、shiki の初期化を省く
  const md = await createMarkdownRenderer(SRC_DIR, { ...MARKDOWN_OPTIONS, highlight: (code) => code })
  try {
    return build((link) => {
      const relativePath = link.replace(/^\//, '') + (link.endsWith('/') ? 'index.md' : '.md')
      const file = join(SRC_DIR, relativePath)
      if (!existsSync(file)) return undefined
      // frontmatter は VitePress が本文から外してから解析するので、ここでも外す（残すと `---` が見出し扱いになる）
      const src = readFileSync(file, 'utf8').replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '')
        // AI だけに見せる文（<llm-only>。vitepress-plugin-llms）の中の見出しは、画面に無いのでサイドバーに出さない
        .replace(/<llm-only>[\s\S]*?<\/llm-only>/g, '')
      const tokens = md.parse(src, { path: file, relativePath })
      const items: DefaultTheme.SidebarItem[] = []
      tokens.forEach((token, i) => {
        if (token.type !== 'heading_open' || token.tag !== 'h2') return
        const id = token.attrGet('id')
        const inline = tokens[i + 1]
        if (!id || inline?.type !== 'inline') return
        const text = (inline.children ?? [])
          .filter((c) => c.type === 'text' || c.type === 'code_inline')
          .map((c) => c.content)
          .join('')
          .trim()
        // 他のページから押しても、そのページの見出しへ飛ぶようにパス + アンカーにする
        if (text) items.push({ text, link: `${link}#${id}` })
      })
      return items.length ? items : undefined
    })
  } finally {
    // VitePress はレンダラーを 1 つだけ持つ作りなので、ここで作ったもの（ハイライト無し）を本番に使わせない
    disposeMdItInstance()
  }
}

// ja と en でページ構成を揃えるため、サイドバーは「パスの接頭辞 + 各言語の見出し」から組み立てる
interface SidebarLabels {
  guide: string
  usage: string
  extensionsAndTerms: string
  whatIs: string
  library: string
  browsing: string
  thumbnails: string
  viewer: string
  files: string
  moreFeatures: string
  skinApi: string
  screens: string
  glossary: string
  bundled: string
  official: string
  remoteViewer: string
  extensions: string
  develop: string
  overview: string
  setup: string
  runtimes: string
  quickstart: string
  hooks: string
  extensionCalls: string
  providers: string
  mediaProcessing: string
  dataStorage: string
  ui: string
  webSites: string
  i18n: string
  skins: string
  skinDesign: string
  devExtensions: string
  ai: string
  local: string
  distribute: string
  reference: string
  api: string
  hookList: string
  native: string
  manifest: string
  permissions: string
}

function sidebar(prefix: string, l: SidebarLabels, headings: HeadingLookup): DefaultTheme.Sidebar {
  // 各ページの項目に、そのページの h2 を子項目として付ける
  const page = (text: string, link: string): DefaultTheme.SidebarItem => ({ text, link, items: headings(link) })
  const items: DefaultTheme.SidebarItem[] = [
    {
      text: l.guide,
      items: [
        page(l.whatIs, `${prefix}/guide/what-is-whitecanvas`),
        page(l.screens, `${prefix}/guide/screens`),
      ],
    },
    {
      // 使い方を話題ごとに分けたページ（機能の一覧はサイドバーのこの欄が兼ねる）
      text: l.usage,
      items: [
        page(l.library, `${prefix}/guide/library`),
        page(l.browsing, `${prefix}/guide/browsing`),
        page(l.thumbnails, `${prefix}/guide/thumbnails`),
        page(l.viewer, `${prefix}/guide/viewer`),
        page(l.files, `${prefix}/guide/files`),
        page(l.moreFeatures, `${prefix}/guide/more-features`),
      ],
    },
    {
      text: l.extensionsAndTerms,
      items: [
        page(l.extensions, `${prefix}/guide/extensions`),
        page(l.remoteViewer, `${prefix}/guide/remote-viewer`),
        page(l.glossary, `${prefix}/guide/glossary`),
        page(l.bundled, `${prefix}/bundled-extensions`),
        page(l.official, `${prefix}/official-extensions`),
      ],
    },
    {
      text: l.develop,
      items: [
        page(l.overview, `${prefix}/develop/`),
        page(l.setup, `${prefix}/develop/setup`),
        page(l.devExtensions, `${prefix}/develop/dev-extensions`),
        page(l.ai, `${prefix}/develop/ai`),
        page(l.runtimes, `${prefix}/develop/runtimes`),
        page(l.quickstart, `${prefix}/develop/quickstart`),
        page(l.hooks, `${prefix}/develop/hooks`),
        page(l.extensionCalls, `${prefix}/develop/extension-calls`),
        page(l.providers, `${prefix}/develop/providers`),
        page(l.dataStorage, `${prefix}/develop/data-storage`),
        page(l.mediaProcessing, `${prefix}/develop/media-processing`),
        page(l.ui, `${prefix}/develop/ui`),
        page(l.webSites, `${prefix}/develop/web-sites`),
        page(l.i18n, `${prefix}/develop/i18n`),
        page(l.skins, `${prefix}/develop/skins`),
        page(l.skinApi, `${prefix}/develop/skin-api`),
        page(l.skinDesign, `${prefix}/develop/skin-design`),
        page(l.local, `${prefix}/develop/local`),
        page(l.distribute, `${prefix}/develop/distribute`),
      ],
    },
    {
      text: l.reference,
      items: [
        page(l.api, `${prefix}/reference/api`),
        page(l.hookList, `${prefix}/reference/hooks`),
        page(l.native, `${prefix}/reference/native-protocol`),
        page(l.manifest, `${prefix}/reference/manifest`),
        page(l.permissions, `${prefix}/reference/permissions`),
      ],
    },
  ]
  // ガイド・開発・リファレンスで別のサイドバーにする。どのページにも全ページの目次が入ると、
  // AI に読ませたときに毎回その分を読むことになる（1 ページあたり約 3,000 文字）。行き来は上のメニューと本文のリンクで
  const guide = items.filter((g) => g.text === l.guide || g.text === l.usage || g.text === l.extensionsAndTerms)
  const develop = items.filter((g) => g.text === l.develop)
  const reference = items.filter((g) => g.text === l.reference)
  return {
    [`${prefix}/guide/`]: guide,
    [`${prefix}/bundled-extensions`]: guide,
    [`${prefix}/official-extensions`]: guide,
    [`${prefix}/develop/`]: develop,
    [`${prefix}/reference/`]: reference,
  }
}

const jaLabels: SidebarLabels = {
  guide: 'はじめに',
  usage: '使い方',
  extensionsAndTerms: 'Extension・用語',
  whatIs: 'WhiteCanvas とは',
  library: 'ライブラリとソース',
  browsing: '一覧・検索・タグ',
  thumbnails: 'サムネイルとプレビュー',
  viewer: 'ビューアー',
  files: 'ファイルとデータの管理',
  moreFeatures: 'そのほかの機能',
  skinApi: 'Skin の API と CSS',
  screens: '各画面の説明',
  glossary: '用語集',
  bundled: '同梱 Extension',
  official: '公式の Extension',
  remoteViewer: 'Remote Viewer',
  extensions: 'Extension を入れる',
  develop: 'Extension 開発',
  overview: '概要',
  setup: '開発の準備',
  runtimes: 'Runtime（JS / Native / Hybrid）',
  quickstart: 'クイックスタート',
  hooks: 'Hook の仕組み',
  extensionCalls: 'Extension 間の呼び出し',
  providers: 'プロバイダーを作る',
  mediaProcessing: '動画・画像を処理する',
  dataStorage: 'データの保存',
  ui: '画面に機能を足す',
  webSites: 'Web サイトに対応する',
  i18n: '多言語対応',
  skins: 'Skin の作り方',
  skinDesign: 'Skin はなぜこういう作りなのか',
  devExtensions: '開発用 Extension',
  ai: 'AI で作る',
  local: '手元で動かす',
  distribute: '配布する',
  reference: 'リファレンス',
  api: 'JS API 一覧',
  hookList: 'Hook 一覧',
  native: 'Native Runtime プロトコル',
  manifest: 'manifest.json',
  permissions: '権限一覧',
}

const enLabels: SidebarLabels = {
  guide: 'Introduction',
  usage: 'Using WhiteCanvas',
  extensionsAndTerms: 'Extensions and terms',
  whatIs: 'What is WhiteCanvas?',
  library: 'Library and sources',
  browsing: 'Browsing, search and tags',
  thumbnails: 'Thumbnails and previews',
  viewer: 'Viewer',
  files: 'Files and data',
  moreFeatures: 'Other features',
  skinApi: 'Skin API and CSS',
  screens: 'Screen Guide',
  glossary: 'Glossary',
  bundled: 'Bundled Extensions',
  official: 'Official Extensions',
  remoteViewer: 'Remote Viewer',
  extensions: 'Installing Extensions',
  develop: 'Extension Development',
  overview: 'Overview',
  setup: 'Getting Set Up',
  runtimes: 'Runtimes (JS / Native / Hybrid)',
  quickstart: 'Quick Start',
  hooks: 'How Hooks Work',
  extensionCalls: 'Calling Other Extensions',
  providers: 'Building Providers',
  mediaProcessing: 'Processing Video and Images',
  dataStorage: 'Storing Data',
  ui: 'Adding to the UI',
  webSites: 'Supporting a Website',
  i18n: 'Localization',
  skins: 'Building Skins',
  skinDesign: 'Why Skins Are Built This Way',
  devExtensions: 'Extensions for Development',
  ai: 'Building with AI',
  local: 'Running Locally',
  distribute: 'Distributing',
  reference: 'Reference',
  api: 'JS API',
  hookList: 'Hooks',
  native: 'Native Runtime Protocol',
  manifest: 'manifest.json',
  permissions: 'Permissions',
}

export default async () => {
  const sidebars = await withHeadingLookup((headings) => ({
    ja: sidebar('', jaLabels, headings),
    en: sidebar('/en', enLabels, headings),
  }))
  return defineConfig({
    title: 'WhiteCanvas',
    base: '/WhiteCanvas-site/',
    // ページ間リンクが多いので、リンク切れはビルドで検出する（localhost へのリンクだけ許可）
    ignoreDeadLinks: 'localhostLinks',
    // 書き方メモ（changelog/README.md など）はページにしない。
    // public/ の .md（作者に配る AGENTS.md・CLAUDE.md）はファイルのまま配るので、ページにしない
    srcExclude: ['**/README.md', '**/README.*.md', 'public/**', ...draftChangelogFiles()],
    markdown: MARKDOWN_OPTIONS,

    // AI に読ませる人向けに、各ページの .md を出す。日本語のページだけで作る（英語も入れると同じ内容が 2 回入り、読む量が倍になる）。
    // まとめたファイル（llms.txt・llms-guide.txt・llms-develop.txt・llms-full.txt）は、使う人と作る人で欲しいものが違うので、
    // 分けて scripts/build-llms.mjs が書く（プラグインは 1 つにまとめることしかできず、並びも名前順なので、ここでは止める）。
    // JS API・Hook の一覧は画面では部品で出しているので、AI 向けの文を <llm-only> に書き込んで渡す（scripts/gen-llm-catalog.mjs）
    vite: {
      plugins: [
        llmstxt({
          title: 'WhiteCanvas',
          description: 'AI 生成画像・動画のための統合メディア管理アプリ WhiteCanvas の使い方（ガイド）と、Extension・Skin の作り方（開発・リファレンス）',
          ignoreFiles: ['en/**', 'changelog/**', 'terms.md'],
          generateLLMsTxt: false,
          generateLLMsFullTxt: false,
        }),
      ],
    },

    head: [
      // タブのアイコンは簡略版（月だけ）。SVG に対応したブラウザは SVG を、それ以外は ICO（16〜48px）を使う
      ['link', { rel: 'icon', href: '/WhiteCanvas-site/favicon.ico', sizes: '48x48' }],
      ['link', { rel: 'icon', href: '/WhiteCanvas-site/favicon.svg', type: 'image/svg+xml' }],
      // ホーム画面に追加したときのアイコンはフルアイコン（キャンバス・月・イーゼル）
      ['link', { rel: 'apple-touch-icon', href: '/WhiteCanvas-site/apple-touch-icon.png' }],
      // トップページの見出し用の Web フォント（custom.css の .home-page）。本文のフォントは VitePress 既定のまま
      ['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
      ['link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' }],
      [
        'link',
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Outfit:wght@600;700;800&family=Zen+Kaku+Gothic+New:wght@700;900&family=Shippori+Mincho+B1:wght@500&family=Noto+Sans+JP:wght@400;500&display=swap',
        },
      ],
    ],

    locales: {
      root: {
        label: '日本語',
        lang: 'ja',
        description: 'AI生成画像・動画のための統合メディア管理アプリ',
        themeConfig: {
          nav: [
            { text: 'ガイド', link: '/guide/what-is-whitecanvas', activeMatch: '^/(guide/|bundled-extensions|official-extensions)' },
            { text: 'Extension 開発', link: '/develop/', activeMatch: '^/develop/' },
            { text: 'リファレンス', link: '/reference/api', activeMatch: '^/reference/' },
            { text: '更新情報', link: '/changelog/', activeMatch: '^/changelog/' },
            { text: 'ダウンロード', link: '/download' },
          ],
          sidebar: sidebars.ja,
          outline: { level: [2, 3], label: 'このページの内容' },
          docFooter: { prev: '前のページ', next: '次のページ' },
          darkModeSwitchLabel: '外観',
          sidebarMenuLabel: 'メニュー',
          returnToTopLabel: 'トップに戻る',
          langMenuLabel: '言語を切り替える',
          // フッターの文は HTML のまま出るので、リンクは base（/WhiteCanvas-site/）から書く
          footer: {
            message: 'Text and images: CC BY 4.0 / Code: MIT-0 · <a href="/WhiteCanvas-site/contact">お問い合わせ</a>',
            copyright: 'Copyright © 2026 WhiteCanvas-dev',
          },
        },
      },
      en: {
        label: 'English',
        lang: 'en-US',
        link: '/en/',
        description: 'A unified media manager for AI-generated images and videos',
        themeConfig: {
          nav: [
            { text: 'Guide', link: '/en/guide/what-is-whitecanvas', activeMatch: '^/en/(guide/|bundled-extensions|official-extensions)' },
            { text: 'Extensions', link: '/en/develop/', activeMatch: '^/en/develop/' },
            { text: 'Reference', link: '/en/reference/api', activeMatch: '^/en/reference/' },
            { text: 'Changelog', link: '/en/changelog/', activeMatch: '^/en/changelog/' },
            { text: 'Download', link: '/en/download' },
          ],
          sidebar: sidebars.en,
          outline: { level: [2, 3] },
          footer: {
            message: 'Text and images: CC BY 4.0 / Code: MIT-0 · <a href="/WhiteCanvas-site/en/contact">Contact</a>',
            copyright: 'Copyright © 2026 WhiteCanvas-dev',
          },
        },
      },
    },

    themeConfig: {
      // ヘッダーのロゴは小さく表示されるので簡略版（月だけ）。フルアイコンはトップページのサイト名の横に出す
      logo: '/logo.svg',
      siteTitle: 'WhiteCanvas',

      search: {
        provider: 'local',
        options: {
          locales: {
            root: {
              translations: {
                button: { buttonText: '検索', buttonAriaLabel: '検索' },
                modal: {
                  noResultsText: '見つかりませんでした',
                  resetButtonTitle: 'リセット',
                  footer: { selectText: '選択', navigateText: '移動', closeText: '閉じる' },
                },
              },
            },
          },
        },
      },
    },
  })
}
