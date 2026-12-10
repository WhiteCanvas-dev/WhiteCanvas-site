# スクリーンショットの撮り方

公式サイトに載せる WhiteCanvas の画面を、デモ用のライブラリで再現して撮るための道具一式。
トップページ・機能一覧の画像はこれで撮った。Extension / Skin ごとのページを作るときも同じ環境で撮れる。

実行はすべて **WhiteCanvas 本体のリポジトリ**（`C:\workspace\WhiteCanvas`）のドライバを使う。
このフォルダにあるのは、そのドライバに投げるレシピと、撮った画像を加工する小さなスクリプト。

## 構成

| ファイル | 役割 |
|---|---|
| `drive.mjs` | ドライバ（`run-whitecanvas/driver.mjs`）にレシピを投げる薄いラッパー。起動・`/eval`・撮影・Tauri コマンド呼び出し・終了 |
| `recipes/*.json` | メインウィンドウで動かす操作。`/eval` にそのまま渡す形（`{"script": "..."}`、Skin や Extension ページの中なら `"frame"` 付き） |
| `recipes/viewer/*.js` | ビューアー（別ウィンドウ）で動かす操作。`cdp-shot.mjs` に渡す |
| `cdp-record.mjs` | 窓を録画して WebM と MP4 にする（「4. 動画を撮る」）。操作は `recipes/video/*.mjs` |
| `cdp-shot.mjs` | ドライバが扱わない別ウィンドウ（ビューアー）に CDP で直接つなぎ、JS を実行してから撮る。撮る前にウィンドウを前面に出す（裏にあると返ってこないため）。15 秒返らなければ終了コード 2 |
| `towebp.py` / `mkhero.py` | 撮った JPG / PNG を WebP にする（機能一覧は幅 1920・ヒーローは幅 1280） |
| `insert-shots.mjs` | 「使い方」の各ページ（`guide/library.md` など 6 ページと、その `en/` 版）の見出しの下に `<Shots>` を差し込む。**各画像の強調範囲（mark / focus）の一覧でもある** |
| `demo-tagger/` | 撮影用のタガー Extension。推論せず、フォルダ名に応じた写真向けのタグを返す（AI タグ付けの候補ダイアログを撮るため） |
| `pack-wce.py` | `demo-tagger` を `.wce` に固める（本体の `npm run pack-ext` は本体内の Extension しか見ないため） |
| `win/*.ps1` | ウィンドウの位置・サイズの取得と変更、前面化、OS 画面からのキャプチャ（WebView2 の撮影で描画が取れないときの保険） |

## 1. デモ環境を作る（初回だけ）

### ライブラリ

素材は `D:\My Document\Download\Browser down\test\_wc-site-media\media`（ストック写真・美術館・NASA の素材。出典は同じ場所の `CREDITS.md`）。
`make-demo-library.mjs` が `Photos/Animals` のようなフォルダ構成に振り分けて `D:\Pictures` に置く（2.5 GB ほど）。

```bash
node scripts/make-demo-library.mjs --from "D:/My Document/Download/Browser down/test/_wc-site-media/media" --out "D:/Pictures"
```

### プロファイル `demo`

ドライバで `demo` プロファイルを起動し、`D:\Pictures` をソースに追加して取り込みとサムネ生成を待つ。
プロファイルは本体の **debug ビルドの exe と同じ階層** `src-tauri/target/debug/profiles/demo/` にできる（`cargo clean` で消える。消えたらここからやり直す）。

```bash
# 本体リポジトリで
node .claude/skills/run-whitecanvas/driver.mjs &
# サイトリポジトリで
node scripts/screenshots/drive.mjs launch demo
```

ソースは設定 → ソース から `D:\Pictures` を追加する（`drive.mjs invoke source_add ...` でもよい。引数は本体 `src-tauri/src/commands.rs` の `source_add` を見る）。
取り込みが終わったら、本体の `extensions/` にある `.wce` を入れる。トップページ・機能一覧で使ったのは次のとおり。

