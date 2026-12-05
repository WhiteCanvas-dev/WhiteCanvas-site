# 公式の Extension

WhiteCanvas に同梱していない、公式の Extension と Skin の一覧です。どれも Extension 欄の「**探す**」から入れられます（[一覧から入れる](/guide/extensions#browse)）。アプリに最初から入っているものは [同梱 Extension](/bundled-extensions) を見てください。

[[toc]]

## 一覧

| 表示名 | ID | Runtime | できること | GitHub |
|------|------|------|------|------|
| [Remote Viewer](#remote-viewer) | `remote-viewer` | Hybrid | スマホ・タブレット・別の PC のブラウザからライブラリを見る | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-remote-viewer) |
| [Video Converter](#video-convert) | `video-convert` | JS | 再生できない動画を見つけて MP4 に変換する | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-video-convert) |
| [mpv プレーヤー](#player-mpv) | `player-mpv` | Native | 再生できない形式の動画を、変換せずにそのまま再生する | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-player-mpv) |
| [Duplicate Finder](#dup-finder) | `dup-finder` | JS | 中身が同じファイルを探して片付ける | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-dup-finder) |
| [Quick Flag](#quick-flag) | `quick-flag` | JS | 星とは別に、ワンボタンで印を付ける | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-quick-flag) |
| [Sidecar Thumbnail](#sidecar-thumb) | `sidecar-thumb` | JS | 動画と同じ名前の画像を、その動画のサムネイルにする | 公開の準備中 |
| [ニコニコ Adapter](#niconico-adapter) | `niconico.adapter` | JS | ニコニコ動画の Web ブックマークに情報を足す | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-niconico.adapter) |
| [Vimeo Adapter](#vimeo-adapter) | `vimeo.adapter` | JS | Vimeo の Web ブックマークに情報を足す | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-vimeo.adapter) |
| [WhiteCanvas DevTools](#devtools) | `devtools` | JS | Extension・Skin を作る人向けの開発ツール | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-devtools) |

Skin は [Skin](#skins) を見てください。Runtime の違いは [同梱 Extension → Runtime について](/bundled-extensions#runtime-について) にあります。Native・Hybrid の Extension は、実行ファイルを含みます（[安全について](/guide/extensions#safety)）。

## Remote Viewer {#remote-viewer}

`remote-viewer` · Hybrid · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-remote-viewer)

ライブラリを、同じ PC や LAN の中のスマホ・タブレット・別の PC のブラウザから見られるようにします。アプリを入れていない機器でも、ブラウザだけで見られます。フォルダをたどって、動画の再生・書庫（漫画）を読む・画像を見る・評価とタグの変更ができます。ファイルの削除・移動・名前の変更はしません。

使い方・設定・安全のための注意は、[Remote Viewer](/guide/remote-viewer) のページにまとめています。

## Video Converter {#video-convert}

`video-convert` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-video-convert)

アプリの中で再生できない動画（AVI・FLV・WMV・中身が TS の mp4 など）を見つけて、どこでも再生できる MP4（H.264 + AAC）に変換します。変換したものは、まずこの Extension のキャッシュに作ります。元のファイルは、専用の画面で確かめて「置き換える」を押すまで変わりません。

**できること**

- 再生できない動画をライブラリから探して、一覧にする
- 中身が細かく分かれた MP4（形式は「MP4（細切れ）」）も見つける。アプリの中では再生できても開くのが遅く、スマホなどでは固まることがある動画です。映像と音声はそのままで、入れ物だけ作り直します
- 変換前と変換後の中身（入れ物・映像・音声・字幕）を並べて見る
- 変換したものを、画面の中で再生して確かめる
- 変換したものを自動で大まかに確かめ、おかしなもの（コマの順の崩れ・音声の長さの違い・元と絵が大きく違う）には「要確認」と出す
- 確かめたものだけを、元のファイルと置き換える。または、元を残して別名で保存する

**使い方**

1. アイコンパネルの「MP4 に変換」を押して、画面を開きます。
2. 「再生できない動画を探す」を押します。再生できない動画と細切れの MP4 が並びます。「形式」「状態」で絞り込めます。
3. 変換したいものにチェックを入れて、変換を始めます。行のどこを押してもチェックを付け外しでき、`Shift` を押しながら別の行を押すと、その間にまとめてチェックが入ります。行の「詳細」で、タグ・パス・変換のしかたを見られます（名前を押すとコピー、場所を押すとエクスプローラーが開きます）。
4. 変換が終わったら、行の「確認」で再生してみます。要らなければ「破棄」で捨てられます。
5. 問題が無ければ「**置き換える**」を押します。元のファイルをゴミ箱へ移し、変換した MP4 を同じフォルダに置きます。タグ・評価・メモ・サムネイルは、そのまま引き継がれます。置き換えが済んだ行は、一覧から消えます。

- **別名で保存**：元のファイルも残したいときは、「置き換える」の代わりに「別名で保存」を押します。変換した MP4 を元と同じフォルダに保存し、新しいメディアとして登録します（元のタグ・評価・メモを写します）。
- **除外**：変換しない動画は「除外」で除外のタブに移せます。除外した動画は、探しても・取り込んでも候補に出ません。除外のタブの「戻す」で候補に戻せます。
- **右クリック**：一覧の動画の右クリックの「MP4 に変換」で、選んだ動画をすぐ変換の待ちに入れられます。
- **同じ名前のファイル**：置き換え先に同じ名前の別のファイルがあるときは、上書きせず、置き換えません。

| 状態 | 意味 |
|------|------|
| 未変換 | まだ変換していない |
| 待っています / 変換中 | 変換の待ちの列にいる・変換している |
| 変換済み | キャッシュに MP4 がある。元のファイルはまだ置き換えていない（確認中… / ✓ 問題なし / ⚠ 要確認 が付きます） |
| 失敗 | 変換できなかった（行に理由を出す） |

**設定**（画面の左の「変換の設定」か、設定 → Extension → Video Converter）

| 項目 | 内容 |
|------|------|
| 取り込んだら自動で変換する | 取り込んだ動画を、自動で変換の待ちに入れる（既定はオフ） |
| プリセット | 画質の設定。既定は「最高画質」。「カスタム」では、品質の値かビットレート・速度・音声のビットレート・最大の解像度を自分で決める |
| エンコーダー | 自動なら、PC で使えるものを NVENC → AMF → Media Foundation（GPU）→ Media Foundation（CPU）の順に選ぶ |

**変換のしかた**

- 映像は、H.264 ならそのまま、ほかは H.264 にエンコードします（AVI に入った一部の H.264 は、コマの順が崩れないようエンコードし直します）。
- 音声は、AAC・MP3 ならそのまま、ほかは AAC にします。
- 文字の字幕は残します。画像の字幕は無くなります（変換前の一覧に出ます）。

**知っておくとよいこと**

- キャッシュに作った MP4 は、確かめるためだけに使います。ビューアーや Skin での再生には使いません。置き換えるか別名で保存して、はじめてライブラリに入ります。
- 長さが元と少し合わないものは、失敗にせず「要確認（長さ）」と出します。元の動画の途中が壊れていることが多いので、再生して確かめてください。
- 変換せずにそのまま見たいときは、[mpv プレーヤー](#player-mpv)を使います（[再生できない動画](/guide/viewer#unplayable-videos)）。

<Shots :items="[{ src: '/screenshots/features/video-convert.webp', label: 'MP4 に変換' }]" />
<!-- shot: video-convert-check.webp — Video Converter の「確認」の画面（変換したものを再生しているところ） -->

## mpv プレーヤー {#player-mpv}

`player-mpv` · Native · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-player-mpv)

WhiteCanvas だけでは再生できない動画（wmv・flv・avi、中身が MPEG-TS の mp4 など）を、[mpv](https://mpv.io/) でそのまま再生します。変換はしません。

- ビューアーで動画を開き、アプリの中のプレーヤーが再生できなければ、自動で mpv に切り替わります。ほかに操作はいりません。
- ビューアーの操作部はそのまま使えます（シークバー・再生と一時停止・音量・ループ・キー操作・[選ぶモード](/guide/viewer#frame-picker)）。
- 再生できない形式だけでなく、すべての動画を mpv で再生するようにもできます。

| 設定 | 内容 | 既定 |
|------|------|------|
| mpv で再生する動画 | 「アプリが再生できない形式だけ」か「すべての動画」 | アプリが再生できない形式だけ |
| GPU で復号する | オフにすると CPU だけで復号します。映像が乱れるときに試してください | オン |

**知っておくとよいこと**

- Windows だけで動きます。mpv の部品（約 50MB）は Extension に入っているので、ほかに入れるものはありません。
- 字幕のファイルは UTF-8 のものだけ読めます。
- Web の動画と、書庫の中のファイルは対象外です。
- 働くのはビューアーです。Skin の中のプレーヤー・一覧のマウスオーバーのプレビュー・右パネルのプレビューには効きません。
- mpv 自身の操作部・キー操作・設定ファイル・スクリプトは止めています。操作はすべてビューアーが受けます。

## Duplicate Finder {#dup-finder}

`dup-finder` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-dup-finder)

ライブラリの中から内容が同じファイルを探し、専用のタブに 1 組ずつ横 1 行で並べます。残すものを選んで、ほかはゴミ箱へ移せます。ファイル名ではなく中身を比べるので、名前が違っても、中身が同じなら同じ組になります。

1. アイコンパネルの「重複ファイル」を押して、タブを開きます。
2. 「対象のソース」で探すソースを選び（既定はすべて）、「検索開始」を押します。進み具合は通知センターにも出ます。「中止」で止められます。
3. 組ごとに「サイズ × ファイル数」で並びます。ファイルをクリックすると選ばれ、右パネルに出ます。ダブルクリックでビューアーが開きます。
4. 選んだファイルに、次の操作ができます。

| ボタン | 動き |
|------|------|
| これを残して他をゴミ箱へ | 同じ組のほかのファイルをゴミ箱へ移す |
| ゴミ箱へ | 選んだファイルをゴミ箱へ移す |
| ビューアーで開く | ファイルをビューアーで開く |
| この組をすべてゴミ箱へ（各組の上） | 組のファイルをすべてゴミ箱へ移す |

- 結果は残しておき、次にタブを開いたときは続きから始めます。一度探したあとは、ボタンが「再検索」になります。前回から増えたファイルと変わったファイルだけを読み直すので、早く終わります。
- 「完全に削除する（ゴミ箱を経由しない。元に戻せません）」にチェックを入れると、ゴミ箱へ移さずに削除します。
- 書庫の中のファイルは、1 つずつは比べません。重複は書庫のファイル単位で探します。

<Shots dir="/screenshots/features/" :items="[{ src: 'dup-finder.webp', label: '重複ファイルのタブ' }]" />

## Quick Flag {#quick-flag}

`quick-flag` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-quick-flag)

星の評価とは別に、ワンクリックでポジティブ / ネガティブの印を付けるボタンを足します。AI で生成した大量の画像を選り分けるときに便利です。

- 右パネルのプレビューとビューアーの隅に、👍 Pick と 👎 Reject のボタンが出ます。押すと印が付き、同じボタンをもう一度押すと外れます。
- 印を付けたものは、`eval:positive` と `eval:negative` で検索できます（検索の候補では、`eval:` は `ext:` の下にあります）。
- 印は星の評価とは別です。片方を変えても、もう片方は変わりません。

| 設定 | 内容 | 既定 |
|------|------|------|
| 表示位置 | ボタンを出すプレビューの隅 | 右下 |
| ビューアーにも表示する | ビューアーにもボタンを出す | オン |
| ポジティブ評価ボタンを表示する / ネガティブ評価ボタンを表示する | それぞれのボタンを出すか | オン |
| ラベル | ボタンの文字（空欄でアイコンのみ） | `Pick` / `Reject` |
| アイコン | ボタンのアイコン（絵文字 1〜2 文字） | 👍 / 👎 |

<Shots :items="[{ src: '/screenshots/features/quick-flag.webp', label: 'プレビューの Pick / Reject', ratio: 0.556 }]" />

## Sidecar Thumbnail {#sidecar-thumb}

`sidecar-thumb` · JS · 公開の準備中

::: info まだ入れられません
開発中の Extension です。公開すると、Extension 欄の「探す」に出ます。
:::

動画の隣にある同じ名前の画像（`movie.mp4` に対する `movie.jpg`）を、その動画のサムネイルに使います。動画ごとに表紙の画像を置いているライブラリ向けです。

- WhiteCanvas が動画のサムネイルを作るときに、同じフォルダの画像を探し、動画のコマの代わりにその画像を使います。画像の無い動画は、今までどおり動画から作ります。
- 画像は取り込んでいなくてもかまいません。ソースの[除外パターン](/guide/library#exclude-patterns)で一覧から外していても使われます（例: `*.jpg`）。
- `movie.mp4` の場合、次の順に探します。
  1. 同じ名前の画像: `movie.jpg`・`.jpeg`・`.png`・`.webp`・`.gif`・`.bmp`・`.avif`・`.tbn`
  2. 名前のあとに設定の文字が付いたもの: `movie-poster.jpg`・`movie-thumb.jpg`
  3. 設定で指定したフォルダの画像（既定ではオフ）: `poster.jpg`・`folder.jpg`
- **すでに取り込んである動画**は、選んで右クリック →「再生成」→「サムネイルを再作成」で付きます。**画像を後から置いた・差し替えたとき**も同じです（自動では追従しません）。
- こうして付けたサムネイルは、設定の「今の大きさと品質で全部作り直す」でも残ります。
- 自分で選んだサムネイル（シーン・画像）は、その動画を「再生成」するまで残ります。
- 読めない画像は飛ばして次の候補を使います。使える画像が無ければ、動画から作ります。

| 設定 | 内容 | 既定 |
|------|------|------|
| 名前のあとに付く形 | 動画の名前のあとに付く文字（カンマ区切り）。同じ名前の画像が無いときに、書いた順に探します。空にすると同じ名前の画像だけを使います | `-poster, -thumb` |
| フォルダの画像の名前 | 動画ごとの画像が無いときに、そのフォルダのすべての動画に使う画像の名前（拡張子なし。例 `poster, folder`）。1 フォルダに 1 作品の置き方に向いています | （空） |

## ニコニコ Adapter {#niconico-adapter}

`niconico.adapter` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-niconico.adapter)

Web ブックマークとして登録したニコニコ動画のリンク（`nicovideo.jp`・`nico.ms`）を見分けて、ニコニコ動画のアイコンを付け、動画として記録します。再生数を取って右パネルに出し、`site:ニコニコ動画` で探せるようにします。

- 再生数の表示は、すべての桁（23,132,768 回）か短い形（2313万 回）を設定で選べます（既定はすべての桁）。
- 情報を新しくするときは、右パネルの「情報を取り直す」か、右クリックの「メタデータを再取得」を使います。
- コアの「Web ブックマーク登録」が必要です。Extension 欄では、その下に並びます。

## Vimeo Adapter {#vimeo-adapter}

`vimeo.adapter` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-vimeo.adapter)

Web ブックマークとして登録した Vimeo のリンクを見分けて、Vimeo のアイコンを付け、動画として記録します。`site:Vimeo` で探せるようになります。情報を新しくするときは、右パネルの「情報を取り直す」か、右クリックの「メタデータを再取得」を使います（サイト名・タイトル・サムネイル）。コアの「Web ブックマーク登録」が必要です。

## WhiteCanvas DevTools {#devtools}

`devtools` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-devtools)

Extension・Skin を作る人向けの開発ツールです。使い方は [開発用 Extension](/develop/dev-extensions) を見てください。

## Skin {#skins}

見た目とレイアウトを変える Skin です。適用のしかたと、それぞれでできることは [Skin を使う](/guide/extensions#skins) にあります。

| 表示名 | ID | 向いているもの | GitHub |
|------|------|------|------|
| CoverFlow | `skin-coverflow` | 画像・動画を 1 枚ずつ眺める | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-skin-coverflow) |
| Cinema | `skin-cinema` | 動画 | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-skin-cinema) |
| Archive Shelf | `skin-archive` | 漫画などの書庫と画像 | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-skin-archive) |
