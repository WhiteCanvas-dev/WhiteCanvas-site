// トップページ（HomePage.vue と、その中の部品）が共有する型

/** 1 つの画面（スクリーンショット）。Shots.vue に渡す */
export interface HomeShot {
  /** public/ からのパス */
  src: string
  label?: string
  /** 強調する範囲（画像に対する % の [x, y, w, h]）。Shots.vue 参照 */
  mark?: [number, number, number, number]
  /** 枠に出す範囲。省略すると mark の周りを出す */
  focus?: [number, number, number, number]
  /** 読み上げ用の説明（HomePage が見出しから作る） */
  alt?: string
}

/** まとまりの中の 1 項目 */
export interface HomeItem {
  id: string
  title: string
  body: string
  link?: { text: string; href: string }
  /** 本文の下に小さく添える注 */
  note?: string
  /** 本文の下に並べる要点（チェック付き） */
  checks?: string[]
  /** アイコンの名前（手元で完結のまとまりで使う） */
  icon?: string
  /** 画面。無ければ「スクリーンショット」の枠だけを出す */
  shots?: HomeShot[]
}
