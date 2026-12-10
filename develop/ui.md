# 画面に機能を足す

Extension はコアの画面に、メニュー・パネル・タブ・通知などを足せます。このページでは、使える仕組みの選び方と、右クリックの項目・サイドパネルとモーダルの HTML・プレビューの差し替えとバッジ・アイコンパネルのナビ項目・ページタブ・サイドパネルとモーダルに出すページ・URL タブ・通知の書き方を説明します。

個々の API の引数と戻り値は [JS API 一覧](/reference/api) を参照してください。

## 使える仕組み

| 置き場所 | 向いている用途 | 使う仕組み |
|---------|--------------|-----------|
| 右クリックメニュー | 選んだメディアに対する操作 | [`app.ui.addContextMenuItem`](/reference/api#app-ui-addcontextmenuitem)（[右クリックの項目](#context-menu)） |
| 左のサイドパネル | 一覧の横に常に出しておく小さな UI（ツリー・チャットなど） | [ナビ項目](#nav-items) + [`app.ui.registerSidePanel`](/reference/api#app-ui-registersidepanel) / `setSidePanelHtml`（[HTML の決まり](#ext-html)） |
| 左のサイドパネル（ページ） | パネルの中で自分の JS が要る UI（ドラッグ & ドロップでの並び替えなど） | [ナビ項目](#nav-items) + `app.ui.registerSidePanel({ id, page })`（[サイドパネルに出す](#page-side-panel)） |
| モーダル | 確認・入力をその場で受け取る | [`app.ui.showModal`](/reference/api#app-ui-showmodal)（[HTML の決まり](#ext-html)） |
| モーダル（ページ） | 自分の JS が要る選択・入力の画面 | `app.ui.showModal({ page })`（[モーダルに出す](#page-modal)） |
| 右パネル・ビューアーの詳細パネル | メディアごとの情報を出す | `metadata-panel` Hook で返す。小さな HTML は `app.metadata.set(..., { isHtml: true })` で保存（[データの保存](/develop/data-storage#right-panel)） |
| 右パネルのプレビュー | 選んだメディアのプレビューを、別の絵・動画・HTML に差し替える | [`app.ui.setPreview`](/reference/api#app-ui-setpreview)（[プレビューの差し替えとバッジ](#preview)） |
| プレビューの四隅 | 状態を表すバッジ | [`app.ui.setPreviewOverlay`](/reference/api#app-ui-setpreviewoverlay)（[プレビューの差し替えとバッジ](#preview)） |
| ページタブ | 幅と高さが要る画面（一覧を並べて見比べる・結果を表で見る など） | [ページタブ](#page-tabs) |
| URL タブ | 手元で動いている Web のツール（localhost）をタブで開く | [URL タブ](#url-tabs) |
| 通知センター | 時間のかかる処理の進み具合と結果 | [通知](#notifications) |

サイドパネル・モーダル・右パネルの HTML は無害化され、スクリプトは動きません（操作は Hook で受け取ります）。Extension の JS を画面の中で動かしたいときは、ページ（manifest の `pages`）を使います。ページは、タブ・サイドパネル・モーダルのどこにでも出せます。

## 右クリックの項目 {#context-menu}

[`app.ui.addContextMenuItem`](/reference/api#app-ui-addcontextmenuitem) は、メディアの右クリックメニューに項目を足します。選ばれると、`actionHook` に書いた名前の Hook が発火します。権限は要りません。

```js
// manifest: "hooks": ["app-started"]（自分の名前空間の Hook は書かなくてよい）
app.hooks.register('app-started', function () {
  app.ui.addContextMenuItem({
    label: app.i18n.t('myExt.menu.analyze'),
    actionHook: 'my-ext:analyze',              // 1 件ずつ呼ばれる
    batchActionHook: 'my-ext:analyze-batch',   // 複数選んだときは、こちらが 1 回だけ呼ばれる
    mediaType: 'image',                        // 画像を右クリックしたときだけ出す
  });
});

app.hooks.register('my-ext:analyze', function (p) {
  // p: { mediaId, mediaType, durationMs }
  analyze(p.mediaId);
});

app.hooks.register('my-ext:analyze-batch', function (p) {
  // p: { mediaIds }
  p.mediaIds.forEach(analyze);
});
```

| 項目 | 内容 |
|------|------|
| `label` | メニューに出す文字（必須） |
| `actionHook` | 選ばれたときに発火する Hook 名（`children` を書くときだけ省ける）。`<自分の ID>:<名前>` にする |
| `mediaType` | 出す対象（`'image'` / `'video'` / `'archive'` など）。省くとすべてに出る |
| `batchActionHook` | 複数選んだときに、`{ mediaIds }` で 1 回だけ発火する Hook 名 |
| `batchNotify` | `{ successTitle, failureTitle }`。`batchActionHook` が無い項目を複数選んだとき、終わりに「できた件数 / 失敗した件数」を 1 つの通知にまとめる |
| `group` | 同じ文字列を書いた項目を、その名前のサブメニューにまとめる（ほかの Extension の項目とも一緒になる） |
| `children` | 自分だけのサブメニュー（`[{ label, actionHook, batchActionHook?, sortOrder? }]`。1 段だけ） |
| `sortOrder` | 同じ階層の中での並び順（小さいほど上） |

- **`app-started` の中で登録します。** 表示言語が決まったあとなので、`app.i18n.t()` の文言がそのまま使えます。同じ `actionHook` でもう一度登録すると、その項目が置き換わります（[表示言語の切り替えに追従する](/develop/i18n#表示言語の切り替えに追従する)）。
- **たくさん選ばれうる項目には `batchActionHook` を付けます。** 無いと、コアが `actionHook` を 1 件ずつ順に呼びます（進み具合がステータスバーに出て、利用者は途中で止められます）。何千件も選ばれると、その間 Extension のほかの Hook が待たされます。
- 1 件ずつ呼ばれるとき、ハンドラが `{ ok: false }` を返すと、その 1 件は「失敗」に数えられます（`batchNotify` の通知に入ります）。
- コアの「再生成」のサブメニューに入れたいときは、`group: '再生成'` と書きます。

## サイドパネル・モーダルの HTML の決まり {#ext-html}

サイドパネルとモーダルには、Extension が組み立てた HTML を渡します。HTML は無害化され、スクリプトは動きません。**操作は、HTML に付けた `data-*` 属性をコアが読んで、Hook で知らせます。**

ドラッグ & ドロップのように自分の JS が要るときは、HTML の代わりにページを出します（[ページをサイドパネル・モーダルに出す](#page-hosts)）。

### サイドパネル {#side-panel}

```js
// manifest: "hooks": ["app-started", "panel-action", "library-changed"]
var PANEL = 'my-panel';

app.hooks.register('app-started', function () {
  app.ui.registerNavItem({ id: PANEL, icon: '<svg viewBox="0 0 24 24">…</svg>', tooltip: app.i18n.t('myExt.panel') });
  app.ui.registerSidePanel({ id: PANEL });                 // id はナビ項目と同じにする
  app.ui.setSidePanelHtml(PANEL, '<div class="my-loading">' + esc(app.i18n.t('myExt.loading')) + '</div>');
  render();                                                // 重い読み込みは、先に「読み込み中」を描いてから
});

function render() {
  var rows = app.source.list().map(function (s) {
    return '<button type="button" class="my-row" data-action="pick"'
      + ' data-filter-value="library:' + esc(s.library_id) + '" data-label="' + esc(s.name) + '">' + esc(s.name) + '</button>';
  }).join('');
  app.ui.setSidePanelHtml(PANEL,
    '<input name="keyword" data-keep="kw" data-submit-on-enter="search" placeholder="…">'
    + rows
    + '<button type="button" data-action="clear">' + esc(app.i18n.t('myExt.clear')) + '</button>');
}

app.hooks.register('panel-action', function (p) {
  if (p.panelId !== PANEL) return;                         // ほかの Extension のパネルの操作も届く
  if (p.action === 'pick') app.search.setFilter({ label: p.label, value: p.filterValue });
  if (p.action === 'clear') app.search.clearFilter('library');
  if (p.action === 'search') console.log('[my-ext] keyword: ' + p.inputs.keyword);
});

app.hooks.register('library-changed', render);

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
```

- `app.ui.setSidePanelHtml(id, html)` は、呼んだ時点で画面に送られます。時間のかかる読み込みの前に「読み込み中」を描いておくと、パネルが空のまま止まって見えません。
- HTML の中の文字は、自分でエスケープします（ファイル名やタグ名に `<` や `"` が入ることがあります）。
- 見た目は HTML の中の `<style>` か `style` 属性で書きます。色は `--skin-*` / `--wc-color-*` の変数を使うと、テーマに合います（[色の指定](/develop/data-storage#colors)）。
- 押した行を選択中の見た目にするには、要素に `data-node-id` を付けて `app.ui.highlightNode(nodeId)` を呼びます（同時に 1 つだけ）。

### モーダル {#modal}

```js
// manifest: "hooks": ["modal-action"]
function openDialog(candidates) {
  var rows = candidates.map(function (c) {
    return '<label><input type="checkbox" name="' + esc(c.name) + '" checked> ' + esc(c.name) + '</label>';
  }).join('');
  app.ui.showModal({
    title: app.i18n.t('myExt.dialog.title'),
    html: rows + '<button type="button" data-action="apply">' + esc(app.i18n.t('myExt.dialog.apply')) + '</button>',
  });
}

app.hooks.register('modal-action', function (p) {
  if (p.extensionId !== 'my-ext') return;                  // ほかの Extension のモーダルの操作も届く
  if (p.action !== 'apply') return;
  var chosen = Object.keys(p.inputs).filter(function (k) { return p.inputs[k] === true; });
  applyChoices(chosen);
  app.ui.closeModal();                                     // 自分のモーダルだけを閉じる
});
```

- 開いたままもう一度 `app.ui.showModal` を呼ぶと、HTML が差し替わります（スライダーを動かしたら候補を絞り直す、など）。
- モーダルは同時に 1 つまでです。
- メディアの一覧を見せるだけなら、HTML を組み立てずに `app.ui.showMediaListDialog({ mediaIds, title? })` を使います。コアが、一覧と右パネルの付いたダイアログを出します。

### 使える属性 {#ext-html-attrs}

| 属性 | 付ける要素 | 動き |
|------|-----------|------|
| `data-action="<名前>"` | 押せる要素 | クリックで Hook が発火し、`action` にその名前が入る |
| `data-node-id` / `data-has-children="1"` / `data-filter-value` / `data-label` | `data-action` と同じ要素 | payload の `nodeId` / `hasChildren` / `filterValue` / `label` に入る（モーダルは `nodeId` だけ） |
| そのほかの `data-*` | 同上 | サイドパネルでは、payload の `dataset` にすべて入る（`data-library-id` → `dataset.libraryId`） |
| `name` | `input` / `textarea` / `select` | 今の値が、payload の `inputs` にまとめて入る（チェックボックスは真偽値、ラジオは選ばれている `value`） |
| `data-submit-on-enter="<名前>"` | `input` / `textarea` | Enter で、その名前の `action` として発火する（Shift+Enter は改行） |
| `data-change-action="<名前>"` | `select` / `input` | 値が変わると、その名前の `action` として発火する |
| `data-keep="<印>"` | 入力欄 | HTML を描き直しても、同じ `name`・同じ印の要素に値とフォーカスを引き継ぐ。印を変えると捨てる |
| `data-autoscroll` | スクロールする要素 | 描いたあと、末尾までスクロールする（チャットのログなど） |
| `data-context-menu` | サイドパネルの要素 | 右クリックのメニューを出す（下記） |
| `data-copy-text="<文字>"` | 押せる要素 | クリックで、その文字をクリップボードにコピーする。押したあと 1.5 秒、要素に `is-copied` のクラスが付く。`data-action` と同じ要素には付けられない |

サイドパネルの要素に `data-context-menu` を書くと、右クリックしたときに**コアがメニューを出し**、選んだ項目の `action` で `panel-action` を発火します。Extension は自分でメニューを描かなくて済みます。値は `[{ "label": "…", "action": "…" }]` の JSON で、属性に書くので `"` を `&quot;` にします。

```js
var menu = JSON.stringify([{ label: app.i18n.t('myExt.rescan'), action: 'rescan' }]);
var html = '<div class="my-row" data-action="pick" data-library-id="' + esc(s.library_id) + '"'
  + ' data-context-menu="' + esc(menu) + '">' + esc(s.name) + '</div>';

app.hooks.register('panel-action', function (p) {
  if (p.panelId !== PANEL || p.action !== 'rescan') return;
  app.source.scan({ libraryId: p.dataset.libraryId });     // manifest: "permissions": ["source:scan"]
});
```

行の中の一部だけを別の操作にしたいとき（行は絞り込み、左端の ▶ だけ開閉、など）は、その要素に別の `data-action` を付けます。コアは、押した要素からいちばん近い `data-action` を拾います。

同じ属性のうち `data-action` と `data-copy-text` は、右パネルの自分の欄とプレビューの HTML でも使えます（そちらは `preview-action` で届きます。[データの保存](/develop/data-storage#panel-features)）。payload の違いは [Hook の仕組み](/develop/hooks#ui-action-hooks) にまとめています。

## プレビューの差し替えとバッジ {#preview}

右パネルのプレビュー（選んだメディアの絵が出る欄）には、2 つの口があります。どちらも権限は要りません。

| API | 動き |
|-----|------|
| `app.ui.setPreview(content)` / `clearPreview()` | プレビューの中身を**差し替える** / 元（サムネイル）に戻す。右パネルだけ |
| `app.ui.setPreviewOverlay({ position, html })` / `clearPreviewOverlay()` | 今の表示の**上に重ねる** / 外す。右パネルと、ビューアーの画像・動画の上の両方に出る |

どちらも、メディアを切り替えると自動で消えます。**`media-focused` Hook を起点に、毎回出し直します。**

### バッジを重ねる {#preview-overlay}

```js
// manifest: "permissions": ["metadata:write"], "hooks": ["media-focused", "preview-action"],
//           "previewOverlay": { "label": "お気に入り", "labelKey": "myExt.overlay.label" }
var current = null;

function render() {
  if (!current) { app.ui.clearPreviewOverlay(); return; }
  var liked = app.metadata.get(current, 'liked') === '1';
  app.ui.setPreviewOverlay({
    position: 'bottom-right',     // 'top-left' / 'top-right' / 'bottom-left' / 'bottom-right'
    html: '<button type="button" data-action="toggle-like" class="my-like' + (liked ? ' is-on' : '') + '">♥</button>',
  });
}

app.hooks.register('media-focused', function (p) {
  // p: { mediaId, source? }。source は 'panel'（右パネル）か 'viewer'（ビューアー）。Skin から届いたときは付かない
  current = p && p.mediaId;
  render();
});

app.hooks.register('preview-action', function (p) {
  if (p.extensionId !== 'my-ext' || p.action !== 'toggle-like' || !current) return;
  if (app.metadata.get(current, 'liked') === '1') app.metadata.remove(current, 'liked');
  else app.metadata.set(current, 'liked', '1');
  render();
});
```

- manifest に `previewOverlay` を書くと、設定 → 一般設定 → 表示 の「バッジ表示順」にその名前で出て、利用者が並び順を決められます。同じ角に複数の Extension のバッジがあるときは、横に並びます。
- ビューアーには出したくないときは、`p.source === 'viewer'` のときに出さないようにします（設定で切り替えられるようにすると親切です）。
- 参考実装: 公式の `quick-flag`。

### 中身を差し替える {#set-preview}

```js
app.ui.setPreview({ type: 'image', url: frameUrl });       // 画像
app.ui.setPreview({ type: 'video', url: videoUrl });       // 動画（操作部付き）
app.ui.setPreview({ type: 'html', html: '<b>…</b>' });     // HTML（無害化される）
app.ui.clearPreview();                                      // サムネイルに戻す
```

- 呼ぶと、プレビューの欄が閉じていても開きます。
- 動画のコマの一覧は、`app.ui.setContactSheet({ mediaId, frames })` で右パネルとビューアーの「コンタクトシート」の欄に出せます。`frames` は `[{ url, timestamp, timeSec? }]` で、`url` はコマの絵、`timestamp` は表示用の時刻（`'1:23'`）、`timeSec` はコマの位置（秒。あると、コマからその位置を再生できる）です。空の配列で欄を消します。

## ナビ項目 {#nav-items}

[`app.ui.registerNavItem`](/reference/api#app-ui-registernavitem) は、左端のアイコンパネルにアイコンを足します。クリックしたときの動きは登録内容で決まります。

| 登録内容 | クリックしたとき |
|---------|----------------|
| `page` を指定 | manifest の `pages` のそのページをタブで開く |
| `page` を指定しない | 同じ `id` で [`app.ui.registerSidePanel`](/reference/api#app-ui-registersidepanel) したサイドパネルを開閉する（HTML のパネルも、[ページのパネル](#page-side-panel)も） |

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

ページタブは、Extension が自分のページをメディアの一覧と同じタブとして開く仕組みです。サイドパネルやモーダルでは狭すぎる画面に使います。同じ「ページ」は、[サイドパネルとモーダルにも出せます](#page-hosts)。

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

ページで使える画像は、サムネイル（`wcPage.thumbUrl`）と `data:` / `blob:` の URL です。動画・音声（`<video>` / `<audio>`）の読み込み先も、同じサムネイルの配信元と `blob:` に限られます。

ページの中の要素は、Fullscreen API（`element.requestFullscreen()`）で全画面にできます。頼めるのは、クリックなどの利用者の操作の中からだけです。

### `wcPage`

ページの JS からは `wcPage` を使います（`window.wcPage` からも参照できます）。

| API | 内容 |
|-----|------|
| `wcPage.call(api, params?)` | その Extension 自身の provides API を呼ぶ。Promise を返し、提供側で投げた例外は reject として届く。1 回 120 秒まで |
| `wcPage.thumbUrl(mediaId)` | サムネイルの URL（`<img src>` に使う） |
| `wcPage.openViewer(mediaId, mediaIds?)` | 内蔵ビューアーで開く。`mediaIds` を渡すと前後の送り先になる |
| `wcPage.host` | ページがどこに出ているか。`'tab'` / `'panel'`（サイドパネル）/ `'modal'` |
| `wcPage.setTitle(title)` | タブ・モーダルの見出しを変える（サイドパネルでは何もしない） |
| `wcPage.close()` | モーダルを閉じる（タブ・サイドパネルでは何もしない）。こちらで閉じたときは `modal-closed` Hook は届かない |
| `wcPage.ui.showContextMenu(items, { x, y })` | コアがページの外側に右クリックのメニューを描き、選んだ項目の `id` を Promise で返す（選ばずに閉じたら `null`）。`items` は `[{ id, label, disabled?, danger? } \| { separator: true }]`（1〜50 個。`id` / `label` は 1〜100 文字。合わなければ reject）。`x` / `y` はページの中の座標（`MouseEvent` の `clientX` / `clientY`）。`contextmenu` のハンドラから呼ぶ。狭いサイドパネルの中で自分でメニューを描くと端で切れるので、こちらを使う（どこに出したページでも使える）。見えていないページから呼ぶと、何も出さずに `null` を返す |
| `wcPage.panel.setMedia(mediaId \| null, { open? })` | **タブだけ**（サイドパネル・モーダルではエラー）。コアの右パネル（デフォルト表示と同じ情報・タグ編集）をページタブの右端に出し、そのメディアを表示する。`null` で空にする。`open: false` なら自動では開かず、ユーザーが端のボタンで開いたときに出る。一度も呼ばないページには右パネルを出さない |
| `wcPage.viewer.getSettings()` / `wcPage.viewer.saveVolume(volume)` | コアのビューアーの設定（`{ volumeMode, defaultVolume, lastVolume, initialVolume, volumeStep, seekStepSec, readingDirection, defaultSpread }`）を取る / 「前回の音量」をビューアーと共有して保存する。ページの中で動画を再生するとき、音量や刻みをビューアーにそろえるのに使う |
| `wcPage.clipboard.writeText(text)` | クリップボードに文字を書く（10 万文字まで）。ページの中からは `navigator.clipboard` で書けないので、コアが代わりに書く |
| `wcPage.pickFiles({ extensions?, multiple? })` | コアがファイルを選ぶダイアログを出し、選んだファイルの絶対パスの配列を Promise で返す（やめたら `[]`）。ページの中からはファイルのパスを知る手段が無いので、取り込みの「参照…」に使う。`extensions` はフィルターの拡張子（英数字 1〜10 文字・20 個まで。「すべてのファイル」も選べる）。返すのは利用者が選んだものだけ。パスは自分の provides（`wcPage.call`）に渡して使う |
| `wcPage.revealMedia(mediaId)` | そのメディアのファイルを、エクスプローラーで選んだ状態で開く。パスではなく ID で頼む（書庫の中の画像は、書庫のファイルが開く） |
| `wcPage.t(key, params?)` / `wcPage.locale` | Extension の翻訳（manifest `locales` の表示言語のファイル。`{name}` を `params` で置き換える）と、表示言語 |
| `wcPage.escapeHtml(s)` | HTML を組み立てるときのエスケープ |
| `wcPage.on(event, cb)` | イベントを購読する。戻り値の関数を呼ぶと解除 |
| `wcPage.params` / `wcPage.extensionId` / `wcPage.pageId` | 開いたときの値 |

`wcPage.on` で受け取れるイベントは次のとおりです。

| イベント | 届くとき |
|---------|---------|
| Extension が決めた名前 | Extension 本体が [`app.tabs.postToPage(pageId, event, payload)`](/reference/api#app-tabs-posttopage) を呼んだとき |
| `params` | 同じページがもう一度開かれ、`params` が渡し直されたとき（タブの `openPage`・モーダルの `showModal`） |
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

## ページをサイドパネル・モーダルに出す {#page-hosts}

manifest の `pages` のページは、タブのほかに、サイドパネルとモーダルにも出せます。ページの書き方・制約・`wcPage` は、どこに出しても同じです。1 つのページを複数の場所に出すこともできます（ページは `wcPage.host` で、どこに出ているかを見分けます）。

| 出す場所 | 開き方 | 向いているもの |
|---------|-------|--------------|
| タブ | `app.tabs.openPage(pageId)` / `registerNavItem({ page })`（[ページタブ](#page-tabs)） | 幅と高さの要る画面 |
| サイドパネル | `app.ui.registerSidePanel({ id, page })` | パネルの中で JS の要る操作（ドラッグ & ドロップでの並び替えなど） |
| モーダル | `app.ui.showModal({ page, title?, params?, width?, height? })` | JS の要る選択・入力の画面 |

HTML のサイドパネル・モーダル（[HTML の決まり](#ext-html)）で足りるものは、そちらのままで構いません。クリック・フォーム・右クリックのメニューまでは、HTML と Hook で作れます。ドラッグ & ドロップや canvas のように、画面の中で自分の JS を動かしたいときにページを使います。

### サイドパネルに出す {#page-side-panel}

[`app.ui.registerSidePanel`](/reference/api#app-ui-registersidepanel) に `page`（manifest の `pages` のキー）を渡します。そのパネルは、HTML（`setSidePanelHtml`）ではなくページで描かれます。

```json
{
  "id": "my-ext",
  "entry": "plugins/main.js",
  "hooks": ["app-started"],
  "provides": ["myExt.list", "myExt.move"],
  "pages": {
    "panel": { "html": "pages/panel.html", "js": "pages/panel.js", "css": "pages/panel.css" }
  }
}
```

```js
// plugins/main.js（Extension 本体。状態はこちらが app.storage に持つ）
var PANEL = 'my-panel';

function readOrder() {
  var raw = app.storage.get('order');
  try { return raw ? JSON.parse(raw) : ['a', 'b', 'c']; } catch (e) { return ['a', 'b', 'c']; }
}

app.hooks.register('app-started', function () {
  app.ui.registerNavItem({ id: PANEL, icon: '<svg viewBox="0 0 24 24">…</svg>', tooltip: app.i18n.t('myExt.panel') });
  app.ui.registerSidePanel({ id: PANEL, page: 'panel' });   // page を渡すと、ページで描く
});

app.ext.provide('myExt.list', function () {
  return { order: readOrder() };
});
app.ext.provide('myExt.move', function (params) {
  app.storage.set('order', JSON.stringify(params.order));
  return { order: params.order };                          // 書いたあとの並びを返す（ページはこれで描き直す）
});
```

```js
// pages/panel.js（ページ。pages/panel.html は <ul id="list"></ul>）
const list = document.getElementById('list');
let order = [];
let drag = null;   // { id, pointerId, startY, active }

function render() {
  list.innerHTML = order.map(id => `<li class="row" data-id="${wcPage.escapeHtml(id)}">${wcPage.escapeHtml(id)}</li>`).join('');
}
function save(next) {
  wcPage.call('myExt.move', { order: next }).then(res => { order = res.order; render(); });
}

// ページは開くたびに読み込み直されるので、開いたときに本体から読む
wcPage.call('myExt.list').then(res => { order = res.order; render(); });

// ドラッグで並び替える
list.addEventListener('pointerdown', e => {
  const row = e.target.closest('.row');
  if (e.button !== 0 || !row) return;
  drag = { id: row.dataset.id, pointerId: e.pointerId, startY: e.clientY, active: false };   // ここではポインタを掴まない
});
list.addEventListener('pointermove', e => {
  if (!drag || drag.active || Math.abs(e.clientY - drag.startY) < 4) return;
  drag.active = true;
  list.setPointerCapture(drag.pointerId);                  // 動かし始めてドラッグになった時点で掴む
});
list.addEventListener('pointerup', e => {
  const d = drag;
  drag = null;
  if (!d || !d.active) return;                             // ただのクリック
  const el = document.elementFromPoint(e.clientX, e.clientY);
  const to = el && el.closest('.row');
  if (!to || to.dataset.id === d.id) return;
  const next = order.filter(id => id !== d.id);
  next.splice(next.indexOf(to.dataset.id), 0, d.id);       // 離した行の前に入れる
  save(next);
});
list.addEventListener('pointercancel', () => { drag = null; });

// 右クリックのメニューは、コアに描いてもらう
list.addEventListener('contextmenu', e => {
  e.preventDefault();
  const row = e.target.closest('.row');
  if (!row) return;
  const id = row.dataset.id;
  wcPage.ui.showContextMenu(
    [{ id: 'top', label: wcPage.t('myExt.menu.top') }, { separator: true }, { id: 'remove', label: wcPage.t('myExt.menu.remove'), danger: true }],
    { x: e.clientX, y: e.clientY },
  ).then(picked => {
    if (picked === 'top') save([id].concat(order.filter(x => x !== id)));
    if (picked === 'remove') save(order.filter(x => x !== id));
  });
});
```

- 宣言の無い `page` を渡すとエラーになります。`page` を渡したパネルに `setSidePanelHtml` を呼んでも、何も描かれません。
- ナビ項目を押したときの動き（開く・閉じる・検索バーの横には移せない）は、HTML のパネルと同じです。
- **パネルのページは、ウィンドウに 1 つだけです。** タブを切り替えても読み込み直されないので、スクロール位置などが残ります。左パネルの無いタブ（設定・URL タブ・ページタブ）にいる間は、隠れるだけです。
- **左パネルを閉じる・別のパネルに切り替えると、ページは捨てられます。開くたびに読み込み直されます。** 残したい状態（一覧の中身・開いているフォルダなど）は Extension 本体が `app.storage` に持ち、ページは開いたときに `wcPage.call` で読みます。
- ページには、今のタブのテーマの色（Skin のタブなら、その Skin のカラーテーマ）が渡されます。
- Extension を無効化・アンインストール・入れ直す（更新を含む）と、開いていたパネルは閉じます。
- **ドラッグを作るときは、`pointerdown` の時点でポインタを掴みません（`setPointerCapture`）。** 掴むと、ただのクリックの `click` が掴んだ要素に届き、行に付けたクリックの処理が動かなくなります。上の例のように、動かし始めてドラッグになった時点で掴みます。
- 参考実装: 同梱の `saved-views`（保存したビュー。並び替えとフォルダ分けをドラッグで行う）。

### モーダルに出す {#page-modal}

[`app.ui.showModal`](/reference/api#app-ui-showmodal) に、`html` の代わりに `page` を渡します（`html` と `page` はどちらか一方です。両方・どちらも無しはエラーになります）。

```js
// plugins/main.js
// manifest: "hooks": ["modal-closed"], "provides": ["myExt.pick"],
//           "pages": { "picker": { "html": "pages/picker.html", "js": "pages/picker.js" } }
function openPicker(mediaIds) {
  app.ui.showModal({
    page: 'picker',
    title: app.i18n.t('myExt.picker.title'),
    params: { mediaIds: mediaIds },                        // ページは wcPage.params で受け取る
    width: 720, height: 520,
  });
}

app.ext.provide('myExt.pick', function (params) {
  applyChoice(params.mediaId);
  return { ok: true };
});

// 利用者が選ばずに閉じた（背景のクリック・✕・Esc）
app.hooks.register('modal-closed', function (p) {
  // p: { extensionId, page, reason }。reason は 'backdrop' / 'close-button' / 'escape'
  if (p.page === 'picker') cancelPending();
});
```

```js
// pages/picker.js（pages/picker.html は <div id="list"></div>）
const list = document.getElementById('list');

function show(params) {
  const ids = (params && params.mediaIds) || [];
  list.innerHTML = ids.map(id => `<img src="${wcPage.thumbUrl(id)}" data-id="${wcPage.escapeHtml(id)}">`).join('');
}
show(wcPage.params);
wcPage.on('params', show);                                 // 開いたままもう一度 showModal されたとき

list.addEventListener('click', e => {
  const id = e.target.dataset.id;
  if (!id) return;
  wcPage.call('myExt.pick', { mediaId: id }).then(() => wcPage.close());   // 自分で閉じたときは modal-closed は届かない
});
```

- `width` / `height` は、見出しを含む外枠の大きさ（px）です。省くと 640×480 です。下限は 320×200、上限はウィンドウに収まる範囲です。
- 見出しは、`showModal` の `title` → manifest の `title` → Extension の `name` の順に決まります。ページから `wcPage.setTitle()` で変えることもできます。
- 開いたまま同じ `page` でもう一度呼ぶと、開き直さずに `params` と `title` だけを渡し直します（大きさは開いたときのままです）。ページは `wcPage.on('params', …)` で受け取ります。
- 閉じ方は、背景のクリック・✕・Esc・`app.ui.closeModal()`・ページからの `wcPage.close()` です。HTML のモーダルは Esc では閉じません。ページが Esc を自分で使うときは、`keydown` で `preventDefault()` すると閉じません。
- **利用者が閉じたとき（背景・✕・Esc）は、[`modal-closed`](/reference/hooks#hook-modal-closed) Hook が開いた Extension にだけ届きます。** `app.ui.closeModal()` / `wcPage.close()` で閉じたときは届きません。
- Extension を無効化・アンインストール・入れ直すと、開いていたモーダルは閉じます（このときも `modal-closed` は届きません）。

## URL タブ {#url-tabs}

手元で動いている Web のツール（画像生成の WebUI など）を、アプリのタブとして開けます。

```js
// manifest: "permissions": ["tabs:open-url"], "hooks": ["app-started"]
app.hooks.register('app-started', function () {
  // タブバーの「+」を右クリックして出る URL の入力欄に、候補として出す（権限は不要）
  app.tabs.registerUrlSuggestion({ label: 'My WebUI', url: 'http://127.0.0.1:7860' });

  app.ui.addContextMenuItem({ label: app.i18n.t('myExt.openWebui'), actionHook: 'my-ext:open-webui' });
});

app.hooks.register('my-ext:open-webui', function () {
  app.tabs.openUrl('http://127.0.0.1:7860', 'My WebUI');   // 第 2 引数はタブの見出し（省ける）
});
```

- **表示できるのは `localhost` / `127.0.0.1` の URL だけ**です（それ以外は、アプリの画面の決まりで表示されません）。
- `registerUrlSuggestion` は、同じ `label` でもう一度呼ぶと置き換わります。登録はアプリを閉じると消えるので、`app-started` で毎回登録します。
- URL タブは、アプリを再起動すると復元されません。
- 参考実装: 同梱の `sd-launcher`。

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
- [Hook の仕組み](/develop/hooks#ui-action-hooks) — `panel-action` / `modal-action` / `preview-action` の payload と `modal-closed`
- [manifest.json](/reference/manifest) — `pages` / `icon` / `panelStyle`
- [データの保存](/develop/data-storage) — 右パネルのセクションと CSS
- [Extension 間の呼び出し](/develop/extension-calls) — `app.ext.provide`
