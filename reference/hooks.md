---
description: WhiteCanvas の Extension が購読できる Hook の一覧
pageClass: catalog-page
aside: false
---

# Hook 一覧

コアが発火し、Extension が購読できる Hook の一覧です。行を開くと、ペイロード・戻り値でできること・購読している同梱 Extension を確認できます。

Hook の登録方法・実行順序・タイムアウトなどの仕組みは [Hook の仕組み](/develop/hooks) を参照してください。

::: info プレビュー
開発中の API のため、変更される可能性があります。
:::

<ExtensionApiCatalog mode="hook" />

<!-- llm-catalog:start（scripts/gen-llm-catalog.mjs が書く。手で直さない） -->
<llm-only>

## Hook の一覧（AI 向け）

### `app-started`（アプリ）

- payload: {}

起動時と、その Extension の有効化・インストール直後に発火。初期化処理の起点。

### `app-quit`（アプリ）

- payload: {}

アプリ終了時。保存・後片付け（最大 5 秒待つ）。

### `media-indexed`（取り込み）

- payload: { mediaId, mediaType, isVirtual?, pngChunks? }

新しいメディアが登録されたとき。メタデータ抽出 Extension の起点。

### `media-import-tag`（取り込み）

- payload: { mediaId, mediaType }
- 戻り値: { tags: [...] } を返すとコアが付与

取り込み時のタグ付与フェーズ（スキャン経路のみ）。

### `media-updated`（メディア）

- payload: { mediaId, changed: string[], ... }（一括の評価では mediaId の代わりに mediaIds: string[]）

評価・メモ・閲覧記録が変わったとき。一覧でたくさん選んで評価を付けたときは、コアが最大 1,000 件ずつまとめて進め、その回ごとに 1 回だけ届く。対象が 1 件なら `mediaId`、2 件以上なら `mediaIds`（`mediaId` は入らない）なので、`payload.mediaIds ?? [payload.mediaId]` のように両方を読む。

### `media-deleted`（メディア）

- payload: { mediaIds, permanent }

メディア削除後。キャッシュの後片付けに使う。

### `media-moved`（メディア）

- payload: { mediaId, oldPath, newPath }

ファイルの移動・リネーム後。`app.media.replaceFile` で拡張子が変わったときも届く。

### `tag-assign-pre`（タグ）

- payload: { mediaId, tagId, tagName, source, assignedBy }（一括のタグ付けでは mediaId の代わりに mediaIds: string[]）
- 戻り値: false で付与を拒否

タグ付与の直前。無視リストなどで止められる。一覧でたくさん選んでタグを付けたときは、コアが最大 1,000 件ずつまとめて進め、その回ごとに 1 回だけ届く。対象が 1 件なら `mediaId`、2 件以上なら `mediaIds`（`mediaId` は入らない）。`false` を返すと、その回のメディアすべてにそのタグを付けない。

### `tag-list-filter`（タグ）

- payload: { candidates }
- 戻り値: { candidates } で候補を差し替え

タグ候補一覧を加工する。

### `selection-changed`（UI）

- payload: { mediaIds }

一覧での選択が変わったとき。

### `media-focused`（UI）

- payload: { mediaId, source?: 'panel' | 'viewer' }

右パネル・ビューアーで 1 件に注目が移ったとき。プレビューオーバーレイの描画起点。

### `metadata-panel`（UI）

- payload: { mediaId, mediaType }
- 戻り値: { html } か { fields: [{ key, value, isHtml? }] } を返すと自分の欄に出る。出すものが無ければ null

右パネル・ビューアーの詳細パネルがメディアの情報を取るたびに発火（Skin の `api.media.getMetadata` でも）。保存済みのデータから作り直せる表示は、`app.metadata.set` で 1 枚ごとに保存せず、ここで組み立てて返す。購読している Extension すべてに同時に送り、待つのは全体で 3 秒まで。開くたびに呼ばれるので、ファイルの読み取りや通信はしない。

### `panel-action`（UI）

- payload: { panelId, action, nodeId, filterValue, label, inputs, dataset }

サイドパネル HTML の `[data-action]` 操作と、`data-context-menu` のメニューで選んだ項目。`dataset` は押した要素の `data-*` すべて（camelCase）。

### `preview-action`（UI）

- payload: { extensionId, action, nodeId, filterValue, label }

右パネル HTML（setPreview / ext_panels）の `[data-action]` 操作。

### `modal-action`（UI）

- payload: { extensionId, action, nodeId, inputs }

モーダル HTML の `[data-action]` 操作。

### `modal-closed`（UI）

- payload: { extensionId, page, reason: 'backdrop' | 'close-button' | 'escape' }

