---
description: WhiteCanvas の Extension から呼び出せる app.* API の一覧
pageClass: catalog-page
aside: false
---

# JS API 一覧

Extension の JavaScript から呼び出せる `app.*` API の一覧です。行を開くと、戻り値・必要な権限・使い方の例と、その API を使っている同梱 Extension を確認できます。

API はすべて同期呼び出しです（`await` は不要）。権限が必要な API は、manifest の `permissions` に宣言してから使います（[権限一覧](/reference/permissions)）。Native Runtime 側のやり取りは [Native Runtime プロトコル](/reference/native-protocol) を参照してください。

::: info プレビュー
開発中の API のため、変更される可能性があります。
:::

<ExtensionApiCatalog mode="api" />

<!-- llm-catalog:start（scripts/gen-llm-catalog.mjs が書く。手で直さない） -->
<llm-only>

## API の一覧（AI 向け）

### app.media

メディアの検索・取得と、評価・メモなどの属性の書き込み

#### `app.media.search(filter)`

- 権限: `media:read`
- 戻り値: MediaItem[]

条件を指定してメディアを検索する。ソート・タグ・評価・フォルダ・全文検索で絞り込める。`sort` は `imported` / `view_count` / `last_viewed` / `name` / `rating` / `random`（`name` はエクスプローラーと同じ自然順で `第10巻` < `第100巻`。大文字小文字は区別しない）。`MediaItem` の項目は `media_id` / `filename` / `media_type` / `thumb_status` / `width` / `height` / `view_count` / `last_viewed_at` / `library_id` / `file_size`（バイト） / `hash`（内容のハッシュ。未計算なら null） / `mtime` / `rating` / `source_url`（Web ブックマークの URL。ファイルは null） / `thumb_note`（表紙を作れなかった理由のうちエラーでないもの。`encrypted` = パスワード付き / `no_image` = 画像なし）。

```js
const items = app.media.search({
  mediaType: 'image',
  ratingMin: 4,
  sort: 'last_viewed',
  limit: 50,
})
items.forEach(m => console.log(m.filename, m.view_count))
```

#### `app.media.list(filter)`

- 権限: `media:read`
- 戻り値: MediaItem[]

メディア一覧を取得する。`search` と同じ filter を受け取る。

```js
const page = app.media.list({ limit: 100, offset: 0 })
```

#### `app.media.get(mediaId)`

- 権限: `media:read`
- 戻り値: MediaItem | null

メディアを 1 件取得する。見つからなければ null。

```js
const m = app.media.get(payload.mediaId)
if (m && m.media_type === 'video') {
  // 動画だけ処理する
}
```

#### `app.media.getFilePath(mediaId)`

- 権限: `media:read`
- 戻り値: { path: string }

メディアファイルの絶対パスを返す。ffmpeg や Native 処理に渡す用途。

```js
const { path } = app.media.getFilePath(mediaId)
app.ffmpeg.exec(['-i', path, '-f', 'null', '-'])
```

#### `app.media.setRating(mediaId, rating)`

- 権限: `media:write`

星評価（1〜5）を設定する。null で未評価に戻す。`media-updated` Hook が発火し、UI にもすぐ反映される。

```js
app.media.setRating(mediaId, 5)
app.media.setRating(mediaId, null) // 未評価に戻す
```

#### `app.media.setMemo(mediaId, memo)`

- 権限: `media:write`

メモを設定する。全文検索（`memo:` 含む）にも反映される。null / 空文字でクリア。

```js
app.media.setMemo(mediaId, 'あとで見直す')
```

#### `app.media.saveVideoDetail(mediaId, meta)`

- 権限: `media:write`

動画の詳細メタデータ（再生時間・解像度・コーデック等）を保存する。

```js
app.media.saveVideoDetail(mediaId, {
  durationMs: 125000,
  width: 1920, height: 1080,
  codec: 'h264', frameRate: 29.97,
})
```

#### `app.media.setDuration(mediaId, seconds)`

- 権限: `media:write`

再生時間だけを更新する。ffprobe を通らない Web ブックマーク向け。

```js
app.media.setDuration(mediaId, 342)
```

#### `app.media.groupBy(field, opts?)`

- 権限: `media:read`
- 戻り値: { key, mediaIds }[]（key はサイズなら数値、ハッシュなら文字列）

同じ値を持つメディアの組を返す。`field` は `"file_size"` か `"hash"`。集計はコアのデータベースで行うので、数十万件でも JS で 1 件ずつ比べずに済む。対象は実ファイルのあるメディアだけ（ゴミ箱・書庫内のバーチャル子・Web ブックマーク・見つからないファイルは除く）。`opts` は `{ minCount?（既定 2）, minSize?（既定 1。0 バイトのファイルを除く）, libraryIds?, mediaIds? }`。

```js
// サイズが同じファイルで前絞りしてから、ハッシュで確かめる
const ids = app.media.groupBy('file_size').flatMap(g => g.mediaIds)
for (let i = 0; i < ids.length; i += 200) app.media.computeHash(ids.slice(i, i + 200))
const dups = app.media.groupBy('hash', { mediaIds: ids })
```

#### `app.media.computeHash(mediaIds)`

- 権限: `media:read`
- 戻り値: { mediaId, hash, error? }[]

ファイルの内容のハッシュ（xxHash3）を計算して保存する。計算済みならファイルを読まずに返す。1 回 200 件まで（大きな動画は 1 件で数秒かかるので、小分けにして進捗を出す）。書庫内のバーチャル子・見つからないファイルは `hash: null` と `error` が返る。ファイルの内容が変わると保存したハッシュは消えるので、古い値が返ることはない。

```js
const results = app.media.computeHash(batch)
results.filter(r => r.error).forEach(r => console.warn(r.mediaId, r.error))
```

#### `app.media.delete(mediaIds, opts?)`

- 権限: `media:delete`
- 戻り値: { deleted }

メディアを削除する。既定はアプリ内のゴミ箱へ移動（元に戻せる）、`opts.permanent: true` でゴミ箱を経由せず実ファイルも消す。UI から削除したときと同じく `media-deleted` Hook が発火する。

```js
app.media.delete(ids)                      // ゴミ箱へ
app.media.delete(ids, { permanent: true })  // 完全に削除
```

#### `app.media.query(opts)`

- 権限: `media:read`
- 戻り値: { items: MediaItem[], total }（total は条件に合う総件数）

アプリの検索バーと同じ検索構文で引く。`opts` は `{ query?, sort?, order?, limit?（既定 50・最大 500）, offset?, includeAbsent?（既定 false）, libraryIds?, excludeTags?, mediaIds? }`。`query` は検索バーと同じ構文（`tag:` / `type:` / `dir:` / Extension の `searchFilters` など）。`libraryIds` はそのソースだけに絞り、`excludeTags` はその名前のタグ（子タグは含まない）が付いたものを除き、`mediaIds` はその ID だけに絞る。`sort` / `order` は本体の一覧と同じ。`app.media.search`（独自のフィルター・総件数なし）と違い、本体の一覧と同じ結果になる。`items` の各項目には `MediaItem` に加えて `file_size`・`mtime`・`imported_at` が入る。

```js
const { items, total } = app.media.query({
  query: 'type:image tag:風景',
  limit: 50,
  offset: 0,
})
```

#### `app.media.recordView(mediaId)`

- 権限: `media:write`

閲覧を記録する（閲覧回数を 1 増やし、最終閲覧日時を今にする）。本体のビューアーで開いたときと同じく `media-updated` Hook が届く。Extension が自分の画面でメディアを見せたときに使う。

```js
app.media.recordView(mediaId)
```

#### `app.media.readBytes(mediaId, offset, length, opts?)`

- 権限: `media:read`
- 戻り値: { data, read, size }

メディアのファイルの一部を読む。`length` は 64KB まで。`offset` がファイルの終わり以降なら `read: 0`。`opts.encoding` は `base64`（既定）か `hex`。書庫の中身（バーチャル子）・不在のものは断る。ファイルの見出し（mp4 の箱など）を調べるための口で、ファイルを丸ごと読むのには使わない。

```js
const head = app.media.readBytes(mediaId, 0, 4096, { encoding: 'hex' })
console.log(head.read, head.size)
```

#### `app.media.sidecarImages(mediaId, opts?)`

- 権限: `media:read`
- 戻り値: [{ name, kind, size, mtime }]

メディアと同じフォルダにある「隣の画像」の一覧を返す。動画と同じ名前の画像（`movie.mp4` に対する `movie.jpg`）をサムネイルにする使い方のための口で、取り込んでいない画像（ソースの除外パターンで外したもの）も出る。`opts.suffixes` は名前のあとに付く形（`["-poster", "-thumb"]`）、`opts.folderNames` はフォルダの画像の名前（`["poster", "folder"]`。拡張子は書かない）。どちらも 32 個まで。並びは `kind` が `same`（同じ名前）→ `suffix`（渡した順）→ `folder`（渡した順）。見るのは画像の拡張子（jpg / jpeg / png / webp / gif / bmp / avif / tbn）だけ。フォルダの一覧は読まず、候補の名前があるかを確かめるので、`name` は拡張子が小文字の名前になる。書庫の中身（バーチャル子）と Web ブックマークには使えない。返すのはファイル名だけ（サムネイルにするのは `app.thumb.setFromSidecar`）。

