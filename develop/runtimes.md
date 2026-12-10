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
- `setTimeout` や `import` はありません。少し待ってから処理するときは `app.timer.after(ms, meta?)` を使います（時間が来ると、自分にだけ Hook `timer` が届きます）。ファイル分割もできないので、エントリは 1 ファイルにまとめます。

### 作業用スレッド（`workerHooks`） {#worker-hooks}

ffmpeg を何度も呼ぶ生成のような重い Hook を処理している間、同じ Extension のほかの Hook（`selection-changed` など）は待たされます。manifest の `workerHooks` に Hook 名を書くと、その Hook だけを**作業用スレッド**で処理できます。

```json
{
  "hooks": ["app-started", "contact-sheet:generate", "contact-sheet:generated", "selection-changed"],
  "workerHooks": ["contact-sheet:generate"]
}
```

- 作業用スレッドは、**同じスクリプトを動かすもう 1 つのランタイム**です。`workerHooks` に書いた Hook は作業用スレッドにだけ届き、ほかの Hook・`app-started`・サムネイラー・`app.ext.provide` で公開した API は、もとのスレッドだけで動きます。`workerHooks` の Hook は `hooks` にも書きます。
- **2 つのランタイムは変数を共有しません。** 受け渡しが要るときは `app.storage` / `app.metadata` に書くか、コアの Hook で知らせてもらいます（公式の `video-contact-sheet` は、作業用スレッドで作り終えたことを `contact-sheet:generated` でもとのスレッドが受け、右パネルに出し直しています）。
- スクリプトは作業用スレッドでも上から実行されます。一度だけにしたい処理は `app.runtime.isWorker()`（作業用スレッドなら `true`）で分けます。

```js
// 公開 API の登録は、もとのスレッドだけで行う
if (!app.runtime.isWorker()) {
  app.ext.provide('myExt.status', function () { return { ok: true }; });
}

// workerHooks に書いた Hook。作業用スレッドで動くので、重くてもほかの Hook を止めない
app.hooks.register('my-ext:generate', function (p) {
  generate(p.mediaId);
});
```

