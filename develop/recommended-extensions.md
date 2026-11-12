# 開発者向けの推奨 Extension

Extension を作るときは、次の Extension を入れておくと便利です。アプリには同梱していないので、必要な人だけがインストールします。

## WhiteCanvas DevTools {#devtools}

`devtools` · JS

インストールすると、タブバーのボタンから開発者ツールを開けます。

| 機能 | 内容 |
|------|------|
| コンソール | Extension の `console.log` やエラー、Native の標準エラー出力を表示する |
| Hook ログ | Hook が発火した順番と内容を記録する |
| Dev Installer | ZIP にしなくても、ソースのフォルダから Extension を入れ直す（[ビルドと配布](/develop/build-and-distribute#dev-installer)） |
| DB ブラウザ | ライブラリのデータベースの中身を見る |

**入手方法**：ほかの Extension と同じく、Extension の配布ページから入手して **ファイルから追加** でインストールします（配布ページは準備中です）。
