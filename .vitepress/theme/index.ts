import { defineComponent, h } from 'vue'
import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import ChangelogEntryHeader from './components/ChangelogEntryHeader.vue'
import ChangelogList from './components/ChangelogList.vue'
import DownloadButton from './components/DownloadButton.vue'
import ExtensionApiCatalog from './components/ExtensionApiCatalog.vue'
import HomePage from './components/HomePage.vue'
import Shots from './components/Shots.vue'
import ScreenGuide from './components/ScreenGuide.vue'
import { useSidebarScrollSpy } from './sidebarScrollSpy'
import './custom.css'

export default {
  extends: DefaultTheme,
  // 更新情報のページでは、本文の前に日付・バージョン・見出しを出す（frontmatter から作る）
  Layout: () => h(DefaultTheme.Layout, null, { 'doc-before': () => h(ChangelogEntryHeader) }),
  enhanceApp({ app }) {
    app.component('ExtensionApiCatalog', ExtensionApiCatalog)
    app.component('HomePage', HomePage)
    app.component('ChangelogList', ChangelogList)
    // ダウンロードのページの先頭に置く、最新の版の ZIP を直接落とすボタン
    app.component('DownloadButton', DownloadButton)
    // 各ページのスクリーンショット（タブ切り替え + 押すと拡大）。Markdown から使う分だけ拡大を付ける
    // （トップの HomePage は Shots を直に読み込むので、拡大しない）
    app.component('Shots', defineComponent({ inheritAttrs: false, setup: (_, { attrs }) => () => h(Shots, { ...attrs, zoom: true }) }))
    // 画面の説明（スクリーンショットに番号の目印を重ねる。説明は本文の番号付きリスト）
    app.component('ScreenGuide', ScreenGuide)
  },
  setup() {
    useSidebarScrollSpy()
  },
} satisfies Theme