数分かかる ffmpeg の変換は、スレッドを分けるより `app.ffmpeg.start` で裏に回すほうが向いています（[動画・画像を処理する](/develop/media-processing#ffmpeg-start)）。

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

### Native から本体の `app.*` を呼ぶ {#native-calls-core}

Native の Extension も、JS の Extension と同じ `app.*` を呼べます。アプリからのリクエストと向きが逆なだけで、形は同じです。**標準出力に `method` と `id` を持つ行を書く**と、アプリが処理して、応答を標準入力に返します。

```json
// Native → アプリ（標準出力）。method は app.<名前空間>.<メソッド>、params は JS の引数と同じ名前のオブジェクト
{"jsonrpc":"2.0","id":"nt-1","method":"app.media.query","params":{"query":"type:image","limit":50}}

// アプリ → Native（標準入力）。id はそのまま返る
{"jsonrpc":"2.0","id":"nt-1","result":{"items":[],"total":0}}
{"jsonrpc":"2.0","id":"nt-1","error":{"code":-32004,"message":"PERMISSION_ERROR: 'media:read' 権限がありません"}}
```

- **標準入力には 2 種類の行が届きます。** `method` があるのはアプリからのリクエスト、`method` が無いのは自分の依頼への応答です。取り違えないよう、自分の `id` は文字列にするなど、アプリが付ける `id` と別の形にします。
- **権限は JS と同じです。** manifest の `permissions` に宣言した権限の API だけを呼べます。戻り値の形とエラーの文言も JS と同じです。無効化された Extension の依頼は断られます。
- 応答を待つ間も、アプリからのリクエストは届きます。リクエストを処理している最中に `app.*` を呼んでも構いません。
- **呼べないのは、JS の関数を引数に取る API** です（`app.hooks.register`・`app.ext.provide`・`app.net.stream` など）。Hook の購読やメニューの登録が要るなら、JS を足して Hybrid にします。

```rust
// 最小の例（Rust）。応答を待っている依頼を、id ごとに覚えておく
type Waiters = Arc<Mutex<HashMap<String, mpsc::Sender<Value>>>>;
static NEXT_ID: AtomicU64 = AtomicU64::new(1);

// 標準入力を読むループの中: method の無い行は、自分の依頼への応答として待ち手に渡す
//   if req.get("method").is_none() {
//       if let Some(tx) = waiters.lock().unwrap().remove(req["id"].as_str().unwrap_or("")) { let _ = tx.send(req); }
//       continue;
//   }

fn call_core(stdout: &Mutex<io::Stdout>, waiters: &Waiters, method: &str, params: Value) -> Result<Value, String> {
    let id = format!("nt-{}", NEXT_ID.fetch_add(1, Ordering::Relaxed));   // アプリの id と混ざらない形にする
    let (tx, rx) = mpsc::channel();
    waiters.lock().unwrap().insert(id.clone(), tx);
    let mut line = json!({ "jsonrpc": "2.0", "id": id, "method": method, "params": params }).to_string();
    line.push('\n');
    {
        let mut out = stdout.lock().unwrap();                              // 1 行ずつ、ほかの書き込みと混ざらないように
        out.write_all(line.as_bytes()).map_err(|e| e.to_string())?;
        out.flush().map_err(|e| e.to_string())?;
    }
    let reply = rx.recv_timeout(Duration::from_secs(50)).map_err(|_| "no reply from the app".to_string())?;
    match reply.get("error") {
        Some(e) => Err(e["message"].as_str().unwrap_or("error").to_string()),
        None => Ok(reply.get("result").cloned().unwrap_or(Value::Null)),
    }
}

// 使う側: let found = call_core(&stdout, &waiters, "app.media.query", json!({ "query": "type:video", "limit": 20 }))?;
```

行の見分け方・エラーコードなどの詳しい決まりは [Native Runtime プロトコル](/reference/native-protocol) を参照してください。公式の `remote-viewer`（ブラウザから見るための待ち受け）が、この方法で検索・サムネイル・書庫の読み取りを行っています。

### Native が呼ばれる経路

| 経路 | 内容 |
|------|------|
| `provides` | manifest の `provides` に書いた API 名が、そのまま JSON-RPC のメソッド名になります。他の Extension は `app.ext.call` で呼びます（[Extension 間の呼び出し](/develop/extension-calls)） |
| `fileTypes.archive` / `fileSignatures.archive` | 書庫の拡張子と、中身の先頭のバイトを宣言すると、その形式の書庫の読み取りをアプリが Native に依頼します（`archive-zip` などの書庫ハンドラ。[プロバイダーを作る](/develop/providers#archive-handler)） |
| `app.native.call` | 同じ Extension の JS から呼びます（下記の Hybrid） |

メッセージの形式・メソッド・エラーコードの詳細は [Native Runtime プロトコル](/reference/native-protocol) を参照してください。

### 申告だけの権限 {#declared-permissions}

Native のプロセスは普通のプログラムなので、ポートを開くことも窓を作ることもアプリは止められません。次の 2 つは、**利用者に知らせるための申告**です。入れる前の確認で、強い権限として目立つように出ます。当てはまることをする Extension は、manifest の `permissions` に書いてください。

| 権限 | 書くとき |
|------|---------|
| `net:listen` | 自分で HTTP サーバーなどを立てて、ネットワークで待ち受ける |
| `window:embed` | アプリの窓の中に自分で描く（動画の再生を引き受けるプレーヤー。[プロバイダーを作る](/develop/providers#player)） |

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
| `app.*` API | 使える | 使える（標準出力で依頼する。関数を渡す API は除く） | 両方で使える |
| UI 登録・Hook の購読 | できる | できない | JS 側でできる |
| 重い処理 | 不向き（同じ Extension の他の処理が止まる） | 向いている（別プロセス・並列に処理できる） | Native 側に任せる |
| クラッシュの影響 | Extension が止まる（アプリは落ちない） | プロセスが落ちても自動で再起動 | それぞれ同じ |
| 配布物 | JS ファイル | OS ごとの実行ファイル | 両方 |
| 手軽さ | 高い | ビルド環境が必要 | ビルド環境が必要 |

## 選び方

1. **まず JS で書けないか考えます。** UI 連携・メタデータの読み書き・Web API との通信は JS で十分です。
2. **CPU を長く使う処理があるなら Native を足します。** 画像処理・推論・独自形式の書庫などです。
3. **Hook の購読・メニュー・設定の読み取りが要るなら Hybrid にします。** JS が `app.*` で情報を集め、`app.native.call` で Native に渡します。Native が自分で `app.*` を呼ぶこともできます（[Native から本体の `app.*` を呼ぶ](#native-calls-core)）。
4. **書庫の形式を追加するだけなら Native だけでも作れます。** `fileTypes.archive` を宣言すると、アプリが直接 Native を呼びます。

## 同梱 Extension の実例

| Extension | 形 | 構成 |
|-----------|----|-----|
| `claude.provider` / `openai.provider` | JS | `app.net.stream` で AI の API とストリーミング通信し、`provides` で AI チャットに提供 |
| `archive-zip` | Hybrid | JS が右クリックメニューと `media-indexed` での自動展開を担当し、Native が ZIP の中身を読む（`fileTypes.archive`） |
| `wd.tagger` | Hybrid | JS が `tagger:wd.*` を `provide` して設定を読み、`app.native.call` で Native の ONNX 推論を呼ぶ。モデルは `dataDir` にダウンロード |
| `video-contact-sheet` | JS | ffmpeg を何度も呼ぶ生成の Hook を `workerHooks` で作業用スレッドに回す |
| `video-convert` | JS | `app.ffmpeg.start` で変換を裏に回し、ページタブで結果を見せる |
| `remote-viewer` | Hybrid | Native が HTTP で待ち受け（`net:listen`）、標準出力から `app.*` を呼んで検索・配信する |
| `player-mpv`（公開の準備中） | Native | アプリの窓の中に映像を描く（`window:embed`）。`player:mpv.*` を `provides` で公開 |

同梱していない公式の Extension（`video-convert`・`remote-viewer` など）は、Extension 欄の **探す** から入れられます。Extension のソースは、インストール後に `<プロファイル>/ext-cache/<ID>/` で読めます。最小構成のサンプル `hello-ext`（JS）と `hello-native`（Hybrid。JS が右クリックのメニューと通知、Rust で書いた Native がファイルの処理）は、[サンプル集](https://github.com/WhiteCanvas-dev/WhiteCanvas-samples) で読めます。