| 用途 | Extension（本体リポジトリのパス） |
|---|---|
| AI タグ付け | `extensions/bundled/ai-tagger.wce` + このフォルダの `demo-tagger`（下記） |
| AI チャット | `extensions/bundled/ai-chat.wce` + `extensions/dev/mock-ai.provider.wce`（LLM 無しで会話を再現する） |
| 重複ファイル | `extensions/extras/dup-finder.wce` |
| Skin | `extensions/skins/skin-coverflow.wce` / `skin-cinema.wce` / `skin-archive.wce` |

```bash
node scripts/screenshots/drive.mjs invoke extension_install '{"wcePath":"C:/workspace/WhiteCanvas/extensions/extras/dup-finder.wce"}'
node scripts/screenshots/drive.mjs invoke extension_load_js '{"extensionId":"dup-finder"}'
```

`demo-tagger` は `.wce` にしてから入れる（`wd.tagger` が入っていれば一時的に無効にしておく）:

```bash
cd scripts/screenshots/demo-tagger && python ../pack-wce.py ../demo.tagger.wce manifest.json plugins/main.js && cd -
node scripts/screenshots/drive.mjs invoke extension_install '{"wcePath":"C:/workspace/WhiteCanvas-site/scripts/screenshots/demo.tagger.wce"}'
node scripts/screenshots/drive.mjs invoke extension_load_js '{"extensionId":"demo.tagger"}'
```

タグは `recipes/tags-setup.json` が作る（旅行 / 被写体 / 用途 / 季節の 4 本の親と子、写真への付与まで）。
「被写体/動物」だけは続けて `recipes/animals-retag.json` で付ける。`Photos/Animals` には人物・建物・イラストも混ざっているので、フォルダで付けずに、本物の動物の写真 33 枚（名前をレシピの中に持つ）にだけ付ける。AI チャットのモック（本体の `mock-ai.provider` 0.1.3 以降）は「動物」をこのタグで引く。

```bash
node scripts/screenshots/drive.mjs eval scripts/screenshots/recipes/tags-setup.json
node scripts/screenshots/drive.mjs eval scripts/screenshots/recipes/animals-retag.json
```

## 2. 撮る

ウィンドウは 1600×1000（論理）で起動する。表示倍率 150% の環境では 2400×1500 の画像になり、これが 16:10 の元になる。

典型的な流れ（テーマを変えて、表示モードを変えて、セルを選んで右パネルを開き、途中までスクロールして撮る）:

```bash
node scripts/screenshots/drive.mjs eval scripts/screenshots/recipes/library-state.json --vars '{"__wcShot":{"theme":"ペーパー","view":1,"panel":true,"scrollTo":2600,"pickWide":true}}'
node scripts/screenshots/drive.mjs shot light-paper.jpg --to "screenshots-src/hero"
```

撮り終わったら元に戻す（ダーク（標準）・グリッド・先頭・パネル閉）:

```bash
node scripts/screenshots/drive.mjs eval scripts/screenshots/recipes/library-state.json --vars '{"__wcShot":{"theme":"ダーク（標準）","view":0,"panel":false,"scrollTop":true}}'
```

### レシピと変数

レシピは `window.__wc*` から条件を読む。`--vars` で先に入れる。

