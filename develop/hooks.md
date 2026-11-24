# Hook の仕組み

Hook は「コアで何かが起きたときに Extension のハンドラを呼ぶ」仕組みです。メディアの取り込み・タグの付与・ビューアーを開く・設定の保存などのタイミングで、コアが Hook を発火します。Extension はそれを購読して処理を足したり、戻り値でコアの動作を変えたりします。

コアが発火する Hook の一覧とペイロードは [Hook 一覧](/reference/hooks) を参照してください。

## 登録方法

`app.hooks.register(Hook 名, ハンドラ)` で購読します。

```js
app.hooks.register('media-indexed', function (payload) {
  // payload.mediaId, payload.mediaType など（キー名は camelCase）
  console.log('indexed: ' + payload.mediaId);
});
```

- **トップレベルで登録してください。** Hook の登録は、エントリのファイルを読み込み終えた時点でまとめてコアに渡されます。後から（別のハンドラの中などで）登録しても反映されません。
- 購読をやめる API（`unregister`）はありません。設定で機能を切り替えたいときは、ハンドラの先頭で `return` します。
- `app.hooks.on` という API はありません。

### manifest の `hooks` 宣言

購読する Hook は manifest の `hooks` にも書いておきます。宣言は情報用で、書かなくても `app.hooks.register` は動きます。ただし `hooks` を書いている Extension が、そこに無い Hook を登録すると警告ログが出ます。

```json
{
  "hooks": ["app-started", "media-indexed", "media-focused"]
}
```

次の Hook は宣言しなくても警告の対象になりません。

- ライフサイクルの Hook（`app-started` / `locale-changed` / `settings-changed`）
- 自分の名前空間の Hook（`<自分の ID>:*` / `ext:<自分の ID>:*`。右クリックメニューの `actionHook` など）

### 設定変更の購読

`app.settings.onChange(handler)` は `settings-changed` を購読する近道です。`settings-changed` は設定を保存した Extension 自身にだけ届くので、ID を確認する必要はありません。

```js
app.settings.onChange(function () {
  render();   // app.settings.get() は常に最新の値を返す
});
```

### 自分で決める Hook 名

右クリックメニューの `actionHook` や `batchActionHook` には、自分で決めた名前を使います。メニューが選ばれるとコアがその名前の Hook を発火します。Hook 名は全 Extension で共通なので、`my-extension:do-something` のように自分の ID を前に付けてください。

## Hook の種類

| 種類 | 実行のされ方 | 戻り値 | 主な Hook |
|------|------------|--------|----------|
| **通知型** | 購読している全 Extension に同時に届く | 無視される | `media-indexed`・`media-deleted`・`app-started`・`media-focused`・`panel-action` など |
| **収集型** | 1 つずつ順に呼び、戻り値を集める（`metadata-panel` だけは全 Extension に同時に送る） | コアが集めて使う | `media-import-tag`（`{ tags }`）・`web-bookmark:thumbnail-fallback`（`{ candidates }`）・`metadata-panel`（`{ html }` / `{ fields }`） |
| **割り込み型** | 1 つずつ順に呼ぶ。どれかが `false` を返すとそこで中断 | `false` で処理を止める | `tag-assign-pre`（タグの付与を拒否）・`viewer-open`（内蔵ビューアーを開かせない） |
| **パイプライン型** | 1 つずつ順に呼び、戻り値を次のハンドラに渡す | 次の入力になる | `tag-list-filter`（タグ候補の絞り込み） |
| **自分宛て** | 対象の Extension にだけ届く | 無視される | `settings-changed` |

どの Hook がどの種類か、戻り値に何を返せるかは [Hook 一覧](/reference/hooks) に書いてあります。

## 実行順序

- 各 Extension は自分専用のスレッドで動きます。**同じ Extension のハンドラは 1 つずつ順に**実行されます。
- 通知型は、購読しているすべての Extension に同時に送られます。Extension 同士の実行順は決まっていません。
- 収集型・割り込み型・パイプライン型は、購読している Extension を 1 つずつ順に呼びます。
- 収集型のうち `metadata-panel` は例外で、画面を開くたびに呼ぶため、購読しているすべての Extension に同時に送ります。

::: warning Extension 間の順序に依存しない
manifest の `dependsOn` は、依存先が無効・未インストールのときに警告を出すための宣言です。現在の実装では、`dependsOn` によって Hook の実行順は変わりません。「別の Extension が先に保存したデータを読む」ような処理を Hook の順番に頼って組まないでください。データを受け渡したいときは、相手が公開した API を `app.ext.call` で呼びます（[Extension 間の呼び出し](/develop/extension-calls)）。
:::

## タイムアウト

コアは各ハンドラの完了を Hook ごとに決まった時間だけ待ちます。時間を過ぎると、そのハンドラを飛ばして先に進みます。

| Hook | 待ち時間の目安 |
|------|-------------|
| `metadata-panel` | 全体で 3 秒（Extension ごとではなく、全員の応答をまとめて待つ時間） |
| `app-started`・`app-quit`・`settings-changed`・`locale-changed`・`tag-assign-pre`・`tag-list-filter`・`viewer-open` | 5 秒 |
| 画面の操作から発火するもの（`selection-changed`・`media-focused`・`panel-action`・`preview-action`・`modal-action` など） | 10 秒 |
| `media-indexed`・`media-import-tag` などメディア系 | 30〜60 秒 |
| 右クリックメニューの `actionHook` | 60 秒 |
| `thumb-generated` | 300 秒 |

