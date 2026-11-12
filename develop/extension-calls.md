# Extension 間の呼び出し

Extension 同士は直接通信できません。ある Extension の機能を別の Extension から使いたいときは、提供する側が API を**公開**し、使う側がコア経由でそれを**呼び出し**ます。AI チャットが接続先の AI サービスを、AI タグ付けが推論エンジンを、それぞれ別の Extension に任せているのもこの仕組みです。

```text
呼ぶ側の Extension ──app.ext.call()──→ コア ──→ 提供する側の Extension（JS / Native）
                  ←──────── 戻り値 ────────────┘
```

提供する側が JS でも Native でも、呼ぶ側の書き方は同じです。

## 本体と子（`dependsOn`） {#depends-on}

ほかの Extension と組んで初めて動く Extension は、相手の ID を manifest の `dependsOn` に書きます。たとえば Claude Provider は AI Chat が無いと使い道がないので、`"dependsOn": ["ai-chat"]` と宣言しています。このとき、依存される側（AI Chat）を**本体**、依存する側（Claude Provider）を**子**と呼びます。

```json
{
  "id": "claude.provider",
  "group": "ai-chat",
  "dependsOn": ["ai-chat"],
  "permissions": ["net:fetch"]
}
```

見た目のまとまりを決める `group` とは役割が違います。

| | `group` | `dependsOn` |
|---|---|---|
| 意味 | 同じ分野の Extension を一覧でまとめる | 相手が無いと動かない、という依存の宣言 |
| Extension 欄での表示 | 折りたためる見出しの下に並べる | 本体の下に、子を枝線でぶら下げる |
| 相手が無い・無効のとき | 何も起きない | 起動時・有効化時に警告が出る |
| ユーザーによる変更 | 鉛筆ボタンでグループ名を変えられる | 変えられない |

`dependsOn` を書くと、次のように扱われます。

