---
description: WhiteCanvas の Extension から呼び出せる app.* API の一覧
pageClass: catalog-page
aside: false
---

# JS API 一覧

Extension の JavaScript から呼び出せる `app.*` API の一覧です。行を開くと、戻り値・必要な権限・使い方の例と、その API を使っている同梱 Extension を確認できます。

API はすべて同期呼び出しです（`await` は不要）。権限が必要な API は、manifest の `permissions` に宣言してから使います（[権限一覧](/reference/permissions)）。Native Runtime 側のやり取りは [Native Runtime プロトコル](/reference/native-protocol) を参照してください。

::: info プレビュー
開発中の API のため、変更される可能性があります。
:::

<ExtensionApiCatalog mode="api" />
