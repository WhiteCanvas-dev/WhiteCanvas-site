# データの保存

Extension がデータを保存する場所は、用途によって分かれています。

| 保存先 | 単位 | 主な用途 | 権限 |
|-------|------|---------|------|
| [メタデータ](#メタデータ)（`app.metadata`） | メディアごとのキーと値 | 処理済みフラグ・評価・右パネルに出す HTML | 書き込みに `metadata:write`（読み取りは不要） |
| [ストレージ](#ストレージ)（`app.storage`） | Extension ごとのキーと値 | 最後に使った状態・キャッシュ・内部の管理情報 | 不要 |
| [設定](#設定)（manifest の `settings`） | Extension ごとの設定値 | ユーザーが設定画面で変える値 | 不要 |
| [機密情報](#機密情報)（`type: "secret"` / `app.keychain`） | Extension ごとの値 | API キー・トークン | `app.keychain` を直接使うときのみ必要 |
| [Native の `dataDir`](#native-の-datadir) | ファイル | モデル・大きなキャッシュ | 不要 |

## 選び方

```text
ユーザーが設定画面で変える値？
  └─ YES → 設定（settings）。API キーなどは type: "secret"
メディア 1 件ごとに持つ値？
  ├─ YES → メタデータ（app.metadata）
  │         検索で絞り込みたい → manifest の searchFilters も宣言
  │         右パネルに表示したい → isHtml: true で保存
  └─ NO  → Extension 全体で 1 つの値 → ストレージ（app.storage）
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
```

- 値は文字列で保存されます。数値や真偽値も文字列になります。
- キーは `snake_case` を推奨します。
- Extension をアンインストールすると、その Extension のメタデータはすべて削除されます。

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

他の Extension と同じ `token` を宣言することはできます。そのときは、検索がどの Extension の値でも引きます（候補にも 1 つにまとまって出ます）。Web サイトのアダプターが共有する `site:` の決まりは [Web サイトに対応する](/develop/web-sites#rules) を参照してください。

### 右パネルに表示する（`isHtml: true`） {#right-panel}

::: tip
ここで保存した HTML は表示前に無害化されます（`<script>` やイベント属性は落ち、`<style>` と `data-*` は残る）。クリックは `preview-action` Hook で受け取ります。
:::

`{ isHtml: true }` を付けて保存した値は、右パネルとビューアーの詳細パネルに、Extension ごとのセクションとして HTML で表示されます。セクションの見出しは manifest の `name` です。

```js
app.metadata.set(mediaId, 'summary_panel',
  '<div class="my-panel"><p>解析済み</p></div>',
  { isHtml: true });
```

- 見た目は manifest の `panelStyle` で CSS ファイルとして持たせるのがおすすめです（[下記](#panel-style)）。HTML の中に `<style>` を書いても、そのセクションの中だけに適用されます（他の Extension やアプリの画面には漏れません）。
- `data-action` 属性を付けた要素をクリックすると `preview-action` Hook が発火します。payload は `{ extensionId, mediaId, action, ... }` で、`mediaId` は押された欄のメディアです。Hook の処理が終わるとアプリが右パネルを読み直すので、Hook の中で `app.metadata.set` した値はすぐ表示に出ます。
- 保存した HTML は、表示言語を切り替えても変わりません。文言は言語ごとに入れておき、CSS の `:lang()` で出し分けます（アプリが `<html lang>` を表示言語にそろえます）。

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

## ストレージ

`app.storage` は Extension ごとの「キー → 文字列」の保存先です。メディアに結び付かない値を置きます。権限は不要です。

```js
app.storage.set('last_run_at', new Date().toISOString());
var last = app.storage.get('last_run_at');   // 無ければ null
app.storage.remove('last_run_at');
```

- 値は文字列で保存されます。オブジェクトは `JSON.stringify` してから保存します。
- 同じ ID の Skin が使う `api.storage` と同じ領域です。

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
// 自分の設定値（常に最新）。ユーザーがまだ保存していなければ null（default は返らない）
var text = app.settings.get('badge_text');
if (text == null) text = 'Hello!';            // default と同じ値で補う
var all = app.settings.getAll();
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

各項目は `type`・`label`・`default` を持ち、`description` で補足説明を付けられます。`default` は設定画面の初期表示に使われますが、`app.settings.get()` はユーザーが一度も保存していない項目に対して `null` を返します。JS 側でも同じ既定値で補ってください。`label` などを表示言語に合わせるには、横に `labelKey` などの翻訳キーを書きます（[多言語対応](/develop/i18n#manifest-text)）。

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

## Native の `dataDir`

Native Runtime の Extension には、起動時の `initialize` で `dataDir`（`<プロファイル>/ext-data/<Extension の ID>/`）が渡されます。このフォルダは Extension を更新しても、アンインストールしても消えません。ダウンロードしたモデルや大きなキャッシュはここに置きます（参考実装: `wd.tagger`）。

JS の Extension からファイルを直接読み書きする API はありません。ファイルが必要な処理は Native（または Hybrid）で行ってください。

::: info 独自テーブル（`db:schema`）について
設計上は、Extension が DB に専用テーブルを作れる `db:schema` 権限が予約されていますが、現在は対応する API がありません。型付きの値で検索したいなどの要件があっても、今はメタデータ（`searchFilters`）とストレージを使ってください。
:::

## 関連ページ

- [JS API 一覧](/reference/api#app-metadata-set) — `app.metadata` / `app.storage` / `app.settings` / `app.keychain`
- [manifest.json リファレンス](/reference/manifest) — `settings`・`searchFilters`
- [権限一覧](/reference/permissions)