| レシピ | 何をするか | 変数 |
|---|---|---|
| `library-state.json` | ライブラリタブの状態をまとめて作る | `__wcShot`: `theme`（テーマカードの表示名。`ダーク（標準）` `グラファイト` `ミッドナイト` `ペーパー` `スノー` `ミスト`）/ `view`（0 グリッド・1 フィット・2 マソンリー）/ `cell`（選ぶセルの番号）/ `panel`（右パネル開閉）/ `pickWide`（見えている中でいちばん横長を選ぶ）/ `scrollTo`（px）/ `scrollTop` |
| `view-mode.json` | 表示モードだけ切り替える | `__wcViewIdx`、`__wcCloseRight` |
| `masonry-columns.json` | マソンリーの列数をスライダーで変える | `__wcCols` |
| `open-viewer.json` / `open-archive.json` | セルをダブルクリックしてビューアーを開く（書庫は `type:archive` で絞ってから） | `__wcCellIdx` |
| `tags-panel.json` | 検索して 1 枚選び、右パネルのタグ入力欄に候補ツリーを出す | `__wcQuery`、`__wcCellIdx`、`__wcTagQuery` |
| `tags-dialog.json` → `tags-dialog-check.json` | 右クリック「タグを付与...」のダイアログを開き、京都・秋にチェック | `__wcCellIdx`、`__wcDialogQuery` |
| `tags-cleanup.json` | 英語の一時タグを消してダイアログを閉じる | — |
| `search-suggest.json` | 検索バーに文字を入れて候補を出す | `__wcSearchText`（`ext:` など） |
| `nav-more.json` / `nav-close.json` | アイコンパネルの「…」メニューを開く / 閉じる（ウィンドウを低くしてから） | — |
| `nav-toolbar.json` / `nav-toolbar-undo.json` | ゴミ箱を右クリックして検索バーの横へ移す / 戻す | `__wcNavShotMenu`（true ならメニューを出した状態で止める） |
| `notifications.json` / `notifications-clear.json` | 通知センターを開く / 全部消す | `__wcMode`: `notif-open` `notif-close` `masonry` `grid` |
| `panels.json` | キューモニター（全画像のサムネを再生成して混ませる）・バックアップ設定・通知の失敗項目の削除 | `__wcPanel`: `queue-busy` `queue-close` `backup` `notif-dismiss-error` `notif-close` |
| `ai-tagger-grid.json` → `ai-tagger-open.json` | `path:Animals` で絞って右クリック「AI でタグを提案...」 | — |
| `ai-chat-search.json` → `ai-chat-tag.json` → `ai-chat-tidy.json` → `ai-chat-labels.json` | モックに「動物の写真を探して」「最初の 3 枚に「お気に入り」のタグを付けて」と頼み、プロバイダー欄を整えて表示名を Claude に見せる（撮影のための見た目だけの差し替え。`window.__wcRestoreLabels()` で戻る） | — |
| `mcp-enable.json` | 設定 → MCP サーバー を有効にして稼働中まで待つ | — |
| `dup-finder-open.json` → `dup-finder-scan.json`（`frame: page`） | 重複ファイルのタブを開いて検索を走らせる。重複は `D:\Pictures` に手でコピーを置いておく | — |
| `sources-fake-rows.json` | 設定 → ソース の一覧に見本の行（Documents / NAS Archive など）を DOM 上だけ足す。再読み込みで消える | — |
| `source-merge-dialog.json` | 設定 → ソース で「新しいソースにまとめますか？」を出す（フォルダ選びの窓は出さず、重なりの確認だけ本物を呼んで画面の状態を作る。ソースは足さない）。撮ったら `close` で消す | `__wcMode`: `open`（既定）`close`、`__wcNewPath`（既定 `D:\`） |
| `skin-apply-archive.json` | 新しいタブに Archive Shelf を適用する（他の Skin は名前を変える） | — |
| `ext-panel.json` | 左パネルの Extension 欄を開き直す | — |
| `switch-tab.json` | タブを名前で切り替える | `__wcTabName` |
| `screen-guide-list.json` | 「各画面の説明」の一覧画面用。左パネルにフォルダツリーを出し、各部品の位置（画面に対する %）を返す。先に `library-state.json` でセルを選んで右パネルを開いておく（順番が逆だと左パネルが閉じる） | — |

レシピの中の座標（`clientY:1230` など）は 1600×1000 のウィンドウで「ステータスバーのあたり」を外クリックするためのもの。ウィンドウサイズを変えたら合わせる。

### ビューアー（別ウィンドウ）

ビューアーはドライバの `/eval` が届かないので、`cdp-shot.mjs` で CDP ポート（ドライバが 9333 で開く）に直接つなぐ。

```bash
node scripts/screenshots/drive.mjs eval scripts/screenshots/recipes/open-viewer.json --vars '{"__wcCellIdx":6}'
node scripts/screenshots/cdp-shot.mjs 9333 viewer "screenshots-src/features/viewer-image.jpg" scripts/screenshots/recipes/viewer/wait-image.js
node scripts/screenshots/cdp-shot.mjs 9333 viewer "screenshots-src/features/viewer-detail.jpg" scripts/screenshots/recipes/viewer/detail-panel.js
```

ビューアーは最大化して撮ってもよい。以前ここに「最大化すると画像が描画されないことがあるので 1280×800 のまま撮る」と書いていたが、原因は最大化ではなかった（本体の T169 / PR #356 で修正済み）:

- 欠けて見えたのは、8MB を超える画像の先頭 8MB しか読み込まれていなかったため。ウィンドウの大きさとは関係が無い
- 最大化したビューアーがほかのウィンドウの裏にあると、CDP の `Page.captureScreenshot` が返ってこない（実際の画面は正しく描かれている）。`cdp-shot.mjs` は撮る前に `Page.bringToFront` で前面に出し、15 秒返らなければ理由を出して終わる。それでも撮れないときは `win/fg.ps1` で前面に出すか、`win/screencap.ps1` で OS の画面から撮る

サイトの画像は幅 1920 に縮めるので、最大化して撮っても載る大きさは変わらない。ビューアーの既定の大きさ（1280×800）で撮ると、部品が相対的に大きく写って見やすい。

256MB を超える画像は、ビューアーが縮小版（L サイズ）を表示し、上部に注意書きが出る（本体の T171）。撮影用の素材には使わない。

「各画面の説明」のビューアーは `open-archive.json` で書庫を開いてから `recipes/viewer/screen-guide.js`（見開き・右パネル・タイトルバーを出し、各部品の位置を % で返す）で撮る。タイトルバーはルート要素（`#viewer-root`）の `mousemove` で上端 60px 以内のときだけ出る。`open-archive.json` はタブの検索を `type:archive` にするので、撮り終わったら戻す。
閉じるのは `drive.mjs invoke "plugin:window|close" '{"label":"viewer"}'`。

