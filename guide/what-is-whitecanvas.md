# WhiteCanvas とは

WhiteCanvas は、パソコンや NAS に置いてある画像・動画・書庫ファイルを、元の場所に置いたまま整理・検索・閲覧するためのデスクトップアプリです。タグ付けや評価、全文検索、内蔵ビューアーを備え、足りない機能は Extension（拡張機能）で追加できます。

## 何のためのアプリか

写真やイラスト、動画、漫画の書庫など、集めるものの種類ごとに優れた管理アプリはありますが、別々のアプリを使い分けることになり、まとめて扱えるものは見当たりませんでした。WhiteCanvas は、手元の画像・動画・書庫を 1 つのライブラリにまとめ、同じ方法で探して、整理して、開けるようにするためのアプリです。

- **画像・動画・書庫をひとつに**：画像・動画・書庫（ZIP・RAR・7Z）・Web ブックマーク（YouTube など）を同じグリッドで扱えます。
- **動画の機能も揃える**：動画のコンタクトシートやシークバーのプレビューなど、動画のコレクションを見渡すための機能も揃えています。
- **AI 生成画像に強い**：Stable Diffusion WebUI（A1111）や ComfyUI が PNG に書き込むプロンプト・モデル・生成パラメータを読み取り、`prompt:` や `model:` で検索できます。AI によるタグ提案（Danbooru 形式）にも対応しています。
- **数十万件・NAS 対応**：数十万件のライブラリでも重くならないように、SQLite のインデックスと全文検索、仮想スクロール、バックグラウンドでのサムネイル生成を組み合わせています。NAS 上のフォルダもソースとして登録できます。
- **欲しい機能は Extension で足せる**：アプリ本体は小さく保ち、足りない機能は Extension で追加します。[公式の一覧](/official-extensions)から入れられるほか、[自分で作る](/develop/)こともできます。たとえば次のような Extension があります。
  - [Remote Viewer](/guide/remote-viewer)：同じネットワークの中のスマホ・タブレット・別の PC のブラウザから、ライブラリを見る
  - [Video Converter](/official-extensions#video-convert)：アプリで再生できない形式の動画を、再生できる形式に変換する
  - [Duplicate Finder](/official-extensions#dup-finder)：同じ中身のファイルを探して、まとめて片付ける

::: info 対応 OS
現在の配布対象は Windows（x64）です。
:::

## 設計思想 {#design-principles}

WhiteCanvas の機能はすべて、次の考え方に沿って作られています。

| 考え方 | どういうことか |
|------|------|
| **ファイルを勝手に触らない** | 取り込みはパスを参照するだけで、ファイルのコピーや書き換えはしません。削除・移動・リネームは、利用者が操作したときだけ行います。削除もまずアプリ内のゴミ箱に入ります。 |
| **コアは小さく、機能は Extension で** | アプリ本体（コア）は取り込み・検索・タグ・一覧表示といった土台と、Extension 向けの API だけを持ちます。メタデータの読み取り、書庫の展開、Web ブックマーク、AI 連携などは Extension が担当します。 |
| **数十万件で破綻しない** | 30 万件規模を快適に扱えることを目標にしています。検索は全文検索インデックス、一覧は仮想スクロール、サムネイルは非同期生成です。十数万件をまとめて選んで操作するときも、進み具合を出して途中で止められます。 |
| **ポータブル** | `white-canvas.exe` と同じフォルダに `profiles` フォルダがあると、データをすべてその中に保存します（ポータブルモード）。フォルダごと USB ドライブや別の PC に持ち運べます。フォルダの場所やドライブ文字が変わっても、そのまま動きます。 |
| **ローカル完結** | ライブラリのデータ（DB・サムネイル・設定）はすべて手元に保存されます。クラウドのアカウントは不要です。ネットワークを使うのは、アプリの新しい版の確認（1 日 1 回。設定で止められます）、Extension の一覧の取得・更新の確認・ダウンロード、Web ブックマークの情報取得、AI チャットのプロバイダー、AI タグ付けのモデルのダウンロードなど、利用者が使う機能に限られます。Remote Viewer を入れて公開したときだけ、ほかの機器からの接続を受け付けます。 |

## 全体の構成

WhiteCanvas は、アプリ本体の **コア** と、その上で動く **Extension**・**Skin** でできています。

```text
Skin（見た目）
  タブごとにレイアウト・配色を差し替える
  例: Cinema / Archive Shelf / CoverFlow
        │
Extension（機能）
  ├─ コア Extension … 常に入っている基盤
  │    サムネイル生成・画像/動画メタデータ・ZIP 展開・
  │    フォルダツリー・Web ブックマーク・コンタクトシート など
  └─ 通常 Extension … 必要に応じて追加・削除
       AI メタデータ・AI チャット・AI タグ付け・RAR / 7Z の書庫・
       Remote Viewer・動画の変換・重複ファイルの検出 など
        │  API / Hook
コア（アプリ本体）
  取り込み・ファイル監視・DB と全文検索・タグ・ビューアー・
  ゴミ箱・バックアップ・MCP サーバー・Extension 向けの API と Hook
        │  パスを参照するだけ（ファイルはそのまま）
ローカルのフォルダ / 外付けドライブ / NAS
```

- **コア** は、ファイルの取り込みと監視、データベースと検索、タグ、ビューアーなど、すべての土台を受け持ちます。Extension からは API と Hook（イベント）を通して使います。
- **コア Extension** は、アプリに最初から入っていてアンインストールできない Extension です。サムネイル生成やメタデータ取得など、ほかの機能の前提になる処理を担当します。
- **通常 Extension** は、必要に応じてインストール・無効化・アンインストールできる Extension です。一部は初回起動時に自動でインストールされます。
- **Skin** は見た目を差し替える Extension で、タブごとに切り替えられます。

各 Extension の内容は [同梱 Extension](/bundled-extensions) と [公式の Extension](/official-extensions)、言葉の意味は [用語集](/guide/glossary) を参照してください。

::: warning Extension を入れるときの注意
Extension には 3 つの動き方があり、守られ方が違います。

| 種類 | 守られ方 |
|------|------|
| Skin | 隔離された環境で動き、見た目を変える以外のことはできません。誰が作ったものでも入れて大丈夫です |
| JS の Extension | アプリ内のサンドボックスで動き、manifest で宣言した権限の範囲だけ使えます |
| **Native を含む Extension** | **実行ファイルをあなたの PC で、あなたの権限で動かします。** アプリはこれを制限できません。普通のソフトをインストールするのと同じと考えて、公式の同梱 Extension や信頼できる配布元のものだけを入れてください |

Extension が Native を含むかは、[同梱 Extension](/bundled-extensions) の一覧や、配布元の説明（manifest の `nativeEntry`）で分かります。
:::

## 次に読む

- [ライブラリとソース](/guide/library) — 「使い方」の最初のページ
- [用語集](/guide/glossary) — ライブラリ・ソース・Extension などの用語
- [各画面の説明](/guide/screens) — 画面のどこに何があるか
- [同梱 Extension](/bundled-extensions) — 入っている Extension と、その役割
- [公式の Extension](/official-extensions) — 一覧から入れられる Extension
- [Extension 開発](/develop/) — 自分で Extension を作りたい方へ
- [ダウンロード](/download)

## AI に読ませる {#for-ai}

使い方を AI（ChatGPT・Claude など）に聞くときは、ページの代わりに次のファイルを渡すと、余計なもの（メニューなど）が入らず読みやすくなります。

- <a href="/WhiteCanvas-site/llms-guide.txt">llms-guide.txt</a>：ガイド（使い方）だけ（約 8 万文字）。使うだけならこれ
- <a href="/WhiteCanvas-site/llms-develop.txt">llms-develop.txt</a>：開発とリファレンス（Extension・Skin の作り方。約 30 万文字）
- <a href="/WhiteCanvas-site/llms-full.txt">llms-full.txt</a>：すべてのページ（約 39 万文字）
- <a href="/WhiteCanvas-site/llms.txt">llms.txt</a>：上のファイルとページの一覧。AI に必要なページだけを選んで読ませるとき
- 各ページの URL の `.html` を `.md` に変えると、そのページだけを Markdown で読めます（例: <a href="/WhiteCanvas-site/guide/thumbnails.md">guide/thumbnails.md</a>）
