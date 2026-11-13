<script setup>
import { withBase } from 'vitepress'
// 一覧に載せるためのファイル（public/extension-template/）。npm run sync-template が本体から写す
const tpl = (name) => withBase(`/extension-template/${name}`)
</script>

# ビルドと配布

Extension（Skin を含む）は `.wce` ファイルにしてインストール・配布します。`.wce` は **ZIP の拡張子を変えたもの**です。

## 配り方 {#ways}

配り方は 2 つあります。**ほかの人に使ってもらうなら、一覧に載せる方法を勧めます。**

| | [一覧に載せる](#publish)（推奨） | [手で配る](#manual) |
|---|---|---|
| 入れ方 | アプリの Extension 欄 →「**探す**」から、ボタン 1 つで入る | `.wce` をダウンロードして **ファイルから追加**、または **URL から追加** |
| 更新 | 新しい版を出すと、アプリに「**更新あり**」が出る | 使う人が自分で入れ直す |
| 安全性 | ダウンロード後に SHA-256 を照合する。Native を含むものには印が出る | 照合しない |
| 対応する WhiteCanvas | 使う人の WhiteCanvas で動く版を、アプリが選ぶ | 使う人が選ぶ |
| あなたの手間 | 最初に 1 回だけ登録する。以後はタグを push するだけ | 版ごとに `.wce` を作って置く |

手で配る方法は、一覧に載せないもの（自分だけで使う・試してもらう）に向いています。

## `.wce` の中身

ZIP の**直下**に `manifest.json` を置き、manifest から参照するファイルを相対パスで入れます。

```text
my-extension.wce
├── manifest.json          # 必須（ZIP の直下）
├── plugins/main.js        # entry
├── locales/ja.json        # locales
├── locales/en.json
└── bin/windows/plugin.exe # nativeEntry（Native を含む場合）
```

## 一覧に載せる（推奨） {#publish}

作った Extension・Skin を、WhiteCanvas の Extension 欄 →「**探す**」に出す方法です。一覧（[WhiteCanvas-registry](https://github.com/WhiteCanvas-dev/WhiteCanvas-registry)）に**自分のリポジトリを 1 回だけ登録**すると、それからは自分のリポジトリで Release を作るだけで、新しい版が一覧に入ります。

公式の Extension も、すべて同じ手順で載せています（[実例](#examples)）。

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

#### Native・Hybrid は、実行ファイルを自分でビルドしてコミットする {#native-build}

Release のワークフローは**ビルドをしません**（リポジトリの中身を `.wce` に固めるだけです）。版を出す前に、手元でビルドした実行ファイルを `bin/` に置いてコミットしてください。置き忘れたり古いままだったりしても、ワークフローはそのまま Release を作ってしまいます。

```powershell
# Rust の例。native/ でビルドし、できた exe を manifest の nativeEntry の場所にコピーする
cd native
cargo build --release
Copy-Item target/release/<パッケージ名>.exe ../bin/windows/plugin.exe
cd ..
git add bin/windows/plugin.exe
```

`native/` のソースは `.wce` に入れても動きますが、容量が無駄に増えるだけなので、直下に `.wceignore` を置いて `native` と書いて外すのを勧めます（[.wce に入れないもの](#wceignore)）。ビルドの産物（`target/`）は書かなくても外れます。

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

#### `.wce` に入れないもの {#wceignore}

次のものは、どの階層にあっても `.wce` に入りません。

- `target`・`node_modules`・`.git`・`.github`・`.gitattributes`・`.gitignore`・`.wceignore`
- `*.wce`（前に作ったもの）

ほかに外したいものは、直下に `.wceignore` を置いて 1 行に 1 つ書きます（`#` でコメント）。フォルダ名・ファイル名がどの階層でも一致すれば外れます。

```text
# 動作に使わないもの
native
notes.md
```

#### 手元で `.wce` を作る {#local-build}

ワークフローと同じスクリプトで、手元でも作れます（Node 20.15 / 22.2 以降）。

```bash
# <id>-<version>.wce を dist/ に作る。最後に SHA-256 が出る
node .github/scripts/pack-wce.mjs . --out dist
```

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

一覧には、新しい順に 3 版と、`minAppVersion` ごとに最後の版を載せます。最新版が新しい WhiteCanvas を要求するようになっても、古い WhiteCanvas で入れられる版が残ります。**本体の新しい API を使い始めたら、`minAppVersion` をその API が入ったバージョンに上げてください**（上げ忘れると、古い WhiteCanvas に動かない版が入ります）。

#### 版を上げるのは、配るときだけ {#when-to-bump}

開発中に、変えるたびに版を上げる必要はありません。

| 場面 | やり方 | 版を上げる |
|------|-------|-----------|
| 開発中に自分で試す | DevTools の **Dev Installer** でソースのフォルダを選ぶ（[Dev Installer](#dev-installer)） | 不要。版を見ずに入れ直す |
| `.wce` にして自分で試す | **ファイルから追加** | 不要。同じ `id` なら置き換わる |
| 人に試してもらう | 版を上げてタグを push し、できた Release を GitHub で**プレリリース**にする | 要る |
| 公開する | 版を上げてタグを push する | 要る |

- **一度出した版の `.wce` は差し替えられません。** Release のワークフローは、すでに `.wce` が付いている Release への上書きを止めます。同じ版のまま中身を変えると、すでに入れた人には古い中身が残り、新しく入れる人とで中身が食い違うためです。直したら、`1.0.1` → `1.0.2` のように版を上げてください。
- **下書き（draft）とプレリリース（pre-release）の Release は、一覧に取り込みません。** 試験版はプレリリースにしておくと、一覧に出さずに配れます。
- **`1.1.0-beta.1` のような試験版の版番号は使わないでください。** 今の WhiteCanvas は版を `.` で区切った数字で比べるので、`1.1.0-beta.1` を正式な `1.1.0` より新しいと判定してしまいます。試験版も `1.0.1`・`1.0.2` のように普通に上げてください。

### README と画像 {#readme}

リポジトリの直下の `README.md` が、アプリの詳細画面（「探す」で行をクリックすると開く）に出ます。

- `README.md` が標準で、ほかの言語は `README.<言語>.md`（例: `README.ja.md`）に足します。アプリは表示言語に合うものがあればそれを、無ければ `README.md` を出します。
- 画像は同じリポジトリの中に置いて、相対パスで書きます（例: `![画面](docs/screenshot.webp)`）。png・jpg・webp・gif・svg、1 枚 8 MB までです。外部の画像と、フォルダの外（`..`）の画像は表示されません。
- HTML も書けますが、通るのは `<img width>`・`<p align>`・`<div>`・`<span>`・`<details>`・`<kbd>`・表など、文書の表示に要るものだけです。`<script>`・`style` / `class` 属性・`<iframe>`・`<video>` は落ちます。

README は既定のブランチから読むので、直すだけで詳細画面に反映されます（版を上げる必要はありません）。アイコンは、最新版の `.wce` の中の `manifest.json` の `icon` を使います。

### Native を含む場合 {#publish-native}

ワークフローはビルドをしません。**ビルド済みの実行ファイルをリポジトリに置いて**ください（例: `bin/windows/plugin.exe`。`manifest.json` の `nativeEntry` から参照するパス。手順は [Native・Hybrid は、実行ファイルを自分でビルドしてコミットする](#native-build)）。

- ソース（`native/` など）は `.wce` に入れても動きますが、容量が無駄に増えるだけなので、`.wceignore` で外すのを勧めます。ソースはリポジトリで読めるようにしておくと、ユーザーが信頼して入れやすくなります。
- 一覧には、`nativeEntry` に書いた OS が「対応する OS」として載ります。アプリの「探す」と詳細画面には「**実行ファイルを含む**」の印が出ます。
- README に **Native を含むこと・何をするか・ソースの場所** を書いてください（[Native を含む場合の注意](#native)）。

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

`hello-ext`・`native-test`・`skin-hello` などの最小のサンプルは、サンプル集として別に公開する予定です（準備中）。

## 手で配る {#manual}

一覧に載せずに配るとき・試すときは、`.wce` を自分で作って渡します（一覧に載せる場合は、[Release のワークフロー](#workflow)が作るので要りません）。

### `.wce` を作る {#manual-build}

特別なツールは要りません。フォルダの**中身**を ZIP にして、拡張子を `.wce` に変えます。

**エクスプローラーで作る（Windows）**

1. Extension のフォルダを開き、中のファイルとフォルダ（`manifest.json`・`plugins` など）をすべて選びます。フォルダそのものは選びません。
2. 右クリック →「ZIP ファイルに圧縮する」（Windows 10 では「送る」→「圧縮 (zip 形式) フォルダー」）を選びます。
3. できた `.zip` の名前を `my-extension.wce` のように変えます。

**コマンドで作る**

Windows 10 以降に標準で入っている `tar` で、ZIP 形式の `.wce` を直接作れます。Extension のフォルダの中で実行します。

```bash
# フォルダの中身（manifest.json など）を、1 つ上の階層に my-extension.wce として固める
cd C:/work/my-extension
tar --format zip -cf ../my-extension.wce *
```

動作に使わないもの（Native のソースやビルド成果物の `target/`、メモなど）は、入れても動きますが容量が増えるだけなので、あらかじめ別の場所に移すか、圧縮するときに選ばないようにすると無駄がありません。

## インストール方法

| 方法 | 手順 | 向いている場面 |
|------|------|-------------|
| 一覧から入れる | アイコンパネルの **Extension** アイコン → Extension 欄の **探す** で、入れたいものの **インストール** を押す | 一覧に載っている Extension・Skin（載せ方は[一覧に載せる](#publish)） |
| ファイルから追加 | アイコンパネルの **Extension** アイコン → Extension 管理欄の **ファイルから追加** で `.wce` を選ぶ。Skin は管理欄の **スキン** 欄から追加する | 通常のインストール |
| URL から追加 | Extension 管理欄の **URL から追加** に `.wce` ファイルの URL を入れる（URL は `.wce` で終わる必要があります） | Web で配布されている Extension |
| プロファイルのフォルダに置く | `<プロファイル>/extensions/`（Skin は `<プロファイル>/skins/`）に `.wce` を置いて、アプリを起動する | まとめて入れる・入れ替える |
| Dev Installer | DevTools → **Dev Installer** で、**ソースのフォルダ**を選んでインストール | 開発中の動作確認 |

インストールした `.wce` は、プロファイルの `extensions/`（Skin は `skins/`）にコピーされます。アプリは起動のたびにこのフォルダの `.wce` とインストール済みの内容を照らし合わせ、**バージョンが違えば展開し直し**、`.wce` が無くなっていればアンインストールします。

### Dev Installer

Dev Installer は、ZIP にしなくてもソースのフォルダからそのまま入れ直せる開発用の機能です。インストール後に JS を読み込み直し、Skin なら適用し直します。入力欄のパスは残るので、ソースを直したらボタンを押し直すだけで反映できます。

Dev Installer は、開発者向けの推奨 Extension「[WhiteCanvas DevTools](/develop/recommended-extensions#devtools)」の機能です。DevTools をインストールすると、タブバーのボタンから開けます。DevTools には、ほかに Extension の `console.log` を見るコンソールや、Hook の発火を記録する Hook ログもあります。

## 更新するとき

::: warning ソースを直しただけでは反映されない
インストール済みの Extension は、プロファイル内に展開されたコピーで動いています。ソースのフォルダを編集しても、インストール済みの Extension は変わりません。必ず **再ビルド → 再インストール** してください（Dev Installer ならフォルダを選び直すだけです）。
:::

1. 人に配るなら、manifest の `version` を上げます（自分で試すだけなら要りません。[版を上げるのは、配るときだけ](#when-to-bump)）。
2. `.wce` を作り直します。
3. **ファイルから追加** でインストールし直します（同じ ID ならインストール済みのものが置き換わります）。
4. 動作が変わらないときは、Extension を一度無効化して有効化し直すか、アプリを再起動します。

プロファイルのフォルダに置く方法だけは、`version` が同じだと「同じバージョン」とみなされて展開し直されません。この方法で入れ直すときは版を上げるか、**ファイルから追加**・Dev Installer を使ってください。

アンインストールすると、その Extension のメタデータ・設定・機密情報（キーストアの値）も削除されます。更新はアンインストールせずに上書きインストールしてください。

## バージョン

| フィールド | 内容 |
|-----------|------|
| `version` | Extension 自身のバージョン（semver。例: `1.2.0`） |
| `minAppVersion` | 動作に必要な WhiteCanvas の最低バージョン（semver）。アプリがこれより古いとインストールできません |
| `maxAppVersion` | 動作を保証する上限（任意）。アプリがこれより新しいとインストールできません |

どちらも `1.2.0` のような semver 形式で書きます。形式が違うとインストール時にエラーになります。

## Native を含む場合の注意 {#native}

- 実行ファイルは manifest の `nativeEntry` に OS ごとに書きます（`{ "windows": "bin/windows/plugin.exe" }`）。アプリは実行中の OS のキー（`windows` / `macos` / `linux`）のパスを使います。配布する OS の分だけ実行ファイルを同梱してください。
- Native のソース（`native/` など）とビルド成果物（`target/`）は、動作には使われません。`.wce` に入れても動きますが、容量が無駄に増えるだけなので、外すのを勧めます（一覧に載せる場合は `.wceignore`。`target/` は書かなくても外れます）。
- 更新時、アプリは起動中の Native プロセスを止めてからファイルを置き換えます。
- 永続データ（ダウンロードしたモデルなど）は `initialize` で渡される `dataDir` に置いてください。Extension のフォルダは更新のたびに作り直されます。`dataDir` は更新・アンインストールでも消えません。
- Native の実行ファイルはユーザーの権限で動き、アプリは制限できません。配布ページや README に **Native を含むこと・何をするか・ソースの場所** を書いて、ユーザーが信頼して入れられるようにしてください（[Runtime](/develop/runtimes#native-runtime)）。

## 関連ページ

- [manifest.json リファレンス](/reference/manifest)
- [一覧の形式（WhiteCanvas-registry）](https://github.com/WhiteCanvas-dev/WhiteCanvas-registry/blob/main/README.ja.md)
- [クイックスタート](/develop/quickstart) — 作ってから動かすまでの流れ
- [Runtime（JS / Native / Hybrid）](/develop/runtimes)
