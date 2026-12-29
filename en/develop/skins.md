# Building Skins

A skin is an extension that replaces how a tab's main area looks: how thumbnails are laid out, what the toolbar contains, the color scheme, and so on. Each tab can use a different skin.

Skins are **for how things look**. They can search and open media for display, but the only library contents they can change are **ratings and adding or removing tags** (things users can fix on the spot in the app and easily undo). There is no API for changing notes, files, metadata, or the tags themselves (name, color, deletion); see [The `api` available to skins](./skin-api#the-api-available-to-skins).

Skin HTML / JS / CSS runs in an environment separate from the app (a sandbox iframe). See [Why Skins Are Built This Way](/en/develop/skin-design) for the reasoning.

## Structure

```text
my-skin/
├── manifest.json        # "type": "skin"
├── locales/             # Optional. The skin's own translations
│   ├── ja.json
│   └── en.json
└── skin/
    ├── layout.html      # Required. A Vue template
    ├── setup/           # Optional. State and data loading (or a single setup.js)
    │   └── 01-main.js
    ├── styles/          # Optional. CSS
    │   └── 00-base.css
    └── skin/            # Optional. Display-only JS that touches the DOM (or a single skin.js)
        └── 00-effects.js
```

| File | Role |
|------|------|
| `skin/layout.html` | The layout. Vue template syntax (`v-for`, `v-if`, `@click`, `:class`, `{{ }}`) works as-is |
| `skin/setup/*.js` (or `skin/setup.js`) | Runs inside a Vue `setup()`. Use `api` to search and so on; whatever you `return` is available in the template |
| `skin/styles/*.css` | Styles. A skin has its own iframe, so you can write plain CSS without affecting the rest of the app |
| `skin/skin/*.js` (or `skin/skin.js`) | Direct DOM work such as animations. Has no access to Vue state. Most skins don't need it |
| `locales/*.json` | Translations of the skin's UI strings (see [Translating your skin](#translating-your-skin)) |

Files inside `setup/`, `styles/`, and `skin/` are concatenated in **lexical order of their file names**. If order matters, number them: `00-utils.js`, `01-main.js`.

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
      "label": "Color theme",
      "default": "night",
      "options": {
        "night": { "label": "Night", "vars": { "--skin-bg-base": "#101318", "--skin-accent": "#5b9cff" } },
        "paper": { "label": "Paper", "vars": { "--skin-bg-base": "#f6f1e8", "--skin-accent": "#b5651d" } }
      }
    },
    "accent_color": { "type": "color", "label": "Accent color", "css_var": "--skin-accent", "default": "#5b9cff" },
    "grid_columns": { "type": "number", "label": "Columns", "min": 2, "max": 8, "step": 1, "default": 4 }
  }
}
```

| Field | Details |
|-------|---------|
| `type` | Set it to `"skin"`; without it the package isn't treated as a skin |
| `mediaFilter` | A filter applied automatically to tabs using this skin (for example, `{ "mediaType": "video" }` shows only videos). `"has_video"` means local videos plus web bookmarks whose video length is known (it means the same thing in the `<media-provider>` list and in `api.media.search`) |
| `layout` | Initial visibility of the icon bar, left panel, and right panel, which the core draws outside the skin. Defaults to `{ "iconRail": true, "leftPanel": true, "rightPanel": false }`. Switch them at runtime with `api.layout`. Users can override `iconRail` in Settings → Skin (see [How the icon bar is shown](#how-the-icon-bar-is-shown)). **With `rightPanel` set to `false`, the right panel isn't placed at all, and `api.panel.setMedia` shows nothing.** Skins that use the right panel set it to `true` (it stays closed until it has something to show) |
| `locales` | Translation files for the skin's UI strings (for example, `{ "ja": "locales/ja.json", "en": "locales/en.json" }`). See [Translating your skin](#translating-your-skin) |
| `settings` | Setting entries. Skins can also use `theme` (switches a set of CSS variables), `color` with `css_var` (applied to a CSS variable immediately), and `select_or_input` |

## layout.html

Place components provided by the skin runtime using kebab-case tags. Components you leave out aren't shown. The tab bar and status bar, and the icon bar / left panel / right panel chosen in the manifest's `layout`, are drawn by the core outside the skin, so they don't go in layout.html.

```html
<div class="hs-root">
  <tool-bar>
    <template v-slot:start>
      <!-- Menu button that shows the icon bar. It hides itself while the icon bar is pinned -->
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
    <!-- Receive only the data and render it yourself -->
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

