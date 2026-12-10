# Extension 開発の概要

WhiteCanvas は「コアは小さく、機能は Extension で足す」という設計です。右クリックメニューの項目、右パネルの情報欄、AI メタデータの読み取り、Web サイトごとのブックマーク対応、AI チャットの接続先など、多くの機能が Extension として実装されています。このセクションでは、Extension の仕組みと書き方を説明します。

個々の API や Hook の詳細は [JS API 一覧](/reference/api) と [Hook 一覧](/reference/hooks) を参照してください。

## Extension でできること

| やりたいこと | 使う仕組み |
|------------|-----------|
| 右クリックメニューに項目を足す | [`app.ui.addContextMenuItem`](/reference/api#app-ui-addcontextmenuitem) |
| 右パネル・ビューアーの詳細パネルに独自の欄を出す | `metadata-panel` Hook で返す。小さな HTML は `app.metadata.set(..., { isHtml: true })` で保存（[データの保存](/develop/data-storage#right-panel)） |
| プレビューの四隅にバッジを重ねる | [`app.ui.setPreviewOverlay`](/reference/api#app-ui-setpreviewoverlay) |
| 左パネルに独自のパネルを置く | `app.ui.registerNavItem` + `app.ui.registerSidePanel`（[画面に機能を足す](/develop/ui#nav-items)） |
| 広い画面が要る独自のページをタブで開く | manifest の `pages` + `app.tabs.openPage`（[ページタブ](/develop/ui#page-tabs)） |
| モーダルで確認・入力を受け取る | `app.ui.showModal`（[HTML の決まり](/develop/ui#ext-html)） |
| サイドパネル・モーダルの中で自分の JS を動かす（ドラッグ & ドロップなど） | manifest の `pages` + `app.ui.registerSidePanel({ id, page })` / `app.ui.showModal({ page })`（[ページをサイドパネル・モーダルに出す](/develop/ui#page-hosts)） |
| 手元の Web のツール（localhost）をタブで開く | `app.tabs.openUrl`（[URL タブ](/develop/ui#url-tabs)） |
| 処理の進み具合や結果を知らせる | `app.notify.post` / `update` / `dismiss`（[通知](/develop/ui#notifications)） |
| 取り込み時にメタデータを読む・タグを付ける | `media-indexed` / `media-import-tag` などの [Hook](/develop/hooks) |
| 自分の保存した値で検索できるようにする | manifest の `searchFilters`（[データの保存](/develop/data-storage)） |
| アプリの検索欄と同じ構文でメディアを引く | `app.media.query`（[メディアを引く](/develop/data-storage#query)） |
| 動画から絵を切り出す・形式を変換する | `app.ffmpeg.exec` / `app.ffmpeg.start`（[動画・画像を処理する](/develop/media-processing)） |
| 変換したファイルで元を置き換える | `app.media.replaceFile` / `saveCopyAs`（[動画・画像を処理する](/develop/media-processing#replace)） |
| 動画・画像サイトのブックマークにバッジや `site:` を付ける | サイトのアダプター（[Web サイトに対応する](/develop/web-sites)） |
| 設定画面を用意する | manifest の `settings`（UI はコアが自動生成） |
| 外部の Web API と通信する | `app.net.fetch` / `app.net.stream`（権限が必要） |
| 重い処理（画像処理・推論・書庫の読み取り）をする | [Native Runtime](/develop/runtimes) |
| 他の Extension に機能を提供する | [Extension 間の呼び出し](/develop/extension-calls)（`provides`） |
| 書庫の形式・サムネイルの作り方・AI の接続先・動画のプレーヤーを足す | [プロバイダーを作る](/develop/providers) |
| コアの MCP のツール（検索・タグ付けなど）を呼ぶ | `app.mcp.listTools` / `callTool`（[データの保存](/develop/data-storage#mcp)） |
| 一覧の見た目を丸ごと変える | [Skin](/develop/skins) |

## Extension・Skin・コア Extension の違い

| 種類 | 役割 | 実行される場所 | 例 |
|------|------|--------------|-----|
| **Extension**（Plugin） | 処理を足す。メニュー・パネル・メタデータ・タグ・外部連携など | JS Runtime（QuickJS）または Native Runtime（別プロセス） | `quick-flag`、`youtube.adapter`、`wd.tagger` |
| **Skin** | 見た目を変える。タブのメイン領域のレイアウトとスタイル | アプリの画面の中の sandbox iframe（隔離された別ドキュメント。[理由](/develop/skin-design)） | `skin-cinema`、`skin-archive` |
| **コア Extension** | アプリの基本機能を担う Extension。アプリに同梱され、アンインストールできない（無効化は可能） | Extension と同じ | `thumb-image`、`meta-image`、`archive-zip`、`folder-tree` |

コア Extension も仕組みは普通の Extension と同じで、manifest に特別なフラグはありません。どれがコアかはアプリ側の一覧で決まります。アプリに同梱されている Extension の一覧は [同梱 Extension](/bundled-extensions) を参照してください。

Skin と Extension は manifest の `type` で区別します（`"skin"` なら Skin、それ以外は Extension）。Skin は見た目のための層で、ライブラリの中身のうち書き換えられるのは、評価とタグの付け外しだけです（[Skin で使える `api`](/develop/skin-api#skin-で使える-api)）。

## `.wce` ファイル

Extension の配布形式は `.wce` です。中身はただの ZIP で、拡張子を `.wce` にしたものです。ZIP の直下に `manifest.json` を置きます。

```text
my-extension.wce   （ZIP）
├── manifest.json
├── plugins/
│   └── main.js
└── locales/
    ├── ja.json
    └── en.json
```

作り方は [手元で動かす](/develop/local#build) を参照してください。

## フォルダ構成

ファイル名・フォルダ名は manifest で指定するので自由ですが、同梱 Extension は次の構成にそろえています。

```text
my-extension/
├── manifest.json        # 必須。ID・名前・バージョン・権限など
├── plugins/
│   └── main.js          # JS のエントリ（manifest の entry）
├── locales/             # 翻訳ファイル（manifest の locales）
│   ├── ja.json
│   └── en.json
├── bin/
│   └── windows/
│       └── plugin.exe   # Native のエントリ（manifest の nativeEntry）
└── skin/                # Skin の場合のみ（layout.html など）
```

`manifest.json` の最小構成は次のとおりです。全フィールドは [manifest.json リファレンス](/reference/manifest) を参照してください。

```json
{
  "id": "my-extension",
  "name": "My Extension",
  "version": "0.1.0",
  "minAppVersion": "0.1.0",
  "entry": "plugins/main.js"
}
```

::: warning キー名は camelCase
manifest のキーはすべて camelCase です（`minAppVersion`・`fileTypes`・`dependsOn`・`nativeEntry` など）。`min_app_version` のように snake_case で書くと無視されます。
:::

## ライフサイクル

```text
インストール ─→ 展開・登録 ─→ 有効化 ─→ 翻訳の読み込み ─→ JS の実行（トップレベル）─→ app-started
                                                                         │
                                       無効化・アンインストール ←─ Hook・メニュー操作に応答
```

1. **インストール**: `.wce` をアプリに追加すると、プロファイル内に展開されて登録されます。
2. **有効化**: インストール直後は有効です。設定画面から無効化・再有効化できます。
3. **翻訳の読み込み**: manifest の `locales` に書いたファイルが、JS より先に読み込まれます。
4. **JS の実行**: `entry` のファイルを上から実行します。このとき `app.hooks.register`（Hook の購読）や `app.ext.provide`（公開 API）を登録します。**登録はトップレベルで行ってください**。読み込みが終わった後に登録しても反映されません。
5. **`app-started`**: アプリ起動時はすべての Extension に、インストール直後・有効化直後はその Extension だけに発火します。メニュー項目の登録など、初期化はここで行うのが定番です。
6. **動作中**: Hook やメニュー操作に応じてハンドラが呼ばれます。
7. **無効化**: JS が止まり、Hook・メニュー項目・公開 API の登録が外れ、Native プロセスも終了します。
8. **アンインストール**: 上記に加えて、その Extension が保存したメタデータ（`app.metadata`）、設定値、`type: "secret"` の設定（OS のキーストア上の値）、[キャッシュの置き場](/develop/data-storage#cache-dir) のファイル、展開済みファイルが削除されます。`app.storage` の値と、Native の `dataDir` は残ります。

::: warning 例外を繰り返すと自動で無効化される
Hook ハンドラで捕まえていない例外が 30 秒以内に 3 回起きると（Native ならプロセスが 3 回異常終了すると）、その Extension は自動で無効化され、通知センターに知らせが出ます。ハンドラ内のエラーは `try` / `catch` で扱ってください。
:::

## サンドボックス

JS の Extension は、アプリの画面とは切り離された QuickJS（軽量な JavaScript エンジン）の中で動きます。使えるのは言語機能（ES2020 相当）と、コアが注入した `app` オブジェクトと `console` だけです。

| 使えないもの | 代わりに使うもの |
|------------|----------------|
| `fetch` / `XMLHttpRequest` | `app.net.fetch` / `app.net.stream`（権限 `net:fetch`）、GET だけなら `app.http.get`（権限 `http:get`） |
| `setTimeout` / `setInterval` | ありません。Hook を起点に処理を組み立てます。少し待ってからもう一度見るときは `app.timer.after(ms)`（時間が来ると Hook `timer` が届く）。長い ffmpeg の処理は `app.ffmpeg.start` で裏に回し、終わりを Hook で受けます |
| `localStorage` | `app.storage`、`app.metadata`、`app.settings` |
| `document` / `window` / DOM 操作 | `app.ui.*`（HTML を渡して表示してもらう） |
| ファイルの直接読み書き | 用途ごとの API（[キャッシュの置き場](/develop/data-storage#cache-dir)・`app.media.readBytes` など。[動画・画像を処理する](/develop/media-processing)）、または [Native Runtime](/develop/runtimes) |
| `import` / `require` | ありません。1 ファイルにまとめます |

`app.ui.*`・`isHtml: true`・`metadata-panel` Hook で渡した HTML / SVG は、アプリの画面に入る前に無害化されます。`<script>` / `<iframe>` / `<form>` などの要素、`onclick` のようなイベント属性、`javascript:` の URL は落とされ、見た目に要る要素・フォーム部品・`class` / `style` / `data-*`・`<style>`・SVG の図形は残ります。落とされたものはアプリの DevTools の Console に `[sanitizeExtHtml]` として出ます。動きはすべて Hook（`panel-action` / `modal-action` / `preview-action`）で受け取る設計なので、HTML にスクリプトを書く必要はありません。

同じ Extension の JS は 1 本のスレッドで動き、ハンドラは 1 つずつ順に実行されます。重い Hook だけを別のスレッドで動かしたいときは、manifest の `workerHooks` を使います（[作業用スレッド](/develop/runtimes#worker-hooks)）。

`app.*` はすべて**同期呼び出し**です。戻り値はそのまま値として返り、Promise ではありません（`await` は不要です）。失敗すると `Error` が投げられます。エラーコードのプロパティは無いので、必要なら `e.message` を見ます。

```js
try {
  app.metadata.set(mediaId, 'checked', '1');
} catch (e) {
  // 権限を宣言していない場合などに例外になる
  console.error('[my-extension] ' + e.message);
}
```

`console.log` などの出力は DevTools の[出力ログ](/develop/dev-extensions#output-log)に表示されます（DevTools は [開発用 Extension](/develop/dev-extensions#devtools) です）。

権限が必要な API は、manifest の `permissions` に宣言しないと呼べません。どの API にどの権限が要るかは [権限一覧](/reference/permissions) を参照してください。

## ソースを読む {#reading-sources}

実際に動く Extension のソースは、次の場所で読めます。

| 対象 | 読める場所 |
|------|-----------|
| 公式の Extension・Skin | 1 つにつき 1 つの GitHub のリポジトリで公開しています。一覧は [WhiteCanvas-extensions](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions#readme)（コア Extension のソースもここにあります） |
| インストール済みの Extension・Skin | インストールすると `<プロファイル>/ext-cache/<ID>/` に展開されます。`.wce` は ZIP なので、展開しても中身を見られます |
| サンプル（`hello-ext`・`hello-native`・`skin-hello`） | [WhiteCanvas-samples](https://github.com/WhiteCanvas-dev/WhiteCanvas-samples#readme)。JS の Extension・Hybrid（JS + Native）の Extension・Skin の最小の見本です。`.wce` の作り方も README にあります |

## 次に読むページ

| ページ | 内容 |
|-------|------|
| [開発の準備](/develop/setup) | WhiteCanvas で使っている技術と、手元に用意するもの |
| [開発用 Extension](/develop/dev-extensions) | DevTools と Dev Installer の使い方 |
| [AI で作る](/develop/ai) | AI のエージェントに作らせ、動いているアプリで確かめさせる（開発者向けの MCP・`AGENTS.md`） |
| [Runtime（JS / Native / Hybrid）](/develop/runtimes) | 3 種類の実行方式と選び方 |
| [クイックスタート](/develop/quickstart) | 最小の Extension を作って動かす |
| [Hook の仕組み](/develop/hooks) | イベントの受け取り方と戻り値による割り込み |
| [Extension 間の呼び出し](/develop/extension-calls) | 他の Extension に機能を公開する・呼ぶ |
| [プロバイダーを作る](/develop/providers) | AI の接続先・タガー・動画のプレーヤー・書庫の形式などを Extension で足す決まり |
| [データの保存](/develop/data-storage) | メタデータ・ストレージ・設定の使い分け |
| [動画・画像を処理する](/develop/media-processing) | ffmpeg・画像の読み取り・ファイルの差し替えなど、メディアを処理する API |
| [画面に機能を足す](/develop/ui) | ナビ項目・ページタブ・通知 |
| [Web サイトに対応する](/develop/web-sites) | サイトのアダプターでバッジ・`site:`・追加の情報を付ける |
| [多言語対応](/develop/i18n) | 翻訳ファイルと `app.i18n` |
| [Skin の作り方](/develop/skins) | 見た目を変える Skin |
| [Skin の API と CSS](/develop/skin-api) | Skin から使える `api` と、色・部品の見た目を CSS で変える方法 |
| [Skin はなぜこういう作りなのか](/develop/skin-design) | Skin が iframe の中で動き、`api` だけでコアに触れる理由 |
| [手元で動かす](/develop/local) | 入れ方・入れ直し方・`.wce` の作り方 |
| [配布する](/develop/distribute) | 一覧に載せてアプリの「探す」に出す方法（推奨）と、手で配る方法 |

## AI に読ませる {#for-ai}

Extension・Skin の作り方を AI（ChatGPT・Claude など）に聞くときは、ページの代わりに次のファイルを渡すと、余計なもの（メニューなど）が入らず読みやすくなります。

- <a href="/WhiteCanvas-site/llms-develop.txt">llms-develop.txt</a>：開発とリファレンス（Extension・Skin の作り方。約 30 万文字）
- <a href="/WhiteCanvas-site/llms-guide.txt">llms-guide.txt</a>：ガイド（使い方）だけ（約 8 万文字）。使うだけならこれ
- <a href="/WhiteCanvas-site/llms-full.txt">llms-full.txt</a>：すべてのページ（約 39 万文字）
- <a href="/WhiteCanvas-site/llms.txt">llms.txt</a>：上のファイルとページの一覧。AI に必要なページだけを選んで読ませるとき
- 各ページの URL の `.html` を `.md` に変えると、そのページだけを Markdown で読めます（例: <a href="/WhiteCanvas-site/develop/hooks.md">develop/hooks.md</a>）
