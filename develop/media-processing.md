# 動画・画像を処理する

メディアのファイルを読んで何かを作る Extension（サムネイルやプレビューの生成・形式の変換・重複の検出など）のための API をまとめます。JS の Extension はファイルを直接読み書きできないので、コアが用途ごとに口を用意しています。

個々の API の引数と戻り値は [JS API 一覧](/reference/api) を参照してください。

## 使う API の選び方 {#overview}

| やりたいこと | 使う API | 権限 |
|------------|---------|------|
| ファイルの場所を知る | `app.media.getFilePath(mediaId)` → `{ path }` | `media:read` |
| 画像の大きさ・形式・EXIF を読む | [`app.image.readExif`](#image) | `media:read` |
| 動画の長さ・コーデックを読む | [`app.ffmpeg.exec`（ffprobe）](#ffmpeg-exec) | `ffmpeg:exec` |
| ファイルの先頭などを少しだけ読む | [`app.media.readBytes`](#read-bytes) | `media:read` |
| 動画から絵を切り出す・短い処理をする | [`app.ffmpeg.exec`](#ffmpeg-exec) | `ffmpeg:exec` |
| 数分かかる変換をする | [`app.ffmpeg.start`](#ffmpeg-start) | `ffmpeg:exec` |
| 作ったファイルを置く | [キャッシュの置き場](/develop/data-storage#cache-dir)（`app.thumb.getFrameDir`） | `thumb:write` |
| 変換したファイルで元を置き換える・隣に置く | [`app.media.replaceFile` / `saveCopyAs`](#replace) | `media:replace` |
| 同じ中身のファイルを探す・消す | [`app.media.groupBy` / `computeHash` / `delete`](#hash) | `media:read` / `media:delete` |
| 書庫の中身を読む | [`app.archive.*`](#archive) | `archive:read` |

CPU を長く使う独自の処理（推論・独自形式のデコードなど）は、JS ではなく [Native Runtime](/develop/runtimes#native-runtime) に任せます。

## ffmpeg を呼ぶ（`app.ffmpeg.exec`） {#ffmpeg-exec}

`app.ffmpeg.exec(args, options?)` は、アプリに同梱の ffmpeg（または ffprobe）を実行し、**終わるまで待って** `{ stdout, stderr, exit_code }` を返します。

| `options` | 既定 | 内容 |
|-----------|------|------|
| `binary` | `'ffmpeg'` | `'ffprobe'` にすると ffprobe を実行する |
| `timeout_ms` | `60000` | 過ぎるとプロセスを止めて例外にする |
| `useGpu` | `false` | 動画のデコードに、利用者が設定した GPU の方式とスレッド数を付ける。失敗したら CPU でやり直す |

```js
// manifest: "permissions": ["media:read", "ffmpeg:exec"]

// ffprobe で動画の情報を読む
var file = app.media.getFilePath(mediaId);
var probe = app.ffmpeg.exec(
  ['-v', 'quiet', '-print_format', 'json', '-show_streams', '-show_format', file.path],
  { binary: 'ffprobe' }
);
if (probe && probe.exit_code === 0) {
  var info = JSON.parse(probe.stdout);   // info.streams / info.format
}
```

```js
// manifest: "permissions": ["media:read", "ffmpeg:exec", "thumb:write"]

// 5 秒の位置の絵を 1 枚、自分のキャッシュの置き場に切り出す
var file = app.media.getFilePath(mediaId);
var dir = app.thumb.getFrameDir(mediaId).path;
app.ffmpeg.exec(
  ['-y', '-ss', '5.0', '-i', file.path, '-vframes', '1', '-vf', 'scale=480:-1', '-q:v', '80', dir + '/001.webp'],
  { useGpu: true }
);
if (!app.thumb.fileExists(mediaId, '001.webp')) {
  // 作れなかった（下の「うまくいったかの確かめ方」）
}
```

- **出力先は、ライブラリの中かキャッシュの置き場に限られます。** ふつうは `app.thumb.getFrameDir(mediaId)` のフォルダに書きます。
- **動画をデコードする呼び出しには `useGpu: true` を付けます。** 利用者が設定 → パフォーマンス で決めた生成の負荷（GPU の方式・ffmpeg のスレッド数）に従うようになります。ffprobe や、動画をデコードしない処理では効きません。
- ffmpeg と ffprobe のプロセスは、利用者が優先度を下げる設定にしていれば、その優先度で動きます。
- 実行している間、その Extension のほかの Hook は待たされます。何度も続けて呼ぶ生成は、[作業用スレッド](/develop/runtimes#worker-hooks) に回すことを考えます。

### うまくいったかの確かめ方 {#ffmpeg-check}

**ffmpeg の成功は、終了コードだけで決めません。** 目次の壊れた動画などでは、終了コードが 0 のまま、絵を 1 枚も書き出さずに空のファイルだけを残すことがあります。

- 書き出したファイルを `app.thumb.fileExists(mediaId, filename)` で確かめます。**中身が空（0 バイト）のファイルは `false`** が返ります。
- `-ss` を `-i` の前に書くと目次を使って速く飛べますが、目次の壊れた動画では失敗することがあります。失敗したら、`-ss` を `-i` の後ろに書いて読み進める方法や、先頭の 1 枚でやり直します。
- 時間切れは例外になります。細切れの動画などは、開くだけで 10 秒以上かかることがあります。

## 長い処理を裏で動かす（`app.ffmpeg.start`） {#ffmpeg-start}

数分〜数十分かかる変換に `exec` を使うと、その間 Extension が止まり、進み具合も出せません。`app.ffmpeg.start(args, options?)` は、**ffmpeg を裏で起動して、すぐ `{ jobId }` を返します**。進み具合と終わりは Hook で届きます。

| `options` | 既定 | 内容 |
|-----------|------|------|
| `durationMs` | — | 入力の長さ。渡すと、進み具合に割合（`progressPct`）が入る |
| `limitThreads` | `true` | 利用者の設定のスレッド数（`-threads N`）を付ける |
| `meta` | — | 進み具合と終わりの Hook に、そのまま付いて届く値（どのメディアの処理かなど） |

```js
// manifest: "permissions": ["media:read", "ffmpeg:exec", "thumb:write"],
//           "hooks": ["ffmpeg-job-progress", "ffmpeg-job-done"]
var OUT_NAME = 'converted.mp4';
var running = null;   // { mediaId, jobId }

function startConvert(mediaId, durationMs) {
  var src = app.media.getFilePath(mediaId).path;
  var out = app.thumb.getFrameDir(mediaId).path + '\\' + OUT_NAME;
  var args = ['-y', '-i', src, '-c:v', 'copy', '-c:a', 'aac', '-movflags', '+faststart', out];
  var r = app.ffmpeg.start(args, { durationMs: durationMs, meta: { mediaId: mediaId } });
  running = { mediaId: mediaId, jobId: r.jobId };
  app.notify.post({ id: 'convert', type: 'progress', title: app.i18n.t('myExt.converting'), progress: { current: 0, total: 100 } });
}

app.hooks.register('ffmpeg-job-progress', function (p) {
  if (!running || p.jobId !== running.jobId) return;
  if (typeof p.progressPct === 'number') {
    app.notify.update('convert', { progress: { current: Math.round(p.progressPct * 100), total: 100 } });
  }
});

app.hooks.register('ffmpeg-job-done', function (p) {
  if (!running || p.jobId !== running.jobId) return;
  var mediaId = running.mediaId;
  running = null;
  if (p.ok && app.thumb.fileExists(mediaId, OUT_NAME)) {
    app.notify.update('convert', { type: 'success', title: app.i18n.t('myExt.converted'), progress: null });
  } else {
    app.thumb.removeFile(mediaId, OUT_NAME);          // 書きかけを捨てる
    if (p.canceled) app.notify.dismiss('convert');
    else app.notify.update('convert', { type: 'error', title: app.i18n.t('myExt.failed'), errorDetail: p.error, progress: null });
  }
});
```

- 進み具合は `ffmpeg-job-progress`（`{ jobId, outTimeMs, progressPct, speed, meta }`。1 秒に 1 回まで）、終わりは `ffmpeg-job-done`（`{ jobId, ok, canceled, exitCode, error, meta }`）です。どちらも**起動した Extension にだけ**届きます。
- 止めるには `app.ffmpeg.cancel(jobId)` を呼びます（止めたら `true`）。止めると `ffmpeg-job-done` が `canceled: true` で届きます。動いているジョブの ID は `app.ffmpeg.running()` で取れます。
- Extension を無効にした・外した・アプリを終えたときは、動いているジョブは止められます。JS の変数（上の `running`）は消えるので、**続きが要る状態は `app.storage` に書いて**、`app-started` で読み直します。
- 出力先の制限は `exec` と同じです。`exec` と違い、GPU でのデコードは自動では付きません（長い変換は、途中で失敗しても CPU でやり直せないためです）。使う方式は引数で決めます。

### Native の部分とコマを受け渡す（名前付きパイプ） {#ffmpeg-pipe}

`exec` と `start` は、**呼んだ Extension 自身の名前付きパイプ** `\\.\pipe\wc-<Extension の ID>~<名前>` を入力・出力に使えます。ffmpeg でデコードしたコマを自分の Native の部分（Hybrid）で処理し、また ffmpeg でエンコードするときに、コマをディスクに書かずに受け渡せます（標準出力は進み具合に使うので、受け渡しには使えません）。

```js
// Native の部分が先にパイプを作って待ち受け、JS が ffmpeg に渡す
var raw = '\\\\.\\pipe\\wc-my-ext~frames-in';   // 自分の ID が my-ext のとき
app.ffmpeg.start(['-i', src, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-y', raw], { meta: { mediaId: mediaId } });
```

- 名前は `[A-Za-z0-9_-]` で 1〜64 文字です。ID と名前の区切りは `~` です。
- ほかの Extension のパイプは断られます。ID に英数字・`.`・`_`・`-` 以外を含む Extension はパイプを使えません。
- パイプを作るのは Native の部分です。今の利用者だけがつなげるようにして作ります。

### H.264 のエンコーダーを選ぶ {#h264-encoders}

同梱の ffmpeg には、H.264 のソフトウェアのエンコーダー（x264）が入っていません。再エンコードするときは、その PC で使えるエンコーダーを `app.ffmpeg.h264Encoders(options?)` で確かめます。

```js
var found = app.ffmpeg.h264Encoders();   // { available: ['h264_nvenc', 'h264_mf'], checkedAt }
var encoder = found.available[0];        // 使える順（GPU が先）。1 つも無ければ空の配列
```

| 名前 | 中身 | ffmpeg の引数 |
|------|------|-------------|
| `h264_nvenc` | NVIDIA の GPU | `-c:v h264_nvenc` |
| `h264_amf` | AMD の GPU | `-c:v h264_amf` |
| `h264_mf_hw` | Media Foundation（GPU） | `-c:v h264_mf -hw_encoding 1` |
| `h264_mf` | Media Foundation（CPU） | `-c:v h264_mf` |

- コアが実際に少しエンコードして確かめ、結果を覚えておきます（2 回目からはすぐ返ります）。`{ force: true }` で確かめ直します。
- 画質の設定をエンコーダーの引数にどう直すかは、Extension が決めます。

## 画像を読む {#image}

| API | 内容 |
|-----|------|
| `app.image.readExif(mediaId)` | `{ width, height, format, colorSpace, hasAlpha, bitDepth, exif }`。**読むのはファイルの見出しと EXIF だけ**で、画素はデコードしないので速い。形式は拡張子ではなく中身で決まる |
| `app.aiMeta.readChunk(mediaId, keyword)` | PNG のテキストのチャンク（`parameters`・`prompt` など）を文字列で返す。同じファイルを続けて読んでも、ファイルは 1 回しか読まれないので、キーワードごとに呼んでよい |
| `app.image.resized(mediaId, maxEdge?, { inline? })` | 画像をブラウザで出せる形にして、そのパスを返す（下記） |

`app.image.resized` は、Extension が自分で画像を配る（Native が HTTP で返すなど）ときの口です。

- jpg・png・gif・webp・bmp・avif で、長辺が `maxEdge`（256〜16384）以内なら、**元のファイルのパス**を返します。それ以外（tiff など・`maxEdge` を超える）は、縮めた WebP を作ってそのパスを返します。`maxEdge` を省くと、形式の変換だけを行います。
- 戻り値は `{ path, data?, mime, width, height, resized }` です。書庫の中の画像も扱えます。
- `inline: true` を渡すと、縮めずに済む書庫の中身はファイルに書かず、`data`（base64）で返します（`path` は空）。原寸の写しをキャッシュに溜めないための指定です。
- 作ったものはコアのキャッシュに置かれ、合計が 1GB を超えると古いものから消えます。パスを覚えておかず、要るたびに呼びます。

サムネイルそのもののファイルは `app.thumb.getPath(mediaId, size?)`（`size` は `'s'` か `'l'`。戻り値 `{ path, exists }`）で取れます。

## ファイルを少しだけ読む（`app.media.readBytes`） {#read-bytes}

`app.media.readBytes(mediaId, offset, length, opts?)` は、メディアのファイルの一部を読みます。ファイルの見出し（mp4 の箱・独自形式の印など）を調べるための口で、**ファイルを丸ごと読むのには使いません**。

```js
// manifest: "permissions": ["media:read"]
var r = app.media.readBytes(mediaId, 0, 16, { encoding: 'hex' });
// r: { data: '0000001c66747970…', read: 16, size: 734003200 }
var isMp4 = r.read >= 8 && r.data.slice(8, 16) === '66747970';   // 'ftyp'
```

- `length` は 1 回 64KB までです。`offset` がファイルの終わり以降なら `read: 0` が返ります。
- `opts.encoding` は `'base64'`（既定）か `'hex'` です。`size` はファイル全体の大きさです。
- 書庫の中のファイル（バーチャル子）と、不在のファイルは読めません（例外）。

## ファイルを置き換える・隣に置く {#replace}

変換したファイルをライブラリに入れる口は 2 つあります。どちらも権限 `media:replace` が要り、入れる前の確認で強い権限として利用者に示されます。

| API | 動き | 戻り値 |
|-----|------|--------|
| `app.media.replaceFile(mediaId, path)` | 元のファイルを**ゴミ箱へ移し**、渡したファイルを同じ場所に置く。**記録は同じ `mediaId` のまま**引き継ぐ（タグ・評価・メモ・メタデータ・閲覧履歴・サムネイル） | `{ relativePath, filename, trashMediaId }` |
| `app.media.saveCopyAs(mediaId, path, name)` | 元はそのまま。渡したファイルを元の隣に `name` で置き、新しい記録として登録する（元のタグ・評価・メモを写す） | `{ relativePath, filename, mediaId }`（`mediaId` は新しい記録） |

```js
// manifest: "permissions": ["media:replace", "thumb:write"]
var path = app.thumb.getFrameDir(mediaId).path + '\\' + OUT_NAME;
try {
  var r = app.media.replaceFile(mediaId, path);
  console.log('[my-ext] replaced: ' + r.filename);
} catch (e) {
  // e.message は 'replace:exists: …' のような形
  if (String(e.message).indexOf('replace:exists') === 0) notifyNameTaken();
  else throw e;
}
```

- **`path` に渡せるのは、自分のそのメディアのキャッシュの置き場（`app.thumb.getFrameDir(mediaId)`）の中のファイルだけ**です。渡したファイルは、置いたあと消えます。
- `replaceFile` で置く名前は、元の名前の拡張子だけを `path` の拡張子に替えたものです。**同じフォルダに同じ名前の別のファイルがあると断られます**（上書きも改名もしません）。
- `saveCopyAs` の `name` はファイル名だけです（`/ : * ? " < > |` は使えません。拡張子が無ければ `path` のものが足されます）。
- 置き換えると、`media-moved`・`media-indexed`・`library-changed`（`reason: "media-replaced"`）が届きます。動画の情報（長さ・コーデック）は読み直されます。
- 断られたときの例外は `replace:<理由>: …` の形です。

| 理由 | 意味 |
|------|------|
| `exists` | 同じ名前のファイル（か記録）がある |
| `name` | `name` が使えない（`saveCopyAs`） |
| `offline` | ドライブがつながっていない |
| `missing` | 元のファイルが無い |
| `virtual` | 書庫の中のファイル・Web ブックマーク |
| `source` | `path` が自分のキャッシュの置き場の中のファイルではない |
| `copy` / `trash` / `place` / `db` / `register` / `copyTags` | 途中の処理に失敗した（ファイルは元に戻される） |

::: warning 置き換える前に、利用者に確かめる
元のファイルに触る操作です。公式の `video-convert` は、変換したものをまずキャッシュに作り、利用者が画面で再生して確かめてから「置き換える」を押す作りにしています。自動では置き換えないでください。
:::

## 同じ中身のファイルを探す {#hash}

| API | 内容 |
|-----|------|
| `app.media.groupBy(field, opts?)` | 同じ値を持つメディアの組 `[{ key, mediaIds }]`。`field` は `'file_size'` か `'hash'`。`opts` は `{ minCount?, minSize?, libraryIds?, mediaIds? }`（`minCount` の既定は 2） |
| `app.media.computeHash(mediaIds)` | 中身のハッシュを計算して保存し、`[{ mediaId, hash, error? }]` を返す。計算済みならファイルを読まない。**1 回 200 件まで** |
| `app.media.delete(mediaIds, { permanent? })` | 削除する（権限 `media:delete`）。既定はアプリのゴミ箱へ（元に戻せる）。`permanent: true` でファイルも消す。戻り値 `{ deleted }` |

```js
// manifest: "permissions": ["media:read"]
// 1. 大きさが同じものだけに絞る（DB の集計なので、数十万件でも速い）
var bySize = app.media.groupBy('file_size');
// 2. 候補だけハッシュを計算する（大きな動画は 1 件で数秒かかるので、小分けにして進み具合を出す）
var ids = [].concat.apply([], bySize.map(function (g) { return g.mediaIds; }));
for (var i = 0; i < ids.length; i += 50) {
  app.media.computeHash(ids.slice(i, i + 50));
  app.notify.update('scan', { progress: { current: Math.min(i + 50, ids.length), total: ids.length } });
}
// 3. ハッシュが同じ組が、中身の同じファイル
var dups = app.media.groupBy('hash', { mediaIds: ids });
```

- 対象は、ファイルのあるメディアだけです（ゴミ箱・書庫の中のファイル・Web ブックマーク・不在は入りません）。
- ファイルの中身が変わると、保存したハッシュはコアが消します。古い値が返ることはありません。
- `app.media.delete` は、ドライブがつながっていないメディアを消しません。できた分を済ませたうえで、`trash_offline:<件数>:<ドライブ>` の例外になります。
- 参考実装: 公式の `dup-finder`。

## 書庫の中身を読む {#archive}

| API | 内容 |
|-----|------|
| `app.archive.listEntries(mediaId)` | 書庫の中のファイルの一覧 `[{ entryPath, size, mediaType, hasImage, hasVideo }]`。**ページ順（パスの自然順）で返る**ので、並べ替えない（`sort()` すると `10.jpg` が `9.jpg` の前に来る） |
| `app.archive.extractEntry(mediaId, entryPath, { maxEdge?, inline? })` | 中のファイルを 1 つ取り出して、パスを返す（`{ path, data?, mime, width, height, resized }`）。展開していない書庫も読める。`maxEdge` / `inline` は `app.image.resized` と同じ |
| `app.archive.readEntry(mediaId)` | バーチャル展開した子の中身を base64 で返す。書庫を開くので、続けて何度も呼ばない |
| `app.archive.expandVirtual(parentId, entries)` / `syncVirtual(parentId)` | 書庫の中身を子のメディアとして登録する / 展開済みの書庫を読み直して合わせる |

どれも権限 `archive:read` が要ります。読める形式は、入っている書庫ハンドラ（[プロバイダーを作る](/develop/providers#archive-handler)）で決まります。

## 関連ページ

- [データの保存](/develop/data-storage#cache-dir) — キャッシュの置き場
- [Hook の仕組み](/develop/hooks#ffmpeg-job) — `ffmpeg-job-progress` / `ffmpeg-job-done`
- [プロバイダーを作る](/develop/providers) — サムネイラー・生成キュー・書庫ハンドラ
- [Runtime（JS / Native / Hybrid）](/develop/runtimes) — 作業用スレッド・Native
- [権限一覧](/reference/permissions)
