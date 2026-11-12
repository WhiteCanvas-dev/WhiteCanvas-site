# 一覧に載せる

作った Extension・Skin を、WhiteCanvas の Extension 欄 →「**探す**」に出す方法です。一覧（[WhiteCanvas-registry](https://github.com/WhiteCanvas-dev/WhiteCanvas-registry)）に**自分のリポジトリを 1 回だけ登録**すると、それからは自分のリポジトリで Release を作るだけで、新しい版が一覧に入ります。

公式の Extension も、すべて同じ手順で載せています。迷ったら[見本のリポジトリ](#examples)をそのまま真似してください。

## 全体の流れ

| いつ | あなたがやること | 一覧がやること |
|------|----------------|--------------|
| 最初の 1 回 | 1. リポジトリを用意する<br>2. Release のワークフローを入れる<br>3. 最初の Release を作る<br>4. 一覧に登録の PR を出す | PR の中身（リポジトリ・Release・`id`）を自動で確かめる |
| 版を出すたび | `version` を上げて、タグ `v<version>` を push する | 6 時間ごとに Release を見に行き、新しい版を取り込む |

一覧に手で書くのは**リポジトリの場所だけ**です。版・対応する WhiteCanvas のバージョン・ハッシュ・アイコン・README の場所は、一覧が `.wce` とリポジトリから読み取ります。

## 1. リポジトリを用意する {#repository}

1 つの Extension（Skin）につき 1 つの **GitHub の公開リポジトリ**を作り、**直下**に `manifest.json` を置きます。非公開のリポジトリは一覧から読めません。

```text
my-extension/
├── manifest.json            # 必須（直下）
├── plugins/main.js          # manifest から参照するファイル
├── locales/ja.json          # 翻訳（任意）
├── locales/en.json
├── README.md                # 標準の README（アプリの詳細画面に出る）
├── README.ja.md             # ほかの言語（任意）
├── docs/screenshot.webp     # README の画像（任意）
├── .gitattributes           # 改行コードをそろえる（推奨）
└── .github/
    ├── workflows/release.yml
    └── scripts/pack-wce.mjs
```

リポジトリの名前は自由です（公式は Extension が `WhiteCanvas-ext-<id>`、Skin が `WhiteCanvas-skin-<名前>`）。`manifest.json` の `id` は、一覧の中でほかと重ならないものにします（[manifest.json リファレンス](/reference/manifest)）。

## 2. Release のワークフローを入れる {#workflow}

`.github/` の 2 つのファイルを、[見本のリポジトリ](#examples)からそのまま写します。どちらも 1 ファイルで完結していて、書き換える場所はありません。

```bash
# リポジトリの直下で実行する
mkdir -p .github/workflows .github/scripts
BASE=https://raw.githubusercontent.com/WhiteCanvas-dev/WhiteCanvas-skin-coverflow/main
curl -fsSL -o .github/workflows/release.yml  $BASE/.github/workflows/release.yml
curl -fsSL -o .github/scripts/pack-wce.mjs   $BASE/.github/scripts/pack-wce.mjs
curl -fsSL -o .gitattributes                 $BASE/.gitattributes
```

| ファイル | 役割 |
|---------|------|
| `.github/workflows/release.yml` | タグ `v*` を push すると動き、`.wce` を作って Release に載せる |
| `.github/scripts/pack-wce.mjs` | `.wce` を作るスクリプト。Node だけで動く（追加のパッケージ不要） |
| `.gitattributes` | テキストの改行を LF にそろえる。どの OS で作っても同じ `.wce` になるように |

ワークフローがやることは次のとおりです。

- `manifest.json` の `version` とタグを比べ、**違えば失敗**します（ラベルと中身が違う `.wce` を配らないため）。
- 同じ中身なら、いつ・どこで作っても**同じファイル**になります（ファイルの並びは名前順、日時は固定）。一覧はこのファイルの SHA-256 を載せ、アプリはダウンロード後に照合します。
- 使う Action（`actions/checkout`・`actions/setup-node`）は、タグではなくコミットで固定してあります。上げるときは、公式のリリースのコミットと右のコメントの版を一緒に書き換えます。

### `.wce` に入れないもの {#wceignore}

次のものは、どの階層にあっても `.wce` に入りません。

- `target`・`node_modules`・`.git`・`.github`・`.gitattributes`・`.gitignore`・`.wceignore`
- `*.wce`（前に作ったもの）

ほかに外したいものは、直下に `.wceignore` を置いて 1 行に 1 つ書きます（`#` でコメント）。フォルダ名・ファイル名がどの階層でも一致すれば外れます。

```text
# 動作に使わないもの
native
notes.md
```

### 手元で `.wce` を作る {#local-build}

ワークフローと同じスクリプトで、手元でも作れます（Node 20.15 / 22.2 以降）。

```bash
# <id>-<version>.wce を dist/ に作る。最後に SHA-256 が出る
node .github/scripts/pack-wce.mjs . --out dist
```

## 3. 最初の Release を作る {#release}

`manifest.json` の `version` を決めてコミットし、`v<version>` のタグを付けて push します。

```bash
git tag v1.0.0
git push origin v1.0.0
```

数分で、リポジトリの Releases に `<id>-1.0.0.wce` が載ります。Actions のタブでワークフローの結果を見られます。タグを付け忘れた・失敗した版をやり直したいときは、Actions の **release** ワークフローを **Run workflow** から実行し、既存のタグを指定します。

## 4. 一覧に登録する {#register}

[WhiteCanvas-registry](https://github.com/WhiteCanvas-dev/WhiteCanvas-registry) をフォークし、`sources/community/<id>.json` を足して PR を出します。`<id>` は `manifest.json` の `id` と同じにします。中身はリポジトリの場所だけです。

```json
{
  "repo": "your-name/my-extension"
}
```

PR では、次のことが自動で確かめられます。

- リポジトリがあり、`.wce` を添付した Release があること
- `.wce` の中の `manifest.json` の `id` が、ファイル名の `<id>` と同じであること
- `manifest.json` の `version` が、Release のタグと同じであること
- 同じ `id` がすでに使われていないこと

マージされると、アプリの「探す」に出ます。公式以外の Extension には「**公式以外**」の印が付きます（`sources/official/` は WhiteCanvas が作った Extension の置き場所で、作者が自分で公式を名乗ることはできません）。

## 5. 新しい版を出す {#update}

登録は 1 回だけです。PR を出し直す必要はありません。

1. `manifest.json` の `version` を上げてコミットします。
2. タグ `v<version>` を push します。
3. 一覧が 6 時間以内に取り込みます。アプリの Extension 欄に「更新あり」が出ます。

一覧には、新しい順に 3 版と、`minAppVersion` ごとに最後の版を載せます。最新版が新しい WhiteCanvas を要求するようになっても、古い WhiteCanvas で入れられる版が残ります。**本体の新しい API を使い始めたら、`minAppVersion` をその API が入ったバージョンに上げてください**（上げ忘れると、古い WhiteCanvas に動かない版が入ります）。

::: tip 一覧に載せない Release
下書き（draft）とプレリリース（pre-release）の Release は取り込みません。試験版はプレリリースにしておくと、一覧に出さずに配れます。
:::

## README と画像 {#readme}

リポジトリの直下の `README.md` が、アプリの詳細画面（「探す」で行をクリックすると開く）に出ます。

- `README.md` が標準で、ほかの言語は `README.<言語>.md`（例: `README.ja.md`）に足します。アプリは表示言語に合うものがあればそれを、無ければ `README.md` を出します。
- 画像は同じリポジトリの中に置いて、相対パスで書きます（例: `![画面](docs/screenshot.webp)`）。png・jpg・webp・gif・svg、1 枚 8 MB までです。外部の画像と、フォルダの外（`..`）の画像は表示されません。
- HTML も書けますが、通るのは `<img width>`・`<p align>`・`<div>`・`<span>`・`<details>`・`<kbd>`・表など、文書の表示に要るものだけです。`<script>`・`style` / `class` 属性・`<iframe>`・`<video>` は落ちます。

README は既定のブランチから読むので、直すだけで詳細画面に反映されます（版を上げる必要はありません）。アイコンは、最新版の `.wce` の中の `manifest.json` の `icon` を使います。

## Native を含む場合 {#native}

ワークフローはビルドをしません。**ビルド済みの実行ファイルをリポジトリに置いて**ください（例: `bin/windows/plugin.exe`。`manifest.json` の `nativeEntry` から参照するパス）。

- ソース（`native/` など）を `.wce` に入れたくないときは、`.wceignore` に書きます。ソースはリポジトリで読めるようにしておくと、ユーザーが信頼して入れやすくなります。
- 一覧には、`nativeEntry` に書いた OS が「対応する OS」として載ります。アプリの「探す」と詳細画面には「**実行ファイルを含む**」の印が出ます。
- README に **Native を含むこと・何をするか・ソースの場所** を書いてください（[Native を含む場合の注意](/develop/build-and-distribute#native)）。

## うまくいかないとき {#troubleshooting}

| 症状 | 原因と対処 |
|------|-----------|
| ワークフローが「version が期待した版と違います」で失敗する | タグと `manifest.json` の `version` が違います。`version` を直してコミットし、タグを付け直します |
| 登録の PR のチェックが「.wce を添付した Release がありません」で失敗する | 先に Release を作ってください。下書き・プレリリースは数えません。非公開のリポジトリも読めません |
| 「id がすでに使われています」で失敗する | ほかの Extension と `id` が重なっています。`manifest.json` の `id` を変えて、Release を作り直します |
| 新しい版が一覧に出ない | 取り込みは 6 時間ごとです。それより長く出ないときは、その Release の `.wce` の `id`・`version` がタグや登録と合っているか確かめます（合わない版があると、その登録は前に取り込んだ内容のまま止まります） |
| アプリの「探す」で更新が出ない | アプリは一覧をしばらく覚えています。「探す」の **一覧を読み直す** ボタンで読み直せます |

## 見本のリポジトリ {#examples}

公式の Extension・Skin は、すべてこのページの形で公開しています。全体の一覧は [WhiteCanvas-extensions](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions#readme) にあります。

| 見本 | 種類 | 見どころ |
|------|------|---------|
| [WhiteCanvas-ext-quick-flag](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-quick-flag) | JS の Extension | 小さな構成（`manifest.json` と `plugins/` だけ）。設定・検索フィルター・プレビューのバッジ |
| [WhiteCanvas-ext-archive-7z](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-archive-7z) | Native の Extension | ビルド済みの実行ファイル（`bin/`）とソース（`native/`）の置き方 |
| [WhiteCanvas-skin-coverflow](https://github.com/WhiteCanvas-dev/WhiteCanvas-skin-coverflow) | Skin | 英語・日本語の README と画像 |

`hello-ext`・`native-test`・`skin-hello` などの最小のサンプルは、サンプル集として別に公開する予定です（準備中）。

## 関連ページ

- [ビルドと配布](/develop/build-and-distribute) — `.wce` の中身・手で配る方法・インストール
- [manifest.json リファレンス](/reference/manifest)
- [一覧の形式（WhiteCanvas-registry）](https://github.com/WhiteCanvas-dev/WhiteCanvas-registry/blob/main/README.ja.md)