### Skin

Skin タブの中は `"frame":"skin"` を付けた `/eval` で触る。ステータスバーの件数は Skin が決める（本体の T168 以降。Cinema のホームは件数を出さない）。

## 3. WebP にしてサイトへ

原本はリポジトリの直下の `screenshots-src/{home,features,hero,screens}/` に置く（`.gitignore` で Git には入れない。clone し直したときは付いてこないので、PC を移すときは手で写す）。

```bash
# features / home: 幅 1920・q84。変換後の原本は第 2 引数のフォルダへ退避される
python scripts/screenshots/towebp.py "screenshots-src/features" "screenshots-src/_originals/features"
# hero（カバーフロー）: 幅 1280・q80
python scripts/screenshots/mkhero.py "screenshots-src/hero" public/screenshots/hero hero skin-coverflow light-paper
```

できた `.webp` を `public/screenshots/{home,features,hero,screens}/` に置く。「各画面の説明」（`guide/screens.md`）の番号の位置は、ページの `<ScreenGuide :pins>` に画像に対する % で書く（レシピが返す各部品の位置から決める）。機能一覧への差し込みは `insert-shots.mjs` の `SPECS` に 1 行足して実行する（既存の `<Shots>` 行は消して入れ直すので、何度流してもよい）。

```bash
node scripts/screenshots/insert-shots.mjs
```

強調範囲（`mark`）と表示範囲（`focus`）は画像に対する % の `[x, y, w, h]`。枠は常に 16:10 なので、`focus` は `Shots.vue` が枠の比率に広げる。

