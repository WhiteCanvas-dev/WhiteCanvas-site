# Runtime（JS / Native / Hybrid）

Extension の処理を動かす方式（Runtime）は 2 種類あり、組み合わせを含めて 3 つの形で書けます。

| 形 | manifest | 動く場所 |
|----|----------|---------|
| **JS** | `entry` だけ | アプリ内の QuickJS（JavaScript エンジン） |
| **Native** | `nativeEntry` だけ | 別プロセスの実行ファイル |
| **Hybrid** | `entry` と `nativeEntry` の両方 | JS と Native を同じ Extension に同梱 |

どの Runtime を起動するかは `entry` / `nativeEntry` の有無だけで決まります。manifest の `runtime` フィールド（`"quickjs"` / `"native"` / `"hybrid"` など）は表示用で、動作には影響しません。

ユーザーから見ると、どれも同じ「Extension」としてインストール・有効化・無効化できます。

## JS Runtime

JavaScript で書いた Extension を、アプリ本体の中の QuickJS で実行します。アプリの画面（WebView）とは完全に切り離されていて、使えるのは `app.*` API と `console` だけです（[サンドボックス](/develop/#サンドボックス)）。

```json
{
  "id": "my-extension",
  "name": "My Extension",
  "version": "0.1.0",
  "minAppVersion": "0.1.0",
  "entry": "plugins/main.js"
}
```

`entry` は `"plugins/main.js"` と `{ "js": "plugins/main.js" }` のどちらの書き方でも構いません。

### 実行のされ方

- Extension ごとに専用のスレッドがあり、その上で JS が動きます。
- `app.*` はすべて**同期呼び出し**です。DB 検索や HTTP 通信も、結果が返るまでその場で待ちます。
- 同じ Extension のハンドラは **1 つずつ順に**実行されます。あるハンドラが長い処理（`app.net.stream` でのストリーミング受信など）をしている間、その Extension への次の Hook は待たされます。別の Extension には影響しません。
- `setTimeout` や `import` はありません。ファイル分割もできないので、エントリは 1 ファイルにまとめます。

### 向いている処理

- 右クリックメニュー・右パネル・サイドパネル・モーダルなどの UI 連携
- 取り込み時のメタデータ解析（PNG チャンクのテキスト解析など）やタグ付け
- 外部の Web API との通信（`app.net.fetch`）
- 他の Extension や Native の結果を組み合わせる処理

## Native Runtime

Rust などで作った実行ファイルを、アプリとは**別のプロセス**として起動します。アプリとは標準入出力で JSON-RPC 2.0 をやり取りします（1 行に 1 メッセージ）。

::: warning Native はアプリの外で動く
Native の実行ファイルは、ユーザーの PC でユーザーの権限で動く普通のプログラムです。JS Runtime の権限や Skin の隔離のような仕組みはなく、**アプリは何も制限しません**。ユーザーから見ると「あなたを信頼して実行ファイルを動かす」ことになるので、Native が本当に必要なときだけ使い（下の「向いている処理」）、配布するときは Native を含むことと何をするかを説明してください。公式の配布基盤では、同梱・公式インデックス以外の Native Extension には警告を出す予定です。
:::

```json
{
  "id": "my-native",
  "name": "My Native Extension",
  "version": "0.1.0",
  "minAppVersion": "0.1.0",
  "provides": ["app.myNative.process"],
  "nativeEntry": { "windows": "bin/windows/plugin.exe" }
}
```

`nativeEntry` は OS ごとのパスを書くオブジェクトです（キーは `windows` / `macos` / `linux`）。

### 実行のされ方

- プロセスは**必要になったときに起動**します（最初の呼び出し時）。起動直後に `initialize` が送られ、永続データ置き場 `dataDir`（Extension を更新・アンインストールしても消えない）と、実行ファイルのあるフォルダ `extensionDir` が渡されます。
- アプリは同じプロセスに**複数のリクエストを同時に**送ります。応答は `id` で対応付けるので、受け取った順に返す必要はありません。
- `id` を付けないメッセージは通知として扱われます。進捗（`progress.update`）・通知センターへの投稿と更新・削除（`notify.post` / `notify.update` / `notify.dismiss`）・ログ（`log`）を送れます。
- 標準出力には JSON-RPC のメッセージだけを書きます。デバッグ出力は標準エラー出力へ書いてください（DevTools のコンソールに流れます）。
- プロセスが落ちると、アプリはその場で 1 回だけ再起動してリクエストをやり直します。30 秒以内に 3 回落ちると Extension は自動で無効化されます。
- 1 回の呼び出しの待ち時間は既定で 60 秒です。

::: warning Native から `app.*` は呼べない
Native のプロセスはアプリからのリクエストに答える側です。メディアの検索やメタデータの保存など、`app.*` API を使う処理は JS 側で行います。必要なら Hybrid にして、JS が集めた情報を Native に渡します。
:::

### Native が呼ばれる経路

| 経路 | 内容 |
|------|------|
| `provides` | manifest の `provides` に書いた API 名が、そのまま JSON-RPC のメソッド名になります。他の Extension は `app.ext.call` で呼びます（[Extension 間の呼び出し](/develop/extension-calls)） |
| `fileTypes.archive` | 書庫の拡張子を宣言すると、その形式の書庫の読み取りをアプリが Native に依頼します（`archive-zip` などの書庫ハンドラ） |
| `app.native.call` | 同じ Extension の JS から呼びます（下記の Hybrid） |

メッセージの形式・メソッド・エラーコードの詳細は [Native Runtime プロトコル](/reference/native-protocol) を参照してください。

### 向いている処理

- 画像のデコード・推論（ONNX など）・書庫の展開など、CPU を使う重い処理
- 既存のネイティブライブラリを使いたい処理
- 大きなファイル（モデルなど）を扱う処理（`dataDir` に置けます）

## Hybrid

`entry` と `nativeEntry` の両方を持つ Extension です。UI の登録・Hook の購読・設定の読み取りは JS で、重い処理は Native で行います。JS からは `app.native.call` で自分の Native のメソッドを呼びます（権限は不要です）。

```json
{
  "id": "my-hybrid",
  "name": "My Hybrid Extension",
  "version": "0.1.0",
  "minAppVersion": "0.1.0",
  "entry": "plugins/main.js",
  "nativeEntry": { "windows": "bin/windows/plugin.exe" }
}
```

```js
// plugins/main.js
app.hooks.register('my-hybrid:analyze', function (payload) {
  var file = app.media.getFilePath(payload.mediaId);   // app.* は JS 側で使う（権限 media:read）
  try {
    // Native 側の "analyze/run" メソッドを呼ぶ。未起動なら起動される
    var result = app.native.call('analyze/run', { path: file.path }, { timeoutMs: 120000 });
    console.log('[my-hybrid] ' + JSON.stringify(result));
  } catch (e) {
    // Native がエラー応答を返すと例外になる（メッセージは "RPC エラー: ..."）
    console.error('[my-hybrid] ' + e.message);
  }
});
```

同じ API 名を JS（`app.ext.provide`）と Native（`provides`）の両方で提供した場合は JS 側が使われます。JS で設定値を読み、引数を整えてから Native を呼ぶ、という包み方ができます。

## 比較

| | JS | Native | Hybrid |
|-|----|--------|--------|
| 言語 | JavaScript（ES2020 相当） | 任意（実行ファイルを作れる言語） | 両方 |
| `app.*` API | 使える | 使えない | JS 側で使える |
| UI 登録・Hook の購読 | できる | できない | JS 側でできる |
| 重い処理 | 不向き（同じ Extension の他の処理が止まる） | 向いている（別プロセス・並列に処理できる） | Native 側に任せる |
| クラッシュの影響 | Extension が止まる（アプリは落ちない） | プロセスが落ちても自動で再起動 | それぞれ同じ |
| 配布物 | JS ファイル | OS ごとの実行ファイル | 両方 |
| 手軽さ | 高い | ビルド環境が必要 | ビルド環境が必要 |

## 選び方

1. **まず JS で書けないか考えます。** UI 連携・メタデータの読み書き・Web API との通信は JS で十分です。
2. **CPU を長く使う処理があるなら Native を足します。** 画像処理・推論・独自形式の書庫などです。
3. **Native の処理に設定値やメディア情報が必要なら Hybrid にします。** JS が `app.*` で情報を集め、`app.native.call` で Native に渡します。
4. **書庫の形式を追加するだけなら Native だけでも作れます。** `fileTypes.archive` を宣言すると、アプリが直接 Native を呼びます。

## 同梱 Extension の実例

| Extension | 形 | 構成 |
|-----------|----|-----|
| `claude.provider` / `openai.provider` | JS | `app.net.stream` で AI の API とストリーミング通信し、`provides` で AI チャットに提供 |
| `archive-zip` | Hybrid | JS が右クリックメニューと `media-indexed` での自動展開を担当し、Native が ZIP の中身を読む（`fileTypes.archive`） |
| `wd.tagger` | Hybrid | JS が `tagger:wd.*` を `provide` して設定を読み、`app.native.call` で Native の ONNX 推論を呼ぶ。モデルは `dataDir` にダウンロード |

同梱 Extension のソースは、インストール後に `<プロファイル>/ext-cache/<ID>/` で読めます。最小構成のサンプル `hello-ext`（JS）と `hello-native`（Hybrid。JS が右クリックのメニューと通知、Rust で書いた Native がファイルの処理）は、[サンプル集](https://github.com/WhiteCanvas-dev/WhiteCanvas-samples) で読めます。
