# 同梱 Extension

WhiteCanvas に同梱されている公式の Extension の一覧です。通常 Extension には GitHub のページ（Extension ごとのリポジトリ）へのリンクを、コア Extension にはソース（[WhiteCanvas-extensions](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions) の中）へのリンクを載せています。表示名は Extension 欄に表示される名前です。同梱していない公式の Extension（Remote Viewer・Video Converter など）は [公式の Extension](/official-extensions) にまとめています。

## Extension の種類

| 種類 | インストール | 無効化 | アンインストール | 更新 |
|------|------|------|------|------|
| **コア Extension** | アプリに同梱され、常にインストールされている | できる（関係する機能が止まるため警告が出る） | できない | アプリに同梱された版が変わると自動で入れ替わる |
| **通常 Extension（自動インストール）** | 初回起動時に自動でインストールされる | できる | できる | 同梱された版のほうが新しいときだけ自動で更新される |

コア Extension は、サムネイル生成やメタデータ取得のように、ほかの機能の前提となる処理を担当します。そのほかの機能は通常 Extension なので、使わないものは無効化・アンインストールできます。

### Extension 欄での表示

Extension 欄の「導入済み」の一覧は、1 行に 1 つの Extension が並びます。「まとめ方」で、次のどれかを選べます。

| まとめ方 | 意味 | 例 |
|------|------|------|
| **グループ** | 同じ分野の Extension を、1 つの見出しの下に並べます。並ぶ Extension どうしはそれぞれ単独で動きます。 | 「ai」の下に AI Meta（A1111 / ComfyUI）、「archive」の下に書庫の Extension |
| **Pack** | [Pack](#packs) で入れた Extension を、Pack ごとの見出しの下に並べます。 | 「書庫パック」の下に RAR / 7Z のアーカイブハンドラ |
| **なし** | まとめずに並べます。 | — |

どのまとめ方でも、ほかの Extension（本体）がないと動かない Extension（子）は、本体の下に字下げして表示します。

| 本体 | 子 |
|------|------|
| Web ブックマーク登録 | YouTube Adapter（一覧から入れると、ほかのサイトの Adapter も。[Web ブックマークパック](/official-extensions#web-bookmark-pack)） |
| AI Chat | Claude Provider / OpenAI Compatible Provider |
| AI Tagger | WD Tagger v3 |

- 本体が無効になっている、またはインストールされていないときは、子の行に注意が表示されます。子が自動で無効になることはありません。
- グループ名は、行を押して開く詳細パネルの「グループを変更」で変えられます。本体のグループを変えると、子も一緒に移ります（子だけを別のグループに移すことはできません）。
- 並びは、検索欄の右のアイコンで 名前 / 追加日 / 有効 / 無効 と、昇順 / 降順から選べます。

<Shots :items="[{ src: '/screenshots/features/ext-panel.webp', label: 'Extension 欄と詳細パネル', mark: [18.5, 13, 21.8, 85], focus: [0, 6, 54, 90] }, { src: '/screenshots/features/ext-panel-pack.webp', label: 'まとめ方 = Pack', focus: [0, 6, 50, 80] }]" />

::: details Extension を作る人向け
グループは manifest の `group`、親子は `dependsOn` で決まります。詳しくは manifest リファレンスの [`group`](/reference/manifest#group) と [`dependsOn`](/reference/manifest#dependson) を参照してください。
:::

## Runtime について

Extension は、プログラムが動く環境（Runtime）によって 3 種類に分かれます。

| Runtime | 説明 |
|------|------|
| **JS** | アプリ内蔵の JavaScript エンジンで動きます。追加のプログラムは不要です。 |
| **Native** | Extension に含まれる実行ファイルを別プロセスで動かします。現在の公式 Extension に含まれているのは Windows 用の実行ファイルです。実行ファイルはあなたの権限で動き、アプリは制限できないので、同梱以外の Native Extension は信頼できる配布元のものだけを入れてください。 |
| **Hybrid** | JS と Native の両方を使います。UI や設定は JS、重い処理は Native が担当します。 |

詳しくは [Runtime の選び方](/develop/runtimes) を参照してください。

## コア Extension

| 表示名 | ID | Runtime | ソース |
|------|------|------|------|
| [Thumb Image](#thumb-image) | `thumb-image` | JS | [ソース](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/core/thumb-image) |
| [Meta Image](#meta-image) | `meta-image` | JS | [ソース](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/core/meta-image) |
| [Meta Video](#meta-video) | `meta-video` | JS | [ソース](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/core/meta-video) |
| [Video Contact Sheet](#video-contact-sheet) | `video-contact-sheet` | JS | [ソース](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/core/video-contact-sheet) |
| [Sprite Video](#sprite-video) | `sprite-video` | JS | [ソース](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/core/sprite-video) |
| [ZIP/CBZ アーカイブハンドラ](#archive-zip) | `archive-zip` | Hybrid | [ソース](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/core/archive-zip) |
| [Folder Tree](#folder-tree) | `folder-tree` | JS | [ソース](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/core/folder-tree) |
| [Web ブックマーク登録](#web-bookmark) | `web-bookmark` | JS | [ソース](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/core/web-bookmark) |

### Thumb Image {#thumb-image}

`thumb-image` · JS · [ソース](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/core/thumb-image)

サムネイル生成の入り口を受け持ちます。サムネイルが必要なメディアを生成キューに積み、アプリ本体がバックグラウンドで並列に生成します。無効にすると、新しいメディアのサムネイルが作られなくなります。サムネイルの大きさ・品質は 設定 → サムネイル・プレビュー、作るときの負荷は 設定 → パフォーマンス で決めます（[サムネイル](/guide/thumbnails#thumbnails)）。

### Meta Image {#meta-image}

`meta-image` · JS · [ソース](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/core/meta-image)

画像の幅・高さ・フォーマット・EXIF（撮影日時・カメラ・露出・位置情報など）を読み取り、右パネルに表示できるようにします。JPEG・PNG・WebP・GIF・TIFF など多くの形式に対応しています。拡張子と中身の形式が違う画像は、中身の形式を記録します。

### Meta Video {#meta-video}

`meta-video` · JS · [ソース](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/core/meta-video)

動画の再生時間・解像度・コーデック・フレームレート・ビットレートなどを読み取り、代表フレームからサムネイルを作ります。MP4・MKV・WebM・AVI・MOV・TS など幅広い形式に対応しています。処理にはアプリに同梱されている ffmpeg / ffprobe を使います。

### Video Contact Sheet {#video-contact-sheet}

`video-contact-sheet` · JS · [ソース](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/core/video-contact-sheet)

動画から複数のフレームを並べた「コンタクトシート」を生成し、右パネルに表示します。フレームを押すと、プレビューの欄でその位置から 5 秒を無音でくり返し再生し、ダブルクリックすると、その位置からビューアーで再生します。取り込み時の自動生成は 設定 → サムネイル・プレビュー の「コンタクトシートを自動生成する」でオン / オフでき（既定はオフ）、右クリックの「コンタクトシートを再生成」でいつでも作れます。生成済みのメディアにはバッジが表示されます（表示位置は設定で変更可能）。

- コマの位置は、既定では動画から等間隔に取ります。ビューアーの[選ぶモード](/guide/viewer#frame-picker)で、1〜12 コマの位置を自分で選べます。選んだ位置は、再生成しても保たれます。
- 一覧のマウスオーバーを「コンタクトシートを切り替え」にしたとき（設定 → 表示）と、Skin の Cinema・CoverFlow でも、このコンタクトシートを使います。

### Sprite Video {#sprite-video}

`sprite-video` · JS · [ソース](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/core/sprite-video)

ビューアーのシークバーにカーソルを乗せたときのプレビュー画像（スプライト）を動画ごとに生成します。取り込み時の自動生成は 設定 → サムネイル・プレビュー の「スプライトを自動生成する」でオン / オフでき（既定はオフ）、右クリックの「スプライトを再生成」でいつでも作れます。生成済みのメディアにはバッジが表示されます。設定の「コマの細かさ」で、コマの数を細かい・ふつう（既定）・粗いから選べます。ふつうは細かいの半分、粗いは 4 分の 1 のコマ数で、そのぶん早く作れます（作成済みのスプライトは、再生成すると変わります）。

### ZIP/CBZ アーカイブハンドラ {#archive-zip}

`archive-zip` · Hybrid · [ソース](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/core/archive-zip)

ZIP・CBZ 書庫をバーチャル展開し、中の画像・動画を個別のメディアとして登録します。表紙のサムネイル作成、ビューアーでの直接閲覧、ソース設定による自動展開、書庫が更新されたときの中身の追従にも対応しています。書庫の読み取りは Native 側が担当します。

- 中のページは、Windows のエクスプローラーと同じ自然順に並べます（`9` → `10` → `100`）。
- 日本語（Shift_JIS）の名前が入った ZIP も、文字化けせずに読みます。
- 目録の一部が壊れた ZIP、画像の拡張子が付いていないファイルが入った ZIP、数 GB の大きな ZIP も読めます。書庫の中の AVIF にも対応しています。
- 拡張子ではなく中身を見て書庫の形式を決めるので、拡張子が `.zip` で中身が RAR の書庫は、RAR の Extension が読みます。
- パスワード付きの書庫・画像の入っていない書庫は、エラーにせず「パスワード付き」「画像なし」と一覧に出します。

### Folder Tree {#folder-tree}

`folder-tree` · JS · [ソース](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/core/folder-tree)

アイコンパネルにフォルダのボタンを追加し、ソースごとのフォルダツリーを左パネルに表示します。フォルダをクリックすると、そのフォルダ（サブフォルダを含む）に絞り込めます。開閉は行の左の ▶ で行い、絞り込みを外すのは「全件表示」です（同じ行をもう一度押しても外れません）。ソースは 設定 → ソース で並べた順に並びます。行を右クリックすると「このフォルダを再スキャン」「このソースを再スキャン」を選べます。フォルダの一覧を読み込んでいる間は、その旨を表示します。検索バーで `library:`（ソース）や `folder:`（フォルダ）の候補も表示します。ツリーと `folder:` の候補には、ファイルを直接持たずサブフォルダだけを持つフォルダも出ます。

### Web ブックマーク登録 {#web-bookmark}

`web-bookmark` · JS · [ソース](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/core/web-bookmark)

アイコンパネルのボタンから URL を入力して、Web ページや動画をライブラリに登録します。ページのタイトルとサムネイルは登録時に取得されます。YouTube などサイトごとの対応はアダプター Extension（下記）が追加します。登録したあとで情報を取り直すときは、右クリックの「メタデータを再取得」を使います。

## 通常 Extension（自動インストール）

初回起動時に自動でインストールされる Extension です。使わない場合は無効化・アンインストールできます。

| 表示名 | ID | Runtime | GitHub |
|------|------|------|------|
| [AI Meta — Stable Diffusion / A1111](#ai-meta-a1111) | `ai-meta-a1111` | JS | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-ai-meta-a1111) |
| [AI Meta — ComfyUI](#ai-meta-comfyui) | `ai-meta-comfyui` | JS | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-ai-meta-comfyui) |
| [AI Chat](#ai-chat) | `ai-chat` | JS | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-ai-chat) |
| [Claude Provider](#claude-provider) | `claude.provider` | JS | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-claude.provider) |
| [OpenAI Compatible Provider](#openai-provider) | `openai.provider` | JS | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-openai.provider) |
| [AI Tagger](#ai-tagger) | `ai-tagger` | JS | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-ai-tagger) |
| [WD Tagger v3](#wd-tagger) | `wd.tagger` | Hybrid | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-wd.tagger) |
| [YouTube Adapter](#youtube-adapter) | `youtube.adapter` | JS | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-youtube.adapter) |
| [Web Image Adapter](#web-image-adapter) | `web-image.adapter` | JS | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-web-image.adapter) |
| [SD Launcher](#sd-launcher) | `sd-launcher` | JS | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-sd-launcher) |
| [Saved Views](#saved-views) | `saved-views` | JS | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-saved-views) |
| [Debug Info](#debug-info) | `debug-info` | JS | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-debug-info) |

### AI Meta — Stable Diffusion / A1111 {#ai-meta-a1111}

`ai-meta-a1111` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-ai-meta-a1111)

Stable Diffusion WebUI（A1111）形式で PNG に保存されたプロンプト・ネガティブプロンプト・モデル・生成パラメータを読み取ります。読み取った内容は右パネルとビューアーに整理して表示され、`prompt:` `negative:` `model:` や全文検索で探せます。LoRA や重み付け構文の強調表示、長いプロンプトの折りたたみは設定で切り替えられます。

### AI Meta — ComfyUI {#ai-meta-comfyui}

`ai-meta-comfyui` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-ai-meta-comfyui)

ComfyUI が PNG に保存したワークフローから、KSampler ノードにつながるプロンプト・モデル・生成パラメータを読み取ります。表示・検索・設定項目は A1111 版と同じです。

### AI Chat {#ai-chat}

`ai-chat` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-ai-chat)

左パネルにチャットを追加し、自然な言葉でライブラリの検索・タグ付け・評価・メモの設定を頼めます。書き込みの前に確認する設定（既定でオン）、システムプロンプトの追記、選択中のサムネイルの添付（添付した画像は AI サービスに送られます）を設定できます。

**必要なもの**：プロバイダー Extension（Claude Provider または OpenAI Compatible Provider）と、その接続設定。

### Claude Provider {#claude-provider}

`claude.provider` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-claude.provider)

AI Chat の接続先として、Anthropic の Claude（Messages API）を使えるようにします。ストリーミング表示・ツール呼び出し・画像入力に対応しています。モデルは API キーを保存すると一覧から選べます。

**必要なもの**：Anthropic の API キー（OS の資格情報ストアに保存されます）。

### OpenAI Compatible Provider {#openai-provider}

`openai.provider` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-openai.provider)

AI Chat の接続先として、OpenAI の Chat Completions API と、その互換 API を使えるようにします。ベース URL を変えれば、OpenRouter・Groq・DeepSeek などのサービスや、LM Studio・ollama などのローカル実行環境にも接続できます。表示名は接続先に合わせて変更できます。

**必要なもの**：接続先のベース URL と、必要に応じて API キー。

### AI Tagger {#ai-tagger}

`ai-tagger` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-ai-tagger)

画像に Danbooru 形式のタグを AI で提案・付与します。右クリックの「AI でタグを提案...」で候補ダイアログを開き、カテゴリ（一般・キャラクター・作品・絵師・メタ）ごとに確認して付与します。しきい値（自動判定の MCut も可）、除外リスト、置換表、カテゴリごとの親タグなどを設定できます。

AI が判定したレーティングは、表示名に置き換えて扱います。既定では `explicit` が NSFW、それ以外（`general` / `sensitive` / `questionable`）が SFW で、対応は設定で変えられます。右パネルの表示・`airating:` での検索（例 `airating:NSFW`）・タグ名には同じ表示名を使います。レーティングをタグとして付けるか（既定はオフ。付けると `レーティング/NSFW` のような形）、右パネルに表示するか（既定はオン）も設定で選べます。

**必要なもの**：推論を担当するタガー Extension（WD Tagger v3）。

### WD Tagger v3 {#wd-tagger}

`wd.tagger` · Hybrid · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-wd.tagger)

SmilingWolf 氏の WD v3 系タガー（Danbooru 形式タグの分類モデル）をパソコンの中で動かし、AI Tagger に推論機能を提供します。CPU で動くため GPU は不要で、画像を外部に送ることもありません。モデルは ViT（軽量・既定）・ConvNeXt・SwinV2・EVA02-Large（高精度・大きい）から選べます。

**必要なもの**：AI Tagger。初回利用時にモデル（約 380 MB〜1.3 GB）と ONNX Runtime（約 80 MB）を Hugging Face / GitHub からダウンロードします（設定で自動ダウンロードをオフにもできます）。

### YouTube Adapter {#youtube-adapter}

`youtube.adapter` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-youtube.adapter)

YouTube の URL を Web ブックマークとして登録したときに、投稿者・タイトル・概要・再生数・投稿日などを取得し、全文検索の対象にします。`author:`（投稿者）と `site:`（サイト名）で検索できるようになります。再生数は、短い形（4.5億 回）とすべての桁を設定で切り替えられます。情報を取り直すときは、右パネルの YouTube の欄のボタンか、右クリックの「メタデータを再取得」を使います。サムネイルの大きさは、ほかのメディアと同じく 設定 → サムネイル・プレビュー の「通常サムネイルサイズ」に従います。ほかの動画サイトの Adapter は、[Web ブックマークパック](/official-extensions#web-bookmark-pack)でまとめて入れられます。

### Web Image Adapter {#web-image-adapter}

`web-image.adapter` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-web-image.adapter)

画像の直リンク URL（`.jpg` `.png` `.webp` など）を Web ブックマークとして登録したときに、その画像からサムネイルを作り、ビューアーで表示できるようにします。

### SD Launcher {#sd-launcher}

`sd-launcher` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-sd-launcher)

パソコンの中で動いている Web ツール（既定は `http://localhost:7860` の Stable Diffusion WebUI）を、WhiteCanvas のタブの中に開きます。右クリックメニューと、タブバーの URL 入力の候補から開けます。URL とタブ名は設定で変更できます。

### Saved Views {#saved-views}

`saved-views` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-saved-views)

今のタブの状態（検索欄の文字・絞り込みのピル・並び替え・表示・スキン）を名前を付けて保存し、サイドパネルの「保存したビュー」の一覧から、クリック 1 回で新しいタブに開き直します。スキンが対応していれば、スキンが自分で出している画面（Cinema の「すべて見る」など）も一緒に保存します。一覧は、名前の変更・ドラッグでの並び替え・フォルダ分け（5 段まで）ができます。使い方は [そのほかの機能 → 保存したビュー](/guide/more-features#saved-views) を見てください。

### Debug Info {#debug-info}

`debug-info` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-debug-info)

不具合の報告に貼り付ける情報を、メディアごとにまとめてコピーします。一覧でメディアを右クリックして「デバッグ情報をコピー…」を選ぶと、WhiteCanvas の版・OS・入っている Extension・メディアの記録・サムネイルの実際の大きさ・今の表示と設定が、決まった形の文字になって出ます。見た目の不具合のときは、粗いモザイクをかけた「一覧での見え方」の絵も付けられます。ファイル名・フォルダのパス・タグ・メモは入らず、どこにも送りません。使い方は [そのほかの機能 → デバッグ情報](/guide/more-features#debug-info) を見てください。

## 同梱の Pack {#packs}

**Pack** は、複数の Extension をまとめて入れるためのものです（[Extension を使う → Pack](/guide/extensions#packs)）。同梱の Pack は、初回起動時に中の Extension が自動で入ります。扱いは通常 Extension（自動インストール）と同じで、無効化・アンインストールができ、外したものはアプリを更新しても入り直しません。

### 書庫パック {#archive-pack}

`archive-pack` · Pack · [ソース](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/bundled/archive-pack)

ZIP 以外の書庫を読む Extension をまとめた Pack です。ZIP・CBZ は、コアの [ZIP/CBZ アーカイブハンドラ](#archive-zip) が受け持ちます。

| 表示名 | ID | 読める書庫 | Runtime | GitHub |
|------|------|------|------|------|
| RAR/CBR アーカイブハンドラ | `archive-rar` | `.rar` `.cbr` | Native | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-archive-rar) |
| 7Z/CB7 アーカイブハンドラ | `archive-7z` | `.7z` `.cb7` | Native | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-archive-7z) |

どちらも ZIP と同じように、書庫をバーチャル展開して中の画像を個別のメディアとして登録し、表紙のサムネイルを作り、ビューアーで直接読めます。使わない形式は、その Extension だけを外せます。Pack ごと外すと、中の 2 つもまとめて外せます。

- **RAR**：日本語の名前が入った書庫、`.part1.rar` `.part2.rar` …と分割された書庫、途中で切れた書庫（読める所まで）に対応しています。
- **7Z**：ソリッドの書庫（7-Zip の既定の形式）は、ページをめくるたびに最初から展開し直さず、続きから読みます。