## 4. 動画を撮る

トップの動きが売りの欄は動画で見せる（`<Shots>` の項目の `video`。`ShotMedia.vue`）。録り方は 2 つ。どちらも OS の画面から ffmpeg の ddagrab（Desktop Duplication API）で窓の範囲を 60 コマ/秒で取り込み、`screenshots-src/video/<名前>-raw.mp4`（ほぼ劣化なしの元）を作る。

| 録り方 | スクリプト | 使うとき |
|---|---|---|
| 自動操作 | `cdp-record.mjs <port> <urlの部分一致> <名前> <レシピ.mjs> --screen <窓の名前>` | 操作を `recipes/video/*.mjs` に書いて流す。矢印はページに描いて、レシピが動かす（OS のカーソルは映さない） |
| 手で操作 | `screen-record.mjs <窓の名前> <名前> --seconds 10 --delay 5` | 人が操作する。始めと終わりにビープ。本物のカーソルが映る |

窓の名前は `WhiteCanvas`（メイン）か `WhiteCanvas Viewer`（ビューアー）。窓の範囲は `win-rect.mjs` が見えている範囲から 3px 内側で取る（縁の線と外側を映さない）。
`--screen` を付けない `cdp-record.mjs` は CDP の画面の配信で録るが、窓の中が重いとコマが抜けてカクつくので使わない。

録った元から、サイトに置く WebM（VP9）・MP4（H.264）・最初の 1 枚（WebP）を `encode-video.mjs` で `public/screenshots/video/` に書き出す（`HomePage.vue` の `videoOf('<名前>')` がこの名前で読む）。

```bash
node scripts/screenshots/encode-video.mjs screenshots-src/video/search-raw.mp4 search --from 0.6 --fps 30 --width 1440 --crop 0,0,60,60 --hold 1
```

- `--from` / `--to`: 使う範囲（秒）。`--crop x,y,w,h`: 窓の一部だけ（% 。16:10 にすると枠に合う）。`--hold 秒`: 最後のコマを止める余韻
- 大きさは `--width`・`--webm-crf` / `--mp4-crf`・`--webm-maxrate` で調整する（細かく動く映像は crf だけだと WebM が MP4 より大きくなるので上限を付ける）。1 本はおよそ 0.5〜3MB
- 色の範囲は tv にそろえて書き出す（フルレンジの VP9 は Chrome がデコードに失敗する）
- VP9 は配布用の ffmpeg（LGPL 版）では作れないので、本体の `src-tauri/binaries/gyan-8.1.1/` の ffmpeg を使う（`WC_FFMPEG` で差し替えられる）

録るときの決まり:

