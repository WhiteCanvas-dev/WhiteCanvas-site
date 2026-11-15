# Native Runtime プロトコル

Native Runtime の Extension は、コアが子プロセスとして起動する独立した実行ファイルです。コアとは標準入出力（stdin / stdout）を使った **JSON-RPC 2.0** でやり取りします。このページでは、Native 側の実装に必要なメッセージ形式・ライフサイクル・エラー時の挙動をまとめます。

Runtime の選び方は [Runtime（JS / Native / Hybrid）](/develop/runtimes) を参照してください。

## 仕組みの概要

| 項目 | 内容 |
|------|------|
| プロセス | Extension ごとに 1 プロセス。コアが子プロセスとして起動する（Windows ではコンソールウィンドウを出さない） |
| 通信路 | コア → Native は stdin、Native → コアは stdout。どちらも **1 行に 1 つの JSON** |
| プロトコル | JSON-RPC 2.0（LSP と同じく stdio 上でやり取りする方式） |
| 起動のタイミング | 最初のリクエストが来たとき（遅延起動）。アプリ起動時には起動しない |
| 同時実行 | 同じプロセスに複数のリクエストが同時に届く。応答は `id` で対応付けられるので、順不同で返してよい |
| 使える言語 | stdin / stdout を読み書きできれば何でもよい。同梱の実装はすべて Rust |
| `app.*` API | Native 側からは呼べない。必要なら JS 部分を持つハイブリッド構成にする（[JS からの呼び出し](#calling-from-js)） |

## manifest での宣言

Native のバイナリは manifest の `nativeEntry` で指定します。各フィールドの詳細は [manifest.json](/reference/manifest) を参照してください。

| フィールド | Native との関係 |
|-----------|----------------|
| `nativeEntry` | 実行ファイルのパス（Extension のルートからの相対パス）。文字列か、OS 別のオブジェクト `{ "windows": ..., "macos": ..., "linux": ... }` で書く。実行中の OS のキーが無ければ Native エントリが無いものとして扱われる |
| `entry` | JS エントリ。`nativeEntry` と併用するとハイブリッド Extension になる |
| `provides` | 他の Extension に公開する API 名。JS 側で `app.ext.provide` しない名前は、**API 名をそのまま JSON-RPC の `method` として** Native に届く |
| `fileTypes.archive` | 書庫ハンドラとして扱う拡張子。宣言すると、コアがその形式の書庫を読むときに Native を呼ぶ（[書庫ハンドラの契約](#archive-handler-contract)） |
| `runtime` | 表示用（`"native"` / `"hybrid"` など）。起動の判定には使われない |

```json
{
  "id": "my-7z-handler",
  "version": "0.1.0",
  "minAppVersion": "0.1.0",
  "runtime": "native",
  "permissions": ["archive:read", "media:read"],
  "nativeEntry": { "windows": "bin/windows/plugin.exe" },
  "fileTypes": { "archive": ["7z", "cb7"] }
}
```

同梱の実装は、バイナリを `bin/<os>/plugin.exe` に置いています。バイナリと同じフォルダに置いた補助ファイル（外部ツールの実行ファイルなど）は、`initialize` で渡される `extensionDir` から参照できます。

## メッセージ形式

メッセージは JSON-RPC 2.0 の形式で、改行（`\n`）で区切って 1 行ずつ送ります。1 つの JSON の途中に改行を入れてはいけません。

| 種類 | 向き | 形 |
|------|------|----|
| リクエスト | コア → Native | `{"jsonrpc":"2.0","method":"...","params":{...},"id":1}` |
| 成功応答 | Native → コア | `{"jsonrpc":"2.0","result":...,"id":1}` |
| 失敗応答 | Native → コア | `{"jsonrpc":"2.0","error":{"code":-32000,"message":"..."},"id":1}` |
| 通知 | Native → コア | `{"jsonrpc":"2.0","method":"progress.update","params":{...}}`（`id` なし） |

```json
// リクエスト（コア → Native）
{"jsonrpc":"2.0","method":"archive/listEntries","params":{"path":"D:\\books\\a.zip"},"id":3}

// 成功応答（Native → コア）
{"jsonrpc":"2.0","id":3,"result":[{"entryPath":"001.jpg","size":204800,"mediaType":"image","hasImage":true,"hasVideo":false}]}

// 失敗応答（Native → コア）
{"jsonrpc":"2.0","id":3,"error":{"code":-32000,"message":"invalid zip archive"}}

// 通知（Native → コア。応答は返らない）
{"jsonrpc":"2.0","method":"progress.update","params":{"taskId":"t1","current":50,"total":100}}
```

応答のルール:

- `id` はリクエストで受け取った値（**数値**）をそのまま返します。`id` が無い行、または数値でない `id` の行は通知として扱われ、呼び出し側は応答を待ち続けてタイムアウトします
- `error` があれば失敗、無ければ `result` が戻り値になります（`result` を省くと `null`）
- 空行は無視されます
- 書き込むたびに stdout を flush してください。バッファに残るとコアに届きません

## メソッド名

コアはメソッド名の書式を検査しません。コアが送るメソッドと、Native 側で自由に決めるメソッドがあります。

| メソッド | 送り元 | 説明 |
|---------|--------|------|
| `initialize` | コア | 起動直後に必ず 1 回送られる（[ライフサイクル](#lifecycle)） |
| `shutdown` | コア | 停止の要求 |
| `archive/listEntries` / `archive/readEntry` | コア | `fileTypes.archive` を宣言した Extension に送られる |
| `provides` に宣言した API 名 | 他の Extension（`app.ext.call`） | 例: `app.nativeTest.echo`。API 名がそのまま `method` になる |
| 任意の名前 | 自分の JS（`app.native.call`） | 例: `wd/tag`、`wd/models` |

同梱の実装は `<カテゴリ>/<アクション>` の形（`archive/readEntry`、`wd/tag`、`test/echo`）で名前を付けています。独自のメソッドもこの形にそろえることをおすすめします。

## ライフサイクル {#lifecycle}

```
コア   → {"jsonrpc":"2.0","method":"initialize","params":{"appVersion":"0.1.0","dataDir":"...","extensionDir":"..."},"id":0}
Native → {"jsonrpc":"2.0","id":0,"result":{"ok":true}}
（以後、通常のリクエスト / 応答 / 通知）
コア   → {"jsonrpc":"2.0","method":"shutdown","params":{},"id":42}
Native → {"jsonrpc":"2.0","id":42,"result":null}
（Native は応答後に終了する）
```

### 起動と `initialize`

最初のリクエストが来た時点でコアがプロセスを起動し、まず `initialize` を送ります。応答が返ってから本来のリクエストを送ります。

| params | 型 | 説明 |
|--------|----|------|
| `appVersion` | string | WhiteCanvas のバージョン |
| `dataDir` | string | Extension 専用の永続データ置き場（プロファイル内の `ext-data/<id>/`）。コアが作成しておく。Extension の更新やアンインストールでは消えないので、モデルやキャッシュなど大きなファイルはここに置く |
| `extensionDir` | string | 実行ファイルのあるディレクトリ。同梱した補助ファイルの参照に使う。Extension を更新すると中身は置き換わるため、書き込み先には使わない |

- 戻り値の形は自由です（コアはログに記録するだけです）。同梱の実装は `{ "ok": true }` などを返しています
- `initialize` が 60 秒以内に返らない、またはエラーを返すと起動は失敗扱いになり、その呼び出しはエラーになります
- プロセスの作業ディレクトリは指定されません。ファイルは相対パスではなく `dataDir` / `extensionDir` を基準に参照してください

### 停止と `shutdown`

Extension の無効化・アンインストール・再インストールのとき、そしてアプリの終了時に、コアは起動中のプロセスに `shutdown` を送ります。**5 秒以内に応答が無ければプロセスを強制終了**します。

- 処理中のリクエストがあれば、それを終えてから応答して終了するのが安全です（同梱の実装はワーカーの終了を待ってから応答しています）
- stdin が閉じられた（EOF）ときも終了してください。同梱の実装はいずれも、stdin を読み切ったらループを抜けて終了します

## 並列リクエスト

コアは stdout を常に読み続け、応答を `id` で呼び出し元に振り分けます。そのため同じ Native プロセスに対して複数のリクエストが同時に送られます（例: サムネイル生成の並列ワーカーが同じ書庫ハンドラを呼ぶ）。

- 応答は受け取った順でなくてかまいません。リクエストごとにスレッドを立てて処理すると並列に処理できます
- 複数のスレッドから stdout に書くときは、**1 行単位で排他**してください（行が混ざると JSON として読めなくなります）
- 1 件ずつ順番に処理する実装でも動作はしますが、後ろのリクエストが待たされ、タイムアウトしやすくなります

## コアが解釈する通知 {#notifications-the-core-interprets}

`id` の無い行は通知として処理されます。コアが意味を持たせているのは次の 5 つです。

| method | params | コアの処理 |
|--------|--------|-----------|
| `progress.update` | 任意のオブジェクト（例: `{ taskId, current, total }`） | アプリ内イベント `ext:<id>:progress` を発行する。ペイロードは `params` に `extensionId` を加えたもの。イベント名に使えない文字は `-` に置き換わる（`wd.tagger` → `ext:wd-tagger:progress`）。`params` がオブジェクトでなければ `{ value: params }` に包まれる |
| `notify.post` | `{ id?, type?, title, body?, errorDetail?, progress?, details?, action? }` | 通知センターに出す（JS の [`app.notify.post`](/reference/api#app-notify-post) と同じ）。`type` は `info`（既定）/ `success` / `warning` / `error` / `progress` |
| `notify.update` | `{ id, patch }` | `id` を付けて出した通知に `patch` の項目だけを重ねる（JS の [`app.notify.update`](/reference/api#app-notify-update) と同じ） |
| `notify.dismiss` | `{ id }` | `id` を付けて出した通知を消す（JS の [`app.notify.dismiss`](/reference/api#app-notify-dismiss) と同じ） |
| `log` | `{ level?, message }` | DevTools のコンソールに出す。`level` は `info`（既定）/ `warn` / `error` |

これ以外の通知は、DevTools のコンソールに `[native notify] <method>` として記録されるだけです。

`notify.*` は、モデルのダウンロード完了など **Native 側で完結する処理の経過や結果** をユーザーに知らせるのに使います（参考: wd.tagger）。`id` は JS から出した通知と同じ名前空間（その Extension ごと）なので、JS で出した通知を Native から更新することもできます。`action` のボタンを押すと、その Extension の JS 側の Hook が発火します（Native には届きません）。項目の意味は [Extension の通知](/develop/ui#notifications) を参照してください。

```json
{"jsonrpc":"2.0","method":"notify.post","params":{"id":"download","type":"progress","title":"モデルをダウンロード中","progress":{"current":3,"total":10}}}
{"jsonrpc":"2.0","method":"notify.update","params":{"id":"download","patch":{"type":"success","title":"ダウンロードしました","progress":null}}}
```

## stdout と stderr

| 出力先 | 扱い |
|--------|------|
| stdout | JSON-RPC 専用。JSON として読めない行はエラーとして DevTools に記録され、読み飛ばされる（その行が応答のつもりだった場合、呼び出しはタイムアウトする） |
| stderr | デバッグ出力用。コアは起動直後から常に読み続ける。先頭 100 行は DevTools のコンソールに `warn` として流れ、それ以降は 1000 行ごとに 1 行だけ記録される |

デバッグ用の `println!` を stdout に書くのはよくある失敗です。ログは stderr か `log` 通知に出してください。

## バイナリデータの扱い

JSON に大きなバイナリを埋め込むと応答が巨大になります。画像などを生成する処理では、ファイルに書き出して **パスを返す** ことをおすすめします（書き出し先は `dataDir` など）。

例外として、書庫ハンドラの `archive/readEntry` は、エントリの中身を **base64 文字列** で返すことがコアとの取り決めになっています（[書庫ハンドラの契約](#archive-handler-contract)）。

## エラー

### エラー応答とコード

失敗はエラー応答（`error: { code, message }`）で返します。コアは `code` によって処理を変えません。エラーオブジェクトはそのまま呼び出し元に渡されるので、`message` には呼び出し側が判断に使える文字列を入れてください。

コードは JSON-RPC 2.0 の標準コードと、次の値を目安に使い分けることをおすすめします。

| コード | 名前 | 意味 |
|--------|------|------|
| `-32700` | `PARSE_ERROR` | JSON が不正 |
| `-32601` | `METHOD_NOT_FOUND` | 未対応のメソッド |
| `-32602` | `INVALID_PARAMS` | パラメータが不正 |
| `-32000` | — | 処理の失敗（汎用。同梱の実装はおもにこれを使う） |
| `-32001` | `FILE_NOT_FOUND` | 対象ファイルが存在しない |
| `-32002` | `UNSUPPORTED_FORMAT` | 非対応のフォーマット |
| `-32003` | `PROCESS_ERROR` | 処理失敗・内部エラー |
| `-32004` | `PERMISSION_DENIED` | 権限エラー |

### 呼び出し側に届くエラー

JS から [`app.native.call`](/reference/api#app-native-call) や [`app.ext.call`](/reference/api#app-ext-call) で呼んだ場合、失敗は `Error` の例外になります。エラー応答の場合、`e.message` は `RPC エラー: ` に続けてエラーオブジェクトの JSON が入った文字列です。

```js
try {
  app.native.call('wd/tag', { imagePath: path })
} catch (e) {
  // 例: RPC エラー: {"code":-32000,"message":"downloading: ..."}
  if (e.message.indexOf('downloading:') >= 0) { /* ダウンロード中 */ }
}
```

wd.tagger のように `message` の先頭に機械判定用の接頭辞（`downloading:` など）を付けておくと、呼び出し側で分岐しやすくなります。

## タイムアウトとクラッシュ

| ケース | コアの挙動 |
|--------|-----------|
| タイムアウト | 呼び出しごとに上限がある（`app.native.call` / `app.ext.call` は既定 60 秒で `timeoutMs` で変更可、`archive/listEntries` は 60 秒、`archive/readEntry` は 120 秒）。超えた呼び出しはエラーになり、**再試行しない**。待っている間にプロセスから何も（他の応答・通知も）届かなかった場合は固まったとみなしてプロセスを強制終了し、次の呼び出しで起動し直す。他のリクエストに応答していた（忙しいだけ）場合はプロセスを生かしたままにし、遅れて届いた応答は捨てる。**クラッシュ回数には数えない** |
| プロセスの終了 | stdout が閉じた（EOF）・stdin に書き込めないときは、プロセスを破棄して **その場で 1 回だけ起動し直し、同じリクエストを再試行** する。再試行も失敗すればエラー |
| 自動無効化 | **30 秒以内に 3 回** プロセスが終了すると、Extension を自動で無効化し、通知センターに知らせる。この回数は同じ Extension の JS 側の Hook 例外と合算される。ユーザーは設定画面から再び有効にできる |
| 無効化・アンインストール・再インストール | `shutdown` を送り、5 秒以内に応答が無ければ強制終了する |

プロセスが落ちたときは同じリクエストが再送されることがあるので、リクエストの処理は **2 回実行されても困らない** ように作ってください。

## JS からの呼び出し {#calling-from-js}

Native を呼ぶ経路は次の 3 つです。

| 経路 | 呼び出し側 | `method` | 権限 |
|------|-----------|----------|------|
| [`app.native.call(method, params?, opts?)`](/reference/api#app-native-call) | 同じ Extension の JS（ハイブリッド） | 任意 | 不要 |
| [`app.ext.call(api, params?, opts?)`](/reference/api#app-ext-call) | 他の Extension | `provides` に宣言した API 名 | 呼び出し側に `ext:call` |
| コア | 書庫の読み取りなど | `archive/listEntries` など | — |

`app.native.call` は自分の `nativeEntry` のバイナリだけを呼べます。戻り値は応答の `result`（JSON）で、`opts.timeoutMs` で待ち時間の上限（既定 60000）を変えられます。Extension が無効化されていると呼べません。

```js
// plugins/main.js（ハイブリッド Extension の JS 側）
var r = app.native.call('wd/tag', { imagePath: path, threads: 0 }, { timeoutMs: 120000 })
```

`provides` については次の点に注意してください。

- `provides` に宣言した API は、JS 側で [`app.ext.provide`](/reference/api#app-ext-provide) すると **JS のハンドラが優先** されます。JS で設定を読んでから `app.native.call` で Native に渡す、という構成（wd.tagger）がこれにあたります
- JS で `provide` しない名前は、Native に `method` = API 名で届きます（`app.nativeTest.echo` を公開すれば、`method` も `app.nativeTest.echo`）
- Native はストリーミング（`app.ext.call` の `onChunk`）に対応していません。チャンクは流れず、通常の呼び出しとして 1 回で結果を返します

Extension 間の呼び出しの全体像は [Extension 間の呼び出し](/develop/extension-calls) を参照してください。

## 書庫ハンドラの契約 {#archive-handler-contract}

manifest の `fileTypes.archive` に拡張子を宣言した Native Extension は、その形式の書庫ハンドラになります。コアは書庫を読むとき、有効な Extension の中から拡張子が一致するもの（大文字小文字は区別しない）を探して次のメソッドを呼びます。

| method | params | 戻り値 | タイムアウト |
|--------|--------|--------|-------------|
| `archive/listEntries` | `{ path }`（書庫ファイルの絶対パス） | エントリの配列 `[{ entryPath, size, mediaType, hasImage, hasVideo }]` | 60 秒 |
| `archive/readEntry` | `{ path, entryPath }` | エントリの中身を base64 でエンコードした文字列 | 120 秒 |

- `mediaType` は `"image"` か `"video"`。画像・動画以外のエントリやディレクトリは配列に含めません
- `hasImage` / `hasVideo` は `mediaType` に合わせて `true` / `false` を入れます
- 表紙サムネイルには、`hasImage` が `true` のエントリのうち `entryPath` の昇順で最初のものが使われます

右クリックメニューの登録や親書庫の更新への追従（[`media-indexed`](/reference/hooks#hook-media-indexed) を購読して `app.archive.syncVirtual` を呼ぶ）は JS 側の役割です。archive-zip はこの両方を持つハイブリッド構成です。右クリックメニューや自動追従が要らなければ、Native だけでも書庫ハンドラを作れます。

## 参考実装

| Extension | 構成 | 見どころ |
|-----------|------|---------|
| archive-zip | ハイブリッド（Rust + JS） | 書庫ハンドラの基本形。リクエストごとのスレッド処理、stdout の 1 行単位の排他、`shutdown` でワーカーを待ってから終了 |
| wd.tagger | ハイブリッド（Rust + JS） | `dataDir` へのモデルのダウンロード、`progress.update` / `notify.post` 通知、JS 側で `provide` して `app.native.call` で Native を呼ぶ構成、`message` の接頭辞によるエラー判定 |

どちらも同梱 Extension なので、インストール後に `<プロファイル>/ext-cache/<ID>/` で JS と Rust のソースを読めます（[ソースを読む](/develop/#reading-sources)）。各 Extension の機能は [同梱 Extension](/bundled-extensions) を参照してください。

## 最小の Native Extension

JS から `app.native.call` で呼ぶ、ハイブリッド構成の最小例です。

```
hello-native/
├── manifest.json
├── plugins/
│   └── main.js
├── bin/
│   └── windows/
│       └── plugin.exe      ← native/ をビルドした実行ファイルをコピーする
└── native/
    ├── Cargo.toml
    └── src/main.rs
```

```json
// manifest.json
{
  "id": "hello-native",
  "name": "Hello Native",
  "version": "0.1.0",
  "minAppVersion": "0.1.0",
  "type": "extension",
  "runtime": "hybrid",
  "permissions": [],
  "entry": "plugins/main.js",
  "nativeEntry": { "windows": "bin/windows/plugin.exe" }
}
```

```toml
# native/Cargo.toml
[package]
name = "hello-native"
version = "0.1.0"
edition = "2021"

[dependencies]
serde_json = "1"

[profile.release]
opt-level = "s"
strip = true
```

```rust
// native/src/main.rs
use serde_json::{json, Value};
use std::io::{self, BufRead, Write};
use std::sync::{Arc, Mutex};
use std::thread;

type Out = Arc<Mutex<io::Stdout>>;

fn main() {
    let out: Out = Arc::new(Mutex::new(io::stdout()));
    let mut workers: Vec<thread::JoinHandle<()>> = Vec::new();
    let mut data_dir = String::new();

    // stdin が閉じたら（EOF）ループを抜けて終了する
    for line in io::stdin().lock().lines() {
        let Ok(line) = line else { break };
        if line.trim().is_empty() {
            continue;
        }
        let req: Value = match serde_json::from_str(&line) {
            Ok(v) => v,
            Err(e) => {
                eprintln!("[hello-native] JSON parse error: {e}"); // ログは stderr へ
                continue;
            }
        };
        let id = req.get("id").cloned().unwrap_or(Value::Null);
        let method = req.get("method").and_then(Value::as_str).unwrap_or("").to_string();
        let params = req.get("params").cloned().unwrap_or(Value::Null);

        match method.as_str() {
            "initialize" => {
                if let Some(d) = params.get("dataDir").and_then(Value::as_str) {
                    data_dir = d.to_string();
                }
                write_line(&out, &ok(id, json!({ "ok": true })));
            }
            "shutdown" => {
                // 処理中のリクエストを終えてから応答して終了する
                for w in workers.drain(..) {
                    let _ = w.join();
                }
                write_line(&out, &ok(id, Value::Null));
                break;
            }
            _ => {
                // リクエストごとにスレッドで処理する（応答の順番は問わない）
                workers.retain(|w| !w.is_finished());
                let out = out.clone();
                let data_dir = data_dir.clone();
                workers.push(thread::spawn(move || {
                    let resp = dispatch(&out, id, &method, &params, &data_dir);
                    write_line(&out, &resp);
                }));
            }
        }
    }
}

fn dispatch(out: &Out, id: Value, method: &str, params: &Value, data_dir: &str) -> Value {
    match method {
        "hello/echo" => ok(id, json!({ "echo": params, "dataDir": data_dir })),
        "hello/count" => {
            let total = params.get("total").and_then(Value::as_u64).unwrap_or(3);
            for i in 1..=total {
                notify(out, "progress.update", json!({ "taskId": "count", "current": i, "total": total }));
            }
            notify(out, "log", json!({ "level": "info", "message": format!("counted {total}") }));
            ok(id, json!({ "counted": total }))
        }
        other => err(id, -32601, &format!("unknown method: {other}")),
    }
}

fn ok(id: Value, result: Value) -> Value {
    json!({ "jsonrpc": "2.0", "id": id, "result": result })
}

fn err(id: Value, code: i64, message: &str) -> Value {
    json!({ "jsonrpc": "2.0", "id": id, "error": { "code": code, "message": message } })
}

fn notify(out: &Out, method: &str, params: Value) {
    write_line(out, &json!({ "jsonrpc": "2.0", "method": method, "params": params }));
}

// 1 行単位で排他して書き、毎回 flush する
fn write_line(out: &Out, v: &Value) {
    let mut line = serde_json::to_string(v).unwrap_or_default();
    line.push('\n');
    let mut o = out.lock().unwrap_or_else(|e| e.into_inner());
    let _ = o.write_all(line.as_bytes());
    let _ = o.flush();
}
```

```js
// plugins/main.js
try {
  var r = app.native.call('hello/echo', { text: 'hi' }, { timeoutMs: 10000 })
  console.log('[hello-native] ' + JSON.stringify(r))
} catch (e) {
  console.error('[hello-native] ' + e.message)
}
```

`cargo build --release` でできた実行ファイルを `bin/windows/plugin.exe` にコピーしてから、Extension をパッケージします。パッケージとインストールの手順は [手元で動かす](/develop/local#native) を参照してください。
