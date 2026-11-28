# Skin はなぜこういう作りなのか

[Skin の作り方](/develop/skins) には「できること・できないこと」を書いています。このページはその **理由** です。なぜ Skin は iframe の中で動くのか、なぜ `fetch` が使えないのか、なぜ `api` 経由でしか触れないのか。Skin を書いていて「なんでこれができないんだ」と思ったら、ここを読んでください。

::: tip 3 行で
- Skin は「見た目を変えるだけ」の層です。インストールしてもファイルやシステムには触れない、というのが WhiteCanvas の約束です（ライブラリの中身で書き換えられるのは、評価とタグの付け外しだけです）
- その約束を **技術的に** 守るため、Skin の HTML / JS / CSS はアプリ本体とは別の環境（sandbox iframe）で動き、コアとは決められた `api` だけでやり取りします
- 代わりに、誰が作った Skin でも審査なしで配って入れられます
:::

## Skin と Extension の役割分担

WhiteCanvas には 2 種類の拡張があります。

| | Skin | Extension（Plugin） |
|--|------|------|
| 役割 | タブの見た目・レイアウトを差し替える | 機能を足す（メニュー・パネル・メタデータ・タグ・外部連携） |
| 動く場所 | sandbox iframe（アプリの画面の中の、隔離された別ドキュメント） | JS Runtime（QuickJS）か Native Runtime（別プロセス） |
| 権限 | 固定の `api`（読み取りと表示のための操作と、評価・タグの付け外し）。宣言で増やせない | manifest の `permissions` で宣言し、ユーザーが確認する |

Skin に書き込みの力をほとんど持たせない理由は、**配布のしやすさ** です。Extension は権限を宣言し、ユーザーはインストール時にそれを見て判断します。Skin にはその手順がなく、「見た目が変わるだけ」と分かっているから気軽に入れられます。

Skin が書き換えられるのは、**評価とタグの付け外しだけ**です（`api.media.setRating` / `api.tags.add` / `api.tags.remove`）。基準は「アプリの画面で利用者がその場で直せて、取り消しも簡単なもの」です。メモ・ファイル（ゴミ箱・削除・移動・名前の変更）・メタデータ・タグそのもの（名前・色・削除）を書き換える口はありません。ファイルの操作は、`api.ui.showContextMenu` でコアの右クリックメニューに任せます。それ以外の書き込みが必要になったら、別に Extension を作り、Skin からは `api.hooks.notifyMediaFocused` で選んでいるメディアを知らせて連携します（公式の `quick-flag` は、この Hook を受けてバッジを出す Extension の実例です）。

## なぜ iframe で動かすのか

WhiteCanvas の画面は Tauri（デスクトップアプリの基盤）の上で動いていて、Tauri は画面に `window.__TAURI_INTERNALS__.invoke` という内部 API を注入します。アプリ本体はこれを通して Rust 側のコマンドを呼びます。

もし Skin の `layout.html` や `setup.js` をアプリ本体の画面に直接差し込んで動かすと、Skin からもこの内部 API に手が届きます。そうなると Skin は **アプリ本体と同じ権限で 175 個のコマンドを実行できます**。たとえば:

- URL から Extension をインストールする（Native Runtime の Extension は任意の実行ファイルなので、何でも落として動かせる）
- サムネイル取得用のプロキシ経由で、ライブラリの情報を外部に送る
- ソースやファイルを削除する

「見た目が変わるだけ」の約束とは正反対です。Skin は誰でも作って配れるものなので、悪意のある Skin が配布され、入れた人のライブラリを壊したり、情報を外に送ったり、別のプログラムを実行させたりする恐れがあります。

同じ JavaScript 環境にいる限り、これは防げません。`__TAURI__` や `fetch` の文字列を検出しても組み立てた文字列ですり抜けられますし、`window` を隠しても `globalThis` から辿れます。**境界は別の環境にしか作れません。** だから Skin は、アプリ本体とは別のドキュメントである sandbox iframe の中で動かしています。

## どう隔離しているか

```text
┌─ アプリ本体（コア）──────────────────────────────────────────┐
│  タブバー / アイコンパネル / サイドパネル / 右パネル / ステータスバー   │
│                                                              │
│   ┌─ sandbox iframe（Skin ランタイム）────────────────┐       │
│   │  layout.html + setup.js + styles  = Skin の画面     │       │
│   │  <media-provider> <media-grid> <tool-bar> <search-bar>│      │
│   └──────────────────────────────────────────────┘       │
│        ▲ api.*（postMessage）         │ 検索状態・設定・イベント │
│        │ 固定の allowlist              ▼                      │
│   ブリッジ（コア側の受け口）──────── Tauri IPC ──── Rust       │
└──────────────────────────────────────────────────────────┘
```

Skin のファイルは、`sandbox="allow-scripts"` を付けた iframe の中で読み込まれます。`sandbox` 属性の効果で、この iframe はアプリ本体と同じ場所から読み込まれていても **別のオリジン（opaque origin）** として扱われます。これが 3 つの壁になります。

| 壁 | 何が起きるか |
|----|------|
| Tauri の内部 API | `__TAURI_INTERNALS__` 自体は注入されますが、呼び出しは Origin が `null` のため Tauri に **拒否されます**。代替経路（postMessage）も、子フレームからのものは受け付けられません |
| 通信 | iframe 自身の CSP（`connect-src 'none'`）で、`fetch` / `XMLHttpRequest` / `WebSocket` / `EventSource` は **止まります**。サムネイル画像（`http://thumb.localhost`）の読み込みだけ通します |
| アプリ本体の画面 | 別オリジンなので、`window.parent.document` は `SecurityError` になります。コアの DOM やストアには触れません |

