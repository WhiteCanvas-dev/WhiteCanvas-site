<script setup>
import { withBase } from 'vitepress'
// AI のエージェント向けのファイル（public/extension-template/）。npm run sync-template が本体から写す
const tpl = (name) => withBase(`/extension-template/${name}`)
</script>

# AI で作る

Claude Code・Codex・Cursor などの AI のエージェントに、Extension・Skin を作らせる方法です。AI はコードを書くだけでなく、**動いている WhiteCanvas に入れ直し、Hook を送り、ログとデータベースを見て確かめる**ところまで自分で進めます。

あなたがアプリでするのは 2 つだけです。あとは AI に文を 1 つ貼れば、AI が準備を進めます。

[[toc]]

## 始め方 {#start}

### 1. 開発用のプロファイルを開く {#profile}

AI は、入れ直しや Hook の送信で、プロファイルのデータを書き換えることがあります。**ふだん使っているライブラリとは別のプロファイル**で試してください。

- 設定 → プロファイル で「**+ 新規プロファイル**」を押し、名前の下の「**開発用のプロファイルとして作る**」に印を付けて作り、そのプロファイルに切り替えます。
- 試すためのファイルだけを入れたフォルダを、ソースに登録しておきます。
- 今のプロファイルを開発用にするときは、設定 → MCP サーバー の「**Extension を作る（開発者向け）**」タブで「**開発用にする**」を押します（メディアの件数を見せて確かめます）。

### 2. 開発者向けの MCP をオンにして、AI に渡す文をコピーする {#mcp-dev}

設定 → MCP サーバー の「**Extension を作る（開発者向け）**」タブを開き（開発用のプロファイルでは最初からこちらが開きます）、「**開発者向けの MCP を有効にする**」をオンにして保存します。待ち受けが始まると「**AI に渡す文（おすすめ）**」が出るので、「**AI に渡す文をコピー**」を押します。

<!-- shot: features/settings-mcp-dev.webp（未撮影） — 設定 → MCP サーバー の「Extension を作る（開発者向け）」タブ。「AI に渡す文（おすすめ）」の枠が見える所。トークンは隠す -->

### 3. AI に貼る {#paste}

AI のクライアント（Claude Code など）を開き、コピーした文を貼ります。AI は次を進めます。

