// Extension API カタログのデータ。
// 正は WhiteCanvas 本体の docs/reference/api-reference.md と src-tauri/src/js_runtime.rs（APP_API_JS）。
// usedBy だけは手書きせず、scripts/sync-extension-api.mjs（npm run sync-api / prebuild）が本体の
// 同梱 Extension（extensions/core・extensions/bundled。同梱しない extras と dev 用は含めない）から自動生成した
// extension-usage.generated.json をファイル末尾で埋める。生成 JSON は手で編集しないこと。

// Node（sync スクリプト）からも import されるので、JSON の import 属性を付ける（Vite もこの書き方を受け付ける）
import usage from './extension-usage.generated.json' with { type: 'json' }

export type ApiStatus = 'stable' | 'deprecated'

export interface ApiMethod {
  /** 呼び出し形（引数込み） */
  signature: string
  /** 必要権限。null は権限不要 */
  permission: string | null
  summary: string
  /** 戻り値の型・形（無ければ null） */
  returns: string | null
  example: string
  /** 使用している同梱 Extension の ID */
  usedBy: string[]
  status: ApiStatus
  /** 追加された版・タスク（分かるものだけ） */
  since: string | null
}

export interface ApiNamespace {
  id: string
  name: string
  summary: string
  methods: ApiMethod[]
}

export interface HookEntry {
  name: string
  category: string
  payload: string
  /** 戻り値で何ができるか（無ければ null） */
  returns: string | null
  summary: string
  usedBy: string[]
}

// 手書き部分の型。usedBy は生成 JSON から埋めるので持たない
type ApiMethodSource = Omit<ApiMethod, 'usedBy'>
type ApiNamespaceSource = Omit<ApiNamespace, 'methods'> & { methods: ApiMethodSource[] }
type HookEntrySource = Omit<HookEntry, 'usedBy'>

export interface BundledExtension {
  id: string
  name: string
  kind: 'core' | 'extension'
  runtime: 'js' | 'native' | 'hybrid'
  summary: string
}

export const bundledExtensions: BundledExtension[] = [
  { id: 'archive-zip', name: 'ZIP/CBZ アーカイブハンドラ', kind: 'core', runtime: 'hybrid', summary: 'ZIP・CBZ 書庫をバーチャル展開する（書庫フォーマット追加のリファレンス実装）' },
  { id: 'folder-tree', name: 'Folder Tree', kind: 'core', runtime: 'js', summary: 'ソースごとのフォルダツリーで絞り込む' },
  { id: 'meta-image', name: 'Meta Image', kind: 'core', runtime: 'js', summary: '画像の幅・高さ・EXIF を抽出する' },
  { id: 'meta-video', name: 'Meta Video', kind: 'core', runtime: 'js', summary: '動画メタデータを ffprobe で抽出する' },
  { id: 'sprite-video', name: 'Sprite Video', kind: 'core', runtime: 'js', summary: 'シークバープレビュー用スプライトを生成する' },
  { id: 'thumb-image', name: 'Thumb Image', kind: 'core', runtime: 'js', summary: 'サムネイル生成キューを管理する' },
  { id: 'video-contact-sheet', name: 'Video Contact Sheet', kind: 'core', runtime: 'js', summary: '動画のコンタクトシートを生成する' },
  { id: 'web-bookmark', name: 'Web ブックマーク登録', kind: 'core', runtime: 'js', summary: 'URL を Web ブックマークとして登録する' },
  { id: 'ai-chat', name: 'AI Chat', kind: 'extension', runtime: 'js', summary: 'チャットで検索・タグ付け・評価する' },
  { id: 'ai-meta-a1111', name: 'AI Meta — A1111', kind: 'extension', runtime: 'js', summary: 'A1111 形式の生成パラメータを抽出する' },
  { id: 'ai-meta-comfyui', name: 'AI Meta — ComfyUI', kind: 'extension', runtime: 'js', summary: 'ComfyUI のノードグラフを解析する' },
  { id: 'ai-tagger', name: 'AI Tagger', kind: 'extension', runtime: 'js', summary: 'AI でタグを提案・付与する' },
  { id: 'wd.tagger', name: 'WD Tagger v3', kind: 'extension', runtime: 'hybrid', summary: 'WD v3 タガーをローカル推論する' },
  { id: 'claude.provider', name: 'Claude Provider', kind: 'extension', runtime: 'js', summary: 'Claude を ai-chat のプロバイダーにする' },
  { id: 'openai.provider', name: 'OpenAI Compatible Provider', kind: 'extension', runtime: 'js', summary: 'OpenAI 互換 API をプロバイダーにする' },
  { id: 'sd-launcher', name: 'SD Launcher', kind: 'extension', runtime: 'js', summary: 'localhost のツールをタブで開く' },
  { id: 'youtube.adapter', name: 'YouTube Adapter', kind: 'extension', runtime: 'js', summary: 'YouTube の動画情報を取得する' },
  { id: 'web-image.adapter', name: 'Web Image Adapter', kind: 'extension', runtime: 'js', summary: '直リンク画像のブックマークを扱う' },
]

