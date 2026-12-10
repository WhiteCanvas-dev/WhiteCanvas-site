# データの保存

Extension がデータを保存する場所は、用途によって分かれています。

| 保存先 | 単位 | 主な用途 | 権限 |
|-------|------|---------|------|
| [メタデータ](#メタデータ)（`app.metadata`） | メディアごとのキーと値 | 処理済みフラグ・評価・右パネルに出す小さな HTML | 書き込みに `metadata:write`（読み取りは不要） |
| [ストレージ](#ストレージ)（`app.storage`） | Extension ごとのキーと値 | 最後に使った状態・キャッシュ・内部の管理情報 | 不要 |
| [設定](#設定)（manifest の `settings`） | Extension ごとの設定値 | ユーザーが設定画面で変える値 | 不要 |
| [機密情報](#機密情報)（`type: "secret"` / `app.keychain`） | Extension ごとの値 | API キー・トークン | `app.keychain` を直接使うときのみ必要 |
| [キャッシュの置き場](#cache-dir)（`app.thumb.getFrameDir`） | メディアごとのファイル | 作り直せる生成物（切り出した絵・変換した動画など） | `thumb:write` |
| [Native の `dataDir`](#native-の-datadir) | ファイル | モデル・大きなキャッシュ | 不要 |

## 選び方

```text
ユーザーが設定画面で変える値？
  └─ YES → 設定（settings）。API キーなどは type: "secret"
メディア 1 件ごとに持つ値？
  ├─ YES → メタデータ（app.metadata）
  │         検索で絞り込みたい → manifest の searchFilters も宣言
  │         右パネルに表示したい
  │           保存済みのデータから作り直せる表示 → 保存しない（metadata-panel Hook で返す）
  │           ボタンなどの小さな HTML → isHtml: true で保存
  └─ NO  → Extension 全体で 1 つの値 → ストレージ（app.storage）
メディアから作ったファイル（作り直せるもの）？
  └─ YES → キャッシュの置き場（app.thumb.getFrameDir）
大きなファイル（モデル・バイナリ）？
  └─ YES → Native Runtime の dataDir
```

## メタデータ

`app.metadata` は「メディア × キー → 文字列」の保存先です。保存先の名前空間（`ext:<Extension の ID>`）はコアが自動で付けるので、自分で指定する必要はなく、**他の Extension のデータは読み書きできません**。

```js
// manifest: "permissions": ["metadata:write"]
app.metadata.set(mediaId, 'ocr_done', '1');    // 書き込み（値は文字列になる）
app.metadata.get(mediaId, 'ocr_done');         // → '1'。無ければ null（権限不要）
app.metadata.remove(mediaId, 'ocr_done');      // 行ごと削除して「未設定」に戻す
app.metadata.removeAll('ocr_done');            // このキーの行を、すべてのメディアから消す（下記）
```

- 値は文字列で保存されます。数値や真偽値も文字列になります。
- キーは `snake_case` を推奨します。
- **`_` で始まるキーは、画面に出ません**（右パネル・ビューアーの詳細パネルと、Skin の `api.media.getExtInfo`）。処理済みの印や内部用の JSON のように、利用者に見せない値のキーは `_` で始めます。それ以外のキーの値は、右パネルの自分の欄に出ます（[右パネルに表示する](#right-panel)）。
- Extension をアンインストールすると、その Extension のメタデータはすべて削除されます。

### キーをまとめて消す（`removeAll`） {#remove-all}

`app.metadata.removeAll(key)` は、自分のそのキーの行を**すべてのメディアから**消します（権限 `metadata:write`）。保存をやめたキーの片付けに使います。

```js
// 前の版が 1 枚ごとに保存していたパネルの HTML を、1 回だけ片付ける
app.hooks.register('app-started', function () {
  if (app.storage.get('legacy_panel_removed') === '1') return;
  app.metadata.removeAll('panel');
  app.storage.set('legacy_panel_removed', '1');   // 済みの印。次の起動からは頼まない
});
```

- 呼び出しはすぐ返り、アプリが裏で少しずつ消します。消している間もアプリは使えます。
- 途中でアプリを閉じても、次の起動で続きから消します。**頼むのは 1 回で十分**なので、上のように `app.storage` に済みの印を置きます。
- 大きな値の行は、HDD に置いた DB では 1 行に 20ms 前後かかります。数万行あると、終わるまでに数十分かかります。

### キーの名前を変える（`renameAll`） {#rename-all}

`app.metadata.renameAll(from, to)` は、自分のキー `from` の行を、**すべてのメディアで** `to` に付け替えます（権限 `metadata:write`）。キーの名前を変えるとき、保存済みの値を引き継ぐのに使います。

```js
// 画面に出ていた frame_times を、内部用の _frame_times に移す
app.hooks.register('app-started', function () {
  app.metadata.renameAll('frame_times', '_frame_times');
});
```

- 同じメディアに `to` の行がもうあれば、`to` を残して `from` を消します。
- 1 回で済ませ、付け替えた行の数を返します。済んでいれば当たる行が無いだけなので、`app-started` で毎回呼んで構いません。

### 検索できるようにする（`searchFilters`）

manifest の `searchFilters` に宣言すると、保存した値を検索欄の `<token>:<値>` で絞り込めます（完全一致）。

```json
{
  "searchFilters": [
    { "token": "eval", "key": "evaluation", "label": "評価" }
  ]
}
```

```js
app.metadata.set(mediaId, 'evaluation', 'positive');   // → 検索欄で eval:positive
```

`token` は英数字・`_`・`-` だけが使えます。コアの検索キーワード（`tag` / `type` / `rating` / `date` / `folder` / `filename` / `ext` など）は使えず、インストール時にエラーになります。

候補に出る名前は `label` で、横に `labelKey` を書くと表示言語に合わせられます（[多言語対応](/develop/i18n#manifest-text)）。

他の Extension と同じ `token` を宣言することはできます。そのときは、検索がどの Extension の値でも引きます（候補にも 1 つにまとまって出ます）。Web サイトのアダプターが共有する `site:` の決まりは [Web サイトに対応する](/develop/web-sites#rules) を参照してください。

### 右パネルに表示する {#right-panel}

`app.metadata.set` で保存した値は、右パネルとビューアーの詳細パネルに、Extension ごとのセクションとして出ます（`_` で始まるキーを除く）。セクションの見出しは manifest の `name` です。

**文字の値は、キーと値がそのまま並びます。** 表示名と値の形は、manifest の [`metadataLabels`](/reference/manifest#metadatalabels) で付けます。**キーは英語にして数は数字のまま保存し、見せ方はここで決めます。**

```json
{
  "metadataLabels": {
    "author": { "label": "投稿者", "labelKey": "myExt.meta.author" },
    "view_count": { "label": "再生数", "labelKey": "myExt.meta.viewCount", "format": "compactNumber", "value": "{value} 回", "valueKey": "myExt.meta.viewCountValue" }
  }
}
```

- `labelKey` / `valueKey` は翻訳キーです（表示言語の訳があればそれを出します）。宣言した順に並び、宣言していないキーは後ろにキーのまま出ます。
- `format` は数の出し方です。`"number"`（450,123,456）・`"compactNumber"`（4.5億 / 450M）・`{ "setting": "<設定のキー>" }`（利用者が設定で選んだほう）。`value` の `{value}` が、整形した値に置き換わります。
- Skin の `api.media.getExtInfo` にも、同じ表示名・同じ形の値が渡ります。

セクションには HTML も出せます。出し方は 2 つあり、中身で使い分けます。

| 中身 | 出し方 |
|------|--------|
| 保存済みのデータから作り直せる表示（一覧・表・バッジなど。大きくなりやすい） | **保存しない**。[`metadata-panel` Hook](#metadata-panel) で、開かれたときに組み立てて返す |
| ボタンや一言の注記のような小さな HTML（1KB 程度まで）・作り直す元が無いもの | [`app.metadata.set(..., { isHtml: true })`](#is-html) で保存する |

::: warning 大きな HTML は保存しない
保存した値は、メディア 1 件ごとに DB に残ります。同梱の `ai-meta-a1111` は、以前はプロンプトのパネルの HTML を 1 枚ごとに保存していて、1 枚あたり約 36KB（元のプロンプトの約 19 倍）ありました。16 万枚のライブラリでは 10GB を超える計算です。いまは元のデータだけを保存し、HTML は開かれたときに作っています。
:::

::: tip
どちらの HTML も、表示前に無害化されます（`<script>` やイベント属性は落ち、`<style>` と `data-*` は残る）。クリックは `preview-action` Hook で受け取ります。
:::

#### 開かれたときに作る（`metadata-panel` Hook） {#metadata-panel}

`metadata-panel` は、右パネルやビューアーの詳細パネルがメディアの情報を取るたびに呼ばれる Hook です。`{ html }` か `{ fields: [...] }` を返すと、自分のセクションに出ます。取り込みのときは元のデータだけを保存しておき、ここで HTML にします。

```js
// manifest: "hooks": ["media-indexed", "metadata-panel"], "permissions": ["metadata:write"]

// 取り込みのとき: 元の値だけを保存する（小さい）
app.hooks.register('media-indexed', function (p) {
  var colors = extractPalette(p.mediaId);              // 自分の解析。例: ['#aa3311', '#224466']
  app.metadata.set(p.mediaId, 'palette', JSON.stringify(colors));
});

// 開かれたとき: 保存済みの値から HTML を組み立てて返す（保存しない）
app.hooks.register('metadata-panel', function (p) {    // p: { mediaId, mediaType }
  var saved = app.metadata.get(p.mediaId, 'palette');
  if (!saved) return null;                             // 出すものが無いメディアには null
  var chips = JSON.parse(saved).map(function (c) {
    return '<span class="my-chip" style="background:' + c + '"></span>';
  }).join('');
  // 保存済みの値と同じキーで返すと、その値（JSON の文字列）の代わりにこの HTML が出る
  return { fields: [{ key: 'palette', value: '<div class="my-palette">' + chips + '</div>', isHtml: true }] };
});
```

| 戻り値 | 出るもの |
|--------|---------|
| `{ html: '...' }` | HTML 1 つ（キー `panel` として扱われる） |
| `{ fields: [{ key, value, isHtml? }] }` | キーごとの値。`isHtml: true` のものは HTML、それ以外は文字として出る |
| `null`（または何も返さない） | 何も出さない |

- **同じキーの保存済みの値は、返した値で置き換えて表示されます**（DB の値は変わりません）。保存する方式から移るとき、古い行が残っていても二重には出ません。
- 保存済みの値が 1 つも無いメディアでも、値を返せばセクションが出ます。
- どのメディアが開かれても呼ばれます。自分の対象でないメディアには、すぐ `null` を返してください。
- 購読している Extension すべてに同時に送られ、アプリが待つのは全体で 3 秒までです。間に合わなかった Extension のセクションは、その回は出ません。**開くたびに呼ばれるので、ファイルの読み取りや通信はせず**、保存済みのデータを読んで組み立てるだけにします。
- 表示のたびに作るので、HTML の作りや文言を直した版をインストールするだけで、取り込み済みのメディアの表示も変わります。`app.i18n.t()` の文言を入れれば、開いたときの表示言語になります。
- Skin が `api.media.getMetadata` / `api.media.getExtInfo` でメディアの情報を取ったときにも呼ばれます（`getExtInfo` には、HTML でない値だけが渡ります）。

AI 生成画像のメタデータを `app.aiMeta.save` で保存している Extension は、`app.aiMeta.get(mediaId)`（権限 `media:read`）で読み戻して作ります。保存先は AI メタの Extension で共用なので、`generator` で自分が保存したものかを確かめます（参考実装: 同梱の `ai-meta-a1111` / `ai-meta-comfyui`）。

```js
app.hooks.register('metadata-panel', function (p) {
  if (p.mediaType !== 'image') return null;
  var meta = app.aiMeta.get(p.mediaId);                  // save に渡した形 + generator。無ければ null
  if (!meta || meta.generator !== 'a1111') return null;  // 自分が保存したものだけを出す
  return { html: buildPromptHtml(meta) };                // meta.positivePrompt / meta.modelName / meta.seed など
});
```

以前の版で HTML を保存していた Extension は、古い行を [`app.metadata.removeAll`](#remove-all) で片付けます。

#### 保存して出す（`isHtml: true`） {#is-html}

`{ isHtml: true }` を付けて保存した値も、同じセクションに HTML で表示されます。ボタンのような小さなものに使います。

```js
app.metadata.set(mediaId, 'refetch_button',
  '<button type="button" class="my-btn" data-action="refetch">'
  + '<span class="my-btn__ja">情報を取り直す</span><span class="my-btn__en">Refresh info</span></button>',
  { isHtml: true });
```

#### セクションの中で使えるもの {#panel-features}

次の決まりは、どちらの出し方の HTML にも同じように効きます。

- 見た目は manifest の `panelStyle` で CSS ファイルとして持たせるのがおすすめです（[下記](#panel-style)）。HTML の中に `<style>` を書いても、そのセクションの中だけに適用されます（他の Extension やアプリの画面には漏れません）。
- `data-action` 属性を付けた要素をクリックすると `preview-action` Hook が発火します。payload は `{ extensionId, mediaId, action, ... }` で、`mediaId` は押された欄のメディアです。Hook の処理が終わるとアプリが右パネルを読み直すので、Hook の中で `app.metadata.set` した値はすぐ表示に出ます。
- 保存した HTML は、表示言語を切り替えても変わりません。文言は言語ごとに入れておき、CSS の `:lang()` で出し分けます（アプリが `<html lang>` を表示言語にそろえます）。`metadata-panel` で返す HTML は開かれたときに作るので、`app.i18n.t()` の文言をそのまま入れられます。

```css
.my-btn__ja:not(:lang(ja)) { display: none; }  /* 日本語以外では日本語を隠す */
.my-btn__en:lang(ja) { display: none; }         /* 日本語では英語を隠す */
```
- `data-copy-text` 属性を付けた要素をクリックすると、その値がクリップボードにコピーされます。
- セクションには、その Extension の現在の設定値が `data-ext-setting-<キー>` 属性として付きます。設定による見た目の切り替えは、HTML を作り直さずに CSS の属性セレクタで書けます。

```css
[data-ext-setting-compact="true"] .my-panel p { margin: 0; }
```

#### セクションの CSS（`panelStyle`） {#panel-style}

セクションの CSS は、Extension 内の CSS ファイルにして manifest の [`panelStyle`](/reference/manifest#panelstyle) で宣言します。HTML には `<style>` を入れません。

```json
{ "entry": "plugins/main.js", "panelStyle": "panel.css" }
```

```css
/* panel.css。自分のセクションの中だけに当たる */
.my-panel { color: var(--skin-text-secondary); }
.my-panel .ok { color: var(--wc-color-success); }
```

| 書き方 | CSS を直したとき |
|--------|----------------|
| `panelStyle`（おすすめ） | 再インストールするだけで、すでに保存したメディアの表示も変わる（再スキャン不要） |
| HTML の中の `<style>` | CSS がメディアごとに保存されるので、再スキャンして保存し直すまで古いまま |

- `panelStyle` を宣言すると、保存済みの HTML の中の `<style>` は無視されます（以前の版が埋め込んだ古い CSS が残っていても、新しい CSS が使われます）
- セクション自身には `:scope` で書けます（例: `:scope { --my-gap: 4px; }` でセクションの中だけの変数を定義）
- `@keyframes` はセクションの外（全体）に出るので、名前に自分の接頭辞を付けてください

#### 色の指定 {#colors}

アプリのテーマ（デフォルト表示のカラーテーマや Skin のテーマ）はライトにもダークにもなるので、固定の色は避けて、コアが用意する CSS 変数を使います。ライト用とダーク用の 2 パターンを書く必要はありません。

| 用途 | 書き方 |
|------|--------|
| 文字・背景・枠線・アクセント | `--skin-*`（`--skin-text-primary` / `--skin-text-secondary` / `--skin-bg-surface` / `--skin-bg-elevated` / `--skin-border` / `--skin-accent` など） |
| 成功・警告・エラー・情報 | `--wc-color-success` / `--wc-color-warning` / `--wc-color-danger` / `--wc-color-info`（どのテーマでも読める色） |
| 種類を色味で分けたい（タグの種別など） | CSS 標準の `light-dark(ライト用, ダーク用)` で 2 色書く |

```css
.my-badge.lora { color: light-dark(#0b5cad, #7cb8ff); }
```

コアは置かれた場所の明暗に合わせて `color-scheme` を当てるので、`light-dark()` と `--wc-color-*` はその場に合った色になります（ライトのテーマで、ダークの Skin を載せたタブを開いている場合も、そのタブの右パネルではダーク用の色が選ばれます）。同じ変数は [ページタブ](/develop/ui#page-tabs) の中でも使えます。

::: tip
`app.metadata.set` で値を書き換えても、表示中の右パネルはすぐには描き直されません。メディアを選び直すと反映されます。
:::

### JSON を保存してよい場合

メタデータに JSON 文字列を入れるのは、次の条件をすべて満たすときに留めてください。

1. 値の中身で検索・絞り込みをしない
2. 1KB 程度までの小さなデータ
3. 他の Extension から読まれない

```js
app.metadata.set(mediaId, 'last_config', JSON.stringify({ mode: 'auto', threshold: 0.8 }));
var config = JSON.parse(app.metadata.get(mediaId, 'last_config') || '{}');
```

### 全文検索に載せる

OCR の結果やキャプションなど、全文検索でヒットさせたいテキストは `app.extSearchText.add(mediaId, text)`（権限 `search:write`）で登録します。

AI 生成画像のプロンプトは、`app.search.setPrompt(mediaId, positive, negative)`（権限は **`media:write`**）で入れます。検索欄のふつうの語と `prompt:` / `negative:` で引けるようになります。`app.aiMeta.save` だけでは検索に出ないので、両方を呼びます。1 メディアに 1 組で、後から呼んだ値で置き換わり、両方とも空で呼ぶと消えます。

## メディアを引く {#query}

保存した値を使うには、対象のメディアを引く必要があります。引き方は 2 つあります。

| API | 絞り込み方 | 戻り値 | 向いている用途 |
|-----|-----------|--------|--------------|
| `app.media.search(filter)` | 項目ごとのオブジェクト（`mediaType`・`tags`・`ratingMin`・`folder`・`text` など） | `MediaItem[]` | 決まった条件で引く |
| `app.media.query(opts)` | **アプリの検索欄と同じ構文の文字列**（`tag:`・`type:`・`dir:`・Extension の `searchFilters` のトークンなど） | `{ items, total }` | 利用者が書いた検索をそのまま使う・総件数が要る・公開する範囲を絞る |

どちらも権限 `media:read` が要ります。1 件なら `app.media.get(mediaId)`（無ければ `null`）です。

```js
// manifest: "permissions": ["media:read"]

// 項目で引く: 評価 4 以上の画像を、取り込みの新しい順に 100 件
var items = app.media.search({ mediaType: 'image', ratingMin: 4, sort: 'imported', order: 'desc', limit: 100 });

// 検索欄と同じ構文で引く: 自分の searchFilters のトークンも使える
var r = app.media.query({ query: 'type:video eval:positive', limit: 50, offset: 0 });
console.log(r.total + ' 件中 ' + r.items.length + ' 件');
```

| `app.media.query` の `opts` | 内容 |
|------------------------------|------|
| `query` | 検索欄と同じ構文の文字列 |
| `sort` / `order` | アプリの一覧と同じ並び |
| `limit` / `offset` | `limit` は既定 50・最大 500 |
| `includeAbsent` | 不在のファイルも含めるか（既定は `false`） |
| `libraryIds` | そのソースだけに絞る |
| `excludeTags` | その名前のタグが付いたものを除く |
| `mediaIds` | その ID だけに絞る（ある 1 件が条件に入るかを確かめるのに使う） |

- `MediaItem` の主な項目は `media_id` / `filename` / `media_type` / `thumb_status` / `width` / `height` / `rating` / `view_count` / `last_viewed_at` / `library_id` / `file_size` / `hash` / `mtime` / `source_url`（Web ブックマークの URL）です。
- `app.media.search` の `sort` は `imported` / `view_count` / `last_viewed` / `name` / `rating` / `random` です。`name` はエクスプローラーと同じ自然順（`第10巻` < `第100巻`）で並びます。
- **何万件も返る条件を、1 回で全部取らないでください。** `limit` と `offset` で分けて取ります。同じ値を持つものを集めたいだけなら `app.media.groupBy` を使います（[動画・画像を処理する](/develop/media-processing#hash)）。

### ソースとフォルダ {#sources}

| API | 内容 |
|-----|------|
| `app.source.list()` | ソースの一覧（`library_id` / `name` / `full_path` / `relative_root` / `virtual_expansion` など） |
| `app.source.folderList(libraryId?)` | ソースの中のフォルダの一覧。**ソースの全ファイルを読んで作る**ので、ツリー全体を作るときに 1 回だけ呼ぶ |
| `app.source.childFolders({ libraryId, storagePath? })` | フォルダの直下のフォルダだけ（`[{ libraryId, name, relPath, storagePath, hasChildren }]`。`hasChildren` は中にさらにフォルダがあるか）。配下の量によらず速いので、フォルダを辿る画面は移動のたびにこちらを使う |
| `app.source.searchFolders({ query, libraryIds?, limit? })` | フォルダを名前で探す。空白で分けた語をすべて名前に含むフォルダを `{ items, truncated }` で返す（`limit` は既定 50・最大 500）。サブフォルダしか持たないフォルダも出す |
| `app.source.scan({ libraryId, folder? })` | ソース、またはその中のフォルダを確かめ直す（権限 `source:scan`）。裏で始めてすぐ返る。終わると `library-changed` と `library-scan-completed` が届く |

- フォルダで絞るときの値は `storagePath` です。配下すべてなら検索構文の `folder:<ソースの ID>:<storagePath>`、直下だけなら `dir:<ソースの ID>:<storagePath>` です。`dirx:<ソースの ID>:<storagePath>` は直下のファイルに、直下の書庫の中身（展開済みのもの）も加えます。
- 検索に合うものすべてにまとめてタグを付けるときは、ID を集めて 1 件ずつ付けず、`app.tags.assignBulk({ tags, query })`（権限 `tags:write`）に検索の文字を渡します。対象は本体が引き、一覧で選んで付けるのと同じく 1,000 件ずつ・進み具合つき・利用者が止められる形で進みます。
- ソースの並べ替えだけのときは、`library-changed` が `reason: "sources-reordered"` で届きます。`app.source.list()` だけを読み直します（[Hook の仕組み](/develop/hooks#library-changed)）。

### 検索欄を動かす {#search-ui}

| API | 内容 |
|-----|------|
| `app.search.setFilter({ label, value })` / `clearFilter(prefix)` | 開いているタブの絞り込み（検索欄の pill）を足す / `value` がその接頭辞で始まるものを外す。サイドパネルから絞り込むときに使う（[画面に機能を足す](/develop/ui#ext-html)） |
| `app.search.setQuery(query)` | 開いているメディアのタブの検索欄に文字列を入れて検索させる（権限 `search:query`）。空文字で消す |
| `app.search.registerSuggestions(prefix, label, items)` | 検索欄の候補に、自分の接頭辞と値の候補（`[{ value, label, sublabel? }]`）を足す。同じ `prefix` でもう一度呼ぶと置き換わる |

### MCP のツールを使う {#mcp}

コアは、検索・タグ付け・評価などを MCP サーバーのツールとして持っています。Extension からは、HTTP を通さずに同じツールを呼べます。AI に渡すツールの定義にそのまま使えます（公式の `ai-chat` がこの形です）。

| API | 内容 |
|-----|------|
| `app.mcp.listTools()` | ツールの定義 `[{ name, description, inputSchema }]`。権限は不要。MCP サーバーを有効にしていなくても使える |
| `app.mcp.callTool(name, args?)` | ツールを実行する（権限 `mcp:call`）。戻り値は `{ content: [{ type: 'text', text }], isError }` で、`text` は JSON の文字列 |

ツールは次の 9 つです。引数の形は `listTools()` の `inputSchema` で確かめられます。

| 種類 | ツール |
|------|--------|
| 読み取り | `search_media`（検索）・`get_media`（1 件の情報）・`get_thumbnail`（サムネイル）・`list_tags`（タグの一覧）・`get_stats`（統計） |
| 書き込み | `add_tag`・`remove_tag`・`set_rating`・`set_memo` |

公開する範囲（ソース・除外タグ）と書き込みの許可は、利用者が設定 → MCP サーバー で決めた値がそのまま当たります。

## ストレージ

`app.storage` は Extension ごとの「キー → 文字列」の保存先です。メディアに結び付かない値を置きます。権限は不要です。

```js
app.storage.set('last_run_at', new Date().toISOString());
var last = app.storage.get('last_run_at');   // 無ければ null
app.storage.remove('last_run_at');
```

- 値は文字列で保存されます。オブジェクトは `JSON.stringify` してから保存します。
- 同じ ID の Skin が使う `api.storage` と同じ領域です。
- **アンインストールしても消えません**（メタデータ・設定とは違います）。入れ直すと、前の値がそのまま読めます。要らなくなった値は、自分で `app.storage.remove` します。

## 設定

manifest の `settings` に設定項目を宣言すると、コアが設定画面（設定 → Extension）を自動で作り、値を保存します。

```json
{
  "settings": {
    "badge_text": { "type": "string", "label": "バッジに表示する文字", "default": "Hello!" },
    "position": {
      "type": "select",
      "label": "表示位置",
      "options": [
        { "label": "左上", "value": "top-left" },
        { "label": "右下", "value": "bottom-right" }
      ],
      "default": "top-left"
    },
    "notify": { "type": "boolean", "label": "通知を出す", "default": true }
  }
}
```

```js
// 自分の設定値（常に最新）。ユーザーがまだ保存していなければ manifest の default が返る
var text = app.settings.get('badge_text');    // 未保存なら 'Hello!'
var all = app.settings.getAll();              // 保存済みの値だけ（default では補われない）
app.settings.set('badge_text', 'Hi');         // JS から保存することもできる

// 設定画面で保存されたら描き直す
app.settings.onChange(function () { render(); });
```

Extension で使える主な `type`:

| type | 画面 | 補足 |
|------|------|------|
| `boolean` | トグルスイッチ | 別名の `toggle` は Skin 用です。Extension では `boolean` を使います |
| `string` | 1 行の入力欄 | |
| `textarea` | 複数行の入力欄 | |
| `number` | 数値入力 | `min` と `max` を両方書くとスライダー付き。`step` も指定可 |
| `select` | 選択肢 | `options` は文字列の配列か `{ label, value }` の配列。`optionsFrom` で他の Extension の API から選択肢を取ることもできる |
| `color` | カラーピッカー | |
| `path` / `path_dir` | パス入力 + 参照ボタン | ファイル / フォルダを選ぶダイアログが開く |
| `secret` | マスク入力 | 値は OS のキーストアに保存（下記） |
| `info` | 読み取り専用の説明文 | 値は持たない。本文は `text` か、翻訳キー `i18nKey` で指定 |

各項目は `type`・`label`・`default` を持ち、`description` で補足説明を付けられます。`default` は設定画面の初期表示に使われ、ユーザーが一度も保存していない項目に対して `app.settings.get()` が返す値にもなります（`default` を書いていない項目は `null`）。`app.settings.getAll()` は保存済みの値だけを返すので、全部をまとめて読むときは自分で補います。Skin には、保存していない項目を `default` で補った値が渡ります。`label` などを表示言語に合わせるには、横に `labelKey` などの翻訳キーを書きます（[多言語対応](/develop/i18n#manifest-text)）。

### 機密情報

API キーなどは `type: "secret"` にします。

- 設定画面ではマスクされた入力欄になります。
- 値は DB ではなく **OS のキーストア**（Windows の資格情報マネージャーなど）に保存されます。設定のエクスポートやバックアップにも実際の値は含まれません。
- JS からは `app.settings.get('api_key')` でそのまま実際の値を読めます。
- 空で保存するとキーストアからも消えます。アンインストール時にも削除されます。

```json
{
  "settings": {
    "api_key": { "type": "secret", "label": "API キー", "default": "" }
  }
}
```

設定画面を通さずに機密情報を保存したいときは `app.keychain` を使います（権限 `keychain:read` / `keychain:write`）。名前空間はプロファイルと Extension ごとに分かれていて、他の Extension の値は読めません。`type: "secret"` の設定も、同じキー名で `app.keychain.get` から読めます。

```js
// manifest: "permissions": ["keychain:read", "keychain:write"]
app.keychain.set('refresh_token', token);
var t = app.keychain.get('refresh_token');   // 無ければ null
app.keychain.remove('refresh_token');
```

## キャッシュの置き場 {#cache-dir}

メディアから作ったファイル（切り出した絵・変換した動画・位置の一覧など）は、`app.thumb.getFrameDir(mediaId)` が返すフォルダに置きます。**Extension ごと・メディアごと**に分かれたフォルダで、ほかの Extension のファイルは見えません。

```js
// manifest: "permissions": ["thumb:write"]
var dir = app.thumb.getFrameDir(mediaId).path;          // 無ければ作られる。ffmpeg の出力先に使う
app.thumb.writeFile(mediaId, 'index.json', JSON.stringify({ count: 12 }));
var text = app.thumb.readFile(mediaId, 'index.json');   // 無ければ null
if (app.thumb.fileExists(mediaId, '001.webp')) { /* 作り済み */ }
app.thumb.removeFile(mediaId, 'old.mp4');                // 1 つだけ消す
```

| API | 内容 |
|-----|------|
| `app.thumb.getFrameDir(mediaId)` | フォルダのパス `{ path }` |
| `app.thumb.writeFile(mediaId, filename, content)` / `readFile(mediaId, filename)` | テキストのファイルを書く / 読む |
| `app.thumb.fileExists(mediaId, filename)` | あるか。**中身が空（0 バイト）のファイルは `false`** |
| `app.thumb.removeFile(mediaId, filename)` | 1 つ消す（消したら `true`） |

- `filename` にフォルダの区切りは使えません。
- **ここはキャッシュです。** 利用者は設定 → サムネイル・プレビュー の「キャッシュの内訳」で、Extension ごとの容量を見て、まとめて消せます。消えても作り直せるものだけを置き、利用者が選んだ値のように消えては困るものは、メタデータに保存します。
- メディアの記録が消えると、そのメディアのフォルダはコアが消します。Extension をアンインストールすると、その Extension の置き場はすべて消えます。
- `app.thumb.deleteFrames(mediaId)` と `app.thumb.forceRegenerate(mediaId)` は、そのメディアのキャッシュを**サムネイルも、ほかの Extension の分も**まとめて消します。自分のファイルを 1 つ消したいだけなら `removeFile` を使います。

ffmpeg での使い方は [動画・画像を処理する](/develop/media-processing) を参照してください。

## Native の `dataDir`

Native Runtime の Extension には、起動時の `initialize` で `dataDir`（`<プロファイル>/ext-data/<Extension の ID>/`）が渡されます。このフォルダは Extension を更新しても、アンインストールしても消えません。ダウンロードしたモデルや大きなキャッシュはここに置きます（参考実装: `wd.tagger`）。

JS の Extension から、任意のファイルを読み書きする API はありません。使えるのは、[キャッシュの置き場](#cache-dir) のテキストの読み書きと、メディアのファイルの一部を読む `app.media.readBytes`（[動画・画像を処理する](/develop/media-processing#read-bytes)）です。それ以外のファイルが必要な処理は Native（または Hybrid）で行ってください。

::: info 独自テーブル（`db:schema`）について
設計上は、Extension が DB に専用テーブルを作れる `db:schema` 権限が予約されていますが、現在は対応する API がありません。型付きの値で検索したいなどの要件があっても、今はメタデータ（`searchFilters`）とストレージを使ってください。
:::

## 関連ページ

- [JS API 一覧](/reference/api#app-metadata-set) — `app.metadata` / `app.storage` / `app.settings` / `app.keychain`
- [動画・画像を処理する](/develop/media-processing) — ffmpeg・ファイルの読み取り・置き換え
- [manifest.json リファレンス](/reference/manifest) — `settings`・`searchFilters`
- [権限一覧](/reference/permissions)
