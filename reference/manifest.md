# manifest.json

`manifest.json` は Extension（Skin を含む）のルートに置く、ID・バージョン・エントリポイント・権限などを宣言するファイルです。JS / Native / ハイブリッド / Skin のどれでも同じ形式を使います。このページでは、コアが実際に読み取るフィールドと、インストール時の検証ルールをまとめます。

## 基本ルール

- キー名は **camelCase** で書きます（`minAppVersion`、`fileTypes`、`dependsOn`、`nativeEntry` など）。`min_app_version` のような snake_case は認識されず、書いていないのと同じ扱いになります
- 下の表に無いキーは、書いても動作に影響しません
- 人に配るときは `version` を上げてください。同じバージョンのままでは、すでに入れた人に更新として届きません。開発中に自分で入れ直すだけなら上げなくて構いません（[版を上げるのは、配るときだけ](/develop/distribute#when-to-bump)）

## フィールド一覧

| フィールド | 型 | 必須 | 説明 |
|-----------|----|:----:|------|
| [`id`](#id) | string | ✅ | Extension の一意な ID |
| `name` | string | ✅ | 表示名。Extension 一覧、右パネルの Extension セクションの見出し、通知の出どころに使われる |
| `nameKey` | string | — | `name` の翻訳キー。`locales` の翻訳ファイルから表示言語の名前を引く（[多言語対応](/develop/i18n#manifest-text)） |
| [`version`](#version-minappversion-maxappversion) | string | ✅ | この Extension のバージョン |
| [`minAppVersion`](#version-minappversion-maxappversion) | string（semver） | ✅ | 動作に必要な WhiteCanvas の最低バージョン |
| [`maxAppVersion`](#version-minappversion-maxappversion) | string（semver） | — | 動作を保証する WhiteCanvas の上限バージョン |
| `description` | string | — | 説明文。Extension の設定画面などに表示される |
| `descriptionKey` | string | — | `description` の翻訳キー。アプリの「探す」の一覧は、インストール前で翻訳ファイルを読めないので `description` のまま出る |
| `author` | string | — | 作者名。Extension 一覧に表示される |
| [`icon`](#icon) | string | — | インライン SVG の文字列、または Extension 内の `.svg` / `.png` ファイルの相対パス。Extension 一覧と通知の出どころに出るアイコン |
| [`type`](#type) | string | — | `"skin"` なら Skin、`"meta-pack"` / `"bundle"` なら Pack。それ以外（`"extension"` / `"plugin"` / 省略）は通常の Extension |
| [`bundles`](#type) | `{ "file": string }[]` | バンドル Pack なら ✅ | バンドル Pack の中に入れた `.wce` の相対パス |
| [`entry`](#entry-nativeentry-runtime) | string \| `{ "js": string }` | JS を持つなら ✅ | JS のエントリポイント |
| [`nativeEntry`](#entry-nativeentry-runtime) | string \| OS 別 object | Native を持つなら ✅ | Native Runtime の実行ファイル |
| [`runtime`](#entry-nativeentry-runtime) | string | — | 表示用のランタイム種別（`"quickjs"` / `"native"` / `"hybrid"` など） |
| [`permissions`](#permissions) | string[] | — | 必要な権限。省略時は空 |
| [`hooks`](#hooks) | string[] | — | 購読する Hook 名 |
| [`workerHooks`](#workerhooks) | string[] | — | 作業用スレッドで処理する Hook 名。省略時は空 |
| `capabilities` | string[] | — | 提供する機能の覚え書き（例: `"metadata-reader:image/*"`）。コアは読むだけで参照しないので、書いても動作に影響しない |
| [`provides`](#provides) | string[] | — | 他の Extension に公開する API 名 |
| [`dependsOn`](#dependson) | string[] | — | 依存する Extension の ID |
| [`group`](#group) | string | — | Extension 一覧でのグループ名（`/` 区切りでネスト可） |
| [`fileTypes`](#filetypes) | `Record<string, string[]>` | — | スキャン・監視の対象に加える拡張子 |
| [`fileSignatures`](#filesignatures) | `Record<string, string[]>` | — | ファイルの中身の先頭のバイトの宣言（書庫ハンドラ用）。省略時は空 |
| [`searchFilters`](#searchfilters) | object[] | — | メタデータを `<token>:<value>` で検索できるようにする宣言 |
| [`previewOverlay`](#previewoverlay) | `{ label: string, labelKey?: string }` | — | プレビューの四隅バッジを出す Extension であることの宣言 |
| [`metadataLabels`](#metadatalabels) | object | — | 右パネルに出すメタデータのキーの表示名 |
| [`panelStyle`](#panelstyle) | string | — | 右パネル・ビューアーの詳細パネルの、自分のセクションに当てる CSS ファイル |
| [`pages`](#pages) | object | — | Extension のページ（タブ・サイドパネル・モーダルに出す）の宣言 |
| [`locales`](#locales) | `Record<string, string>` | — | 翻訳ファイルのパス |
| [`settings`](#settings) | object | — | 設定スキーマ。コアが設定画面を自動生成する |
| [`mediaFilter`](#fields-for-skins) | object | — | **Skin 専用**。Skin のタブに自動で適用する絞り込み |
| [`layout`](#fields-for-skins) | object | — | **Skin 専用**。コアが Skin の外側に描くアイコンパネル・左パネル・右パネルの初期表示 |

## 各フィールドの詳細

### `id`

Extension を一意に識別する文字列です。コアは空でないことだけを検査します。同梱の Extension は小文字の英数字とハイフン（`archive-zip`）を基本に、`.` で区切った名前（`wd.tagger`）も使っています。

ID はデータの保存先やイベント名にも使われます。イベント名に使えない文字は `-` に置き換わるため、`wd.tagger` の進捗イベントは `ext:wd-tagger:progress` になります（[Native Runtime プロトコル](/reference/native-protocol#notifications-the-core-interprets)）。

### `version` / `minAppVersion` / `maxAppVersion`

| フィールド | 検証 |
|-----------|------|
| `version` | semver として読めること（`1.2.3`。試験版は `1.2.3-beta.1`）。版は semver の順で比べる（`1.2.3-beta.1` < `1.2.3` < `1.2.4`） |
| `minAppVersion` | 空でなく、semver として読めること。アプリのバージョンがこれより古いとインストールできない |
| `maxAppVersion` | 書いた場合は semver として読めること。アプリのバージョンがこれより新しいとインストールできない |

### `icon`

Extension 一覧と、その Extension が出した通知の出どころ（タイトルの先頭）に表示されるアイコンです。次のどちらかで書きます。

| 書き方 | 例 |
|--------|-----|
| インライン SVG の文字列 | `<svg viewBox="0 0 24 24">…</svg>` |
| Extension 内のファイルの相対パス（`.svg` / `.png`） | `"assets/icon.png"` |

- インライン SVG は `viewBox="0 0 24 24"` で、`width` / `height` を付けずに書きます
- ファイルで指定する場合、PNG は 128×128 程度をおすすめします。ファイルの上限は 64 KB です
- インストール先の外を指すパス（絶対パス・`..`）、`.svg` / `.png` 以外、存在しないファイル、64 KB を超えるファイルは、警告がログに出てアイコンなし（名前の頭文字）になります。`.wce` を作るときに、指定したファイルを入れ忘れないようにしてください
- `fill` / `stroke` に色を書けばその色のまま、`currentColor` にするとスキンのアクセント色で表示されます
- 表示前に無害化されます（`<script>` やイベント属性は落ちる。図形と `viewBox` / `fill` / `stroke` 系の属性は残る）

### `type`

コアが区別するのは `"skin"` かどうかだけです。`"skin"` なら Skin として扱われ、`.wce` は Skin 用のフォルダに置かれます。`"extension"` と `"plugin"` は同じ意味で、省略した場合も通常の Extension になります。

`"meta-pack"` と `"bundle"` は **Pack**（複数の Extension をまとめて入れるもの）です。Pack 自体は動かず、入れると中の Extension が入ります。`entry`・`permissions`・`hooks` などは書いても使われません。表示に使う `name` / `nameKey`・`description` / `descriptionKey`・`locales`・`icon`・`group` は Pack でも使われます（入れる前の確認や Extension 一覧の Pack の行に出ます）。

| `type` | 中身の書き方 |
|------|------|
| `"meta-pack"` | [`dependsOn`](#dependson) に Extension の ID を並べる。入れるときに一覧から取ってくる |
| `"bundle"` | `bundles` に `[{ "file": "bundles/<名前>.wce" }]` の形で、Pack の中の `.wce` の相対パスを並べる。`..` や絶対パスは使えない。バンドル Pack の中にバンドル Pack は入れられない |

作り方と配り方は [まとめて配る（Pack）](/develop/distribute#pack) を見てください。

### `entry` / `nativeEntry` / `runtime`

どのランタイムを起動するかは、`entry` と `nativeEntry` の有無で決まります。

| 構成 | `entry` | `nativeEntry` |
|------|:-------:|:-------------:|
| JS Extension | ✅ | — |
| Native Extension | — | ✅ |
| ハイブリッド Extension（JS で UI 登録、Native で重い処理） | ✅ | ✅ |

- `entry` は Extension のルートからの相対パスです。`"plugins/main.js"` と `{ "js": "plugins/main.js" }` のどちらの書き方でもかまいません
- `nativeEntry` は文字列、または OS 別のオブジェクト `{ "windows": "bin/windows/plugin.exe", "macos": "...", "linux": "..." }` で書きます。実行中の OS のキーが無ければ Native エントリが無いものとして扱われます。Native プロセスは最初の呼び出しのときに起動します（[Native Runtime プロトコル](/reference/native-protocol)）
- `runtime` は表示用で、起動の判定には使われません

### `permissions`

使う API に必要な権限名を並べます。インストール時に宣言どおりの権限が付与されます。権限名と対応する API は [権限一覧](/reference/permissions) を参照してください。

```json
"permissions": ["media:read", "metadata:write", "net:fetch:api.example.com"]
```

既知の権限名にも予約済みの権限名にも当てはまらない名前を書くと、警告がログと通知センターに出ます（インストールは止まりません）。

### `hooks`

`app.hooks.register` で購読する Hook 名を並べます。Hook 名は [Hook 一覧](/reference/hooks) を参照してください。

- 宣言は任意です。宣言しなくても Hook は登録できます
- `hooks` を 1 つ以上宣言している場合、宣言していない Hook を登録すると警告がログに出ます（登録自体は行われます）
- `app-started` / `locale-changed` / `settings-changed` と、自分の名前空間（`<id>:*` / `ext:<id>:*`。コンテキストメニューの `actionHook` など）は宣言しなくても警告されません
- 時間のかかる Hook は、[`workerHooks`](#workerhooks) にも書くと作業用スレッドで処理できます

### `workerHooks`

作業用スレッドで処理する Hook 名を並べます。

JS の Extension は 1 本のスレッドで Hook を順に処理します。そのため、重い Hook（ffmpeg を何度も呼ぶ生成など）を処理している間は、ほかの Hook（`selection-changed` など）が待たされます。`workerHooks` に書いた Hook は、同じスクリプトを動かすもう 1 つのランタイム（作業用スレッド）にだけ届くので、その間もほかの Hook を処理できます。

```json
"hooks": ["app-started", "contact-sheet:generate", "contact-sheet:generated"],
"workerHooks": ["contact-sheet:generate"]
```

- `workerHooks` に書いた Hook は、`hooks` にも書きます
- ここに書いていない Hook・`app-started`・[`app.thumb.registerThumbnailer`](/reference/api#app-thumb-registerthumbnailer) のサムネイラー・[`app.ext.provide`](/reference/api#app-ext-provide) の API は、本体のスレッドだけで動きます
- **2 つのランタイムは変数を共有しません**。本体のスレッドの状態が要るときは、コアの Hook（例: [`contact-sheet:generated`](/reference/hooks#hook-contact-sheet-generated)）や `app.storage` で受け渡します
- スクリプトは作業用スレッドでも最初から実行されます。一度だけしたい処理（メニューやパネルの登録など）は [`app.runtime.isWorker()`](/reference/api#app-runtime-isworker) で飛ばします

```js
if (!app.runtime.isWorker()) {
  // 本体のスレッドでだけ行う登録
  app.ui.addContextMenuItem({ label: app.i18n.t('menu.generate'), actionHook: 'my-ext:generate' })
}
```

### `provides`

他の Extension から [`app.ext.call`](/reference/api#app-ext-call) で呼べる API の名前を並べます。

| 提供元 | 実装方法 |
|--------|---------|
| JS | JS で [`app.ext.provide(api, handler)`](/reference/api#app-ext-provide) を呼ぶ。`provides` に宣言していない名前は登録されず、警告がログに出る |
| Native | 宣言するだけで登録される。API 名がそのまま JSON-RPC の `method` として Native に届く |
| ハイブリッド | 同じ名前を JS で `provide` すると JS が優先される |

同じ API 名を別の Extension がすでに提供している場合は、先に登録した側が使われ、後の側は警告とともに登録されません。

```json
"provides": ["tagger:wd.info", "tagger:wd.tag", "wd.tagger.models"]
```

API 名は自由に決められますが、コアやほかの Extension が名前で探して呼ぶ、決まった形の契約もあります。

| API 名 | 役割 | 契約 |
|--------|------|------|
| `ai-provider:<id>.*` | ai-chat に AI を提供する | [Extension 間の呼び出し](/develop/extension-calls) の「既存の契約」 |
| `tagger:<id>.*` | ai-tagger に画像のタグ推定を提供する | 同上 |
| `player:<id>.info` / `.open` / `.command` / `.state` / `.close` | アプリの中で再生できない形式の動画の再生を引き受ける | [動画の再生を引き受ける Extension](/reference/native-protocol#player-contract) |

使い方は [Extension 間の呼び出し](/develop/extension-calls) を参照してください。

### `dependsOn`

この Extension が前提とする Extension の ID を並べます。メタ Pack（[`type`](#type) が `"meta-pack"`）では、その Pack が入れる Extension の ID です。

- 起動時や有効化のとき、依存先が未インストールまたは無効なら、警告がログと通知センターに出ます。依存元を自動で無効にすることはありません
- Extension 一覧では、依存先を本体、依存元を子として親子で表示します
- バージョン範囲の指定はできません（ID のみ）

```json
"dependsOn": ["ai-tagger"]
```

`group` との違いや、本体と子の関係は [Extension 間の呼び出し](/develop/extension-calls#depends-on) を参照してください。

### `group`

Extension 一覧で、同じ `group` の Extension をまとめて折りたたみ表示します。`"web-bookmark/youtube"` のように `/` で区切るとネストできます。機能には影響しない表示用の値です。

manifest の値はインストール時の初期値です。ユーザーが一覧からグループを変更した場合は、その値が優先され、Extension を更新しても上書きされません。

### `fileTypes`

スキャン・ファイル監視の対象に加える拡張子を、メディア種別ごとに宣言します。

```json
"fileTypes": {
  "image": ["avif"],
  "archive": ["zip", "cbz"]
}
```

- キーはメディア種別（`"image"` / `"video"` / `"archive"` など）、値はドットなし・小文字の拡張子の配列です
- コアがもともと扱う拡張子は上書きできません
- `archive` に拡張子を宣言し、`nativeEntry` を持つ Extension は、その形式の **書庫ハンドラ** になります（[書庫ハンドラの契約](/reference/native-protocol#archive-handler-contract)）
- 書庫ハンドラは、[`fileSignatures`](#filesignatures) も宣言してください。拡張子と中身が違う書庫（拡張子が `.zip` で中身が RAR など）も、中身に合うハンドラで読めるようになります

### `fileSignatures`

ファイルの中身の先頭のバイトを、メディア種別ごとに宣言します。今は `archive`（書庫ハンドラ）だけが使います。

```json
"fileTypes": { "archive": ["rar", "cbr"] },
"fileSignatures": { "archive": ["526172211A07"] }
```

- キーはメディア種別（今は `"archive"` だけ）、値は先頭のバイトを 16 進で書いた文字列の配列です。ファイルの先頭（オフセット 0）からの前方一致で比べます。空白は無視され、大文字小文字は問いません
- コアは書庫を開くとき、先頭の 16 バイトがここに合う Extension を先に選びます。合うものが無いとき・ファイルを読めないときは、[`fileTypes`](#filetypes) の拡張子で選びます
- 公式の書庫ハンドラの宣言: archive-zip は `504B0304` / `504B0506` / `504B0708`、archive-rar は `526172211A07`（RAR 4 と 5 に共通）、archive-7z は `377ABCAF271C`

### `searchFilters`

[`app.metadata.set`](/reference/api#app-metadata-set) で保存した値を、検索欄で `<token>:<value>` と書いて絞り込めるようにします。

| フィールド | 型 | 必須 | 説明 |
|-----------|----|:----:|------|
| `token` | string | ✅ | 検索で使う語（例: `eval` → `eval:positive`）。英数字・`_`・`-` のみ |
| `key` | string | ✅ | メタデータのキー。自分の Extension の名前空間に自動で限定されるので、名前空間は書かない |
| `label` | string | — | 検索候補に出す表示名 |
| `labelKey` | string | — | `label` の翻訳キー。自分の `locales` から表示言語の訳を引く。訳が無ければ `label` を出す（[多言語対応](/develop/i18n#manifest-text)） |
| `valueSource` | string | — | 値の候補の出し方。省略時は保存済みのメタデータの値。`"siteBadges"` にすると、`app.webBookmark.registerSite` で登録されたサイト名を全部候補にする（ブックマークがまだ無いサイトも出す） |
| `match` | string | — | 引き方。省略時は値が一致するもの。`"exists"` にすると値を見ず、そのキーの記録があるか（`<token>:has`）・無いか（`<token>:none`）で引く。値の候補は `has` / `none` |

```json
"searchFilters": [
  { "token": "eval", "key": "evaluation", "label": "評価", "labelKey": "myExt.searchFilters.eval" }
]
```

`token` には次の制約があります。違反するとインストールできません。

- 空にできない（`key` も同様）
- 英数字・`_`・`-` 以外の文字は使えない
- コアの予約語は使えない: `tag` `type` `date` `rating` `library` `folder` `or` `and` `not` `ext` `filename` `path` `memo` `size` `created` `added` `mtime` `last_viewed` `view_count` `prompt` `negative` `model` `thumb` `queue` `dir`
- 同じ manifest の中で重複できない（大文字小文字は区別しない）

他の Extension と同じ `token` を宣言することはできます。そのときは、検索がどの Extension の値でも引きます（OR）。検索の候補にも 1 つにまとまって出て、宣言している Extension の名前が並びます。`key` は Extension ごとに違ってもかまいません。

`match: "exists"` は、「作ってある・まだ無い」のように、記録の有無で探したいときに使います。値は何でもよいので、作ったときに `app.metadata.set(mediaId, "<key>", "1")` のように書き、消したときに `app.metadata.remove` で外します。キーを `_` で始めると、右パネルなどの画面には出ません。

```json
"searchFilters": [
  { "token": "made", "key": "_made", "match": "exists", "label": "作ってあるか", "labelKey": "myExt.searchFilters.made" }
]
```

宣言した絞り込みは、検索欄を押したときの一覧の「拡張機能」の欄に並び（コアの Extension のものは上の欄）、利用者は 設定 → 検索 で出す / 隠すと並びを変えられます。Extension を入れる・外す・有効 / 無効を切り替えると、すぐ反映されます。

Web サイトのアダプターは、`site:` を `token` `site`・`key` `site`・`valueSource: "siteBadges"` で宣言し、バッジと同じ名前を値に書く決まりにしています（[Web サイトに対応する](/develop/web-sites#rules)）。

### `previewOverlay`

[`app.ui.setPreviewOverlay`](/reference/api#app-ui-setpreviewoverlay) でプレビューの四隅にバッジを出す Extension であることを宣言します。`label` は、設定画面のバッジ表示順の一覧に表示される名前です。`labelKey` に翻訳キーを書くと、自分の `locales` から表示言語の訳を出します（訳が無ければ `label`）。

```json
"previewOverlay": { "label": "クイック評価", "labelKey": "quickFlag.previewOverlay.label" }
```

### `metadataLabels`

[`app.metadata.set`](/reference/api#app-metadata-set) で保存したメタデータは、右パネル・ビューアーの詳細パネルに `キー: 値` の形で出ます。`metadataLabels` を書くと、キーの代わりに表示名を出せます。

```json
"metadataLabels": {
  "author":    { "label": "投稿者", "labelKey": "myExt.metadata.author" },
  "published": { "label": "投稿日", "labelKey": "myExt.metadata.published" }
}
```

- `labelKey` はその Extension の `locales` の翻訳キーで、表示言語の訳を出します（訳が無ければ `label`）
- 書いた順に並びます。書いていないキーは、その後ろにキーのまま出ます
- キーは英語にしておくのがおすすめです。キーは検索（`searchFilters` の `key`）にも使うデータなので、表示言語で変えられません。表示はここで言語に合わせます
- `_` で始まるキーは、右パネル・ビューアーの詳細パネルに出ません（`metadataLabels` に書いても出ません）。画面に出さない内部用の値は、キーを `_` で始めてください。キーの名前を変えるときは、[`app.metadata.renameAll`](/reference/api#app-metadata-renameall) で保存済みの値を引き継げます

数の値は、数字のまま保存して、`format` で出し方を決めます。表示言語の書き方に合わせて整形されます。

```json
"metadataLabels": {
  "views": {
    "label": "再生数", "labelKey": "myExt.metadata.views",
    "format": { "setting": "views_format" },
    "value": "{value} 回", "valueKey": "myExt.metadata.viewsValue"
  }
}
```

| `format` | 出し方 |
|---|---|
| `"number"` | すべての桁（日本語・英語とも 450,123,456） |
| `"compactNumber"` | 短い形（日本語 4.5億・英語 450M） |
| `{ "setting": "<設定のキー>" }` | その Extension の設定（[`settings`](#settings)）の値で選ぶ。値は `"number"` か `"compactNumber"`。保存が無ければ `default` |

- `value` / `valueKey` は値の書き方です。`{value}` が整形した値に置き換わります（例: 日本語 `"{value} 回"`・英語 `"{value} views"`）
- 数字として読めない値は、そのまま出します
- 形は保存する値に入れないでください（`"4.5億回"` のように保存しない）。数字で保存しておけば、設定や表示言語を切り替えたときに、保存済みの値を書き直さずに表示が変わります

### `panelStyle`

右パネル・ビューアーの詳細パネルに出す自分のセクション（`metadata-panel` Hook で返した HTML と、`app.metadata.set(..., { isHtml: true })` で保存した HTML）に当てる CSS ファイルを、Extension 内の相対パスで指定します。

```json
"panelStyle": "panel.css"
```

- コアは描画のたびにこのファイルを読み、自分のセクションの中だけに当てます（他の Extension やアプリの画面には漏れません）
- 宣言すると、保存済みの HTML の中の `<style>` は無視されます。CSS を直して再インストールするだけで、すでに保存したメディアの表示も変わります（再スキャンは不要です）
- インストール先の中の `.css` だけを指定できます。上限は 64 KB です。パスが不正・ファイルが無い・上限を超えるときは警告がログに出て無視され、保存済みの HTML の `<style>` で描かれます

書き方と色の指定は [データの保存](/develop/data-storage#panel-style) を参照してください。

### `pages`

Extension が自分のページを開くための宣言です。ページは、タブのほか、サイドパネルとモーダルにも出せます。キーがページ ID、値がページを構成するファイルです。

```json
"pages": {
  "main": { "html": "pages/main.html", "js": "pages/main.js", "css": "pages/main.css", "title": "My Page" }
}
```

| フィールド | 必須 | 説明 |
|-----------|:----:|------|
| `html` | ✅ | ページの本文（`<body>` の中身）。`<script>` は動かないので、JS は `js` に書く |
| `js` | — | ページで実行する JS |
| `css` | — | ページに当てる CSS |
| `title` | — | タブ・モーダルの見出し。省略時は Extension の `name` |

- パスは Extension 内の相対パスだけです。各ファイルの上限は 2 MB です。ファイルはページを開くときに読み込まれ、読めないときはタブにエラーが表示されます
- タブでは、[`app.tabs.openPage`](/reference/api#app-tabs-openpage) か、`page` を指定した [`app.ui.registerNavItem`](/reference/api#app-ui-registernavitem) で開きます
- サイドパネルには [`app.ui.registerSidePanel({ id, page })`](/reference/api#app-ui-registersidepanel)、モーダルには [`app.ui.showModal({ page })`](/reference/api#app-ui-showmodal) で出します。どちらも、宣言の無いページを渡すとエラーになります

ページの中の書き方は [ページタブ](/develop/ui#page-tabs) と [ページをサイドパネル・モーダルに出す](/develop/ui#page-hosts) を参照してください。

### `locales`

言語コードと翻訳ファイル（JSON）のパスの組です。コアは JS を起動する前（アプリ起動時・有効化時・インストール直後）にファイルを読み込み、翻訳に取り込みます。ファイルが無い・JSON として読めない場合は警告をログに出し、Extension はそのまま起動します。

```json
"locales": { "ja": "locales/ja.json", "en": "locales/en.json" }
```

JS Extension 以外（翻訳だけの Extension など）でも読み込まれます。ページタブ（`wcPage.t`）と Skin（`t()` / `api.i18n.t()`）には、表示言語のファイル（無ければ `ja` → `en` の順）が渡されます。翻訳ファイルの書き方は [多言語対応](/develop/i18n) を参照してください。

### `settings`

設定項目を宣言すると、コアが設定画面を自動で作ります（Extension は設定画面、Skin はスキン一覧の歯車から開くパネル）。キーが設定名、値がスキーマです。

```json
"settings": {
  "threshold": { "type": "number", "label": "しきい値", "min": 0, "max": 1, "step": 0.05, "default": 0.35 },
  "api_key":   { "type": "secret", "label": "API キー", "default": "", "placeholder": "sk-..." }
}
```

#### 共通フィールド

| フィールド | 必須 | 説明 |
|-----------|:----:|------|
| `type` | ✅ | 設定の種類（下表） |
| `label` | ✅ | 表示するラベル |
| `default` | `info` 以外は ✅ | 設定画面での初期値 |
| `description` | — | 補足説明。すべての `type` でラベルの下に表示される |
| `labelKey` / `descriptionKey` / `placeholderKey` | — | `label` / `description` / `placeholder` の翻訳キー（下記） |

#### 文言の翻訳 {#settings-translation}

`label` / `description` / `placeholder` の横に `labelKey` / `descriptionKey` / `placeholderKey` を書くと、コアが自分の `locales` から表示言語の訳を引いて出します。表示言語の訳が無いときは、書いてある文言（`label` など）をそのまま出します。選択肢の名前も同じように訳せます。

| 対象 | 書き方 |
|------|--------|
| 設定項目 | `{ "label": "…", "labelKey": "…", "description": "…", "descriptionKey": "…" }` |
| `select` などの選択肢 | `{ "value": 480, "label": "中", "labelKey": "…" }`（文字列だけの選択肢は訳せない） |
| Skin の `theme` の選択肢 | `{ "night": { "label": "ナイト", "labelKey": "…", "vars": { … } } }` |

```json
"thumb_size": {
  "type": "select",
  "label": "サムネイルサイズ",
  "labelKey": "myExt.settings.thumbSize.label",
  "default": 480,
  "options": [
    { "value": 240, "label": "小", "labelKey": "myExt.settings.thumbSize.small" },
    { "value": 480, "label": "中", "labelKey": "myExt.settings.thumbSize.medium" }
  ]
}
```

訳すのは表示だけで、保存される値（`value`）は変わりません。翻訳ファイルの書き方は [多言語対応](/develop/i18n#manifest-text) を参照してください。

#### Extension で使える `type`

| `type` | UI | 追加フィールド |
|--------|----|---------------|
| `boolean` | トグルスイッチ | — |
| `number` | 数値入力。`min` と `max` を両方書くとスライダー付き | `min` / `max` / `step`（既定 1） / `placeholder` |
| `select` | 4 択以下はセグメントボタン、5 択以上はドロップダウン | `options`（`string[]` または `{ label, value, labelKey? }[]`） / `display`（`"auto"`（既定） / `"segment"` / `"select"`） |
| `select` + `optionsFrom` | 選択肢を provides API から取得するドロップダウン | `optionsFrom`（下記） / `placeholder` |
| `color` | カラーピッカー | — |
| `string` | 1 行のテキスト入力 | `placeholder` |
| `textarea` | 複数行のテキスト入力 | `placeholder` |
| `path` | テキスト入力 + ファイル選択ボタン | `placeholder` / `filter`（ファイル選択の拡張子フィルター。例: `"exe"`） |
| `path_dir` | テキスト入力 + フォルダ選択ボタン | `placeholder` |
| `secret` | マスク入力（API キーなどの機密値） | `placeholder` |
| `info` | 読み取り専用の説明文（折りたたみ表示）。値を持たず保存もされない | `text`（本文） / `i18nKey`（本文の翻訳キー。`text` より優先） / `collapsible`（既定 `true`） |

`toggle` は `boolean` の別名で、Extension でも Skin でも使えます（表示・保存値は同じ）。

#### `optionsFrom`

`select` に `optionsFrom` を付けると、コアが provides の API を呼び、戻り値から選択肢を作ります。自分の API でも他の Extension の API でもかまいません。

| フィールド | 既定 | 説明 |
|-----------|------|------|
| `api` | — | 呼び出す provides の API 名 |
| `path` | 戻り値そのもの | 戻り値の中で配列が入っているキー（例: `"models"`） |
| `value` | `"id"` | 各要素の値のキー。要素が文字列ならその文字列 |
| `label` | `"label"` | 各要素の表示名のキー。無ければ値を表示 |
| `allowCustom` | `true` | `false` にすると手入力に切り替えない（一覧に無い値は選ばせない。取得に失敗したらエラーだけ出す） |
| `import` | — | `{ api, extensions?, multiple? }`。横に「参照…」を出す。コアがファイルを選ばせ（`extensions` で拡張子を絞る・`multiple` で複数）、`api` に `{ paths: string[] }` を渡す。Extension はファイルを自分の置き場に写すなどして選択肢に足し、`{ id }` を返す。コアは選択肢を読み直して `id` を選ぶ |
| `remove` | — | `{ api }`。選択肢の要素に `removable: true` があり、それを選んでいるときに「削除」を出す。確認のあと `api` に `{ id }` を渡し、値を設定の `default` に戻して読み直す |

```json
"model": {
  "type": "select",
  "label": "使用するモデル",
  "default": "wd-vit-tagger-v3",
  "optionsFrom": { "api": "wd.tagger.models", "path": "models", "value": "id", "label": "label" }
}
```

選択肢を取得できないとき（API キーが未設定、オフラインなど）は手入力に切り替わるので、設定自体はいつでもできます（`allowCustom: false` のときを除く）。値が空のときと「削除」のあとは、設定の `default` を選んでいるものとして見せます。

#### `secret`

- 入力した値は OS のキーストア（Windows の資格情報マネージャーなど）にプロファイル・Extension ごとに保存され、設定の保存先には `"__secret__"` という目印だけが残ります。設定のエクスポートやバックアップにも実際の値は含まれません
- JS からは [`app.settings.get`](/reference/api#app-settings-get) / `app.settings.getAll` で実際の値を読めます（権限不要）。`keychain:read` 権限があれば `app.keychain.get(key)` でも同じ値を読めます
- 空にして保存するとキーストアからも消えます。アンインストール時にも消えます
- `default` は空文字にしてください

#### Skin で使える `type` {#type-values-for-skins}

| `type` | UI | 追加フィールド |
|--------|----|---------------|
| `boolean` / `toggle` | トグルスイッチ（`toggle` は `boolean` の別名） | — |
| `number` | Extension と同じ | `min` / `max` / `step` / `placeholder` |
| `select` | Extension と同じ | `options` / `display` |
| `string` | 1 行のテキスト入力。確定（Enter・欄を離れる）で保存する | `placeholder` |
| `color` | カラーピッカー | `css_var`（変更が即座に反映される CSS カスタムプロパティ名） |
| `theme` | テーマのカードから選ぶ。選ぶと CSS カスタムプロパティを一括で上書きする | `options`（キーがテーマ ID、値が `{ label, labelKey?, vars }`） |
| `select_or_input` | プリセットのボタン + 数値入力 | `options`（`{ label, value: number }[]`） / `min` / `max` |

#### 設定値の読み取り

- 値は [`app.settings.get(key)`](/reference/api#app-settings-get) / `app.settings.getAll()` で読みます
- ユーザーが一度も保存していない設定は、スキーマの `default` が返ります（`default` が無い項目は `null`）。`null` を既定値で補う書き方も引き続き動きます
- 変更を受け取るには `app.settings.onChange(handler)` か [`settings-changed`](/reference/hooks#hook-settings-changed) Hook を使います

```js
var v = app.settings.get('threshold')
var threshold = v == null ? 0.35 : v
```

### Skin 用フィールド {#fields-for-skins}

Skin の manifest は `"type": "skin"` を付けます。Skin の JS・CSS・テンプレートは manifest で指定せず、決まったフォルダ構成で置きます（[Skin の作り方](/develop/skins)）。

| フィールド | 説明 |
|-----------|------|
| `type` | `"skin"` |
| `settings` | Skin の設定スキーマ（[Skin で使える `type`](#type-values-for-skins)） |
| `mediaFilter` | Skin のタブに自動で適用する絞り込み。`{ "mediaType": ... }` の形で、値は種別の文字列か配列（配列は OR）。特別な値 `"has_video"` は、ローカル動画と、動画の長さが取れた Web ブックマークを対象にする（`api.media.search()` でも同じ結果になる） |
| `dependsOn` | 依存する Extension。未インストールまたは無効なものがあると、Skin を読み込んだときに通知センターに警告が出る |
| `layout` | コアが Skin の外側に描くアイコンパネル・左パネル・右パネルの初期表示。`{ "iconRail": bool, "leftPanel": bool, "rightPanel": bool }`。省略時は `iconRail: true, leftPanel: true, rightPanel: false`。実行時は `api.layout` で切り替える。`iconRail` は利用者が設定 → スキン で Skin ごとに選び直せる（[アイコンパネルの出し方](/develop/skins#アイコンパネルの出し方)）。`rightPanel: false` だと右パネル自体が置かれず、`api.panel.setMedia` を呼んでも何も出ない（右パネルを使う Skin は `true` にする。中身が無いうちは閉じている） |
| `locales` | Skin の UI 文字列の翻訳ファイル（書き方は [`locales`](#locales) と同じ）。表示言語のファイルが Skin に渡され、`layout.html` の `t()` と `setup.js` の `api.i18n.t()` で引ける |

```json
"mediaFilter": { "mediaType": "archive" }
```

## 検証ルール

| タイミング | 検査内容 | 結果 |
|-----------|---------|------|
| インストール時 | `id` / `name` / `version` / `minAppVersion` が空でない | 満たさなければインストールできない |
| インストール時 | `version` / `minAppVersion` / `maxAppVersion` が semver で、アプリのバージョンが範囲内 | 満たさなければインストールできない |
| インストール時 | `searchFilters` の `token` / `key` の制約（[`searchFilters`](#searchfilters)） | 満たさなければインストールできない |
| インストール時・起動時・有効化時 | `permissions` に未知の権限名が無い | 警告（ログ。起動時・有効化時は通知センターにも）。インストールは止まらず、未知の権限は何も許可しない |
| JS の読み込み時 | `hooks` に宣言していない Hook を登録していない（`hooks` を宣言している場合のみ） | 警告（ログ） |
| JS の読み込み時 | `app.ext.provide` した名前が `provides` に宣言されている | 宣言されていない名前は登録されず、警告（ログ） |
| 起動時・有効化時 | `dependsOn` の Extension がインストール済みで有効 | 警告（ログと通知センター） |
| JS の読み込み前 | `locales` のファイルが読めて JSON として正しい | 読めないファイルは警告（ログ）してスキップ |
| Extension 一覧の表示時 | `icon` のファイル指定が、インストール先の中の 64 KB 以下の `.svg` / `.png` で、ファイルがある | 警告（ログ）してアイコンなし（頭文字）で表示 |
| 右パネルの描画時 | `panelStyle` が、インストール先の中の 64 KB 以下の `.css` で、ファイルがある | 警告（ログ）して無視。保存済みの HTML の `<style>` で描く |
| ページを開くとき | `app.tabs.openPage` に渡したページが `pages` に宣言されている | 宣言されていなければ `app.tabs.openPage` がエラー |
| ページの読み込み時 | `pages` のファイルがインストール先の中にあり、2 MB 以下 | タブにエラーを表示して、ページは描かれない |

## 全体例

JS と Native を併せ持つハイブリッド Extension の例です。

```json
{
  "id": "my-tagger",
  "name": "My Tagger",
  "description": "ローカルのモデルで画像にタグを提案します。",
  "author": "Your Name",
  "version": "1.0.0",
  "minAppVersion": "0.1.0",
  "type": "extension",
  "runtime": "hybrid",
  "permissions": ["media:read", "tags:write", "metadata:write"],
  "hooks": ["media-indexed"],
  "provides": ["tagger:my.info", "tagger:my.tag", "my-tagger.models"],
  "dependsOn": ["ai-tagger"],
  "entry": { "js": "plugins/main.js" },
  "nativeEntry": { "windows": "bin/windows/plugin.exe" },
  "locales": { "ja": "locales/ja.json", "en": "locales/en.json" },
  "group": "ai-tagger",
  "searchFilters": [
    { "token": "mytag", "key": "status", "label": "My Tagger" }
  ],
  "settings": {
    "about": {
      "type": "info",
      "label": "このモデルについて",
      "i18nKey": "myTagger.about"
    },
    "model": {
      "type": "select",
      "label": "モデル",
      "default": "base",
      "optionsFrom": { "api": "my-tagger.models", "path": "models" }
    },
    "threshold": {
      "type": "number",
      "label": "しきい値",
      "min": 0,
      "max": 1,
      "step": 0.05,
      "default": 0.35
    },
    "auto_run": {
      "type": "boolean",
      "label": "取り込み時に自動で実行する",
      "default": false
    }
  },
  "icon": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><circle cx=\"12\" cy=\"12\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/></svg>"
}
```