const namespaceSources: ApiNamespaceSource[] = [
  {
    id: 'media',
    name: 'app.media',
    summary: 'メディアの検索・取得と、評価・メモなどの属性の書き込み',
    methods: [
      {
        signature: 'app.media.search(filter)',
        permission: 'media:read',
        summary: '条件を指定してメディアを検索する。ソート・タグ・評価・フォルダ・全文検索で絞り込める。`MediaItem` の項目は `media_id` / `filename` / `media_type` / `thumb_status` / `width` / `height` / `view_count` / `last_viewed_at` / `library_id` / `file_size`（バイト） / `hash`（内容のハッシュ。未計算なら null） / `mtime` / `rating`。',
        returns: 'MediaItem[]',
        example: `const items = app.media.search({
  mediaType: 'image',
  ratingMin: 4,
  sort: 'last_viewed',
  limit: 50,
})
items.forEach(m => console.log(m.filename, m.view_count))`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.media.list(filter)',
        permission: 'media:read',
        summary: 'メディア一覧を取得する。`search` と同じ filter を受け取る。',
        returns: 'MediaItem[]',
        example: `const page = app.media.list({ limit: 100, offset: 0 })`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.media.get(mediaId)',
        permission: 'media:read',
        summary: 'メディアを 1 件取得する。見つからなければ null。',
        returns: 'MediaItem | null',
        example: `const m = app.media.get(payload.mediaId)
if (m && m.media_type === 'video') {
  // 動画だけ処理する
}`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.media.getFilePath(mediaId)',
        permission: 'media:read',
        summary: 'メディアファイルの絶対パスを返す。ffmpeg や Native 処理に渡す用途。',
        returns: '{ path: string }',
        example: `const { path } = app.media.getFilePath(mediaId)
app.ffmpeg.exec(['-i', path, '-f', 'null', '-'])`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.media.setRating(mediaId, rating)',
        permission: 'media:write',
        summary: '星評価（1〜5）を設定する。null で未評価に戻す。`media-updated` Hook が発火し、UI にもすぐ反映される。',
        returns: null,
        example: `app.media.setRating(mediaId, 5)
app.media.setRating(mediaId, null) // 未評価に戻す`,
        status: 'stable', since: 'T113',
      },
      {
        signature: 'app.media.setMemo(mediaId, memo)',
        permission: 'media:write',
        summary: 'メモを設定する。全文検索（`memo:` 含む）にも反映される。null / 空文字でクリア。',
        returns: null,
        example: `app.media.setMemo(mediaId, 'あとで見直す')`,
        status: 'stable', since: 'T113',
      },
      {
        signature: 'app.media.saveVideoDetail(mediaId, meta)',
        permission: 'media:write',
        summary: '動画の詳細メタデータ（再生時間・解像度・コーデック等）を保存する。',
        returns: null,
        example: `app.media.saveVideoDetail(mediaId, {
  durationMs: 125000,
  width: 1920, height: 1080,
  codec: 'h264', frameRate: 29.97,
})`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.media.setDuration(mediaId, seconds)',
        permission: 'media:write',
        summary: '再生時間だけを更新する。ffprobe を通らない Web ブックマーク向け。',
        returns: null,
        example: `app.media.setDuration(mediaId, 342)`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.media.groupBy(field, opts?)',
        permission: 'media:read',
        summary: '同じ値を持つメディアの組を返す。`field` は `"file_size"` か `"hash"`。集計はコアのデータベースで行うので、数十万件でも JS で 1 件ずつ比べずに済む。対象は実ファイルのあるメディアだけ（ゴミ箱・書庫内のバーチャル子・Web ブックマーク・見つからないファイルは除く）。`opts` は `{ minCount?（既定 2）, minSize?（既定 1。0 バイトのファイルを除く）, libraryIds?, mediaIds? }`。',
        returns: '{ key, mediaIds }[]（key はサイズなら数値、ハッシュなら文字列）',
        example: `// サイズが同じファイルで前絞りしてから、ハッシュで確かめる
const ids = app.media.groupBy('file_size').flatMap(g => g.mediaIds)
for (let i = 0; i < ids.length; i += 200) app.media.computeHash(ids.slice(i, i + 200))
const dups = app.media.groupBy('hash', { mediaIds: ids })`,
        status: 'stable', since: 'T154',
      },
      {
        signature: 'app.media.computeHash(mediaIds)',
        permission: 'media:read',
        summary: 'ファイルの内容のハッシュ（xxHash3）を計算して保存する。計算済みならファイルを読まずに返す。1 回 200 件まで（大きな動画は 1 件で数秒かかるので、小分けにして進捗を出す）。書庫内のバーチャル子・見つからないファイルは `hash: null` と `error` が返る。ファイルの内容が変わると保存したハッシュは消えるので、古い値が返ることはない。',
        returns: '{ mediaId, hash, error? }[]',
        example: `const results = app.media.computeHash(batch)
results.filter(r => r.error).forEach(r => console.warn(r.mediaId, r.error))`,
        status: 'stable', since: 'T154',
      },
      {
        signature: 'app.media.delete(mediaIds, opts?)',
        permission: 'media:delete',
        summary: 'メディアを削除する。既定はアプリ内のゴミ箱へ移動（元に戻せる）、`opts.permanent: true` でゴミ箱を経由せず実ファイルも消す。UI から削除したときと同じく `media-deleted` Hook が発火する。',
        returns: '{ deleted }',
        example: `app.media.delete(ids)                      // ゴミ箱へ
app.media.delete(ids, { permanent: true })  // 完全に削除`,
        status: 'stable', since: 'T154',
      },
    ],
  },
  {
    id: 'metadata',
    name: 'app.metadata',
    summary: 'Extension 専用の KV メタデータ。右パネルへの小さな HTML の表示にも使う',
    methods: [
      {
        signature: 'app.metadata.set(mediaId, key, value, opts?)',
        permission: 'metadata:write',
        summary: 'メディアに KV を書き込む。名前空間 `ext:<id>` は自動で付く。`isHtml: true` で右パネル・ビューアーに HTML セクションとして描画される。保存済みのデータから作り直せる大きな HTML は保存せず、`metadata-panel` Hook で返す。',
        returns: null,
        example: `app.metadata.set(mediaId, 'views', '12,345')

// 右パネルに HTML として表示する
app.metadata.set(mediaId, 'panel', '<div class="info">再生数 12,345</div>', { isHtml: true })`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.metadata.get(mediaId, key)',
        permission: null,
        summary: '自 Extension の名前空間にある値を取得する。未設定なら null。',
        returns: 'string | null',
        example: `const flag = app.metadata.get(mediaId, 'flag') // 'positive' | 'negative' | null`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.metadata.remove(mediaId, key)',
        permission: 'metadata:write',
        summary: 'KV を削除して「未設定」に戻す。',
        returns: null,
        example: `app.metadata.remove(mediaId, 'flag')`,
        status: 'stable', since: 'T86',
      },
      {
        signature: 'app.metadata.removeAll(key)',
        permission: 'metadata:write',
        summary: '自分の名前空間のそのキーの行を、すべてのメディアから消す。すぐ返り、コアが裏で少しずつ消す（途中でアプリを閉じても次の起動で続ける）ので、頼むのは 1 回でよい。保存をやめたキーの片付けに使う。',
        returns: null,
        example: `// 前の版が 1 枚ごとに保存していたパネルの HTML を、1 回だけ片付ける
app.hooks.register('app-started', () => {
  if (app.storage.get('legacy_panel_removed') === '1') return
  app.metadata.removeAll('panel')
  app.storage.set('legacy_panel_removed', '1')
})`,
        status: 'stable', since: 'T206',
      },
    ],
  },
  {
    id: 'tags',
    name: 'app.tags',
    summary: 'タグの一覧・付与・削除',
    methods: [
      {
        signature: 'app.tags.list(opts?)',
        permission: null,
        summary: 'タグ一覧を返す。`query` で名前の部分一致検索。',
        returns: '{ name, mediaCount }[]',
        example: `const tags = app.tags.list({ query: 'cat', limit: 20 })`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.tags.listForMedia(mediaId)',
        permission: null,
        summary: 'メディアに付与済みのタグを返す。`path` は `親/子` 形式。',
        returns: '{ tagId, name, parentTagId, path, source }[]',
        example: `const assigned = app.tags.listForMedia(mediaId).map(t => t.path)`,
        status: 'stable', since: 'T127',
      },
      {
        signature: 'app.tags.add(mediaId, tagName)',
        permission: 'tags:write',
        summary: 'タグを付与する（無ければ作成）。`親/子` のパス指定も可能で、祖先タグもカスケード付与される。',
        returns: null,
        example: `app.tags.add(mediaId, 'character/miku')`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.tags.remove(mediaId, tagName)',
        permission: 'tags:write',
        summary: 'タグを外す。',
        returns: null,
        example: `app.tags.remove(mediaId, 'wip')`,
        status: 'stable', since: null,
      },
    ],
  },
  {
    id: 'search',
    name: 'app.search',
    summary: '検索バー・フィルターピル・サジェストの操作',
    methods: [
      {
        signature: 'app.search.setFilter({ label, value })',
        permission: null,
        summary: 'アクティブなタブにフィルターピルを追加して絞り込む。',
        returns: null,
        example: `app.search.setFilter({ label: 'photos', value: 'folder:123:/photos' })`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.search.clearFilter(prefix)',
        permission: null,
        summary: '指定プレフィックスで始まるフィルターをすべて外す。',
        returns: null,
        example: `app.search.clearFilter('folder')`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.search.setQuery(query)',
        permission: 'search:query',
        summary: 'アクティブなメディアタブの検索欄にクエリを入れて検索させる。空文字でクリア。',
        returns: null,
        example: `app.search.setQuery('tag:landscape rating:>=4')`,
        status: 'stable', since: 'T123',
      },
      {
        signature: 'app.search.registerSuggestions(prefix, label, items)',
        permission: null,
        summary: '検索バーのオートコンプリートに独自プレフィックスと候補を登録する。同じ prefix で呼ぶと上書き。',
        returns: null,
        example: `app.search.registerSuggestions('eval', 'クイック評価', [
  { value: 'positive', label: '👍 positive' },
  { value: 'negative', label: '👎 negative' },
])`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.search.setPrompt(mediaId, positive, negative)',
        permission: 'media:write',
        summary: 'AI 生成のプロンプトを全文検索インデックス（`prompt:` / `negative:`）に登録する。',
        returns: null,
        example: `app.search.setPrompt(mediaId, parsed.prompt, parsed.negativePrompt)`,
        status: 'stable', since: null,
      },
    ],
  },
  {
    id: 'extSearchText',
    name: 'app.extSearchText',
    summary: 'Extension 由来のテキストを全文検索に載せる',
    methods: [
      {
        signature: 'app.extSearchText.add(mediaId, text)',
        permission: 'search:write',
        summary: 'OCR 結果や動画概要などを全文検索の対象にする。1〜2 文字のクエリでもヒットする。',
        returns: null,
        example: `app.extSearchText.add(mediaId, info.description)`,
        status: 'stable', since: null,
      },
    ],
  },
  {
    id: 'ui',
    name: 'app.ui',
    summary: '右クリックメニュー・サイドパネル・プレビュー・モーダルなどの UI 拡張',
    methods: [
      {
        signature: 'app.ui.addContextMenuItem(item)',
        permission: null,
        summary: 'メディアの右クリックメニューに項目を追加する。クリックで `actionHook` に指定した Hook が呼ばれる。複数選択時の一括処理・入れ子メニューにも対応。',
        returns: null,
        example: `app.ui.addContextMenuItem({
  label: app.i18n.t('menu.suggest'),
  actionHook: 'my-ext:suggest',
  mediaType: 'image',
})
app.hooks.register('my-ext:suggest', p => { /* p.mediaId */ })`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.ui.registerNavItem({ id, icon, tooltip, page? })',
        permission: null,
        summary: '左端の IconRail にアイコンを追加する。`page` を書くとクリックで manifest の `pages` のページタブを開き、書かなければ `registerSidePanel` で確保したサイドパネルを開閉する。入りきらない項目は一番下の「…」に畳まれ、ユーザーは右クリックで隠せる。`page` を持つ項目（押したらその場で何かが起きる項目）は、ユーザーが検索バーの横に移せる（サイドパネルを開く項目は移せない。判定はコアが行う）。並び・隠す・置き場所はユーザーが決め、Extension からは変えられない。',
        returns: null,
        example: `// サイドパネルを開く項目
app.ui.registerNavItem({ id: 'my-panel', icon: '<svg>…</svg>', tooltip: 'My Panel' })
// ページタブを開く項目
app.ui.registerNavItem({ id: 'my-page', icon: '<svg>…</svg>', tooltip: 'My Page', page: 'main' })`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.ui.registerSidePanel({ id })',
        permission: null,
        summary: 'サイドパネルの描画先を確保する。id は `registerNavItem` と同じ値。',
        returns: null,
        example: `app.ui.registerSidePanel({ id: 'my-panel' })`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.ui.setSidePanelHtml(id, html)',
        permission: null,
        summary: 'サイドパネルに HTML を描画する。`[data-action]` のクリックやフォーム入力は `panel-action` Hook で受け取る。要素に `data-context-menu=\'[{"label":"…","action":"…"}]\'` を書くと、右クリックで本体がメニューを出し、選んだ項目の `action` で `panel-action` を発火する（その要素の `data-*` は `dataset` で渡る）。呼んだ時点で画面へ送るので、重い処理の前に「読み込み中」を描いておける。',
        returns: null,
        example: `app.ui.setSidePanelHtml('my-panel', \`
  <button data-action="refresh">再読み込み</button>
\`)
app.hooks.register('panel-action', p => {
  if (p.action === 'refresh') render()
})`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.ui.showModal({ html, title? })',
        permission: null,
        summary: 'Extension の HTML をモーダルで表示する。操作は `modal-action` Hook で受け取り、入力値は `inputs` に入る。',
        returns: null,
        example: `app.ui.showModal({
  title: '確認',
  html: '<input name="q"><button data-action="ok">OK</button>',
})
app.hooks.register('modal-action', p => {
  if (p.action === 'ok') { console.log(p.inputs.q); app.ui.closeModal() }
})`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.ui.closeModal()',
        permission: null,
        summary: '自分が開いたモーダルを閉じる。',
        returns: null,
        example: `app.ui.closeModal()`,
        status: 'stable', since: 'T127',
      },
      {
        signature: 'app.ui.showMediaListDialog({ mediaIds, title? })',
        permission: null,
        summary: '指定メディアのサムネイル一覧をダイアログで表示する（重複候補の提示など）。',
        returns: null,
        example: `app.ui.showMediaListDialog({ mediaIds: dupIds, title: '重複候補' })`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.ui.setPreview(content)',
        permission: null,
        summary: '右パネルのプレビューを画像・動画・HTML に置き換える。メディアを切り替えると自動で戻る。',
        returns: null,
        example: `app.ui.setPreview({ type: 'image', url: frameUrl })`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.ui.clearPreview()',
        permission: null,
        summary: 'プレビューを既定の表示に戻す。',
        returns: null,
        example: `app.ui.clearPreview()`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.ui.setPreviewOverlay({ position, html })',
        permission: null,
        summary: 'プレビューの四隅にバッジなどの HTML を重ねる。`media-focused` Hook を起点に描くのが定番。',
        returns: null,
        example: `app.hooks.register('media-focused', p => {
  app.ui.setPreviewOverlay({ position: 'top-right', html: '<span>👍</span>' })
})`,
        status: 'stable', since: 'T86',
      },
      {
        signature: 'app.ui.clearPreviewOverlay()',
        permission: null,
        summary: '自分が重ねたプレビューオーバーレイを外す。',
        returns: null,
        example: `app.ui.clearPreviewOverlay()`,
        status: 'stable', since: 'T86',
      },
      {
        signature: 'app.ui.setContactSheet({ mediaId, frames })',
        permission: null,
        summary: '右パネル・ビューアーの「コンタクトシート」セクションにフレーム一覧を表示する。空配列で非表示。',
        returns: null,
        example: `app.ui.setContactSheet({
  mediaId,
  frames: [{ timestamp: 12.5, x: 0, y: 0, w: 320, h: 180 }],
})`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.ui.registerMetaSection({ id, label })',
        permission: null,
        summary: 'メタデータパネルに独自セクションを追加する。',
        returns: null,
        example: `app.ui.registerMetaSection({ id: 'stats', label: '統計' })`,
        status: 'stable', since: 'T77',
      },
      {
        signature: 'app.ui.updateMetaSection({ id, mediaId, rows })',
        permission: null,
        summary: '登録したセクションの中身を更新する。表示中のメディアと一致するときだけ描画される。',
        returns: null,
        example: `app.ui.updateMetaSection({
  id: 'stats', mediaId,
  rows: [{ label: '再生数', value: '1,234' }],
})`,
        status: 'stable', since: 'T77',
      },
      {
        signature: 'app.ui.highlightNode(nodeId)',
        permission: null,
        summary: 'Extension HTML 内の `[data-node-id]` 要素を選択状態にする（ツリーの選択表示など）。',
        returns: null,
        example: `app.ui.highlightNode(payload.nodeId)`,
        status: 'stable', since: null,
      },
    ],
  },
  {
    id: 'tabs',
    name: 'app.tabs',
    summary: 'URL タブ（localhost のツールを iframe で開く）と、Extension のページタブ',
    methods: [
      {
        signature: 'app.tabs.openUrl(url, title?)',
        permission: 'tabs:open-url',
        summary: 'localhost の URL をアプリ内のタブとして開く。',
        returns: null,
        example: `app.tabs.openUrl('http://127.0.0.1:7860', 'SD WebUI')`,
        status: 'stable', since: 'T75',
      },
      {
        signature: 'app.tabs.registerUrlSuggestion({ label, url })',
        permission: null,
        summary: '「+」右クリックの URL 入力ダイアログに候補を出す。`app-started` 内で呼ぶ。',
        returns: null,
        example: `app.tabs.registerUrlSuggestion({ label: 'ComfyUI', url: 'http://127.0.0.1:8188' })`,
        status: 'stable', since: 'T103',
      },
      {
        signature: 'app.tabs.openPage(pageId, opts?)',
        permission: null,
        summary: 'manifest の `pages` で宣言した自分のページをタブで開く。`opts` は `{ title?, params? }`。同じページのタブがあれば新しく開かずに前に出し、`params` を渡し直す（ページ側は `wcPage.on(\'params\', …)` で受け取る）。宣言の無いページを指定するとエラー。',
        returns: null,
        example: `app.tabs.openPage('main', { params: { libraryId } })`,
        status: 'stable', since: 'T154',
      },
      {
        signature: 'app.tabs.postToPage(pageId, event, payload?)',
        permission: null,
        summary: '開いている自分のページへイベントを送る（ページ側は `wcPage.on(event, cb)`）。ページが開いていなければ何もしない。',
        returns: null,
        example: `app.tabs.postToPage('main', 'progress', { done: 120, total: 800 })`,
        status: 'stable', since: 'T154',
      },
    ],
  },
  {
    id: 'notify',
    name: 'app.notify',
    summary: '通知センター',
    methods: [
      {
        signature: 'app.notify.post({ id?, type?, title, body?, errorDetail?, progress?, details?, action? })',
        permission: null,
        summary: '通知センターに通知を出す。`type` は `info`（既定） / `success` / `warning` / `error` / `progress`。`id` を付けると、同じ `id` の `post` / `update` で上書きでき、`dismiss` で消せる（`id` は Extension ごとに分かれるので他の Extension と衝突しない）。`progress` は `{ current, total }`、`details` は文字列の配列（最大 1000 件。一覧・コピーできる）、`action` は `{ label, hook, params? }` のボタンで、押すと自分の Extension の Hook `hook` が `params` を payload にして発火する。通知には出どころとして manifest の `icon` と `name` が表示される。',
        returns: null,
        example: `app.notify.post({
  id: 'scan',
  type: 'progress',
  title: '重複を検索中',
  progress: { current: 120, total: 800 },
})`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.notify.update(id, patch)',
        permission: null,
        summary: '`id` を付けて出した自分の通知に、`patch` の項目だけを重ねる（`title` / `body` / `type` / `errorDetail` / `progress` / `details` / `action`。`null` でその項目を消す）。`type` が `progress` から他に変わると、トーストが出て未読に戻る。知らない `id` で `title` があれば `post` と同じ扱い。',
        returns: null,
        example: `app.notify.update('scan', {
  type: 'success',
  title: '重複が 12 組見つかりました',
  progress: null,
  action: { label: '結果を開く', hook: 'my-ext:open-result' },
})
app.hooks.register('my-ext:open-result', () => app.tabs.openPage('main'))`,
        status: 'stable', since: 'T152',
      },
      {
        signature: 'app.notify.dismiss(id)',
        permission: null,
        summary: '`id` を付けて出した自分の通知を消す。',
        returns: null,
        example: `app.notify.dismiss('scan')`,
        status: 'stable', since: 'T152',
      },
    ],
  },
  {
    id: 'hooks',
    name: 'app.hooks',
    summary: 'Hook（コアのイベント）の購読',
    methods: [
      {
        signature: 'app.hooks.register(name, handler)',
        permission: null,
        summary: 'Hook を購読する。発火はコアのみ。一部の Hook は戻り値で処理を止めたり結果を返したりできる（Hook 一覧を参照）。',
        returns: null,
        example: `app.hooks.register('media-indexed', p => {
  if (p.mediaType !== 'image') return
  // メタデータ抽出など
})`,
        status: 'stable', since: null,
      },
    ],
  },
  {
    id: 'event',
    name: 'app.event',
    summary: 'Skin・コア UI へのイベント送信',
    methods: [
      {
        signature: 'app.event.emit(name, payload)',
        permission: null,
        summary: 'WebView 全体にイベントを送る。名前は `ext:<自分のID>:` か `<自分のID>:` で始める必要がある。Skin 側で listen して受け取る。',
        returns: null,
        example: `app.event.emit('ext:my-ext:progress', { done: 3, total: 10 })`,
        status: 'stable', since: null,
      },
    ],
  },
  {
    id: 'settings',
    name: 'app.settings',
    summary: 'manifest の settings で宣言した設定値',
    methods: [
      {
        signature: 'app.settings.get(key)',
        permission: null,
        summary: '設定値を 1 件取得する。常に最新値を返す。',
        returns: 'any',
        example: `const threshold = app.settings.get('threshold') ?? 0.35`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.settings.set(key, value)',
        permission: null,
        summary: '設定値を保存する。',
        returns: null,
        example: `app.settings.set('lastModel', 'wd-eva02-large')`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.settings.getAll()',
        permission: null,
        summary: '自分の設定値をまとめて取得する。',
        returns: 'Record<string, any>',
        example: `const s = app.settings.getAll()`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.settings.onChange(handler)',
        permission: null,
        summary: '設定が保存されたときに呼ばれる。再描画を即時に反映する定番パターン。',
        returns: null,
        example: `app.settings.onChange(() => renderOverlay())`,
        status: 'stable', since: 'T86',
      },
    ],
  },
  {
    id: 'storage',
    name: 'app.storage',
    summary: 'Extension ごとの永続 KV（Skin の api.storage と同じ領域）',
    methods: [
      {
        signature: 'app.storage.get(key)',
        permission: null,
        summary: '文字列を取得する。未設定なら null。',
        returns: 'string | null',
        example: `const history = JSON.parse(app.storage.get('history') || '[]')`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.storage.set(key, value)',
        permission: null,
        summary: '文字列を保存する（上書き）。',
        returns: null,
        example: `app.storage.set('history', JSON.stringify(history))`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.storage.remove(key)',
        permission: null,
        summary: 'キーを削除する。',
        returns: null,
        example: `app.storage.remove('history')`,
        status: 'stable', since: null,
      },
    ],
  },
  {
    id: 'keychain',
    name: 'app.keychain',
    summary: 'API キーなどの機密値を OS のキーストアに保存',
    methods: [
      {
        signature: 'app.keychain.get(key)',
        permission: 'keychain:read',
        summary: '機密値を取得する。名前空間はプロファイル × Extension ごとで、他の Extension からは読めない。',
        returns: 'string | null',
        example: `const apiKey = app.keychain.get('apiKey')`,
        status: 'stable', since: 'T123',
      },
      {
        signature: 'app.keychain.set(key, value)',
        permission: 'keychain:write',
        summary: '機密値を保存する。設定スキーマの `type: "secret"` を使えば UI からの入力も自動で keychain に入る。',
        returns: null,
        example: `app.keychain.set('apiKey', value)`,
        status: 'stable', since: 'T123',
      },
      {
        signature: 'app.keychain.remove(key)',
        permission: 'keychain:write',
        summary: '機密値を削除する。',
        returns: null,
        example: `app.keychain.remove('apiKey')`,
        status: 'stable', since: 'T123',
      },
    ],
  },
  {
    id: 'net',
    name: 'app.net / app.http',
    summary: 'HTTP 通信（通常の fetch とストリーミング受信）',
    methods: [
      {
        signature: 'app.net.fetch(url, options?)',
        permission: 'net:fetch / net:fetch:<host>',
        summary: '任意メソッドの HTTP リクエスト。body にオブジェクトを渡すと JSON にして送る。',
        returns: '{ ok, status, headers, body }',
        example: `const res = app.net.fetch('https://api.example.com/v1/items', {
  method: 'POST',
  headers: { Authorization: 'Bearer ' + key },
  body: { query: 'cat' },
})
if (res.ok) JSON.parse(res.body)`,
        status: 'stable', since: 'T123',
      },
      {
        signature: 'app.net.stream(url, options, onChunk)',
        permission: 'net:fetch / net:fetch:<host>',
        summary: 'SSE / chunked のレスポンスを逐次受け取る。LLM のストリーミング応答向け。`onChunk` が false を返すと中断。',
        returns: '{ ok, status, headers }',
        example: `app.net.stream(url, { method: 'POST', body, sse: true }, chunk => {
  appendText(chunk.data)
  return !cancelled // false で中断
})`,
        status: 'stable', since: 'T123',
      },
      {
        signature: 'app.http.get(url)',
        permission: 'http:get',
        summary: 'シンプルな HTTP GET（タイムアウト 10 秒）。OGP や公開 API の取得向け。',
        returns: '{ ok, status, body }',
        example: `const res = app.http.get('https://www.youtube.com/oembed?url=' + encodeURIComponent(url))`,
        status: 'stable', since: null,
      },
    ],
  },
  {
    id: 'ext',
    name: 'app.ext',
    summary: 'Extension 間の API 呼び出し（provides レジストリ）',
    methods: [
      {
        signature: 'app.ext.provide(api, handler)',
        permission: null,
        summary: '他の Extension に API を公開する。manifest の `provides` に宣言が必要。`ctx.emit()` でストリーミング応答も返せる。',
        returns: null,
        example: `// manifest: "provides": ["tagger:my.info", "tagger:my.tag"]
app.ext.provide('tagger:my.tag', (params, ctx) => {
  return { tags: [{ name: 'cat', score: 0.92 }] }
})`,
        status: 'stable', since: 'T119',
      },
      {
        signature: 'app.ext.call(api, params, opts?)',
        permission: 'ext:call',
        summary: '他 Extension の公開 API を呼ぶ。提供元が無効なら `ExtensionNotAvailable`。`onChunk` で逐次受信できる。',
        returns: 'any',
        example: `const res = app.ext.call('ai-provider:claude.chat', { messages }, {
  onChunk: c => appendText(c.text),
})`,
        status: 'stable', since: 'T119',
      },
      {
        signature: 'app.ext.list(prefix?)',
        permission: null,
        summary: '現在提供中の公開 API を前方一致で列挙する（インストール済みプロバイダーの検出など）。',
        returns: '{ api, extensionId, runtime }[]',
        example: `const providers = app.ext.list('ai-provider:')`,
        status: 'stable', since: 'T123',
      },
    ],
  },
  {
    id: 'native',
    name: 'app.native',
    summary: 'ハイブリッド Extension の JS から自分の Native バイナリを呼ぶ',
    methods: [
      {
        signature: 'app.native.call(method, params?, opts?)',
        permission: null,
        summary: '自分の `nativeEntry` の JSON-RPC メソッドを呼んで結果を返す。未起動なら起動する。',
        returns: 'any',
        example: `const result = app.native.call('infer', {
  path, model: app.settings.get('model'),
}, { timeoutMs: 120000 })`,
        status: 'stable', since: 'T128',
      },
    ],
  },
  {
    id: 'mcp',
    name: 'app.mcp',
    summary: '内蔵 MCP サーバーのツール層を直接使う',
    methods: [
      {
        signature: 'app.mcp.listTools()',
        permission: null,
        summary: 'MCP ツールの定義一覧を返す。LLM の function calling に渡す用途。',
        returns: '{ name, description, inputSchema }[]',
        example: `const tools = app.mcp.listTools()`,
        status: 'stable', since: 'T123',
      },
      {
        signature: 'app.mcp.callTool(name, args?)',
        permission: 'mcp:call',
        summary: 'MCP ツールを HTTP を経由せずに実行する。公開範囲・書き込み許可は MCP 設定に従う。',
        returns: 'CallToolResult',
        example: `const r = app.mcp.callTool('search_media', { query: 'tag:cat', limit: 10 })`,
        status: 'stable', since: 'T123',
      },
    ],
  },
  {
    id: 'thumb',
    name: 'app.thumb',
    summary: 'サムネイル生成キューとフレームキャッシュ',
    methods: [
      {
        signature: 'app.thumb.generate(mediaId)',
        permission: 'thumb:write',
        summary: '1 件をサムネイル生成キューに積む。',
        returns: null,
        example: `app.thumb.generate(mediaId)`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.thumb.generatePending()',
        permission: 'thumb:write',
        summary: '未生成のメディアを一括でキューに積み、件数を返す。',
        returns: 'number',
        example: `const n = app.thumb.generatePending()`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.thumb.getStatus(mediaId)',
        permission: 'media:read',
        summary: 'サムネイルの生成状態を返す。',
        returns: 'string | null',
        example: `if (app.thumb.getStatus(mediaId) === 'failed') { /* … */ }`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.thumb.forceRegenerate(mediaId)',
        permission: 'thumb:write',
        summary: 'サムネイルとフレームキャッシュを消して作り直す。',
        returns: null,
        example: `app.thumb.forceRegenerate(mediaId)`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.thumb.generateFromUrl(mediaId, url)',
        permission: 'thumb:write + http:get',
        summary: 'URL の画像をダウンロードしてサムネイルにする。',
        returns: null,
        example: `app.thumb.generateFromUrl(mediaId, 'https://example.com/og.jpg')`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.thumb.registerThumbnailer(cap, handler)',
        permission: null,
        summary: '特定の種類のサムネイル生成を自前の実装に差し替える（Service 登録）。',
        returns: null,
        example: `app.thumb.registerThumbnailer('thumbnailer:pdf', p => {
  // 生成できなければコアに委譲
  return app.thumb.generateCore(p.mediaId)
})`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.thumb.generateCore(mediaId)',
        permission: 'thumb:write',
        summary: 'コア内蔵のサムネイル生成を明示的に呼ぶ（`registerThumbnailer` からの委譲用）。',
        returns: 'any',
        example: `return app.thumb.generateCore(mediaId)`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.thumb.getFrameDir(mediaId)',
        permission: 'thumb:write',
        summary: 'フレームキャッシュのディレクトリを返す。ffmpeg の出力先に使う。',
        returns: '{ path: string }',
        example: `const { path: dir } = app.thumb.getFrameDir(mediaId)
app.ffmpeg.exec(['-i', src, '-vf', 'fps=1', dir + '/f_%03d.jpg'])`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.thumb.writeFile(mediaId, filename, content)',
        permission: 'thumb:write',
        summary: 'フレームキャッシュにテキストファイル（VTT / JSON 等）を書く。',
        returns: null,
        example: `app.thumb.writeFile(mediaId, 'sprite.vtt', vtt)`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.thumb.readFile(mediaId, filename)',
        permission: 'thumb:write',
        summary: 'フレームキャッシュのテキストファイルを読む。無ければ null。',
        returns: 'string | null',
        example: `const json = app.thumb.readFile(mediaId, 'frames.json')`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.thumb.fileExists(mediaId, filename)',
        permission: 'thumb:write',
        summary: 'フレームキャッシュにファイルがあるか確認する。',
        returns: 'boolean',
        example: `if (!app.thumb.fileExists(mediaId, 'sprite.jpg')) generate()`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.thumb.deleteFrames(mediaId)',
        permission: 'thumb:write',
        summary: 'サムネイル・フレームキャッシュを削除する（`media-deleted` でのクリーンアップ用）。',
        returns: null,
        example: `app.hooks.register('media-deleted', p => p.mediaIds.forEach(app.thumb.deleteFrames))`,
        status: 'stable', since: null,
      },
    ],
  },
  {
    id: 'queue',
    name: 'app.spriteQueue / app.contactSheetQueue',
    summary: 'スプライト・コンタクトシートの生成キュー',
    methods: [
      {
        signature: 'app.spriteQueue.add(mediaId)',
        permission: 'thumb:write',
        summary: 'スプライト生成キューに 1 件積む。処理は `sprite-video:generate` Hook 経由で行われる。',
        returns: null,
        example: `app.spriteQueue.add(mediaId)`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.spriteQueue.isPaused()',
        permission: null,
        summary: 'スプライト生成キューが一時停止中か。',
        returns: 'boolean',
        example: `if (app.spriteQueue.isPaused()) return { paused: true }`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.contactSheetQueue.add(mediaId)',
        permission: 'thumb:write',
        summary: 'コンタクトシート生成キューに 1 件積む。',
        returns: null,
        example: `app.contactSheetQueue.add(mediaId)`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.contactSheetQueue.isPaused()',
        permission: null,
        summary: 'コンタクトシート生成キューが一時停止中か。',
        returns: 'boolean',
        example: `app.contactSheetQueue.isPaused()`,
        status: 'stable', since: null,
      },
    ],
  },
  {
    id: 'ffmpeg',
    name: 'app.ffmpeg',
    summary: '同梱の ffmpeg / ffprobe を実行',
    methods: [
      {
        signature: 'app.ffmpeg.exec(args, options?)',
        permission: 'ffmpeg:exec',
        summary: 'ffmpeg または ffprobe を実行する。出力先はライブラリかサムネイルキャッシュ領域に限られる。`options` は `binary`（`ffmpeg` / `ffprobe`）・`timeout_ms`（既定 60 秒。超えるとプロセスを止めてエラーにする。`progressEvent` を渡したときだけは待つのをやめるだけで止めない）・`useGpu`（設定済みの GPU デコードを使い、失敗したら CPU に戻る）・`progressEvent` / `durationMs` / `progressMeta`（進捗を Tauri イベントで受け取る）。',
        returns: '{ stdout, stderr, exit_code }',
        example: `const r = app.ffmpeg.exec(
  ['-v', 'quiet', '-print_format', 'json', '-show_format', '-show_streams', path],
  { binary: 'ffprobe' },
)
const info = JSON.parse(r.stdout)`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.ffmpeg.extractFrames(mediaId, count, maxWidth)',
        permission: 'ffmpeg:exec',
        summary: '旧 API。`app.ffmpeg.exec` + `app.thumb.getFrameDir` を使う。',
        returns: null,
        example: `// 非推奨: app.ffmpeg.exec を使う`,
        status: 'deprecated', since: null,
      },
    ],
  },
  {
    id: 'image',
    name: 'app.image',
    summary: '画像の EXIF・寸法',
    methods: [
      {
        signature: 'app.image.readExif(mediaId)',
        permission: 'media:read',
        summary: '画像の寸法・フォーマット・EXIF を読み取る。',
        returns: '{ width, height, format, colorSpace, hasAlpha, bitDepth, exif }',
        example: `const info = app.image.readExif(mediaId)`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.image.saveDetail(mediaId, meta)',
        permission: 'media:write',
        summary: '画像の詳細メタデータを保存する。',
        returns: null,
        example: `app.image.saveDetail(mediaId, app.image.readExif(mediaId))`,
        status: 'stable', since: null,
      },
    ],
  },
  {
    id: 'aiMeta',
    name: 'app.aiMeta',
    summary: 'AI 生成画像のメタデータ（PNG チャンク読み取り・統一スキーマでの保存と読み戻し）',
    methods: [
      {
        signature: 'app.aiMeta.readChunk(mediaId, keyword)',
        permission: 'media:read',
        summary: 'PNG の tEXt / iTXt チャンクを文字列で返す。',
        returns: 'string | null',
        example: `const params = app.aiMeta.readChunk(mediaId, 'parameters') // A1111
const workflow = app.aiMeta.readChunk(mediaId, 'prompt')   // ComfyUI`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.aiMeta.save(mediaId, data, generator?)',
        permission: 'media:write',
        summary: 'プロンプト・モデル・生成パラメータを統一スキーマで保存する。`model:` 検索などに使われる。',
        returns: null,
        example: `app.aiMeta.save(mediaId, {
  positivePrompt, negativePrompt, modelName: 'animagine-xl', steps: 28, cfgScale: 7, seed,
}, 'a1111')`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.aiMeta.get(mediaId)',
        permission: 'media:read',
        summary: '`app.aiMeta.save` で保存した内容を返す。`save` に渡した形（無い値は null）に `generator` を足したもの。保存先は AI メタの Extension で共用なので、`generator` で自分が保存したものかを確かめる。右パネルの HTML を保存せず、`metadata-panel` Hook で組み立てるために使う。',
        returns: '{ generator, positivePrompt, negativePrompt, modelName, modelHash, seed, steps, cfgScale, sampler, loraList, embeddingList, clipSkip, width, height, hiresUpscale, hiresSteps, hiresUpscaler, hiresDenoising } | null',
        example: `app.hooks.register('metadata-panel', p => {
  const meta = app.aiMeta.get(p.mediaId)
  if (!meta || meta.generator !== 'a1111') return null // 自分が保存したものだけを出す
  return { html: buildPanelHtml(meta) }
})`,
        status: 'stable', since: 'T206',
      },
    ],
  },
  {
    id: 'archive',
    name: 'app.archive',
    summary: '書庫（ZIP / 7Z / RAR）のエントリとバーチャル展開',
    methods: [
      {
        signature: 'app.archive.listEntries(mediaId)',
        permission: 'archive:read',
        summary: '書庫のエントリ一覧を返す。処理は対応フォーマットの Native Extension に委譲される。',
        returns: '{ entryPath, size, mediaType, hasImage, hasVideo }[]',
        example: `const entries = app.archive.listEntries(mediaId).filter(e => e.hasImage)`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.archive.expandVirtual(parentId, entries)',
        permission: 'archive:read',
        summary: '書庫の中身をバーチャルな子メディアとして登録する（展開済みなら差分同期）。',
        returns: '{ added, restored, stale, absent }',
        example: `app.archive.expandVirtual(mediaId, app.archive.listEntries(mediaId))`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.archive.syncVirtual(parentId)',
        permission: 'archive:read',
        summary: '展開済みの書庫を取り直して差分同期する。親書庫の更新時に呼ぶ。',
        returns: 'object | null',
        example: `app.hooks.register('media-indexed', p => {
  if (p.mediaType === 'archive') app.archive.syncVirtual(p.mediaId)
})`,
        status: 'stable', since: 'T106',
      },
      {
        signature: 'app.archive.readEntry(mediaId)',
        permission: 'archive:read',
        summary: 'バーチャル子メディアの元バイト列を base64 で返す。',
        returns: 'string',
        example: `const b64 = app.archive.readEntry(childMediaId)`,
        status: 'stable', since: null,
      },
    ],
  },
  {
    id: 'webBookmark',
    name: 'app.webBookmark',
    summary: 'Web ブックマーク（URL をメディアとして登録）',
    methods: [
      {
        signature: 'app.webBookmark.register({ url, title, thumbnailUrl? })',
        permission: 'media:write',
        summary: 'URL を Web ブックマークとして登録し mediaId を返す。登録済みなら既存の ID。',
        returns: 'string',
        example: `const id = app.webBookmark.register({ url, title: 'My video' })`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.webBookmark.registerSite({ pattern, name, svgIcon })',
        permission: null,
        summary: 'サイトのバッジ（サムネ右上のロゴ）を登録する。pattern は URL に含まれる文字列（部分一致）。',
        returns: null,
        example: `app.webBookmark.registerSite({
  pattern: 'youtube.com',
  name: 'YouTube',
  svgIcon: '<svg>…</svg>',
})`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.webBookmark.refetchMeta(mediaId, opts?)',
        permission: 'media:write',
        summary: 'OGP を取り直してタイトル・サムネイルを更新する。',
        returns: 'object',
        example: `app.webBookmark.refetchMeta(mediaId, { thumbWidth: 640, thumbHeight: 360 })`,
        status: 'stable', since: null,
      },
    ],
  },
  {
    id: 'source',
    name: 'app.source / app.config',
    summary: 'ソース（監視フォルダ）とコア設定の読み取り',
    methods: [
      {
        signature: 'app.source.list()',
        permission: null,
        summary: '登録済みソースの一覧を返す。`relative_root` は、ストレージ（ドライブ・共有）の直下からソースのフォルダまでの相対パス（ストレージの直下がソースなら空）。フォルダの `storagePath` は `<relative_root>\\<ソースの中のパス>`。',
        returns: 'Source[]',
        example: `const auto = app.source.list().filter(s => s.virtual_expansion === 'auto')`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.source.folderList(libraryId?)',
        permission: null,
        summary: 'ソース配下のフォルダ一覧を返す。ソースの全ファイルを読んで作るので、ツリー全体を作るときに使う（移動のたびに呼ばない）。',
        returns: 'Folder[]',
        example: `const folders = app.source.folderList(libraryId)`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.source.childFolders({ libraryId, storagePath? })',
        permission: null,
        summary: 'フォルダの直下のフォルダだけを、名前の順で返す（`storagePath` を省くとソースの直下）。配下の量によらず、子フォルダの数だけ索引を引く。数え方は `folderList` と同じ。',
        returns: '{ libraryId, name, relPath, storagePath }[]',
        example: `const children = app.source.childFolders({ libraryId, storagePath: folder.storagePath })`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.source.scan({ libraryId, folder? })',
        permission: 'source:scan',
        summary: 'ソース、またはソースの中のフォルダ（`folder` は `folderList` の `storagePath`）を確かめ直す。裏で始めてすぐ返し、進み具合と完了は本体が通知に出す。終わると `library-changed` と `library-scan-completed`（payload に `folder`）が届く。フォルダ単位のときは NAS mtime 信頼モードを使わずに全部を確かめる。',
        returns: '{ started: true }',
        example: `app.source.scan({ libraryId, folder: p.dataset.storagePath })`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.config.getSpriteAutoGenerate()',
        permission: null,
        summary: '「スプライト自動生成」設定を返す。',
        returns: 'boolean',
        example: `if (app.config.getSpriteAutoGenerate()) app.spriteQueue.add(id)`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.config.getContactSheetAutoGenerate()',
        permission: null,
        summary: '「コンタクトシート自動生成」設定を返す。',
        returns: 'boolean',
        example: `app.config.getContactSheetAutoGenerate()`,
        status: 'stable', since: null,
      },
    ],
  },
  {
    id: 'i18n',
    name: 'app.i18n',
    summary: 'Extension の多言語化',
    methods: [
      {
        signature: 'app.i18n.registerLocale(locale, messages, { label? })',
        permission: null,
        summary: '翻訳メッセージを登録する。manifest の `locales` を宣言すれば自動で読み込まれる。',
        returns: null,
        example: `app.i18n.registerLocale('ja', { menu: { suggest: 'AI でタグを提案...' } })`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.i18n.t(key)',
        permission: null,
        summary: '現在の言語で翻訳文字列を返す。',
        returns: 'string',
        example: `app.ui.addContextMenuItem({ label: app.i18n.t('menu.suggest'), actionHook: 'x' })`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.i18n.locale()',
        permission: null,
        summary: '現在の言語（`ja` / `en`）を返す。切り替えは `locale-changed` Hook で検知する。',
        returns: "'ja' | 'en'",
        example: `const isJa = app.i18n.locale() === 'ja'`,
        status: 'stable', since: null,
      },
    ],
  },
  {
    id: 'meta',
    name: 'app.meta',
    summary: '旧メタデータ抽出 API（非推奨）',
    methods: [
      {
        signature: 'app.meta.extractImage(mediaId) / extractVideo(mediaId)',
        permission: 'media:read',
        summary: '旧 API。`app.image.readExif` + `saveDetail`、`app.ffmpeg.exec` + `saveVideoDetail` を使う。',
        returns: null,
        example: `// 非推奨`,
        status: 'deprecated', since: null,
      },
    ],
  },
]

