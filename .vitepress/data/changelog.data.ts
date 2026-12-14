import { createContentLoader } from 'vitepress'

// 更新情報（changelog/*.md・en/changelog/*.md）を 1 件 1 ファイルで書き、ここで一覧にまとめる。
// 一覧ページ（ChangelogList）とトップページの「最新情報」はこのデータから自動で作るので、
// 更新を追加するときは changelog/ に Markdown を 1 つ置くだけでよい（書き方は changelog/README.md）

export interface ChangelogEntry {
  /** 見出し（frontmatter の title） */
  title: string
  /** 公開日（YYYY-MM-DD） */
  date: string
  /** 一覧に出す 1 行の概要 */
  summary: string
  /** アプリのバージョン（アプリの更新でなければ省略） */
  version?: string
  /** 詳細ページへのリンク（base を含まないパス） */
  url: string
}

export interface ChangelogData {
  ja: ChangelogEntry[]
  en: ChangelogEntry[]
}

declare const data: ChangelogData
export { data }

// 本番ビルド（vitepress build）では下書き（draft: true）を出さない。dev サーバーでは確認のために出す
const showDrafts = process.env.NODE_ENV !== 'production'

export default createContentLoader(['changelog/*.md', 'en/changelog/*.md'], {
  transform(raw): ChangelogData {
    const entries = raw
      // 一覧ページ自身（index.md）と書き方メモ（README.md）は除く。content loader は srcExclude を見ないので、ここで外す
      .filter((page) => !/\/changelog\/(index|README)?(\.html)?$/.test(page.url))
      // title と date が無いものは更新情報として扱わない（書きかけのファイルが空の行として出ないように）
      .filter((page) => page.frontmatter.title && page.frontmatter.date)
      .filter((page) => showDrafts || page.frontmatter.draft !== true)
      .map((page) => {
        const fm = page.frontmatter
        // YAML の日付は Date として読まれることがあるので、YYYY-MM-DD の文字列にそろえる
        const date = fm.date instanceof Date ? fm.date.toISOString().slice(0, 10) : String(fm.date ?? '')
        const entry: ChangelogEntry = {
          title: String(fm.title ?? ''),
          date,
          summary: String(fm.summary ?? ''),
          url: page.url,
        }
        if (fm.version) entry.version = String(fm.version)
        return entry
      })
      // 同じ日に 2 つ出したとき（v0.1.1 と v0.1.2 など）も新しい版が上に来るよう、ファイル名（URL）の逆順で並べる
      .sort((a, b) => b.date.localeCompare(a.date) || b.url.localeCompare(a.url, undefined, { numeric: true }))
    return {
      ja: entries.filter((e) => !e.url.startsWith('/en/')),
      en: entries.filter((e) => e.url.startsWith('/en/')),
    }
  },
})
