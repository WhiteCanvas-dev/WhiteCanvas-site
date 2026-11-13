# 開発の準備

Extension・Skin を作り始める前に、WhiteCanvas が中で何を使っているか（＝何が書けるか）と、手元に用意するものをまとめます。用意ができたら [クイックスタート](/develop/quickstart) に進んでください。

## WhiteCanvas で使っている技術 {#tech}

作る種類によって、コードが動く場所と使える書き方が違います。

| 作るもの | 動く場所 | 書くもの・使える範囲 |
|---------|---------|-------------------|
| JS の Extension | アプリの中の **QuickJS**（軽量な JavaScript エンジン） | JavaScript（ES2020 相当）。使えるのは `app.*` API と `console` だけで、Node.js やブラウザの API（`fetch`・`setTimeout`・DOM など）はありません。`import` も無いので、コードは 1 ファイルにまとめます（[JS Runtime](/develop/runtimes#js-runtime)） |
| Skin | アプリの画面（**WebView2**。中身は Chromium）の中の、隔離された iframe | HTML・CSS・JavaScript。`layout.html` は **Vue 3** のテンプレート構文（`v-for`・`v-if`・`@click` など）で書けます。コアに触れるのは `api` だけです（[Skin の作り方](/develop/skins)） |
| Native の Extension | アプリとは**別のプロセス** | 実行ファイルを作れる言語なら何でも構いません。アプリとは標準入出力で JSON-RPC をやりとりします（[Native Runtime プロトコル](/reference/native-protocol)）。公式の Extension は **Rust** で書いています |
| Hybrid の Extension | JS の部分は QuickJS、Native の部分は別のプロセス | 上の 2 つの組み合わせ |

どれを選ぶかは [Runtime（JS / Native / Hybrid）](/develop/runtimes) を見てください。迷ったら、まず JS で書けないか考えます。

npm のパッケージは、`import` が無いのでそのままでは使えません。また、Node.js やブラウザの API に頼るパッケージは動きません。

::: details 参考: アプリ本体の技術
アプリ本体は Tauri v2（Rust）で作られていて、画面は Vue 3 + TypeScript、データは SQLite に保存しています。Extension を作るときに、これらを知っている必要はありません。
:::

## 用意するもの {#tools}

| 道具 | JS | Skin | Native・Hybrid | 何に使うか |
|------|----|------|---------------|-----------|
| WhiteCanvas 本体 | 必須 | 必須 | 必須 | 作ったものを入れて動かす（今の配布対象は Windows（x64）） |
| [WhiteCanvas DevTools](/develop/recommended-extensions#devtools) | 推奨 | 推奨 | 推奨 | ソースのフォルダから入れ直す（Dev Installer）・`console.log` や Hook の発火を見る |
| コードを書く道具 | どれか | どれか | どれか | VS Code などのエディタでも、AI コーディングのツールでも構いません |
| Git と GitHub のアカウント | 一覧に載せるなら | 一覧に載せるなら | 一覧に載せるなら | リポジトリを作り、Release を出す（[一覧に載せる](/develop/build-and-distribute#publish)） |
| Node.js（20.15 / 22.2 以降） | 任意 | 任意 | 任意 | 手元で `.wce` を作るとき（[手元で `.wce` を作る](/develop/build-and-distribute#local-build)）。一覧に載せる Release は GitHub 上で作るので、無くても公開できます |
| Rust（[rustup](https://rustup.rs/)）と Visual Studio Build Tools（C++） | — | — | Rust で書くなら | 実行ファイルをビルドする。Windows で Rust をビルドするには、Microsoft の C++ ビルドツールが要ります（rustup の案内に従って入れます） |

- **JS と Skin は、コードを書く道具と WhiteCanvas があれば始められます。** ビルドの手順はありません。
- **Native・Hybrid は、ビルドした実行ファイルを自分でリポジトリに置きます**（[Native・Hybrid は、実行ファイルを自分でビルドしてコミットする](/develop/build-and-distribute#native-build)）。

## 次に読むページ {#next}

| ページ | 内容 |
|-------|------|
| [開発者向けの推奨 Extension](/develop/recommended-extensions) | DevTools の入れ方と使い方 |
| [クイックスタート](/develop/quickstart) | 最小の JS Extension を作って動かす |
| [Runtime（JS / Native / Hybrid）](/develop/runtimes) | 3 種類の実行方式と選び方 |
| [Skin の作り方](/develop/skins) | 見た目を変える Skin |
| [ビルドと配布](/develop/build-and-distribute) | `.wce` の作り方と、一覧に載せる方法 |