// 同梱 Extension の actionHook（右クリックメニュー用の独自名）は除き、コアが発火する Hook だけを載せる
const hookSources: HookEntrySource[] = [
  { name: 'app-started', category: 'アプリ', payload: '{}', returns: null, summary: '起動時と、その Extension の有効化・インストール直後に発火。初期化処理の起点。' },
  { name: 'app-quit', category: 'アプリ', payload: '{}', returns: null, summary: 'アプリ終了時。保存・後片付け（最大 5 秒待つ）。' },
  { name: 'media-indexed', category: '取り込み', payload: '{ mediaId, mediaType, isVirtual?, pngChunks? }', returns: null, summary: '新しいメディアが登録されたとき。メタデータ抽出 Extension の起点。' },
  { name: 'media-import-tag', category: '取り込み', payload: '{ mediaId, mediaType }', returns: '{ tags: [...] } を返すとコアが付与', summary: '取り込み時のタグ付与フェーズ（スキャン経路のみ）。' },
  { name: 'media-updated', category: 'メディア', payload: '{ mediaId, changed: string[], ... }', returns: null, summary: '評価・メモ・閲覧記録が変わったとき。' },
  { name: 'media-deleted', category: 'メディア', payload: '{ mediaIds, permanent }', returns: null, summary: 'メディア削除後。キャッシュの後片付けに使う。' },
  { name: 'media-moved', category: 'メディア', payload: '{ mediaId, oldPath, newPath }', returns: null, summary: 'ファイルの移動・リネーム後。' },
  { name: 'tag-assign-pre', category: 'タグ', payload: '{ mediaId, tagId, tagName, source }', returns: 'false で付与を拒否', summary: 'タグ付与の直前。無視リストなどで止められる。' },
  { name: 'tag-list-filter', category: 'タグ', payload: '{ candidates }', returns: '{ candidates } で候補を差し替え', summary: 'タグ候補一覧を加工する。' },
  { name: 'selection-changed', category: 'UI', payload: '{ mediaIds }', returns: null, summary: '一覧での選択が変わったとき。' },
  { name: 'media-focused', category: 'UI', payload: "{ mediaId, source?: 'panel' | 'viewer' }", returns: null, summary: '右パネル・ビューアーで 1 件に注目が移ったとき。プレビューオーバーレイの描画起点。' },
  { name: 'metadata-panel', category: 'UI', payload: '{ mediaId, mediaType }', returns: '{ html } か { fields: [{ key, value, isHtml? }] } を返すと自分の欄に出る。出すものが無ければ null', summary: '右パネル・ビューアーの詳細パネルがメディアの情報を取るたびに発火（Skin の `api.media.getMetadata` でも）。保存済みのデータから作り直せる表示は、`app.metadata.set` で 1 枚ごとに保存せず、ここで組み立てて返す。購読している Extension すべてに同時に送り、待つのは全体で 3 秒まで。開くたびに呼ばれるので、ファイルの読み取りや通信はしない。' },
  { name: 'panel-action', category: 'UI', payload: '{ panelId, action, nodeId, filterValue, label, inputs, dataset }', returns: null, summary: 'サイドパネル HTML の `[data-action]` 操作と、`data-context-menu` のメニューで選んだ項目。`dataset` は押した要素の `data-*` すべて（camelCase）。' },
  { name: 'preview-action', category: 'UI', payload: '{ extensionId, action, nodeId, filterValue, label }', returns: null, summary: '右パネル HTML（setPreview / ext_panels）の `[data-action]` 操作。' },
  { name: 'modal-action', category: 'UI', payload: '{ extensionId, action, nodeId, inputs }', returns: null, summary: 'モーダル HTML の `[data-action]` 操作。' },
  { name: 'viewer-open', category: 'ビューアー', payload: '{ mediaId, itemIds, currentIndex }', returns: 'false で内蔵ビューアーを開かない', summary: 'ビューアーを開く直前。独自ビューアーへの差し替えに使う。' },
  { name: 'viewer-opened', category: 'ビューアー', payload: '{ mediaId }', returns: null, summary: 'ビューアーでメディアを開いたとき。' },
  { name: 'library-added', category: 'ライブラリ', payload: '{ libraryId, path }', returns: null, summary: 'ソースを登録したとき。' },
  { name: 'library-removed', category: 'ライブラリ', payload: '{ libraryId }', returns: null, summary: 'ソースを削除したとき。' },
  { name: 'library-scan-completed', category: 'ライブラリ', payload: '{ libraryId, added, removed, folder? }', returns: null, summary: 'スキャン完了後。フォルダ単位のスキャン（`app.source.scan` の `folder`）なら `folder` が入る。' },
  { name: 'library-changed', category: 'ライブラリ', payload: '{ reason? }', returns: null, summary: '追加・削除・スキャン完了・ファイル監視での変化をまとめた変化通知。ソースの並べ替え（設定 → ソース のドラッグ）では `reason: "sources-reordered"` で届く（中身は変わらないので、`app.source.list()` だけを読み直せばよい）。' },
  { name: 'thumb-generated', category: 'サムネイル', payload: '{ mediaId, mediaType, durationMs }', returns: null, summary: 'サムネイルが 1 件生成されたとき。後続生成の起点。' },
  { name: 'sprite-video:generate', category: 'サムネイル', payload: '{ mediaId, fromQueue }', returns: '{ paused?, ok?, error?, code? }', summary: 'スプライトキューが生成を依頼するとき。失敗したら `{ ok: false, error, code }` を返す（`code` はキューモニターのエラータブに表示言語で出る理由のコード。省くとコアが `error` の文面から決める）。' },
  { name: 'contact-sheet:generate', category: 'サムネイル', payload: '{ mediaId, fromQueue }', returns: '{ paused?, ok?, error?, code? }', summary: 'コンタクトシートキューが生成を依頼するとき。失敗時の返し方は `sprite-video:generate` と同じ。' },
  { name: 'web-bookmark:registered', category: 'Web ブックマーク', payload: '{ mediaId, sourceUrl }', returns: null, summary: 'Web ブックマーク登録直後。サイト固有情報の取得起点。' },
  { name: 'web-bookmark:thumbnail-fallback', category: 'Web ブックマーク', payload: '{ sourceUrl }', returns: '{ candidates: string[] } | null', summary: 'OGP 画像が取れないとき、サムネイル候補 URL を返す。' },
  { name: 'settings-changed', category: 'Extension', payload: '{ extensionId }', returns: null, summary: '自分の設定が保存されたとき（自分にだけ届く）。' },
  { name: 'locale-changed', category: 'Extension', payload: '{ locale }', returns: null, summary: '表示言語が切り替わったとき。' },
]