```js
const images = app.media.sidecarImages(mediaId, { suffixes: ['-poster'] })
if (images.length > 0) app.thumb.setFromSidecar(mediaId, images[0].name)
```

#### `app.media.playbackInfo(mediaId)`

- 権限: `media:read`
- 戻り値: { actualFormat, codec, audioCodec, durationMs, width, height }

動画の再生の情報を返す。`actualFormat` は ffprobe の形式名（`mov` / `mpegts` など）。`codec` / `audioCodec` / `durationMs` / `width` / `height` は、取れていなければ null。

```js
const info = app.media.playbackInfo(mediaId)
if (info.actualFormat === 'mpegts') { /* ブラウザでは再生できない */ }
```

#### `app.media.replaceFile(mediaId, path)`

- 権限: `media:replace`
- 戻り値: { relativePath, filename, trashMediaId }

メディアのファイルを、記録を保ったまま差し替える。`path` は、呼んだ Extension のそのメディアの置き場（`app.thumb.getFrameDir`）の中のファイルだけ。置く名前は、元の名前の拡張子だけを `path` の拡張子にしたもの。元のファイルはゴミ箱へ入り、記録は同じ `media_id` のまま新しいファイルが引き継ぐ（タグ・評価・メモ・メタデータ・閲覧履歴・サムネイルなど）。同じフォルダに同じ名前の別のファイルがあれば断る（上書きも改名もしない）。渡したファイルは差し替えたら消える。`media-indexed`・`media-moved`・`library-changed`（`reason: "media-replaced"`）が届く。断る理由は `replace:<exists|offline|missing|virtual|source|copy|trash|place|db>: …` の形のエラーになる。

```js
const { path: dir } = app.thumb.getFrameDir(mediaId)
try {
  app.media.replaceFile(mediaId, dir + '/converted.mp4')
} catch (e) {
  if (e.message.indexOf('replace:exists') >= 0) { /* 同じ名前のファイルがある */ }
}
```

#### `app.media.saveCopyAs(mediaId, path, name)`

- 権限: `media:replace`
- 戻り値: { relativePath, filename, mediaId }（mediaId は新しい記録）

変換したファイルを、元のファイルの隣に別の名前で置く（元のファイルと記録はそのまま）。`path` は `replaceFile` と同じく、呼んだ Extension のそのメディアの置き場の中のファイル。`name` はファイル名だけ（拡張子が無ければ `path` のものを足す）。置いたファイルはすぐ記録に入り（サムネイルのキュー・`media-indexed` も）、元のタグ・評価・メモを写す。同じ名前のファイルがあれば断る（`replace:exists`）。渡したファイルは置いたら消える。断る理由は `replace:<exists|name|offline|missing|virtual|source|copy|place|register|copyTags>: …` の形のエラーになる。

```js
const { path: dir } = app.thumb.getFrameDir(mediaId)
const saved = app.media.saveCopyAs(mediaId, dir + '/converted.mp4', 'movie (converted).mp4')
```

#### `app.media.open(mediaId, opts?)`

- 権限: `media:read`

アプリの決まりどおりに開く（一覧のダブルクリックと同じ）。拡張子にデフォルトアプリを決めていればそのアプリ、無ければ内蔵のビューアー。書庫は中のページ、Web ブックマークは画像ならビューアー・それ以外はブラウザで開く。`opts.items` はビューアーで前後に送る並び（メディア ID の配列。既定はそのメディアだけ）。`opts.startTimeSec` は動画をその位置から開く（デフォルトアプリには引数の `{sec}` などで渡る）。

```js
app.media.open(mediaId, { startTimeSec: 83.5 })
```

#### `app.media.findByPaths(paths)`

- 権限: `media:read`
- 戻り値: { path, mediaId, rating }[]（渡した順。見つからなければ mediaId は null）

フルパスからメディアを引く。ほかのソフトの記録を突き合わせるときに使う。1 回 1,000 件まで。区切りの `/` と `\`・大文字小文字は区別しない。ゴミ箱・書庫の中身（バーチャル子）・Web ブックマークは除き、不在のファイルは含める。1 回の呼び出しで表を 1 回読むので、1 件ずつ `app.media.query` で引くより速い（16 万件で 1 回 0.25〜0.4 秒）。

```js
const rows = app.media.findByPaths(['D:/Videos/a.mp4', 'D:/Videos/b.mp4'])
const found = rows.filter((r) => r.mediaId !== null)
```

#### `app.media.findByNames(names)`

- 権限: `media:read`
- 戻り値: { name, matches: { mediaId, rating }[] }[]（渡した順）

ファイル名（拡張子込み）からメディアを引く。1 回 1,000 件まで・大文字小文字は区別しない。対象は `findByPaths` と同じ。同じ名前のものはすべて返すので、何件当たったら同じものとみなすかは Extension が決める。

```js
const [row] = app.media.findByNames(['a.mp4'])
if (row.matches.length === 1) { /* 1 件だけなら同じものとみなす */ }
```

### app.metadata

Extension 専用の KV メタデータ。右パネルへの小さな HTML の表示にも使う

#### `app.metadata.set(mediaId, key, value, opts?)`

- 権限: `metadata:write`

メディアに KV を書き込む。名前空間 `ext:<id>` は自動で付く。`isHtml: true` で右パネル・ビューアーに HTML セクションとして描画される。保存済みのデータから作り直せる大きな HTML は保存せず、`metadata-panel` Hook で返す。`_` で始まるキーは右パネルと Skin の `api.media.getExtInfo` に出ないので、画面に出さない内部用の値は `_` で始める。

```js
app.metadata.set(mediaId, 'views', '12,345')

