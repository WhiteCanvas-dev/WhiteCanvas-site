# ダウンロード

> 現在 MVP 開発中です。最新のリリースは GitHub Releases をご確認ください。

## 最新バージョン

[GitHub Releases](https://github.com/WhiteCanvas-dev/WhiteCanvas-site/releases/latest) からダウンロードできます。

| プラットフォーム | ファイル |
|----------------|--------|
| Windows 10 / 11（x64） | `WhiteCanvas-<版>-portable.zip` |

WhiteCanvas は無料で使えます。仕事・商用でも使えます。使う前に [利用規約](/terms) をお読みください。

## インストール

インストーラーはありません。ZIP を展開したフォルダが、そのまま WhiteCanvas です。

1. `WhiteCanvas-<版>-portable.zip` を好きな場所に展開します。`WhiteCanvas` フォルダが 1 つできます。
2. `WhiteCanvas` フォルダの中の `white-canvas.exe` を起動します。

WebView2 ランタイムが入っていない PC では、起動時に案内が出ます（Windows 11 と、更新している Windows 10 には入っています）。

## 更新する {#update}

WhiteCanvas は起動したときに（1 日 1 回）新しい版を確かめ、出ていれば通知します。

1. 通知の「更新を開く」か、**設定 → 一般** の「アップデート」を開きます。更新内容が出ます
2. 「ダウンロード」を押します。ダウンロードしたファイルが本物か（署名）と、壊れていないか（sha256）を確かめます
3. 「再起動して更新」を押すと、WhiteCanvas を閉じて新しい版で起動し直します

ライブラリ・設定・サムネイル・Extension（`profiles` フォルダ）はそのまま残ります。入れ替えに失敗したときは、元の版に戻します。確かめるのをやめたいときは、同じ欄の「起動時にアップデートを確認する」を切ります（「今すぐ確かめる」はいつでも使えます）。

- 更新のあとの最初の起動では、データベースの更新に時間がかかることがあります（大きなライブラリを HDD に置いているときは数分）。その間は、小さな窓に何をしているかと進み具合が出ます。閉じずにお待ちください。データベースを更新する前には、自動でコピーを残します。
- コア Extension と同梱 Extension は、アプリの更新と一緒に新しくなります（外した同梱 Extension は入り直しません）。
- ほかのプロファイルでも WhiteCanvas が起動しているときは、そちらを閉じてから「再起動して更新」を押します。

<!-- shot: app-update.webp — 設定 → 一般 の「アップデート」（新しい版があり、更新内容と「ダウンロード」が出ている状態） -->

### 手で更新する {#manual-update}

`C:\Program Files` の中など、WhiteCanvas のフォルダに書き込めない場所に置いているときは、自動では入れ替えられません。手で更新します。

1. WhiteCanvas を閉じます（ビューアーなどのウィンドウも）
2. 新しい版の ZIP を展開し、中の `WhiteCanvas` フォルダの**中身**を、今の `WhiteCanvas` フォルダに上書きします

::: warning フォルダごと消して置き直さない
今の `WhiteCanvas` フォルダを消すと、中の `profiles` フォルダ（ライブラリ・設定・サムネイル）も消えます。必ず上書きしてください。ZIP の `profiles` フォルダは空なので、上書きしてもデータは消えません。
:::

## フォルダごと持ち運ぶ（ポータブル）

展開したフォルダには `profiles` フォルダがあり、ライブラリ（`.wclibrary`）・サムネイル・設定・Extension をすべてその中に保存します。フォルダごと USB ドライブや別の PC に移せます。

## 配布物に入っているもの

| ファイル | 内容 |
|---|---|
| `white-canvas.exe` | WhiteCanvas 本体 |
| `ffmpeg.exe` / `ffprobe.exe` | 動画の情報を読み、サムネイルを作り、動画を変換するためのプログラム（FFmpeg。LGPL 2.1 以降）。WhiteCanvas とは別のプログラムで、`licenses/ffmpeg/` にライセンスとソースの入手先があります |
| `TERMS.ja.md` / `TERMS.md` | [利用規約](/terms)（日本語 / 英語） |
| `THIRD-PARTY-NOTICES.txt` | 本体が使っているライブラリの著作権表示とライセンス |
| `dist.json` | 版と、配布物に入っているファイルの一覧（更新のときに使います） |
| `profiles/` | データの置き場所 |

同梱の ffmpeg は、WhiteCanvas に必要な機能だけでビルドしたものです。H.264 への変換には、PC の GPU（NVIDIA の NVENC・AMD の AMF）か Windows の Media Foundation のエンコーダーを使います（x264 は入っていません）。ビルドに使ったソースとスクリプトは [WhiteCanvas-ffmpeg](https://github.com/WhiteCanvas-dev/WhiteCanvas-ffmpeg/releases) の Release にあります。