`app.ui.showModal({ page })` で開いたページのモーダルを、利用者が閉じたとき（開いた Extension にだけ届く）。`reason` は `backdrop`（背景のクリック）/ `close-button`（✕）/ `escape`（Esc）。`app.ui.closeModal()` / `wcPage.close()` で閉じたときと、HTML のモーダルでは届かない。選ぶ用途のモーダルで、結果を待っている側の後始末に使う。

### `viewer-open`（ビューアー）

- payload: { mediaId, itemIds, currentIndex }
- 戻り値: false で内蔵ビューアーを開かない

ビューアーを開く直前。独自ビューアーへの差し替えに使う。

### `viewer-opened`（ビューアー）

- payload: { mediaId }

ビューアーでメディアを開いたとき。

### `library-added`（ライブラリ）

- payload: { libraryId, path }

ソースを登録したとき。

### `library-removed`（ライブラリ）

- payload: { libraryId }

ソースを削除したとき。

### `library-scan-completed`（ライブラリ）

- payload: { libraryId, added, removed, folder? }

スキャン完了後。フォルダ単位のスキャン（`app.source.scan` の `folder`）なら `folder` が入る。

### `library-changed`（ライブラリ）

- payload: { reason? }

追加・削除・スキャン完了・ファイル監視での変化をまとめた変化通知。ソースの並べ替え（設定 → ソース のドラッグ）では `reason: "sources-reordered"` で届く（中身は変わらないので、`app.source.list()` だけを読み直せばよい）。

### `thumb-generated`（サムネイル）

- payload: { mediaId, mediaType, durationMs }

サムネイルが 1 件生成されたとき。後続生成の起点。

### `sprite-video:generate`（サムネイル）

- payload: { mediaId, fromQueue }
- 戻り値: { paused?, ok?, error?, code? }

スプライトキューが生成を依頼するとき。失敗したら `{ ok: false, error, code }` を返す（`code` はキューモニターのエラータブに表示言語で出る理由のコード。省くとコアが `error` の文面から決める）。

### `contact-sheet:generate`（サムネイル）

- payload: { mediaId, fromQueue }
- 戻り値: { paused?, ok?, error?, code? }

コンタクトシートキューが生成を依頼するとき。失敗時の返し方は `sprite-video:generate` と同じ。

### `contact-sheet:generated`（サムネイル）

- payload: { mediaId }

コンタクトシートキューが 1 件を作り終えたとき（キューは待たずに次へ進む）。生成を作業用スレッド（manifest の `workerHooks`）で動かす Extension が、本体のスレッドで結果を画面に出し直すのに使う。

### `web-bookmark:registered`（Web ブックマーク）

- payload: { mediaId, sourceUrl }

Web ブックマーク登録直後。サイト固有情報の取得起点。

### `web-bookmark:thumbnail-fallback`（Web ブックマーク）

- payload: { sourceUrl }
- 戻り値: { candidates: string[] } | null

OGP 画像が取れないとき、サムネイル候補 URL を返す。

### `web-bookmark:title`（Web ブックマーク）

- payload: { sourceUrl, pageTitle }
- 戻り値: { title: string } | null

ブックマークの名前をアダプターが決める（収集型）。登録の画面と、`app.webBookmark.refetchMeta`（`opts.title` を渡さなかったとき）から呼ばれる。`pageTitle` は、ページの名前に `registerSite` の `titlePatterns` を当てたもの。自分のサイトの URL なら正しい名前を返し、対象外の URL には `null` を返す。最初に返った名前が使われ、どのアダプターも返さなければページの名前のままになる。`refetchMeta` を自分で呼ぶアダプターは、この Hook ではなく `opts.title` で名前を渡す（呼んでいる間、そのアダプターは Hook に答えられず、待たされるため）。

### `settings-changed`（Extension）

- payload: { extensionId }

自分の設定が保存されたとき（自分にだけ届く）。

### `ffmpeg-job-progress`（Extension）

- payload: { jobId, outTimeMs, progressPct, speed, meta }

`app.ffmpeg.start` で裏で動かしている ffmpeg の進み具合（起動した Extension にだけ届く。1 秒に 1 回まで）。`progressPct` は `durationMs` を渡したときだけ 0〜1、無ければ null。

### `ffmpeg-job-done`（Extension）

- payload: { jobId, ok, canceled, exitCode, error, meta }

`app.ffmpeg.start` の ffmpeg が終わった・止められた・失敗したとき（起動した Extension にだけ届く）。`error` は標準エラーの末尾（止めたときは `"canceled"`）。進み具合より後に届く。

### `timer`（Extension）

- payload: { id, meta }

`app.timer.after(ms, meta?)` で頼んだ時刻が来たとき（頼んだ Extension にだけ届く）。`meta` は頼んだときの値のまま。Extension を無効にした・消した・JS を読み込み直した・アプリを終えたときに待っていた時計は捨てられ、届かない。

### `locale-changed`（Extension）

- payload: { locale }

表示言語が切り替わったとき。

</llm-only>
<!-- llm-catalog:end -->
