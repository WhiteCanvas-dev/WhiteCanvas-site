# Skin の API と CSS

Skin の中から使える `api` の一覧と、色・部品の見た目を CSS で変える方法をまとめます。Skin の作り方そのものは [Skin の作り方](./skins) を見てください。

[[toc]]

## Skin で使える `api`

Skin に渡される `api` は、コアが決めた**固定の一覧**です。Extension の `permissions` のように宣言で増やすことはできません。「Skin を入れても見た目が変わるだけで、データやシステムには触れない」ことを保証するためです。

| API | 内容 |
|-----|------|
| `api.media.search(params)` | メディア検索（棚のような一覧向け）。**1 回に返すのは 500 件まで**で、続きは `offset` で取る。manifest の `mediaFilter` が自動で合成される（`params` の側で上書きできる）。引数は [検索の引数](#検索の引数) |
| `api.media.searchCount(params)` | `api.media.search` と同じ絞り込み（`filterGroups`・manifest の `mediaFilter` を含む）に当てはまる件数。`search` で全件を読み足す一覧が、先に全体の高さを決めるのに使う |
| `api.media.searchPaged(params)` | 検索構文の文字列（`query`）と `limit` / `offset` によるページング検索（大量件数の仮想スクロール向け）。`sortKey` は `imported_at` / `path` / `filename` / `mtime` / `size` / `view_count` / `last_viewed` / `rating`（未評価は末尾）/ `random:<種>`（種で決まる並びなので、ページに分けても重複・抜けが出ない）、`sortDir` は `asc` / `desc`。フォルダの直下だけなら検索構文に `dir:<ソースの ID>:<パス>`。manifest の `mediaFilter` は合成されない（要るなら `query` に `type:…` を書く） |
| `api.media.count({ query, includeAbsent? })` | 検索構文に当てはまる件数だけを取得。**引数はオブジェクト**で、文字列をそのまま渡すと常に 0 が返る。manifest の `mediaFilter` は合成されない（`api.media.search` と対象をそろえるなら `searchCount`） |
| `api.media.open(mediaId, items?, startTimeSec?)` / `api.media.openViewer(...)` | メディアを開く（`open` は「設定 → 開き方」に従う。デフォルト表示のダブルクリックと同じ）。`items`（`[{ media_id }]`）はビューアーで前後に送れるもの。`startTimeSec`（秒。本体 0.1.9 から）を渡すと、動画をその位置から開く |
| `api.media.startDrag(mediaIds)` | ファイルをほかのアプリへドラッグする（本体 0.1.9 から）。マウスの左ボタンを押している間に呼ぶ（離れていれば何も始まらない）。1 回 1000 件まで。ファイルのパスは Skin に渡らない |
| `api.media.getMetadata(mediaId)` / `api.media.getByIds(ids)` | 詳細情報の取得 |
| `api.media.getExtInfo(mediaId)` | アイテムごとに Extension が持っている情報（YouTube の再生数など）。`[{ extensionId, name, fields: [{ key, label, value, raw }] }]` で、`label` は表示名（表示言語）、`value` は整形した値（例: `4.5億 回`）、`raw` は保存してある値。本体の右パネルと同じ名前・同じ形の値になる。表示用の HTML と `_` で始まるキーは含めない。**呼ぶたびに本体が Extension に問い合わせる**ので、一覧の全部のカードでは呼ばず、選んだ・止まったアイテムで呼ぶ |
| `api.media.getPreviewInfo(mediaId)` | 動画のプレビューに要るもの（読み取りだけ）。`{ durationSec, startSec, playable, frames: [{ timeSec, url }], spriteVtt? }`。`startSec` はサムネイルの位置、`playable` は Skin の中の `<video>` で再生できるか、`frames` は作ってあるコンタクトシートのコマ。スプライトを作ってある動画には `spriteVtt`（スプライトの VTT の中身。無ければ `null`）も入る。`<hover-preview>` / `<preview-clip>` を置くだけなら自分で呼ぶ必要は無い |
| `api.media.setRating(mediaId, rating)` | 評価を変える（1〜5 の整数、`null` で未評価）。Extension の `app.media.setRating` と同じ処理で、本体の右パネル・ビューアーにも反映される |
| `api.media.recordView(mediaId)` | 閲覧を記録する（閲覧回数と最後に見た日時）。Skin 独自のプレーヤーで開いたときに呼ぶ |
| `api.media.isOversized(mediaId)` | とても大きな画像（256MB を超えるもの）で、`thumb://` の `?size=full` が元のファイルではなく縮小版（L サイズ）を返すなら `true`。Skin 独自のプレーヤーで「縮小版を表示しています」と出すのに使う。画像以外・書庫の中の画像は `false` |
| `api.webBookmark.getSiteBadge(mediaId)` | Web ブックマークのサイトのバッジ（YouTube などの Adapter が登録したもの）。`{ name, svgIcon }` か `null`（Web ブックマークでない・どのサイトにも当たらない）。`svgIcon` は本体が無害化済みなので `v-html` で出してよい。`<media-grid>` のセルは自分で出す |
| `api.archive.listPages(mediaId)` / `api.archive.readPage(mediaId, entryPath)` | 書庫の画像ページの一覧 / そのページの画像（data URL）。一覧は本体のビューアーと同じページ順（パスの自然順。`9` → `10` → `100`）で返るので、**Skin の側で並べ替えない**（`sort()` するとバイト順に戻る） |
| `api.viewer.getSettings()` / `api.viewer.saveVolume(volume)` | コアのビューアー設定（音量・シークの刻み・読み方向・見開き）の取得（項目は [Skin の中で動画・画像・書庫を開く](./skins#skin-の中で動画・画像・書庫を開く)） / 「前回の音量」（0〜1）をビューアーと共有して保存（設定そのものは変えない） |
| `api.thumb.regenerateSingle(mediaId)` | サムネイル 1 件の再生成 |
| `api.thumb.ensureLarge(mediaId)` | L サイズ（`?size=l`）を裏で作る。作れたら（作ってあれば）`true`（[L サイズのサムネイル](./skins#l-サイズのサムネイル)） |
| `api.tags.list()` | タグの一覧 |
| `api.tags.listForMedia(mediaId)` | そのメディアに付いているタグ（`[{ tagId, name, parentTagId, path, source, color }]`。`path` は `親/子` のパス） |
| `api.tags.add(mediaId, tagName)` / `api.tags.remove(mediaId, tagName)` | タグを付ける / 外す。`tagName` は `親/子` のパスも可。`add` は無ければ作り、祖先も付ける。出どころは利用者の操作として `user` になる。名前の誤りは本体が通知で知らせ、Promise は失敗する。`remove` に名前だけを渡して同じ名前のタグが 2 つ以上あると、`tag_name:ambiguous` で断られる（パスで指定する） |
| `api.source.list()` / `api.source.folderList(libraryId?)` | ソース・フォルダの一覧。ソースの `relative_root` は、フォルダの `storagePath` のうちソースより上の部分（パンくずなどに使う）。`folderList` はソースの全ファイルを読んで作るので、ツリー全体を作るときに 1 回だけ呼ぶ |
| `api.source.childFolders(libraryId, storagePath?)` | フォルダの直下のフォルダだけ（`storagePath` を省くとソースの直下）。`hasChildren` は中にさらにフォルダがあるか。配下の量によらず速いので、フォルダを辿る画面は移動のたびにこちらを使う |
| `api.search.availableFilters()` | Extension が追加した検索トークンの一覧（`[{ token, label, extensionName }]`）。`api.media.search` の `metaFilters` にそのまま使える |
| `api.search.filterValues(token)` | そのトークンの値の候補（`[{ value, label }]`）。検索欄の候補と同じ出どころ（Extension が登録した候補・サイトのバッジの名前・保存してある値の先頭 20 件）。`metaFilters` は保存してある値と一致したものだけに当たる（大文字小文字も区別する）ので、値は打たせずにここから選ばせる。Extension のトークンでなければ `[]` |
| `api.search.clear()` | このタブの検索文字列と絞り込みをすべてクリア（検索バーの × と同じ） |
| `api.search.addFilter({ label, value })` / `api.search.removeFilter(id)` | このタブの絞り込み（検索バーの pill）を足す / 外す。`value` は検索構文の語で、同じ値があれば足さない。`id` は `skinFilters` の要素の `id`。フォルダツリーで選んだのと同じ値（`folder:…` / `library:…`）を置けば、Skin の中の移動とフォルダツリーがそろう |
| `api.search.mergeFilters(srcId, dstId)` / `api.search.removeFilterMember(id, index)` / `api.search.splitFilter(id)` | 「どれか」（OR）のピルの操作。`mergeFilters` はピル `srcId` をピル `dstId` に重ねて 1 つにまとめる（`srcId` のピルは無くなる。1 つのピルに 20 条件まで）。`removeFilterMember` はまとめたピルから条件を 1 つ外す（`index` は 0 が先頭の `label` / `value`、1 以降が `or` の順。残りが 1 つならふつうのピルに戻る）。`splitFilter` はばらして条件ごとのピルに戻す。`id` は `skinFilters` の要素の `id`（[「どれか」のピル](#or-pills)） |
| `api.search.setSort({ sortKey?, sortDir? })` | このタブの並び順を変える。`sortKey` は `imported_at` / `path` / `filename` / `mtime` / `size` / `random:<種>`（種は整数）、`sortDir` は `asc` / `desc`（`<sort-button>` と同じ。それ以外は失敗する）。`path` / `filename` はエクスプローラーと同じ自然順 |
| `api.storage.get(key)` / `api.storage.set(key, value)` | この Skin 専用の保存領域（文字列） |
| `api.tab.getViewState()` / `api.tab.setViewState(value)` | Skin が自分で出している画面の状態を、**タブごと**に本体へ預ける / 受け取る。値は JSON にできるもの（JSON にして 8,192 文字まで）。`null` で消す。預けていなければ `null` が返る（[画面の状態をタブに預ける](#tab-view-state)） |
| `api.nav.push(state)` / `replace` / `onChange` / `back` / `forward` / `state` | Skin の中のページを、戻る / 進む（`Alt+←` / `Alt+→`・マウスのボタン）で行き来させる。履歴は本体がタブごとに持つ（[戻る / 進む](#nav)） |
| `api.hooks.notifyMediaFocused(mediaId)` | 選択中のメディアが変わったことを Extension に知らせる（`media-focused` Hook） |
| `api.events.*` | 本体で起きたことの購読（[イベントの購読](#イベントの購読)） |
| `api.layout.set({ iconRail?, leftPanel?, rightPanel? })` / `api.layout.toggle(part)` | コアが Skin の外側に描くアイコンパネル・左パネル・右パネルの表示切替 |
| `api.panel.setMedia(item \| null, { open? })` | コアの右パネルに表示するメディア（`item` は `media_id` を持つオブジェクトか ID の文字列。中身はコアが取り直す）。`null` で空にする。`open: false` なら自動では開かない（[右パネル](./skins#右パネル)） |
| `api.ui.showContextMenu({ mediaId, x, y, timeSec?, mediaIds? })` | コアの右クリックメニューを iframe の外側に出す（[右クリックメニュー](./skins#右クリックメニュー)） |
| `api.ui.setItemCount(count \| null)` | ステータスバーに出す件数を決める。`null` で出さない（[ステータスバーの件数](./skins#ステータスバーの件数)） |
| `api.i18n.t(key, params?)` / `api.i18n.locale` | Skin 自身の翻訳と表示言語（同期。[Skin 自身の翻訳](./skins#skin-自身の翻訳)） |
| `api.currentTabId` | この Skin が表示されているタブの ID |

### 検索の引数

`api.media.search` / `api.media.searchCount` に渡すオブジェクトの項目です。

| 項目 | 内容 |
|------|------|
| `sort` | `imported`（取り込み日時。既定）/ `view_count` / `last_viewed`（未閲覧は末尾）/ `name`（ファイル名。エクスプローラーと同じ自然順）/ `rating` / `random` |
| `order` | `asc` / `desc`（既定 `desc`） |
| `limit` / `offset` | 件数（既定 50・最大 500）と、何件目から取るか。500 件を超える一覧は `offset` をずらして読み足す |
| `seed` | `sort: 'random'` のときの種（整数）。渡すと種で決まる並びになり、`offset` でページに分けても重複・抜けが出ない。渡さなければ呼ぶたびに並びが変わる |
| `mediaType` | `image` / `video` / `archive` / `web_bookmark` / `has_video`（ローカルの動画 + 動画の長さが取れた Web ブックマーク）/ `virtual`（書庫の中のアイテム）/ `other`。配列で渡すとどれか（`image` / `video` / `archive` / `web_bookmark` の中から） |
| `mediaTypeAnd` | `mediaType` に AND で足す種類（`virtual` など） |
| `hasDuration` | `true` で動画の長さを持つものだけ |
| `tags` | タグ名の配列。すべてが付いているもの |
| `ratingMin` / `ratingMax` | 評価の範囲（未評価は 0 として比べる） |
| `date` | 更新日時: `today` / `week` / `month` / `year` |
| `source`（= `libraryId`） | ソースの ID |
| `folder` | `<ソースの ID>:<パス>` ならそのフォルダの中（サブフォルダを含む。フォルダの境目で引くので、`Photos` で `Photos2` は当たらない）。パスだけなら、頭が一致するもの |
| `metaFilters` | Extension の検索トークン（`[{ token, value }]`。`token` は `api.search.availableFilters()` の `token`） |
| `text` | 検索バーと同じ検索構文の文字列（`filename:`・`tag:`・`-語`・OR など） |
| `filterGroups` | 上の絞り込みの項目を持つオブジェクトの配列。どれかの組に当てはまるものを 1 回でまとめて引き、まとめて並べて `limit` で切る（棚の列に複数の条件を持たせるとき）。いちばん上に書いた絞り込みとは AND |
| `videoSites` | 文字の配列（50 個まで）。`mediaType: 'has_video'` と `hasDuration: true` は長さの取れた Web ブックマークだけを通すが、ここに書いた文字を URL に含む Web ブックマークは長さが無くても通す（`['netflix.com', 'amazon.co.jp/gp/video/']` など。大文字小文字は区別しない）。長さを返さない配信サービスの作品ページ向け。いちばん上にだけ書き、`filterGroups` のどの組にも効く。検索欄の `type:has_video` と `<media-provider>` には効かない |

```js
// 「すべて見る」で 200 件ずつ読み足す
const params = { mediaType: 'video', sort: 'random', seed: 12345 }
const total = await api.media.searchCount(params)
const page = await api.media.search({ ...params, limit: 200, offset: loaded.length })
```

### 「どれか」のピル {#or-pills}

検索バーのピルどうしは「すべて」（AND）です。利用者がピルを別のピルへドラッグして重ねると、1 つのピルの中で「どれか」（OR）になります。まとめたピルは、`skinFilters` の要素に `or` を持ちます。

```js
// ふつうのピル
{ id: 'f1', label: '猫', value: 'tag:猫' }
// 「どれか」のピル: 先頭の条件が label / value、2 つめ以降が or
{ id: 'f2', label: '猫', value: 'tag:猫', or: [{ label: '犬', value: 'tag:犬' }] }
```

- `<media-provider>` で一覧を出している Skin は、何もしなくても「どれか」で絞り込まれます。
- `skinFilters` を自分で読んで `api.media.search` などに渡している Skin は、`or` のあるピルを 1 つの条件として扱わないでください。検索構文にするなら `( tag:猫 OR tag:犬 )` の形です（`api.media.searchPaged` の `query` と `api.media.search` の `text` で使えます）。
- 今いる場所を `folder:` などのピルで持っている Skin が自分のピルを探すときは、`or` のあるピルを飛ばします（利用者がまとめたものなので、外したり置き換えたりしません）。
- 自前の検索欄でピルを描く Skin は、`api.search.mergeFilters` / `removeFilterMember` / `splitFilter` で同じ操作を出せます。

### 画面の状態をタブに預ける {#tab-view-state}

Skin が自分で出している画面（「すべて見る」の一覧・Skin の中のタブなど）は、Skin の変数にしかありません。そのままでは、アプリを起動し直したときや、[保存したビュー](/guide/more-features#saved-views)（Saved Views）で開き直したときに失われます。戻したい画面は、小さな値にして `api.tab` で本体に預けます。本体は中身を見ずにタブと一緒に覚え、同じ Skin が開いたときに返します。

```js
// setup.js
const saved = await api.tab.getViewState()          // 前に預けた値。無ければ null
if (saved && saved.v === 1 && saved.shelfView) { /* その画面を開き直す */ }

// 画面が変わったら預ける
api.tab.setViewState({ v: 1, shelfView: { id: 'abc', sort: 'name', order: 'asc', filter: '' } })
api.tab.setViewState(null)                          // 覚えるものが無い画面に戻った
```

- **値は JSON にできるもの・JSON にして 8,192 文字まで**: 超えたとき・JSON にできないときは `setViewState` がエラーになり、預けません
- **タブごとに預かる**: `api.storage` は Skin ごとに 1 つで、どのタブでも同じです。列の定義のような設定は `api.storage`、今どの画面かは `api.tab` に置きます
- **預けた Skin にしか返さない**: タブの Skin を替える・外すと、預けた値は捨てられます
- **値に版の番号（`v`）を入れる**: 保存したビューは長く残るので、Skin を更新したあとに古い値が届きます。読めない値・知らない版・もう無い対象（消した列など）は捨てて、既定の画面を出します
- **預けるのは「どの画面か」まで**: スクロールの位置や、詳細を開いた状態のように、対象が消えると戻せないものは預けません
- **続けて変わる値は、少し待ってまとめて預ける**: 預けるたびに本体はタブを保存します。1 文字ごとに変わる入力欄などは、タイマーで 300ms ほど待ってから預けます

::: warning 検索欄の文字とピルは、開いた時点から入っています
検索欄の文字（`skinTextQuery`）とピル（`skinFilters`）は本体のタブが覚えていて、Skin が開いた時点でもう値が入っています。`watch` は変化が無いと走らないので、**開いた時点の値でも 1 回処理します**（`{ immediate: true }` を付けるか、最初に 1 回呼びます）。しないと、検索の入ったタブが最初の画面のまま開きます。
:::

今いる場所を本体のピルや検索欄に置いている Skin（Archive Shelf の今いるフォルダなど）は、この API を使わなくても戻ります。`api.tab` が要るのは、Skin の変数だけで持っている画面です。

この API の無い版の WhiteCanvas でも Skin を動かすなら、あるかを確かめてから呼びます。

```js
const tabApi = api.tab && typeof api.tab.getViewState === 'function' ? api.tab : null
const saved = tabApi ? await tabApi.getViewState() : null
```

参照実装は `skin-cinema` の `setup/05a-view-state.js` です（「すべて見る」のどの列か・並び・絞り込みの文字と、検索結果の並びを預けます）。

### 戻る / 進む {#nav}

利用者が戻る / 進む（**`Alt+←` / `Alt+→`・マウスの戻る / 進むボタン**）を押したときに、Skin の中の「ページ」（「すべて見る」・フォルダなど）を行き来させる口が `api.nav` です。**履歴は本体がタブごとに持ち、キーとマウスも本体が拾います**（Skin の iframe の中で押したものも）。Skin がすることは 2 つだけです。

1. 別のページに移ったら `api.nav.push(state)` で積む
2. `api.nav.onChange(fn)` を登録し、渡された値のページを描く

```js
// 例: 「すべて見る」（列の一覧）を 1 つのページにする。ホームは null
const navApi = api.nav && typeof api.nav.push === 'function' ? api.nav : null  // この口の無い版の本体でも動かす
let applying = false

async function openShelf(def) {
  // …画面を開く…
  if (navApi && !applying) navApi.push({ v: 1, shelf: def.id }).catch(() => {})
}

if (navApi) {
  navApi.onChange(async (state) => {
    applying = true                  // 描き直しの間は push しない
    try {
      const def = state && state.v === 1 ? shelves.find((d) => d.id === state.shelf) : null
      if (def) await openShelf(def)  // 見つからなければ（列を消したなど）ホームを出す
      else closeShelf()
    } finally {
      applying = false
    }
  })
}

// 画面の「← 戻る」ボタンも同じ履歴を使う（戻れなければホームへ）
function onBackButton() {
  navApi.back().then((moved) => { if (!moved) closeShelf() })
}
```

| API | 内容 |
|-----|------|
| `push(state)` | 今の位置のあとに積み、それより先（進む）は捨てる。戻り値は `{ state, canBack, canForward }` |
| `replace(state)` | 今のページの値を書き換える（積まない）。最初のページ（値は `null`）を書き換えてもよい |
| `onChange(fn)` | 戻る / 進むで移った先のページの値で `fn(state, { state, canBack, canForward })` を呼ぶ |
| `back()` / `forward()` | Skin 自身のボタンから同じ履歴を動かす。移れたら `true`（`onChange` も呼ばれる） |
| `state()` | 今の位置 `{ state, canBack, canForward }`（戻る / 進むのボタンを出し分けるとき） |

- **`onChange` の中（描き直しの間）は `push` しません。** 積むと「進む」の履歴が消えます。
- **値は「どのページか」だけにします**（JSON にして 8,192 文字まで）。中身は描くときに読み直します。値には版の番号（`v`）を入れ、指すもの（列・フォルダ）が消えていたら既定の画面を出します。
- **別の画面に移ったと見えるものだけを積みます。** 並び替え・絞り込みの文字・モーダルまで積むと、戻るを何度も押すことになります。場所をピルで持つ Skin は、ピルの置き換えの途中を積まないよう、落ち着いてから 1 回だけ積みます。
- **履歴はメモリの上だけ**で、起動し直す・Skin を替える・iframe を作り直すと消えます（1 つのタブで 100 ページまで）。起動し直したときの画面は [`api.tab`](#tab-view-state) の役目です。スクロールの位置は本体が覚えないので、戻したければ離れる前に `replace` で値に入れておきます。
- `api.nav` を使わない Skin では、戻る / 進むを押しても何も起きません。

参照実装は `skin-cinema` の `setup/05b-nav.js`（ホーム ⇄「すべて見る」）と `skin-archive` の `setup/03c-nav.js`（場所とタブの組）です。

### イベントの購読

`api.events.*` は、どれも `Promise<解除の関数>` を返します。

| API | いつ届くか | `cb` に渡るもの |
|-----|-----------|----------------|
| `onThumbGenerated(cb)` | サムネイル（手で選んだものを含む）が作り直された | `mediaId` |
| `onMediaRatingChanged(cb)` | 評価が変わった（本体の右パネル・ビューアー・Skin のどこから変えても） | `{ mediaId, rating }`。200 件を超える一括の評価では 1 回だけ `{ mediaId: '', rating, bulk: true }` が届く（対象は届かないので、表示中のものを取り直す） |
| `onMediaViewed(cb)` | 閲覧が記録された | `{ mediaId, viewCount, lastViewedAt }` |
| `onContactSheetUpdate(cb)` | コンタクトシートが更新された | `{ mediaId, frames }` |
| `onLibraryChanged(cb)` | ライブラリの中身が変わった（取り込み・監視・削除・ソースの追加と削除・書庫の展開など） | なし。[自前で取った一覧の更新](./skins#自前で取った一覧の更新) |
| `onMediaTagsChanged(cb)` | メディアのタグが付け外しされた | `{ mediaId, bulk? }`。`bulk` のときは `mediaId` が空なので、表示中のものを読み直す |
| `onTagUpdated(cb)` | タグそのもの（名前・色・作成・削除）が変わった | なし |
| `onMarkCommand(cb)` | キーコンフィグの「本体」のマークの操作が押された（本体 0.1.10 から）。複数を選べる Skin が、自分の印に反映する | `'all'`（今の一覧の全部に付ける）/ `'none'`（すべて外す）/ `'toggle'`（全部に付いていれば外し、そうでなければ全部に付ける） |

```js
const stop = await api.events.onMediaRatingChanged(({ mediaId, rating, bulk }) => {
  if (bulk) refreshVisible()
  else if (detail.value?.media_id === mediaId) detail.value.rating = rating
})
// 要らなくなったら stop() で解除する
```

一覧に無い機能が必要な場合:

- **評価・タグの付け外し以外の書き込みが必要** → 別に Extension を作り、メニューや Hook で処理します。ファイルの操作（ゴミ箱・移動・名前の変更など）は `api.ui.showContextMenu` で本体の右クリックメニューに任せられます。Skin から `media-focused` を知らせれば、Extension 側がプレビューのバッジなどを出せます。
- **読み取り・イベントの購読が足りない** → `window.__TAURI__` などに手を伸ばさず、コアへの機能追加を要望してください。

## 色と CSS 変数

コアと標準のコンポーネントは `--skin-*` の CSS 変数で配色しています。`theme` 型や `css_var` 付きの `color` 型の設定でこれらを変えると、Skin 全体の配色が切り替わります。

| 変数 | 用途 |
|------|------|
| `--skin-accent` | アクセントカラー |
| `--skin-bg-base` / `--skin-bg-surface` / `--skin-bg-elevated` | 背景（最背面 / カード / ホバー・選択時） |
| `--skin-text-primary` / `--skin-text-secondary` | 文字色 |
| `--skin-border` | 枠線 |
| `--wc-color-success` / `--wc-color-warning` / `--wc-color-danger` / `--wc-color-info` | 成功・警告・エラー・情報 |
| `--wc-thumb-fit` | 設定 → 表示設定 → 一覧 の「サムネイルの収め方」（`cover` か `contain`。本体 0.1.10 から）。設定を変えるとすぐ変わります。`<media-grid>` を使わずに自分で `<img>` を描くときは `object-fit: var(--wc-thumb-fit, cover)` と書きます |

独自の CSS 変数を足すこともできます。

Skin の配色は、Skin の外側にコアが描くタブバー・アイコンパネル・左右のパネル・ステータスバーにも当たります。Skin のテーマを変えると、そのタブの画面全体の色がそろって変わります。

コアは Skin の背景（`--skin-bg-base`）の明るさから、そのタブと Skin の iframe に `color-scheme`（`light` / `dark`）を当てます。`--wc-color-*` は CSS の `light-dark()` で定義されているので、Skin がライトでもダークでも読める色になります。テーマごとに成功・警告などの色を用意する必要はありません。種類を色味で分けたいときは、自分でも `light-dark(ライト用, ダーク用)` で書けます。

## コアの部品の見た目を CSS で変える

`<type-filter>` などのコアの部品と Skin の CSS は同じ iframe にあるので、Skin の `styles/` から部品のクラスを上書きして、大きさ・色・形を変えられます。部品の CSS は Vue の scoped（`.type-filter__btn[data-v-…]` のような形）なので、読み込み順に左右されないよう、**Skin のルート要素のクラスを前に付けて一段強く**します（例: `.my-root .type-filter__btn`）。

上書きしてよいのは次のクラス名・属性です。これ以外のクラスや要素の入れ子は、コアの都合で変わることがあります。

| 部品 | クラス名・属性 | 内容 |
|------|---------------|------|
| `<icon-rail-toggle>` | `.icon-rail-toggle` / `.icon-rail-toggle--open` | バーガーのボタンと、アイコンパネルを出しているときのボタン（既定は 32px 角） |
| | `.icon-rail-toggle__icon`、ボタンの `data-label` / `aria-label` | 3 本線のアイコン（`width` / `height` を上書きできる）と文言「サイドパネル」 |
| `<type-filter>` | `.type-filter` / `.type-filter__btn` / `.type-filter__btn--active` | 種別ボタンの並び・ボタン・選択中のボタン |
| | `.type-filter__label`、ボタンの `data-label` / `aria-label` | 種別の名前 |
| | ボタンの中の `svg` | 種別のアイコン（`width` / `height` を上書きできる） |
| `<sort-button>` | `.sort-wrap` / `.sort-key-btn` / `.sort-dir-btn` | 並び替えの枠・キーのボタン・昇順 / 降順のボタン |
| | `.sort-key-btn__label`、キーのボタンの `data-label` | 今選んでいるキーの名前（並び替えを変えると追従する） |
| | `.sort-menu` / `.sort-menu__item` / `.sort-menu__item--active` | 並び替えのメニュー |
| `<filter-panel>` | `.filter-wrap` / `.filter-btn` / `.filter-btn--active` / `.filter-btn__badge` | フィルターのボタンと、付いている数のバッジ |
| | `.filter-btn__label`、ボタンの `data-label` / `aria-label` | ボタンの文言「フィルター」 |
| | `.filter-panel` / `.filter-panel__label` / `.filter-pill` / `.filter-pill--active` / `.filter-panel__clear` | フィルターのパネル |

部品の中も `--skin-*` 変数で配色しているので、色はテーマを変えるだけでも追従します。

例として、種別のボタンを「アイコンだけ + マウスを乗せたら名前」にするには、名前を見た目からだけ消し（読み上げには `aria-label` が残ります）、`data-label` をツールチップにします。

```css
/* 文字は見た目からだけ消す */
.my-root .type-filter__label {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.my-root .type-filter__btn {
  position: relative;
}

/* マウスを乗せたら名前を出す */
.my-root .type-filter__btn::after {
  content: attr(data-label);
  position: absolute;
  top: calc(100% + 6px);
  left: 50%;
  padding: 4px 10px;
  border: 1px solid var(--skin-border);
  border-radius: 6px;
  background: var(--skin-bg-elevated);
  color: var(--skin-text-primary);
  font-size: 12px;
  white-space: nowrap;
  pointer-events: none;
  opacity: 0;
  transform: translateX(-50%);
}

.my-root .type-filter__btn:hover::after {
  opacity: 1;
}
```

並び替えのキー（`.sort-key-btn__label`）とフィルター（`.filter-btn__label`）も同じ形で書けます。参照実装は `skin-coverflow` の `styles/02-ctrl.css` です。