1. Extension のフォルダをどこに作るかを、あなたに尋ねる。別の場所にするなら、AI がフォルダを作り、そのフォルダで開き直して文を貼り直すように頼みます（MCP の登録はフォルダごとのため）
2. 開発者向けの MCP を登録する（Claude Code なら `claude mcp add …` を実行）
3. つながったことと、プロファイルの状態を確かめる（開発用のプロファイルでなければ止まって知らせる。プロファイルの名前とメディアの件数を見せる）
4. DevTools の Extension が入っていなければ、入れるかを尋ねる（入れてよいと答えると AI が入れる）
5. フォルダに [`AGENTS.md`](#agents-md) を置く（WhiteCanvas の Extension の決まりと、試し方が書いてある）
6. 何を作りたいかを、あなたに尋ねる

あとは作りたいものを伝えるだけです。例:

> 右クリックで選んだ画像に「確認済み」のメタデータを付け、`checked:yes` で検索できる Extension を作って。

::: tip 会話を開き直すように言われたら
Claude Code では、登録した MCP がその会話ですぐには使えないことがあります。AI に言われたら会話を開き直し、「続けて」と伝えてください。
:::

::: warning 文にはトークンが入っています
AI に渡す文には、開発者向けの MCP のトークンが入っています。ほかの人に渡さないでください。漏れたら設定 → MCP サーバー の「再生成」で無効にできます。
:::

## AI がしていること {#loop}

AI は `AGENTS.md` に従って、次をくり返します。

1. コードを書く（Native があればビルドする）
2. `reinstall_extension` で入れ直し、返ってきた警告・エラーを直す
3. `fire_hook` で Hook を送るか、あなたに操作を頼む（ファイルを選ぶ・右クリックのメニューを押すなど。選んだファイルは `get_selection` で AI に伝わる）
4. `get_logs` で、ハンドラの結果・エラー・`console.log` を見る
5. `get_media_detail`・`query_db`・`get_storage` で、書いた値を確かめる

画面を見たり押したりする必要が出たときは、AI が[画面の操作](#ui)を入れてよいかをあなたに尋ねます。入れてよいと答えると、AI はアプリを閉じるようあなたに頼み、リモートデバッグを付けて起動し直し、ブラウザを操作する MCP を自分で登録します。使い終わったら、付けずに起動し直してかまいません。

---

以下は、AI が使っている仕組みの解説です。始めるだけなら読まなくてかまいません。

## 開発者向けの MCP {#about-mcp-dev}

ふつうの [MCP サーバー](/guide/more-features#mcp-server)と同じポートの `/mcp/dev` で待ち受ける、Extension を作るための窓口です。[DevTools](/develop/dev-extensions#devtools) でできることを、AI が呼べる形で出しています。

- **開発用の印のあるプロファイルでだけ**開きます。
- トークン・オン / オフ・書き込みの許可は、ふつうの MCP サーバー（`/mcp`）と**別**です。
- 「書き込みを許可する」をオフにすると、ログ・DB・設定を読むだけになります（DevTools を入れる・入れ直し・Hook の送信・設定と storage の変更はできません）。
- オンの間は、DevTools の Extension が無くても本体がログを貯めます。[DevTools](/develop/dev-extensions#devtools) を入れると、同じログ・DB・入れ直しを DevTools の窓でも見られます（AI が入れるかを尋ねます）。
- 接続はこの PC の中（`127.0.0.1`）だけです。
- 手で登録するときは、同じ欄の「Claude Code（ターミナルで実行）」のコマンドを使います。

```bash
claude mcp add --transport http whitecanvas-dev http://127.0.0.1:38451/mcp/dev --header "Authorization: Bearer <トークン>"
```

### 使えるツール {#tools}

| ツール | できること |
|---|---|
| `get_status` | 本体の版・開いているプロファイル（名前・開発用の印・メディアの件数）・書き込みの許可・DevTools が入っているか・画面の操作の状態。AI は最初に呼ぶ |
| `install_devtools` | DevTools の Extension を公式の一覧から入れる（「探す」と同じ確かめをする）。入れられるのは DevTools だけ。AI はあなたに尋ねてから呼ぶ |
| `reinstall_extension` | ソースのフォルダ（`manifest.json` のあるフォルダ）から入れ直し、読み直す。警告（知らない権限・実行ファイルが無いなど）とエラー（JS の読み込み・起動）を返す。[Dev Installer](/develop/dev-extensions#dev-installer) と同じ |
| `list_extensions` / `get_extension` | 入っている Extension の一覧。1 つの設定・storage のキー・メタデータの件数 |
| `get_logs` / `clear_logs` | Hook の発火（ハンドラごとの結果・エラー・時間）・API の呼び出し・コンソールの出力・断られた呼び出し。前の結果の `nextSeq` を `since_seq` に渡すと、新しい分だけ読める |
| `list_hooks` / `fire_hook` | どの Hook をどの Extension が受けているか。好きな payload で Hook を送る（ハンドラは本当に動く） |
| `list_tables` / `query_db` | データベース（SQLite）を読み取り専用で引く。書き込みの SQL は流せない |
| `get_selection` / `get_media_detail` | アプリで選んでいるメディア。1 件の記録・メタデータ・タグ・キャッシュのファイル |
| `set_extension_settings` / `get_storage` / `set_storage` / `delete_storage` | 設定を変える（Extension に `settings-changed` が届く）・`app.storage` の値を読む / 書く / 消す |

`query_db` は、ふつうの MCP サーバーで絞った「公開するソース」「AI に見せないタグ」に関係なく、データベース全体を読めます。開発用のプロファイルに限っているのはこのためです。

## AGENTS.md {#agents-md}

AI のエージェントがフォルダを開いたときに最初に読む覚え書きです。WhiteCanvas 用のもの（英語）を用意しています。AI に渡す文に従って AI が自分で置くので、ふつうは手で置かなくてかまいません。

書いてあること:

- WhiteCanvas の Extension の種類と、API の名前を推測せずに [llms-develop.txt](#docs) を読むこと
- 守る決まり（manifest の `version`・`permissions`・`hooks`・`minAppVersion`、翻訳、内部用のメタデータのキーは `_` から、重い Hook は `workerHooks` に、利用者のファイルに触らない、Native は自分でビルドする）
- `.wce` の作り方と Release の手順（タグを push する前にあなたに確かめる）
- 開発者向けの MCP で入れ直して確かめる手順

| ファイル | 役割 |
|---|---|
| <a :href="tpl('AGENTS.md')" download="AGENTS.md">AGENTS.md</a> | AI のエージェント向けの覚え書き。リポジトリの直下が Extension のフォルダ（`manifest.json` がある所）の形に合わせて書いてある |
| <a :href="tpl('CLAUDE.md')" download="CLAUDE.md">CLAUDE.md</a> | `@AGENTS.md` の 1 行だけ。Claude Code はこのファイルを読むので、ここから `AGENTS.md` を読み込ませる |

- [WhiteCanvas-samples](https://github.com/WhiteCanvas-dev/WhiteCanvas-samples) の直下にも `AGENTS.md` があります（サンプルを写して始めるとき）。
- `AGENTS.md`・`CLAUDE.md` は `.wce` に入りません（[`.wce` に入れないもの](/develop/local#wceignore)）。自分の Extension に合わせて書き足してかまいません（ビルドのコマンド・試すときの注意など）。

::: details AGENTS.md の中身

<<< @/public/extension-template/AGENTS.md{md}

:::

## 画面の操作（リモートデバッグ） {#ui}

開発者向けの MCP は画面を見られません。画面を見せる・押させるときは、起動オプション `--dev-remote-debug` でアプリを起動し、ブラウザを操作する MCP（Chrome DevTools の MCP・Playwright の MCP）をそのポートにつなぎます。WhiteCanvas の画面は WebView2（Chromium）なので、ブラウザと同じ方法で操作できます。AI に渡す文に起動と登録のコマンドが入っているので、ふつうは AI が入れてよいかを尋ねてから自分で進めます。以下は手で入れるときの説明です。

```powershell
& "<WhiteCanvas のフォルダ>\white-canvas.exe" --profile "<開発用のプロファイル>" --dev-remote-debug=9222
```

```bash
# Chrome DevTools の MCP
claude mcp add whitecanvas-ui -- cmd /c npx -y chrome-devtools-mcp@latest --browserUrl http://127.0.0.1:9222 --usageStatistics=false
# Playwright の MCP
claude mcp add whitecanvas-ui -- cmd /c npx -y @playwright/mcp@latest --cdp-endpoint http://127.0.0.1:9222
```

- 設定 → MCP サーバー の「Extension を作る（開発者向け）」タブの「**画面の操作（リモートデバッグ）**」に、今の状態と、この PC の exe とプロファイルを入れたコマンドが出ます。
- ポートは `--dev-remote-debug=<ポート>` で変えられます（1024〜65535。書かなければ 9222）。
- **開発用のプロファイルでだけ開きます**。印の無いプロファイルで付けたときは、開かずにふだんどおり起動して通知します。開いたときも通知します。
- ポートが開いている間は、この PC のほかのプログラムからもアプリを操作できます。使い終わったら付けずに起動し直してください。
- 窓ごとにページが分かれます（メインの窓と、ビューアーの窓（URL に `?viewer=1`））。Skin と Extension のページは、メインの窓の中の iframe です。
- Playwright の MCP は、タブを選ぶ前に一覧を 1 回取ってください（取らないと「Tab 1 not found」になります）。

## 文書を読ませる {#docs}

AI が API の名前や Hook の payload を推測で書かないように、`AGENTS.md` は次の文書を読むように書いています。

- <a href="/WhiteCanvas-site/llms-develop.txt">llms-develop.txt</a>：開発とリファレンスのページを 1 つにまとめたもの（約 30 万文字）
- <a href="/WhiteCanvas-site/llms.txt">llms.txt</a>：ページの一覧。各ページの URL の `.html` を `.md` に変えると、そのページだけを Markdown で読めます

ほかのファイルは [Extension 開発の「AI に読ませる」](/develop/#for-ai) を見てください。

## 関連ページ

- [開発用 Extension](/develop/dev-extensions) — DevTools と Dev Installer（同じことを画面で行う）
- [手元で動かす](/develop/local) — 入れ方・入れ直し方・`.wce` の作り方
- [配布する](/develop/distribute) — 一覧に載せる・Release のワークフロー
- [そのほかの機能の「MCP サーバー」](/guide/more-features#mcp-server) — ライブラリを AI から使う、ふつうの MCP サーバー