// ─────────────────────────────────────────────────────────────
// usedBy の合成（extension-usage.generated.json から）
// ─────────────────────────────────────────────────────────────

interface UsageJson {
  /** `app.media.get` 形式のキー → 使用している同梱 Extension の ID */
  api: Record<string, string[]>
  /** Hook 名 → 購読している同梱 Extension の ID */
  hooks: Record<string, string[]>
}

const generatedUsage = usage as UsageJson

/**
 * signature から `app.<ns>.<method>` のキーを取り出す。
 * `app.meta.extractImage(mediaId) / extractVideo(mediaId)` のように 1 項目に複数の関数を
 * 並べた形もあるので、`/ name(` を同じ名前空間の関数として扱う（sync スクリプトの apiKeysOf と同じ規則）
 */
function apiKeysOf(signature: string): string[] {
  const head = signature.match(/^app\.(\w+)\.(\w+)\s*\(/)
  if (!head) return []
  const keys = [`app.${head[1]}.${head[2]}`]
  for (const m of signature.matchAll(/\/\s*(\w+)\s*\(/g)) keys.push(`app.${head[1]}.${m[1]}`)
  return keys
}

function usedByOf(keys: string[], table: Record<string, string[]>): string[] {
  return [...new Set(keys.flatMap((k) => table[k] ?? []))].sort()
}

export const namespaces: ApiNamespace[] = namespaceSources.map((ns) => ({
  ...ns,
  methods: ns.methods.map((m) => ({ ...m, usedBy: usedByOf(apiKeysOf(m.signature), generatedUsage.api) })),
}))

export const hooks: HookEntry[] = hookSources.map((h) => ({
  ...h,
  usedBy: usedByOf([h.name], generatedUsage.hooks),
}))
