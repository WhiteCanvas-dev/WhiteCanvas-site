# 画面に機能を足す

Extension はコアの画面に、メニュー・パネル・タブ・通知などを足せます。このページでは、使える仕組みの選び方と、アイコンパネルのナビ項目・ページタブ・通知の書き方を説明します。

個々の API の引数と戻り値は [JS API 一覧](/reference/api) を参照してください。

## 使える仕組み

| 置き場所 | 向いている用途 | 使う仕組み |
|---------|--------------|-----------|
| 右クリックメニュー | 選んだメディアに対する操作 | [`app.ui.addContextMenuItem`](/reference/api#app-ui-addcontextmenuitem) |
| 左のサイドパネル | 一覧の横に常に出しておく小さな UI（ツリー・チャットなど） | [ナビ項目](#nav-items) + [`app.ui.registerSidePanel`](/reference/api#app-ui-registersidepanel) / `setSidePanelHtml` |
| モーダル | 確認・入力をその場で受け取る | [`app.ui.showModal`](/reference/api#app-ui-showmodal) |
| 右パネル・ビューアーの詳細パネル | メディアごとの情報を出す | `metadata-panel` Hook で返す。小さな HTML は `app.metadata.set(..., { isHtml: true })` で保存（[データの保存](/develop/data-storage#right-panel)） |
| プレビューの四隅 | 状態を表すバッジ | [`app.ui.setPreviewOverlay`](/reference/api#app-ui-setpreviewoverlay) |
| ページタブ | 幅と高さが要る画面（一覧を並べて見比べる・結果を表で見る など） | [ページタブ](#page-tabs) |
| 通知センター | 時間のかかる処理の進み具合と結果 | [通知](#notifications) |

サイドパネル・モーダル・右パネルの HTML は無害化され、スクリプトは動きません（操作は Hook で受け取ります）。Extension の JS を画面の中で動かしたいときはページタブを使います。

## ナビ項目 {#nav-items}

[`app.ui.registerNavItem`](/reference/api#app-ui-registernavitem) は、左端のアイコンパネルにアイコンを足します。クリックしたときの動きは登録内容で決まります。

| 登録内容 | クリックしたとき |
|---------|----------------|
| `page` を指定 | manifest の `pages` のそのページをタブで開く |
| `page` を指定しない | 同じ `id` で [`app.ui.registerSidePanel`](/reference/api#app-ui-registersidepanel) したサイドパネルを開閉する |

```js
app.hooks.register('app-started', function () {
  app.ui.registerNavItem({ id: 'my-page', icon: '<svg viewBox="0 0 24 24">…</svg>', tooltip: 'My Page', page: 'main' });
});
```

アイコンパネルでの見え方はユーザーが決めます。Extension から並び順や置き場所を変えることはできません。

- **入りきらない項目**: アイコンパネルの高さに入りきらない項目は、一番下の「…」のメニューに畳まれます
- **隠す**: ユーザーは項目を右クリックして隠せます。隠した項目も「…」のメニューから開けて、元に戻せます
- **検索バーの横に移す**: 押したらその場で何かが起きる項目（`page` を指定した項目など）は、ユーザーが右クリックで検索バーの横に移せます。サイドパネルを開く項目は移せません。どちらに当たるかはコアが登録内容から判断するので、Extension 側で宣言するものはありません

## ページタブ {#page-tabs}

ページタブは、Extension が自分のページをメディアの一覧と同じタブとして開く仕組みです。サイドパネルやモーダルでは狭すぎる画面に使います。

### 宣言して開く

manifest の [`pages`](/reference/manifest#pages) にページを宣言します。

```json
{
  "id": "my-ext",
  "entry": "plugins/main.js",
  "permissions": ["media:read"],
  "provides": ["myExt.list"],
  "pages": {
    "main": { "html": "pages/main.html", "js": "pages/main.js", "css": "pages/main.css", "title": "My Page" }
  }
}
```

開き方は 2 つあります。

| 開き方 | 書き方 |
|-------|--------|
| ナビ項目のクリック | `app.ui.registerNavItem({ id, icon, tooltip, page: 'main' })` |
| Extension の JS から | [`app.tabs.openPage('main', { title?, params? })`](/reference/api#app-tabs-openpage) |

- 同じページのタブがすでにあれば、新しく開かずにそのタブを前に出し、`params` だけを渡し直します
- タブの見出しは、`openPage` の `title` → manifest の `title` → Extension の `name` の順に決まります。ページから `wcPage.setTitle()` で変えることもできます
- ページタブはアプリを再起動すると復元されません。残したい状態は、Extension 側で `app.storage` などに保存してください

### ページの中で動くもの

ページは Skin と同じく、アプリの画面から切り離された sandbox iframe の中で描かれます。サイドパネルなどの HTML と違ってページの JS は動きますが、次の制約があります。

| できないこと | 代わりの方法 |
|------------|------------|
| コアの API を直接呼ぶ（検索・ハッシュ計算・削除など） | Extension 本体（`plugins/main.js`）で処理を `app.ext.provide` で公開し、ページから `wcPage.call` で呼ぶ。本体は自分の権限で処理する |
| 他の Extension の API を呼ぶ | 呼べません。`wcPage.call` で呼べるのは、そのページの Extension 自身が `provides` で公開した API だけです |
| 外部やアプリへの通信（`fetch` など） | できません。通信が必要な処理は Extension 本体で行います |
| HTML の中の `<script>`、`onclick` などのインライン属性 | JS は manifest の `js` に書き、イベントは `addEventListener` で付けます |
| アプリの画面（親のページ）の DOM に触れる | できません |

ページで使える画像は、サムネイル（`wcPage.thumbUrl`）と `data:` / `blob:` の URL です。

### `wcPage`

ページの JS からは `wcPage` を使います（`window.wcPage` からも参照できます）。

| API | 内容 |
|-----|------|
| `wcPage.call(api, params?)` | その Extension 自身の provides API を呼ぶ。Promise を返し、提供側で投げた例外は reject として届く。1 回 120 秒まで |
| `wcPage.thumbUrl(mediaId)` | サムネイルの URL（`<img src>` に使う） |
| `wcPage.openViewer(mediaId, mediaIds?)` | 内蔵ビューアーで開く。`mediaIds` を渡すと前後の送り先になる |
| `wcPage.setTitle(title)` | タブの見出しを変える |
| `wcPage.panel.setMedia(mediaId \| null, { open? })` | コアの右パネル（デフォルト表示と同じ情報・タグ編集）をページタブの右端に出し、そのメディアを表示する。`null` で空にする。`open: false` なら自動では開かず、ユーザーが端のボタンで開いたときに出る。一度も呼ばないページには右パネルを出さない |
| `wcPage.t(key, params?)` / `wcPage.locale` | Extension の翻訳（manifest `locales` の表示言語のファイル。`{name}` を `params` で置き換える）と、表示言語 |
| `wcPage.escapeHtml(s)` | HTML を組み立てるときのエスケープ |
| `wcPage.on(event, cb)` | イベントを購読する。戻り値の関数を呼ぶと解除 |
| `wcPage.params` / `wcPage.extensionId` / `wcPage.pageId` | 開いたときの値 |

`wcPage.on` で受け取れるイベントは次のとおりです。

| イベント | 届くとき |
|---------|---------|
| Extension が決めた名前 | Extension 本体が [`app.tabs.postToPage(pageId, event, payload)`](/reference/api#app-tabs-posttopage) を呼んだとき |
| `params` | 同じページがもう一度開かれ、`params` が渡し直されたとき |
| `library-changed` | ライブラリに変化があったとき |
| `thumb-generated` | サムネイルが生成されたとき |

### 例

Extension 本体で処理を公開し、ページから呼びます。

```js
// plugins/main.js（Extension 本体。QuickJS で動く）
app.ext.provide('myExt.list', function (params) {
  return app.media.search({ mediaType: 'image', limit: params.limit || 50 });
});

app.hooks.register('app-started', function () {
  app.ui.registerNavItem({ id: 'my-page', icon: '<svg viewBox="0 0 24 24">…</svg>', tooltip: 'My Page', page: 'main' });
});
```

```js
// pages/main.js（ページ。sandbox iframe で動く）
const list = document.getElementById('list');

async function render() {
  const items = await wcPage.call('myExt.list', { limit: 100 });
  list.innerHTML = items.map(m =>
    `<img src="${wcPage.thumbUrl(m.media_id)}" data-id="${m.media_id}" title="${wcPage.escapeHtml(m.filename)}">`
  ).join('');
}

list.addEventListener('click', e => {
  const id = e.target.dataset.id;
  if (id) wcPage.panel.setMedia(id);
});
list.addEventListener('dblclick', e => {
  const id = e.target.dataset.id;
  if (id) wcPage.openViewer(id);
});

wcPage.on('library-changed', render);
render();
```

### 見た目

コアのテーマの CSS 変数（`--skin-*` / `--wc-color-*`）がページにも当たり、背景の明暗から `color-scheme` も設定されます。右パネルのセクションと同じ書き方で、テーマに合った色になります（[色の指定](/develop/data-storage#colors)）。ユーザーがテーマを変えると、ページにもすぐ反映されます。

ページの中をクリックすると、開いているサイドパネルなどは「外をクリックした」ものとして閉じます（Skin と同じ）。ページの JS が初期化中に例外を投げると、コアが通知センターに知らせます。

## 通知 {#notifications}

[`app.notify.post`](/reference/api#app-notify-post) で通知センターに通知を出します。権限は要りません。通知には、出どころとして manifest の [`icon`](/reference/manifest#icon) がタイトルの先頭に、`name` が日付の横に表示されます。

| 項目 | 説明 |
|------|------|
| `title` | 見出し（必須） |
| `body` | 本文 |
| `type` | `info`（既定） / `success` / `warning` / `error` / `progress` |
| `id` | 後から更新・削除するための ID。Extension ごとに分かれるので、他の Extension と衝突しない |
| `progress` | `{ current, total }`。進捗バーを出す |
| `details` | 文字列の配列（最大 1000 件）。ユーザーが一覧で見たり、コピーしたりできる（対象のファイル名など） |
| `errorDetail` | エラーの詳細 |
| `action` | `{ label, hook, params? }`。通知にボタンを付ける。押すと自分の Extension の Hook `hook` が発火し、`params` に `extensionId` を足したものが payload になる |

### 進み具合を出して、結果に差し替える

`id` を付けて出した通知は、[`app.notify.update(id, patch)`](/reference/api#app-notify-update) で一部の項目だけを書き換え、[`app.notify.dismiss(id)`](/reference/api#app-notify-dismiss) で消せます。`patch` の項目を `null` にすると、その項目が消えます。

```js
app.notify.post({ id: 'scan', type: 'progress', title: app.i18n.t('scan.running'), progress: { current: 0, total: ids.length } });

// 処理の途中
app.notify.update('scan', { progress: { current: done, total: ids.length } });

// 終わったら結果に差し替え、結果を開くボタンを付ける
app.notify.update('scan', {
  type: 'success',
  title: app.i18n.t('scan.done'),
  progress: null,
  action: { label: app.i18n.t('scan.open'), hook: 'my-ext:open-result' },
});

app.hooks.register('my-ext:open-result', function () {
  app.tabs.openPage('main');
});
```

- `type` が `progress` から他に変わると、トーストが出て通知が未読に戻ります
- ボタンの Hook 名は、自分の名前空間（`<id>:*`）にしておくと manifest の `hooks` に宣言しなくても警告されません
- Native Runtime からも、`notify.post` / `notify.update` / `notify.dismiss` の通知で同じことができます（[Native Runtime プロトコル](/reference/native-protocol#notifications-the-core-interprets)）

## 関連ページ

- [JS API 一覧](/reference/api) — `app.ui` / `app.tabs` / `app.notify` の詳細
- [manifest.json](/reference/manifest) — `pages` / `icon` / `panelStyle`
- [データの保存](/develop/data-storage) — 右パネルのセクションと CSS
- [Extension 間の呼び出し](/develop/extension-calls) — `app.ext.provide`
