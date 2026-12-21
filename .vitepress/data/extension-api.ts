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
  { id: 'saved-views', name: 'Saved Views', kind: 'extension', runtime: 'js', summary: '今のタブの状態を保存して開き直す' },
  { id: 'debug-info', name: 'Debug Info', kind: 'extension', runtime: 'js', summary: '不具合の報告用の情報をまとめてコピーする' },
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
        summary: '条件を指定してメディアを検索する。ソート・タグ・評価・フォルダ・全文検索で絞り込める。`sort` は `imported` / `view_count` / `last_viewed` / `name` / `rating` / `random`（`name` はエクスプローラーと同じ自然順で `第10巻` < `第100巻`。大文字小文字は区別しない）。`MediaItem` の項目は `media_id` / `filename` / `media_type` / `thumb_status` / `width` / `height` / `view_count` / `last_viewed_at` / `library_id` / `file_size`（バイト） / `hash`（内容のハッシュ。未計算なら null） / `mtime` / `rating` / `source_url`（Web ブックマークの URL。ファイルは null） / `thumb_note`（表紙を作れなかった理由のうちエラーでないもの。`encrypted` = パスワード付き / `no_image` = 画像なし）。',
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
      {
        signature: 'app.media.query(opts)',
        permission: 'media:read',
        summary: 'アプリの検索バーと同じ検索構文で引く。`opts` は `{ query?, sort?, order?, limit?（既定 50・最大 500）, offset?, includeAbsent?（既定 false）, libraryIds?, excludeTags?, mediaIds? }`。`query` は検索バーと同じ構文（`tag:` / `type:` / `dir:` / Extension の `searchFilters` など）。`libraryIds` はそのソースだけに絞り、`excludeTags` はその名前のタグ（子タグは含まない）が付いたものを除き、`mediaIds` はその ID だけに絞る。`sort` / `order` は本体の一覧と同じ。`app.media.search`（独自のフィルター・総件数なし）と違い、本体の一覧と同じ結果になる。`items` の各項目には `MediaItem` に加えて `file_size`・`mtime`・`imported_at` が入る。',
        returns: '{ items: MediaItem[], total }（total は条件に合う総件数）',
        example: `const { items, total } = app.media.query({
  query: 'type:image tag:風景',
  limit: 50,
  offset: 0,
})`,
        status: 'stable', since: 'T184',
      },
      {
        signature: 'app.media.recordView(mediaId)',
        permission: 'media:write',
        summary: '閲覧を記録する（閲覧回数を 1 増やし、最終閲覧日時を今にする）。本体のビューアーで開いたときと同じく `media-updated` Hook が届く。Extension が自分の画面でメディアを見せたときに使う。',
        returns: null,
        example: `app.media.recordView(mediaId)`,
        status: 'stable', since: 'T184',
      },
      {
        signature: 'app.media.readBytes(mediaId, offset, length, opts?)',
        permission: 'media:read',
        summary: 'メディアのファイルの一部を読む。`length` は 64KB まで。`offset` がファイルの終わり以降なら `read: 0`。`opts.encoding` は `base64`（既定）か `hex`。書庫の中身（バーチャル子）・不在のものは断る。ファイルの見出し（mp4 の箱など）を調べるための口で、ファイルを丸ごと読むのには使わない。',
        returns: '{ data, read, size }',
        example: `const head = app.media.readBytes(mediaId, 0, 4096, { encoding: 'hex' })
console.log(head.read, head.size)`,
        status: 'stable', since: 'T306',
      },
      {
        signature: 'app.media.sidecarImages(mediaId, opts?)',
        permission: 'media:read',
        summary: 'メディアと同じフォルダにある「隣の画像」の一覧を返す。動画と同じ名前の画像（`movie.mp4` に対する `movie.jpg`）をサムネイルにする使い方のための口で、取り込んでいない画像（ソースの除外パターンで外したもの）も出る。`opts.suffixes` は名前のあとに付く形（`["-poster", "-thumb"]`）、`opts.folderNames` はフォルダの画像の名前（`["poster", "folder"]`。拡張子は書かない）。どちらも 32 個まで。並びは `kind` が `same`（同じ名前）→ `suffix`（渡した順）→ `folder`（渡した順）。見るのは画像の拡張子（jpg / jpeg / png / webp / gif / bmp / avif / tbn）だけ。フォルダの一覧は読まず、候補の名前があるかを確かめるので、`name` は拡張子が小文字の名前になる。書庫の中身（バーチャル子）と Web ブックマークには使えない。返すのはファイル名だけ（サムネイルにするのは `app.thumb.setFromSidecar`）。',
        returns: '[{ name, kind, size, mtime }]',
        example: `const images = app.media.sidecarImages(mediaId, { suffixes: ['-poster'] })
if (images.length > 0) app.thumb.setFromSidecar(mediaId, images[0].name)`,
        status: 'stable', since: 'T342',
      },
      {
        signature: 'app.media.playbackInfo(mediaId)',
        permission: 'media:read',
        summary: '動画の再生の情報を返す。`actualFormat` は ffprobe の形式名（`mov` / `mpegts` など）。`codec` / `audioCodec` / `durationMs` / `width` / `height` は、取れていなければ null。',
        returns: '{ actualFormat, codec, audioCodec, durationMs, width, height }',
        example: `const info = app.media.playbackInfo(mediaId)
if (info.actualFormat === 'mpegts') { /* ブラウザでは再生できない */ }`,
        status: 'stable', since: 'T184',
      },
      {
        signature: 'app.media.replaceFile(mediaId, path)',
        permission: 'media:replace',
        summary: 'メディアのファイルを、記録を保ったまま差し替える。`path` は、呼んだ Extension のそのメディアの置き場（`app.thumb.getFrameDir`）の中のファイルだけ。置く名前は、元の名前の拡張子だけを `path` の拡張子にしたもの。元のファイルはゴミ箱へ入り、記録は同じ `media_id` のまま新しいファイルが引き継ぐ（タグ・評価・メモ・メタデータ・閲覧履歴・サムネイルなど）。同じフォルダに同じ名前の別のファイルがあれば断る（上書きも改名もしない）。渡したファイルは差し替えたら消える。`media-indexed`・`media-moved`・`library-changed`（`reason: "media-replaced"`）が届く。断る理由は `replace:<exists|offline|missing|virtual|source|copy|trash|place|db>: …` の形のエラーになる。',
        returns: '{ relativePath, filename, trashMediaId }',
        example: `const { path: dir } = app.thumb.getFrameDir(mediaId)
try {
  app.media.replaceFile(mediaId, dir + '/converted.mp4')
} catch (e) {
  if (e.message.indexOf('replace:exists') >= 0) { /* 同じ名前のファイルがある */ }
}`,
        status: 'stable', since: 'T298',
      },
      {
        signature: 'app.media.saveCopyAs(mediaId, path, name)',
        permission: 'media:replace',
        summary: '変換したファイルを、元のファイルの隣に別の名前で置く（元のファイルと記録はそのまま）。`path` は `replaceFile` と同じく、呼んだ Extension のそのメディアの置き場の中のファイル。`name` はファイル名だけ（拡張子が無ければ `path` のものを足す）。置いたファイルはすぐ記録に入り（サムネイルのキュー・`media-indexed` も）、元のタグ・評価・メモを写す。同じ名前のファイルがあれば断る（`replace:exists`）。渡したファイルは置いたら消える。断る理由は `replace:<exists|name|offline|missing|virtual|source|copy|place|register|copyTags>: …` の形のエラーになる。',
        returns: '{ relativePath, filename, mediaId }（mediaId は新しい記録）',
        example: `const { path: dir } = app.thumb.getFrameDir(mediaId)
const saved = app.media.saveCopyAs(mediaId, dir + '/converted.mp4', 'movie (converted).mp4')`,
        status: 'stable', since: 'T298',
      },
      {
        signature: 'app.media.open(mediaId, opts?)',
        permission: 'media:read',
        summary: 'アプリの決まりどおりに開く（一覧のダブルクリックと同じ）。拡張子にデフォルトアプリを決めていればそのアプリ、無ければ内蔵のビューアー。書庫は中のページ、Web ブックマークは画像ならビューアー・それ以外はブラウザで開く。`opts.items` はビューアーで前後に送る並び（メディア ID の配列。既定はそのメディアだけ）。`opts.startTimeSec` は動画をその位置から開く（デフォルトアプリには引数の `{sec}` などで渡る）。',
        returns: null,
        example: `app.media.open(mediaId, { startTimeSec: 83.5 })`,
        status: 'stable', since: 'T381',
      },
      {
        signature: 'app.media.findByPaths(paths)',
        permission: 'media:read',
        summary: 'フルパスからメディアを引く。ほかのソフトの記録を突き合わせるときに使う。1 回 1,000 件まで。区切りの `/` と `\\`・大文字小文字は区別しない。ゴミ箱・書庫の中身（バーチャル子）・Web ブックマークは除き、不在のファイルは含める。1 回の呼び出しで表を 1 回読むので、1 件ずつ `app.media.query` で引くより速い（16 万件で 1 回 0.25〜0.4 秒）。',
        returns: '{ path, mediaId, rating }[]（渡した順。見つからなければ mediaId は null）',
        example: `const rows = app.media.findByPaths(['D:/Videos/a.mp4', 'D:/Videos/b.mp4'])
const found = rows.filter((r) => r.mediaId !== null)`,
        status: 'stable', since: 'T384',
      },
      {
        signature: 'app.media.findByNames(names)',
        permission: 'media:read',
        summary: 'ファイル名（拡張子込み）からメディアを引く。1 回 1,000 件まで・大文字小文字は区別しない。対象は `findByPaths` と同じ。同じ名前のものはすべて返すので、何件当たったら同じものとみなすかは Extension が決める。',
        returns: '{ name, matches: { mediaId, rating }[] }[]（渡した順）',
        example: `const [row] = app.media.findByNames(['a.mp4'])
if (row.matches.length === 1) { /* 1 件だけなら同じものとみなす */ }`,
        status: 'stable', since: 'T384',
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
        summary: 'メディアに KV を書き込む。名前空間 `ext:<id>` は自動で付く。`isHtml: true` で右パネル・ビューアーに HTML セクションとして描画される。保存済みのデータから作り直せる大きな HTML は保存せず、`metadata-panel` Hook で返す。`_` で始まるキーは右パネルと Skin の `api.media.getExtInfo` に出ないので、画面に出さない内部用の値は `_` で始める。',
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
      {
        signature: 'app.metadata.renameAll(from, to)',
        permission: 'metadata:write',
        summary: '自分の名前空間のキー `from` の行を、すべてのメディアで `to` に付け替える。同じメディアに `to` の行がもうあれば、`to` を残して `from` を消す。済んでいれば当たる行が無いだけなので、`app-started` で毎回呼んでよい。キーの名前を変えるときに、保存済みの値を引き継ぐために使う。',
        returns: 'number（付け替えた行の数）',
        example: `// 右パネルに出ていたキーを、内部用（_ で始まる）の名前に変える
app.hooks.register('app-started', () => {
  app.metadata.renameAll('frame_times', '_frame_times')
})`,
        status: 'stable', since: 'T305',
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
        summary: 'タグ一覧を返す。`opts` は `{ query?, limit? }`（`query` は名前の部分一致、`limit` は既定 15）。付いているメディアの多い順 → 名前順。`path` は `親/子` のパスで、`app.tags.add` などにそのまま渡せる（子のタグを名前だけで渡すと、最上位に同じ名前のタグが作られる）。',
        returns: '{ name, path, mediaCount }[]',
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
      {
        signature: 'app.tags.assignBulk({ tags, query, includeAbsent? })',
        permission: 'tags:write',
        summary: '検索の文字に合うものすべてに、まとめてタグを付ける。`tags` は名前か `親/子` のパスの配列（無ければ作り、祖先も付く）。`query` は検索欄と同じ構文（`folder:` / `dirx:` / 括弧と `OR` など）。`includeAbsent` は不在のファイルも含めるか（既定 `false`。件数を `app.media.query` で出すなら同じ値にする）。対象は本体が引き、一覧で選んで付けるのと同じ処理で進む（1,000 件ずつ・ステータスバーに進み具合・利用者が途中で止められる・`tag-assign-pre` は回ごとに 1 回）。付けた出どころは利用者の操作として `user`（`app.tags.add` とは違う）。タグ名がひとつでも正しくなければ何も作らずに例外（`tag_name:<code>`）。対象が 0 件ならタグも作らない。終わるまで戻らない（16 万件で約 23 秒）ので、作業用スレッドに回すことも考える。',
        returns: '{ total, done, failed, cancelled, virtualCount, error }（done はすでに付いていたものも含む）',
        example: `const r = app.tags.assignBulk({
  tags: ['作者/山田'],
  query: 'dirx:' + libraryId + ':' + storagePath,
})
if (r.cancelled) { /* 利用者が止めた */ }`,
        status: 'stable', since: 'T352',
      },
      {
        signature: 'app.tags.addMany(items)',
        permission: 'tags:write',
        summary: 'たくさんのメディアに、まとめてタグを付ける。`items` は `[{ mediaId, tags: [名前か 親/子 のパス] }]`（1 回に 1,000 件まで・メディア × タグは 10 万まで。超えたら何もせずに例外）。決まりは `app.tags.add` と同じ（無いタグは作る・祖先も付く・出どころは Extension）。全体を 1 つのトランザクションで書き、画面への知らせは最後に 1 回だけ出す。名前の正しくないタグはそのタグだけ付けず、記録の無いメディアは飛ばす。`app.tags.add` を数千回呼ぶと、そのたびに書き込みと知らせが出て遅くなるので、たくさん付けるときはこちらを使う。',
        returns: '{ media, tags, failed: { tag, error }[], missing: mediaId[] }（media は受け取った件数・tags は付けたタグの種類）',
        example: `const r = app.tags.addMany([
  { mediaId: 101, tags: ['作者/山田', '済'] },
  { mediaId: 102, tags: ['作者/山田'] },
])
if (r.failed.length) { /* 名前の正しくないタグがあった */ }`,
        status: 'stable', since: 'T384',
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
      {
        signature: 'app.extSearchText.remove(mediaId)',
        permission: 'search:write',
        summary: 'そのメディアに自分の Extension が登録したテキストを消す。元になる情報が無くなったメディアから、前に登録したテキストを外すのに使う。Extension を外したときは、その Extension が登録したテキストを本体がまとめて消す。',
        returns: '{ removed }（消した行の数）',
        example: `const { removed } = app.extSearchText.remove(mediaId)`,
        status: 'stable', since: 'T383',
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
        summary: 'メディアの右クリックメニューに項目を追加する。クリックで `actionHook` に指定した Hook が呼ばれる。`item` は `{ label, actionHook, mediaType?, group?, children?, batchActionHook?, batchNotify?, sortOrder? }`。複数選択のとき、`batchActionHook` があれば `{ mediaIds }` で 1 回だけ呼ばれ、無ければ `actionHook` が 1 件ずつ呼ばれる（何千件も選ばれうる項目には `batchActionHook` を付ける）。`sortOrder` は親・`children` の両方で並び順の指定に使える。',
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
        summary: '左端の IconRail にアイコンを追加する。`page` を書くとクリックで manifest の `pages` のページタブを開き、書かなければ `registerSidePanel` で確保したサイドパネルを開閉する。入りきらない項目は一番下の「…」に畳まれ、ユーザーは右クリックで隠せる。`page` を持つ項目（押したらその場で何かが起きる項目）は、ユーザーが検索バーの横に移せる（サイドパネルを開く項目は移せない。判定はコアが行う）。並び・隠す・置き場所はユーザーが決め、Extension からは変えられない。公式の Extension のソースにある `invoke` は、本体の決まった画面を開くための口で、書けるのは `debug_open_window`（開発用の窓）と `web_bookmark_open_dialog`（Web ブックマークを足すダイアログ）だけ。ほかの名前を書くと例外になり、項目は登録されない。自分の処理を動かしたいときは `page` かサイドパネルを使う。',
        returns: null,
        example: `// サイドパネルを開く項目
app.ui.registerNavItem({ id: 'my-panel', icon: '<svg>…</svg>', tooltip: 'My Panel' })
// ページタブを開く項目
app.ui.registerNavItem({ id: 'my-page', icon: '<svg>…</svg>', tooltip: 'My Page', page: 'main' })`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.ui.registerSidePanel({ id, page? })',
        permission: null,
        summary: 'サイドパネルの描画先を確保する。id は `registerNavItem` と同じ値。`page`（manifest の `pages` のキー）を渡すと、HTML（`setSidePanelHtml`）ではなくそのページでパネルを描く（パネルの中で Extension の JS が動く）。宣言の無いページを指定するとエラー。ページのパネルに `setSidePanelHtml` を呼んでも描かれない。ページはウィンドウに 1 つだけで、タブを切り替えても読み込み直さない。パネルを閉じる・別のパネルに切り替えると捨てられ、開くたびに読み込み直す。',
        returns: null,
        example: `// HTML のパネル（setSidePanelHtml で描く）
app.ui.registerSidePanel({ id: 'my-panel' })
// ページのパネル（manifest の pages の "panel" で描く）
app.ui.registerSidePanel({ id: 'my-panel', page: 'panel' })`,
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
        signature: 'app.ui.showModal({ html, title? } | { page, title?, params?, width?, height? })',
        permission: null,
        summary: 'モーダルを表示する。`html` と `page` はどちらか一方を渡す（両方・どちらも無しはエラー）。`html` は Extension の HTML を表示し、操作は `modal-action` Hook で受け取る（入力値は `inputs` に入る）。`page` は manifest の `pages` のページを表示し、中で Extension の JS が動く（宣言の無いページはエラー）。ページのモーダルの大きさは `width` / `height`（見出しを含む外枠の px。既定 640×480・下限 320×200・上限はウィンドウに収まる範囲）で決め、開いたまま同じ `page` で呼ぶと開き直さずに `params` と `title` だけを渡し直す。ページのモーダルは Esc でも閉じ、利用者が閉じると `modal-closed` Hook が届く。',
        returns: null,
        example: `// HTML のモーダル
app.ui.showModal({
  title: '確認',
  html: '<input name="q"><button data-action="ok">OK</button>',
})
app.hooks.register('modal-action', p => {
  if (p.action === 'ok') { console.log(p.inputs.q); app.ui.closeModal() }
})

// ページのモーダル（manifest の pages の "picker"）
app.ui.showModal({ page: 'picker', title: '選ぶ', params: { mediaIds }, width: 720, height: 520 })`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.ui.closeModal()',
        permission: null,
        summary: '自分が開いたモーダルを閉じる（HTML のモーダルもページのモーダルも）。こちらで閉じたときは `modal-closed` Hook は届かない。',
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
      {
        signature: 'app.ui.setSeekMarkers({ mediaId, markers })',
        permission: null,
        summary: 'ビューアーの動画のシークバーに印を出す。`markers` は `[{ timeSec, label? }]`（500 個まで。`label` は 200 文字まで）。そのメディアを出している間だけ出て、押すとその位置へ移り、載せると `label` と時刻が出る。呼ぶたびに、その Extension の印を置き換える（空の配列で消える）。ビューアーで出すメディアが変わると `media-focused`（`source: \'viewer\'`）が届くので、それを起点に呼ぶ（`source` を見ないと、右パネルで選んだものの印で置き換えてしまう）。',
        returns: null,
        example: `app.hooks.on('media-focused', (p) => {
  if (p.source !== 'viewer') return
  app.ui.setSeekMarkers({ mediaId: p.mediaId, markers: [{ timeSec: 83.5, label: 'サビ' }] })
})`,
        status: 'stable', since: 'T381',
      },
      {
        signature: 'app.ui.clearSeekMarkers()',
        permission: null,
        summary: '呼び出した Extension のシークバーの印をすべて消す。',
        returns: null,
        example: `app.ui.clearSeekMarkers()`,
        status: 'stable', since: 'T381',
      },
    ],
  },
  {
    id: 'tabs',
    name: 'app.tabs',
    summary: 'URL タブ（localhost のツールを iframe で開く）・Extension のページタブと、メディアのタブの状態を読む・状態を指定して開く',
    methods: [
      {
        signature: 'app.tabs.getActive()',
        permission: 'tabs:read',
        summary: '今のタブの状態を読む。今のタブがメディアのタブ（一覧）でなければ `null`（設定・URL・ページのタブ。起動の直後で状態がまだ届いていないときも `null`）。`query` は検索欄の文字、`filters` はピル、`sort.key` がランダムのときは `random:<種>`、`view.mode` は `grid` / `justified` / `masonry`、`view.gap` は今の表示の間隔、`view.gaps` は表示ごとの間隔、`skinId` はデフォルト表示なら `null`。`skinState` は Skin がタブに預けた画面の状態（Skin の `api.tab.setViewState`）で、中身は Skin が決める（預けていない・デフォルト表示なら `null`）。Extension は中身を解釈せず、`open` にそのまま渡す。Skin が預けていない独自の状態・スクロール位置・選択は入らない。状態は画面が変わるたびに写しを送ってくるので、最大 50ms ほど遅れる（`open` の直後は、Skin の読み込みが終わるまで `skinId` が `null` のことがある）。`app-started` の中で呼んでもよい。',
        returns: '{ title, query, filters: [{ label, value }], sort: { key, dir }, view: { mode, gridColumns, mosaicColumns, rowHeight, gap, gaps: { grid, justified, masonry } }, skinId, skinState } | null',
        example: `const state = app.tabs.getActive()
if (state) app.storage.set('last', JSON.stringify(state))`,
        status: 'stable', since: 'T327',
      },
      {
        signature: 'app.tabs.open(state?, opts?)',
        permission: 'tabs:open',
        summary: '状態を指定して新しいメディアのタブを開き、前に出す（いつも新しいタブ。今あるタブの書き換え・ほかのタブの一覧は無い）。`state` は `getActive()` の戻り値と同じ形で、全部省ける（省いた項目は、利用者が 設定 → 表示設定 → 新しいタブ で決めた初期値。`skinId` を省くと初期値のスキン、`null` ならデフォルト表示。初期値のスキンを使うときは、表示・並び・列数・間隔は本体の既定。`filters` の `label` を省くと `value` をそのまま出す）。間隔は `view.gaps` を優先し、無ければ `view.gap` を 3 つの表示に同じ値で使う。`opts` は `{ title? }` で、名前は `opts.title` → `state.title` → 既定の名前の順（空・空白だけは指定なし）。`skinId` の Skin が入っていない・無効・Skin でないときは、Skin なしで開いて `skinMissing: true` を返す（本体は通知を出さないので、伝えるかは Extension が決める）。**エラーにするもの**: 型が違う・`query` が 2,000 文字超・`filters` が 50 個超（`label` / `value` は 500 文字まで）・`title` が 100 文字超・`skinState` が JSON にして 8,192 文字超。**エラーにせず既定の値にするもの**: 知らない並びの `key`（向きも既定になる）・知らない `sort.dir` / `view.mode`・範囲の外の列数など（版が違う本体で保存した状態でも開けるように）。`skinState` は `skinId` と組で、`skinId` が無い・Skin なしで開いたとき（`skinMissing`）は捨てる。',
        returns: '{ skinMissing: boolean }',
        example: `const res = app.tabs.open(
  { query: 'sunset', filters: [{ value: 'type:image' }], sort: { key: 'imported_at', dir: 'desc' } },
  { title: 'Sunset' },
)
if (res.skinMissing) app.notify.post({ title: 'スキンが使えないため、デフォルト表示で開きました' })`,
        status: 'stable', since: 'T327',
      },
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
    id: 'env',
    name: 'app.env',
    summary: '動いている環境（本体の版・OS・入っている Extension・設定）の読み取り',
    methods: [
      {
        signature: 'app.env.info()',
        permission: 'env:read',
        summary: '本体の版・OS・表示言語・入っている Extension と版・表示と生成に関わる設定を返す。不具合の報告のように、そのまま人に渡す文字を作るときに使う。`config` は既定を当てたあとの値（`thumbFit` / `hoverPreview` / `thumbSizeNormal` / `thumbQuality` / `genParallel` / `genHwaccel` など）。パス・プロファイル名・ソース・ライブラリの中身は返さない。',
        returns: '{ appVersion, debugBuild, os: { name, arch }, locale, extensions: [{ id, version, enabled }], config }',
        example: `const env = app.env.info()
console.log(env.appVersion, env.os.name, env.config.thumbFit)`,
        status: 'stable', since: 'T378',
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
        signature: 'app.thumb.setFromUrl(mediaId, url, options?)',
        permission: 'thumb:write + net:fetch（または net:fetch:<host>）',
        summary: 'URL の画像を、そのメディアのサムネイルにする。右クリックの「画像から選ぶ」と同じく、手で選んだ画像として記録するので、サムネイルをまとめて作り直しても動画のコマに戻らない。どの種類のメディアにも付けられる。`options` は `{ headers?, timeoutMs? }`（`app.net.fetch` と同じ。Cookie・Referer・User-Agent を渡せる。`timeoutMs` の既定は 30 秒）。GET だけ・32 MB まで。4xx / 5xx・画像として読めない中身・無いメディアは例外。Web ブックマークで次の取り直しに任せてよいなら `generateFromUrl`。',
        returns: null,
        example: `app.thumb.setFromUrl(mediaId, 'https://example.com/cover.jpg', {
  headers: { Referer: 'https://example.com/' },
})`,
        status: 'stable', since: 'T198',
      },
      {
        signature: 'app.thumb.registerThumbnailer(cap, handler)',
        permission: null,
        summary: '特定の種類のサムネイル生成を自前の実装に差し替える（Service 登録）。ハンドラが例外なく返ると、コアがそのメディアを作成済みにする。`{ fallback: true }` を返すと、コアの作り方にそのまま進む（当てはまるファイルだけを引き受けるとき）。',
        returns: null,
        example: `app.thumb.registerThumbnailer('thumbnailer:video/*', p => {
  const images = app.media.sidecarImages(p.mediaId)
  if (images.length === 0) return { fallback: true } // コアに任せる
  app.thumb.setFromSidecar(p.mediaId, images[0].name)
})`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.thumb.generateCore(mediaId)',
        permission: 'thumb:write',
        summary: 'コア内蔵のサムネイル生成を明示的に呼ぶ（`registerThumbnailer` からの委譲用）。作り終わるまで Extension のスレッドがふさがるので、多くのファイルを任せるときはハンドラから `{ fallback: true }` を返す。',
        returns: 'any',
        example: `return app.thumb.generateCore(mediaId)`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.thumb.setFromSidecar(mediaId, name)',
        permission: 'thumb:write',
        summary: '隣の画像（`app.media.sidecarImages` が返した `name`）を、そのメディアのサムネイルにする。右クリックの「画像から選ぶ」と同じく、手で選んだ画像として記録するので、「今の大きさと品質で全部作り直す」で動画のコマに戻らない。`name` はファイル名だけ（パスの区切り・`..`・`:` は断る）で、メディアと同じフォルダの画像に限る。無いファイル・画像でない拡張子・読めない画像は例外になる。',
        returns: null,
        example: `app.thumb.setFromSidecar(mediaId, 'movie-poster.jpg')`,
        status: 'stable', since: 'T342',
      },
      {
        signature: 'app.thumb.getFrameDir(mediaId)',
        permission: 'thumb:write',
        summary: '呼んだ Extension の、メディアごとの置き場（フレームキャッシュ）のディレクトリを返す（無ければ作る）。ffmpeg の出力先に使う。`writeFile` / `readFile` / `fileExists` / `removeFile` も同じフォルダを見る。Extension ごとに分かれているので、ほかの Extension が作ったファイルは見えない。',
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
        summary: 'フレームキャッシュにファイルがあるか確認する。中身が空（0 バイト）のファイルは `false`（ffmpeg が 1 枚も書き出せなかったときに、空のファイルだけ残るため）。',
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
      {
        signature: 'app.thumb.removeFile(mediaId, filename)',
        permission: 'thumb:write',
        summary: 'フレームキャッシュのファイルを 1 つ消す（`deleteFrames` はサムネイルまで消すので、作ったファイルを 1 つだけ捨てるときはこちら）。`filename` にパス区切り文字は使えない。',
        returns: 'boolean（消したら true・無ければ false）',
        example: `app.thumb.removeFile(mediaId, 'converted.mp4')`,
        status: 'stable', since: 'T298',
      },
      {
        signature: 'app.thumb.getPath(mediaId, size?)',
        permission: 'media:read',
        summary: 'サムネイルのファイルのパスを返す。`size` は `"s"`（既定）か `"l"`。まだ作られていなければ `exists: false`。Extension が自分でサムネイルを配信するときに使う。',
        returns: '{ path, exists }',
        example: `const t = app.thumb.getPath(mediaId, 'l')
if (t.exists) serve(t.path)`,
        status: 'stable', since: 'T184',
      },
      {
        signature: 'app.thumb.getInfo(mediaId)',
        permission: 'media:read',
        summary: 'サムネイルの記録と、実際の画像の大きさを返す。`type` は `auto` / `custom_scene` / `custom_image`。`builtSize` / `builtQuality` は作ったときの設定で、記録が無ければ `null`。`s` / `l` はファイルが無ければ `{ exists: false }`。記録した解像度とサムネイルの絵の比が合っているかを見分けるのに使う。パスは返さない（要るなら `getPath`）。',
        returns: '{ status, type, note, builtSize, builtQuality, timeMs, s: { exists, bytes, width, height }, l: { … } } | null（メディアが無ければ null）',
        example: `const t = app.thumb.getInfo(mediaId)
if (t && t.s.exists) console.log(t.s.width, t.s.height)`,
        status: 'stable', since: 'T378',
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
        summary: 'ffmpeg または ffprobe を実行する。出力先はライブラリかサムネイルキャッシュ領域に限られる。`options` は `binary`（`ffmpeg` / `ffprobe`）・`timeout_ms`（既定 60 秒。超えるとプロセスを止めてエラーにする。`progressEvent` を渡したときだけは待つのをやめるだけで止めない）・`useGpu`（設定済みの GPU デコードを使い、失敗したら CPU に戻る）・`progressEvent` / `durationMs` / `progressMeta`（進捗を Tauri イベントで受け取る）。呼んだ Extension 自身の名前付きパイプ `\\\\.\\pipe\\wc-<Extension の ID>~<名前>` は入出力に使える（名前は `[A-Za-z0-9_-]` で 1〜64 文字。ほかの Extension のパイプは断る）。',
        returns: '{ stdout, stderr, exit_code }',
        example: `const r = app.ffmpeg.exec(
  ['-v', 'quiet', '-print_format', 'json', '-show_format', '-show_streams', path],
  { binary: 'ffprobe' },
)
const info = JSON.parse(r.stdout)`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.ffmpeg.start(args, options?)',
        permission: 'ffmpeg:exec',
        summary: 'ffmpeg を裏で起動して、すぐ `{ jobId }` を返す（数分〜数十分かかる変換向け。`exec` は終わるまで戻らず、その間 Extension の JS が止まる）。出力先の制限は `exec` と同じ。`options` は `durationMs`（入力の長さ。渡すと進み具合を割合で返す）・`limitThreads`（既定 `true`。アプリの生成の負荷の設定のスレッド数を付ける）・`meta`（知らせにそのまま付く）。進み具合は `ffmpeg-job-progress`、終わりは `ffmpeg-job-done` の Hook で、起動した Extension にだけ届く。Extension を無効にした・消した・アプリを終えたときは止まる。`exec` と同じく、自分の名前付きパイプ（`\\\\.\\pipe\\wc-<Extension の ID>~<名前>`）を入出力に使える（Native の部分とコマを受け渡すとき。標準出力は進み具合に使う）。',
        returns: '{ jobId }',
        example: `const { jobId } = app.ffmpeg.start(
  ['-i', src, '-c', 'copy', out],
  { durationMs, meta: { mediaId } },
)
app.hooks.register('ffmpeg-job-progress', p => { /* p.jobId, p.progressPct */ })
app.hooks.register('ffmpeg-job-done', p => { if (p.ok) { /* p.meta.mediaId */ } })`,
        status: 'stable', since: 'T298',
      },
      {
        signature: 'app.ffmpeg.cancel(jobId)',
        permission: 'ffmpeg:exec',
        summary: '`app.ffmpeg.start` で起動したジョブを止める。止めると `ffmpeg-job-done` が `canceled: true` で届く。ほかの Extension のジョブ・終わったジョブは `false`。',
        returns: 'boolean（止めたら true）',
        example: `app.ffmpeg.cancel(jobId)`,
        status: 'stable', since: 'T298',
      },
      {
        signature: 'app.ffmpeg.running()',
        permission: 'ffmpeg:exec',
        summary: '動いているジョブの ID の一覧を返す（この Extension が起動した分）。',
        returns: 'jobId の配列',
        example: `const jobs = app.ffmpeg.running()`,
        status: 'stable', since: 'T298',
      },
      {
        signature: 'app.ffmpeg.h264Encoders(options?)',
        permission: 'ffmpeg:exec',
        summary: 'この PC で使える H.264 のエンコーダーを返す。`available` は使える順（GPU が先）の名前: `h264_nvenc`（NVIDIA）/ `h264_amf`（AMD）/ `h264_mf_hw`（Media Foundation を GPU で。引数は `-c:v h264_mf -hw_encoding 1`）/ `h264_mf`（Media Foundation。CPU）。コアが実際に少しエンコードして確かめ、結果を覚えておく（2 回目からはすぐ返る）。`options.force: true` で試し直す。同梱の ffmpeg に x264 は入っていない。',
        returns: '{ available, checkedAt }',
        example: `const { available } = app.ffmpeg.h264Encoders()
const encoder = available[0] // 使えるものが無ければ undefined`,
        status: 'stable', since: 'T241',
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
      {
        signature: 'app.image.resized(mediaId, maxEdge?, { inline? })',
        permission: 'media:read',
        summary: '画像をブラウザで出せる形にしてパスを返す。そのまま出せる形式（jpg・png・gif・webp・bmp・avif）で長辺が `maxEdge` 以内なら元のファイルのパス、そうでなければ長辺を `maxEdge` に縮めた WebP を作ってそのパスを返す。`maxEdge` は 256〜16384（範囲外は収める。省略すると形式の変換だけ）。形式は拡張子ではなく中身で判定する。書庫の中の画像（バーチャル子）も扱える。`{ inline: true }` を渡すと、縮めずに済む書庫の中身はファイルに書かずに中身（`data`。base64）で返し、`path` は空になる（Native から呼ぶときは params に `inline: true`）。作ったものはキャッシュに置かれ、2 回目からは作り済みのものを返す（合計 1GB まで。超えたら古いものから消える）。',
        returns: '{ path, data?, mime, width, height, resized }（resized は縮小・変換したか）',
        example: `const img = app.image.resized(mediaId, 1920)
serve(img.path, img.mime)`,
        status: 'stable', since: 'T184',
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
        summary: '書庫のエントリ一覧を返す。処理は対応フォーマットの Native Extension に委譲される。ページ順（エントリのパスの自然順。エクスプローラーと同じで `9.jpg` < `10.jpg` < `100.jpg`）で返すので、ページとして使うときは並べ替えない（`sort()` はバイト順に戻る）。',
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
      {
        signature: 'app.archive.extractEntry(archiveMediaId, entryPath, { maxEdge?, inline? })',
        permission: 'archive:read',
        summary: '書庫の中のエントリを、キャッシュのファイルに書いてパスを返す。展開していない書庫も読める（`entryPath` は `listEntries` の `entryPath`）。`readEntry` と違い中身を JSON に載せないので、大きなページでも重くならない。`maxEdge` を渡すと、画像は `app.image.resized` と同じ決まりで縮小版にする。`inline: true` を渡すと、縮めずに済む中身はファイルに書かずに中身（`data`。base64）で返し、`path` は空になる。画像でないエントリは `width` / `height` が null で、`mime` は拡張子から決まる。',
        returns: '{ path, data?, mime, width, height, resized }',
        example: `const pages = app.archive.listEntries(archiveId).filter(e => e.hasImage)
const page = app.archive.extractEntry(archiveId, pages[0].entryPath, { maxEdge: 1920 })`,
        status: 'stable', since: 'T184',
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
        signature: 'app.webBookmark.registerSite({ pattern, name, svgIcon, titlePatterns? })',
        permission: null,
        summary: 'サイトのバッジ（サムネ右上のロゴ）を登録する。pattern は URL に含まれる文字列（部分一致）。`titlePatterns` は、ページの名前からサイトの飾り（「… | サイト名」など）を外す正規表現（Rust の regex の書き方）の配列。URL に `pattern` を含むブックマークの名前をページから取るとき（登録の画面・`refetchMeta`）、最初に当たったものの 1 つ目の括弧の中が名前になる。',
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
        summary: 'OGP を取り直してタイトル・サムネイルを更新する。`opts` は `{ thumbSize?, thumbWidth?, thumbHeight?, thumbnailUrl?, title? }`。`thumbSize`（縦横に同じ値）か `thumbWidth` / `thumbHeight` でサムネイルの大きさの上限を決める（縦横比は保つ。省くと設定の通常サムネイルサイズ）。`thumbnailUrl` は、ページに OGP 画像が無いときに使う絵の URL（渡さなければ `web-bookmark:thumbnail-fallback` Hook に尋ねる）。`title` はブックマークの名前で、ページの名前より優先される（渡さなければ `web-bookmark:title` Hook に尋ね、答えが無ければページの名前）。',
        returns: 'object',
        example: `app.webBookmark.refetchMeta(mediaId, { thumbWidth: 640, thumbHeight: 360 })
// アダプターが知っている名前とサムネイルを渡す
app.webBookmark.refetchMeta(mediaId, { title: data.title, thumbnailUrl: data.thumbnail_url })`,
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
        summary: 'フォルダの直下のフォルダだけを、名前の順で返す（`storagePath` を省くとソースの直下）。配下の量によらず、子フォルダの数だけ索引を引く。数え方は `folderList` と同じ。`hasChildren` は中にさらにフォルダがあるか（ツリーで開けるかの印を、開く前に出せる）。',
        returns: '{ libraryId, name, relPath, storagePath, hasChildren }[]',
        example: `const children = app.source.childFolders({ libraryId, storagePath: folder.storagePath })`,
        status: 'stable', since: null,
      },
      {
        signature: 'app.source.searchFolders({ query, libraryIds?, limit? })',
        permission: null,
        summary: 'フォルダを名前で探す。`query` を空白で分けた語を**すべて名前に含む**フォルダを返す（英字の大文字と小文字は区別しない。語が無ければ空）。`libraryIds` を省くとすべてのソースから。`limit` は既定 50・最大 500 で、切ったら `truncated: true`。並びは「名前が最初の語で始まるもの → 浅いもの → 名前の自然順」。サブフォルダしか持たない中間のフォルダも出す。ソースそのもの（ルート）は出さない。`folderList` を元にするので、かかる時間はソースのファイルの数に比例する。',
        returns: '{ items: [{ libraryId, sourceName, name, relPath, storagePath, depth }], truncated }',
        example: `const { items } = app.source.searchFolders({ query: '2024 旅行', limit: 20 })`,
        status: 'stable', since: 'T349',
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
    id: 'viewer',
    name: 'app.viewer',
    summary: '本体のビューアーの設定の読み取り',
    methods: [
      {
        signature: 'app.viewer.getSettings()',
        permission: null,
        summary: '本体のビューアーの設定のうち、書庫の見開きの既定と読む向きを返す。Extension が自分の画面で書庫を読ませるときの既定に使う。',
        returns: '{ spread, readingDirection: "rtl" | "ltr" }',
        example: `const { spread, readingDirection } = app.viewer.getSettings()`,
        status: 'stable', since: 'T184',
      },
    ],
  },
  {
    id: 'timer',
    name: 'app.timer',
    summary: '少し待ってから自分に Hook を送る（`setTimeout` の代わり）',
    methods: [
      {
        signature: 'app.timer.after(ms, meta?)',
        permission: null,
        summary: '`ms` ミリ秒後に、呼んだ Extension にだけ Hook `timer`（`{ id, meta }`）を送る。JS の Extension には `setTimeout` が無いので、ダウンロードの待ち・進み具合の見直しなど「少し待ってからもう一度見る」に使う。`ms` は 100〜3,600,000 の整数（範囲の外・小数は例外）。`meta` は知らせにそのまま付く（JSON）。1 つの Extension が同時に待たせておける時計は 64 個まで（超えると `timer_limit` で始まる例外）。manifest の `hooks` に `timer` を書く。Extension を無効にした・消した・JS を読み込み直した・アプリを終えたときは、待っている時計は捨てられ、届かない。',
        returns: '{ id }',
        example: `app.hooks.register('timer', function (p) {
  if (p.meta && p.meta.kind === 'poll') checkDownload()
})
app.timer.after(2000, { kind: 'poll' })`,
        status: 'stable', since: 'T358',
      },
      {
        signature: 'app.timer.cancel(id)',
        permission: null,
        summary: '待っている時計を止める。ほかの Extension の時計・もう届いた時計は `false`。',
        returns: 'boolean（止めたら true）',
        example: `const { id } = app.timer.after(5000)
app.timer.cancel(id)`,
        status: 'stable', since: 'T358',
      },
    ],
  },
  {
    id: 'runtime',
    name: 'app.runtime',
    summary: '自分が動いているランタイムの情報',
    methods: [
      {
        signature: 'app.runtime.isWorker()',
        permission: null,
        summary: '作業用スレッド（manifest の `workerHooks` に書いた Hook を処理する、同じスクリプトのもう 1 つのランタイム）で動いていれば `true`。スクリプトは作業用スレッドでも最初から動くので、一度だけしたい処理（メニューやパネルの登録など）をこれで飛ばす。',
        returns: 'boolean',
        example: `if (!app.runtime.isWorker()) {
  app.ui.addContextMenuItem({ label: app.i18n.t('menu.generate'), actionHook: 'my-ext:generate' })
}`,
        status: 'stable', since: 'T266',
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
  { name: 'media-updated', category: 'メディア', payload: '{ mediaId, changed: string[], ... }（一括の評価では mediaId の代わりに mediaIds: string[]）', returns: null, summary: '評価・メモ・閲覧記録が変わったとき。一覧でたくさん選んで評価を付けたときは、コアが最大 1,000 件ずつまとめて進め、その回ごとに 1 回だけ届く。対象が 1 件なら `mediaId`、2 件以上なら `mediaIds`（`mediaId` は入らない）なので、`payload.mediaIds ?? [payload.mediaId]` のように両方を読む。' },
  { name: 'media-deleted', category: 'メディア', payload: '{ mediaIds, permanent }', returns: null, summary: 'メディア削除後。キャッシュの後片付けに使う。' },
  { name: 'media-moved', category: 'メディア', payload: '{ mediaId, oldPath, newPath }', returns: null, summary: 'ファイルの移動・リネーム後。`app.media.replaceFile` で拡張子が変わったときも届く。' },
  { name: 'tag-assign-pre', category: 'タグ', payload: '{ mediaId, tagId, tagName, source, assignedBy }（一括のタグ付けでは mediaId の代わりに mediaIds: string[]）', returns: 'false で付与を拒否', summary: 'タグ付与の直前。無視リストなどで止められる。一覧でたくさん選んでタグを付けたときは、コアが最大 1,000 件ずつまとめて進め、その回ごとに 1 回だけ届く。対象が 1 件なら `mediaId`、2 件以上なら `mediaIds`（`mediaId` は入らない）。`false` を返すと、その回のメディアすべてにそのタグを付けない。' },
  { name: 'tag-list-filter', category: 'タグ', payload: '{ candidates }', returns: '{ candidates } で候補を差し替え', summary: 'タグ候補一覧を加工する。' },
  { name: 'selection-changed', category: 'UI', payload: '{ mediaIds }', returns: null, summary: '一覧での選択が変わったとき。' },
  { name: 'media-focused', category: 'UI', payload: "{ mediaId, source?: 'panel' | 'viewer' }", returns: null, summary: '右パネル・ビューアーで 1 件に注目が移ったとき。プレビューオーバーレイの描画起点。' },
  { name: 'metadata-panel', category: 'UI', payload: '{ mediaId, mediaType }', returns: '{ html } か { fields: [{ key, value, isHtml? }] } を返すと自分の欄に出る。出すものが無ければ null', summary: '右パネル・ビューアーの詳細パネルがメディアの情報を取るたびに発火（Skin の `api.media.getMetadata` でも）。保存済みのデータから作り直せる表示は、`app.metadata.set` で 1 枚ごとに保存せず、ここで組み立てて返す。購読している Extension すべてに同時に送り、待つのは全体で 3 秒まで。開くたびに呼ばれるので、ファイルの読み取りや通信はしない。' },
  { name: 'panel-action', category: 'UI', payload: '{ panelId, action, nodeId, filterValue, label, inputs, dataset }', returns: null, summary: 'サイドパネル HTML の `[data-action]` 操作と、`data-context-menu` のメニューで選んだ項目。`dataset` は押した要素の `data-*` すべて（camelCase）。' },
  { name: 'preview-action', category: 'UI', payload: '{ extensionId, action, nodeId, filterValue, label }', returns: null, summary: '右パネル HTML（setPreview / ext_panels）の `[data-action]` 操作。' },
  { name: 'modal-action', category: 'UI', payload: '{ extensionId, action, nodeId, inputs }', returns: null, summary: 'モーダル HTML の `[data-action]` 操作。' },
  { name: 'modal-closed', category: 'UI', payload: "{ extensionId, page, reason: 'backdrop' | 'close-button' | 'escape' }", returns: null, summary: '`app.ui.showModal({ page })` で開いたページのモーダルを、利用者が閉じたとき（開いた Extension にだけ届く）。`reason` は `backdrop`（背景のクリック）/ `close-button`（✕）/ `escape`（Esc）。`app.ui.closeModal()` / `wcPage.close()` で閉じたときと、HTML のモーダルでは届かない。選ぶ用途のモーダルで、結果を待っている側の後始末に使う。' },
  { name: 'viewer-open', category: 'ビューアー', payload: '{ mediaId, itemIds, currentIndex }', returns: 'false で内蔵ビューアーを開かない', summary: 'ビューアーを開く直前。独自ビューアーへの差し替えに使う。' },
  { name: 'viewer-opened', category: 'ビューアー', payload: '{ mediaId }', returns: null, summary: 'ビューアーでメディアを開いたとき。' },
  { name: 'library-added', category: 'ライブラリ', payload: '{ libraryId, path }', returns: null, summary: 'ソースを登録したとき。' },
  { name: 'library-removed', category: 'ライブラリ', payload: '{ libraryId }', returns: null, summary: 'ソースを削除したとき。' },
  { name: 'library-scan-completed', category: 'ライブラリ', payload: '{ libraryId, added, removed, folder? }', returns: null, summary: 'スキャン完了後。フォルダ単位のスキャン（`app.source.scan` の `folder`）なら `folder` が入る。' },
  { name: 'library-changed', category: 'ライブラリ', payload: '{ reason? }', returns: null, summary: '追加・削除・スキャン完了・ファイル監視での変化をまとめた変化通知。ソースの並べ替え（設定 → ソース のドラッグ）では `reason: "sources-reordered"` で届く（中身は変わらないので、`app.source.list()` だけを読み直せばよい）。' },
  { name: 'thumb-generated', category: 'サムネイル', payload: '{ mediaId, mediaType, durationMs }', returns: null, summary: 'サムネイルが 1 件生成されたとき。後続生成の起点。' },
  { name: 'sprite-video:generate', category: 'サムネイル', payload: '{ mediaId, fromQueue }', returns: '{ paused?, ok?, error?, code? }', summary: 'スプライトキューが生成を依頼するとき。失敗したら `{ ok: false, error, code }` を返す（`code` はキューモニターのエラータブに表示言語で出る理由のコード。省くとコアが `error` の文面から決める）。' },
  { name: 'contact-sheet:generate', category: 'サムネイル', payload: '{ mediaId, fromQueue }', returns: '{ paused?, ok?, error?, code? }', summary: 'コンタクトシートキューが生成を依頼するとき。失敗時の返し方は `sprite-video:generate` と同じ。' },
  { name: 'contact-sheet:generated', category: 'サムネイル', payload: '{ mediaId }', returns: null, summary: 'コンタクトシートキューが 1 件を作り終えたとき（キューは待たずに次へ進む）。生成を作業用スレッド（manifest の `workerHooks`）で動かす Extension が、本体のスレッドで結果を画面に出し直すのに使う。' },
  { name: 'web-bookmark:registered', category: 'Web ブックマーク', payload: '{ mediaId, sourceUrl }', returns: null, summary: 'Web ブックマーク登録直後。サイト固有情報の取得起点。' },
  { name: 'web-bookmark:thumbnail-fallback', category: 'Web ブックマーク', payload: '{ sourceUrl }', returns: '{ candidates: string[] } | null', summary: 'OGP 画像が取れないとき、サムネイル候補 URL を返す。' },
  { name: 'web-bookmark:title', category: 'Web ブックマーク', payload: '{ sourceUrl, pageTitle }', returns: '{ title: string } | null', summary: 'ブックマークの名前をアダプターが決める（収集型）。登録の画面と、`app.webBookmark.refetchMeta`（`opts.title` を渡さなかったとき）から呼ばれる。`pageTitle` は、ページの名前に `registerSite` の `titlePatterns` を当てたもの。自分のサイトの URL なら正しい名前を返し、対象外の URL には `null` を返す。最初に返った名前が使われ、どのアダプターも返さなければページの名前のままになる。`refetchMeta` を自分で呼ぶアダプターは、この Hook ではなく `opts.title` で名前を渡す（呼んでいる間、そのアダプターは Hook に答えられず、待たされるため）。' },
  { name: 'settings-changed', category: 'Extension', payload: '{ extensionId }', returns: null, summary: '自分の設定が保存されたとき（自分にだけ届く）。' },
  { name: 'ffmpeg-job-progress', category: 'Extension', payload: '{ jobId, outTimeMs, progressPct, speed, meta }', returns: null, summary: '`app.ffmpeg.start` で裏で動かしている ffmpeg の進み具合（起動した Extension にだけ届く。1 秒に 1 回まで）。`progressPct` は `durationMs` を渡したときだけ 0〜1、無ければ null。' },
  { name: 'ffmpeg-job-done', category: 'Extension', payload: '{ jobId, ok, canceled, exitCode, error, meta }', returns: null, summary: '`app.ffmpeg.start` の ffmpeg が終わった・止められた・失敗したとき（起動した Extension にだけ届く）。`error` は標準エラーの末尾（止めたときは `"canceled"`）。進み具合より後に届く。' },
  { name: 'timer', category: 'Extension', payload: '{ id, meta }', returns: null, summary: '`app.timer.after(ms, meta?)` で頼んだ時刻が来たとき（頼んだ Extension にだけ届く）。`meta` は頼んだときの値のまま。Extension を無効にした・消した・JS を読み込み直した・アプリを終えたときに待っていた時計は捨てられ、届かない。' },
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
