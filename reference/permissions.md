# 権限一覧

Extension の JS から呼ぶ `app.*` API の一部は、manifest の `permissions` に権限を宣言しないと使えません。このページでは、権限名と許可される API、権限が無いときのエラー、宣言の考え方をまとめます。

API ごとの詳細は [JS API 一覧](/reference/api) を参照してください。

## 宣言方法

manifest の `permissions` に権限名を文字列で並べます。

```json
{
  "id": "my-ext",
  "name": "My Extension",
  "version": "1.0.0",
  "minAppVersion": "0.1.0",
  "entry": "plugins/main.js",
  "permissions": ["media:read", "metadata:write"]
}
```

- 権限はインストール時に、manifest の宣言どおりに付与されます
- ファイルから追加・GitHub から追加・公式以外の一覧から入れるときは、入れる前に権限の一覧を利用者に見せます（[入れる前の確認](/guide/extensions#confirm)）。`media:delete`・`media:replace`・`net:fetch`・`net:fetch:<host>`・`net:listen`・`http:get`・`keychain:read`・`keychain:write`・`mcp:call`・`ffmpeg:exec` は強い権限として目立たせて出します。必要な権限だけを宣言してください
- 公式の一覧の Extension は、詳細画面に権限を出します（入れるときの確認は出ません）
- 権限名は完全一致で照合されます（大文字小文字も区別します）。ワイルドカードが使えるのは `net:fetch:<host>` のホスト部分だけです
- 権限を追加・削除したときは `version` を上げて再インストールしてください。付与される権限はインストール時に決まります

## 権限一覧

| 権限 | 許可される API | 説明 |
|------|---------------|------|
| `media:read` | `app.media.list` / `search` / `query` / `get` / `open` / `findByPaths` / `findByNames` / `getFilePath` / `playbackInfo` / `readBytes` / `sidecarImages` / `groupBy` / `computeHash`、`app.thumb.getStatus` / `getInfo` / `getPath`、`app.image.readExif` / `resized`、`app.aiMeta.readChunk` / `get`、`app.meta.extractImage` / `extractVideo`（非推奨） | メディアの一覧・検索・取得、ファイルパスや EXIF・PNG チャンクの読み取り |
| `media:write` | `app.media.setRating` / `setMemo` / `setDuration` / `saveVideoDetail` / `recordView`、`app.image.saveDetail`、`app.aiMeta.save`、`app.search.setPrompt`、`app.webBookmark.register` / `refetchMeta` | メディアの属性・詳細情報・AI プロンプトの書き込み、Web ブックマークの登録 |
| `media:delete` | `app.media.delete` | メディアの削除（アプリ内のゴミ箱への移動、または実ファイルごとの完全な削除） |
| `media:replace` | `app.media.replaceFile` / `saveCopyAs` | メディアのファイルを、記録を保ったまま別のファイルに置き換える（元はアプリ内のゴミ箱へ）。変換したファイルを別名でライブラリに置く |
| `tags:write` | `app.tags.add` / `addMany` / `remove` / `assignBulk` | タグの付与・解除。`assignBulk` は検索に合うものすべてにまとめて付ける |
| `metadata:write` | `app.metadata.set` / `remove` / `removeAll` / `renameAll` | メタデータ（キーと値）の書き込み・削除。読み取りの `app.metadata.get` は権限不要 |
| `thumb:write` | `app.thumb.generate` / `generatePending` / `generateCore` / `generateFromUrl` / `setFromUrl` / `setFromSidecar` / `forceRegenerate` / `deleteFrames` / `getFrameDir` / `writeFile` / `fileExists` / `readFile` / `removeFile`、`app.spriteQueue.add`、`app.contactSheetQueue.add` | サムネイルの生成・再生成、フレームキャッシュの読み書き、生成キューへの追加 |
| `ffmpeg:exec` | `app.ffmpeg.exec` / `start` / `cancel` / `running` / `h264Encoders`、`app.ffmpeg.extractFrames`（非推奨） | アプリ同梱の ffmpeg / ffprobe の実行 |
| `http:get` | `app.http.get`、`app.thumb.generateFromUrl`（`thumb:write` も必要） | 外部への HTTP GET |
| `net:fetch` | `app.net.fetch`、`app.net.stream`、`app.thumb.setFromUrl`（`thumb:write` も必要） | 外部への HTTP リクエスト（任意のメソッド・ストリーミング受信）。すべてのホストが対象 |
| `net:fetch:<host>` | `app.net.fetch`、`app.net.stream`、`app.thumb.setFromUrl`（`thumb:write` も必要） | `net:fetch` と同じ API を、指定したホストにだけ許可する（[書式](#net-fetch-host-format)） |
| `archive:read` | `app.archive.listEntries` / `expandVirtual` / `syncVirtual` / `readEntry` / `extractEntry` | 書庫のエントリ一覧・バーチャル展開・再同期・エントリの読み取り |
| `search:write` | `app.extSearchText.add` / `remove` | 全文検索の対象にするテキストの登録 |
| `search:query` | `app.search.setQuery` | アクティブなメディアタブの検索欄にクエリを入れて検索させる |
| `tabs:open-url` | `app.tabs.openUrl` | localhost の URL をタブとして開く |
| `tabs:read` | `app.tabs.getActive` | 今のタブの状態（検索・ピル・並び・表示・スキン・名前）の読み取り |
| `tabs:open` | `app.tabs.open` | 状態を指定して新しいメディアのタブを開く |
| `ext:call` | `app.ext.call`（`onChunk` 付きを含む） | 他の Extension が `provides` で公開した API の呼び出し |
| `keychain:read` | `app.keychain.get` | OS のキーストアからの読み取り（自分の Extension の値のみ） |
| `keychain:write` | `app.keychain.set` / `remove` | OS のキーストアへの書き込み・削除（自分の Extension の値のみ） |
| `mcp:call` | `app.mcp.callTool` | MCP ツールの実行。一覧の `app.mcp.listTools` は権限不要 |
| `env:read` | `app.env.info` | 本体の版・OS・入っている Extension と版・表示と生成に関わる設定の読み取り（パス・プロファイル名・ライブラリの中身は含まない） |
| `source:scan` | `app.source.scan` | ソース・ソースの中のフォルダの再スキャン。ファイルは読むだけで書き換えない |
| `net:listen` | —（申告） | Native の部分が、自分でネットワークの待ち受け（HTTP サーバーなど）をすることの申告。コアはこの権限で何も止めない（[申告だけの権限](#declaration-only)） |
| `window:embed` | —（申告） | Native の部分が、コアから渡されたアプリの窓の中に描くことの申告（[動画の再生を引き受ける Extension](/reference/native-protocol#player-contract)）。コアはこの権限で何も止めない |

### 申告だけの権限 {#declaration-only}

`net:listen` と `window:embed` は、対応する `app.*` API がありません。Native Runtime のプロセスは通常の OS プロセスなので、宣言しなくてもポートを開いたり窓に描いたりできてしまいます。この 2 つは、その Extension が何をするのかを、入れる前の確認や詳細画面で利用者に知らせるために宣言します。該当する処理をする Extension は、必ず宣言してください。

## `net:fetch:<host>` の書式 {#net-fetch-host-format}

`net:fetch:` に続けてホストを書くと、そのホストへのリクエストだけを許可します。必要なホストの数だけ宣言できます。

| 書き方 | 許可される URL |
|--------|---------------|
| `net:fetch:api.example.com` | ホストが `api.example.com` の URL（ポートは問わない） |
| `net:fetch:*.example.com` | `example.com` と、そのサブドメインすべて（`api.example.com` など） |
| `net:fetch:127.0.0.1:8391` | ホストとポートが一致する URL だけ（`127.0.0.1:9999` は不可） |
| `net:fetch` | すべてのホスト |

- どの書き方でも、使えるスキームは `http` と `https` だけです
- ホスト名の照合では大文字小文字を区別しません

```json
"permissions": ["net:fetch:api.anthropic.com", "net:fetch:127.0.0.1:8391"]
```

## 権限が不要な API

次の API は権限を宣言しなくても使えます。

| 分類 | API |
|------|-----|
| タグ・メタデータの読み取り | `app.tags.list` / `listForMedia`、`app.metadata.get` |
| UI | `app.ui.*`（コンテキストメニュー・パネル・モーダル・プレビュー・バッジなど） |
| Hook・イベント | `app.hooks.register`、`app.event.emit` |
| 自分のデータと設定 | `app.storage.*`、`app.settings.*`、`app.i18n.*` |
| 通知 | `app.notify.post` / `update` / `dismiss` |
| 検索 UI | `app.search.setFilter` / `clearFilter` / `registerSuggestions` |
| Extension 間 | `app.ext.provide`、`app.ext.list` |
| Native | `app.native.call`（自分の Native バイナリの呼び出し） |
| その他 | `app.config.*`、`app.spriteQueue.isPaused`、`app.contactSheetQueue.isPaused`、`app.source.list` / `folderList` / `childFolders` / `searchFolders`、`app.viewer.getSettings`、`app.timer.after` / `cancel`、`app.runtime.isWorker`、`app.webBookmark.registerSite`、`app.thumb.registerThumbnailer`、`app.tabs.registerUrlSuggestion` / `openPage` / `postToPage`、`app.mcp.listTools` |

## 予約済みの権限名

次の権限名は将来の API のために予約されています。対応する API がまだ無いため、**manifest に書いても何も許可されません**。誤記ではないので警告も出ません。

| 権限 | 想定している用途 |
|------|----------------|
| `media:move` | ファイルの移動・リネーム |
| `thumb:generate` | サムネイル生成（現在は `thumb:write` に統合されており、`thumb:generate` では `app.thumb.*` を呼べない） |
| `fs:read-library` / `fs:write-library` / `fs:cache` | ライブラリ配下・キャッシュ領域のファイル入出力 |
| `external:exec` | 外部プロセスの起動 |
| `ui:overlay` | UI 上のオーバーレイ表示（`app.ui.setPreviewOverlay` は権限不要） |
| `db:schema` | Extension 専用テーブルの作成・変更 |
| `search:read` | 登録済み全文検索テキストの読み取り |

上の一覧にも予約済みの一覧にも無い権限名を書くと、typo の可能性があるとして警告が出ます。インストールは止まりませんが、その権限は何も許可しません。警告はログに記録され、アプリ起動時や Extension の有効化時には通知センターにも表示されます。

## 権限が無いときのエラー

宣言していない権限が必要な API を呼ぶと、その場で `Error` が投げられます。`e.code` のようなプロパティは無いので、判定は `e.message` で行います。

| ケース | `e.message` の例 |
|--------|-----------------|
| 通常の権限 | `PERMISSION_ERROR: 'metadata:write' 権限がありません` |
| `app.net.fetch` / `app.net.stream` | `PERMISSION_ERROR: 'net:fetch' または 'net:fetch:api.example.com' 権限がありません` |

```js
try {
  app.metadata.set(mediaId, 'liked', '1')
} catch (e) {
  if (e.message.indexOf('PERMISSION_ERROR') === 0) {
    console.error('[my-ext] manifest の permissions に metadata:write を追加してください')
  } else {
    console.error('[my-ext] ' + e.message)
  }
}
```

メッセージの本文は将来変わる可能性があります。判定に使うのは先頭の `PERMISSION_ERROR` までにしてください。

## Native Runtime と権限

権限が制限するのは `app.*` API だけです。Native Runtime のプロセスは通常の OS プロセスとして動くため、プロセスが自分で行うファイルやネットワークへのアクセスは権限では制限されません（wd.tagger はモデルを自分でダウンロードしており、`permissions` は空です）。

Native から本体の `app.*` を呼ぶとき（[Native から本体の `app.*` を呼ぶ](/reference/native-protocol#calling-the-core-from-native)）は、JS と同じ権限が要ります。権限は呼ぶたびに確かめられ、宣言していない権限の API はエラー（コード `-32004`）になります。無効化された Extension からの呼び出しも断られます。

ネットワークで待ち受ける・アプリの窓の中に描く Native は、[`net:listen` / `window:embed`](#declaration-only) を宣言してください。

Native の部分を持つ Extension を公開するときは、何を読み書きし、どこに通信するのかを `description` や配布ページで説明してください。Native の仕組みは [Native Runtime プロトコル](/reference/native-protocol) を参照してください。

## 宣言のベストプラクティス

- **必要な権限だけを宣言する**: 使っていない API の権限は書かないでください。ユーザーが Extension の振る舞いを把握しやすくなります
- **ホストを限定する**: 通信先が決まっているなら `net:fetch` ではなく `net:fetch:<host>` を使います
- **読み取りで済むなら書き込み権限を付けない**: `app.metadata.get` や `app.tags.list` は権限なしで使えます
- **API キーは `secret` 設定で受け取る**: 設定スキーマの `type: "secret"` で受け取った値は `app.settings.get` で読めるため、`keychain:*` 権限は不要です。`keychain:*` は設定画面を介さずに値を保存したいときに使います（[manifest.json](/reference/manifest#secret)）
- **権限エラーを握りつぶさない**: `try` / `catch` で受けて、ログや通知で原因が分かるようにします
- **権限を変えたらバージョンを上げる**: 付与される権限はインストール時に決まるため、再インストールが必要です
