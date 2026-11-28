# そのほかの機能

Web ブックマーク・Skin・MCP サーバー・通知・キーボード操作・言語と、同梱 Extension の機能をまとめます。「[同梱 Extension の機能](#bundled-extension-features)」は、アプリに同梱している Extension が足している機能です。

[[toc]]

## MCP サーバー {#mcp-server}

WhiteCanvas のライブラリを MCP（Model Context Protocol）サーバーとして公開し、Claude Code・Claude Desktop・Cursor・VS Code などの AI クライアントから使えます。

- 検索・メディア情報の取得・サムネイル取得・タグ一覧・統計情報の参照と、タグ付与 / 解除・評価・メモの書き込みができます。
- 接続はこの PC 内（`127.0.0.1`）に限られ、アクセストークンで保護されます。既定では無効です。
- 公開するソース・AI に見せないタグ・書き込みの可否を設定で絞れます。
- 設定画面に、各クライアント向けの接続設定がコピーできる形で表示されます。

<Shots dir="/screenshots/features/" :items="[{ src: '/screenshots/home/mcp.webp', label: 'MCP サーバーの設定', mark: [14.5, 6.5, 38.5, 43.5] }]" />

## Web ブックマーク

YouTube などの動画や Web ページの URL を、ローカルのファイルと同じようにライブラリへ登録できます。アイコンパネルのボタンから URL を入力します。

- **どんなページでも登録できます**。取れる情報は、そのサイトに対応するアダプター Extension があるかどうかで変わります。

  | | 登録されるもの |
  |---|---|
  | アダプターがあるサイト | タイトル・サムネイルに加えて、サイト名のバッジと詳しい情報（YouTube なら投稿者・再生数・概要など） |
  | アダプターが無いサイト | ページが公開しているタイトルとサムネイルだけ（詳しい情報は登録されません） |
  | タイトルも公開していないページ | URL だけ |

  YouTube のアダプターは同梱しています。ニコニコ動画・Vimeo のアダプターは[一覧から入れます](/official-extensions)。あとからアダプターを入れたときは、「メタデータを再取得」で詳しい情報を取り直せます。
- 情報を取り直したいときは、右クリックの「メタデータを再取得」か、右パネルのその Extension の欄のボタンを押します（再生数・タイトル・サムネイルが新しくなります）。
- 再生数は、短い形（4.5億 回）とすべての桁を、各アダプターの設定で切り替えられます。
- 登録したブックマークはタグ付け・評価・検索ができ、ダブルクリックでブラウザが開きます。
- 画像の直リンク URL 用のアダプターもあり、登録した画像はビューアーで表示できます。

## Skin {#skins}

Skin を適用すると、タブごとに見た目やレイアウトを変えられます。Skin はアプリに同梱していないので、使うときは一覧などから入れます。入れ方・適用のしかたは [Extension を入れる](./extensions#skins) を見てください。

## 通知

取り込み・スキャン・エラーなどの結果は通知センターにまとまって表示されます。

- 新しい通知は画面の右下にも表示されます。同時にいくつも届いたときは、最大 4 件まで重ねて表示します。
- 通知によってはボタンが付き、たとえばサムネイルの生成に失敗したときは、ボタンからキューモニターの「エラー」タブを開けます。
- 起動時のスキャンで変化が無かったときは、「スキャン完了」の通知を出しません。
- ほかにも、ドライブの場所を付け替えたとき・名前の変更が済んだとき・一括操作を途中で止めたとき・データベースの空きが大きくなったとき・アプリや Extension の新しい版が出たときに、通知でお知らせします。

<Shots dir="/screenshots/features/" :items="[{ src: 'notifications.webp', label: '通知センター', mark: [77.5, 3.4, 22, 22.5] }]" />

## キーボード操作 {#keyboard-shortcuts}

グリッド（Skin を適用していないタブ）では、次のキーが使えます。対象はチェックしたファイル、チェックが無ければ選択中のファイルです。

| キー | 動作 |
|------|------|
| `1`〜`5` | 評価を付ける |
| `0` | 評価を外す |
| `Delete` | ゴミ箱へ移動（設定に応じて確認） |
| `Shift` + `Delete` | 完全削除（必ず確認） |
| `Ctrl` + `A` | 表示中の検索結果をすべてチェック |
| `Ctrl` + `,` | 設定を開く |

一覧での選び方（`Ctrl` + クリック・`Shift` + クリック）は [複数選択と一括操作](./browsing#bulk-operations) を見てください。

ビューアーでは次のキーが使えます。

| キー | 画像・書庫 | 動画 |
|------|------|------|
| `←` / `→` | 前 / 次のファイル（見開き時は見開き単位） | 巻き戻し / 早送り |
| `Space` | — | 再生 / 一時停止 |
| `Esc` | ビューアーを閉じる | ビューアーを閉じる |

ビューアーの[選ぶモード](./viewer#frame-picker)では、次のキーも使えます。

| キー | 動作 |
|------|------|
| `,` / `.` | 1 コマ戻る / 進む |
| `Ctrl` + `Z` | 元に戻す |
| `Ctrl` + `Y`（`Ctrl` + `Shift` + `Z`） | やり直す |

設定 → タグ では、`Ctrl` + クリック・`Shift` + クリックで複数のタグを選べ、`Ctrl` + `A` ですべて選べます。

## 言語

画面は日本語と英語に対応しています。初回は OS の言語に合わせて選ばれ、設定からいつでも切り替えられます。

## 同梱 Extension の機能 {#bundled-extension-features}

ここからは、アプリに同梱している Extension の機能です。初回起動時に自動で入り、使わなければ無効にしたり外したりできます。一覧は [同梱 Extension](/bundled-extensions) を見てください。

### AI メタデータ {#ai-metadata}

AI Meta Extension（A1111 用・ComfyUI 用）が、PNG に埋め込まれたプロンプト・ネガティブプロンプト・モデル・生成パラメータを取り込みます。

- 右パネルとビューアーに、プロンプトを整理した表示（Structured Data）と元のテキスト（Source Text）を切り替えて表示します。LoRA や重み付け構文は強調表示されます。
- `prompt:` `negative:` `model:` で検索できるほか、普通の全文検索の対象にもなります。

<Shots dir="/screenshots/features/" :items="[{ src: '/screenshots/home/ai-images.webp', label: 'プロンプトの表示', mark: [67.5, 52, 32, 39.5] }]" />

### AI タグ付け

AI Tagger と WD Tagger v3 の 2 つの Extension で、画像に Danbooru 形式のタグを AI で提案・付与できます。推論はパソコンの中（CPU）で行い、画像を外部に送ることはありません。

- 右クリックの「AI でタグを提案...」で候補ダイアログが開き、カテゴリ別にチェックして付与します。しきい値はその場で調整できます。
- 除外リスト・置換表・アンダースコアの空白化・カテゴリごとの親タグ（例：キャラクターは `キャラ/` の下）など、付け方を細かく設定できます。
- 複数選択してまとめて処理することもできます。
- AI が判定したレーティングは、表示名（既定は NSFW / SFW。設定で変えられます）で右パネルに表示され、`airating:` で検索できます。設定でタグとして付けることもできます（既定ではオフ）。

<Shots dir="/screenshots/features/" :items="[{ src: 'ai-tagger.webp', label: '候補ダイアログ', mark: [30.3, 30.2, 39.5, 39.4] }]" />

::: info 初回のダウンロード
WD Tagger v3 は、初めて使うときにモデル（約 380 MB〜1.3 GB）と ONNX Runtime（約 80 MB）をダウンロードします。
:::

### AI チャット {#ai-chat}

AI Chat Extension を使うと、左パネルのチャットから自然な言葉でライブラリを操作できます（例：「先月取り込んだ夕焼けの画像を探して、`風景` タグを付けて」）。

- 検索・タグ付け・評価・メモの設定ができます。書き込みの前に確認を挟む設定（既定でオン）もあります。
- AI への接続はプロバイダー Extension が担当します。Claude（Anthropic）用と、OpenAI 互換 API 用（OpenAI のほか、互換エンドポイントを持つサービスや LM Studio・ollama などのローカル実行環境）があります。
- 利用するには、各サービスの API キー（ローカル実行環境ならその URL）を設定する必要があります。API キーは OS の資格情報ストアに保存されます。

<Shots dir="/screenshots/features/" :items="[{ src: '/screenshots/home/ai-chat.webp', label: 'AI チャット', mark: [3.5, 12.5, 19.5, 85], focus: [0, 6, 48, 80] }]" />

## Extension で機能を足す {#add-extensions}

公式の一覧や GitHub から Extension・Skin を入れて、機能を足せます。入れ方・更新・管理は [Extension を入れる](./extensions) を見てください。公式の一覧には、たとえば次のものがあります（説明は [公式の Extension](/official-extensions)）。

| Extension | できること |
|------|------|
| [Remote Viewer](./remote-viewer) | ライブラリを、スマホ・タブレット・別の PC のブラウザから見る |
| [Video Converter](/official-extensions#video-convert) | 再生できない動画を見つけて、MP4 に変換する |
| [mpv プレーヤー](/official-extensions#player-mpv) | 再生できない形式の動画（wmv・flv・avi など）を、変換せずにそのまま再生する |
| [Duplicate Finder](/official-extensions#dup-finder) | 中身が同じファイルを探して、まとめて片付ける |
| [Quick Flag](/official-extensions#quick-flag) | 星とは別に、ワンボタンで印を付ける |
| ニコニコ Adapter / Vimeo Adapter | ニコニコ動画・Vimeo の Web ブックマークに、サイト名や再生数を足す |
| Skin（CoverFlow / Cinema / Archive Shelf） | 見た目とレイアウトを変える（[Skin を使う](./extensions#skins)） |