// 右パネルに HTML として表示する
app.metadata.set(mediaId, 'panel', '<div class="info">再生数 12,345</div>', { isHtml: true })
```

#### `app.metadata.get(mediaId, key)`

- 権限: 不要
- 戻り値: string | null

自 Extension の名前空間にある値を取得する。未設定なら null。

```js
const flag = app.metadata.get(mediaId, 'flag') // 'positive' | 'negative' | null
```

#### `app.metadata.remove(mediaId, key)`

- 権限: `metadata:write`

KV を削除して「未設定」に戻す。

```js
app.metadata.remove(mediaId, 'flag')
```

#### `app.metadata.removeAll(key)`

- 権限: `metadata:write`

自分の名前空間のそのキーの行を、すべてのメディアから消す。すぐ返り、コアが裏で少しずつ消す（途中でアプリを閉じても次の起動で続ける）ので、頼むのは 1 回でよい。保存をやめたキーの片付けに使う。

```js
// 前の版が 1 枚ごとに保存していたパネルの HTML を、1 回だけ片付ける
app.hooks.register('app-started', () => {
  if (app.storage.get('legacy_panel_removed') === '1') return
  app.metadata.removeAll('panel')
  app.storage.set('legacy_panel_removed', '1')
})
```

#### `app.metadata.renameAll(from, to)`

- 権限: `metadata:write`
- 戻り値: number（付け替えた行の数）

自分の名前空間のキー `from` の行を、すべてのメディアで `to` に付け替える。同じメディアに `to` の行がもうあれば、`to` を残して `from` を消す。済んでいれば当たる行が無いだけなので、`app-started` で毎回呼んでよい。キーの名前を変えるときに、保存済みの値を引き継ぐために使う。

```js
// 右パネルに出ていたキーを、内部用（_ で始まる）の名前に変える
app.hooks.register('app-started', () => {
  app.metadata.renameAll('frame_times', '_frame_times')
})
```

### app.tags

タグの一覧・付与・削除

#### `app.tags.list(opts?)`

- 権限: 不要
- 戻り値: { name, path, mediaCount }[]

タグ一覧を返す。`opts` は `{ query?, limit? }`（`query` は名前の部分一致、`limit` は既定 15）。付いているメディアの多い順 → 名前順。`path` は `親/子` のパスで、`app.tags.add` などにそのまま渡せる（子のタグを名前だけで渡すと、最上位に同じ名前のタグが作られる）。

```js
const tags = app.tags.list({ query: 'cat', limit: 20 })
```

#### `app.tags.listForMedia(mediaId)`

- 権限: 不要
- 戻り値: { tagId, name, parentTagId, path, source }[]

メディアに付与済みのタグを返す。`path` は `親/子` 形式。

```js
const assigned = app.tags.listForMedia(mediaId).map(t => t.path)
```

#### `app.tags.add(mediaId, tagName)`

- 権限: `tags:write`

タグを付与する（無ければ作成）。`親/子` のパス指定も可能で、祖先タグもカスケード付与される。

```js
app.tags.add(mediaId, 'character/miku')
```

#### `app.tags.remove(mediaId, tagName)`

- 権限: `tags:write`

タグを外す。

```js
app.tags.remove(mediaId, 'wip')
```

#### `app.tags.assignBulk({ tags, query, includeAbsent? })`

- 権限: `tags:write`
- 戻り値: { total, done, failed, cancelled, virtualCount, error }（done はすでに付いていたものも含む）

検索の文字に合うものすべてに、まとめてタグを付ける。`tags` は名前か `親/子` のパスの配列（無ければ作り、祖先も付く）。`query` は検索欄と同じ構文（`folder:` / `dirx:` / 括弧と `OR` など）。`includeAbsent` は不在のファイルも含めるか（既定 `false`。件数を `app.media.query` で出すなら同じ値にする）。対象は本体が引き、一覧で選んで付けるのと同じ処理で進む（1,000 件ずつ・ステータスバーに進み具合・利用者が途中で止められる・`tag-assign-pre` は回ごとに 1 回）。付けた出どころは利用者の操作として `user`（`app.tags.add` とは違う）。タグ名がひとつでも正しくなければ何も作らずに例外（`tag_name:<code>`）。対象が 0 件ならタグも作らない。終わるまで戻らない（16 万件で約 23 秒）ので、作業用スレッドに回すことも考える。

```js
const r = app.tags.assignBulk({
  tags: ['作者/山田'],
  query: 'dirx:' + libraryId + ':' + storagePath,
})
if (r.cancelled) { /* 利用者が止めた */ }
```

#### `app.tags.addMany(items)`

- 権限: `tags:write`
- 戻り値: { media, tags, failed: { tag, error }[], missing: mediaId[] }（media は受け取った件数・tags は付けたタグの種類）

たくさんのメディアに、まとめてタグを付ける。`items` は `[{ mediaId, tags: [名前か 親/子 のパス] }]`（1 回に 1,000 件まで・メディア × タグは 10 万まで。超えたら何もせずに例外）。決まりは `app.tags.add` と同じ（無いタグは作る・祖先も付く・出どころは Extension）。全体を 1 つのトランザクションで書き、画面への知らせは最後に 1 回だけ出す。名前の正しくないタグはそのタグだけ付けず、記録の無いメディアは飛ばす。`app.tags.add` を数千回呼ぶと、そのたびに書き込みと知らせが出て遅くなるので、たくさん付けるときはこちらを使う。

```js
const r = app.tags.addMany([
  { mediaId: 101, tags: ['作者/山田', '済'] },
  { mediaId: 102, tags: ['作者/山田'] },
])
if (r.failed.length) { /* 名前の正しくないタグがあった */ }
```

### app.search

検索バー・フィルターピル・サジェストの操作

#### `app.search.setFilter({ label, value })`

- 権限: 不要

アクティブなタブにフィルターピルを追加して絞り込む。

```js
app.search.setFilter({ label: 'photos', value: 'folder:123:/photos' })
```

#### `app.search.clearFilter(prefix)`

- 権限: 不要

指定プレフィックスで始まるフィルターをすべて外す。

```js
app.search.clearFilter('folder')
```

#### `app.search.setQuery(query)`

- 権限: `search:query`

アクティブなメディアタブの検索欄にクエリを入れて検索させる。空文字でクリア。

```js
app.search.setQuery('tag:landscape rating:>=4')
```

#### `app.search.registerSuggestions(prefix, label, items)`

- 権限: 不要

検索バーのオートコンプリートに独自プレフィックスと候補を登録する。同じ prefix で呼ぶと上書き。

```js
app.search.registerSuggestions('eval', 'クイック評価', [
  { value: 'positive', label: '👍 positive' },
  { value: 'negative', label: '👎 negative' },
])
```

#### `app.search.setPrompt(mediaId, positive, negative)`

- 権限: `media:write`

AI 生成のプロンプトを全文検索インデックス（`prompt:` / `negative:`）に登録する。

```js
app.search.setPrompt(mediaId, parsed.prompt, parsed.negativePrompt)
```

### app.extSearchText

Extension 由来のテキストを全文検索に載せる

#### `app.extSearchText.add(mediaId, text)`

- 権限: `search:write`

OCR 結果や動画概要などを全文検索の対象にする。1〜2 文字のクエリでもヒットする。

```js
app.extSearchText.add(mediaId, info.description)
```

#### `app.extSearchText.remove(mediaId)`

- 権限: `search:write`
- 戻り値: { removed }（消した行の数）

そのメディアに自分の Extension が登録したテキストを消す。元になる情報が無くなったメディアから、前に登録したテキストを外すのに使う。Extension を外したときは、その Extension が登録したテキストを本体がまとめて消す。

```js
const { removed } = app.extSearchText.remove(mediaId)
```

### app.ui

右クリックメニュー・サイドパネル・プレビュー・モーダルなどの UI 拡張

#### `app.ui.addContextMenuItem(item)`

- 権限: 不要

メディアの右クリックメニューに項目を追加する。クリックで `actionHook` に指定した Hook が呼ばれる。`item` は `{ label, actionHook, mediaType?, group?, children?, batchActionHook?, batchNotify?, sortOrder? }`。複数選択のとき、`batchActionHook` があれば `{ mediaIds }` で 1 回だけ呼ばれ、無ければ `actionHook` が 1 件ずつ呼ばれる（何千件も選ばれうる項目には `batchActionHook` を付ける）。`sortOrder` は親・`children` の両方で並び順の指定に使える。

```js
app.ui.addContextMenuItem({
  label: app.i18n.t('menu.suggest'),
  actionHook: 'my-ext:suggest',
  mediaType: 'image',
})
app.hooks.register('my-ext:suggest', p => { /* p.mediaId */ })
```

#### `app.ui.registerNavItem({ id, icon, tooltip, page? })`

- 権限: 不要

左端の IconRail にアイコンを追加する。`page` を書くとクリックで manifest の `pages` のページタブを開き、書かなければ `registerSidePanel` で確保したサイドパネルを開閉する。入りきらない項目は一番下の「…」に畳まれ、ユーザーは右クリックで隠せる。`page` を持つ項目（押したらその場で何かが起きる項目）は、ユーザーが検索バーの横に移せる（サイドパネルを開く項目は移せない。判定はコアが行う）。並び・隠す・置き場所はユーザーが決め、Extension からは変えられない。公式の Extension のソースにある `invoke` は、本体の決まった画面を開くための口で、書けるのは `debug_open_window`（開発用の窓）と `web_bookmark_open_dialog`（Web ブックマークを足すダイアログ）だけ。ほかの名前を書くと例外になり、項目は登録されない。自分の処理を動かしたいときは `page` かサイドパネルを使う。

```js
// サイドパネルを開く項目
app.ui.registerNavItem({ id: 'my-panel', icon: '<svg>…</svg>', tooltip: 'My Panel' })
// ページタブを開く項目
app.ui.registerNavItem({ id: 'my-page', icon: '<svg>…</svg>', tooltip: 'My Page', page: 'main' })
```

#### `app.ui.registerSidePanel({ id, page? })`

- 権限: 不要

サイドパネルの描画先を確保する。id は `registerNavItem` と同じ値。`page`（manifest の `pages` のキー）を渡すと、HTML（`setSidePanelHtml`）ではなくそのページでパネルを描く（パネルの中で Extension の JS が動く）。宣言の無いページを指定するとエラー。ページのパネルに `setSidePanelHtml` を呼んでも描かれない。ページはウィンドウに 1 つだけで、タブを切り替えても読み込み直さない。パネルを閉じる・別のパネルに切り替えると捨てられ、開くたびに読み込み直す。

```js
// HTML のパネル（setSidePanelHtml で描く）
app.ui.registerSidePanel({ id: 'my-panel' })
// ページのパネル（manifest の pages の "panel" で描く）
app.ui.registerSidePanel({ id: 'my-panel', page: 'panel' })
```

#### `app.ui.setSidePanelHtml(id, html)`

- 権限: 不要

サイドパネルに HTML を描画する。`[data-action]` のクリックやフォーム入力は `panel-action` Hook で受け取る。要素に `data-context-menu='[{"label":"…","action":"…"}]'` を書くと、右クリックで本体がメニューを出し、選んだ項目の `action` で `panel-action` を発火する（その要素の `data-*` は `dataset` で渡る）。呼んだ時点で画面へ送るので、重い処理の前に「読み込み中」を描いておける。

```js
app.ui.setSidePanelHtml('my-panel', `
  <button data-action="refresh">再読み込み</button>
`)
app.hooks.register('panel-action', p => {
  if (p.action === 'refresh') render()
})
```

#### `app.ui.showModal({ html, title? } | { page, title?, params?, width?, height? })`

- 権限: 不要

モーダルを表示する。`html` と `page` はどちらか一方を渡す（両方・どちらも無しはエラー）。`html` は Extension の HTML を表示し、操作は `modal-action` Hook で受け取る（入力値は `inputs` に入る）。`page` は manifest の `pages` のページを表示し、中で Extension の JS が動く（宣言の無いページはエラー）。ページのモーダルの大きさは `width` / `height`（見出しを含む外枠の px。既定 640×480・下限 320×200・上限はウィンドウに収まる範囲）で決め、開いたまま同じ `page` で呼ぶと開き直さずに `params` と `title` だけを渡し直す。ページのモーダルは Esc でも閉じ、利用者が閉じると `modal-closed` Hook が届く。

```js
// HTML のモーダル
app.ui.showModal({
  title: '確認',
  html: '<input name="q"><button data-action="ok">OK</button>',
})
app.hooks.register('modal-action', p => {
  if (p.action === 'ok') { console.log(p.inputs.q); app.ui.closeModal() }
})