iframe には全画面の許可（`allow="fullscreen"`）も付いています。Skin 独自のプレーヤーが動画や画像を全画面で見せられるようにするためです。全画面にできるのは iframe の中の要素だけで、上の 3 つの壁（IPC・親の DOM・通信の遮断）は変わりません。

Skin がコアに届く経路は、iframe の中のランタイムが `postMessage` で送る **`api.*` の呼び出しだけ** です。コア側の受け口（ブリッジ）は、送り主が自分の iframe であることを確かめ、決められた一覧（allowlist）にあるメソッドだけを実行し、受け取った引数の型も確かめます。Skin から何を送られても、コアの権限が増えることはありません。逆方向には、タブの検索状態・設定・CSS 変数・いくつかのイベント（`library-changed`・サムネイルの生成・評価やタグの変更など、決まった一覧のもの）だけがコアから iframe に送られます。

これは机上の設計ではなく、実際に試して確かめています。sandbox iframe の中から `__TAURI_INTERNALS__.invoke` を呼ぶと `Origin header is not a valid URL` で拒否されること、`fetch` を壊して postMessage の代替経路を強制しても届かないこと、親の DOM が `SecurityError` になること、サムネイルは読めること、を手動とアプリの回帰テスト（Skin の中で実際に試して結果を記録する専用の Skin）で確認しています。

::: details 他の方法ではだめなのか
- **検出して警告するだけ**: 上に書いたとおり、すり抜けられます。「動かない書き方」を早めに知らせる開発者向けの警告としては残しています
- **Rust 側で `skin://` のような専用の配信元を用意する**: Tauri は登録済みのカスタムプロトコルを「ローカル」扱いにするため、そこから呼んだ IPC はアプリと同じ権限で通ってしまいます
- **別ウィンドウ（別 WebView）で動かす**: 隔離は強いが、タブの中に Skin を表示するという体験が作れません。iframe で十分な隔離が取れています
:::

## Skin 作者にとっての意味

**できないこと**は、本来やってほしくないことと同じです。`window.__TAURI__` 経由の IPC、外部通信、アプリ本体の DOM へのアクセスです。`localStorage` も使えません（別オリジンのため）。Skin の保存は `api.storage` を使います。

**コアの部品は、そのままでは Skin の中で使えません。** アイコンパネル・左パネル・右パネルなどは、動くのにコアの権限（IPC）が要るので iframe の中には置けません。代わりに:

- アイコンパネル・左パネル・右パネルは **コアが iframe の外側に描きます**。manifest の `layout` で初期表示を宣言し、`api.layout.set / toggle` で切り替えます。右パネルに出すメディアは `api.panel.setMedia` で指定します
- 右クリックメニューも、`api.ui.showContextMenu` を呼ぶとコアが iframe の外側に描きます
- `<media-provider>` `<media-grid>` `<tool-bar>` `<search-bar>` `<type-filter>` `<sort-button>` `<filter-panel>` `<icon-rail-toggle>` `<hover-preview>` `<preview-clip>` `<RatingStars>` `<TagBar>` は、ランタイムが iframe の中に用意しています。見た目はコアと同じで、同じ iframe にあるので Skin の CSS で上書きもできます
- 評価の星（`<RatingStars>`）とタグ欄（`<TagBar>`）は、コアの部品と同じ名前・同じ見た目で、読み書きを `api` 経由に置き換えたものです。**部品だけが使える特別な口はありません。** 部品も、Skin の作者が使えるのと同じ公開の `api`（`api.media.setRating` / `api.tags.add` など）を呼んでいます

**Skin の画面内のクリックは、コアにとっての「外クリック」として扱われます。** サイドパネルや設定サブパネルはそれで閉じます。ただし `api.layout.*` を呼んだクリックは外クリックにならないので、バーガーボタンは `@click="toggleIconRail()"` と書くだけで、1 回で開き・1 回で閉じます（コアの部品 `<icon-rail-toggle>` は、これを置くだけで済むようにしたものです）。

**使えること**もあります。`v-html` と `eval` / `new Function` は iframe の中で完結するので使えます。CSS は自分の iframe の中だけに効くので、他の画面への影響を気にせず普通に書けます。

そして得られるものは、**配布の自由** です。Skin は「見た目が変わるだけ」が技術的に保証されているので、作った Skin を誰にでも配れますし、誰が作った Skin でも審査なしで入れられます。

## 困ったとき

- **読み取りやイベントの購読が足りない** → `api` はコア側のコード変更でしか増やせません。何が必要かを添えて要望してください（[Skin で使える `api`](/develop/skins#skin-で使える-api)）
- **評価・タグ以外の書き込みや、重い処理が必要** → 別に Extension を作り、Skin からは `api.hooks.notifyMediaFocused` で知らせます。Extension が保存した値は、`api.media.getExtInfo` で読めます（[Skin で使える `api`](/develop/skins#skin-で使える-api)）
- **動かない書き方がある** → インストール時の警告（動かない書き方の検出）と、[Skin でできないこと](/develop/skins#skin-でできないこと) を確認してください