- **警告**：本体が未インストール・無効のまま子が起動（または有効化）すると、DevTools と通知センターに「依存が満たされていません」と出ます。Skin の場合は、Skin を読み込んだときに通知が出ます。
- **自動では無効にならない**：子は起動したままです。本体が無いと `app.ext.call` が `ExtensionNotAvailable` を投げるので、それを受けて機能を控えめにしてください（[エラーと可用性](#errors-and-availability)）。
- **Extension 欄の親子表示**：同じグループの中で、子は本体の下に表示されます。本体が無効なら子の行に注意が出ます。ユーザーが本体のグループを変えると、子も一緒に移ります。最初の表示を揃えるため、子の `group` も本体と同じにしておきます。

`dependsOn` は、Hook の実行順序には影響しません（同じ Hook のハンドラは登録順に呼ばれます）。バージョンの範囲も指定できず、書けるのは ID だけです。

## `provides` レジストリ

コアは「どの API 名をどの Extension が提供しているか」を一覧（レジストリ）で管理しています。

- 提供する側は manifest の `provides` に API 名を宣言します。
- **同じ API 名は先に登録した Extension が使われます**（後から来た方は警告を出して登録されません）。他と重ならない名前を付けてください。
- 提供元の Extension を無効化・アンインストールすると、その API は登録から外れます。
- API 名は文字列で、慣例として `app.<名前空間>.<メソッド>` や `<契約名>:<ID>.<メソッド>` の形を使います。コアの `app.*` API とは別の名前空間なので衝突しません。

## JS で API を公開する

manifest の `provides` に宣言し、JS で `app.ext.provide(API 名, ハンドラ)` を呼びます。`provides` に書いていない名前は登録されません。

```json
{
  "id": "hello-ext",
  "provides": ["app.hello.greet"]
}
```

```js
// トップレベルで登録する（Hook と同じく、読み込み後の登録は反映されない）
app.ext.provide('app.hello.greet', function (params) {
  var name = params && params.name ? String(params.name) : 'world';
  return { greeting: 'Hello, ' + name + '!' };
});
```

- ハンドラは `(params, ctx)` を受け取る**同期関数**です。戻り値は JSON にして呼ぶ側へ返されます（`undefined` は `null` になります）。
- ハンドラで例外を投げると、呼ぶ側の `app.ext.call` が例外になります（メッセージは `'<API 名>' の実行エラー: ...`）。Hook と違い、提供側のクラッシュ回数には数えられません。

## 呼び出す

呼ぶ側は manifest の `permissions` に `ext:call` を宣言し、`app.ext.call(API 名, 引数, オプション)` を呼びます。

```json
{
  "permissions": ["ext:call"],
  "dependsOn": ["hello-ext"]
}
```

```js
try {
  var r = app.ext.call('app.hello.greet', { name: 'WhiteCanvas' }, { timeoutMs: 10000 });
  console.log(r.greeting);   // "Hello, WhiteCanvas!"
} catch (e) {
  // 提供元が無い・無効、提供側の例外、タイムアウトなど
  console.warn('[my-ext] ' + e.message);
}
```

| オプション | 既定 | 内容 |
|-----------|------|------|
| `timeoutMs` | `60000` | 応答を待つ上限（ミリ秒） |
| `onChunk` | — | ストリーミングで受け取るときのコールバック（下記） |

### 提供されている API を探す

`app.ext.list(接頭辞)` は、名前が接頭辞で始まる API のうち、いま提供されているもの（提供元が有効なもの）を返します。権限は不要です。

```js
var providers = app.ext.list('ai-provider:');
// → [{ api: 'ai-provider:claude.chat', extensionId: 'claude.provider', runtime: 'js' }, ...]
```

「インストールされているプラグインの中から選ばせる」ような作りに使います。

## Native で API を公開する

Native の Extension は、manifest の `provides` に宣言するだけで公開できます。**API 名がそのまま JSON-RPC のメソッド名**になり、`app.ext.call` の引数が `params` として届きます。

```json
{
  "id": "native-test",
  "provides": ["app.nativeTest.echo"],
  "nativeEntry": { "windows": "bin/windows/plugin.exe" }
}
```

プロセスが起動していなければ、最初の呼び出しで起動されます。Hybrid の Extension で同じ API 名を JS 側でも `provide` した場合は、JS 側が使われます（JS で設定を読み、`app.native.call` で Native に渡す構成にできます）。プロトコルの詳細は [Native Runtime プロトコル](/reference/native-protocol) を参照してください。

## ストリーミング（`onChunk` / `ctx.emit`）

AI の応答のように結果が少しずつ届く処理では、途中経過を流しながら返せます。

- 提供する側は、ハンドラの第 2 引数 `ctx` の `ctx.emit(チャンク)` で途中経過を送ります。
- 呼ぶ側は `onChunk(チャンク)` で順に受け取ります。ハンドラの戻り値が、最後に `app.ext.call` の戻り値になります。

```js
// 提供する側
app.ext.provide('app.myStream.count', function (params, ctx) {
  for (var i = 1; i <= 3; i++) {
    // 呼ぶ側が onChunk を渡していない、または受信をやめた場合は false が返る
    if (ctx.emit({ step: i }) === false) break;
  }
  return { done: true };
});
```

```js
// 呼ぶ側
var result = app.ext.call('app.myStream.count', {}, {
  timeoutMs: 30000,   // onChunk があるときは「次のチャンクが届くまで」の上限
  onChunk: function (c) {
    console.log('step ' + c.step);
    return true;      // false を返すと受信をやめ、app.ext.call は null を返す
  },
});
```

- コールバックは同期で呼ばれます。受信が終わるまで、呼ぶ側の Extension は他の Hook を処理しません。
- 提供元が Native の場合はチャンクは流れず、通常の呼び出しと同じく最終的な応答だけが返ります。

## エラーと可用性 {#errors-and-availability}

| 状況 | 結果 |
|------|------|
| 提供する Extension が無い・無効 | `ExtensionNotAvailable: ...` の例外 |
| `ext:call` を宣言していない | 権限エラーの例外 |
| 提供側で例外 | `'<API 名>' の実行エラー: ...` の例外 |
| タイムアウト | 例外。JS の提供側の処理は打ち切られず、終わるまで続きます |
| 自分が提供する API を自分で呼ぶ | 拒否されます |
| A が B を呼び、その中で B が A を呼ぶ | **デッドロックします**。コアは検出しないので、設計で避けてください |

## 既存の契約

同梱の Extension には、API 名と引数・戻り値の形を決めた「契約」がいくつかあります。契約どおりの API を公開する Extension を 1 つ足すだけで、コアや呼ぶ側を変えずに対応先を増やせます。`<id>` は自分の Extension を表す短い ID です（先勝ちなので、API 名に ID を含めて衝突を避けます）。

### AI プロバイダー（`ai-provider:<id>.*`）

AI チャット（`ai-chat`）の接続先です。`ai-chat` は `app.ext.list('ai-provider:')` で一覧を作ります。

| API | 戻り値 |
|-----|--------|
| `ai-provider:<id>.info` | `{ id, label, configured, defaultModel }`。`configured` は API キーなどが揃っているか |
| `ai-provider:<id>.models` | `{ models: [{ id, label }] }`。取得できなければ例外を投げる |
| `ai-provider:<id>.chat` | `{ text, toolCalls, stopReason, message? }`。途中のテキストは `ctx.emit({ type: 'text', text })` で流す |

```json
{
  "provides": ["ai-provider:mine.info", "ai-provider:mine.models", "ai-provider:mine.chat"],
  "permissions": ["net:fetch"],
  "dependsOn": ["ai-chat"],
  "settings": {
    "api_key": { "type": "secret", "label": "API キー", "default": "" }
  }
}
```

作るときの要点:

- `chat` の引数は共通形式（`model`・`system`・`messages`・`tools`・`maxTokens`）です。これを各 AI サービスの API の形に変換し、応答のツール呼び出しを `toolCalls`（`[{ id, name, args }]`）に戻します。
- ツールを実行するループや、書き込み系ツールの確認は `ai-chat` 側が行います。プロバイダーは 1 回の往復だけを担当します。
- API キーは設定の `type: "secret"` に置きます（[データの保存](/develop/data-storage#機密情報)）。
- 参考実装: 同梱の `claude.provider`・`openai.provider`。サンプル集（準備中）のモック `mock-ai.provider` も参考になります（[ソースを読む](/develop/#reading-sources)）。

### タガー（`tagger:<id>.*`）

AI タグ付け（`ai-tagger`）の推論エンジンです。しきい値での絞り込み・整形・候補ダイアログ・タグの付与は `ai-tagger` が行うので、タガーは「画像 1 枚 → タグと信頼度」を返すだけです。

| API | 引数 | 戻り値 |
|-----|------|--------|
| `tagger:<id>.info` | — | `{ id, label, ready, models?, defaultThresholds? }`。`ready` が `false` なら推論しない |
| `tagger:<id>.tag` | `{ mediaId, imagePath, thresholds?, model? }` | `{ tags: [{ name, confidence, category }], caption?, model? }` |

作るときの要点:

- `name` は Danbooru 形式（アンダースコア区切り）のまま返します。整形は `ai-tagger` が行います。
- `confidence` は 0〜1、`category` は `general` / `character` / `copyright` / `artist` / `meta` / `rating` のいずれかです。
- タガー側は何も保存しません。保存は `ai-tagger` が行います。
- 推論が重い場合は Native（または Hybrid）で実装します。`imagePath` は絶対パスなので Native がそのまま読めます。
- 参考実装: 同梱の `wd.tagger`（Hybrid）。サンプル集（準備中）のモック `mock.tagger` も参考になります（[ソースを読む](/develop/#reading-sources)）。

契約の引数・戻り値の詳しい形は、参考実装のソースをあわせて確認してください。

## 関連ページ

- [JS API 一覧](/reference/api#app-ext-call) — `app.ext.provide` / `app.ext.call` / `app.ext.list` / `app.native.call`
- [Runtime（JS / Native / Hybrid）](/develop/runtimes)
- [Native Runtime プロトコル](/reference/native-protocol)