// ページのモーダル（manifest の pages の "picker"）
app.ui.showModal({ page: 'picker', title: '選ぶ', params: { mediaIds }, width: 720, height: 520 })
```

#### `app.ui.closeModal()`

- 権限: 不要

自分が開いたモーダルを閉じる（HTML のモーダルもページのモーダルも）。こちらで閉じたときは `modal-closed` Hook は届かない。

```js
app.ui.closeModal()
```

#### `app.ui.showMediaListDialog({ mediaIds, title? })`

- 権限: 不要

指定メディアのサムネイル一覧をダイアログで表示する（重複候補の提示など）。

```js
app.ui.showMediaListDialog({ mediaIds: dupIds, title: '重複候補' })
```

#### `app.ui.setPreview(content)`

- 権限: 不要

右パネルのプレビューを画像・動画・HTML に置き換える。メディアを切り替えると自動で戻る。

```js
app.ui.setPreview({ type: 'image', url: frameUrl })
```

#### `app.ui.clearPreview()`

- 権限: 不要

プレビューを既定の表示に戻す。

```js
app.ui.clearPreview()
```

#### `app.ui.setPreviewOverlay({ position, html })`

- 権限: 不要

プレビューの四隅にバッジなどの HTML を重ねる。`media-focused` Hook を起点に描くのが定番。

```js
app.hooks.register('media-focused', p => {
  app.ui.setPreviewOverlay({ position: 'top-right', html: '<span>👍</span>' })
})
```

#### `app.ui.clearPreviewOverlay()`

- 権限: 不要

自分が重ねたプレビューオーバーレイを外す。

```js
app.ui.clearPreviewOverlay()
```

#### `app.ui.setContactSheet({ mediaId, frames })`

- 権限: 不要

右パネル・ビューアーの「コンタクトシート」セクションにフレーム一覧を表示する。空配列で非表示。

```js
app.ui.setContactSheet({
  mediaId,
  frames: [{ timestamp: 12.5, x: 0, y: 0, w: 320, h: 180 }],
})
```

#### `app.ui.registerMetaSection({ id, label })`

- 権限: 不要

メタデータパネルに独自セクションを追加する。

```js
app.ui.registerMetaSection({ id: 'stats', label: '統計' })
```

#### `app.ui.updateMetaSection({ id, mediaId, rows })`

- 権限: 不要

登録したセクションの中身を更新する。表示中のメディアと一致するときだけ描画される。

```js
app.ui.updateMetaSection({
  id: 'stats', mediaId,
  rows: [{ label: '再生数', value: '1,234' }],
})
```

#### `app.ui.highlightNode(nodeId)`

- 権限: 不要

Extension HTML 内の `[data-node-id]` 要素を選択状態にする（ツリーの選択表示など）。

```js
app.ui.highlightNode(payload.nodeId)
```

#### `app.ui.setSeekMarkers({ mediaId, markers })`

- 権限: 不要

ビューアーの動画のシークバーに印を出す。`markers` は `[{ timeSec, label? }]`（500 個まで。`label` は 200 文字まで）。そのメディアを出している間だけ出て、押すとその位置へ移り、載せると `label` と時刻が出る。呼ぶたびに、その Extension の印を置き換える（空の配列で消える）。ビューアーで出すメディアが変わると `media-focused`（`source: 'viewer'`）が届くので、それを起点に呼ぶ（`source` を見ないと、右パネルで選んだものの印で置き換えてしまう）。

```js
app.hooks.on('media-focused', (p) => {
  if (p.source !== 'viewer') return
  app.ui.setSeekMarkers({ mediaId: p.mediaId, markers: [{ timeSec: 83.5, label: 'サビ' }] })
})
```

#### `app.ui.clearSeekMarkers()`

- 権限: 不要

呼び出した Extension のシークバーの印をすべて消す。

```js
app.ui.clearSeekMarkers()
```

### app.tabs

URL タブ（localhost のツールを iframe で開く）・Extension のページタブと、メディアのタブの状態を読む・状態を指定して開く

#### `app.tabs.getActive()`

- 権限: `tabs:read`
- 戻り値: { title, query, filters: [{ label, value }], sort: { key, dir }, view: { mode, gridColumns, mosaicColumns, rowHeight, gap, gaps: { grid, justified, masonry } }, skinId, skinState } | null

今のタブの状態を読む。今のタブがメディアのタブ（一覧）でなければ `null`（設定・URL・ページのタブ。起動の直後で状態がまだ届いていないときも `null`）。`query` は検索欄の文字、`filters` はピル、`sort.key` がランダムのときは `random:<種>`、`view.mode` は `grid` / `justified` / `masonry`、`view.gap` は今の表示の間隔、`view.gaps` は表示ごとの間隔、`skinId` はデフォルト表示なら `null`。`skinState` は Skin がタブに預けた画面の状態（Skin の `api.tab.setViewState`）で、中身は Skin が決める（預けていない・デフォルト表示なら `null`）。Extension は中身を解釈せず、`open` にそのまま渡す。Skin が預けていない独自の状態・スクロール位置・選択は入らない。状態は画面が変わるたびに写しを送ってくるので、最大 50ms ほど遅れる（`open` の直後は、Skin の読み込みが終わるまで `skinId` が `null` のことがある）。`app-started` の中で呼んでもよい。

```js
const state = app.tabs.getActive()
if (state) app.storage.set('last', JSON.stringify(state))
```

#### `app.tabs.open(state?, opts?)`

- 権限: `tabs:open`
- 戻り値: { skinMissing: boolean }

状態を指定して新しいメディアのタブを開き、前に出す（いつも新しいタブ。今あるタブの書き換え・ほかのタブの一覧は無い）。`state` は `getActive()` の戻り値と同じ形で、全部省ける（省いた項目は、利用者が 設定 → 表示設定 → 新しいタブ で決めた初期値。`skinId` を省くと初期値のスキン、`null` ならデフォルト表示。初期値のスキンを使うときは、表示・並び・列数・間隔は本体の既定。`filters` の `label` を省くと `value` をそのまま出す）。間隔は `view.gaps` を優先し、無ければ `view.gap` を 3 つの表示に同じ値で使う。`opts` は `{ title? }` で、名前は `opts.title` → `state.title` → 既定の名前の順（空・空白だけは指定なし）。`skinId` の Skin が入っていない・無効・Skin でないときは、Skin なしで開いて `skinMissing: true` を返す（本体は通知を出さないので、伝えるかは Extension が決める）。**エラーにするもの**: 型が違う・`query` が 2,000 文字超・`filters` が 50 個超（`label` / `value` は 500 文字まで）・`title` が 100 文字超・`skinState` が JSON にして 8,192 文字超。**エラーにせず既定の値にするもの**: 知らない並びの `key`（向きも既定になる）・知らない `sort.dir` / `view.mode`・範囲の外の列数など（版が違う本体で保存した状態でも開けるように）。`skinState` は `skinId` と組で、`skinId` が無い・Skin なしで開いたとき（`skinMissing`）は捨てる。

```js
const res = app.tabs.open(
  { query: 'sunset', filters: [{ value: 'type:image' }], sort: { key: 'imported_at', dir: 'desc' } },
  { title: 'Sunset' },
)
if (res.skinMissing) app.notify.post({ title: 'スキンが使えないため、デフォルト表示で開きました' })
```

#### `app.tabs.openUrl(url, title?)`

- 権限: `tabs:open-url`

localhost の URL をアプリ内のタブとして開く。

```js
app.tabs.openUrl('http://127.0.0.1:7860', 'SD WebUI')
```

#### `app.tabs.registerUrlSuggestion({ label, url })`

- 権限: 不要

「+」右クリックの URL 入力ダイアログに候補を出す。`app-started` 内で呼ぶ。

```js
app.tabs.registerUrlSuggestion({ label: 'ComfyUI', url: 'http://127.0.0.1:8188' })
```

#### `app.tabs.openPage(pageId, opts?)`

- 権限: 不要

manifest の `pages` で宣言した自分のページをタブで開く。`opts` は `{ title?, params? }`。同じページのタブがあれば新しく開かずに前に出し、`params` を渡し直す（ページ側は `wcPage.on('params', …)` で受け取る）。宣言の無いページを指定するとエラー。

```js
app.tabs.openPage('main', { params: { libraryId } })
```

#### `app.tabs.postToPage(pageId, event, payload?)`

- 権限: 不要

開いている自分のページへイベントを送る（ページ側は `wcPage.on(event, cb)`）。ページが開いていなければ何もしない。

```js
app.tabs.postToPage('main', 'progress', { done: 120, total: 800 })
```

### app.notify

通知センター

#### `app.notify.post({ id?, type?, title, body?, errorDetail?, progress?, details?, action? })`

- 権限: 不要

通知センターに通知を出す。`type` は `info`（既定） / `success` / `warning` / `error` / `progress`。`id` を付けると、同じ `id` の `post` / `update` で上書きでき、`dismiss` で消せる（`id` は Extension ごとに分かれるので他の Extension と衝突しない）。`progress` は `{ current, total }`、`details` は文字列の配列（最大 1000 件。一覧・コピーできる）、`action` は `{ label, hook, params? }` のボタンで、押すと自分の Extension の Hook `hook` が `params` を payload にして発火する。通知には出どころとして manifest の `icon` と `name` が表示される。

```js
app.notify.post({
  id: 'scan',
  type: 'progress',
  title: '重複を検索中',
  progress: { current: 120, total: 800 },
})
```

#### `app.notify.update(id, patch)`

- 権限: 不要

`id` を付けて出した自分の通知に、`patch` の項目だけを重ねる（`title` / `body` / `type` / `errorDetail` / `progress` / `details` / `action`。`null` でその項目を消す）。`type` が `progress` から他に変わると、トーストが出て未読に戻る。知らない `id` で `title` があれば `post` と同じ扱い。

```js
app.notify.update('scan', {
  type: 'success',
  title: '重複が 12 組見つかりました',
  progress: null,
  action: { label: '結果を開く', hook: 'my-ext:open-result' },
})
app.hooks.register('my-ext:open-result', () => app.tabs.openPage('main'))
```

#### `app.notify.dismiss(id)`

- 権限: 不要

`id` を付けて出した自分の通知を消す。

```js
app.notify.dismiss('scan')
```

### app.hooks

Hook（コアのイベント）の購読

#### `app.hooks.register(name, handler)`

- 権限: 不要

Hook を購読する。発火はコアのみ。一部の Hook は戻り値で処理を止めたり結果を返したりできる（Hook 一覧を参照）。

```js
app.hooks.register('media-indexed', p => {
  if (p.mediaType !== 'image') return
  // メタデータ抽出など
})
```

### app.event

Skin・コア UI へのイベント送信

#### `app.event.emit(name, payload)`

- 権限: 不要

WebView 全体にイベントを送る。名前は `ext:<自分のID>:` か `<自分のID>:` で始める必要がある。Skin 側で listen して受け取る。

```js
app.event.emit('ext:my-ext:progress', { done: 3, total: 10 })
```

### app.settings

manifest の settings で宣言した設定値

#### `app.settings.get(key)`

- 権限: 不要
- 戻り値: any

設定値を 1 件取得する。常に最新値を返す。

```js
const threshold = app.settings.get('threshold') ?? 0.35
```

#### `app.settings.set(key, value)`

- 権限: 不要

設定値を保存する。

```js
app.settings.set('lastModel', 'wd-eva02-large')
```

#### `app.settings.getAll()`

- 権限: 不要
- 戻り値: Record<string, any>

自分の設定値をまとめて取得する。

```js
const s = app.settings.getAll()
```

#### `app.settings.onChange(handler)`

- 権限: 不要

設定が保存されたときに呼ばれる。再描画を即時に反映する定番パターン。

```js
app.settings.onChange(() => renderOverlay())
```

### app.storage

Extension ごとの永続 KV（Skin の api.storage と同じ領域）

#### `app.storage.get(key)`

- 権限: 不要
- 戻り値: string | null

文字列を取得する。未設定なら null。

```js
const history = JSON.parse(app.storage.get('history') || '[]')
```

#### `app.storage.set(key, value)`

- 権限: 不要

文字列を保存する（上書き）。

```js
app.storage.set('history', JSON.stringify(history))
```

#### `app.storage.remove(key)`

- 権限: 不要

キーを削除する。

```js
app.storage.remove('history')
```

### app.keychain

API キーなどの機密値を OS のキーストアに保存

#### `app.keychain.get(key)`

- 権限: `keychain:read`
- 戻り値: string | null

機密値を取得する。名前空間はプロファイル × Extension ごとで、他の Extension からは読めない。

```js
const apiKey = app.keychain.get('apiKey')
```

#### `app.keychain.set(key, value)`

- 権限: `keychain:write`

機密値を保存する。設定スキーマの `type: "secret"` を使えば UI からの入力も自動で keychain に入る。

```js
app.keychain.set('apiKey', value)
```

#### `app.keychain.remove(key)`

- 権限: `keychain:write`

機密値を削除する。

```js
app.keychain.remove('apiKey')
```

### app.net / app.http

HTTP 通信（通常の fetch とストリーミング受信）

#### `app.net.fetch(url, options?)`

- 権限: `net:fetch / net:fetch:<host>`
- 戻り値: { ok, status, headers, body }

任意メソッドの HTTP リクエスト。body にオブジェクトを渡すと JSON にして送る。

```js
const res = app.net.fetch('https://api.example.com/v1/items', {
  method: 'POST',
  headers: { Authorization: 'Bearer ' + key },
  body: { query: 'cat' },
})
if (res.ok) JSON.parse(res.body)
```

#### `app.net.stream(url, options, onChunk)`

- 権限: `net:fetch / net:fetch:<host>`
- 戻り値: { ok, status, headers }

SSE / chunked のレスポンスを逐次受け取る。LLM のストリーミング応答向け。`onChunk` が false を返すと中断。

```js
app.net.stream(url, { method: 'POST', body, sse: true }, chunk => {
  appendText(chunk.data)
  return !cancelled // false で中断
})
```

#### `app.http.get(url)`

- 権限: `http:get`
- 戻り値: { ok, status, body }

シンプルな HTTP GET（タイムアウト 10 秒）。OGP や公開 API の取得向け。

```js
const res = app.http.get('https://www.youtube.com/oembed?url=' + encodeURIComponent(url))
```

### app.ext

Extension 間の API 呼び出し（provides レジストリ）

#### `app.ext.provide(api, handler)`

- 権限: 不要

他の Extension に API を公開する。manifest の `provides` に宣言が必要。`ctx.emit()` でストリーミング応答も返せる。

```js
// manifest: "provides": ["tagger:my.info", "tagger:my.tag"]
app.ext.provide('tagger:my.tag', (params, ctx) => {
  return { tags: [{ name: 'cat', score: 0.92 }] }
})
```

#### `app.ext.call(api, params, opts?)`

- 権限: `ext:call`
- 戻り値: any

他 Extension の公開 API を呼ぶ。提供元が無効なら `ExtensionNotAvailable`。`onChunk` で逐次受信できる。

```js
const res = app.ext.call('ai-provider:claude.chat', { messages }, {
  onChunk: c => appendText(c.text),
})
```

#### `app.ext.list(prefix?)`

- 権限: 不要
- 戻り値: { api, extensionId, runtime }[]

現在提供中の公開 API を前方一致で列挙する（インストール済みプロバイダーの検出など）。

```js
const providers = app.ext.list('ai-provider:')
```

### app.native

ハイブリッド Extension の JS から自分の Native バイナリを呼ぶ

#### `app.native.call(method, params?, opts?)`

- 権限: 不要
- 戻り値: any

自分の `nativeEntry` の JSON-RPC メソッドを呼んで結果を返す。未起動なら起動する。

```js
const result = app.native.call('infer', {
  path, model: app.settings.get('model'),
}, { timeoutMs: 120000 })
```

### app.mcp

内蔵 MCP サーバーのツール層を直接使う

#### `app.mcp.listTools()`

- 権限: 不要
- 戻り値: { name, description, inputSchema }[]

MCP ツールの定義一覧を返す。LLM の function calling に渡す用途。

```js
const tools = app.mcp.listTools()
```

#### `app.mcp.callTool(name, args?)`

- 権限: `mcp:call`
- 戻り値: CallToolResult

MCP ツールを HTTP を経由せずに実行する。公開範囲・書き込み許可は MCP 設定に従う。

```js
const r = app.mcp.callTool('search_media', { query: 'tag:cat', limit: 10 })
```

### app.env

動いている環境（本体の版・OS・入っている Extension・設定）の読み取り

#### `app.env.info()`

- 権限: `env:read`
- 戻り値: { appVersion, debugBuild, os: { name, arch }, locale, extensions: [{ id, version, enabled }], config }

本体の版・OS・表示言語・入っている Extension と版・表示と生成に関わる設定を返す。不具合の報告のように、そのまま人に渡す文字を作るときに使う。`config` は既定を当てたあとの値（`thumbFit` / `hoverPreview` / `thumbSizeNormal` / `thumbQuality` / `genParallel` / `genHwaccel` など）。パス・プロファイル名・ソース・ライブラリの中身は返さない。

```js
const env = app.env.info()
console.log(env.appVersion, env.os.name, env.config.thumbFit)
```

### app.thumb

サムネイル生成キューとフレームキャッシュ

#### `app.thumb.generate(mediaId)`

- 権限: `thumb:write`

1 件をサムネイル生成キューに積む。

```js
app.thumb.generate(mediaId)
```

#### `app.thumb.generatePending()`

- 権限: `thumb:write`
- 戻り値: number

未生成のメディアを一括でキューに積み、件数を返す。

```js
const n = app.thumb.generatePending()
```

#### `app.thumb.getStatus(mediaId)`

- 権限: `media:read`
- 戻り値: string | null

サムネイルの生成状態を返す。

```js
if (app.thumb.getStatus(mediaId) === 'failed') { /* … */ }
```

#### `app.thumb.forceRegenerate(mediaId)`

- 権限: `thumb:write`

サムネイルとフレームキャッシュを消して作り直す。

```js
app.thumb.forceRegenerate(mediaId)
```

#### `app.thumb.generateFromUrl(mediaId, url)`

- 権限: `thumb:write + http:get`

URL の画像をダウンロードしてサムネイルにする。

```js
app.thumb.generateFromUrl(mediaId, 'https://example.com/og.jpg')
```

#### `app.thumb.setFromUrl(mediaId, url, options?)`

- 権限: `thumb:write + net:fetch（または net:fetch:<host>）`

URL の画像を、そのメディアのサムネイルにする。右クリックの「画像から選ぶ」と同じく、手で選んだ画像として記録するので、サムネイルをまとめて作り直しても動画のコマに戻らない。どの種類のメディアにも付けられる。`options` は `{ headers?, timeoutMs? }`（`app.net.fetch` と同じ。Cookie・Referer・User-Agent を渡せる。`timeoutMs` の既定は 30 秒）。GET だけ・32 MB まで。4xx / 5xx・画像として読めない中身・無いメディアは例外。Web ブックマークで次の取り直しに任せてよいなら `generateFromUrl`。

```js
app.thumb.setFromUrl(mediaId, 'https://example.com/cover.jpg', {
  headers: { Referer: 'https://example.com/' },
})
```

#### `app.thumb.registerThumbnailer(cap, handler)`

- 権限: 不要

特定の種類のサムネイル生成を自前の実装に差し替える（Service 登録）。ハンドラが例外なく返ると、コアがそのメディアを作成済みにする。`{ fallback: true }` を返すと、コアの作り方にそのまま進む（当てはまるファイルだけを引き受けるとき）。

```js
app.thumb.registerThumbnailer('thumbnailer:video/*', p => {
  const images = app.media.sidecarImages(p.mediaId)
  if (images.length === 0) return { fallback: true } // コアに任せる
  app.thumb.setFromSidecar(p.mediaId, images[0].name)
})
```

#### `app.thumb.generateCore(mediaId)`

- 権限: `thumb:write`
- 戻り値: any

コア内蔵のサムネイル生成を明示的に呼ぶ（`registerThumbnailer` からの委譲用）。作り終わるまで Extension のスレッドがふさがるので、多くのファイルを任せるときはハンドラから `{ fallback: true }` を返す。

```js
return app.thumb.generateCore(mediaId)
```

#### `app.thumb.setFromSidecar(mediaId, name)`

- 権限: `thumb:write`

隣の画像（`app.media.sidecarImages` が返した `name`）を、そのメディアのサムネイルにする。右クリックの「画像から選ぶ」と同じく、手で選んだ画像として記録するので、「今の大きさと品質で全部作り直す」で動画のコマに戻らない。`name` はファイル名だけ（パスの区切り・`..`・`:` は断る）で、メディアと同じフォルダの画像に限る。無いファイル・画像でない拡張子・読めない画像は例外になる。

```js
app.thumb.setFromSidecar(mediaId, 'movie-poster.jpg')
```

#### `app.thumb.getFrameDir(mediaId)`

- 権限: `thumb:write`
- 戻り値: { path: string }

呼んだ Extension の、メディアごとの置き場（フレームキャッシュ）のディレクトリを返す（無ければ作る）。ffmpeg の出力先に使う。`writeFile` / `readFile` / `fileExists` / `removeFile` も同じフォルダを見る。Extension ごとに分かれているので、ほかの Extension が作ったファイルは見えない。

```js
const { path: dir } = app.thumb.getFrameDir(mediaId)
app.ffmpeg.exec(['-i', src, '-vf', 'fps=1', dir + '/f_%03d.jpg'])
```

#### `app.thumb.writeFile(mediaId, filename, content)`

- 権限: `thumb:write`

フレームキャッシュにテキストファイル（VTT / JSON 等）を書く。

```js
app.thumb.writeFile(mediaId, 'sprite.vtt', vtt)
```

#### `app.thumb.readFile(mediaId, filename)`

- 権限: `thumb:write`
- 戻り値: string | null

フレームキャッシュのテキストファイルを読む。無ければ null。

```js
const json = app.thumb.readFile(mediaId, 'frames.json')
```

#### `app.thumb.fileExists(mediaId, filename)`

- 権限: `thumb:write`
- 戻り値: boolean

フレームキャッシュにファイルがあるか確認する。中身が空（0 バイト）のファイルは `false`（ffmpeg が 1 枚も書き出せなかったときに、空のファイルだけ残るため）。

```js
if (!app.thumb.fileExists(mediaId, 'sprite.jpg')) generate()
```

#### `app.thumb.deleteFrames(mediaId)`

- 権限: `thumb:write`

サムネイル・フレームキャッシュを削除する（`media-deleted` でのクリーンアップ用）。

```js
app.hooks.register('media-deleted', p => p.mediaIds.forEach(app.thumb.deleteFrames))
```

#### `app.thumb.removeFile(mediaId, filename)`

- 権限: `thumb:write`
- 戻り値: boolean（消したら true・無ければ false）

フレームキャッシュのファイルを 1 つ消す（`deleteFrames` はサムネイルまで消すので、作ったファイルを 1 つだけ捨てるときはこちら）。`filename` にパス区切り文字は使えない。

```js
app.thumb.removeFile(mediaId, 'converted.mp4')
```

#### `app.thumb.getPath(mediaId, size?)`

- 権限: `media:read`
- 戻り値: { path, exists }

サムネイルのファイルのパスを返す。`size` は `"s"`（既定）か `"l"`。まだ作られていなければ `exists: false`。Extension が自分でサムネイルを配信するときに使う。

```js
const t = app.thumb.getPath(mediaId, 'l')
if (t.exists) serve(t.path)
```

#### `app.thumb.getInfo(mediaId)`

- 権限: `media:read`
- 戻り値: { status, type, note, builtSize, builtQuality, timeMs, s: { exists, bytes, width, height }, l: { … } } | null（メディアが無ければ null）

サムネイルの記録と、実際の画像の大きさを返す。`type` は `auto` / `custom_scene` / `custom_image`。`builtSize` / `builtQuality` は作ったときの設定で、記録が無ければ `null`。`s` / `l` はファイルが無ければ `{ exists: false }`。記録した解像度とサムネイルの絵の比が合っているかを見分けるのに使う。パスは返さない（要るなら `getPath`）。

```js
const t = app.thumb.getInfo(mediaId)
if (t && t.s.exists) console.log(t.s.width, t.s.height)
```

### app.spriteQueue / app.contactSheetQueue

スプライト・コンタクトシートの生成キュー

#### `app.spriteQueue.add(mediaId)`

- 権限: `thumb:write`

スプライト生成キューに 1 件積む。処理は `sprite-video:generate` Hook 経由で行われる。

```js
app.spriteQueue.add(mediaId)
```

#### `app.spriteQueue.isPaused()`

- 権限: 不要
- 戻り値: boolean

スプライト生成キューが一時停止中か。

```js
if (app.spriteQueue.isPaused()) return { paused: true }
```

#### `app.contactSheetQueue.add(mediaId)`

- 権限: `thumb:write`

コンタクトシート生成キューに 1 件積む。

```js
app.contactSheetQueue.add(mediaId)
```

#### `app.contactSheetQueue.isPaused()`

- 権限: 不要
- 戻り値: boolean

コンタクトシート生成キューが一時停止中か。

```js
app.contactSheetQueue.isPaused()
```

### app.ffmpeg

同梱の ffmpeg / ffprobe を実行

#### `app.ffmpeg.exec(args, options?)`

- 権限: `ffmpeg:exec`
- 戻り値: { stdout, stderr, exit_code }

ffmpeg または ffprobe を実行する。出力先はライブラリかサムネイルキャッシュ領域に限られる。`options` は `binary`（`ffmpeg` / `ffprobe`）・`timeout_ms`（既定 60 秒。超えるとプロセスを止めてエラーにする。`progressEvent` を渡したときだけは待つのをやめるだけで止めない）・`useGpu`（設定済みの GPU デコードを使い、失敗したら CPU に戻る）・`progressEvent` / `durationMs` / `progressMeta`（進捗を Tauri イベントで受け取る）。呼んだ Extension 自身の名前付きパイプ `\\.\pipe\wc-<Extension の ID>~<名前>` は入出力に使える（名前は `[A-Za-z0-9_-]` で 1〜64 文字。ほかの Extension のパイプは断る）。

```js
const r = app.ffmpeg.exec(
  ['-v', 'quiet', '-print_format', 'json', '-show_format', '-show_streams', path],
  { binary: 'ffprobe' },
)
const info = JSON.parse(r.stdout)
```

#### `app.ffmpeg.start(args, options?)`

- 権限: `ffmpeg:exec`
- 戻り値: { jobId }

ffmpeg を裏で起動して、すぐ `{ jobId }` を返す（数分〜数十分かかる変換向け。`exec` は終わるまで戻らず、その間 Extension の JS が止まる）。出力先の制限は `exec` と同じ。`options` は `durationMs`（入力の長さ。渡すと進み具合を割合で返す）・`limitThreads`（既定 `true`。アプリの生成の負荷の設定のスレッド数を付ける）・`meta`（知らせにそのまま付く）。進み具合は `ffmpeg-job-progress`、終わりは `ffmpeg-job-done` の Hook で、起動した Extension にだけ届く。Extension を無効にした・消した・アプリを終えたときは止まる。`exec` と同じく、自分の名前付きパイプ（`\\.\pipe\wc-<Extension の ID>~<名前>`）を入出力に使える（Native の部分とコマを受け渡すとき。標準出力は進み具合に使う）。

```js
const { jobId } = app.ffmpeg.start(
  ['-i', src, '-c', 'copy', out],
  { durationMs, meta: { mediaId } },
)
app.hooks.register('ffmpeg-job-progress', p => { /* p.jobId, p.progressPct */ })
app.hooks.register('ffmpeg-job-done', p => { if (p.ok) { /* p.meta.mediaId */ } })
```

#### `app.ffmpeg.cancel(jobId)`

- 権限: `ffmpeg:exec`
- 戻り値: boolean（止めたら true）

`app.ffmpeg.start` で起動したジョブを止める。止めると `ffmpeg-job-done` が `canceled: true` で届く。ほかの Extension のジョブ・終わったジョブは `false`。

```js
app.ffmpeg.cancel(jobId)
```

#### `app.ffmpeg.running()`

- 権限: `ffmpeg:exec`
- 戻り値: jobId の配列

動いているジョブの ID の一覧を返す（この Extension が起動した分）。

```js
const jobs = app.ffmpeg.running()
```

#### `app.ffmpeg.h264Encoders(options?)`

- 権限: `ffmpeg:exec`
- 戻り値: { available, checkedAt }

この PC で使える H.264 のエンコーダーを返す。`available` は使える順（GPU が先）の名前: `h264_nvenc`（NVIDIA）/ `h264_amf`（AMD）/ `h264_mf_hw`（Media Foundation を GPU で。引数は `-c:v h264_mf -hw_encoding 1`）/ `h264_mf`（Media Foundation。CPU）。コアが実際に少しエンコードして確かめ、結果を覚えておく（2 回目からはすぐ返る）。`options.force: true` で試し直す。同梱の ffmpeg に x264 は入っていない。

```js
const { available } = app.ffmpeg.h264Encoders()
const encoder = available[0] // 使えるものが無ければ undefined
```

#### `app.ffmpeg.extractFrames(mediaId, count, maxWidth)`（非推奨）

- 権限: `ffmpeg:exec`

旧 API。`app.ffmpeg.exec` + `app.thumb.getFrameDir` を使う。

```js
// 非推奨: app.ffmpeg.exec を使う
```

### app.image

画像の EXIF・寸法

#### `app.image.readExif(mediaId)`

- 権限: `media:read`
- 戻り値: { width, height, format, colorSpace, hasAlpha, bitDepth, exif }

画像の寸法・フォーマット・EXIF を読み取る。

```js
const info = app.image.readExif(mediaId)
```

#### `app.image.saveDetail(mediaId, meta)`

- 権限: `media:write`

画像の詳細メタデータを保存する。

```js
app.image.saveDetail(mediaId, app.image.readExif(mediaId))
```

#### `app.image.resized(mediaId, maxEdge?, { inline? })`

- 権限: `media:read`
- 戻り値: { path, data?, mime, width, height, resized }（resized は縮小・変換したか）

画像をブラウザで出せる形にしてパスを返す。そのまま出せる形式（jpg・png・gif・webp・bmp・avif）で長辺が `maxEdge` 以内なら元のファイルのパス、そうでなければ長辺を `maxEdge` に縮めた WebP を作ってそのパスを返す。`maxEdge` は 256〜16384（範囲外は収める。省略すると形式の変換だけ）。形式は拡張子ではなく中身で判定する。書庫の中の画像（バーチャル子）も扱える。`{ inline: true }` を渡すと、縮めずに済む書庫の中身はファイルに書かずに中身（`data`。base64）で返し、`path` は空になる（Native から呼ぶときは params に `inline: true`）。作ったものはキャッシュに置かれ、2 回目からは作り済みのものを返す（合計 1GB まで。超えたら古いものから消える）。

```js
const img = app.image.resized(mediaId, 1920)
serve(img.path, img.mime)
```

### app.aiMeta

AI 生成画像のメタデータ（PNG チャンク読み取り・統一スキーマでの保存と読み戻し）

#### `app.aiMeta.readChunk(mediaId, keyword)`

- 権限: `media:read`
- 戻り値: string | null

PNG の tEXt / iTXt チャンクを文字列で返す。

```js
const params = app.aiMeta.readChunk(mediaId, 'parameters') // A1111
const workflow = app.aiMeta.readChunk(mediaId, 'prompt')   // ComfyUI
```

#### `app.aiMeta.save(mediaId, data, generator?)`

- 権限: `media:write`

プロンプト・モデル・生成パラメータを統一スキーマで保存する。`model:` 検索などに使われる。

```js
app.aiMeta.save(mediaId, {
  positivePrompt, negativePrompt, modelName: 'animagine-xl', steps: 28, cfgScale: 7, seed,
}, 'a1111')
```

#### `app.aiMeta.get(mediaId)`

- 権限: `media:read`
- 戻り値: { generator, positivePrompt, negativePrompt, modelName, modelHash, seed, steps, cfgScale, sampler, loraList, embeddingList, clipSkip, width, height, hiresUpscale, hiresSteps, hiresUpscaler, hiresDenoising } | null

`app.aiMeta.save` で保存した内容を返す。`save` に渡した形（無い値は null）に `generator` を足したもの。保存先は AI メタの Extension で共用なので、`generator` で自分が保存したものかを確かめる。右パネルの HTML を保存せず、`metadata-panel` Hook で組み立てるために使う。

```js
app.hooks.register('metadata-panel', p => {
  const meta = app.aiMeta.get(p.mediaId)
  if (!meta || meta.generator !== 'a1111') return null // 自分が保存したものだけを出す
  return { html: buildPanelHtml(meta) }
})
```

### app.archive

書庫（ZIP / 7Z / RAR）のエントリとバーチャル展開

#### `app.archive.listEntries(mediaId)`

- 権限: `archive:read`
- 戻り値: { entryPath, size, mediaType, hasImage, hasVideo }[]

書庫のエントリ一覧を返す。処理は対応フォーマットの Native Extension に委譲される。ページ順（エントリのパスの自然順。エクスプローラーと同じで `9.jpg` < `10.jpg` < `100.jpg`）で返すので、ページとして使うときは並べ替えない（`sort()` はバイト順に戻る）。

```js
const entries = app.archive.listEntries(mediaId).filter(e => e.hasImage)
```

#### `app.archive.expandVirtual(parentId, entries)`

- 権限: `archive:read`
- 戻り値: { added, restored, stale, absent }

書庫の中身をバーチャルな子メディアとして登録する（展開済みなら差分同期）。

```js
app.archive.expandVirtual(mediaId, app.archive.listEntries(mediaId))
```

#### `app.archive.syncVirtual(parentId)`

- 権限: `archive:read`
- 戻り値: object | null

展開済みの書庫を取り直して差分同期する。親書庫の更新時に呼ぶ。

```js
app.hooks.register('media-indexed', p => {
  if (p.mediaType === 'archive') app.archive.syncVirtual(p.mediaId)
})
```

#### `app.archive.readEntry(mediaId)`

- 権限: `archive:read`
- 戻り値: string

バーチャル子メディアの元バイト列を base64 で返す。

```js
const b64 = app.archive.readEntry(childMediaId)
```

#### `app.archive.extractEntry(archiveMediaId, entryPath, { maxEdge?, inline? })`

- 権限: `archive:read`
- 戻り値: { path, data?, mime, width, height, resized }

書庫の中のエントリを、キャッシュのファイルに書いてパスを返す。展開していない書庫も読める（`entryPath` は `listEntries` の `entryPath`）。`readEntry` と違い中身を JSON に載せないので、大きなページでも重くならない。`maxEdge` を渡すと、画像は `app.image.resized` と同じ決まりで縮小版にする。`inline: true` を渡すと、縮めずに済む中身はファイルに書かずに中身（`data`。base64）で返し、`path` は空になる。画像でないエントリは `width` / `height` が null で、`mime` は拡張子から決まる。

```js
const pages = app.archive.listEntries(archiveId).filter(e => e.hasImage)
const page = app.archive.extractEntry(archiveId, pages[0].entryPath, { maxEdge: 1920 })
```

### app.webBookmark

Web ブックマーク（URL をメディアとして登録）

#### `app.webBookmark.register({ url, title, thumbnailUrl? })`

- 権限: `media:write`
- 戻り値: string

URL を Web ブックマークとして登録し mediaId を返す。登録済みなら既存の ID。

```js
const id = app.webBookmark.register({ url, title: 'My video' })
```

#### `app.webBookmark.registerSite({ pattern, name, svgIcon, titlePatterns? })`

- 権限: 不要

サイトのバッジ（サムネ右上のロゴ）を登録する。pattern は URL に含まれる文字列（部分一致）。`titlePatterns` は、ページの名前からサイトの飾り（「… | サイト名」など）を外す正規表現（Rust の regex の書き方）の配列。URL に `pattern` を含むブックマークの名前をページから取るとき（登録の画面・`refetchMeta`）、最初に当たったものの 1 つ目の括弧の中が名前になる。

```js
app.webBookmark.registerSite({
  pattern: 'youtube.com',
  name: 'YouTube',
  svgIcon: '<svg>…</svg>',
})
```

#### `app.webBookmark.refetchMeta(mediaId, opts?)`

- 権限: `media:write`
- 戻り値: object

OGP を取り直してタイトル・サムネイルを更新する。`opts` は `{ thumbSize?, thumbWidth?, thumbHeight?, thumbnailUrl?, title? }`。`thumbSize`（縦横に同じ値）か `thumbWidth` / `thumbHeight` でサムネイルの大きさの上限を決める（縦横比は保つ。省くと設定の通常サムネイルサイズ）。`thumbnailUrl` は、ページに OGP 画像が無いときに使う絵の URL（渡さなければ `web-bookmark:thumbnail-fallback` Hook に尋ねる）。`title` はブックマークの名前で、ページの名前より優先される（渡さなければ `web-bookmark:title` Hook に尋ね、答えが無ければページの名前）。

```js
app.webBookmark.refetchMeta(mediaId, { thumbWidth: 640, thumbHeight: 360 })
// アダプターが知っている名前とサムネイルを渡す
app.webBookmark.refetchMeta(mediaId, { title: data.title, thumbnailUrl: data.thumbnail_url })
```

### app.source / app.config

ソース（監視フォルダ）とコア設定の読み取り

#### `app.source.list()`

- 権限: 不要
- 戻り値: Source[]

登録済みソースの一覧を返す。`relative_root` は、ストレージ（ドライブ・共有）の直下からソースのフォルダまでの相対パス（ストレージの直下がソースなら空）。フォルダの `storagePath` は `<relative_root>\<ソースの中のパス>`。

```js
const auto = app.source.list().filter(s => s.virtual_expansion === 'auto')
```

#### `app.source.folderList(libraryId?)`

- 権限: 不要
- 戻り値: Folder[]

ソース配下のフォルダ一覧を返す。ソースの全ファイルを読んで作るので、ツリー全体を作るときに使う（移動のたびに呼ばない）。

```js
const folders = app.source.folderList(libraryId)
```

#### `app.source.childFolders({ libraryId, storagePath? })`

- 権限: 不要
- 戻り値: { libraryId, name, relPath, storagePath, hasChildren }[]

フォルダの直下のフォルダだけを、名前の順で返す（`storagePath` を省くとソースの直下）。配下の量によらず、子フォルダの数だけ索引を引く。数え方は `folderList` と同じ。`hasChildren` は中にさらにフォルダがあるか（ツリーで開けるかの印を、開く前に出せる）。

```js
const children = app.source.childFolders({ libraryId, storagePath: folder.storagePath })
```

#### `app.source.searchFolders({ query, libraryIds?, limit? })`

- 権限: 不要
- 戻り値: { items: [{ libraryId, sourceName, name, relPath, storagePath, depth }], truncated }

フォルダを名前で探す。`query` を空白で分けた語を**すべて名前に含む**フォルダを返す（英字の大文字と小文字は区別しない。語が無ければ空）。`libraryIds` を省くとすべてのソースから。`limit` は既定 50・最大 500 で、切ったら `truncated: true`。並びは「名前が最初の語で始まるもの → 浅いもの → 名前の自然順」。サブフォルダしか持たない中間のフォルダも出す。ソースそのもの（ルート）は出さない。`folderList` を元にするので、かかる時間はソースのファイルの数に比例する。

```js
const { items } = app.source.searchFolders({ query: '2024 旅行', limit: 20 })
```

#### `app.source.scan({ libraryId, folder? })`

- 権限: `source:scan`
- 戻り値: { started: true }

ソース、またはソースの中のフォルダ（`folder` は `folderList` の `storagePath`）を確かめ直す。裏で始めてすぐ返し、進み具合と完了は本体が通知に出す。終わると `library-changed` と `library-scan-completed`（payload に `folder`）が届く。フォルダ単位のときは NAS mtime 信頼モードを使わずに全部を確かめる。

```js
app.source.scan({ libraryId, folder: p.dataset.storagePath })
```

#### `app.config.getSpriteAutoGenerate()`

- 権限: 不要
- 戻り値: boolean

「スプライト自動生成」設定を返す。

```js
if (app.config.getSpriteAutoGenerate()) app.spriteQueue.add(id)
```

#### `app.config.getContactSheetAutoGenerate()`

- 権限: 不要
- 戻り値: boolean

「コンタクトシート自動生成」設定を返す。

```js
app.config.getContactSheetAutoGenerate()
```

### app.i18n

Extension の多言語化

#### `app.i18n.registerLocale(locale, messages, { label? })`

- 権限: 不要

翻訳メッセージを登録する。manifest の `locales` を宣言すれば自動で読み込まれる。

```js
app.i18n.registerLocale('ja', { menu: { suggest: 'AI でタグを提案...' } })
```

#### `app.i18n.t(key)`

- 権限: 不要
- 戻り値: string

現在の言語で翻訳文字列を返す。

```js
app.ui.addContextMenuItem({ label: app.i18n.t('menu.suggest'), actionHook: 'x' })
```

#### `app.i18n.locale()`

- 権限: 不要
- 戻り値: 'ja' | 'en'

現在の言語（`ja` / `en`）を返す。切り替えは `locale-changed` Hook で検知する。

```js
const isJa = app.i18n.locale() === 'ja'
```

### app.viewer

本体のビューアーの設定の読み取り

#### `app.viewer.getSettings()`

- 権限: 不要
- 戻り値: { spread, readingDirection: "rtl" | "ltr" }

本体のビューアーの設定のうち、書庫の見開きの既定と読む向きを返す。Extension が自分の画面で書庫を読ませるときの既定に使う。

```js
const { spread, readingDirection } = app.viewer.getSettings()
```

### app.timer

少し待ってから自分に Hook を送る（`setTimeout` の代わり）

#### `app.timer.after(ms, meta?)`

- 権限: 不要
- 戻り値: { id }

`ms` ミリ秒後に、呼んだ Extension にだけ Hook `timer`（`{ id, meta }`）を送る。JS の Extension には `setTimeout` が無いので、ダウンロードの待ち・進み具合の見直しなど「少し待ってからもう一度見る」に使う。`ms` は 100〜3,600,000 の整数（範囲の外・小数は例外）。`meta` は知らせにそのまま付く（JSON）。1 つの Extension が同時に待たせておける時計は 64 個まで（超えると `timer_limit` で始まる例外）。manifest の `hooks` に `timer` を書く。Extension を無効にした・消した・JS を読み込み直した・アプリを終えたときは、待っている時計は捨てられ、届かない。

```js
app.hooks.register('timer', function (p) {
  if (p.meta && p.meta.kind === 'poll') checkDownload()
})
app.timer.after(2000, { kind: 'poll' })
```

#### `app.timer.cancel(id)`

- 権限: 不要
- 戻り値: boolean（止めたら true）

待っている時計を止める。ほかの Extension の時計・もう届いた時計は `false`。

```js
const { id } = app.timer.after(5000)
app.timer.cancel(id)
```

### app.runtime

自分が動いているランタイムの情報

#### `app.runtime.isWorker()`

- 権限: 不要
- 戻り値: boolean

作業用スレッド（manifest の `workerHooks` に書いた Hook を処理する、同じスクリプトのもう 1 つのランタイム）で動いていれば `true`。スクリプトは作業用スレッドでも最初から動くので、一度だけしたい処理（メニューやパネルの登録など）をこれで飛ばす。

```js
if (!app.runtime.isWorker()) {
  app.ui.addContextMenuItem({ label: app.i18n.t('menu.generate'), actionHook: 'my-ext:generate' })
}
```

### app.meta

旧メタデータ抽出 API（非推奨）

#### `app.meta.extractImage(mediaId) / extractVideo(mediaId)`（非推奨）

- 権限: `media:read`

旧 API。`app.image.readExif` + `saveDetail`、`app.ffmpeg.exec` + `saveVideoDetail` を使う。

```js
// 非推奨
```

</llm-only>
<!-- llm-catalog:end -->
