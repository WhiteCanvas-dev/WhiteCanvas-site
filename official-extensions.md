# 公式の Extension

WhiteCanvas に同梱していない、公式の Extension と Skin の一覧です。「公開の準備中」のものを除き、Extension 欄の「**探す**」から入れられます（[一覧から入れる](/guide/extensions#browse)）。アプリに最初から入っているものは [同梱 Extension](/bundled-extensions) を見てください。

[[toc]]

## 一覧

| 表示名 | ID | Runtime | できること | GitHub |
|------|------|------|------|------|
| [Remote Viewer](#remote-viewer) | `remote-viewer` | Hybrid | スマホ・タブレット・別の PC のブラウザからライブラリを見る | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-remote-viewer) |
| [Video Converter](#video-convert) | `video-convert` | JS | 再生できない動画を見つけて MP4 に変換する | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-video-convert) |
| [動画プレーヤー拡張（mpv）](#player-mpv) | `player-mpv` | Native | 再生できない形式の動画をそのまま再生し、GPU の超解像やアップスケーラーで高画質にして再生する | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-player-mpv) |
| [AI 高画質化](#video-enhance) | `video-enhance` | Hybrid | 動画を AI で高画質にしたコピーを作る | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-video-enhance) |
| [Duplicate Finder](#dup-finder) | `dup-finder` | JS | 中身が同じファイル・名前がほぼ同じファイルを探して片付ける | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-dup-finder) |
| [Quick Flag](#quick-flag) | `quick-flag` | JS | 星とは別に、ワンボタンで印を付ける | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-quick-flag) |
| [Sidecar Thumbnail](#sidecar-thumb) | `sidecar-thumb` | JS | 動画と同じ名前の画像を、その動画のサムネイルにする | 公開の準備中 |
| [フォルダでタグ付け](#folder-tagger) | `folder-tagger` | JS | フォルダを選んで、中のファイルにまとめてタグを付ける | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-folder-tagger) |
| [Web ブックマークパック](#web-bookmark-pack) | `web-bookmark-pack` | Pack | 動画サイトの Adapter 6 つをまとめて入れる | [ソース](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/extras/web-bookmark-pack) |
| [ニコニコ Adapter](#niconico-adapter) | `niconico.adapter` | JS | ニコニコ動画の Web ブックマークに情報を足す | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-niconico.adapter) |
| [Vimeo Adapter](#vimeo-adapter) | `vimeo.adapter` | JS | Vimeo の Web ブックマークに情報を足す | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-vimeo.adapter) |
| [Netflix Adapter](#netflix-adapter) | `netflix.adapter` | JS | Netflix の Web ブックマークに作品の情報を足す | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-netflix.adapter) |
| [Prime Video Adapter](#primevideo-adapter) | `primevideo.adapter` | JS | Prime Video の Web ブックマークに作品の情報を足す | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-primevideo.adapter) |
| [TikTok Adapter](#tiktok-adapter) | `tiktok.adapter` | JS | TikTok の Web ブックマークに投稿の情報を足す | 公開の準備中 |
| [Twitch Adapter](#twitch-adapter) | `twitch.adapter` | JS | Twitch の Web ブックマークにチャンネル・アーカイブ・クリップの情報を足す | 公開の準備中 |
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
- 変換せずにそのまま見たいときは、[動画プレーヤー拡張（mpv）](#player-mpv)を使います（[再生できない動画](/guide/viewer#unplayable-videos)）。

<Shots :items="[{ src: '/screenshots/features/video-convert.webp', label: 'MP4 に変換' }]" />
<!-- shot: video-convert-check.webp — Video Converter の「確認」の画面（変換したものを再生しているところ） -->

## 動画プレーヤー拡張（mpv） {#player-mpv}

`player-mpv` · Native · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-player-mpv)

ビューアーの動画の再生を [mpv](https://mpv.io/) で広げます。WhiteCanvas だけでは再生できない動画（wmv・flv・avi、中身が MPEG-TS の mp4 など）をそのまま再生し、画質の荒い古い動画を GPU の超解像やアップスケーラーで高画質にして再生します。どちらもファイルの変換はしません。

- ビューアーで動画を開き、アプリの中のプレーヤーが再生できなければ、自動で mpv に切り替わります。ほかに操作はいりません。
- ビューアーの操作部はそのまま使えます（シークバー・再生と一時停止・音量・ループ・キー操作・[選ぶモード](/guide/viewer#frame-picker)）。
- 再生できない形式だけでなく、すべての動画を mpv で再生するようにもできます。
- **超解像**：画面より小さい動画を、GPU の映像処理（NVIDIA RTX Video Super Resolution / Intel Video Super Resolution）で画面の高さまで（最大 4 倍）拡大しながら高画質にします。NVIDIA は、NVIDIA App の「ビデオ」で「スーパーレゾリューション」をオンにしておきます。
- **アップスケーラー**：mpv のシェーダーで、アニメ・絵の動画をよりはっきり高画質にします。Anime4K（HQ / Fast）と ArtCNN が入っています。実写向けなど、好きな mpv のシェーダー（`.glsl`）を「使用アップスケーラー」の横の「参照…」で足せます。
- 超解像とアップスケーラーは、再生中にビューアーの動画バーのボタンでも切り替えられます（設定にも保存されます）。普段はどちらか一方で十分です（アニメ・絵はアップスケーラー、実写は超解像）。

| 設定 | 内容 | 既定 |
|------|------|------|
| mpv で再生する動画 | 「アプリが再生できない形式だけ」か「すべての動画」 | アプリが再生できない形式だけ |
| GPU で復号する | オフにすると CPU だけで復号します。映像が乱れるときに試してください | オン |
| 超解像（高画質化） | GPU の映像処理で拡大しながら高画質にする | オフ |
| 超解像の方式 | NVIDIA か Intel | NVIDIA |
| アップスケーラー | GPU のシェーダーで拡大しながら高画質にする | オフ |
| 使用アップスケーラー | Anime4K（HQ）・Anime4K（Fast）・ArtCNN と、「参照…」で足したもの | Anime4K（HQ） |

**知っておくとよいこと**

- 超解像とアップスケーラーは、mpv で再生する動画にだけ効きます。既定の「アプリが再生できない形式だけ」では、ふつうの mp4 にはかかりません。mp4 にもかけるときは「すべての動画」にします。
- シェーダーは初めて使うときに GPU 向けに変換するので、映像が出るまで少し待ちます（2 回目からはすぐ出ます）。1 つの処理がとても大きいシェーダー（ArtCNN の C4F32 など）は取り込めません。
- Windows だけで動きます。mpv の部品（約 50MB）は Extension に入っているので、ほかに入れるものはありません。
- 字幕のファイルは UTF-8 のものだけ読めます。
- Web の動画と、書庫の中のファイルは対象外です。
- 働くのはビューアーです。Skin の中のプレーヤー・一覧のマウスオーバーのプレビュー・右パネルのプレビューには効きません。
- mpv 自身の操作部・キー操作・設定ファイル・スクリプトは止めています。操作はすべてビューアーが受けます。

## AI 高画質化 {#video-enhance}

`video-enhance` · Hybrid · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-video-enhance)

動画を AI で高画質にしたコピーを作ります。アニメ・実写向けの拡大（Real-ESRGAN）とノイズ除去、フレーム補間（RIFE）に対応します。置き換えを選ぶまで、元のファイルは変えません。再生しながらかける[動画プレーヤー拡張（mpv）](#player-mpv)と違い、時間をかけて高画質にしたファイルを作ります。

- 動画を右クリックして「AI 高画質化に送る」で待ちの列に入れ、アイコンパネルの「AI 高画質化」の画面で「開始」を押すと、裏で 1 本ずつ作ります。一時停止しても、続きから作り直せます。
- 作り方（拡大モデル・出力の高さの上限・フレーム補間）は、画面の左の「今の設定」で決めます。「アニメ」「実写」のプリセットがあり、自分のプリセットも保存できます。
- 「10 秒お試し」で、動画全体を処理する前に効き目と時間を確かめられます。
- 出来上がったら「見比べる」で元と並べて再生し、「置き換える」（元はゴミ箱へ。タグ・評価・メモは残る）・「別名で保存」・「捨てる」から選びます。
- 処理には GPU を使います（DirectML。NVIDIA の GPU なら TensorRT でさらに速くできます）。時間は GPU と動画で大きく変わり、RTX 4070 SUPER で 360p の動画 1 分に約 4〜8 分かかります。
- モデルと ONNX Runtime は、最初に使うときに配布元から取ってきます（約 40MB〜）。TensorRT の一式（約 1.3GB）は、選んだときだけ取ってきます。

<Shots :items="[{ src: '/screenshots/features/video-enhance-compare.webp', label: '見比べる（カラーの古い映像）', mark: [7, 30, 86, 41] }, { src: '/screenshots/features/video-enhance-compare-bw.webp', label: '見比べる（白黒の古い映像）', mark: [7, 30, 86, 41] }]" />

## Duplicate Finder {#dup-finder}

`dup-finder` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-dup-finder)

ライブラリの中から内容が同じファイルと、名前がほぼ同じファイルを探し、専用のタブに 1 組ずつ横 1 行で並べます。残すものを選んで、ほかはゴミ箱へ移せます。「中身が同じ」はファイル名ではなく中身を比べるので、名前が違っても、中身が同じなら同じ組になります。各ファイルの下には、大きさ・解像度・長さ・更新日時・フォルダが出ます。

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

**名前が似ているファイル**

上の「名前が似ている」に切り替えて「検索開始」を押すと、中身は違っても名前がほぼ同じファイルを組にします（例: `[test]テストファイル.zip` と `[file][test]テストファイル.rar`）。「対象」で書庫・動画・画像から選べます（既定は書庫と動画）。

- 名前から拡張子・括弧（`[]` `()` `【】` など）とその中身・記号を外し、全角半角と大文字小文字をそろえて、残りが同じものを組にします。
- 数字以外の文字が 4 文字に満たない名前（`001.jpg` のような連番）は比べません。
- 別のものだった組は、組の上の「**別物として除外**」を押すと、次から出なくなります。同じ名前のファイルが増えたときは、もう一度出ます。

<Shots dir="/screenshots/features/" :items="[{ src: 'dup-finder.webp', label: '重複ファイルのタブ' }, { src: 'dup-finder-names.webp', label: '名前が似ている' }]" />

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

## フォルダでタグ付け {#folder-tagger}

`folder-tagger` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-folder-tagger)

フォルダを選んで、中のファイルにまとめてタグを付けます。選んだフォルダと付けるタグを「条件」として名前を付けて保存しておけば、あとから何度でも付け直せます。

- アイコンパネルの「フォルダでタグ付け」でタブを開き、左のツリーでフォルダにチェックを付けて選びます（中のフォルダのチェックを外すと除外。「直下だけ」も選べます）。
- タグ（複数・`親/子` も可・無ければ作る）を入れて「適用」を押すと、フォルダの木と付くタグを確かめてから付けられます。何万件でもすぐ終わります。
- 「フォルダ名」のメニューで、フォルダの名前をタグにできます（直上・n つ上・選んだフォルダから n つ下）。たとえば `作者/` と打ってから「1 つ下」を選ぶと、親のタグ「作者」の下に作者の名前のタグができます。
- 展開済みの書庫の中の画像も対象です。付けたタグは、手で付けたタグと同じ扱いです。

<Shots :items="[{ src: '/screenshots/features/folder-tagger.webp', label: 'フォルダでタグ付け' }]" />

## Web ブックマークパック {#web-bookmark-pack}

`web-bookmark-pack` · Pack · [ソース](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/extras/web-bookmark-pack)

Web ブックマークの Adapter を、まとめて入れる [Pack](/guide/extensions#packs) です。入れると、それぞれのサイトのページをブックマークしたときに、名前・サムネイル・作品の情報が付きます。

| 表示名 | ID | サイト |
|------|------|------|
| [YouTube Adapter](/bundled-extensions#youtube-adapter) | `youtube.adapter` | youtube.com・youtu.be |
| [ニコニコ Adapter](#niconico-adapter) | `niconico.adapter` | nicovideo.jp・nico.ms |
| [Nアニメ Adapter](#nanime-adapter) | `nanime.adapter` | anime.nicovideo.jp の作品ページ |
| [Vimeo Adapter](#vimeo-adapter) | `vimeo.adapter` | vimeo.com |
| [Netflix Adapter](#netflix-adapter) | `netflix.adapter` | netflix.com |
| [Prime Video Adapter](#primevideo-adapter) | `primevideo.adapter` | primevideo.com・amazon.co.jp / amazon.com の動画のページ |

- 中の Adapter は、それぞれ更新・無効化・削除ができます。Pack を外すときに、まとめて外すこともできます。
- YouTube Adapter はアプリに同梱しています。すでに入っているときは、Pack の方が新しい版のときだけ更新します。
- Nアニメ Adapter は、この Pack からだけ入れられます。

### Nアニメ Adapter {#nanime-adapter}

`nanime.adapter` · JS · Web ブックマークパックに入っています

Nアニメ（`anime.nicovideo.jp`）の作品ページのブックマークに Nアニメのアイコンを付け、一覧の名前を作品名だけにし、放送時期・キャスト・イントロダクションを右パネルに出します。`site:Nアニメ` で探せます。各話の動画（`nicovideo.jp/watch/…`）は ニコニコ Adapter が受け持ちます。

## ニコニコ Adapter {#niconico-adapter}

`niconico.adapter` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-niconico.adapter)

Web ブックマークとして登録したニコニコ動画のリンク（`nicovideo.jp`・`nico.ms`）を見分けて、ニコニコ動画のアイコンを付け、動画として記録します。再生数を取って右パネルに出し、`site:ニコニコ動画` で探せるようにします。

- 再生数の表示は、すべての桁（23,132,768 回）か短い形（2313万 回）を設定で選べます（既定はすべての桁）。
- 情報を新しくするときは、右パネルの「情報を取り直す」か、右クリックの「メタデータを再取得」を使います。
- コアの「Web ブックマーク登録」が必要です。Extension 欄では、その下に並びます。

## Vimeo Adapter {#vimeo-adapter}

`vimeo.adapter` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-vimeo.adapter)

Web ブックマークとして登録した Vimeo のリンク（埋め込みのリンクやチャンネル・ショーケースの中の動画も）を見分けて、Vimeo のアイコンを付け、動画として記録します。右パネルに作品名・投稿者・投稿日・説明を出し、ブックマークの名前を作品名にします。`site:Vimeo` で探せるようになります。情報を新しくするときは、右パネルの「情報を取り直す」か、右クリックの「メタデータを再取得」を使います。アカウントやキーはいりません。コアの「Web ブックマーク登録」が必要です。

## Netflix Adapter {#netflix-adapter}

`netflix.adapter` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-netflix.adapter)

Web ブックマークとして登録した Netflix の作品のページ（`netflix.com/title/…`）を見分けて、Netflix のアイコンを付けます。作品名・年・区分・ジャンル・シーズン数・出演・監督・あらすじを右パネルに出し、`site:Netflix` や作品名・出演・あらすじで探せるようにします。情報はページの言語で入ります。再生の画面（`netflix.com/watch/…`）は読みません。コアの「Web ブックマーク登録」が必要です。

## Prime Video Adapter {#primevideo-adapter}

`primevideo.adapter` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-primevideo.adapter)

Web ブックマークとして登録した Prime Video の作品のページ（`primevideo.com` と、`amazon.co.jp` / `amazon.com` の動画のページ）を見分けて、Prime Video のアイコンを付けます。作品名・年・区分・ジャンル・出演・あらすじなどを右パネルに出し、`site:Prime Video` で探せるようにします。Amazon がアプリからの読み取りを断ったときは、右パネルに理由といつ取り直せばよいかを出します。コアの「Web ブックマーク登録」が必要です。

## TikTok Adapter {#tiktok-adapter}

`tiktok.adapter` · JS · 公開の準備中

::: info まだ入れられません
開発中の Extension です。公開すると、Extension 欄の「探す」に出ます。
:::

Web ブックマークとして登録した TikTok の投稿（短縮の URL・写真の投稿・埋め込みも）に、名前（説明の最初の行）・表紙のサムネイル・長さを付け、投稿者・投稿日・再生数・いいね・説明を右パネルに出します。`site:TikTok` で探せます。アカウントやキーはいりません。投稿のページに埋まっているデータを読むので、TikTok がページの作りを変えると読めなくなることがあります。コアの「Web ブックマーク登録」が必要です。

## Twitch Adapter {#twitch-adapter}

`twitch.adapter` · JS · 公開の準備中

::: info まだ入れられません
開発中の Extension です。公開すると、Extension 欄の「探す」に出ます。
:::

Web ブックマークとして登録した Twitch のチャンネル・アーカイブ・クリップに、名前・サムネイル・情報を付けます。`site:Twitch` で探せます。

- チャンネルは、キーなしで名前・アイコン・説明が付きます。
- アーカイブとクリップ（タイトル・サムネイル・チャンネル・配信日・視聴数・長さ）は Twitch の API から取るので、**自分で作った Twitch のアプリの Client ID と Client Secret** が要ります。[dev.twitch.tv の Console](https://dev.twitch.tv/console/apps) でアプリを登録し、Twitch Adapter の設定に入れます。キーはこの PC にだけ保存し（Client Secret は OS の資格情報ストア）、Twitch の API 以外には送りません。
- コアの「Web ブックマーク登録」が必要です。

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
