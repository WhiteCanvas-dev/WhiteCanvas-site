# ビルドと配布

Extension（Skin を含む）は `.wce` ファイルにしてインストール・配布します。`.wce` は **ZIP の拡張子を変えたもの**です。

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

## `.wce` を作る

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

配布物に要らないもの（Native のソースやビルド成果物の `target/`、メモなど）は、あらかじめ別の場所に移すか、圧縮するときに選ばないようにします。

## インストール方法

| 方法 | 手順 | 向いている場面 |
|------|------|-------------|
| 一覧から入れる | アイコンパネルの **Extension** アイコン → Extension 欄の **探す** で、入れたいものの **インストール** を押す | 一覧に載っている Extension・Skin（載せ方は[一覧に載せる](/develop/publish)） |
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

1. manifest の `version` を上げます。
2. `.wce` を作り直します。
3. **ファイルから追加** でインストールし直します（同じ ID ならインストール済みのものが置き換わります）。
4. 動作が変わらないときは、Extension を一度無効化して有効化し直すか、アプリを再起動します。

`version` を上げ忘れると、プロファイルのフォルダに置く方法では「同じバージョン」とみなされて展開し直されません。どの方法でも、変更したら上げる習慣にしておくと安全です。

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
- Native のソース（`native/` など）とビルド成果物（`target/`）は、`.wce` に入れないでください。サイズが大きくなるうえ、動作には使われません。
- 更新時、アプリは起動中の Native プロセスを止めてからファイルを置き換えます。
- 永続データ（ダウンロードしたモデルなど）は `initialize` で渡される `dataDir` に置いてください。Extension のフォルダは更新のたびに作り直されます。`dataDir` は更新・アンインストールでも消えません。
- Native の実行ファイルはユーザーの権限で動き、アプリは制限できません。配布ページや README に **Native を含むこと・何をするか・ソースの場所** を書いて、ユーザーが信頼して入れられるようにしてください（[Runtime](/develop/runtimes#native-runtime)）。

## 関連ページ

- [一覧に載せる](/develop/publish) — 自分のリポジトリから Release を作り、アプリの「探す」に出す
- [manifest.json リファレンス](/reference/manifest)
- [クイックスタート](/develop/quickstart) — 作ってから動かすまでの流れ
- [Runtime（JS / Native / Hybrid）](/develop/runtimes)
