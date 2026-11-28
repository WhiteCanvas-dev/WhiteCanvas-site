# 用語集

WhiteCanvas とそのドキュメントで使う用語をまとめています。前半は利用者向け、後半は Extension に関する用語です。

## ライブラリとファイル

### ライブラリ（`.wclibrary`）

取り込んだメディア・タグ・評価などを記録したデータベースです。プロファイルごとに 1 つあり、`db.wclibrary` という SQLite ファイルとして保存されます。元のファイルそのものは含まず、パスと付随する情報だけを持ちます。→ [できること](/guide/features#library-and-sources)

### プロファイル

ライブラリ・設定・インストール済み Extension・サムネイルキャッシュをひとまとめにしたフォルダです。用途ごとに分けて作れ、それぞれ独立して動きます。`white-canvas.exe` の隣に `profiles` フォルダがあると、プロファイルはその中に作られます（ポータブルモード）。アイコンパネルの人のアイコン（**プロファイルボタン**）で切り替えます。→ [WhiteCanvas とは](/guide/what-is-whitecanvas#design-principles)

### ソース

ライブラリに取り込むために登録したフォルダ（監視フォルダ）です。ソースの中のファイルはスキャンとファイル監視によって自動で登録・更新されます。除外パターンや書庫の自動展開はソースごとに設定します。ドライブ文字が変わっても、同じドライブなら自動で付け替えます。→ [ライブラリとソース](/guide/features#library-and-sources)

### メディア

ライブラリに登録された 1 件 1 件の項目です。画像・動画・書庫のほか、書庫の中のファイル（バーチャル子）や Web ブックマークもメディアとして扱います。

### バーチャル展開 / バーチャル子

**バーチャル展開**は、書庫（ZIP / CBZ / RAR / CBR / 7Z / CB7）の中の画像・動画を、ディスクに展開せずに 1 件ずつのメディアとして登録することです。展開で登録されたメディアを**バーチャル子**と呼び、`type:virtual` で絞り込めます。元の書庫は「親」として残ります。→ [書庫のバーチャル展開](/guide/features#virtual-expansion-of-archives)

### 不在（absent）

ライブラリに登録されているのに、ファイルが見つからない状態です。削除・ソース外への移動などで起こり、ファイルが戻ると自動で元の状態に戻ります。似た状態として、ドライブ自体が見つからない**ルート不在**（unmounted）と、ソースだけを削除してメディアの記録を残した**ソースなし**（source_removed）があります。

### ゴミ箱

WhiteCanvas 独自のゴミ箱です。削除したファイルはまずここへ移され、復元するか、期限（既定 30 日）が来ると完全に削除されます。OS のごみ箱は使いません。ファイルは、そのファイルがあるドライブの直下の `.wc_trash` フォルダに移ります。→ [ゴミ箱](/guide/features#trash)

### キャッシュ（`media-cache`）

サムネイル・スプライト・コンタクトシートなど、元のファイルから作り直せるものの置き場です。既定ではプロファイルの中の `media-cache` フォルダで、別のドライブにも置けます。設定 → サムネイル・プレビュー の「キャッシュの内訳」で、種類ごとの大きさを確かめて消せます。→ [サムネイルのキャッシュ](/guide/features#thumbnail-cache)

### Web ブックマーク

YouTube などの URL を、ローカルのファイルと同じようにライブラリへ登録したメディアです。登録時にページのタイトルとサムネイルを取得し、サイトごとのアダプター Extension が情報を補います。

## 整理と検索

### タグ / 親タグ

**タグ**はメディアに付けるラベルで、フォルダのような階層を持てます（`親/子` の形で書きます）。上の階層のタグを**親タグ**と呼び、子タグを付けると親タグも自動で付きます。→ [タグ](/guide/features#tags)

### 評価

メディアに付ける 1〜5 の星です。`rating:` で検索できます。

### 一括操作

たくさんのファイルを選んで、タグ付け・評価・ゴミ箱への移動などをまとめて行うことです。時間がかかるときは進み具合が出て、「止める」で途中で止められます。→ [複数選択と一括操作](/guide/features#bulk-operations)

### 検索構文

検索バーで使える `tag:` `type:` `filename:` `prompt:` などのフィールド指定です。Extension が独自のキー（`airating:` など）を追加することもあります。→ [検索構文](/guide/features#search-syntax)

### メタデータ

ファイルに付随する情報です。画像の解像度や EXIF、動画のコーデックや再生時間、AI 生成画像のプロンプト、Web ブックマークのタイトルなどがあり、主に Extension が取り込みます。

### タブ / URL タブ

**タブ**は検索条件ごとに開ける画面で、タブごとに Skin を変えられます。**URL タブ**は、パソコンの中で動いている Web ツールをタブの中に表示するものです。

### デフォルト表示

Skin を適用していないタブの表示です。カラーテーマ（ダーク・ライト・カスタム）を選べ、タブバーやビューアーなどもその配色になります。→ [カラーテーマ](/guide/features#color-themes)

### アイコンパネル

画面の左端に並ぶアイコンのボタン（フォルダ・タグ・Web ブックマーク登録・ゴミ箱など）です。並べ替え・隠す・検索バーの横に移すことができます。→ [アイコンパネル](/guide/features#icon-panel)

### キューモニター

サムネイル・スプライト・コンタクトシートの生成状況（進捗）と、失敗したファイルの一覧（エラー）を確認する画面です。失敗したものはここから再試行するか、「無視する」で一覧から外します。→ [キューモニター](/guide/features#queue-monitor)

### スプライト / コンタクトシート

どちらも動画から作るプレビュー用の画像です。**コンタクトシート**は、動画から取り出したフレームの一覧で、右パネルに出ます。**スプライト**は、ビューアーのシークバーにマウスを乗せたときのプレビューに使う、小さなフレームの束です。どちらも既定では自動で作らず、右クリックで作ります。→ [動画のプレビュー](/guide/features#video-previews)

### 選ぶモード

ビューアーで動画を再生しながら、サムネイルにする位置と、コンタクトシートのコマの位置を選ぶ画面です。→ [選ぶモード](/guide/features#frame-picker)

### 生成の負荷

サムネイルなどを作るときに、PC をどれだけ使うかの設定です（低負荷 / バランス / 高負荷 / カスタム）。→ [生成の負荷](/guide/features#generation-load)

## Extension に関する用語

### Extension

WhiteCanvas に機能を追加する拡張パッケージです。メタデータの読み取り、書庫の展開、Web ブックマーク、AI 連携など、アプリの多くの機能が Extension として作られています。→ [同梱 Extension](/bundled-extensions) / [Extension 開発](/develop/)

### `.wce`

Extension の配布ファイルの形式です（WhiteCanvas Extension）。中身は `manifest.json` とプログラムなどを ZIP 圧縮したもので、Extension 欄の「ファイルから追加」でインストールします（GitHub のリポジトリからは「GitHub から追加」）。→ [手元で動かす](/develop/local)・[配布する](/develop/distribute)

### 公式の一覧 / 「探す」

WhiteCanvas が公開している Extension・Skin の一覧です。Extension 欄の「探す」に並び、そこから入れる・更新することができます。作者が公開している一覧を足すこともできます。→ [一覧から入れる](/guide/extensions#browse)

### Pack

複数の Extension をまとめて入れるためのものです。Pack 自体は動かず、入れると中の Extension が入ります。RAR と 7Z の書庫を読む「書庫パック」を同梱しています。→ [Pack](/guide/extensions#packs)

### コア Extension

アプリに同梱されていて、アンインストールできない Extension です。サムネイル生成やメタデータ取得など、ほかの機能の前提となる処理を担当します。無効化はできますが、関係する機能が止まるため警告が出ます。→ [同梱 Extension](/bundled-extensions)

### Skin

見た目とレイアウトを差し替える Extension（`type: "skin"`）です。タブごとに適用でき、配色などの設定を持てます。→ [Skin の作り方](/develop/skins)

### manifest

Extension の情報を書いた `manifest.json` です。ID・名前・バージョン・Runtime・権限・設定項目・対応する拡張子などを宣言します。→ [manifest リファレンス](/reference/manifest)

### Hook

コアが特定のタイミング（ファイルの取り込み時、メディアの選択時、アプリ起動時など）に発火するイベントです。Extension は Hook に処理を登録して動きます。通知を受け取るだけのものに加えて、`false` を返して処理を止められるもの（Interceptor）や、値を加工して返すもの（Pipeline）があります。→ [Hook の使い方](/develop/hooks) / [Hook 一覧](/reference/hooks)

### Runtime（JS / Native / Hybrid）

Extension のプログラムが動く環境です。

| Runtime | 説明 |
|------|------|
| **JS** | アプリ内蔵の JavaScript エンジン（QuickJS）で動きます。画面とは切り離されたサンドボックスで、`app.*` API だけを使えます。UI の追加や軽い処理に向いています。 |
| **Native** | Rust などで作った実行ファイルを別プロセスとして起動し、標準入出力の JSON-RPC でやり取りします。書庫の読み取りや推論などの重い処理に向いています。 |
| **Hybrid** | JS と Native の両方を持ち、UI や設定は JS、重い処理は Native が受け持ちます。 |

→ [Runtime の選び方](/develop/runtimes) / [Native プロトコル](/reference/native-protocol)

### provides

Extension が、ほかの Extension から呼び出せる API を公開する仕組みです。manifest の `provides` に API 名を宣言し、呼び出す側は `app.ext.call()` を使います。AI チャットとプロバイダー、AI タグ付けとタガーはこの仕組みでつながっています。→ [Extension 間の呼び出し](/develop/extension-calls)

### dependsOn

ある Extension が前提とするほかの Extension を、manifest で宣言するフィールドです。Extension 欄では、前提となる Extension（本体）の下にぶら下がる形で表示されます。→ [本体と子（`dependsOn`）](/develop/extension-calls#depends-on)

### 権限

Extension が使う API の種類を manifest の `permissions` で宣言したものです（例：`media:read`、`tags:write`、`net:fetch`）。権限が必要な API を、宣言せずに呼ぶとエラーになります。公式の一覧以外から入れるときは、入れる前に権限の一覧を見せて確かめてもらい（[入れる前の確認](/guide/extensions#confirm)）、入れると宣言どおりの権限が与えられます。→ [権限一覧](/reference/permissions)

### MCP サーバー

AI クライアントがライブラリを検索・操作できるように、WhiteCanvas が提供するサーバー機能です（Model Context Protocol）。→ [MCP サーバー](/guide/features#mcp-server)

### Remote Viewer

ライブラリを、同じ PC や LAN の中のスマホ・タブレット・別の PC のブラウザから見られるようにする公式の Extension です（同梱はしていません）。→ [Remote Viewer](/guide/remote-viewer)

### プロバイダー Extension

AI Chat が AI サービスに接続するための Extension です。Claude Provider と OpenAI Compatible Provider があります。同じように、AI Tagger の推論を担当する Extension（WD Tagger v3）を「タガー」と呼びます。
