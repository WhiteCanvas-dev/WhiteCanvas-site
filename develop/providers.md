# プロバイダーを作る

WhiteCanvas には「コアや呼ぶ側の Extension を変えずに、対応先を増やせる口」がいくつかあります。AI チャットの接続先、タグ推定のエンジン、再生できない動画のプレーヤー、書庫の形式、サムネイルの作り方などです。このページでは、それぞれの口の**決まり（契約）**をまとめます。決まりどおりの Extension を 1 つ足すだけで、その機能が使えるようになります。

仕組み（`provides` と `app.ext.call`）は [Extension 間の呼び出し](/develop/extension-calls) を、Native のやり取りは [Native Runtime プロトコル](/reference/native-protocol) を先に読んでください。

## 口の一覧 {#overview}

| 引き受けるもの | 口 | 呼ぶ側 | 向いている Runtime |
|--------------|----|-------|------------------|
| [AI チャットの接続先](#ai-provider) | `provides` の `ai-provider:<id>.*` | `ai-chat` | JS |
| [画像のタグ推定](#tagger) | `provides` の `tagger:<id>.*` | `ai-tagger` | Native / Hybrid |
| [動画の再生](#player) | `provides` の `player:<id>.*` | コア（ビューアー） | Native |
| [動画の「選んだ位置のコマ」](#video-frames) | `provides` の `video-frames:<id>.*` | コア（ビューアーの選ぶモード） | JS |
| [書庫の形式](#archive-handler) | manifest の `fileTypes.archive` / `fileSignatures.archive` | コア | Native |
| [サムネイルの作り方](#thumbnailer) | `app.thumb.registerThumbnailer` | コア（サムネイルのキュー） | JS |
| [スプライト・コンタクトシートの生成](#queues) | Hook `sprite-video:generate` / `contact-sheet:generate` | コア（生成キュー） | JS |

`<id>` は、自分の Extension を表す短い ID です。`provides` の API 名は先に登録した Extension が使われるので、名前に ID を入れて重ならないようにします。

## AI プロバイダー（`ai-provider:<id>.*`） {#ai-provider}

AI チャット（`ai-chat`）の接続先です。`ai-chat` は `app.ext.list('ai-provider:')` で一覧を作り、選択肢に出します。

```json
{
  "provides": ["ai-provider:mine.info", "ai-provider:mine.models", "ai-provider:mine.chat"],
  "permissions": ["net:fetch"],
  "dependsOn": ["ai-chat"],
  "group": "ai-chat",
  "settings": {
    "api_key": { "type": "secret", "label": "API キー", "default": "" },
    "model": { "type": "string", "label": "既定のモデル", "default": "" }
  }
}
```

| API | 引数 | 戻り値 |
|-----|------|--------|
| `ai-provider:<id>.info` | — | `{ id, label, configured, defaultModel }`。`label` は選択肢に出す名前、`configured` は API キーなどが揃っているか |
| `ai-provider:<id>.models` | — | `{ models: [{ id, label }] }`。取得できなければ例外を投げる（`ai-chat` はエラーを出し、モデル ID の手入力に切り替える） |
| `ai-provider:<id>.chat` | 下記 | `{ text, toolCalls: [{ id, name, args }], stopReason, message? }`。`stopReason` は `'end'` / `'tool_use'` / `'max_tokens'` / `'refusal'` / `'aborted'`。途中のテキストは `ctx.emit({ type: 'text', text })` で流す |

`chat` の引数は、どのプロバイダーにも共通の形です。

```ts
{
  model: string,
  system?: string,                       // システムプロンプト
  messages: Array<
    | { role: 'user', text: string, images?: [{ mediaType: string, data: string /* base64 */ }] }
    | { role: 'assistant', text: string, toolCalls?: [{ id: string, name: string, args: object }] }
    | { role: 'tool', results: [{ id: string, name: string, content: string, isError?: boolean,
                                  images?: [{ mediaType, data }] }] }   // id は toolCalls の id
  >,
  tools?: [{ name: string, description: string, inputSchema: object /* JSON Schema */ }],
  maxTokens?: number,
}
```

```js
// トップレベルで登録する
app.ext.provide('ai-provider:mine.info', function () {
  var key = app.settings.get('api_key');
  return { id: 'mine', label: 'My AI', configured: !!key, defaultModel: app.settings.get('model') || 'my-model-1' };
});

app.ext.provide('ai-provider:mine.chat', function (params, ctx) {
  var text = '';
  // 共通の形を自分のサービスの形に直して送り、届いた分から ctx.emit で流す
  app.net.stream('https://api.example.com/v1/chat', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + app.settings.get('api_key') },
    body: toServiceRequest(params),
  }, function (chunk) {
    var delta = readDelta(chunk);          // サービスごとの形から、足されたテキストを取り出す
    if (!delta) return true;
    text += delta;
    return ctx.emit({ type: 'text', text: delta }) !== false;   // 呼ぶ側が受信をやめたら中断する
  });
  return { text: text, toolCalls: [], stopReason: 'end' };
});
```

作るときの要点:

- `chat` の共通の形を各 AI サービスの API の形に変換し、応答のツール呼び出しを `toolCalls`（`[{ id, name, args }]`）に戻します。
- ツールを実行するループや、書き込み系ツールの確認は `ai-chat` 側が行います。プロバイダーは 1 回の往復だけを担当します。ツールの定義は、コアの MCP のツール（`app.mcp.listTools`）がそのまま渡ります。
- API キーは設定の `type: "secret"` に置きます（[データの保存](/develop/data-storage#機密情報)）。
- 参考実装: 同梱の `claude.provider`・`openai.provider`（[ソースを読む](/develop/#reading-sources)）。

## タガー（`tagger:<id>.*`） {#tagger}

AI タグ付け（`ai-tagger`）の推論エンジンです。しきい値での絞り込み・整形・候補ダイアログ・タグの付与は `ai-tagger` が行うので、タガーは「画像 1 枚 → タグと信頼度」を返すだけです。

```json
{
  "provides": ["tagger:mine.info", "tagger:mine.tag"],
  "dependsOn": ["ai-tagger"],
  "group": "ai-tagger"
}
```

| API | 引数 | 戻り値 |
|-----|------|--------|
| `tagger:<id>.info` | — | `{ id, label, ready, models?, defaultThresholds? }`。`ready` が `false` なら推論しない（モデルをまだ用意していないなど）。`models`（`[{ id, label, downloaded? }]`）が 2 つ以上あれば、候補ダイアログにモデルの選択が出る。`defaultThresholds` は `{ general, character }` |
| `tagger:<id>.tag` | `{ mediaId, imagePath, thresholds?, model? }` | `{ tags: [{ name, confidence, category }], caption?, model? }` |

作るときの要点:

- `imagePath` は絶対パスです。Native はそのまま読めます。`thresholds`（`{ general, character }`）より信頼度の低いタグは返さなくて構いません。
- `name` は Danbooru 形式（アンダースコア区切り）のまま返します。整形は `ai-tagger` が行います。
- `confidence` は 0〜1、`category` は `general` / `character` / `copyright` / `artist` / `meta` / `rating` のいずれかです（分からないものは `general` として扱われます）。`rating` のタグは `general` / `sensitive` / `questionable` / `explicit` のうち最大 1 つが使われます。
- `caption` を返すと、全文検索に登録されます。
- タガー側は何も保存しません。保存は `ai-tagger` が行います。例外を投げると、そのメディアだけがエラーになり、ほかのメディアは続きます。
- 推論が重い場合は Native（または Hybrid）で実装します。進み具合は `progress.update` の通知で送れます。
- 参考実装: 同梱の `wd.tagger`（Hybrid。JS が `tagger:wd.*` を `provide` して設定を読み、`app.native.call` で Native の推論を呼ぶ）。

## プレーヤー（`player:<id>.*`） {#player}

アプリの画面（WebView2）が復号できない形式の動画（wmv・flv・avi など）は、コアだけでは再生できません。**再生を引き受ける Extension** がいると、コアは自分の窓の中に映像を描かせ、シークバーや音量などの操作部はコアの画面のまま使います。

- 再生を任せている間、コアは動画の欄の背景を透明にします。Extension は**渡された窓の中・WebView の裏**に映像を描きます。操作部は映像の上に重なり、クリックもコアの画面に届きます。
- どの動画を任せるかは、Extension が `info` の `mode` で答えます。`fallback` ならコアがまず自分で再生を試し、再生できなかったものだけを任せます。`all` なら最初から任せます。
- 引き受ける Extension がいないときは、コアが「この形式はアプリ内で再生できません」と案内し、外部アプリで開くボタンを出します。
- 対象はディスクの上の動画だけです（Web ブックマーク・書庫の中身は任せません）。今はビューアーだけで、Skin の中のプレーヤーは対象外です。窓のハンドルを渡せるのは Windows だけです。

```json
{
  "runtime": "native",
  "permissions": ["window:embed"],
  "provides": ["player:mine.info", "player:mine.open", "player:mine.command", "player:mine.state", "player:mine.close"],
  "nativeEntry": { "windows": "bin/windows/plugin.exe" }
}
```

| API | 引数 | 戻り値 |
|-----|------|--------|
| `player:<id>.info` | — | `{ id, label, ready, reason?, mode }`。`mode` は `'fallback'` か `'all'`。`ready` が `false` ならコアは任せず、`reason` を案内に添える |
| `player:<id>.open` | 下記 | `{ ok: true }`。開けなければエラーを返す（コアが理由を出す） |
| `player:<id>.command` | `{ window, name, value? }` | `{ ok: true }` |
| `player:<id>.state` | `{ window }` | `{ loaded, failed, timeSec, durationSec, paused, ended, volume, muted, speed, width, height, toggles? }` |
| `player:<id>.close` | `{ window }` | `{ ok: true }`。その窓の再生を止めて映像を消す。再生していなくても失敗しない |

`open` の引数はコアが組み立てます。

```ts
{
  window: string,     // コアの窓の名前（"viewer"）。同じ窓への次の open は、前の動画と入れ替える
  hwnd: string,       // 窓のハンドル（Windows の HWND。10 進の文字列）
  path: string,       // 動画のファイルの絶対パス
  mediaId: string,
  startSec?: number,  // 始める位置（秒）
  paused?: boolean,   // 止めた状態で開く
  volume?: number,    // 0〜1
  muted?: boolean,
  loop?: boolean,
}
```

`command` の `name` は次のとおりです。

| `name` | `value` | 内容 |
|--------|---------|------|
| `play` / `pause` | — | 再生 / 一時停止。最後まで再生したあとの `play` は頭から |
| `seek` | 秒 | その位置へ正確に移る |
| `frameStep` / `frameBackStep` | — | 1 コマ進む / 戻る（止まる） |
| `setVolume` | 0〜1 | 音量 |
| `setMuted` / `setLoop` | 真偽値 | 消音 / 繰り返し |
| `setSpeed` | 倍率 | 再生の速さ |
| `setMargins` | `{ left, top, right, bottom }` | 映像を出す範囲。窓の端からの余白を、窓の幅・高さに対する割合（0〜1）で受け取る。欄の大きさが変わるたびに届く |
| `setToggle` | `{ id, active }` | 動画バーの切り替えのボタン（下記）が押された。断るなら例外を返す |

作るときの要点:

- **`state` の `width` / `height` は、映像を出している間だけ 0 より大きくします。** コアは、これが 0 の間は動画の欄を透明にしません（透明にすると、窓の向こうが透けて見えるためです）。コアは再生中 0.1 秒・停止中 0.3 秒ごとに `state` を聞きます。
- 映像の窓は、渡された窓の子の窓として作り、**WebView2 の窓より下**に置きます。キー・マウスは受け取りません。
- 映像は窓の全体の裏に描かれるので、操作部やパネルの下に潜らないよう、`setMargins` で渡された範囲に収めます。
- Native の処理は、画面の拡大率（125%・150%）を自分で扱う設定にします（Windows の `SetProcessDpiAwarenessContext`）。しないと、映像の窓がコアの窓より小さくなります。
- コアは、窓を閉じたとき・動画を切り替えたときに `close` を呼びます。Extension の停止（`shutdown`）でも止めてください。
- `window:embed` は申告の権限です（[申告だけの権限](/develop/runtimes#declared-permissions)）。

### 切り替えのボタン {#player-toggles}

`state` が `toggles` を返すと、ビューアーは再生を任せている間、動画バーの右側にアイコンのボタンとして並べます（超解像のオン / オフなど、再生中に切り替えたい機能に使います）。

```ts
toggles: [{ id: 'vsr', label: 'Super resolution', labelKey: 'toggle.vsr', icon: '<svg>…</svg>', active: true }]
```

- `label` はツールチップに出る名前です。`labelKey`（Extension の `locales` のキー）があれば表示言語の訳を使います。`icon` は SVG で、コアが無害化します。無ければ名前の頭文字を出します。
- 押されると、コアはすぐ見た目を変えて `command` の `setToggle`（`{ id, active }`）を送り、そのあとは `state` の `active` に従います。断るときは例外を返せば、次の `state` で見た目が戻ります。
- コアはボタンの中身（何の機能か）を知りません。設定に保存するか・再生中の動画にすぐ当てるかは Extension が決めます。

## 動画の「選んだ位置のコマ」（`video-frames:<id>.*`） {#video-frames}

動画の右クリックの「再生して選ぶ」は、ビューアーを**選ぶモード**で開きます。シークバーに印が並び、再生しながら位置を選び直せます。サムネイルの位置はコアが持ちますが、**コンタクトシートのような「動画の中のいくつかの位置から作るもの」は Extension の物**です。`video-frames:<id>.*` を公開すると、選ぶモードに自分の行と印が出ます。

```json
{
  "provides": ["video-frames:mine.info", "video-frames:mine.get", "video-frames:mine.set"],
  "permissions": ["metadata:write"]
}
```

| API | 引数 | 戻り値 |
|-----|------|--------|
| `video-frames:<id>.info` | — | `{ label, min, max }`。`label` は画面に出す名前（表示言語で返す）。`min` / `max` はコマの数の下限・上限（省くと 1・12） |
| `video-frames:<id>.get` | `{ mediaId, durationSec }`（長さが分からなければ 0） | `{ times, urls?, custom }`。`times` は今の位置（秒の配列）。`urls` は `times` と同じ並び・同じ数の作り済みの絵（サムネイルの URL `http://thumb.localhost/media/…` だけ。そろっていなければ省く）。`custom` は利用者が選んだ位置か |
| `video-frames:<id>.set` | `{ mediaId, times }`。`times` は秒の配列か `null`（Extension が決める位置に戻す） | `{ ok: true }` |

```js
var KEY = '_frame_times';   // 画面に出さない値なので、キーを _ で始める

app.ext.provide('video-frames:mine.info', function () {
  return { label: app.i18n.t('myExt.framesLabel'), min: 1, max: 12 };
});

app.ext.provide('video-frames:mine.get', function (params) {
  var saved = app.metadata.get(params.mediaId, KEY);
  if (saved) return { times: JSON.parse(saved), custom: true };
  return { times: evenTimes(params.durationSec, 6), custom: false };   // 自分で決めた位置
});

app.ext.provide('video-frames:mine.set', function (params) {
  if (params.times === null) app.metadata.remove(params.mediaId, KEY);
  else app.metadata.set(params.mediaId, KEY, JSON.stringify(params.times));
  enqueueRebuild(params.mediaId);    // 重い作り直しはキューに積んで、すぐ返す
  return { ok: true };
});
```

作るときの要点:

- **選んだ位置は、キャッシュではなくメタデータに覚えます。** キャッシュを消しても、選んだ位置は残します。作り直し（右クリックの「再生成」など）でも保ち、戻すのは `set` に `null` が来たときだけです。
- 画面は `times` を 1/1000 秒までの値で渡します。数・範囲・並びは Extension の側でも確かめます。
- 5 秒以内に答えない Extension は、選ぶモードに出ません。
- 作り直した絵の URL が前と同じだと、開いたままの画面は前の絵を出し続けます。作り直すたびに URL の後ろに印（`?v=<回数>`）を足します。
- 参考実装: コア Extension の `video-contact-sheet`（`video-frames:contact-sheet.*`）。

## 書庫ハンドラ {#archive-handler}

書庫の形式（ZIP・RAR・7z など）は、Native の Extension が manifest に宣言するだけで足せます。JS の API はありません。

```json
{
  "id": "archive-mine",
  "nativeEntry": { "windows": "bin/windows/plugin.exe" },
  "fileTypes": { "archive": ["zip", "cbz"] },
  "fileSignatures": { "archive": ["504B0304", "504B0506", "504B0708"] }
}
```

| manifest | 内容 |
|----------|------|
| `fileTypes.archive` | 書庫として取り込む拡張子（ドットなし・小文字） |
| `fileSignatures.archive` | 中身の先頭のバイト（16 進。先頭からの前方一致）。**コアは、まず先頭のバイトが合う Extension を選び、合うものが無いときに拡張子で選びます。** 拡張子が `.zip` で中身が RAR、のような書庫も正しいハンドラが読めるように、両方を書きます |

コアは、次のメソッドを JSON-RPC で呼びます。

| method | params | 戻り値 |
|--------|--------|--------|
| `archive/listEntries` | `{ path }`（書庫の絶対パス） | `[{ entryPath, size, mediaType, hasImage, hasVideo }]` |
| `archive/readEntry` | `{ path, entryPath }` | 中身を base64 にした文字列 |

作るときの要点:

- **ページの順番はコアが決めます。** コアは、返された一覧を `entryPath` の自然順（`9.jpg` < `10.jpg` < `100.jpg`。エクスプローラーと同じ）に並べ直して使います。ビューアーのページ・表紙・展開した子の順は、どれもこの並びです。
- **パスワード付きの書庫は、エラーの `message` を `password_required` で始めます**（後ろに説明を続けて構いません）。コアはこの語で「パスワード付き」と見分け、エラーにせず一覧に理由を出します。
- 画像が 1 つも無い書庫は、空の一覧を返せば「画像なし」として扱われます。
- 同じプロセスに複数のリクエストが同時に届きます（サムネイルのキューが並列に呼びます）。リクエストごとにスレッドで処理し、標準出力への書き込みだけ 1 行ずつにそろえます。
- 右クリックの「バーチャル展開」のようなメニューや、書庫が書き換わったときの追従（`media-indexed` を受けて `app.archive.syncVirtual` を呼ぶ）が要るなら、JS を足して Hybrid にします。
- 参考実装: `archive-zip`（コア。Hybrid）・`archive-rar`・`archive-7z`。

## サムネイラー {#thumbnailer}

コアが読めない形式（HEIC・RAW など）のサムネイルは、`app.thumb.registerThumbnailer(cap, handler)` で作り方を登録できます。JPG・PNG・WebP・GIF・BMP・TIFF・AVIF と動画はコアが作るので、登録は要りません。

```js
// manifest: "permissions": ["ffmpeg:exec"]
// トップレベルで登録する。cap は thumbnailer:<メディアの種類>/<拡張子>
app.thumb.registerThumbnailer('thumbnailer:image/heic', function (payload) {
  // payload: { mediaId, sourcePath, outputPathS, mediaType }
  var r = app.ffmpeg.exec(['-y', '-i', payload.sourcePath, '-vf', 'scale=480:-1', '-q:v', '80', payload.outputPathS]);
  if (!r || r.exit_code !== 0) throw new Error('ffmpeg failed');
});
```

- **`outputPathS` に WebP を書き出す**のがハンドラの役目です。例外なく返ると、コアがそのメディアを「作成済み」にします。例外を投げるか、120 秒を過ぎると、そのメディアのサムネイルは失敗になります。
- `cap` は、`thumbnailer:image/heic` のように拡張子まで書いたものが、`thumbnailer:image/*` より先に選ばれます。当てはまる登録が無ければ、コアが自分で作ります。
- 登録そのものに権限は要りません。ハンドラの中で呼ぶ API の権限（`app.ffmpeg.exec` なら `ffmpeg:exec`）を宣言します。
- **コアの作り方に任せたいときは、`{ fallback: true }` を返します**。コアが、登録が無いときと同じ作り方でそのまま作ります。「このファイルは自分では作らない」と Extension が決められるので、当てはまるファイルだけを引き受ける使い方ができます（下の例）。
- ハンドラの中で `app.thumb.generateCore(payload.mediaId)`（権限 `thumb:write`）を呼んでも任せられますが、作り終わるまで Extension のスレッドがふさがります。多くのファイルを任せるときは `{ fallback: true }` を使います。
- 取り込む拡張子そのものを足すには、manifest の [`fileTypes`](/reference/manifest#filetypes) に宣言します。

### 当てはまるファイルだけを引き受ける {#thumbnailer-fallback}

コアが作れる形式でも、登録すればハンドラが先に呼ばれます。次の例は、動画の隣に同じ名前の画像があるときだけその画像をサムネイルにし、無ければコアに任せます。

```js
// manifest: "permissions": ["media:read", "thumb:write"]
app.thumb.registerThumbnailer('thumbnailer:video/*', function (payload) {
  // 同じフォルダの movie.jpg・movie-poster.jpg などを、見つかった順に返す（取り込んでいない画像も出る）
  var images = app.media.sidecarImages(payload.mediaId, { suffixes: ['-poster', '-thumb'] });
  if (images.length > 0) {
    // 右クリックの「画像から選ぶ」と同じ扱いで、サムネイルにする
    app.thumb.setFromSidecar(payload.mediaId, images[0].name);
    return { sidecar: images[0].name };
  }
  return { fallback: true }; // 画像が無ければコアが動画から作る
});
```

- [`app.media.sidecarImages`](/reference/api#app-media-sidecarimages) は、メディアと同じフォルダの画像のうち、同じ名前・名前 + 接尾辞・フォルダの画像（`poster` など）に当たるものを返します。返すのはファイル名だけで、フォルダの中を自由に読む口ではありません。
- [`app.thumb.setFromSidecar`](/reference/api#app-thumb-setfromsidecar) で付けたサムネイルは、利用者が手で選んだ画像と同じ扱いです。「今の大きさと品質で全部作り直す」では作り直されず、右クリックの「再生成」でハンドラがもう一度呼ばれます。
- ハンドラは、サムネイルを作るファイル 1 つごとに呼ばれます。設定は呼ばれるたびに読まず、[`settings-changed`](/reference/hooks) で読み直します。

## 生成キュー（スプライト・コンタクトシート） {#queues}

スプライト（シークバーのプレビュー）とコンタクトシートは、コアが**キュー**（順番・一時停止・失敗の記録・キューモニター）を持ち、作る処理は Extension が Hook で引き受けます。公式の `sprite-video` / `video-contact-sheet` がこの形です。置き換える Extension を作るときの決まりは次のとおりです。

| Hook | 届く payload | 返すもの |
|------|-------------|---------|
| `sprite-video:generate` | `{ mediaId, fromQueue: true }` | 下記。進み具合のイベント（`sprite-video:progress`）が 120 秒届かないと打ち切られる |
| `contact-sheet:generate` | `{ mediaId, fromQueue: true }` | 下記。120 秒まで |

| 戻り値 | 意味 |
|--------|------|
| `{ ok: true }` | 作れた |
| `{ ok: false, error, code? }` | 失敗。`error` は原文、`code` は下の表の理由。`code` を省くと、コアが `error` の文面から決める |
| `{ paused: true }` | 今は作れない（一時停止中など）。失敗にはしない |

| `code` | 意味 |
|--------|------|
| `file_not_found` | ファイルが無い（移動・削除・ドライブがつながっていない） |
| `unsupported_format` | 対応していない形式 |
| `timeout` | 時間内に終わらなかった |
| `ffmpeg_missing` | ffmpeg が無い |
| `video_probe_failed` | 動画の情報（長さなど）を読めない |
| `video_decode_failed` | 動画から画像を取り出せない |
| `image_decode_failed` | 画像を読み込めない |
| `archive_read_failed` | 書庫を開けない |
| `extension_failed` | Extension での処理に失敗 |
| `stalled` | 途中で止まった |
| `unknown` | 不明 |

- 失敗の理由は、キューモニターのエラータブに表示言語で出ます。**失敗は自動では作り直されません**（ファイルが変わったときと、利用者が再試行したときだけ）。
- `app.ffmpeg.exec` の時間切れは例外になります。捕まえて `{ ok: false, error: e.message }` を返せば、コアが `timeout` と判断します。
- キューに積むのは `app.spriteQueue.add(mediaId)` / `app.contactSheetQueue.add(mediaId)`（権限 `thumb:write`）です。自動で積むかどうかの設定は `app.config.getSpriteAutoGenerate()` / `getContactSheetAutoGenerate()` で読めます（どちらも既定はオフ）。
- コンタクトシートのキューが 1 件を作り終えると、通知型の Hook `contact-sheet:generated`（`{ mediaId }`）が届きます。生成を [作業用スレッド](/develop/runtimes#worker-hooks) で動かしているとき、もとのスレッドが画面を出し直すきっかけに使えます。
- 作ったファイルは、自分の [キャッシュの置き場](/develop/data-storage#cache-dir) に置きます。

## 関連ページ

- [Extension 間の呼び出し](/develop/extension-calls) — `provides` / `app.ext.call` / ストリーミング
- [Runtime（JS / Native / Hybrid）](/develop/runtimes) — Native の作り方・作業用スレッド
- [動画・画像を処理する](/develop/media-processing) — ffmpeg・キャッシュの置き場
- [Native Runtime プロトコル](/reference/native-protocol)
