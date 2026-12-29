# Skin の作り方

Skin は、タブのメイン領域の見た目を丸ごと差し替える Extension です。サムネイルの並べ方・ツールバーの構成・配色などを自由に作れます。タブごとに別の Skin を適用できます。

Skin は**見た目のためのもの**です。メディアの検索や表示のための操作はできますが、ライブラリの中身を書き換えられるのは**評価とタグの付け外しだけ**です（本体の画面で利用者がその場で直せて、取り消しも簡単なもの）。メモ・ファイル・メタデータ・タグそのもの（名前・色・削除）を書き換える API はありません（[Skin で使える `api`](./skin-api#skin-で使える-api)）。Skin の HTML / JS / CSS はアプリ本体とは別の環境（sandbox iframe）で動きます。なぜそうなっているかは [Skin はなぜこういう作りなのか](/develop/skin-design) を読んでください。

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
| `<media-provider>` | 現在のタブの検索条件に合うメディアを渡す（`items` / `totalCount` / `loading` / `error` / `requestItemRange(start, end)` / `loadAllIds()`。`items` のまだ読んでいない番号は `null`。`loadAllIds()` は条件に合う全部の `media_id` を返すので「全て選択」に使える。並びは決まっていない。本体 0.1.9 から）。描画は Skin が行う。`query` に検索構文の文字列を渡すと、タブの検索条件と manifest の `mediaFilter` の代わりにそれで引く（例: `query="type:has_video"`）。ライブラリが変わると自分で取り直し、件数はステータスバーに自動で出る（[ステータスバーの件数](#ステータスバーの件数)） |
| `<media-grid>` | 仮想スクロール付きのサムネイル一覧（描画まで含む）。属性は `items`（必須。`<media-provider>` の `items`）・`mode`（`grid` / `justified` / `masonry`。既定 `grid`）・`grid-columns`（既定 5）・`mosaic-columns`（既定 4）・`row-height`（既定 160）・`gap`（既定 6）・`total-count`・`request-item-range`・`hover-preview`（`"off"` でマウスオーバーのプレビューを外す）。イベントは `select`（`item`。もう一度押して選択を外すと `null`）・`open`（`item`）・`contextmenu`（`item, event`。[右クリックメニュー](#右クリックメニュー)） |
| `<tool-bar>` | ツールバー（`start` / `center` / `end` のスロット） |
| `<icon-rail-toggle>` | アイコンパネルを出すバーガー（[アイコンパネルの出し方](#アイコンパネルの出し方)） |
| `<search-bar>` | 検索欄（タブの検索条件に連動）。`standalone` を付けるとタブから切り離した Skin 独自の検索欄になり、`v-model` で文字列を受け渡す。ほかに `placeholder`・`allowed-prefixes`（候補に出す頭の語を絞る）・`available-types`（`type:` の選択肢を絞る） |
| `<type-filter>` | 種別の絞り込み（すべて / 画像 / 動画 / 書庫 / 仮想 / Web ブックマーク / その他） |
| `<sort-button>` | 並び替え（インポート日時 / パス / ファイル名 / 更新日時 / ファイルサイズ / ランダム）と昇順 / 降順。ランダムの間は昇順 / 降順の代わりに「混ぜ直す」のボタンが出る |
| `<filter-panel>` | フィルター（更新日時: 今日 / 7 日以内 / 1 か月以内 / 1 年以内） |
| `<RatingStars>` | 評価の星（`:media-id` / `:rating` / `@update:rating`）。[評価とタグ](#評価とタグ) |
| `<TagBar>` | タグ欄（`:overrideMediaId`）。[評価とタグ](#評価とタグ) |
| `<hover-preview>` | 動画のサムネイルにマウスを乗せたときのプレビュー（`:media-id` / `:media-type`）。[動画のプレビュー](#動画のプレビュー) |
| `<preview-clip>` | 置いた時点から動画を無音で流すプレビュー（`:media-id` / `:media-type` / `:seconds` / `:start-sec` / `:loop`）。[動画のプレビュー](#動画のプレビュー) |

`<type-filter>`・`<sort-button>`・`<filter-panel>` はデフォルト表示のツールバーと同じ部品で、このタブの検索状態を変えます（`<media-provider>` の一覧もそれに従います）。属性は無く、置くだけで動きます。見た目は Skin の CSS で変えられます（[コアの部品の見た目を CSS で変える](./skin-api#コアの部品の見た目を-css-で変える)）。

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
| `skinFilters` | 現在の絞り込み（`{ id, label, value, or? }` の配列。`id` は `api.search.removeFilter` に渡す。`or` は [「どれか」のピル](./skin-api#or-pills)のときだけ入る） |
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
- **見た目**: 既定は 3 本線のアイコンで、文言（マウスを乗せたときの名前・読み上げ）は「サイドパネル」です。アイコンは中に書いた要素で差し替えられ、大きさや色は CSS で変えられます（[コアの部品の見た目を CSS で変える](./skin-api#コアの部品の見た目を-css-で変える)）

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

本体の右パネルやビューアーで評価・タグを変えると、どちらの部品も読み直します。自前で評価やタグを出している Skin は、`api.events.onMediaRatingChanged` / `onMediaTagsChanged` / `onTagUpdated` で受け取って出し直します（[イベントの購読](./skin-api#イベントの購読)）。

### 動画のプレビュー

動画を動かして見せる部品は 2 つあります。どちらも親の要素に重ねて出すので、親の要素は `position: relative` か `absolute` にします。`media-type` が `video` のときだけ動きます（省略すると動画として扱います）。

| 部品 | いつ流れるか | 見せ方を決めるのは |
|------|-------------|------------------|
| `<hover-preview :media-id :media-type>` | 親の要素にマウスを乗せている間 | 利用者（設定 → 表示 の「マウスを乗せたときの動き」: オフ / プレビュー / コンタクトシートを切り替え）。作者は置くかどうかだけを決めます |
| `<preview-clip :media-id :media-type :seconds :start-sec :loop>` | 置いた時点から | 作者（置けば流れます。利用者の「マウスを乗せたときの動き」の設定は見ません） |

- **`<hover-preview>`**: 本体の一覧と同じ部品です。`<media-grid>` のセルには既定で入っていて、`<media-grid hover-preview="off">` で外せます
- **`<preview-clip>`**: サムネイルの位置（`start-sec` を渡せばその位置）から `seconds` 秒（既定 5）を無音でくり返します。同じ動画で `start-sec` だけ替えると、読み込み直さずにその位置へ飛びます。`loop` を `false` にすると、1 回流したら動画が消えて下の絵に戻ります
- **`<preview-clip>` が止まるとき**: 見えていない間（裏のタブ・最小化）と、アプリのメインの窓にフォーカスが無い間（ビューアーで見ている・ほかのアプリを触っている）は止まります。一覧の中で再生できない動画（`api.media.getPreviewInfo` の `playable` が `false`）では何も出しません
- **収め方**: `<preview-clip>` の動画の収め方は、CSS 変数 `--preview-clip-fit`（既定 `cover`）か `.preview-clip video` で変えられます。利用者の「サムネイルの収め方」に合わせるなら `--preview-clip-fit: var(--wc-thumb-fit, cover)` と書きます（本体 0.1.10 から）

```html
<div class="hero" style="position: relative">
  <img :src="heroSrc" />
  <preview-clip v-if="skinSettings.hero_preview" :media-id="hero.media_id" :media-type="hero.media_type" :seconds="8" />
</div>
```

### 右クリックメニュー

`api.ui.showContextMenu({ mediaId, x, y })` で、デフォルト表示と同じコアの右クリックメニュー（コアの項目 + Extension が追加した項目）を出せます。メニューは iframe の外側にコアが描くので、Skin の枠に切られません。`x` / `y` は iframe の中の `clientX` / `clientY` をそのまま渡します（iframe の位置はコアが足します）。対象は、ふつうは `mediaId` の 1 件です。メニューは外のクリック・Esc・項目の選択で閉じます。

```js
// <media-grid @contextmenu="onItemContextMenu" /> や、自前のカードの @contextmenu.prevent から呼ぶ
function onItemContextMenu(item, event) {
  api.ui.showContextMenu({ mediaId: item.media_id, x: event.clientX, y: event.clientY })
    .catch((e) => console.error('[skin-hello] context menu failed', e))
}
```

本体 0.1.9 からは、次の 2 つも渡せます。

- `mediaIds`: Skin で複数を選んでいるときの、選んでいる全部の ID。移動・コピー・タグ・ゴミ箱などがまとめて効きます。`mediaId` も含めてください（含まれていなければ `mediaId` の 1 件だけが対象になります）
- `timeSec`: 動画のコマの位置（秒）。「プログラムから開く」がその位置から開きます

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

`localStorage` も使えません（別オリジンのため）。Skin の保存には `api.storage` を使います。Skin が自分で出している画面（今どの一覧を開いているかなど）をタブごとに覚えて、起動し直したときや保存したビューで開き直したときに戻すには、`api.tab` を使います（[画面の状態をタブに預ける](./skin-api#tab-view-state)）。Skin の中のページを戻る / 進む（`Alt+←` / `Alt+→`・マウスのボタン）で行き来させるには `api.nav` を使います（[戻る / 進む](./skin-api#nav)）。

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

## Skin の API と CSS

Skin の中から使える `api` の一覧と、色・部品の見た目を CSS で変える方法は、[Skin の API と CSS](./skin-api) にまとめています。
