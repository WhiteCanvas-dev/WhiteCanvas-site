<script setup>
import { withBase } from 'vitepress'
// 一覧に載せるためのファイル（public/extension-template/）。npm run sync-template が本体から写す
const tpl = (name) => withBase(`/extension-template/${name}`)
</script>

# 配布する

作った Extension・Skin を、ほかの人に使ってもらう方法です。手元で動かすまでは [手元で動かす](/develop/local) を見てください。

## 配り方 {#ways}

配り方は 2 つあります。**ほかの人に使ってもらうなら、一覧に載せる方法を勧めます。**

| | [一覧に載せる](#publish)（推奨） | [手で配る](#manual) |
|---|---|---|
| 入れ方 | アプリの Extension 欄 →「**探す**」から、ボタン 1 つで入る | `.wce` をダウンロードして **ファイルから追加**、またはリポジトリの URL で **GitHub から追加** |
| 更新 | 新しい版を出すと、アプリに「**更新あり**」が出る | GitHub から入れたものは「**更新あり**」が出る。ファイルで渡したものは使う人が入れ直す |
| 安全性 | ダウンロード後に SHA-256 を照合する。Native を含むものには印が出る | 照合しない。入れる前に、求める権限と Native を含むかの確認が出る |
| 対応する WhiteCanvas | 使う人の WhiteCanvas で動く版を、アプリが選ぶ | 使う人が選ぶ |
| あなたの手間 | 最初に 1 回だけ登録する。以後はタグを push するだけ | 版ごとに `.wce` を作って置く |

手で配る方法は、一覧に載せないもの（自分だけで使う・試してもらう・売る）に向いています。

## 一覧に載せる（推奨） {#publish}

作った Extension・Skin を、WhiteCanvas の Extension 欄 →「**探す**」に出す方法です。一覧（[WhiteCanvas-registry](https://github.com/WhiteCanvas-dev/WhiteCanvas-registry)）に**自分のリポジトリを 1 回だけ登録**すると、それからは自分のリポジトリで Release を作るだけで、新しい版が一覧に入ります。

公式の Extension も、すべて同じ手順で載せています（[実例](#examples)）。

### 載せられるもの {#publish-free}

一覧に載せるのは、**誰でも無料で入れて使える** Extension・Skin だけです。Release の `.wce` が、購入・ライセンスキー・定期の支払いなしで使えることが条件です。

- **よいもの**: 寄付・支援の案内、有料のサポート、外部のサービス（AI のサービスなど）を利用者自身のアカウントや API キーで使う機能
- **載せないもの**: 売っている Extension、作者からの購入が無いと動かない Extension

Extension・Skin を売ること自体は、[利用規約](/terms)で認めています。売るものは[手で配って](#manual)ください。

### 全体の流れ {#publish-flow}

| いつ | あなたがやること | 一覧がやること |
|------|----------------|--------------|
| 最初の 1 回 | 1. リポジトリを用意する<br>2. Release のワークフローを入れる<br>3. 最初の Release を作る<br>4. 登録の Issue を送る | 中身（リポジトリ・Release・`id`）を自動で確かめ、登録の PR を作る（管理者がマージ） |
| 版を出すたび | `version` を上げて、タグ `v<version>` を push する | 6 時間ごとに Release を見に行き、新しい版を取り込む |

一覧に手で書くのは**リポジトリの場所だけ**です。版・対応する WhiteCanvas のバージョン・ハッシュ・アイコン・README の場所は、一覧が `.wce` とリポジトリから読み取ります。

### 1. リポジトリを用意する {#repository}

1 つの Extension（Skin）につき 1 つの **GitHub の公開リポジトリ**を作り、**直下**に `manifest.json` を置きます。非公開のリポジトリは一覧から読めません。

中身は Extension の種類で変わります。作るものに合うタブを見てください。どれも、そのまま真似できる公式のリポジトリがあります。

::: code-group

```text [JS]
my-extension/
├── manifest.json            # 必須（直下）。"entry": "plugins/main.js"
├── plugins/main.js          # Extension の本体（JS）
├── locales/ja.json          # 翻訳（任意）
├── locales/en.json
└── （下の「どの種類にも共通」のファイル）
```

```text [Skin]
my-skin/
├── manifest.json            # 必須（直下）。"type": "skin"
├── skin/
│   ├── layout.html          # 画面の構成（テンプレート）
│   ├── setup/*.js           # 動き（ファイル名の順に読む）
│   └── styles/*.css         # 見た目
├── locales/ja.json          # 翻訳（任意）
├── locales/en.json
└── （下の「どの種類にも共通」のファイル）
```

```text [Native・Hybrid]
my-native-extension/
├── manifest.json            # 必須（直下）。"nativeEntry": { "windows": "bin/windows/plugin.exe" }
├── bin/windows/plugin.exe   # ビルドした実行ファイル（自分でビルドしてコミットする）
├── native/                  # 実行ファイルのソース（例: Rust の Cargo プロジェクト）
├── plugins/main.js          # Hybrid のときだけ（JS の部分）。"runtime": "hybrid"
├── .wceignore               # native と書く（ソースを .wce に入れない）
└── （下の「どの種類にも共通」のファイル）
```

```text [どの種類にも共通]
├── README.md                # 標準の README（アプリの詳細画面に出る）
├── README.ja.md             # ほかの言語（任意）
├── docs/screenshot.webp     # README の画像（任意）
├── .gitattributes           # 改行コードをそろえる（任意）
├── .gitignore               # （任意）
└── .github/
    ├── workflows/release.yml   # （2. で入れる）
    └── scripts/pack-wce.mjs    # （2. で入れる）
```

:::

| 種類 | `manifest.json` の要点 | 実例 |
|------|----------------------|------|
| JS | `"entry": "plugins/main.js"` | [WhiteCanvas-ext-quick-flag](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-quick-flag) |
| Skin | `"type": "skin"`。画面は `skin/` の中に置く（[Skin の作り方](/develop/skins)） | [WhiteCanvas-skin-coverflow](https://github.com/WhiteCanvas-dev/WhiteCanvas-skin-coverflow) |
| Native | `"runtime": "native"`・`"nativeEntry": { "windows": "bin/windows/plugin.exe" }` | [WhiteCanvas-ext-archive-7z](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-archive-7z) |
| Hybrid（JS + Native） | `"runtime": "hybrid"`・`"entry": { "js": "plugins/main.js" }`・`"nativeEntry"` | [WhiteCanvas-ext-wd.tagger](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-wd.tagger) |

どれを選ぶかは [Runtime（JS / Native / Hybrid）](/develop/runtimes) を見てください。

リポジトリの名前は自由です（公式は Extension が `WhiteCanvas-ext-<id>`、Skin が `WhiteCanvas-skin-<名前>`）。`manifest.json` の `id` は、**リポジトリの持ち主（GitHub のユーザー名か組織名）+ `.` + 名前** にします（例: リポジトリが `alice/photo-tagger` なら `alice.photo-tagger`）。GitHub の名前はほかの人と重ならないので、一覧の中を探さなくても、ほかの作者と重ならない `id` になります。大文字と小文字は区別しません（[manifest.json リファレンス](/reference/manifest)）。

::: warning `id` は公開した後に変えない
`id` は、インストール先・設定・保存データの置き場所や、ほかの Extension からの参照（`dependsOn` など）に使われます。変えると別の Extension として扱われ、使っている人の設定やデータが引き継がれません。
:::

::: tip Native・Hybrid の場合
Release のワークフローはビルドをしません。ビルドした実行ファイルを `bin/` に置いてコミットしてから版を出します（[実行ファイルをビルドする](/develop/local#native-build)）。`native/` のソースは `.wceignore` で外すのを勧めます。
:::

### 2. Release のワークフローを入れる {#workflow}

必須のファイルは 2 つです。どちらも**書き換えずにそのまま**使えます。

**コマンドで入れる（おすすめ）**

リポジトリの直下で、次の 1 行を実行します。PowerShell でも Git Bash でも同じです（Windows 10 以降に入っている `curl.exe` を使います。PowerShell では `curl` が別のコマンドの別名なので、`.exe` まで書きます）。すでにあるときは最新版に置き換わるので、更新にも使えます。

```bash
curl.exe -fsSL --create-dirs -o .github/workflows/release.yml https://whitecanvas-dev.github.io/WhiteCanvas-site/extension-template/release.yml -o .github/scripts/pack-wce.mjs https://whitecanvas-dev.github.io/WhiteCanvas-site/extension-template/pack-wce.mjs
```

**ZIP で入れる**

<a class="wc-download" :href="tpl('whitecanvas-extension-template.zip')" download>whitecanvas-extension-template.zip</a>

ダウンロードして、リポジトリの**直下**に展開します。`.github/` フォルダができます（`.` で始まるフォルダは、エクスプローラーでは隠れて見えないことがあります）。

| ファイル | 置く場所 | 役割 |
|---|---|---|
| <a :href="tpl('release.yml')" download="release.yml">release.yml</a> | `.github/workflows/release.yml` | タグ `v*` を push すると動き、`.wce` を作って Release に載せる |
| <a :href="tpl('pack-wce.mjs')" download="pack-wce.mjs">pack-wce.mjs</a> | `.github/scripts/pack-wce.mjs` | `.wce` を作るスクリプト。Node だけで動く（追加のパッケージ不要） |

::: details .github/workflows/release.yml の中身

<<< @/public/extension-template/release.yml{yaml}

:::

::: details .github/scripts/pack-wce.mjs の中身

<<< @/public/extension-template/pack-wce.mjs{js}

:::

ワークフローがやることは次のとおりです。

- `manifest.json` の `version` とタグを比べ、**違えば失敗**します（ラベルと中身が違う `.wce` を配らないため）。
- 同じ中身なら、いつ・どこで作っても**同じファイル**になります（ファイルの並びは名前順、日時は固定）。一覧はこのファイルの SHA-256 を載せ、アプリはダウンロード後に照合します。
- 使う Action（`actions/checkout`・`actions/setup-node`）は、タグではなくコミットで固定してあります。上げるときは、公式のリリースのコミットと右のコメントの版を一緒に書き換えます。

::: tip ライセンス
この 2 つのファイルは [MIT-0](https://opensource.org/license/mit-0) です。書き換え・再配布も自由で、著作権表示を残す必要もありません。あなたの Extension のライセンスは、あなたが決めてリポジトリに `LICENSE` を置いてください（公式の Extension は MIT です）。
:::

手元で同じ `.wce` を作って試すときは [スクリプトで作る](/develop/local#local-build) を、入れたくないファイルの外し方は [`.wce` に入れないもの](/develop/local#wceignore) を見てください。

#### 任意: `.gitignore`・`.gitattributes` {#optional-files}

無くても Release は作れます。入れるかどうかは、それぞれ判断してください。すでに持っているときは、ファイルを置き換えずに、下の中身を足してください。

| ファイル | 何のため | 無いとどうなるか |
|---|---|---|
| <a :href="tpl('gitignore')" download=".gitignore">.gitignore</a> | 手元で作った `.wce`（`dist/`）や Native のビルドの産物（`target/`）をコミットしない | うっかりコミットすることがある |
| <a :href="tpl('gitattributes')" download=".gitattributes">.gitattributes</a> | テキストの改行を LF にそろえる | Release は作れる。手元で作った `.wce` と Release の `.wce` の SHA-256 が違うことがある |

::: details .gitignore に足す内容

<<< @/public/extension-template/gitignore{txt}

:::

::: details .gitattributes に足す内容

<<< @/public/extension-template/gitattributes{txt}

:::

### 3. 最初の Release を作る {#release}

`manifest.json` の `version` を決めてコミットし、`v<version>` のタグを付けて push します。

```bash
git tag v1.0.0
git push origin v1.0.0
```

数分で、リポジトリの Releases に `<id>-1.0.0.wce` が載ります。Actions のタブでワークフローの結果を見られます。タグを付け忘れた・失敗した版をやり直したいときは、Actions の **release** ワークフローを **Run workflow** から実行し、既存のタグを指定します。

### 4. 一覧に登録する {#register}

[登録の Issue のフォーム](https://github.com/WhiteCanvas-dev/WhiteCanvas-registry/issues/new?template=register.yml)を開き、リポジトリ（`alice/photo-tagger` か GitHub の URL）を書いて送ります。**フォークや PR は要りません。**

数分でボットが次のことを確かめます。`id` は Release の `.wce` の `manifest.json` から読むので、書く必要はありません。

- リポジトリが公開されていて、`.wce` を添付した Release があること
- `manifest.json` の `version` が、Release のタグと同じであること
- `id` がリポジトリの持ち主の名前 + `.` で始まること
- 同じ `id` がすでに使われていないこと

| 結果 | ボットがやること | あなたがやること |
|------|----------------|----------------|
| 通った | 登録の PR を作り、Issue にお知らせする | 何もしない。管理者がマージすると一覧に載る |
| 通らなかった | 直すところを Issue にコメントする | リポジトリを直し（必要なら Release を作り直し）、Issue を編集する。もう一度確かめる |

マージされると、アプリの「探す」に出ます。公式以外の Extension には「**公式以外**」の印が付きます（作者が自分で公式を名乗ることはできません）。

登録は Issue のフォームからだけ受け付けます。PR を出すと、フォームへの案内が付いて自動で閉じられます。

### 5. 新しい版を出す {#update}

登録は 1 回だけです。もう一度 Issue を送る必要はありません。

1. `manifest.json` の `version` を上げてコミットします。
2. タグ `v<version>` を push します。
3. 一覧が 6 時間以内に取り込みます。アプリの Extension 欄に「更新あり」が出ます。

一覧には、新しい順に 3 版と、`minAppVersion` ごとに最後の版を載せます。最新版が新しい WhiteCanvas を要求するようになっても、古い WhiteCanvas で入れられる版が残ります。**本体の新しい API を使い始めたら、`minAppVersion` をその API が入ったバージョンに上げてください**（上げ忘れると、古い WhiteCanvas に動かない版が入ります）。「GitHub から追加」も、同じように使っている WhiteCanvas で入れられる一番新しい Release を選びます。

#### 版を上げるのは、配るときだけ {#when-to-bump}

開発中に、変えるたびに版を上げる必要はありません。

| 場面 | やり方 | 版を上げる |
|------|-------|-----------|
| 開発中に自分で試す | DevTools の **Dev Installer** でソースのフォルダを選ぶ（[Dev Installer](/develop/dev-extensions#dev-installer)） | 不要。版を見ずに入れ直す |
| `.wce` にして自分で試す | **ファイルから追加** | 不要。同じ `id` なら置き換わる |
| 人に試してもらう | 版を上げてタグを push し、できた Release を GitHub で**プレリリース**にする | 要る |
| 公開する | 版を上げてタグを push する | 要る |

- **一度出した版の `.wce` は差し替えられません。** Release のワークフローは、すでに `.wce` が付いている Release への上書きを止めます。同じ版のまま中身を変えると、すでに入れた人には古い中身が残り、新しく入れる人とで中身が食い違うためです。直したら、`1.0.1` → `1.0.2` のように版を上げてください。
- **下書き（draft）とプレリリース（pre-release）の Release は、一覧に取り込みません。** 試験版はプレリリースにしておくと、一覧に出さずに配れます。
- **試験版の版番号（`1.1.0-beta.1` など）も使えます。** WhiteCanvas は semver の順で比べるので、`1.1.0-beta.1` は正式な `1.1.0` より前です（`1.1.0-beta.1` < `1.1.0-rc.1` < `1.1.0` < `1.1.1`）。試験版をふつうの Release にすると一覧に載り、入れている人に「更新」として届くので、試験してもらうだけならプレリリースにしてください。

### README と画像 {#readme}

リポジトリの直下の `README.md` が、アプリの詳細画面（「探す」で行をクリックすると開く）に出ます。

- `README.md` が標準で、ほかの言語は `README.<言語>.md`（例: `README.ja.md`）に足します。アプリは表示言語に合うものがあればそれを、無ければ `README.md` を出します。
- 画像は同じリポジトリの中に置いて、相対パスで書きます（例: `![画面](docs/screenshot.webp)`）。png・jpg・webp・gif・svg、1 枚 8 MB までです。外部の画像と、フォルダの外（`..`）の画像は表示されません。
- HTML も書けますが、通るのは `<img width>`・`<p align>`・`<div>`・`<span>`・`<details>`・`<kbd>`・表など、文書の表示に要るものだけです。`<script>`・`style` / `class` 属性・`<iframe>`・`<video>` は落ちます。

README は既定のブランチから読むので、直すだけで詳細画面に反映されます（版を上げる必要はありません）。アイコンは、最新版の `.wce` の中の `manifest.json` の `icon` を使います。

### Native を含む場合 {#publish-native}

ワークフローはビルドをしません。**ビルド済みの実行ファイルをリポジトリに置いて**ください（例: `bin/windows/plugin.exe`。`manifest.json` の `nativeEntry` から参照するパス。手順は [実行ファイルをビルドする](/develop/local#native-build)）。

- ソース（`native/` など）は `.wce` に入れても動きますが、容量が無駄に増えるだけなので、`.wceignore` で外すのを勧めます。ソースはリポジトリで読めるようにしておくと、ユーザーが信頼して入れやすくなります。
- ネットワークで待ち受ける・アプリの窓の中に描く Extension は、manifest の `permissions` に `net:listen` / `window:embed` を書いてください（[申告だけの権限](/develop/runtimes#declared-permissions)）。入れる前の確認で利用者に示されます。
- 一覧には、`nativeEntry` に書いた OS が「対応する OS」として載ります。アプリの「探す」と詳細画面には「**実行ファイルを含む**」の印が出ます。
- README に **Native を含むこと・何をするか・ソースの場所** を書いてください（[Native を含む場合の注意](/develop/local#native-notes)）。

### うまくいかないとき {#troubleshooting}

| 症状 | 原因と対処 |
|------|-----------|
| ワークフローが「does not match the expected version」で失敗する | タグと `manifest.json` の `version` が違います。`version` を直してコミットし、タグを付け直します |
| 登録のチェックが「no Release with a .wce attached」で失敗する | 先に Release を作ってください。下書き・プレリリースは数えません。非公開のリポジトリも読めません |
| 「the id must start with the repository owner's name」で失敗する | `id` を `<持ち主>.<名前>` にして Release を作り直し、Issue を編集してもう一度確かめます |
| 「is already registered」「is already taken」で失敗する | 同じ `id` が登録済みです（自分の別の Extension と重なっていないか確かめます）。`manifest.json` の `id` を変えて、Release を作り直します |
| ワークフローが「already has a .wce」で失敗する | その版の `.wce` はすでに出ています。差し替えはできないので、`version` を上げて新しいタグを push します |
| 新しい版が一覧に出ない | 取り込みは 6 時間ごとです。それより長く出ないときは、その Release の `.wce` の `id`・`version` がタグや登録と合っているか確かめます（合わない版があると、その登録は前に取り込んだ内容のまま止まります） |
| アプリの「探す」で更新が出ない | アプリは一覧をしばらく覚えています。「探す」の **一覧を読み直す** ボタンで読み直せます |

### 実例（公式のリポジトリ） {#examples}

公式の Extension・Skin は、すべてこのページの形で公開しています。全体の一覧は [WhiteCanvas-extensions](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions#readme) にあります。

| リポジトリ | 種類 | 見どころ |
|------|------|---------|
| [WhiteCanvas-ext-quick-flag](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-quick-flag) | JS の Extension | 小さな構成（`manifest.json` と `plugins/` だけ）。設定・検索フィルター・プレビューのバッジ |
| [WhiteCanvas-ext-archive-7z](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-archive-7z) | Native の Extension | ビルド済みの実行ファイル（`bin/`）とソース（`native/`）の置き方 |
| [WhiteCanvas-skin-coverflow](https://github.com/WhiteCanvas-dev/WhiteCanvas-skin-coverflow) | Skin | 英語・日本語の README と画像 |

最小のサンプル（`hello-ext`・`hello-native`・`skin-hello`）は [WhiteCanvas-samples](https://github.com/WhiteCanvas-dev/WhiteCanvas-samples) にあります。1 つのリポジトリに複数のサンプルをまとめた読むための場所で、一覧には載せていません。一覧に載せる Extension は、上の公式のリポジトリのように 1 つにつき 1 つのリポジトリにします。

## まとめて配る（Pack） {#pack}

**Pack** は、複数の Extension・Skin をまとめて入れるためのものです（VS Code の拡張機能パックと同じ考え方）。関係のある Extension を「これを入れれば一式そろう」という形で配れます。ほかの作者の Extension を並べても構いません。

Pack 自体はコードを持たず、権限も求めません。動くのは中の Extension です。Pack も `.wce` で、配り方は Extension と同じです（[一覧に載せる](#publish)・[手で配る](#manual)）。

### Pack の種類 {#pack-kinds}

| | メタ Pack | バンドル Pack |
|---|---|---|
| `type` | `"meta-pack"` | `"bundle"` |
| 中身の書き方 | `dependsOn` に Extension の ID を並べる | `bundles` に、中に入れた `.wce` の場所を並べる |
| `.wce` の中身 | `manifest.json` だけでよい | `manifest.json` と、中に入れる `.wce` |
| 中身の入手元 | 一覧（「探す」に出るもの）から、入れるときに取ってくる | Pack の中に入っているものを入れる（ネットワーク不要） |
| 向いている場面 | 一覧に載っている Extension をまとめる | 一覧に載せていないものをまとめる・オフラインで渡す |

迷ったら**メタ Pack** を勧めます。中身の Extension は 1 つずつ更新され、Pack を作り直す必要があるのは、中身を増やす・減らすときだけです。

### メタ Pack を作る {#pack-meta}

リポジトリに `manifest.json` を 1 つ置くだけです。

```json
{
  "id": "alice.photo-pack",
  "name": "Photo Pack",
  "description": "写真の整理に使う Extension をまとめて入れます。",
  "author": "alice",
  "version": "1.0.0",
  "minAppVersion": "0.1.0",
  "type": "meta-pack",
  "dependsOn": ["alice.photo-tagger", "alice.exif-panel", "bob.dup-finder"]
}
```

- `dependsOn` の ID は、使う人の一覧（公式の一覧と、使う人が足した一覧）に載っている必要があります。載っていないものは、入れるときに「入れられません」と出て飛ばされます（残りは入ります）
- コアの Extension は並べても入りません（いつも入っているため）
- **GitHub から追加**なら、このリポジトリの URL を伝えるだけで入ります。Release もビルドも要りません

### バンドル Pack を作る {#pack-bundle}

中に入れる `.wce` を `bundles/` に置き、`manifest.json` の `bundles` に並べます。

```
my-pack/
├── manifest.json
└── bundles/
    ├── photo-tagger.wce
    └── exif-panel.wce
```

```json
{
  "id": "alice.starter-pack",
  "name": "Starter Pack",
  "version": "1.0.0",
  "minAppVersion": "0.1.0",
  "type": "bundle",
  "bundles": [
    { "file": "bundles/photo-tagger.wce" },
    { "file": "bundles/exif-panel.wce" }
  ]
}
```

[`pack-wce.mjs`](/develop/local#build) で固めると、`bundles` に書いた `.wce` だけが中に入ります（書いた場所にファイルが無ければ止まります）。

- バンドル Pack の中に、バンドル Pack は入れられません（メタ Pack は入れられます）
- 中の Extension の版を上げたら、`.wce` を置き直して、Pack の `version` も上げます
- GitHub で配るときは、**Release に Pack の `.wce` を付けます**（[Release のワークフロー](#workflow)がそのまま使えます。`bundles/` の `.wce` はリポジトリにコミットしておきます）

### 使う人から見た Pack {#pack-user}

- 入れる前の確認に、**中の Extension が 1 つずつ**出ます。それぞれ「新しく入れる・更新・入れ済み・入れられません」と、求める権限・実行ファイルを含むかが見えます
- すでに入っている Extension は、バンドル Pack の中の版の方が新しいときだけ更新されます。メタ Pack は、入っていればそのままにします
- 入れた Pack は Extension 欄の一覧のいちばん上に出て、中の Extension はふつうの行として並びます。中の Extension は 1 つずつ更新・無効化・削除ができます
- Pack を外すときに、**中の Extension もまとめて外せます**（コアと、ほかの Pack にも入っているものは残ります）
- Pack の新しい版を出すと、使う人に「更新あり」が出ます。更新すると、増えた中身が入ります

### Pack を一覧に載せる {#pack-publish}

手順は Extension と同じです（[一覧に載せる](#publish)）。リポジトリを用意し、Release を作り、登録の Issue を送ります。`id` の決まり（`<持ち主>.<名前>`）も同じです。

- メタ Pack の `dependsOn` に並べる Extension は、一覧に載っているものにします
- バンドル Pack の中身は、登録のときと Release のたびに確かめられます（`bundles` に書いた `.wce` があるか・中にバンドル Pack が無いか）
- [載せられるもの](#publish-free)の条件は、Pack の中身にも当てはまります

## 手で配る {#manual}

一覧に載せずに配るとき（自分だけで使う・試してもらう・売る）は、[`.wce` を作って](/develop/local#build)渡すか、GitHub のリポジトリを伝えます。

| 渡し方 | 使う人の入れ方 |
|-------|--------------|
| `.wce` のファイルを渡す | Extension 欄の **ファイルから追加** |
| GitHub のリポジトリの URL を伝える | Extension 欄の **GitHub から追加**（[詳しく](/develop/local#github)）。[Pack](#pack) も同じです |
| 自分で一覧（`index.json`）を作って URL を伝える | 設定 → Extension →「**Extension の一覧**」で URL を足し、「探す」から入れる（[詳しく](/guide/extensions#lists)） |

どの渡し方でも、使う人には入れる前に[確認のダイアログ](/guide/extensions#confirm)が出て、manifest の `permissions` と、Native を含むかどうかが見えます。

一覧の形は [WhiteCanvas-registry の README](https://github.com/WhiteCanvas-dev/WhiteCanvas-registry/blob/main/README.ja.md) と同じです。WhiteCanvas は、公式以外の一覧を紹介しません。一覧の内容と続けるかどうかは、一覧を作った人の責任です。

ファイルで渡した Extension には、アプリから更新が届きません。新しい版は、また同じ方法で渡します。GitHub から入れてもらった場合は、新しい Release を出す（Release を使わないならブランチにコミットする）と、使う人のアプリに「更新あり」が出ます。

## 関連ページ

- [手元で動かす](/develop/local) — 入れ方・入れ直し方・`.wce` の作り方
- [manifest.json リファレンス](/reference/manifest)
- [一覧の形式（WhiteCanvas-registry）](https://github.com/WhiteCanvas-dev/WhiteCanvas-registry/blob/main/README.ja.md)
