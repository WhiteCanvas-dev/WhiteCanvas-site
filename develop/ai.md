<script setup>
import { withBase } from 'vitepress'
// AI のエージェント向けのファイル（public/extension-template/）。npm run sync-template が本体から写す
const tpl = (name) => withBase(`/extension-template/${name}`)
</script>

# AI で作る

Claude Code・Codex・Cursor などの AI のエージェントに、Extension・Skin を作らせる方法です。AI がコードを書くだけでなく、**動いている WhiteCanvas に入れ直し、Hook を送り、ログとデータベースを見て確かめる**ところまで任せられます。

[[toc]]

## 全体の流れ {#flow}

| | すること | 誰が |
|---|---|---|
| 1 | 開発用のプロファイルを作り、DevTools を入れる | あなた（最初の 1 回） |
| 2 | 開発者向けの MCP を有効にし、AI のクライアントに登録する | あなた（最初の 1 回） |
| 3 | `AGENTS.md` を置いたフォルダで、AI に作りたいものを伝える | あなた |
| 4 | 書く → 入れ直す → Hook を送る / 操作してもらう → ログと DB を見る、をくり返す | AI |
| 5 | 画面を見せたいときは、リモートデバッグを付けて起動する（任意） | あなた |

## 1. 開発用のプロファイルを用意する {#profile}

AI は、入れ直しや Hook の送信で、プロファイルのデータを書き換えることがあります。**ふだん使っているライブラリとは別のプロファイル**で試してください。

- 設定 → プロファイル で「**開発用のプロファイルとして作る**」に印を付けて作り、そのプロファイルを開きます。
- 今のプロファイルを開発用にするときは、設定 → MCP サーバー の「**開発用にする**」を押します（メディアの件数を見せて確かめます）。
- 開発者向けの MCP と、下のリモートデバッグは、**この印のあるプロファイルでだけ**動きます。
- 試すためのファイルだけを入れたフォルダを、ソースに登録しておきます。

