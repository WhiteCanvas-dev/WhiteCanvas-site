<script setup>
import { withBase } from 'vitepress'
// .wce を作るスクリプト（public/extension-template/）。npm run sync-template が本体から写す
const tpl = (name) => withBase(`/extension-template/${name}`)
</script>

# 手元で動かす

作った Extension・Skin を、手元の WhiteCanvas に入れて動かす方法です。開発中は、[開発用 Extension](/develop/dev-extensions) の **Dev Installer** で入れ直すのがいちばん手軽です。人に配る方法は [配布する](/develop/distribute) を見てください。

## 入れ方 {#install}

| 方法 | 手順 | 向いている場面 |
|------|------|-------------|
| Dev Installer | DevTools の **Dev Installer** で、**ソースのフォルダ**を選んでインストール（[使い方](/develop/dev-extensions#dev-installer)） | 開発中。ZIP にせずに入れ直せる |
| ファイルから追加 | アイコンパネルの **Extension** アイコン → Extension 欄の **ファイルから追加** で `.wce` を選ぶ（Skin は **スキン** のタブから） | `.wce` にしたものを試す・人から受け取ったものを入れる |
| GitHub から追加 | Extension 欄の **GitHub から追加** にリポジトリの URL を入れる（[詳しく](#github)） | GitHub に置いた Extension を、一覧に載せずに入れる・試してもらう |
| プロファイルのフォルダに置く | `<プロファイル>/extensions/`（Skin は `<プロファイル>/skins/`）に `.wce` を置いて、アプリを起動する | まとめて入れる・入れ替える |
| 一覧から入れる | Extension 欄の **探す** で **インストール** を押す | 一覧に載っているもの（載せ方は [配布する](/develop/distribute#publish)） |

**ファイルから追加** と **GitHub から追加** では、入れる前に[確認のダイアログ](/guide/extensions#confirm)が出て、manifest の `permissions`（求める権限）と、実行ファイルを含むかどうかを利用者に見せます。Dev Installer と、プロファイルのフォルダに置く方法では出ません。

インストールした `.wce` は、プロファイルの `extensions/`（Skin は `skins/`）にコピーされます。アプリは起動のたびにこのフォルダの `.wce` とインストール済みの内容を照らし合わせ、**バージョンが違えば展開し直し**、`.wce` が無くなっていればアンインストールします。

### GitHub から追加 {#github}

一覧に載せていない Extension も、GitHub のリポジトリから入れられます。Extension 欄の **GitHub から追加** に、リポジトリの URL を入れます。

| URL | 入るもの |
|-----|---------|
| `https://github.com/<持ち主>/<リポジトリ>` | Release（下書き・プレリリースを除く）に `.wce` が付いていれば、使っている WhiteCanvas で入れられる一番新しいもの（`minAppVersion` / `maxAppVersion` が合わない版は飛ばす）。Release が無ければ既定のブランチの中身 |
| `https://github.com/<持ち主>/<リポジトリ>/tree/<ブランチ>` | そのブランチの中身 |

ブランチの中身は、[スクリプトで作る](#local-build) ときと同じ決まり（[`.wce` に入れないもの](#wceignore) を外す）で `.wce` に固めて入れます。**ビルドはしません。** Native を含むものは、実行ファイルをリポジトリにコミットしておく必要があります（無ければエラーになります）。入れられるのは公開リポジトリだけです。

入れる前に、名前・版・入手元・求める権限と、実行ファイルを含むかどうかの[確認](/guide/extensions#confirm)が出ます。公式の一覧を通さないので、中身は確かめられていません。入手元のリポジトリを確かめてから入れてください。

GitHub から入れた Extension は入手元を覚えていて、更新を確かめられます。Release から入れたものは新しい Release の版が、ブランチから入れたものは新しいコミットがあると「更新あり」が出ます（起動時に 1 日 1 回と、Extension 欄の更新を確かめるボタン）。

## 直したら入れ直す {#reinstall}

::: warning ソースを直しただけでは反映されない
インストール済みの Extension は、プロファイルの中に展開されたコピーで動いています。ソースのフォルダを編集しても、インストール済みの Extension は変わりません。直したら入れ直してください。
:::

| 入れ方 | 入れ直し方 | 版を上げる |
|--------|-----------|-----------|
| Dev Installer | もう一度 **インストール** を押すだけ（パスは入力欄に残っています） | 不要 |
| ファイルから追加 | `.wce` を作り直して、もう一度 **ファイルから追加**（同じ `id` なら置き換わる） | 不要 |
| プロファイルのフォルダに置く | `.wce` を作り直して置き換え、アプリを起動し直す | **要る**（同じ版だと展開し直さない） |

動作が変わらないときは、Extension を一度無効にして有効にし直すか、アプリを再起動します。版を上げるのは人に配るときだけで十分です（[版を上げるのは、配るときだけ](/develop/distribute#when-to-bump)）。

アンインストールすると、その Extension のメタデータ・設定・機密情報（キーストアの値）も削除されます。入れ直すときは、アンインストールせずに上から入れてください。

## `.wce` を作る {#build}

Dev Installer を使えば、開発中に `.wce` を作る必要はありません。`.wce` にするのは、**ファイルから追加** で試すときや、人に渡すときです。

### `.wce` の中身 {#contents}

`.wce` は **ZIP の拡張子を変えたもの**です。ZIP の**直下**に `manifest.json` を置き、manifest から参照するファイルを相対パスで入れます。

```text
my-extension.wce
├── manifest.json          # 必須（ZIP の直下）
├── plugins/main.js        # entry
├── locales/ja.json        # locales
├── locales/en.json
└── bin/windows/plugin.exe # nativeEntry（Native を含む場合）
```

### スクリプトで作る（おすすめ） {#local-build}

一覧に載せるときの Release のワークフローと同じスクリプト（<a :href="tpl('pack-wce.mjs')" download="pack-wce.mjs">pack-wce.mjs</a>）で作れます。Node.js（20.15 / 22.2 以降）が要ります。要らないファイルを外し、同じ中身なら毎回同じファイルを作ります。

```bash
# フォルダの中身から <id>-<version>.wce を dist/ に作る。最後に SHA-256 が出る
node pack-wce.mjs <Extension のフォルダ> --out dist
```

一覧に載せるリポジトリなら、スクリプトは `.github/scripts/pack-wce.mjs` に入っています（[配布する](/develop/distribute#workflow)）。

### 手で作る {#manual-build}

Node.js が無くても作れます。フォルダの**中身**を ZIP にして、拡張子を `.wce` に変えます。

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

手で作るときは、動作に使わないもの（Native のソースやビルド成果物の `target/`、メモなど）を、あらかじめ別の場所に移すか、圧縮するときに選ばないようにします（入れても動きますが、容量が増えるだけです）。

### `.wce` に入れないもの {#wceignore}

スクリプトで作るときは、次のものはどの階層にあっても `.wce` に入りません。

- `target`・`node_modules`・`.git`・`.github`・`.gitattributes`・`.gitignore`・`.wceignore`・`.wcefetch.json`
- `*.wce`（前に作ったもの）

ほかに外したいものは、直下に `.wceignore` を置いて 1 行に 1 つ書きます（`#` でコメント）。フォルダ名・ファイル名がどの階層でも一致すれば外れます。

```text
# 動作に使わないもの
native
notes.md
```

### リポジトリに置けない大きなファイルを入れる {#wcefetch}

GitHub は 1 ファイル 100MB までで、それより小さくても、数十 MB のファイルを版ごとにコミットするとリポジトリが膨らみます。同梱する外部のライブラリやモデルのようなファイルは、リポジトリに置かず、**`.wce` を作るときに取ってきて入れる**ことができます。ユーザーが受け取る `.wce` には初めから入っているので、ユーザーの手元で取りに行くことはありません。

直下に `.wcefetch.json` を置きます。

```json
{
  "files": [
    {
      "path": "bin/windows/big-library.dll",
      "url": "https://github.com/<持ち主>/<リポジトリ>/releases/download/<タグ>/big-library.dll",
      "sha256": "<64 桁の 16 進（小文字）>"
    }
  ]
}
```

- スクリプトは `.wce` を作る前に、それぞれのファイルの sha256 を確かめます。無いもの・違うものだけを `url` から取り（`curl` を使います）、もう一度確かめて、合わなければ止まります。合うファイルが手元にあれば取りに行きません。
- `url` は `https://` で始まり、認証なしで取れる場所にします（Release のワークフローから取れる必要があります）。`path` は Extension のフォルダの中だけです。
- そのファイルは `.gitignore` に書いて、コミットしないようにします。`.wcefetch.json` 自身は `.wce` に入りません。
- ファイルを新しくするときは、`url` と `sha256` を一緒に書き換えて、Extension の版を上げます。

::: warning ブランチから入れるときは取りに行きません
[GitHub から追加](#github) でブランチの中身を入れるときは、`.wcefetch.json` のファイルを取りに行きません。この仕組みを使う Extension は、Release の `.wce` で配ってください。
:::

ほかの人が作ったファイルを同梱するときは、そのライセンスに従ってください（ライセンスの全文を一緒に入れる、ソースの入手先を書く、など）。

## Native を含む場合 {#native}

### 実行ファイルをビルドする {#native-build}

Native・Hybrid の Extension は、実行ファイルを自分でビルドして、manifest の `nativeEntry` の場所に置きます。一覧に載せる場合も、Release のワークフローは**ビルドをしません**（リポジトリの中身を `.wce` に固めるだけです）。版を出す前に、ビルドした実行ファイルを `bin/` に置いてコミットしてください。置き忘れたり古いままだったりしても、ワークフローはそのまま Release を作ってしまいます。

```powershell
# Rust の例。native/ でビルドし、できた exe を manifest の nativeEntry の場所にコピーする
cd native
cargo build --release
Copy-Item target/release/<パッケージ名>.exe ../bin/windows/plugin.exe
cd ..
git add bin/windows/plugin.exe
```

`native/` のソースは `.wce` に入れても動きますが、容量が無駄に増えるだけなので、直下に `.wceignore` を置いて `native` と書いて外すのを勧めます（[`.wce` に入れないもの](#wceignore)）。ビルドの産物（`target/`）は書かなくても外れます。

### 注意 {#native-notes}

- 実行ファイルは manifest の `nativeEntry` に OS ごとに書きます（`{ "windows": "bin/windows/plugin.exe" }`）。アプリは実行中の OS のキー（`windows` / `macos` / `linux`）のパスを使います。配布する OS の分だけ実行ファイルを同梱してください。
- 入れ直すとき、アプリは起動中の Native プロセスを止めてからファイルを置き換えます。
- 永続データ（ダウンロードしたモデルなど）は `initialize` で渡される `dataDir` に置いてください。Extension のフォルダは入れ直すたびに作り直されます。`dataDir` は入れ直し・アンインストールでも消えません。
- Native の実行ファイルはユーザーの権限で動き、アプリは制限できません。配るときは、README などに **Native を含むこと・何をするか・ソースの場所** を書いて、ユーザーが信頼して入れられるようにしてください（[Runtime](/develop/runtimes#native-runtime)）。

## バージョン {#versions}

| フィールド | 内容 |
|-----------|------|
| `version` | Extension 自身のバージョン（例: `1.2.0`）。人に配るときに上げる |
| `minAppVersion` | 動作に必要な WhiteCanvas の最低バージョン（semver）。アプリがこれより古いとインストールできません |
| `maxAppVersion` | 動作を保証する上限（任意）。アプリがこれより新しいとインストールできません |

`version`・`minAppVersion`・`maxAppVersion` は `1.2.0` のような semver 形式で書きます（試験版は `1.2.0-beta.1`）。形式が違うとインストール時にエラーになります。

## 関連ページ

- [開発用 Extension](/develop/dev-extensions) — DevTools と Dev Installer の使い方
- [配布する](/develop/distribute) — 一覧に載せて、アプリの「探す」に出す
- [manifest.json リファレンス](/reference/manifest)
- [Runtime（JS / Native / Hybrid）](/develop/runtimes)