Main components:

| Component | Details |
|-----------|---------|
| `<media-provider>` | Supplies the media matching the current tab's search (`items`, `totalCount`, `loading`, `error`, `requestItemRange(start, end)`, `loadAllIds()`; positions in `items` that haven't been loaded yet are `null`. `loadAllIds()` returns the `media_id` of everything that matches, in no particular order, which is handy for "select all"; app 0.1.9 or later). The skin does the rendering. Pass a query string in `query` to fetch with it instead of the tab's search and the manifest's `mediaFilter` (for example, `query="type:has_video"`). It refetches on its own when the library changes, and its count appears in the status bar automatically (see [Item count in the status bar](#item-count-in-the-status-bar)) |
| `<media-grid>` | A virtual-scrolling thumbnail grid (includes rendering). Attributes: `items` (required; the `items` from `<media-provider>`), `mode` (`grid` / `justified` / `masonry`; default `grid`), `grid-columns` (default 5), `mosaic-columns` (default 4), `row-height` (default 160), `gap` (default 6), `total-count`, `request-item-range`, and `hover-preview` (`"off"` turns off the hover preview). Events: `select` (`item`; `null` when a second click deselects it), `open` (`item`), and `contextmenu` (`item, event`; see [Context menu](#context-menu)) |
| `<tool-bar>` | Toolbar (`start` / `center` / `end` slots) |
| `<icon-rail-toggle>` | Menu button that shows the icon bar (see [How the icon bar is shown](#how-the-icon-bar-is-shown)) |
| `<search-bar>` | Search box (bound to the tab's search). With `standalone`, it becomes a skin-private box detached from the tab, and the text goes through `v-model`. Also `placeholder`, `allowed-prefixes` (limits which prefixes are suggested), and `available-types` (limits the choices for `type:`) |
| `<type-filter>` | Type filter (All / Images / Videos / Archives / Virtual / Web bookmarks / Other) |
| `<sort-button>` | Sort order (import date / path / file name / modified date / file size / random) and ascending / descending. While random is selected, a "Shuffle again" button appears instead of ascending / descending |
| `<filter-panel>` | Filters (modified date: today / last 7 days / last month / last year) |
| `<RatingStars>` | Rating stars (`:media-id` / `:rating` / `@update:rating`). See [Ratings and tags](#ratings-and-tags) |
| `<TagBar>` | Tag field (`:overrideMediaId`). See [Ratings and tags](#ratings-and-tags) |
| `<hover-preview>` | Preview shown while hovering over a video thumbnail (`:media-id` / `:media-type`). See [Video previews](#video-previews) |
| `<preview-clip>` | A muted video preview that plays as soon as it is placed (`:media-id` / `:media-type` / `:seconds` / `:start-sec` / `:loop`). See [Video previews](#video-previews) |

`<type-filter>`, `<sort-button>`, and `<filter-panel>` are the same components as the default view's toolbar, and they change this tab's search state (the `<media-provider>` list follows it). They take no attributes; just place them. You can restyle them with your skin's CSS (see [Restyling core components with CSS](./skin-api#restyling-core-components-with-css)).

`<RatingStars>` and `<TagBar>` are written in PascalCase here, following the existing skins. layout.html is compiled as a Vue template, so `<rating-stars>` / `<tag-bar>` resolve to the same components (the same goes for the other components).

When an item is double-clicked, `<media-grid>` emits `open` and then calls the core's "open" (`api.media.open`) itself. You don't need to call `api.media.open` again from your `open` handler.

```html
<media-provider v-slot="{ items, totalCount, requestItemRange }">
  <media-grid :items="items" :total-count="totalCount" :request-item-range="requestItemRange"
              mode="justified" :row-height="skinSettings.row_height"
              @select="onSelect" @contextmenu="onItemContextMenu" />
</media-provider>
```

The icon bar, left panel, and right panel are drawn by the core outside the skin. Set their initial visibility with `layout` in the manifest and switch them with `api.layout.toggle('iconRail')` and friends. Choose what the right panel shows with `api.panel.setMedia(item)` (see [Right panel](#right-panel)).

From the template you can reference:

| Value | Details |
|-------|---------|
| `skinSettings` | Setting values. Entries the user hasn't saved yet are filled in from `default` in the manifest's `settings` |
| `skinFilters` | Current filters (an array of `{ id, label, value, or? }`; pass `id` to `api.search.removeFilter`. `or` is present only for ["any of" pills](./skin-api#or-pills)) |
| `skinTextQuery` | Current search text |
| `iconRailOpen` / `toggleIconRail()` | Whether the icon bar is shown, and a function that opens and closes the icon bar together with the side panel |
| `iconRailDocked` | Whether the icon bar is pinned to the left edge (see [How the icon bar is shown](#how-the-icon-bar-is-shown)) |
| `layoutState` | Visibility of the icon bar, left panel, and right panel |
| `t(key, params?)` | The skin's own translations (see [Translating your skin](#translating-your-skin)). Core translations use `$t` |

### How the icon bar is shown

There are two ways to show the icon bar.

| Style | What users see | What the skin does |
|-------|----------------|--------------------|
| Pinned | Always shown on the left edge, like the default view | Set `"iconRail": true` in the manifest's `layout` (also the default) |
| Menu button | Clicking it shows the icon bar and the side panel on top of the skin (the skin's width doesn't change). Clicking it again, or clicking the skin's view, hides them | Set `"iconRail": false` and place `<icon-rail-toggle>` anywhere in layout.html |

The core draws the icon bar itself outside the skin, so it can't go in layout.html. What the skin places is only the menu button that shows it.

```html
<tool-bar>
  <template v-slot:start>
    <icon-rail-toggle />
  </template>
</tool-bar>
```

- **Users can change it**: In Settings → Skin, users can choose "Skin default", "Always show", or "Menu button" for each skin. The manifest's `layout.iconRail` is the "Skin default"
- **It hides while pinned**: `<icon-rail-toggle>` isn't drawn while the icon bar is pinned. You can leave it in place so the skin works with either choice
- **Users can't get stuck**: If a user picks "Menu button" for a skin that has none, the icon bar stays pinned (the settings screen says so)
- **Look**: By default it shows a three-line icon, and its label (tooltip and screen reader text) is "Side panel". Replace the icon by putting your own element inside it, and change its size and colors with CSS (see [Restyling core components with CSS](./skin-api#restyling-core-components-with-css))

You can also write your own button. To hide it while the icon bar is pinned, check `iconRailDocked`.

```html
<!-- One click opens, one click closes. Clicking the skin's view closes it too -->
<button v-if="!iconRailDocked" :class="{ open: iconRailOpen }" @click="toggleIconRail()">☰</button>
```

Show thumbnails with `http://thumb.localhost/media/{mediaId}` (add `?size=l` for a larger size, see [Large thumbnails](#large-thumbnails); or `?size=full` for the original file, see [Opening videos, images, and archives inside a skin](#opening-videos-images-and-archives-inside-a-skin)).

### Large thumbnails

If the large size doesn't exist yet, `?size=l` (1280px on the long side) makes it on the spot before returning it. Until it is done, **the whole app window stops**, and other thumbnails wait to load too (videos are made with ffmpeg, which can take several seconds).

On screens that show one large image after another, such as a hero image or a detail view, first have it made in the background with `api.thumb.ensureLarge(mediaId)`, and load `?size=l` once it returns `true`. While it is `false` (couldn't be made), show the normal size (S). If the large size already exists, `ensureLarge` returns right away.

```js
async function showHero(item) {
  const ok = await api.thumb.ensureLarge(item.media_id).catch(() => false)
  heroSrc.value = 'http://thumb.localhost/media/' + item.media_id + (ok ? '?size=l' : '')
}
```

### Ratings and tags

`<RatingStars>` and `<TagBar>` are the same rating stars and tag field as in the app's right panel. They call `api.media.setRating` / `api.tags.*` internally, so they write through the same API a skin author uses.

| Component | How to write it | Details |
|-----------|-----------------|---------|
| `<RatingStars>` | `<RatingStars :media-id="id" :rating="rating" @update:rating="rating = $event" />` | Saves the rating of the star you click. Clicking the current star clears the rating. What it shows follows `rating`, so put the value from `@update:rating` (`null` means unrated) back on the skin's side |
| `<TagBar>` | `<TagBar :overrideMediaId="id" />` | Shows the attached tags, removes one with ×, and adds one from the suggestions in the + input (a new name is created and added). Names and colors can't be changed. Without `overrideMediaId`, it only shows a hint |

When ratings or tags change in the app's right panel or viewer, both components reload. Skins that show ratings or tags on their own should subscribe with `api.events.onMediaRatingChanged` / `onMediaTagsChanged` / `onTagUpdated` and redraw (see [Subscribing to events](./skin-api#subscribing-to-events)).

### Video previews

There are two components that show a video moving. Both are drawn on top of their parent element, so make the parent `position: relative` or `absolute`. They only work when `media-type` is `video` (if omitted, the item is treated as a video).

| Component | When it plays | Who decides how it looks |
|-----------|---------------|--------------------------|
| `<hover-preview :media-id :media-type>` | While the pointer is over the parent element | The user ("Hover preview" in Settings → Display: Off / Preview / Cycle contact sheet). The author only decides whether to place it |
| `<preview-clip :media-id :media-type :seconds :start-sec :loop>` | From the moment it is placed | The author (placing it makes it play; it ignores the user's "Hover preview" setting) |

- **`<hover-preview>`**: The same component as in the app's lists. It is built into `<media-grid>` cells by default and can be turned off with `<media-grid hover-preview="off">`
- **`<preview-clip>`**: Loops `seconds` seconds (default 5) without sound, starting from the thumbnail position (or `start-sec` if given). Changing only `start-sec` on the same video jumps there without reloading. With `loop` set to `false`, it plays once, then the video disappears and the image underneath shows again
- **When `<preview-clip>` pauses**: While it isn't visible (a background tab, a minimized window) and while the app's main window doesn't have focus (the user is in the viewer or another app). For videos that can't play in a list (`playable` is `false` in `api.media.getPreviewInfo`), it shows nothing
- **Fit**: Change how the video fits with the CSS variable `--preview-clip-fit` (default `cover`) or with `.preview-clip video`. To follow the user's thumbnail fit setting, write `--preview-clip-fit: var(--wc-thumb-fit, cover)` (app 0.1.10 or later)

```html
<div class="hero" style="position: relative">
  <img :src="heroSrc" />
  <preview-clip v-if="skinSettings.hero_preview" :media-id="hero.media_id" :media-type="hero.media_type" :seconds="8" />
</div>
```

### Context menu

`api.ui.showContextMenu({ mediaId, x, y })` shows the core's context menu, the same one as in the default view (core items plus items added by extensions). The core draws the menu outside the iframe, so the skin's frame doesn't clip it. Pass the `clientX` / `clientY` from inside the iframe as `x` / `y` (the core adds the iframe's position). The target is normally the single item `mediaId`. The menu closes on an outside click, Esc, or choosing an item.

```js
// Call from <media-grid @contextmenu="onItemContextMenu" /> or your own card's @contextmenu.prevent
function onItemContextMenu(item, event) {
  api.ui.showContextMenu({ mediaId: item.media_id, x: event.clientX, y: event.clientY })
    .catch((e) => console.error('[skin-hello] context menu failed', e))
}
```

With app 0.1.9 or later, you can also pass these two:

- `mediaIds`: the IDs of everything selected in the skin. Move, copy, tag, trash and similar actions then apply to all of them. Include `mediaId` as well (if it is missing, only `mediaId` is targeted)
- `timeSec`: the position of a video frame, in seconds. "Open with" then opens the video at that position

A right-click in `<media-grid>` reaches the skin as a `contextmenu` event (`item, event`), so combine the two. You can also draw your own menu instead.

### Right panel

`api.panel.setMedia(item)` passes the media to show in the core's right panel (and opens the panel if it is closed). With `api.panel.setMedia(item, { open: false })`, the content is passed without opening the panel. When the user opens the right panel with the button at the right edge, that media's details and tags appear. In a skin where "the current item" changes all the time, such as a cover flow, this keeps the view from narrowing on its own.

If the manifest's `layout.rightPanel` is `false`, the right panel isn't placed at all, and `setMedia` has no effect.

### Refreshing lists you fetch yourself

`<media-provider>` refetches its list on its own when the library changes (imports, files added or removed by file watching, archives being expanded, and so on). Lists you **fetch yourself** with `api.media.search` and similar calls do not change automatically, so subscribe with `api.events.onLibraryChanged(cb)` and refetch.

The event can arrive many times in a row (for example when several archives are copied at once), so wait a moment and refetch once. Keeping the current list on screen while refetching, and keeping the scroll position and selection, avoids getting in the user's way.

```js
let timer = null
api.events.onLibraryChanged(() => {
  clearTimeout(timer)
  timer = setTimeout(() => {
    // Don't show "loading"; swap the list in when it arrives
    api.media.search({ limit: 60, sort: 'imported', order: 'desc' })
      .then((items) => { shelf.value = items })
      .catch((e) => console.error('[my-skin] refresh failed', e))
  }, 400)
})
```

### Item count in the status bar

The item count in the core's status bar (bottom left of the window) is kept per tab. In a skin's tab it is decided as follows.

| How the skin is built | Count shown |
|---|---|
| Lists media with `<media-provider>` | The `<media-provider>` count, automatically |
| Calls `api.ui.setItemCount(count)` | The count you pass (takes priority over the automatic count). Pass `null` to show nothing |
| Uses neither | Nothing |

A skin with a single list that doesn't use `<media-provider>` (such as the Archive Shelf bookcase) should pass the number of items shown. In a skin that lays out many shelves, a single "count" has no clear meaning, so pass `null` to hide it (Cinema hides it on its home screen and shows the count only while search results are open). Once you call `setItemCount`, that tab no longer uses the automatic `<media-provider>` count.

```js
// Show the number of items in the current list in the status bar
watch(() => items.value.length, (n) => {
  api.ui.setItemCount(n).catch(() => {})
}, { immediate: true })
```

## setup.js

The JS in `setup/` runs as the body of a function that receives the arguments below. The object you `return` at the end becomes available to the template.

`api`, `ref`, `reactive`, `computed`, `watch`, `watchEffect`, `skinFilters`, `skinTextQuery`, `skinSettings`

- **`nextTick` isn't passed in**: To touch the DOM after a re-render, wait for the next frame with `requestAnimationFrame`
- **`skinSettings` includes defaults**: Entries the user hasn't saved yet already hold the manifest's `default`, so you can read them directly, as in `skinSettings.grid_columns`. When they change in the settings screen, the contents of `skinSettings` are updated, so you can pick that up with `watch`

```js
// Show how many items match the current search
const total = ref(0)

async function refreshCount() {
  try {
    total.value = await api.media.count({ query: skinTextQuery.value || '' })
  } catch (e) {
    console.error('[skin-hello] count failed', e)
  }
}

// Declare anything an immediate watch uses before the watch itself
watch(skinTextQuery, refreshCount, { immediate: true })

function openItem(mediaId) {
  api.media.open(mediaId)   // Opens in the viewer as usual
}

return { total, openItem }
```

A skin's `api` returns Promises (unlike an extension's `app.*`, it is asynchronous). The exceptions are `api.i18n.t()` / `api.i18n.locale`, which are synchronous because they only look things up inside the skin.

## Translating your skin

Don't hard-code the strings in your skin's UI; look them up from the skin's own translation files. When the manifest has `locales`, the core passes the file for the display language to the skin (if that file is missing, it falls back to `ja`, then `en`).

```json
// locales/en.json (keys can be flat or nested)
{
  "hello.loading": "Loading…",
  "hello.count": "{count} items"
}
```

| Where | How |
|-------|-----|
| layout.html | <code v-pre>{{ t('hello.count', { count: total }) }}</code> |
| setup.js | `api.i18n.t('hello.count', { count: total.value })`; the display language is `api.i18n.locale` (`'ja'` / `'en'`) |

`{name}` placeholders are replaced from `params`. If a key isn't found, the key itself is shown. Use `$t` as before for the core's translations.

## Opening videos, images, and archives inside a skin

Instead of opening the core's viewer on double-click (`api.media.open`), you can put your own player inside the skin.

| Kind | How to open |
|------|-------------|
| Video | `<video src="http://thumb.localhost/media/{mediaId}?size=full">`. It always returns the original file. It supports Range requests, so seeking works |
| Image | `<img src="http://thumb.localhost/media/{mediaId}?size=full">` (images inside archives work too; the core extracts them from the archive and returns them). An image request without a Range header gets the whole file. **For images larger than 256MB**, the original isn't returned; the large size (1280px on the long side, made on the spot if needed) is returned instead |
| Archive | Get the page list with `api.archive.listPages(mediaId)`, then read one page at a time with `api.archive.readPage(mediaId, entryPath)`. The list is already in page order, so use it as-is without sorting |
| Web bookmark | Not covered by `?size=full`. Leave it to the core's "open" (`api.media.open`) |

Doing the following as well gives the same experience as the core's viewer:

- **Check whether it can play**: some videos, such as those whose contents are MPEG-TS, can't be played by a `<video>` inside the skin. Look at `api.media.getPreviewInfo(mediaId)` first; if `playable` is `false`, don't open it in the skin, and offer to open it in the default viewer (`api.media.open`) instead
- **Record the view**: call `api.media.recordView(mediaId)` when you open an item (not when turning archive pages)
- **Follow the viewer settings**: `api.viewer.getSettings()` returns the same settings as the core's viewer (table below). When "keep the last volume" is on, share volume changes with the viewer via `api.viewer.saveVolume(volume)`
- **Fullscreen**: elements inside the iframe can go fullscreen with the Fullscreen API (`element.requestFullscreen()`). **Esc does not exit it**, so the skin handles the key itself and calls `document.exitFullscreen()`

| Field of `api.viewer.getSettings()` | Details |
|------|------|
| `volumeMode` | `'default'` (the default volume every time) / `'inherit'` (keep the last volume) |
| `defaultVolume` / `lastVolume` | The default volume / the last volume (0 to 1; `null` if there is no last volume) |
| `initialVolume` | The volume to open with (the last volume with `inherit`, otherwise the default; the same rule as the core's viewer) |
| `volumeStep` | How much one wheel step changes the volume (0.01 to 0.1) |
| `seekStepSec` | Seek step (seconds) |
| `readingDirection` | Reading direction for archives (`'rtl'` right to left / `'ltr'` left to right) |
| `defaultSpread` | Whether archives open as two-page spreads |

```js
async function openPlayer(item) {
  if (item.media_type === 'web_bookmark') return api.media.open(item.media_id)
  if (item.media_type === 'video') {
    const info = await api.media.getPreviewInfo(item.media_id)
    if (!info.playable) {
      unplayable.value = true   // Offer "open in the default viewer"; call api.media.open when clicked
      return
    }
  }
  playerSrc.value = `http://thumb.localhost/media/${item.media_id}?size=full`
  api.media.recordView(item.media_id).catch(console.error)
}
```

The reference implementation is `setup/03-player.js` and `styles/03-player.css` in `skin-coverflow`.

## What skins cannot do

Skin HTML / JS / CSS runs in its own environment, separate from the app: a `sandbox` iframe. From inside it, calls to Tauri's internal API (`__TAURI__`-style objects) are rejected, `fetch` / `XMLHttpRequest` / `WebSocket` / `EventSource` are blocked by CSP, and the app's own page (DOM) is unreachable. Core features are available only through `api.*`. `v-html` and `eval` / `new Function` work, since they stay inside the iframe. A `<script>` tag in layout.html is a Vue template compile error and the skin will not render, so it cannot be used.

`localStorage` is unavailable too (different origin); use `api.storage` to persist skin data. To remember the skin's own screen (such as which list is open) per tab, and bring it back after a restart or when the tab is reopened from Saved Views, use `api.tab` (see [Keeping screen state with the tab](./skin-api#tab-view-state)). To let the user move between pages inside the skin with back / forward (`Alt+←` / `Alt+→`, mouse buttons), use `api.nav` (see [Back / forward](./skin-api#nav)).

These patterns that do not work are detected when a skin is installed and when it is packed into a `.wce`, with a warning in the notification center or on stderr (comments are ignored; the install is not blocked).

| Not available | Use instead |
|------|------|
| IPC through `window.__TAURI__` | `api.*`; ask for additions to the core if something is missing |
| Network access such as `fetch` | Bundle an extension for anything that needs the network |
| The app's DOM and stores | `api.layout` for the icon bar and panels, `api.panel.setMedia` for the right panel, `api.ui.showContextMenu` for the context menu |
| `localStorage` | `api.storage` |
| `<script>` in layout.html | Put JS in `setup/` or `skin/` |
| The app's tooltips (`data-tooltip` and so on) | The app's tooltip layer does not reach inside the iframe. Use the `title` attribute or the skin's own CSS |
| App components not in the table (such as parts of the default view) | Only the components in the [Main components](#layout-html) table can be used in layout.html. Any other name doesn't cause an error; it just renders as an empty element, so if something doesn't show up, check the name |

The reasoning is laid out in [Why Skins Are Built This Way](/en/develop/skin-design).

## When initialization fails

If the JS in `setup/` throws, the core shows the error (skin name and exception message) in the notification bar, removes the skin from that tab, and goes back to the standard view. The skin choice isn't saved. A common cause is declaring a variable after the `watch(..., { immediate: true })` that uses it.

## Installing and applying

1. Package the skin as a `.wce`, just like an extension (see [Running Locally](/en/develop/local#build)).
2. Add it from the **Skins** section of the extension manager.
3. In the tab you want to change, click **Apply** in the Skins section. **Remove** returns to the standard view.

## Skins to learn from

The source of these skins is worth reading (see [Reading the source](/en/develop/#reading-sources)).

| Skin | Location | Details |
|------|----------|---------|
| `skin-hello` | [WhiteCanvas-samples](https://github.com/WhiteCanvas-dev/WhiteCanvas-samples/tree/main/skin-hello) | A minimal sample. Renders `<media-provider>` in its own grid, shows a count, opens the viewer, and uses `api.storage` and the core's context menu |
| `skin-cinema` | [WhiteCanvas-skin-cinema](https://github.com/WhiteCanvas-dev/WhiteCanvas-skin-cinema) | A video-oriented skin with horizontally scrolling shelves, virtual scrolling, and its own detail modal. Fetches the filters of every shelf in one call with `filterGroups`, lets you sort its lists, loads "See all" with `searchCount` and `offset`, shows the hero's large image only after making it with `api.thumb.ensureLarge`, and uses `<preview-clip>` (hero and detail), `<hover-preview>` (cards), and `<RatingStars>` / `<TagBar>` |
| `skin-archive` | [WhiteCanvas-skin-archive](https://github.com/WhiteCanvas-dev/WhiteCanvas-skin-archive) | A bookshelf-style skin for archives (manga and so on) and images. Walks folders by fetching only what is directly inside with `api.source.childFolders` and `dir:`; keeps its filter in step with the folder tree through `api.search.addFilter`; favorites saved with `api.storage` (manual order and groups); drag and drop with pointer events |
| `skin-coverflow` | [WhiteCanvas-skin-coverflow](https://github.com/WhiteCanvas-dev/WhiteCanvas-skin-coverflow) | A cover flow that scrolls sideways in 3D. The reference implementation for fetching and drawing only the items around the center, the skin's own translations, restyling core components (type, sort, filter), and a skin's own player (checks `playable` from `getPreviewInfo`). Its info board for the center item uses `api.media.getExtInfo`, `api.webBookmark.getSiteBadge`, and the frames from `getPreviewInfo` |

`skin-cinema`, `skin-archive`, and `skin-coverflow` don't ship with the app, but you can install them from **Browse** in the Extension panel. For `skin-hello`, build its `.wce` as described in the samples' README and install it.

## Skin API and CSS

The list of the `api` available inside a skin, and how to change colors and the look of core components with CSS, are in [Skin API and CSS](./skin-api).
