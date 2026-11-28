# Skin の作り方

Skin は、タブのメイン領域の見た目を丸ごと差し替える Extension です。サムネイルの並べ方・ツールバーの構成・配色などを自由に作れます。タブごとに別の Skin を適用できます。

Skin は**見た目のためのもの**です。メディアの検索や表示のための操作はできますが、ライブラリの中身を書き換えられるのは**評価とタグの付け外しだけ**です（本体の画面で利用者がその場で直せて、取り消しも簡単なもの）。メモ・ファイル・メタデータ・タグそのもの（名前・色・削除）を書き換える API はありません（[Skin で使える `api`](#skin-で使える-api)）。Skin の HTML / JS / CSS はアプリ本体とは別の環境（sandbox iframe）で動きます。なぜそうなっているかは [Skin はなぜこういう作りなのか](/develop/skin-design) を読んでください。

## 構成

```text
my-skin/
├── manifest.json        # "type": "skin"
├── locales/             # 任意。Skin 自身の翻訳
│   ├── ja.json
│   └── en.json
└── skin/
    ├── layout.html      # 必須。Vue のテンプレート
    ├── setup/           # 任意。状態・データ取得（setup.js 1 ファイルでもよい）
    │   └── 01-main.js
    ├── styles/          # 任意。CSS
    │   └── 00-base.css
    └── skin/            # 任意。DOM を直接触る表示専用 JS（skin.js 1 ファイルでもよい）
        └── 00-effects.js
```

| ファイル | 役割 |
|---------|------|
| `skin/layout.html` | レイアウト。Vue のテンプレート構文（`v-for` / `v-if` / `@click` / `:class` / `{{ }}`）がそのまま使えます |
| `skin/setup/*.js`（または `skin/setup.js`） | Vue の `setup()` の中で実行されます。`api` で検索などを行い、`return` した値をテンプレートから参照できます |
| `skin/styles/*.css` | スタイル。Skin は自分の iframe を持つので、他の画面に影響する心配なく普通の CSS で書けます |
| `skin/skin/*.js`（または `skin/skin.js`） | DOM を直接操作するアニメーションなど。Vue の状態には触れません。多くの Skin では不要です |
| `locales/*.json` | Skin の UI 文字列の翻訳（[Skin 自身の翻訳](#skin-自身の翻訳)） |

`setup/`・`styles/`・`skin/` の中のファイルは**ファイル名の辞書順**に結合されます。順番が大事なら `00-utils.js`・`01-main.js` のように番号を付けます。

## manifest.json

```json
{
  "id": "skin-hello",
  "name": "Hello Skin",
  "version": "0.1.0",
  "minAppVersion": "0.1.0",
  "type": "skin",
  "mediaFilter": { "mediaType": "image" },
  "layout": { "iconRail": true, "leftPanel": true, "rightPanel": true },
  "locales": { "ja": "locales/ja.json", "en": "locales/en.json" },
  "settings": {
    "color_theme": {
      "type": "theme",
      "label": "カラーテーマ",
      "default": "night",
      "options": {
        "night": { "label": "ナイト", "vars": { "--skin-bg-base": "#101318", "--skin-accent": "#5b9cff" } },
        "paper": { "label": "ペーパー", "vars": { "--skin-bg-base": "#f6f1e8", "--skin-accent": "#b5651d" } }
      }
    },
    "accent_color": { "type": "color", "label": "アクセントカラー", "css_var": "--skin-accent", "default": "#5b9cff" },
    "grid_columns": { "type": "number", "label": "列数", "min": 2, "max": 8, "step": 1, "default": 4 }
  }
}
```

| フィールド | 内容 |
|-----------|------|
| `type` | `"skin"` にします（省略すると Skin として扱われません） |
| `mediaFilter` | この Skin を適用したタブに自動でかける絞り込み（例: `{ "mediaType": "video" }` で動画だけ）。`"has_video"` はローカルの動画と、動画の長さが取れた Web ブックマークです（`<media-provider>` の一覧でも `api.media.search` でも同じ意味） |
| `layout` | コアが Skin の外側に描くアイコンパネル・左パネル・右パネルの初期表示。省略時は `{ "iconRail": true, "leftPanel": true, "rightPanel": false }`。実行時は `api.layout` で切り替えられます。`iconRail` は利用者が設定 → スキン で選び直せます（[アイコンパネルの出し方](#アイコンパネルの出し方)）。**`rightPanel` を `false` にすると右パネル自体が置かれず、`api.panel.setMedia` を呼んでも何も出ません**。右パネルを使う Skin は `true` にします（中身が無いうちは閉じています） |
| `locales` | Skin の UI 文字列の翻訳ファイル（例: `{ "ja": "locales/ja.json", "en": "locales/en.json" }`）。[Skin 自身の翻訳](#skin-自身の翻訳) |
| `settings` | 設定項目。Skin では `theme`（CSS 変数のセットを切り替え）、`css_var` 付きの `color`（CSS 変数に即時反映）、`select_or_input` も使えます |

## layout.html

Skin ランタイムが用意したコンポーネントを、ケバブケースのタグで配置します。置かなかったコンポーネントは表示されません。タブバー・ステータスバーと、manifest の `layout` で指定したアイコンパネル・左パネル・右パネルはコアが Skin の外側に表示するので、layout.html には書きません。

```html
<div class="hs-root">
  <tool-bar>
    <template v-slot:start>
      <!-- アイコンパネルを出すバーガー。固定で出ているときは自分で消える -->
      <icon-rail-toggle />
    </template>
    <template v-slot:center>
      <search-bar />
    </template>
    <template v-slot:end>
      <type-filter />
      <sort-button />
      <filter-panel />
    </template>
  </tool-bar>

  <div class="hs-body">
    <!-- データだけを受け取り、描画は自分で行う -->
    <media-provider class="hs-main">
      <template v-slot:default="{ items, totalCount, loading, requestItemRange }">
        <div v-if="loading">{{ t('hello.loading') }}</div>
        <div v-else @vue:mounted="requestItemRange(0, Math.min(totalCount, 100))">
          <div v-for="item in items.filter(Boolean)" :key="item.media_id" class="hs-card"
               @dblclick="openItem(item.media_id)"
               @contextmenu.prevent="onItemContextMenu(item, $event)">
            <img :src="'http://thumb.localhost/media/' + item.media_id" loading="lazy" />
            <span>{{ item.filename }}</span>
          </div>
        </div>
      </template>
    </media-provider>
  </div>
</div>
```

主なコンポーネント:

| コンポーネント | 内容 |
|-------------|------|
| `<media-provider>` | 現在のタブの検索条件に合うメディアを渡す（`items` / `totalCount` / `loading` / `error` / `requestItemRange(start, end)`。`items` のまだ読んでいない番号は `null`）。描画は Skin が行う。`query` に検索構文の文字列を渡すと、タブの検索条件と manifest の `mediaFilter` の代わりにそれで引く（例: `query="type:has_video"`）。ライブラリが変わると自分で取り直し、件数はステータスバーに自動で出る（[ステータスバーの件数](#ステータスバーの件数)） |
| `<media-grid>` | 仮想スクロール付きのサムネイル一覧（描画まで含む）。属性は `items`（必須。`<media-provider>` の `items`）・`mode`（`grid` / `justified` / `masonry`。既定 `grid`）・`grid-columns`（既定 5）・`mosaic-columns`（既定 4）・`row-height`（既定 160）・`gap`（既定 6）・`total-count`・`request-item-range`・`hover-preview`（`"off"` でマウスオーバーのプレビューを外す）。イベントは `select`（`item`。もう一度押して選択を外すと `null`）・`open`（`item`）・`contextmenu`（`item, event`。[右クリックメニュー](#右クリックメニュー)） |
| `<tool-bar>` | ツールバー（`start` / `center` / `end` のスロット） |
| `<icon-rail-toggle>` | アイコンパネルを出すバーガー（[アイコンパネルの出し方](#アイコンパネルの出し方)） |
| `<search-bar>` | 検索欄（タブの検索条件に連動）。`standalone` を付けるとタブから切り離した Skin 独自の検索欄になり、`v-model` で文字列を受け渡す。ほかに `placeholder`・`allowed-prefixes`（候補に出す頭の語を絞る）・`available-types`（`type:` の選択肢を絞る） |
| `<type-filter>` | 種別の絞り込み（すべて / 画像 / 動画 / 書庫 / 仮想 / Web ブックマーク / その他） |
| `<sort-button>` | 並び替え（インポート日時 / パス / ファイル名 / 更新日時 / ファイルサイズ / ランダム）と昇順 / 降順。ランダムの間は昇順 / 降順の代わりに「混ぜ直す」のボタンが出る |
| `<filter-panel>` | フィルター（更新日時: 今日 / 今週 / 今月 / 今年） |
| `<RatingStars>` | 評価の星（`:media-id` / `:rating` / `@update:rating`）。[評価とタグ](#評価とタグ) |
| `<TagBar>` | タグ欄（`:overrideMediaId`）。[評価とタグ](#評価とタグ) |
| `<hover-preview>` | 動画のサムネイルにマウスを乗せたときのプレビュー（`:media-id` / `:media-type`）。[動画のプレビュー](#動画のプレビュー) |
| `<preview-clip>` | 置いた時点から動画を無音で流すプレビュー（`:media-id` / `:media-type` / `:seconds` / `:start-sec` / `:loop`）。[動画のプレビュー](#動画のプレビュー) |

`<type-filter>`・`<sort-button>`・`<filter-panel>` はデフォルト表示のツールバーと同じ部品で、このタブの検索状態を変えます（`<media-provider>` の一覧もそれに従います）。属性は無く、置くだけで動きます。見た目は Skin の CSS で変えられます（[コアの部品の見た目を CSS で変える](#コアの部品の見た目を-css-で変える)）。

`<RatingStars>` と `<TagBar>` は、既存の Skin にならってパスカルケースで書いています。layout.html は Vue のテンプレートとしてコンパイルされるので、`<rating-stars>` / `<tag-bar>` と書いても同じ部品になります（ほかの部品も同じです）。

`<media-grid>` は、ダブルクリックされると `open` イベントを出したうえで、自分でコアの「開く」（`api.media.open`）を呼びます。`open` を受けて Skin がもう一度 `api.media.open` を呼ぶ必要はありません。

```html
<media-provider v-slot="{ items, totalCount, requestItemRange }">
  <media-grid :items="items" :total-count="totalCount" :request-item-range="requestItemRange"
              mode="justified" :row-height="skinSettings.row_height"
              @select="onSelect" @contextmenu="onItemContextMenu" />
</media-provider>
```

アイコンパネル・左パネル・右パネルはコアが Skin の外側に描きます。manifest の `layout` で初期表示を決め、`api.layout.toggle('iconRail')` などで切り替えます。右パネルに出すメディアは `api.panel.setMedia(item)` で指定します（[右パネル](#右パネル)）。

テンプレートからは、次の値を参照できます。

| 値 | 内容 |
|----|------|
| `skinSettings` | 設定値。利用者がまだ保存していない項目は、manifest の `settings` の `default` で補って渡されます |
| `skinFilters` | 現在の絞り込み（`{ id, label, value }` の配列。`id` は `api.search.removeFilter` に渡す） |
| `skinTextQuery` | 現在の検索文字列 |
| `iconRailOpen` / `toggleIconRail()` | アイコンパネルの表示状態と、アイコンパネルとサイドパネルをまとめて開閉する関数 |
| `iconRailDocked` | アイコンパネルが左端に固定で出ているか（[アイコンパネルの出し方](#アイコンパネルの出し方)） |
| `layoutState` | アイコンパネル・左パネル・右パネルの表示状態 |
| `t(key, params?)` | Skin 自身の翻訳（[Skin 自身の翻訳](#skin-自身の翻訳)）。コアの翻訳は `$t` |

### アイコンパネルの出し方

アイコンパネルの出し方は 2 種類です。

| 形 | 見え方 | Skin がすること |
|----|--------|----------------|
| 固定で出す | デフォルト表示と同じく、左端に常に出ます | manifest の `layout` で `"iconRail": true` にします（省略時も `true`） |
| バーガーで出す | 押すとアイコンパネルとサイドパネルが Skin の上に重なって出ます（Skin の幅は変わりません）。もう一度押すか、Skin の画面をクリックすると引っ込みます | `"iconRail": false` にして、layout.html の好きな場所に `<icon-rail-toggle>` を置きます |

アイコンパネル自体はコアが Skin の外側に描くので、layout.html には置けません。Skin が置けるのは、アイコンパネルを出すバーガーだけです。

```html
<tool-bar>
  <template v-slot:start>
    <icon-rail-toggle />
  </template>
</tool-bar>
```

- **利用者が選び直せます**: 設定 → スキン で、Skin ごとに「スキンの既定 / 常に出す / バーガーで出す」を選べます。manifest の `layout.iconRail` は「スキンの既定」の値です
- **固定のときは消えます**: `<icon-rail-toggle>` は、アイコンパネルが固定で出ているときは描かれません。どちらの形を選ばれても困らないように、Skin は置いたままにしておけます
- **開けなくなることはありません**: Skin にバーガーが無いのに利用者が「バーガーで出す」を選んだときは、固定で出します（設定画面にもそう出ます）
- **見た目**: 既定は 3 本線のアイコンで、文言（マウスを乗せたときの名前・読み上げ）は「サイドパネル」です。アイコンは中に書いた要素で差し替えられ、大きさや色は CSS で変えられます（[コアの部品の見た目を CSS で変える](#コアの部品の見た目を-css-で変える)）

自前のボタンで書くこともできます。固定で出ているときに消すには `iconRailDocked` を見ます。

```html
<!-- 1 回で開き、1 回で閉じる。Skin の画面をクリックしても閉じる -->
<button v-if="!iconRailDocked" :class="{ open: iconRailOpen }" @click="toggleIconRail()">☰</button>
```

サムネイルは `http://thumb.localhost/media/{mediaId}` で表示できます（`?size=l` で大きいサイズ（[L サイズのサムネイル](#l-サイズのサムネイル)）、`?size=full` で元のファイル（[Skin の中で動画・画像・書庫を開く](#skin-の中で動画・画像・書庫を開く)））。

### L サイズのサムネイル

`?size=l`（長辺 1280px）は、L サイズがまだ無いと、本体がその場で作ってから返します。作り終わるまで**アプリの窓全体が止まり**、ほかのサムネイルの読み込みも待たされます（動画は ffmpeg で作るので、数秒かかることもあります）。

ヒーローの画像や詳細のように L サイズを次々に出す画面では、先に `api.thumb.ensureLarge(mediaId)` で裏で作らせ、`true` が返ってから `?size=l` を読みます。`false`（作れなかった）のあいだは通常の大きさ（S）を出します。作ってあれば `ensureLarge` はすぐに返ります。

```js
async function showHero(item) {
  const ok = await api.thumb.ensureLarge(item.media_id).catch(() => false)
  heroSrc.value = 'http://thumb.localhost/media/' + item.media_id + (ok ? '?size=l' : '')
}
```

### 評価とタグ

`<RatingStars>` と `<TagBar>` は、本体の右パネルと同じ評価の星とタグ欄です。中で `api.media.setRating` / `api.tags.*` を呼ぶので、Skin の作者が使うのと同じ口で書き換えます。

| 部品 | 書き方 | 内容 |
|------|--------|------|
| `<RatingStars>` | `<RatingStars :media-id="id" :rating="rating" @update:rating="rating = $event" />` | 押した星で評価を保存します。今と同じ星を押すと未評価に戻します。表示は `rating` に従うので、`@update:rating` で受けた値（`null` は未評価）を Skin の側で入れ直します |
| `<TagBar>` | `<TagBar :overrideMediaId="id" />` | 付いているタグの表示・× で外す・+ の入力欄で候補から付ける（無い名前は作って付ける）。名前・色の変更はできません。`overrideMediaId` が無いときは案内だけを出します |

本体の右パネルやビューアーで評価・タグを変えると、どちらの部品も読み直します。自前で評価やタグを出している Skin は、`api.events.onMediaRatingChanged` / `onMediaTagsChanged` / `onTagUpdated` で受け取って出し直します（[イベントの購読](#イベントの購読)）。

### 動画のプレビュー

動画を動かして見せる部品は 2 つあります。どちらも親の要素に重ねて出すので、親の要素は `position: relative` か `absolute` にします。`media-type` が `video` のときだけ動きます（省略すると動画として扱います）。

| 部品 | いつ流れるか | 見せ方を決めるのは |
|------|-------------|------------------|
| `<hover-preview :media-id :media-type>` | 親の要素にマウスを乗せている間 | 利用者（設定 → 表示 の「マウスを乗せたときの動き」: オフ / プレビュー / コンタクトシートを切り替え）。作者は置くかどうかだけを決めます |
| `<preview-clip :media-id :media-type :seconds :start-sec :loop>` | 置いた時点から | 作者（置けば流れます。利用者の「マウスを乗せたときの動き」の設定は見ません） |

- **`<hover-preview>`**: 本体の一覧と同じ部品です。`<media-grid>` のセルには既定で入っていて、`<media-grid hover-preview="off">` で外せます
- **`<preview-clip>`**: サムネイルの位置（`start-sec` を渡せばその位置）から `seconds` 秒（既定 5）を無音でくり返します。同じ動画で `start-sec` だけ替えると、読み込み直さずにその位置へ飛びます。`loop` を `false` にすると、1 回流したら動画が消えて下の絵に戻ります
- **`<preview-clip>` が止まるとき**: 見えていない間（裏のタブ・最小化）と、アプリのメインの窓にフォーカスが無い間（ビューアーで見ている・ほかのアプリを触っている）は止まります。一覧の中で再生できない動画（`api.media.getPreviewInfo` の `playable` が `false`）では何も出しません
- **収め方**: `<preview-clip>` の動画の収め方は、CSS 変数 `--preview-clip-fit`（既定 `cover`）か `.preview-clip video` で変えられます

```html
<div class="hero" style="position: relative">
  <img :src="heroSrc" />
  <preview-clip v-if="skinSettings.hero_preview" :media-id="hero.media_id" :media-type="hero.media_type" :seconds="8" />
</div>
```

### 右クリックメニュー

`api.ui.showContextMenu({ mediaId, x, y })` で、デフォルト表示と同じコアの右クリックメニュー（コアの項目 + Extension が追加した項目）を出せます。メニューは iframe の外側にコアが描くので、Skin の枠に切られません。`x` / `y` は iframe の中の `clientX` / `clientY` をそのまま渡します（iframe の位置はコアが足します）。対象は `mediaId` の 1 件です。メニューは外のクリック・Esc・項目の選択で閉じます。

```js
// <media-grid @contextmenu="onItemContextMenu" /> や、自前のカードの @contextmenu.prevent から呼ぶ
function onItemContextMenu(item, event) {
  api.ui.showContextMenu({ mediaId: item.media_id, x: event.clientX, y: event.clientY })
    .catch((e) => console.error('[skin-hello] context menu failed', e))
}
```

`<media-grid>` の右クリックは `contextmenu` イベント（`item, event`）として Skin に渡るので、これと組み合わせます。自前のメニューを描いてもかまいません。

### 右パネル

`api.panel.setMedia(item)` で、コアの右パネルに出すメディアを渡します（右パネルが閉じていれば開きます）。`api.panel.setMedia(item, { open: false })` にすると、右パネルを自動では開かずに中身だけ渡します。ユーザーが右端のボタンで右パネルを開いたときに、そのメディアの情報・タグが出ます。カバーフローのように「選んでいるもの」が頻繁に変わる Skin では、こちらを使うと画面が勝手に狭くなりません。

manifest の `layout.rightPanel` を `false` にすると右パネル自体が置かれないので、`setMedia` は効きません。

### 自前で取った一覧の更新

`<media-provider>` は、ファイルの取り込み・監視での追加や削除・書庫の展開などでライブラリの中身が変わると、自分で一覧を取り直します。`api.media.search` などで**自前に取った一覧**は自動では変わらないので、`api.events.onLibraryChanged(cb)` で変化を受け取って取り直してください。

書庫を何本もコピーしたときなどは続けて何度も届くので、少し待ってまとめてから取り直します。取り直す間も今の一覧を出したままにして、スクロール位置や選択を保つと、使っている人の邪魔になりません。

```js
let timer = null
api.events.onLibraryChanged(() => {
  clearTimeout(timer)
  timer = setTimeout(() => {
    // 「読み込み中」は出さず、取れたら差し替える
    api.media.search({ limit: 60, sort: 'imported', order: 'desc' })
      .then((items) => { shelf.value = items })
      .catch((e) => console.error('[my-skin] refresh failed', e))
  }, 400)
})
```

### ステータスバーの件数

コアのステータスバー（画面の左下）の件数は、タブごとに出ます。Skin のタブでは次のように決まります。

| Skin の作り | 件数 |
|---|---|
| `<media-provider>` で一覧を出す | `<media-provider>` の件数が自動で出る |
| `api.ui.setItemCount(count)` を呼ぶ | 渡した件数が出る（自動の件数より優先）。`null` を渡すと出さない |
| どちらも使わない | 出さない |

一覧が 1 つで `<media-provider>` を使わない Skin（Archive Shelf の本棚など）は、表示中の件数を渡します。棚を何本も並べるような Skin では「件数」に決まった意味が無いので、`null` を渡して出さないようにします（Cinema はホームでは出さず、検索結果を開いている間だけその件数を出します）。一度 `setItemCount` を呼ぶと、そのタブでは以後 `<media-provider>` の自動の件数を使いません。

```js
// 表示中の一覧の件数をステータスバーに出す
watch(() => items.value.length, (n) => {
  api.ui.setItemCount(n).catch(() => {})
}, { immediate: true })
```

## setup.js

`setup/` の JS は、次の引数を受け取る関数の本体として実行されます。最後に `return` したオブジェクトが、テンプレートから参照できる値になります。

`api`・`ref`・`reactive`・`computed`・`watch`・`watchEffect`・`skinFilters`・`skinTextQuery`・`skinSettings`

- **`nextTick` は渡されません**: 描き直しのあとの DOM を触りたいときは、`requestAnimationFrame` で次の描画まで待ちます
- **`skinSettings` は既定値込み**: 利用者がまだ保存していない項目にも manifest の `default` が入っているので、`skinSettings.grid_columns` のようにそのまま読めます。設定画面で変わると `skinSettings` の中身が書き換わるので、`watch` で受け取れます

```js
// 検索条件に一致する件数を表示する
const total = ref(0)

async function refreshCount() {
  try {
    total.value = await api.media.count({ query: skinTextQuery.value || '' })
  } catch (e) {
    console.error('[skin-hello] count failed', e)
  }
}

// immediate: true の watch が参照する変数・関数は、watch より前に宣言しておく
watch(skinTextQuery, refreshCount, { immediate: true })

function openItem(mediaId) {
  api.media.open(mediaId)   // 通常どおりビューアーで開く
}

return { total, openItem }
```

Skin の `api` は Promise を返します（Extension の `app.*` とは違い、非同期です）。例外は `api.i18n.t()` / `api.i18n.locale` で、Skin の中で引くだけなので同期です。

## Skin 自身の翻訳

Skin の UI に出す文字列は直書きせず、Skin 自身の翻訳ファイルから引きます。manifest に `locales` を書くと、コアが表示言語のファイルを Skin に渡します（そのファイルが無ければ `ja` → `en` の順で探します）。

```json
// locales/ja.json（キーは平らに書いても、入れ子にしてもよい）
{
  "hello.loading": "読み込み中…",
  "hello.count": "{count} 件"
}
```

| 場所 | 書き方 |
|------|--------|
| layout.html | <code v-pre>{{ t('hello.count', { count: total }) }}</code> |
| setup.js | `api.i18n.t('hello.count', { count: total.value })`、表示言語は `api.i18n.locale`（`'ja'` / `'en'`） |

`{name}` の部分は `params` で置き換わります。キーが見つからないときはキーがそのまま出ます。コアの翻訳を引くときは従来どおり `$t` を使います。

## Skin で使える `api`

Skin に渡される `api` は、コアが決めた**固定の一覧**です。Extension の `permissions` のように宣言で増やすことはできません。「Skin を入れても見た目が変わるだけで、データやシステムには触れない」ことを保証するためです。

| API | 内容 |
|-----|------|
| `api.media.search(params)` | メディア検索（棚のような一覧向け）。**1 回に返すのは 500 件まで**で、続きは `offset` で取る。manifest の `mediaFilter` が自動で合成される（`params` の側で上書きできる）。引数は [検索の引数](#検索の引数) |
| `api.media.searchCount(params)` | `api.media.search` と同じ絞り込み（`filterGroups`・manifest の `mediaFilter` を含む）に当てはまる件数。`search` で全件を読み足す一覧が、先に全体の高さを決めるのに使う |
| `api.media.searchPaged(params)` | 検索構文の文字列（`query`）と `limit` / `offset` によるページング検索（大量件数の仮想スクロール向け）。`sortKey` は `imported_at` / `path` / `filename` / `mtime` / `size` / `view_count` / `last_viewed` / `rating`（未評価は末尾）/ `random:<種>`（種で決まる並びなので、ページに分けても重複・抜けが出ない）、`sortDir` は `asc` / `desc`。フォルダの直下だけなら検索構文に `dir:<ソースの ID>:<パス>`。manifest の `mediaFilter` は合成されない（要るなら `query` に `type:…` を書く） |
| `api.media.count({ query, includeAbsent? })` | 検索構文に当てはまる件数だけを取得。**引数はオブジェクト**で、文字列をそのまま渡すと常に 0 が返る。manifest の `mediaFilter` は合成されない（`api.media.search` と対象をそろえるなら `searchCount`） |
| `api.media.open(mediaId)` / `api.media.openViewer(...)` | メディアを開く（`open` は「設定 → 開き方」に従う。デフォルト表示のダブルクリックと同じ） |
| `api.media.getMetadata(mediaId)` / `api.media.getByIds(ids)` | 詳細情報の取得 |
| `api.media.getExtInfo(mediaId)` | アイテムごとに Extension が持っている情報（YouTube の再生数など）。`[{ extensionId, name, fields: [{ key, label, value, raw }] }]` で、`label` は表示名（表示言語）、`value` は整形した値（例: `4.5億 回`）、`raw` は保存してある値。本体の右パネルと同じ名前・同じ形の値になる。表示用の HTML と `_` で始まるキーは含めない。**呼ぶたびに本体が Extension に問い合わせる**ので、一覧の全部のカードでは呼ばず、選んだ・止まったアイテムで呼ぶ |
| `api.media.getPreviewInfo(mediaId)` | 動画のプレビューに要るもの（読み取りだけ）。`{ durationSec, startSec, playable, frames: [{ timeSec, url }] }`。`startSec` はサムネイルの位置、`playable` は Skin の中の `<video>` で再生できるか、`frames` は作ってあるコンタクトシートのコマ。`<hover-preview>` / `<preview-clip>` を置くだけなら自分で呼ぶ必要は無い |
| `api.media.setRating(mediaId, rating)` | 評価を変える（1〜5 の整数、`null` で未評価）。Extension の `app.media.setRating` と同じ処理で、本体の右パネル・ビューアーにも反映される |
| `api.media.recordView(mediaId)` | 閲覧を記録する（閲覧回数と最後に見た日時）。Skin 独自のプレーヤーで開いたときに呼ぶ |
| `api.webBookmark.getSiteBadge(mediaId)` | Web ブックマークのサイトのバッジ（YouTube などの Adapter が登録したもの）。`{ name, svgIcon }` か `null`（Web ブックマークでない・どのサイトにも当たらない）。`svgIcon` は本体が無害化済みなので `v-html` で出してよい。`<media-grid>` のセルは自分で出す |
| `api.archive.listPages(mediaId)` / `api.archive.readPage(mediaId, entryPath)` | 書庫の画像ページの一覧 / そのページの画像（data URL）。一覧は本体のビューアーと同じページ順（パスの自然順。`9` → `10` → `100`）で返るので、**Skin の側で並べ替えない**（`sort()` するとバイト順に戻る） |
| `api.viewer.getSettings()` / `api.viewer.saveVolume(volume)` | コアのビューアー設定（音量・シークの刻み・読み方向・見開き）の取得（項目は [Skin の中で動画・画像・書庫を開く](#skin-の中で動画・画像・書庫を開く)） / 「前回の音量」（0〜1）をビューアーと共有して保存（設定そのものは変えない） |
| `api.thumb.regenerateSingle(mediaId)` | サムネイル 1 件の再生成 |
| `api.thumb.ensureLarge(mediaId)` | L サイズ（`?size=l`）を裏で作る。作れたら（作ってあれば）`true`（[L サイズのサムネイル](#l-サイズのサムネイル)） |
| `api.tags.list()` | タグの一覧 |
| `api.tags.listForMedia(mediaId)` | そのメディアに付いているタグ（`[{ tagId, name, parentTagId, path, source, color }]`。`path` は `親/子` のパス） |
| `api.tags.add(mediaId, tagName)` / `api.tags.remove(mediaId, tagName)` | タグを付ける / 外す。`tagName` は `親/子` のパスも可。`add` は無ければ作り、祖先も付ける。出どころは利用者の操作として `user` になる。名前の誤りは本体が通知で知らせ、Promise は失敗する。`remove` に名前だけを渡して同じ名前のタグが 2 つ以上あると、`tag_name:ambiguous` で断られる（パスで指定する） |
| `api.source.list()` / `api.source.folderList(libraryId?)` | ソース・フォルダの一覧。ソースの `relative_root` は、フォルダの `storagePath` のうちソースより上の部分（パンくずなどに使う）。`folderList` はソースの全ファイルを読んで作るので、ツリー全体を作るときに 1 回だけ呼ぶ |
| `api.source.childFolders(libraryId, storagePath?)` | フォルダの直下のフォルダだけ（`storagePath` を省くとソースの直下）。配下の量によらず速いので、フォルダを辿る画面は移動のたびにこちらを使う |
| `api.search.availableFilters()` | Extension が追加した検索トークンの一覧（`[{ token, label, extensionName }]`）。`api.media.search` の `metaFilters` にそのまま使える |
| `api.search.clear()` | このタブの検索文字列と絞り込みをすべてクリア（検索バーの × と同じ） |
| `api.search.addFilter({ label, value })` / `api.search.removeFilter(id)` | このタブの絞り込み（検索バーの pill）を足す / 外す。`value` は検索構文の語で、同じ値があれば足さない。`id` は `skinFilters` の要素の `id`。フォルダツリーで選んだのと同じ値（`folder:…` / `library:…`）を置けば、Skin の中の移動とフォルダツリーがそろう |
| `api.search.setSort({ sortKey?, sortDir? })` | このタブの並び順を変える。`sortKey` は `imported_at` / `path` / `filename` / `mtime` / `size` / `random:<種>`（種は整数）、`sortDir` は `asc` / `desc`（`<sort-button>` と同じ。それ以外は失敗する）。`path` / `filename` はエクスプローラーと同じ自然順 |
| `api.storage.get(key)` / `api.storage.set(key, value)` | この Skin 専用の保存領域（文字列） |
| `api.hooks.notifyMediaFocused(mediaId)` | 選択中のメディアが変わったことを Extension に知らせる（`media-focused` Hook） |
| `api.events.*` | 本体で起きたことの購読（[イベントの購読](#イベントの購読)） |
| `api.layout.set({ iconRail?, leftPanel?, rightPanel? })` / `api.layout.toggle(part)` | コアが Skin の外側に描くアイコンパネル・左パネル・右パネルの表示切替 |
| `api.panel.setMedia(item \| null, { open? })` | コアの右パネルに表示するメディア（`item` は `media_id` を持つオブジェクトか ID の文字列。中身はコアが取り直す）。`null` で空にする。`open: false` なら自動では開かない（[右パネル](#右パネル)） |
| `api.ui.showContextMenu({ mediaId, x, y })` | コアの右クリックメニューを iframe の外側に出す（[右クリックメニュー](#右クリックメニュー)） |
| `api.ui.setItemCount(count \| null)` | ステータスバーに出す件数を決める。`null` で出さない（[ステータスバーの件数](#ステータスバーの件数)） |
| `api.i18n.t(key, params?)` / `api.i18n.locale` | Skin 自身の翻訳と表示言語（同期。[Skin 自身の翻訳](#skin-自身の翻訳)） |
| `api.currentTabId` | この Skin が表示されているタブの ID |

### 検索の引数

`api.media.search` / `api.media.searchCount` に渡すオブジェクトの項目です。

| 項目 | 内容 |
|------|------|
| `sort` | `imported`（取り込み日時。既定）/ `view_count` / `last_viewed`（未閲覧は末尾）/ `name`（ファイル名。エクスプローラーと同じ自然順）/ `rating` / `random` |
| `order` | `asc` / `desc`（既定 `desc`） |
| `limit` / `offset` | 件数（既定 50・最大 500）と、何件目から取るか。500 件を超える一覧は `offset` をずらして読み足す |
| `seed` | `sort: 'random'` のときの種（整数）。渡すと種で決まる並びになり、`offset` でページに分けても重複・抜けが出ない。渡さなければ呼ぶたびに並びが変わる |
| `mediaType` | `image` / `video` / `archive` / `web_bookmark` / `has_video`（ローカルの動画 + 動画の長さが取れた Web ブックマーク）/ `virtual`（書庫の中のアイテム）/ `other`。配列で渡すとどれか（`image` / `video` / `archive` / `web_bookmark` の中から） |
| `mediaTypeAnd` | `mediaType` に AND で足す種類（`virtual` など） |
| `hasDuration` | `true` で動画の長さを持つものだけ |
| `tags` | タグ名の配列。すべてが付いているもの |
| `ratingMin` / `ratingMax` | 評価の範囲（未評価は 0 として比べる） |
| `date` | 更新日時: `today` / `week` / `month` / `year` |
| `source`（= `libraryId`） | ソースの ID |
| `folder` | `<ソースの ID>:<パス>` ならそのフォルダの中（サブフォルダを含む。フォルダの境目で引くので、`Photos` で `Photos2` は当たらない）。パスだけなら、頭が一致するもの |
| `metaFilters` | Extension の検索トークン（`[{ token, value }]`。`token` は `api.search.availableFilters()` の `token`） |
| `text` | 検索バーと同じ検索構文の文字列（`filename:`・`tag:`・`-語`・OR など） |
| `filterGroups` | 上の絞り込みの項目を持つオブジェクトの配列。どれかの組に当てはまるものを 1 回でまとめて引き、まとめて並べて `limit` で切る（棚の列に複数の条件を持たせるとき）。いちばん上に書いた絞り込みとは AND |

```js
// 「すべて見る」で 200 件ずつ読み足す
const params = { mediaType: 'video', sort: 'random', seed: 12345 }
const total = await api.media.searchCount(params)
const page = await api.media.search({ ...params, limit: 200, offset: loaded.length })
```

### イベントの購読

`api.events.*` は、どれも `Promise<解除の関数>` を返します。

| API | いつ届くか | `cb` に渡るもの |
|-----|-----------|----------------|
| `onThumbGenerated(cb)` | サムネイル（手で選んだものを含む）が作り直された | `mediaId` |
| `onMediaRatingChanged(cb)` | 評価が変わった（本体の右パネル・ビューアー・Skin のどこから変えても） | `{ mediaId, rating }`。200 件を超える一括の評価では 1 回だけ `{ mediaId: '', rating, bulk: true }` が届く（対象は届かないので、表示中のものを取り直す） |
| `onMediaViewed(cb)` | 閲覧が記録された | `{ mediaId, viewCount, lastViewedAt }` |
| `onContactSheetUpdate(cb)` | コンタクトシートが更新された | `{ mediaId, frames }` |
| `onLibraryChanged(cb)` | ライブラリの中身が変わった（取り込み・監視・削除・ソースの追加と削除・書庫の展開など） | なし。[自前で取った一覧の更新](#自前で取った一覧の更新) |
| `onMediaTagsChanged(cb)` | メディアのタグが付け外しされた | `{ mediaId, bulk? }`。`bulk` のときは `mediaId` が空なので、表示中のものを読み直す |
| `onTagUpdated(cb)` | タグそのもの（名前・色・作成・削除）が変わった | なし |

```js
const stop = await api.events.onMediaRatingChanged(({ mediaId, rating, bulk }) => {
  if (bulk) refreshVisible()
  else if (detail.value?.media_id === mediaId) detail.value.rating = rating
})
// 要らなくなったら stop() で解除する
```

一覧に無い機能が必要な場合:

- **評価・タグの付け外し以外の書き込みが必要** → 別に Extension を作り、メニューや Hook で処理します。ファイルの操作（ゴミ箱・移動・名前の変更など）は `api.ui.showContextMenu` で本体の右クリックメニューに任せられます。Skin から `media-focused` を知らせれば、Extension 側がプレビューのバッジなどを出せます。
- **読み取り・イベントの購読が足りない** → `window.__TAURI__` などに手を伸ばさず、コアへの機能追加を要望してください。

## Skin の中で動画・画像・書庫を開く

ダブルクリックでコアのビューアーを開く（`api.media.open`）代わりに、Skin の中に自前のプレーヤーを置くこともできます。

| 種類 | 開き方 |
|------|--------|
| 動画 | `<video src="http://thumb.localhost/media/{mediaId}?size=full">`。いつも元のファイルが返ります。Range に対応しているのでシークできます |
| 画像 | `<img src="http://thumb.localhost/media/{mediaId}?size=full">`（書庫の中の画像も、コアが書庫から取り出して返します）。Range の無い画像の要求には、ファイル全体を返します。**256MB を超える画像**は元のファイルを返さず、L サイズ（長辺 1280px。無ければその場で作る）で代えます |
| 書庫 | `api.archive.listPages(mediaId)` でページの一覧を取り、`api.archive.readPage(mediaId, entryPath)` で 1 ページずつ読みます。一覧はページ順で返るので、並べ替えずにそのまま使います |
| Web ブックマーク | `?size=full` の対象外です。コアの「開く」（`api.media.open`）に任せます |

あわせて次のことを行うと、コアのビューアーと同じ使い心地になります。

- **再生できるかを確かめる**: 中身が MPEG-TS の動画などは、Skin の中の `<video>` では再生できません。先に `api.media.getPreviewInfo(mediaId)` を見て、`playable` が `false` なら Skin の中では開かず、デフォルトのビューアー（`api.media.open`）で開くよう案内します
- **閲覧を記録する**: 開いたら `api.media.recordView(mediaId)` を呼びます（書庫のページ送りでは呼びません）
- **ビューアー設定に合わせる**: `api.viewer.getSettings()` で、コアのビューアーと同じ設定が取れます（下の表）。「前回の音量を引き継ぐ」設定のときは、音量を変えたら `api.viewer.saveVolume(volume)` でビューアーと共有します
- **全画面**: iframe の中の要素は Fullscreen API（`element.requestFullscreen()`）で全画面にできます。**Esc では解けない**ので、Skin が自分でキー操作を受けて `document.exitFullscreen()` を呼びます

| `api.viewer.getSettings()` の項目 | 内容 |
|------|------|
| `volumeMode` | `'default'`（毎回既定の音量）/ `'inherit'`（前回の音量を引き継ぐ） |
| `defaultVolume` / `lastVolume` | 既定の音量 / 前回の音量（0〜1。前回が無ければ `null`） |
| `initialVolume` | 開いたときの音量（`inherit` なら前回、無ければ既定。コアのビューアーと同じ決まり） |
| `volumeStep` | ホイール 1 回の音量の変化（0.01〜0.1） |
| `seekStepSec` | シークの刻み（秒） |
| `readingDirection` | 書庫の読み方向（`'rtl'` 右綴じ / `'ltr'` 左綴じ） |
| `defaultSpread` | 書庫を見開きで開くか |

```js
async function openPlayer(item) {
  if (item.media_type === 'web_bookmark') return api.media.open(item.media_id)
  if (item.media_type === 'video') {
    const info = await api.media.getPreviewInfo(item.media_id)
    if (!info.playable) {
      unplayable.value = true   // 「デフォルトのビューアーで開く」を案内し、押されたら api.media.open を呼ぶ
      return
    }
  }
  playerSrc.value = `http://thumb.localhost/media/${item.media_id}?size=full`
  api.media.recordView(item.media_id).catch(console.error)
}
```

参照実装は `skin-coverflow` の `setup/03-player.js` と `styles/03-player.css` です。

## Skin でできないこと

Skin の HTML / JS / CSS はアプリ本体とは別の環境（`sandbox` 属性付きの iframe）で動きます。この中からは Tauri の内部 API（`__TAURI__` 系）を呼んでも拒否され、`fetch` / `XMLHttpRequest` / `WebSocket` / `EventSource` は CSP で止まり、アプリ本体の画面（DOM）にも触れません。コアの機能は `api.*` 経由でだけ使えます。`v-html` と `eval` / `new Function` は iframe の中で完結するので使えます。layout.html の `<script>` は Vue テンプレートのコンパイルエラーになり Skin が表示されないので書けません。

`localStorage` も使えません（別オリジンのため）。Skin の保存には `api.storage` を使います。

これらの「動かない書き方」は、Skin をインストールしたときと `.wce` に固めるときに検出して、通知センターと標準エラーに警告を出します（コメントの中は数えません。インストールは止めません）。

| できないこと | 代わりに |
|------|------|
| `window.__TAURI__` 経由の IPC | `api.*`。足りなければコアへの機能追加を要望する |
| `fetch` などの通信 | 通信が要る処理は Extension に同梱する |
| アプリ本体の DOM・ストア | アイコンパネル等は `api.layout`、右パネルは `api.panel.setMedia`、右クリックメニューは `api.ui.showContextMenu` |
| `localStorage` | `api.storage` |
| layout.html の `<script>` | `setup/` か `skin/` に置く |
| 本体のツールチップ（`data-tooltip` など） | iframe の中には本体のツールチップの層が届かない。`title` 属性か、Skin 自身の CSS で出す |
| 表に無い本体の部品（デフォルト表示の画面の部品など） | layout.html で使えるのは [主なコンポーネント](#layout-html) の表の部品だけ。ほかの名前を書いてもエラーにはならず、中身の無い要素として出るだけなので、表示されないときは名前を確かめる |

理由は [Skin はなぜこういう作りなのか](/develop/skin-design) にまとめています。

## 色と CSS 変数

コアと標準のコンポーネントは `--skin-*` の CSS 変数で配色しています。`theme` 型や `css_var` 付きの `color` 型の設定でこれらを変えると、Skin 全体の配色が切り替わります。

| 変数 | 用途 |
|------|------|
| `--skin-accent` | アクセントカラー |
| `--skin-bg-base` / `--skin-bg-surface` / `--skin-bg-elevated` | 背景（最背面 / カード / ホバー・選択時） |
| `--skin-text-primary` / `--skin-text-secondary` | 文字色 |
| `--skin-border` | 枠線 |
| `--wc-color-success` / `--wc-color-warning` / `--wc-color-danger` / `--wc-color-info` | 成功・警告・エラー・情報 |

独自の CSS 変数を足すこともできます。

Skin の配色は、Skin の外側にコアが描くタブバー・アイコンパネル・左右のパネル・ステータスバーにも当たります。Skin のテーマを変えると、そのタブの画面全体の色がそろって変わります。

コアは Skin の背景（`--skin-bg-base`）の明るさから、そのタブと Skin の iframe に `color-scheme`（`light` / `dark`）を当てます。`--wc-color-*` は CSS の `light-dark()` で定義されているので、Skin がライトでもダークでも読める色になります。テーマごとに成功・警告などの色を用意する必要はありません。種類を色味で分けたいときは、自分でも `light-dark(ライト用, ダーク用)` で書けます。

## コアの部品の見た目を CSS で変える

`<type-filter>` などのコアの部品と Skin の CSS は同じ iframe にあるので、Skin の `styles/` から部品のクラスを上書きして、大きさ・色・形を変えられます。部品の CSS は Vue の scoped（`.type-filter__btn[data-v-…]` のような形）なので、読み込み順に左右されないよう、**Skin のルート要素のクラスを前に付けて一段強く**します（例: `.my-root .type-filter__btn`）。

上書きしてよいのは次のクラス名・属性です。これ以外のクラスや要素の入れ子は、コアの都合で変わることがあります。

| 部品 | クラス名・属性 | 内容 |
|------|---------------|------|
| `<icon-rail-toggle>` | `.icon-rail-toggle` / `.icon-rail-toggle--open` | バーガーのボタンと、アイコンパネルを出しているときのボタン（既定は 32px 角） |
| | `.icon-rail-toggle__icon`、ボタンの `data-label` / `aria-label` | 3 本線のアイコン（`width` / `height` を上書きできる）と文言「サイドパネル」 |
| `<type-filter>` | `.type-filter` / `.type-filter__btn` / `.type-filter__btn--active` | 種別ボタンの並び・ボタン・選択中のボタン |
| | `.type-filter__label`、ボタンの `data-label` / `aria-label` | 種別の名前 |
| | ボタンの中の `svg` | 種別のアイコン（`width` / `height` を上書きできる） |
| `<sort-button>` | `.sort-wrap` / `.sort-key-btn` / `.sort-dir-btn` | 並び替えの枠・キーのボタン・昇順 / 降順のボタン |
| | `.sort-key-btn__label`、キーのボタンの `data-label` | 今選んでいるキーの名前（並び替えを変えると追従する） |
| | `.sort-menu` / `.sort-menu__item` / `.sort-menu__item--active` | 並び替えのメニュー |
| `<filter-panel>` | `.filter-wrap` / `.filter-btn` / `.filter-btn--active` / `.filter-btn__badge` | フィルターのボタンと、付いている数のバッジ |
| | `.filter-btn__label`、ボタンの `data-label` / `aria-label` | ボタンの文言「フィルター」 |
| | `.filter-panel` / `.filter-panel__label` / `.filter-pill` / `.filter-pill--active` / `.filter-panel__clear` | フィルターのパネル |

部品の中も `--skin-*` 変数で配色しているので、色はテーマを変えるだけでも追従します。

例として、種別のボタンを「アイコンだけ + マウスを乗せたら名前」にするには、名前を見た目からだけ消し（読み上げには `aria-label` が残ります）、`data-label` をツールチップにします。

```css
/* 文字は見た目からだけ消す */
.my-root .type-filter__label {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.my-root .type-filter__btn {
  position: relative;
}

/* マウスを乗せたら名前を出す */
.my-root .type-filter__btn::after {
  content: attr(data-label);
  position: absolute;
  top: calc(100% + 6px);
  left: 50%;
  padding: 4px 10px;
  border: 1px solid var(--skin-border);
  border-radius: 6px;
  background: var(--skin-bg-elevated);
  color: var(--skin-text-primary);
  font-size: 12px;
  white-space: nowrap;
  pointer-events: none;
  opacity: 0;
  transform: translateX(-50%);
}

.my-root .type-filter__btn:hover::after {
  opacity: 1;
}
```

並び替えのキー（`.sort-key-btn__label`）とフィルター（`.filter-btn__label`）も同じ形で書けます。参照実装は `skin-coverflow` の `styles/02-ctrl.css` です。

## 初期化に失敗したとき

`setup/` の JS が例外を投げると、コアは通知バーにエラー（Skin 名と例外メッセージ）を出し、そのタブの Skin を解除して標準の表示に戻します。Skin の選択は保存されません。よくある原因は、`watch(..., { immediate: true })` が参照する変数を、`watch` より後で宣言していることです。

## インストールと適用

1. Skin も Extension と同じく `.wce` にします（[手元で動かす](/develop/local#build)）。
2. Extension 管理欄の **スキン** 欄から追加します。
3. 適用したいタブで、スキン欄の **適用** を押します。**解除** で標準の表示に戻ります。

## 参考になる Skin

次の Skin のソースが参考になります（[ソースを読む](/develop/#reading-sources)）。

| Skin | 場所 | 内容 |
|------|------|------|
| `skin-hello` | [WhiteCanvas-samples](https://github.com/WhiteCanvas-dev/WhiteCanvas-samples/tree/main/skin-hello) | 最小構成のサンプル。`<media-provider>` を自前のグリッドで描画し、件数表示・ビューアー起動・`api.storage`・コアの右クリックメニューを使う |
| `skin-cinema` | [WhiteCanvas-skin-cinema](https://github.com/WhiteCanvas-dev/WhiteCanvas-skin-cinema) | 動画向けの Skin。横スクロールの棚・仮想スクロール・独自の詳細モーダル。棚ごとの絞り込みを `filterGroups` でまとめて 1 回で引く・並び替え・「すべて見る」を `searchCount` と `offset` で読み足す・ヒーローの L サイズを `api.thumb.ensureLarge` で作ってから出す・`<preview-clip>`（ヒーローと詳細）と `<hover-preview>`（カード）・`<RatingStars>` / `<TagBar>` |
| `skin-archive` | [WhiteCanvas-skin-archive](https://github.com/WhiteCanvas-dev/WhiteCanvas-skin-archive) | 書庫（漫画など）と画像向けの本棚風 Skin。`api.source.childFolders` と `dir:` でフォルダの直下だけを引いて辿る・`api.search.addFilter` でフォルダツリーと同じ絞り込みにそろえる・`api.storage` に保存するお気に入り（手動の並び・まとめ）・ポインターのイベントでのドラッグ & ドロップ |
| `skin-coverflow` | [WhiteCanvas-skin-coverflow](https://github.com/WhiteCanvas-dev/WhiteCanvas-skin-coverflow) | 3D で横に流れるカバーフロー。中央の前後だけを取得・描画する作り、Skin 自身の翻訳、コアの部品（種別・並び替え・フィルター）の見た目の上書き、Skin 独自のプレーヤーの参照実装（`getPreviewInfo` の `playable` で再生できるかを見る）。中央のアイテムの情報の板に `api.media.getExtInfo`・`api.webBookmark.getSiteBadge`・`getPreviewInfo` のコマを使う |

`skin-cinema`・`skin-archive`・`skin-coverflow` はアプリに同梱されていませんが、Extension 欄の **探す** から入れられます。`skin-hello` は、サンプル集の README の手順で `.wce` を作ってインストールします。
