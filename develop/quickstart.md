# クイックスタート

右クリックメニューから「マーク」を付けられ、付けたメディアを検索で絞り込める、最小の JS Extension を作ります。[サンプル集](https://github.com/WhiteCanvas-dev/WhiteCanvas-samples) の `hello-ext` を簡単にしたものです。

完成するとこうなります。

- メディアを右クリックすると「My First: マークする」が出る
- 選ぶとメタデータに `marked = yes` が保存され、通知が出る
- 検索欄に `myfirst:yes` と入れると、マークしたメディアだけが表示される
- メニューと通知の文言は、アプリの表示言語（日本語 / 英語）で切り替わる

::: tip 始める前に
開発用 Extension「[WhiteCanvas DevTools](/develop/dev-extensions#devtools)」を入れておくと、`console.log` の出力やエラーを確認でき、ソースのフォルダから直接入れ直せます。
:::

## 1. フォルダを作る

```text
my-first-ext/
├── manifest.json
├── plugins/
│   └── main.js
└── locales/
    ├── ja.json
    └── en.json
```

## 2. manifest.json を書く

```json
{
  "id": "my-first-ext",
  "name": "My First Extension",
  "description": "右クリックでマークを付け、myfirst:yes で検索できるサンプル",
  "version": "0.1.0",
  "minAppVersion": "0.1.0",
  "type": "extension",
  "permissions": ["metadata:write"],
  "hooks": ["app-started"],
  "entry": "plugins/main.js",
  "locales": {
    "ja": "locales/ja.json",
    "en": "locales/en.json"
  },
  "searchFilters": [
    { "token": "myfirst", "key": "marked", "label": "My First マーク" }
  ]
}
```

| フィールド | 意味 |
|-----------|------|
| `id` | Extension の一意な ID。メタデータの保存先や Hook 名の名前空間にも使われます |
| `version` | この Extension のバージョン。変更したら上げます |
| `minAppVersion` | 動作に必要な WhiteCanvas の最低バージョン |
| `permissions` | 使う API に必要な権限。`app.metadata.set` には `metadata:write` が要ります。入れる前の確認で利用者に見せます |
| `hooks` | 購読する Hook の宣言（情報用。宣言していない Hook を登録すると警告が出ます） |
| `locales` | 翻訳ファイル。JS より先に読み込まれます |
| `searchFilters` | `app.metadata.set` で保存した値を `<token>:<値>` で検索できるようにする宣言 |

全フィールドは [manifest.json リファレンス](/reference/manifest) を参照してください。

## 3. 翻訳ファイルを書く

`locales/ja.json`:

```json
{
  "myFirstExt.menu.mark": "My First: マークする",
  "myFirstExt.notify.marked": "マークしました（検索: myfirst:yes）"
}
```

`locales/en.json`:

```json
{
  "myFirstExt.menu.mark": "My First: Mark",
  "myFirstExt.notify.marked": "Marked (search: myfirst:yes)"
}
```

翻訳キーはすべての Extension で共有されるので、`myFirstExt.` のように自分の Extension 名を先頭に付けます。

## 4. JS を書く

`plugins/main.js`:

```js
// searchFilters の key と同じ名前で保存する（myfirst:yes で検索できる）
var MARK_KEY = 'marked';

// app-started はアプリ起動時と、インストール・有効化の直後に呼ばれる
app.hooks.register('app-started', function () {
  app.ui.addContextMenuItem({
    label: app.i18n.t('myFirstExt.menu.mark'),
    // メニューを選ぶと、この名前の Hook が発火する
    actionHook: 'my-first-ext:mark',
  });
});

// メニューが選ばれたときの処理。複数選択時はメディアごとに 1 回ずつ呼ばれる（payload: { mediaId, mediaType, durationMs }）
app.hooks.register('my-first-ext:mark', function (payload) {
  app.metadata.set(payload.mediaId, MARK_KEY, 'yes');
  app.notify.post({
    type: 'info',
    title: app.i18n.t('myFirstExt.notify.marked'),
  });
  console.log('[my-first-ext] marked: ' + payload.mediaId);
});
```

ポイントは 3 つです。

- **Hook の登録はトップレベルで行います。** ファイルの読み込みが終わった後に `app.hooks.register` を呼んでも登録されません。
- **メニュー項目は `app-started` の中で登録します。** インストール直後にも `app-started` が呼ばれるので、再起動しなくてもメニューが出ます。
- **`actionHook` の名前は `<自分の ID>:<名前>` にします。** Hook 名は全 Extension で共通なので、他と衝突しないようにします。

## 5. `.wce` にする

フォルダの中身を ZIP にし、拡張子を `.wce` に変えます。**`manifest.json` が ZIP の直下に来る**ように圧縮してください（`my-first-ext/manifest.json` のようにフォルダごと入れると読み込めません）。

コマンドで作る場合は、Windows 標準の `tar` が使えます。

```bash
# my-first-ext フォルダの中で実行する
cd C:/work/my-first-ext
tar --format zip -cf ../my-first-ext.wce *
# → C:/work/my-first-ext.wce ができる
```

詳しくは [手元で動かす](/develop/local) を参照してください。

## 6. インストールして確認する

1. アプリ左端のアイコンパネルで **Extension** のアイコンを押し、Extension 管理欄を開きます。
2. **ファイルから追加** を押し、作った `my-first-ext.wce` を選びます。確認のダイアログに名前・版・求める権限（`metadata:write`）が出るので、「**入れる**」を押します。
3. 一覧に「My First Extension」が出れば、インストールと読み込みは完了です。
4. グリッドのメディアを右クリックし、**My First: マークする** を選びます。通知センターに「マークしました」が出ます。
5. 検索欄に `myfirst:yes` と入力すると、マークしたメディアだけが表示されます。

::: tip うまく動かないとき
- 通知に「未知の権限名」と出る場合は、`permissions` の綴りを確認してください。
- メニューが出ない場合は、DevTools の[出力ログ](/develop/dev-extensions#output-log)でエラーを確認します（DevTools は[開発用 Extension](/develop/dev-extensions#devtools)です）。`console.log` の出力もここに出ます。
- インストール時に検索トークンのエラーが出る場合は、`token` が予約語（`tag` / `type` / `rating` など）と重なっていないか確認してください。
:::

## 7. 修正して入れ直す

ソースを直しても、インストール済みの Extension には反映されません。修正したら次の手順で入れ直します。

1. manifest の `version` を上げます（例: `0.1.0` → `0.1.1`）。
2. もう一度 `.wce` を作り、**ファイルから追加** でインストールします。
3. 動作が変わらないときは、Extension を一度無効化してから有効化するか、アプリを再起動します。

DevTools の **Dev Installer** を使うと、ZIP にしなくてもソースのフォルダから直接入れ直せます（[Dev Installer の使い方](/develop/dev-extensions#dev-installer)）。

## 次のステップ

- 複数選択したときに 1 回だけ処理したい → `addContextMenuItem` の `batchActionHook`（[右クリックの項目](/develop/ui#context-menu)）
- 右パネルに独自の欄を出したい → `metadata-panel` Hook（小さな HTML は `app.metadata.set(..., { isHtml: true })`。[データの保存](/develop/data-storage#right-panel)）
- 設定画面を付けたい → manifest の `settings`（[データの保存](/develop/data-storage#設定)）
- イベントへの反応や割り込みを詳しく知りたい → [Hook の仕組み](/develop/hooks)
- もう少し大きな例を見たい → [サンプル集](https://github.com/WhiteCanvas-dev/WhiteCanvas-samples) の `hello-ext`（バッジ表示・設定・公開 API まで含むサンプル）
