# Web サイトに対応する

Web ブックマーク（URL をメディアとして登録する機能）は、どのサイトの URL でも登録できます。サイトごとの **アダプター** の Extension を足すと、そのサイトのブックマークに次のことができるようになります。

| できること | 使う仕組み |
|-----------|-----------|
| サムネイルの右上にサイトのロゴ（バッジ）を出す | [`app.webBookmark.registerSite`](/reference/api#app-webbookmark-registersite) |
| ビューアーで動画として扱う | メタデータ `_web_content_type` |
| 検索欄の `site:<サイト名>` で絞り込めるようにする | manifest の `searchFilters` + メタデータ `site` |
| 投稿者などの情報を足す | [`app.metadata.set`](/reference/api#app-metadata-set)（ページを取りに行くなら `app.http.get`） |
| OGP 画像が無いときのサムネイルの候補を出す | [`web-bookmark:thumbnail-fallback`](/reference/hooks#hook-web-bookmark-thumbnail-fallback) Hook |
| ブックマークの名前を正しいものにする | `registerSite` の `titlePatterns` / [`web-bookmark:title`](/reference/hooks#hook-web-bookmark-title) Hook（[ブックマークの名前を決める](#title)） |

公式のアダプター（YouTube・ニコニコ動画・Vimeo）も、このページと同じ作りです。

## 決まりごと {#rules}

`site:` で絞り込めるようにするときは、どのアダプターも次のとおりに書きます。

| 項目 | 書く値 |
|------|--------|
| `searchFilters` の `token` | `site` |
| `searchFilters` の `key` | `site` |
| `searchFilters` の `valueSource` | `"siteBadges"` |
| メタデータ `site` の値 | `registerSite` に渡した `name`（バッジの名前）と同じ文字列 |

理由は次のとおりです。

- **`site:` を 1 つにまとめるため。** 同じ `token` を宣言した Extension が複数あると、検索の `site:` はそのどれが書いた値でも引けます。検索の候補にも `site:` は 1 つだけ出て、宣言している Extension の名前が並びます。
- **`key` は `site` にそろえます。** `key` が違ってもインストールはでき、検索も引けます。ただ、どのアダプターも同じ `key` に書いておくと、ほかの Extension や後からの移行が値を探しやすくなります。コアが確かめるわけではない、公式のアダプターの約束です。
- **値の候補はバッジの名前から作られます。** `valueSource: "siteBadges"` にすると、`site:` の値の候補は `registerSite` で登録したサイトの名前になります。登録したサイトは、ライブラリにブックマークがまだ無くても候補に出ます。メタデータの値がバッジの名前と違うと、候補を選んでも何も出てきません。

## 最小の例

`example.com` の動画ページに対応する、架空の「Example Video」のアダプターです。公式の niconico.adapter とほぼ同じ作りです。

```text
example-video.adapter/
├── manifest.json
├── plugins/
│   └── main.js
└── locales/
    ├── ja.json
    └── en.json
```

```json
{
  "id": "example-video.adapter",
  "name": "Example Video Adapter",
  "description": "Example Video の URL を Web ブックマークに登録したとき、サイトのバッジと site: を付けます。",
  "author": "Your Name",
  "version": "0.1.0",
  "minAppVersion": "0.1.0",
  "permissions": ["metadata:write"],
  "hooks": ["app-started", "web-bookmark:registered"],
  "entry": "plugins/main.js",
  "dependsOn": ["web-bookmark"],
  "group": "web-bookmark",
  "locales": { "ja": "locales/ja.json", "en": "locales/en.json" },
  "searchFilters": [
    { "token": "site", "key": "site", "label": "サイト", "labelKey": "exampleVideo.searchFilters.site.label", "valueSource": "siteBadges" }
  ]
}
```

```js
// plugins/main.js
var SITE_NAME = 'Example Video';   // バッジの名前。site: の値にも同じ文字列を使う

var ICON = '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">'
  + '<rect width="24" height="24" rx="4" fill="#2b6cb0"/>'
  + '<path d="M9.5 7.5v9l7-4.5z" fill="#fff"/>'
  + '</svg>';

app.hooks.register('app-started', function () {
  app.webBookmark.registerSite({ pattern: 'example.com', name: SITE_NAME, svgIcon: ICON });
});

app.hooks.register('web-bookmark:registered', function (payload) {
  // すべてのブックマークで呼ばれるので、自分のサイトの URL でなければ何もしない
  if (!/example\.com\/videos\//.test(payload.sourceUrl || '')) return;
  app.metadata.set(payload.mediaId, '_web_content_type', 'video');
  app.metadata.set(payload.mediaId, 'site', SITE_NAME);
});
```

```json
{
  "exampleVideo.searchFilters.site.label": "サイト"
}
```

```json
{
  "exampleVideo.searchFilters.site.label": "Site"
}
```

入れたあとで `https://example.com/videos/123` を Web ブックマークとして登録すると、サムネイルにバッジが付き、検索欄の `site:Example%20Video` で絞り込めます（値の空白は `%20` と書きます）。

## manifest

| フィールド | 書く値 |
|-----------|--------|
| `permissions` | `metadata:write` は必須です（`app.metadata.set` に使う）。ほかは使う API に合わせて足します（下表） |
| `hooks` | `app-started` と `web-bookmark:registered`。サムネイルの候補を出すなら `web-bookmark:thumbnail-fallback`、名前を決めるなら `web-bookmark:title` も |
| `dependsOn` | `["web-bookmark"]`。Web ブックマークの機能はコア Extension の `web-bookmark` が持っています。Extension 一覧でもその子として表示されます |
| `group` | 任意。公式のアダプターは `"web-bookmark"` にそろえています |
| `searchFilters` | `site` の宣言（[決まりごと](#rules)）。`label` の横に `labelKey` を書くと、候補の名前が表示言語に合わせて切り替わります（[多言語対応](/develop/i18n#manifest-text)） |

| 権限 | 要るとき |
|------|---------|
| `metadata:write` | `app.metadata.set`（`_web_content_type`・`site`・投稿者などの情報） |
| `http:get` | `app.http.get` でページや API を取りに行くとき |
| `media:write` | `app.media.setDuration`（動画の長さ）や `app.webBookmark.refetchMeta`（サムネイルの取り直し）を使うとき |
| `search:write` | `app.extSearchText.add` で全文検索に載せるとき |

`app.webBookmark.registerSite` に権限は要りません。

## バッジを登録する

`app-started` の中で `app.webBookmark.registerSite({ pattern, name, svgIcon })` を呼びます。

- `pattern` は URL に含まれる文字列です（部分一致。正規表現ではありません）。ドメインが複数あるサイトは、1 つずつ登録します（例: `youtube.com` と `youtu.be`）。
- URL が複数のサイトの `pattern` に当たるときは、**いちばん長い `pattern`** のサイトになります（バッジ・`titlePatterns` とも）。たとえば `nicovideo.jp` と `anime.nicovideo.jp` の両方が登録されていれば、`anime.nicovideo.jp` の URL は後者です。同じドメインの一部だけを別のアダプターで受け持てます。
- `name` はサイトの名前です。`site:` の値の候補にもこの名前が出ます。
- `svgIcon` はバッジに出すインライン SVG です。`pattern` か `svgIcon` が空だと登録されません。
- 登録はアプリを閉じると消えます。毎回 `app-started` で登録してください（`app-started` は起動時のほか、インストール直後・有効化直後にも発火します）。

## 登録されたときに情報を書く

Web ブックマークが登録されると、[`web-bookmark:registered`](/reference/hooks#hook-web-bookmark-registered) Hook が `{ mediaId, sourceUrl }` で発火します。この Hook は**すべてのアダプターに、すべてのブックマークで**届くので、まず URL を見て、自分のサイトでなければすぐに戻ります。

自分のサイトなら、次の値を書きます。

| キー | 値 | 効果 |
|------|----|------|
| `_web_content_type` | `'video'` か `'image'` | ビューアーでの扱い（動画 / 画像）。書かないと、URL が画像ファイルなら画像、それ以外は動画として扱われます |
| `site` | バッジの名前（`SITE_NAME`） | `site:<名前>` で引けるようになる |

### 情報を足す

サイトの API やページから情報を取り、メタデータとして書くこともできます。公式の youtube.adapter は、oEmbed から投稿者とタイトルを、ページから概要・再生数・投稿日・動画の長さを取っています。

```js
// manifest: "permissions": ["metadata:write", "http:get"]
try {
  var res = app.http.get('https://example.com/oembed?url=' + encodeURIComponent(payload.sourceUrl));
  if (res.ok) {
    var data = JSON.parse(res.body);
    if (data.author_name) app.metadata.set(payload.mediaId, 'author', data.author_name);
  }
} catch (e) {
  // 取れなくてもブックマークの登録は済んでいるので、ログだけ残す
  console.error('[example-video.adapter] ' + e.message);
}
```

- 書いた値は、右パネルにその Extension の情報として表示されます。キーは英語（`author` など）にして、表示名は manifest の [`metadataLabels`](/reference/manifest#metadatalabels) で付けます（翻訳キーで表示言語に合わせられます）。
- 検索で絞り込みたい値には、`searchFilters` に `token` を宣言します。ほかの Extension がすでに使っている `token`（例: youtube.adapter の `author:`）を宣言すると、検索はどちらの値でも引けます。投稿者のように意味が同じ値なら、同じ `token` にそろえるとユーザーは 1 つの書き方で探せます。
- 動画の Skin などが使う `type:has_video` の絞り込みには、動画の長さが取れた Web ブックマークだけが入ります。長さが分かるなら `app.media.setDuration(mediaId, 秒数)`（権限 `media:write`）で書きます。
- 全文検索に載せたいテキストは `app.extSearchText.add(mediaId, text)`（権限 `search:write`）で登録します。
- 再生数のような数は、数字のまま書きます。「4.5億 回」のような見せ方は、`metadataLabels` の `format` と `value` で付けます（[右パネルに表示する](/develop/data-storage#right-panel)）。
- 登録したバッジは、Skin からも `api.webBookmark.getSiteBadge(mediaId)` で読めます（`<media-grid>` のセルには自動で出ます）。

## 情報を取り直す {#refresh}

登録したときに取った情報（再生数・作品の情報・サムネイルなど）は、あとから取り直せるようにしておくと親切です。取り直しは次の 3 つから来るので、取る処理を 1 つの関数にまとめて、3 つから呼びます。

| きっかけ | 届く Hook | 備考 |
|---|---|---|
| 登録したとき | `web-bookmark:registered` | `payload.sourceUrl` に URL |
| 右クリック「メタデータを再取得」 | `media-indexed`（`mediaType: 'web_bookmark'`） | タイトル・サムネイルはコアの web-bookmark が取り直す。Web ブックマークではスキャンのときには来ない |
| 右パネルのボタン（任意） | `preview-action` | 自分の欄に `data-action` の要素を置いたとき。`payload.mediaId` に押された欄のメディア |

`media-indexed` と `preview-action` には URL が載らないので、`app.media.get(mediaId).source_url` で取り、自分のサイトか確かめます（権限 `media:read`）。

```js
// manifest: "hooks": ["web-bookmark:registered", "media-indexed", "preview-action"]
function isMine(url) { return /example\.com\/videos\/\d+/.test(url || ''); }

function fetchDetails(mediaId, url) {
  // 「情報を足す」と同じ処理。ボタンもここで書く
  app.metadata.set(mediaId, 'refresh',
    '<button type="button" class="ex-refresh" data-action="refresh">'
    + '<span class="ex-refresh__ja">情報を取り直す</span><span class="ex-refresh__en">Refresh info</span></button>',
    { isHtml: true });
}

app.hooks.register('web-bookmark:registered', function (payload) {
  if (isMine(payload.sourceUrl)) fetchDetails(payload.mediaId, payload.sourceUrl);
});
app.hooks.register('media-indexed', function (payload) {
  if (payload.mediaType !== 'web_bookmark') return;
  var item = app.media.get(payload.mediaId);
  if (item && isMine(item.source_url)) fetchDetails(payload.mediaId, item.source_url);
});
app.hooks.register('preview-action', function (payload) {
  if (payload.extensionId !== 'example-video.adapter' || payload.action !== 'refresh') return;
  var item = app.media.get(payload.mediaId);
  if (!item || !isMine(item.source_url)) return;
  fetchDetails(payload.mediaId, item.source_url);
  app.webBookmark.refetchMeta(payload.mediaId);   // ボタンではタイトル・サムネイルも取り直す
});
```

- 何を取り直すかはアダプターが決めます。再生数のように変わる値があるサイトでも、作品の情報とサムネイルだけを取り直したいサイトでも、同じ形で書けます。
- ボタンは任意です。置くなら、文言は言語ごとに入れて CSS の `:lang()` で出し分けます（[右パネルに表示する](/develop/data-storage#right-panel)）。見た目は `panelStyle` の CSS に書きます。
- Hook の処理が終わるとアプリが右パネルを読み直すので、書いた値はすぐ出ます。
- 公式の youtube.adapter・niconico.adapter・vimeo.adapter がこの形です。

## サムネイルの候補を出す

ブックマークのサムネイルは、ふつうはページの OGP 画像から作られます。OGP 画像が無い・小さすぎるサイトでは、[`web-bookmark:thumbnail-fallback`](/reference/hooks#hook-web-bookmark-thumbnail-fallback) Hook で画像の URL の候補を返せます。コアは候補を順に試し、最初に取れた画像を使います。

```js
app.hooks.register('web-bookmark:thumbnail-fallback', function (payload) {
  var m = /example\.com\/videos\/(\d+)/.exec(payload.sourceUrl || '');
  if (!m) return null;   // 自分のサイトでなければ null
  return {
    candidates: [
      'https://img.example.com/videos/' + m[1] + '/large.jpg',
      'https://img.example.com/videos/' + m[1] + '/small.jpg',
    ],
  };
});
```

## ブックマークの名前を決める {#title}

ブックマークの名前は、ふつうはページの名前（`og:title`、無ければ `<title>`）から付きます。サイトによっては、名前に飾りや別の文字が混ざります。直し方は 2 つあります。

| 直し方 | 向いているサイト |
|--------|----------------|
| `registerSite` の `titlePatterns` | 名前の前後に決まった飾りが付くサイト（「… \| サイト名」など）。正規表現で切り出せる |
| [`web-bookmark:title`](/reference/hooks#hook-web-bookmark-title) Hook | 飾り以外の文字が混ざり、正規表現では切り出せないサイト。API などで知っている正しい名前を返す |

`titlePatterns` は正規表現（Rust の regex の書き方）の配列です。URL に `pattern` を含むブックマークの名前をページから取るとき、最初に当たったものの 1 つ目の括弧の中が名前になります。

```js
app.webBookmark.registerSite({
  pattern: 'example.com',
  name: 'Example Video',
  svgIcon: '<svg viewBox="0 0 24 24">…</svg>',
  titlePatterns: ['^(.+?) \\| Example Video$'],   // 「作品名 | Example Video」→「作品名」
});
```

`web-bookmark:title` は、戻り値をコアが集める Hook です。payload は `{ sourceUrl, pageTitle }` で、`pageTitle` はページの名前に `titlePatterns` を当てたあとのものです。自分のサイトの URL なら `{ title }` を返し、そうでなければ `null` を返します。最初に返った名前が使われ、どのアダプターも返さなければページの名前のままになります。

```js
// manifest: "hooks": ["web-bookmark:title"]
app.hooks.register('web-bookmark:title', function (payload) {
  if (!isMine(payload.sourceUrl)) return null;      // 自分のサイトでなければ null
  var data = loadDetails(payload.sourceUrl);        // サイトの API などから取る（権限 http:get）
  return data && data.title ? { title: data.title } : null;
});
```

- この Hook は、登録の画面と、`app.webBookmark.refetchMeta`（`opts.title` を渡さなかったとき）から呼ばれます。コアが待つのは 5 秒までです。
- **アダプターが自分で `refetchMeta` を呼ぶときは、名前を Hook ではなく `opts.title` で渡します。** 呼んでいる間、そのアダプターは Hook に答えられず、待たされるためです。サムネイルも同じで、知っている絵の URL は `opts.thumbnailUrl` で渡せます。

```js
app.hooks.register('web-bookmark:registered', function (payload) {
  if (!isMine(payload.sourceUrl)) return;
  var data = loadDetails(payload.sourceUrl);
  var opts = {};
  if (data && data.title) opts.title = data.title;
  if (data && data.thumbnailUrl) opts.thumbnailUrl = data.thumbnailUrl;
  app.webBookmark.refetchMeta(payload.mediaId, opts);   // 権限 media:write
});
```

- 参考実装: 公式の `vimeo.adapter`（チャンネルのページの名前にはチャンネル名が混ざるので、oEmbed の作品名を返す）。

## 注意

- **値が自動で付くのは、入れたあとで登録したブックマークだけです。** 入れる前に登録したブックマークには、`web-bookmark:registered` が届きません。[情報を取り直す](#refresh) の形（`media-indexed` も受ける）にしておくと、利用者が右クリックの「メタデータを再取得」を選んだときに `site` などの値が付きます。バッジは URL を見て出すので、既存のブックマークにも出ます。
- アンインストールすると、その Extension が書いたメタデータ（`site` を含む）はすべて消えます。

## 公式のアダプター

| Extension | リポジトリ | 見どころ |
|-----------|-----------|---------|
| `niconico.adapter` | [WhiteCanvas-ext-niconico.adapter](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-niconico.adapter) | 最小の作り。ドメインが 2 つ（`nicovideo.jp`・`nico.ms`） |
| `vimeo.adapter` | [WhiteCanvas-ext-vimeo.adapter](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-vimeo.adapter) | 最小の作り |
| `youtube.adapter` | [WhiteCanvas-ext-youtube.adapter](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-youtube.adapter) | oEmbed とページからの情報・`author:`・動画の長さ・全文検索・`web-bookmark:thumbnail-fallback`・設定 |

## 関連ページ

- [データの保存](/develop/data-storage) — メタデータと `searchFilters`
- [多言語対応](/develop/i18n) — `labelKey` と `locales`
- [manifest.json リファレンス](/reference/manifest#searchfilters) — `searchFilters`
- [JS API 一覧](/reference/api#app-webbookmark-registersite) — `app.webBookmark`
- [Hook 一覧](/reference/hooks#hook-web-bookmark-registered) — `web-bookmark:registered` / `web-bookmark:thumbnail-fallback` / `web-bookmark:title`