- タイムアウトしてもハンドラの処理自体は中断されません。終わるまでその Extension の次の Hook は待たされます。
- 割り込み型でタイムアウトした場合は「通過」とみなされます（ブロックされません）。
- 時間のかかる処理は、ハンドラを細かく分けるか、[Native Runtime](/develop/runtimes) に任せます。

## 戻り値で処理を変える例

### タグの付与を拒否する（割り込み型）

自動付与されるタグのうち、特定の名前のものを付けさせない例です。`false` を返したときだけブロックされ、それ以外（`true`・`undefined`・オブジェクトなど）は通過します。

```js
var BLOCKED = ['monochrome', 'simple_background'];

app.hooks.register('tag-assign-pre', function (p) {
  // p: { mediaId, tagId, tagName, source, assignedBy }（まとめて付けるときは mediaId の代わりに mediaIds）
  if (p.source === 'user') return;            // ユーザーが手で付けたものは通す
  if (BLOCKED.indexOf(p.tagName) >= 0) return false;
});
```

::: tip たくさん選んでまとめて操作したとき
一覧でたくさん選んでタグを付ける・評価を付ける操作は、コアが最大 1,000 件ずつまとめて進め、Hook もその回ごとに 1 回だけ呼びます。このとき `tag-assign-pre` と `media-updated` の payload は、`mediaId` の代わりに `mediaIds`（配列）で届きます（対象が 1 件なら今までどおり `mediaId`）。対象を使うときは両方を読んでください。

```js
var ids = p.mediaIds || [p.mediaId];
```

`tag-assign-pre` で `false` を返すと、その回のメディアすべてにそのタグを付けません（1 件ずつ選んで断ることはできません）。

右クリックメニューの項目は、`batchActionHook` があれば `{ mediaIds }` で 1 回だけ呼ばれます。無ければ `actionHook` が 1 件ずつ呼ばれます（コアが裏で順に進め、進み具合を出します。利用者は途中で止められます）。何千件も選ばれうる項目には `batchActionHook` を付けてください。
:::

### 取り込み時にタグを付ける（収集型）

`media-import-tag` で `{ tags: [...] }` を返すと、コアがそのタグを付与します。存在しないタグは作られ、`親/子` の形で階層も指定できます。

```js
// manifest: "permissions": ["media:read"]（app.media.get に必要）
app.hooks.register('media-import-tag', function (p) {
  var media = app.media.get(p.mediaId);
  if (media && /\.gif$/i.test(media.filename)) {
    return { tags: ['形式/GIF'] };
  }
  return null;   // 何も付けない
});
```

::: tip
`media-import-tag` はフルスキャン（起動時のスキャンを含む）で取り込んだときに発火します。フォルダ監視で取り込んだときや、書庫のバーチャル展開では発火しません。どの経路でも処理したいときは `media-indexed` を使い、ハンドラ内で `app.tags.add` を呼びます。
:::

### 右パネルの表示を開かれたときに作る（収集型） {#metadata-panel}

`metadata-panel` は、右パネルやビューアーの詳細パネルがメディアの情報を取るたびに `{ mediaId, mediaType }` で呼ばれます。`{ html }` か `{ fields: [{ key, value, isHtml? }] }` を返すと、自分のセクションに出ます。保存済みのデータから作り直せる表示は、`app.metadata.set(..., { isHtml: true })` で 1 枚ごとに保存せず、ここで返します（保存すると DB が膨らみます）。

```js
app.hooks.register('metadata-panel', function (p) {
  var score = app.metadata.get(p.mediaId, 'score');    // 取り込みのときに保存しておいた値
  if (score == null) return null;                      // 出すものが無いメディアには null
  return { html: '<div class="my-score">スコア <b>' + score + '</b></div>' };
});
```

開くたびに呼ばれ、待ってもらえるのは全体で 3 秒までです。ファイルの読み取りや通信はせず、保存済みのデータを読んで組み立てるだけにします。戻り値の形と使い分けは [データの保存](/develop/data-storage#metadata-panel) を参照してください。

### タグ候補を絞り込む（パイプライン型）

`tag-list-filter` は `{ candidates }` を受け取り、`{ candidates }` を返します。配列をそのまま返すと無視されるので注意してください。

```js
app.hooks.register('tag-list-filter', function (p) {
  return {
    candidates: p.candidates.filter(function (t) { return t.name.indexOf('_tmp') !== 0; }),
  };
});
```

## 共通のルール

| ルール | 内容 |
|-------|------|
| ハンドラは同期関数で書く | `app.*` は同期呼び出しです。`async` 関数や Promise を返すと、戻り値が正しく受け取られません |
| ペイロードのキーは camelCase | `mediaId`・`mediaIds`・`libraryId` など |
| 例外はハンドラ内で扱う | 捕まえていない例外は DevTools のコンソールに記録され、そのハンドラだけが飛ばされます。30 秒以内に 3 回起きると Extension が自動で無効化されます |
| Extension は Hook を発火できない | Hook を発火するのはコアだけです。Extension 同士の連携には `provides` と `app.ext.call` を使います |
| 一覧で「未発火」とある Hook は呼ばれない | 名前だけ予約されていて、現在はコアが発火していない Hook があります。[Hook 一覧](/reference/hooks) で確認してください |

## 関連ページ

- [Hook 一覧](/reference/hooks) — すべての Hook のペイロードと戻り値
- [Extension 間の呼び出し](/develop/extension-calls) — Hook ではなく、他の Extension の機能を直接呼ぶ方法
- [JS API 一覧](/reference/api#app-hooks-register) — `app.hooks.register`