- `--screen WhiteCanvas` の窓は、開発ビルド（`target\` の下の exe）の中でいちばん大きい窓を選ぶ（`win-rect.mjs`）。普段使いのアプリ（配布物の exe）が開いていても、そちらは拾わない。特定の窓にしたいときは `WC_WIN_PID` に pid を入れる
- 最初のコマが poster（最初の 1 枚。サムネイルのタブにも出る）になる。映したくない準備は、レシピの `prepare` に書く（録画の前に動く）
- くり返し再生で自然につながるよう、できるものは最初と最後のコマをそろえる（矢印を開始の位置に置き、最後にそこへ戻す。表示も同じ状態で終える）。そろえたものは `--hold` を付けない
- 画像の読み込みの途中（空の枠）が映らないよう、`prepare` で一度開いて読み込ませておく
- 一覧の上の帯（種類の絞り込み・表示の切り替え）は、下へスクロールすると隠れ、上へスクロールして位置が動いたときにだけ戻る。押すなら一度上へ動かしておく
- 動画は横長のものを使う。クイックフラグ（Pick / Reject の印）は映さないので、demo では無効にしてある
- 検索欄に検索構文ではない文字を入れたまま映さない。絞り込みは種類のボタン（「動画」など）か、候補から選んだピル（「tag: 動物」など）で行う

| レシピ | 録り方 | 窓 | 準備 | 書き出し |
|---|---|---|---|---|
| `sprite.mjs` | 自動 | ビューアー | `search-set.json`（`nature-002`）→ `open-viewer-by-name.json`（`{"__wcName":"nature-002.mp4"}`）で開く。スプライトは「細かい」で作っておく（作り直したらビューアーを開き直して読ませる）。`--screen "WhiteCanvas Viewer"` | `--from 0.5 --to 10.5 --fps 30 --width 1280 --webm-maxrate 1600k --mp4-crf 30` |
| `ai-chat.mjs` | 自動 | メイン | `search-set.json`（空）・AI チャットのパネルを開き、会話を消しておく（開いたタブが残っていれば閉じる）。「動物」はタグで引く（`animals-retag.json`）。「この条件を新しいタブで開く」で新しいタブが開き「tag: 動物」のピルになる（本体の T325。チャットのパネルは開いたまま） | 窓全体。終わりでモックの欄が戻るので `--to` で切り（2026-12-02 は 15.0 秒）`--fps 30 --hold 1` |
| `fast.mjs` | 自動 | メイン | `search-set.json`（`path:Pictures`）・`masonry-columns.json`（7 列）・パネルを閉じる。飛んだ先の「空の枠 → 読み込み」を見せるので、アプリを起動し直した直後に録る | `--width 1440 --webm-crf 40 --webm-maxrate 1800k --mp4-crf 30`（つながるので余韻なし） |
| `search.mjs` | 自動 | メイン | ライブラリのタブ（`prepare` で検索を外す） | `--crop 0,0,60,60 --width 1440 --hold 1` |
| `tabs.mjs` | 自動 | メイン | `tabs-setup.json`（ライブラリ = 動物・新しいタブ = 動画だけ） | `--crop 0,0,62,62 --width 1440`（つながるので余韻なし） |
| `thumbs.mjs` | 自動 | メイン | 右パネルを閉じる（`prepare` で検索を外し、グリッド・上の帯を出す） | 窓全体（つながるので余韻なし） |
| `hover.mjs` | 自動 | メイン | `video-only.json`（`{"__wcView":0}`。「動画」のボタンで動画だけ・グリッド）・パネルを閉じる。設定「マウスを乗せたときの動き」は既定（プレビュー） | `--crop 20,8,62,62 --width 1440 --webm-crf 42 --webm-maxrate 1200k --mp4-crf 29`（つながるので余韻なし） |
| `contact-sheet.mjs` | 自動 | メイン | `search-set.json`（`type:video`）→ `library-state.json` で `Artemis III …`（2 分を超える NASA の動画）を選んで右パネルを開く。`contact-sheet-9.json` で 9 枚にしておく | `--crop 54,8,46,46 --width 1280 --hold 1` |
| `skin-coverflow.mjs` / `skin-cinema.mjs` / `skin-archive.mjs` | 自動 | メイン | `switch-tab.json` で Skin のタブへ。Skin が外れていたら `skin-apply.json`（`__wcSkinName`）。Cinema は棚の先頭の動画のコンタクトシートを 9 枚に | `--hold 1`（Cinema は `--width 1440 --webm-crf 42 --webm-maxrate 1300k --mp4-crf 31`） |

```bash
node scripts/screenshots/cdp-record.mjs 9333 localhost:1420/ search scripts/screenshots/recipes/video/search.mjs --screen WhiteCanvas
```

## 5. 片付け

```bash
node scripts/screenshots/drive.mjs quit
```

`taskkill` で止めると Vite が残ってポート 1420 を塞ぐ（本体の `npm run tauri dev` が失敗する）ので、必ず `quit` で止める。
本体の `default` プロファイルは実データ用。ドライバも `drive.mjs` も `default` では起動しない。