あわせて [WhiteCanvas DevTools](/develop/dev-extensions#devtools) を入れて有効にします（Extension → 探す）。開発者向けの MCP は、DevTools が有効な間だけ応えます（ログを貯めるのが DevTools のため）。

## 2. 開発者向けの MCP を登録する {#mcp-dev}

設定 → MCP サーバー の「**開発者向けの MCP**」で「開発者向けの MCP を有効にする」をオンにして保存すると、ふつうの MCP サーバーと同じポートの `/mcp/dev` で待ち受けます。そこに出る登録のコマンドをコピーして実行します（Claude Code の例）。

```bash
claude mcp add --transport http whitecanvas-dev http://127.0.0.1:38451/mcp/dev --header "Authorization: Bearer <トークン>"
```

- トークン・オン / オフ・書き込みの許可は、ふつうの MCP サーバー（`/mcp`）と**別**です。
- 「書き込みを許可する」をオフにすると、ログ・DB・設定を読むだけになります（入れ直し・Hook の送信・設定と storage の変更はできません）。
- 接続はこの PC の中（`127.0.0.1`）だけです。トークンが漏れたら「再生成」で無効にします。

### 使えるツール {#tools}

DevTools でできることを、AI が呼べる形で出しています。

| ツール | できること |
|---|---|
| `reinstall_extension` | ソースのフォルダ（`manifest.json` のあるフォルダ）から入れ直し、読み直す。警告（知らない権限・実行ファイルが無いなど）とエラー（JS の読み込み・起動）を返す。[Dev Installer](/develop/dev-extensions#dev-installer) と同じ |
| `list_extensions` / `get_extension` | 入っている Extension の一覧。1 つの設定・storage のキー・メタデータの件数 |
| `get_logs` / `clear_logs` | Hook の発火（ハンドラごとの結果・エラー・時間）・API の呼び出し・コンソールの出力・断られた呼び出し。前の結果の `nextSeq` を `since_seq` に渡すと、新しい分だけ読める |
| `list_hooks` / `fire_hook` | どの Hook をどの Extension が受けているか。好きな payload で Hook を送る（ハンドラは本当に動く） |
| `list_tables` / `query_db` | データベース（SQLite）を読み取り専用で引く。書き込みの SQL は流せない |
| `get_selection` / `get_media_detail` | アプリで選んでいるメディア。1 件の記録・メタデータ・タグ・キャッシュのファイル |
| `set_extension_settings` / `get_storage` / `set_storage` / `delete_storage` | 設定を変える（Extension に `settings-changed` が届く）・`app.storage` の値を読む / 書く / 消す |

`query_db` は、ふつうの MCP サーバーで絞った「公開するソース」「AI に見せないタグ」に関係なく、データベース全体を読めます。開発用のプロファイルに限っているのはこのためです。

## 3. AGENTS.md を置く {#agents-md}

`AGENTS.md` は、AI のエージェントがフォルダを開いたときに最初に読む覚え書きです。WhiteCanvas 用のもの（英語）を用意しています。

- WhiteCanvas の Extension の種類と、API の名前を推測せずに [llms-develop.txt](#docs) を読むこと
- 守る決まり（manifest の `version`・`permissions`・`hooks`・`minAppVersion`、翻訳、内部用のメタデータのキーは `_` から、重い Hook は `workerHooks` に、利用者のファイルに触らない、Native は自分でビルドする）
- `.wce` の作り方と Release の手順（タグを push する前にあなたに確かめる）
- 上の MCP で入れ直して確かめる手順

置き方:

- **新しく作るとき**は、[WhiteCanvas-samples](https://github.com/WhiteCanvas-dev/WhiteCanvas-samples) を使うのが早道です。直下に `AGENTS.md` があり、サンプル（`hello-ext`・`hello-native`・`skin-hello`）を写して始められます。
- **自分のリポジトリに足すとき**は、下の 2 つのファイルをリポジトリの直下に置きます。リポジトリの直下が Extension のフォルダ（`manifest.json` がある所）の形に合わせて書いてあります。

| ファイル | 役割 |
|---|---|
| <a :href="tpl('AGENTS.md')" download="AGENTS.md">AGENTS.md</a> | AI のエージェント向けの覚え書き |
| <a :href="tpl('CLAUDE.md')" download="CLAUDE.md">CLAUDE.md</a> | `@AGENTS.md` の 1 行だけ。Claude Code はこのファイルを読むので、ここから `AGENTS.md` を読み込ませる |

```bash
curl.exe -fsSL -o AGENTS.md https://whitecanvas-dev.github.io/WhiteCanvas-site/extension-template/AGENTS.md -o CLAUDE.md https://whitecanvas-dev.github.io/WhiteCanvas-site/extension-template/CLAUDE.md
```

`AGENTS.md`・`CLAUDE.md` は `.wce` に入りません（[`.wce` に入れないもの](/develop/local#wceignore)）。中身は自分の Extension に合わせて書き足してかまいません（ビルドのコマンド・試すときの注意など）。

::: details AGENTS.md の中身

<<< @/public/extension-template/AGENTS.md{md}

:::

## 4. AI に作ってもらう {#loop}

AI のクライアントをそのフォルダで開き、作りたいものを伝えます。例:

> 右クリックで選んだ画像に「確認済み」のメタデータを付け、`checked:yes` で検索できる Extension を作って。開発者向けの MCP で入れ直して、動くことを確かめて。

AI は次をくり返します。

1. コードを書く（Native があればビルドする）
2. `reinstall_extension` で入れ直し、返ってきた警告・エラーを直す
3. `get_logs` で `nextSeq` を覚える
4. `fire_hook` で Hook を送るか、あなたに操作を頼む（ファイルを選ぶ・右クリックのメニューを押すなど）
5. `get_logs`（`since_seq`・`extension_id`）で、ハンドラの結果・エラー・`console.log` を見る
6. `get_media_detail`・`query_db`・`get_storage` で、書いた値を確かめる

右クリックのメニューなど、AI が直に押せない操作は、AI があなたに頼みます。選んだファイルは `get_selection` で AI に伝わります。画面も AI に操作させたいときは、次の「画面を見せる」を使います。

## 5. 画面を見せる（任意） {#ui}

開発者向けの MCP は画面を見られません。画面を見せる・押させるときは、起動オプション `--dev-remote-debug` でアプリを起動し、ブラウザを操作する MCP（Chrome DevTools の MCP・Playwright の MCP）をそのポートにつなぎます。WhiteCanvas の画面は WebView2（Chromium）なので、ブラウザと同じ方法で操作できます。

```powershell
& "<WhiteCanvas のフォルダ>\white-canvas.exe" --profile "<開発用のプロファイル>" --dev-remote-debug=9222
```

```bash
# Chrome DevTools の MCP
claude mcp add whitecanvas-ui -- cmd /c npx -y chrome-devtools-mcp@latest --browserUrl http://127.0.0.1:9222 --usageStatistics=false
# Playwright の MCP
claude mcp add whitecanvas-ui -- cmd /c npx -y @playwright/mcp@latest --cdp-endpoint http://127.0.0.1:9222
```

- 設定 → MCP サーバー の「**画面の操作（リモートデバッグ）**」に、今の状態と、この PC の exe とプロファイルを入れたコマンドが出ます。
- ポートは `--dev-remote-debug=<ポート>` で変えられます（1024〜65535。書かなければ 9222）。
- **開発用のプロファイルでだけ開きます**。印の無いプロファイルで付けたときは、開かずにふだんどおり起動して通知します。開いたときも通知します。
- ポートが開いている間は、この PC のほかのプログラムからもアプリを操作できます。使い終わったら付けずに起動し直してください。
- 窓ごとにページが分かれます（メインの窓と、ビューアーの窓（URL に `?viewer=1`））。Skin と Extension のページは、メインの窓の中の iframe です。
- Playwright の MCP は、タブを選ぶ前に一覧を 1 回取ってください（取らないと「Tab 1 not found」になります）。

## 文書を読ませる {#docs}

AI が API の名前や Hook の payload を推測で書かないように、文書を渡します。`AGENTS.md` にも同じことを書いています。

- <a href="/WhiteCanvas-site/llms-develop.txt">llms-develop.txt</a>：開発とリファレンスのページを 1 つにまとめたもの（約 30 万文字）
- <a href="/WhiteCanvas-site/llms.txt">llms.txt</a>：ページの一覧。各ページの URL の `.html` を `.md` に変えると、そのページだけを Markdown で読めます

ほかのファイルは [Extension 開発の「AI に読ませる」](/develop/#for-ai) を見てください。

## 関連ページ

- [開発用 Extension](/develop/dev-extensions) — DevTools と Dev Installer（同じことを画面で行う）
- [手元で動かす](/develop/local) — 入れ方・入れ直し方・`.wce` の作り方
- [配布する](/develop/distribute) — 一覧に載せる・Release のワークフロー
- [そのほかの機能の「MCP サーバー」](/guide/more-features#mcp-server) — ライブラリを AI から使う、ふつうの MCP サーバー
