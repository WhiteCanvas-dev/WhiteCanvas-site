# Building Skins

A skin is an extension that replaces how a tab's main area looks: how thumbnails are laid out, what the toolbar contains, the color scheme, and so on. Each tab can use a different skin.

Skins are **purely visual**. They can search and open media for display, but they have no API for changing data (see [The `api` available to skins](#the-api-available-to-skins)).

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
| `<media-provider>` | Supplies the media matching the current tab's search (`items`, `totalCount`, `loading`, `error`, `requestItemRange(start, end)`). The skin does the rendering. It refetches on its own when the library changes, and its count appears in the status bar automatically (see [Item count in the status bar](#item-count-in-the-status-bar)) |
| `<media-grid>` | A virtual-scrolling thumbnail grid (includes rendering). A right-click is passed to the skin as a `contextmenu` event (`item, event`); see [Context menu](#context-menu) |
| `<tool-bar>` | Toolbar (`start` / `center` / `end` slots) |
| `<icon-rail-toggle>` | Menu button that shows the icon bar (see [How the icon bar is shown](#how-the-icon-bar-is-shown)) |
| `<search-bar>` | Search box (bound to the tab's search; `standalone` makes it a skin-private box) |
| `<type-filter>` | Type filter (All / Images / Videos / Archives / Virtual / Web bookmarks / Other) |
| `<sort-button>` | Sort order (import date / path / file name / modified date / file size) and ascending / descending |
| `<filter-panel>` | Filters (modified date: today / this week / this month / this year) |

`<type-filter>`, `<sort-button>`, and `<filter-panel>` are the same components as the default view's toolbar, and they change this tab's search state (the `<media-provider>` list follows it). They take no attributes; just place them. You can restyle them with your skin's CSS (see [Restyling core components with CSS](#restyling-core-components-with-css)).

The icon bar, left panel, and right panel are drawn by the core outside the skin. Set their initial visibility with `layout` in the manifest and switch them with `api.layout.toggle('iconRail')` and friends. Choose what the right panel shows with `api.panel.setMedia(item)` (see [Right panel](#right-panel)).

From the template you can reference:

| Value | Details |
|-------|---------|
| `skinSettings` | Setting values |
| `skinFilters` | Current filters |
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
- **Look**: By default it shows a three-line icon, and its label (tooltip and screen reader text) is "Side panel". Replace the icon by putting your own element inside it, and change its size and colors with CSS (see [Restyling core components with CSS](#restyling-core-components-with-css))

You can also write your own button. To hide it while the icon bar is pinned, check `iconRailDocked`.

```html
<!-- One click opens, one click closes. Clicking the skin's view closes it too -->
<button v-if="!iconRailDocked" :class="{ open: iconRailOpen }" @click="toggleIconRail()">☰</button>
```

Show thumbnails with `http://thumb.localhost/media/{mediaId}` (add `?size=l` for a larger size, or `?size=full` for the original file; see [Opening videos, images, and archives inside a skin](#opening-videos-images-and-archives-inside-a-skin)).

### Context menu

`api.ui.showContextMenu({ mediaId, x, y })` shows the core's context menu, the same one as in the default view (core items plus items added by extensions). The core draws the menu outside the iframe, so the skin's frame doesn't clip it. Pass the `clientX` / `clientY` from inside the iframe as `x` / `y` (the core adds the iframe's position). The target is the single item `mediaId`. The menu closes on an outside click, Esc, or choosing an item.

```js
// Call from <media-grid @contextmenu="onItemContextMenu" /> or your own card's @contextmenu.prevent
function onItemContextMenu(item, event) {
  api.ui.showContextMenu({ mediaId: item.media_id, x: event.clientX, y: event.clientY })
    .catch((e) => console.error('[skin-hello] context menu failed', e))
}
```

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

## The `api` available to skins

The `api` passed to a skin is a **fixed list** defined by the core. Unlike an extension's `permissions`, it can't be widened by declaring anything. This guarantees that installing a skin only changes how things look and never touches your data or system.

| API | Details |
|-----|---------|
| `api.media.search(params)` | Media search (up to 500 items; meant for shelf-style lists). The manifest's `mediaFilter` is merged in automatically. `mediaType: "has_video"` means local videos plus web bookmarks whose video length is known. Passing `filterGroups` (an array of filter sets) fetches everything that matches any of the sets in one call, sorts them together and cuts them at `limit` (for a shelf row with several conditions). Specify the source with `source` or `libraryId` |
| `api.media.searchPaged(params)` | Paged search with a query string plus `limit` / `offset` (for virtual scrolling over large libraries). `sortKey` is `imported_at` / `path` / `filename` / `mtime` / `size` / `view_count` / `last_viewed` / `rating` (unrated items last) / `random:<seed>` (the order is fixed by the seed, so splitting into pages causes no duplicates or gaps). For only the files directly in a folder, put `dir:<source ID>:<path>` in the query |
| `api.media.count({ query })` | Get just the count (the argument is an object) |
| `api.media.open(mediaId)` / `api.media.openViewer(...)` | Open media (`open` follows Settings → Open with, the same as double-clicking in the default view) |
| `api.media.getMetadata(mediaId)` / `api.media.getByIds(ids)` | Get details |
| `api.media.recordView(mediaId)` | Record a view (view count and last-viewed time). Call it when your skin's own player opens an item |
| `api.media.playbackInfo(mediaId)` | Information for deciding whether a video can be played as-is (`{ actual_format, has_remux_cache }`) |
| `api.media.remux(mediaId)` | Convert a video to a playable format and store it in the cache (the original file is never rewritten) |
| `api.archive.listPages(mediaId)` / `api.archive.readPage(mediaId, entryPath)` | List an archive's image pages (in path order) / read one page's image (a data URL) |
| `api.viewer.getSettings()` / `api.viewer.saveVolume(volume)` | Get the core viewer's settings (volume, seek step, reading direction, spread, and so on) / save the "last volume" shared with the viewer (the settings themselves are not changed) |
| `api.thumb.regenerateSingle(mediaId)` | Regenerate one thumbnail |
| `api.tags.list()` / `api.source.list()` / `api.source.folderList(libraryId?)` | List tags, sources, and folders. A source's `relative_root` is the part of a folder's `storagePath` above the source (use it for breadcrumbs and the like). `folderList` reads every file in the source, so call it only once, when building the whole tree |
| `api.source.childFolders(libraryId, storagePath?)` | Only the folders directly inside a folder (directly inside the source if `storagePath` is omitted). It is fast regardless of how much is underneath, so screens that browse folders should use it on every move |
| `api.search.availableFilters()` / `api.search.clear()` | List search tokens added by extensions / clear this tab's search |
| `api.search.addFilter({ label, value })` / `api.search.removeFilter(id)` | Add / remove a filter for this tab (a pill in the search bar). Use the same value the folder tree uses (`folder:…` / `library:…`) so that moving around inside the skin and the folder tree stay in step |
| `api.search.setSort({ sortKey?, sortDir? })` | Change this tab's sort order. `sortKey` is `imported_at` / `path` / `filename` / `mtime` / `size`; `sortDir` is `asc` / `desc` (the same as `<sort-button>`) |
| `api.storage.get(key)` / `api.storage.set(key, value)` | Storage private to this skin (strings) |
| `api.hooks.notifyMediaFocused(mediaId)` | Tell extensions the focused media changed (the `media-focused` hook) |
| `api.events.onThumbGenerated(cb)` and others | Subscribe to thumbnail regeneration, rating changes, recorded views, and contact sheet updates |
| `api.events.onLibraryChanged(cb)` | Subscribe to changes in the library's contents, to refetch lists you fetch yourself (see [Refreshing lists you fetch yourself](#refreshing-lists-you-fetch-yourself)) |
| `api.layout.set({ iconRail?, leftPanel?, rightPanel? })` / `api.layout.toggle(part)` | Show or hide the icon bar, left panel, and right panel that the core draws outside the skin |
| `api.panel.setMedia(item \| null, { open? })` | The media shown in the core's right panel. With `open: false` the panel doesn't open on its own (see [Right panel](#right-panel)) |
| `api.ui.showContextMenu({ mediaId, x, y })` | Show the core's context menu outside the iframe (see [Context menu](#context-menu)) |
| `api.ui.setItemCount(count \| null)` | Set the item count shown in the status bar; `null` hides it (see [Item count in the status bar](#item-count-in-the-status-bar)) |
| `api.i18n.t(key, params?)` / `api.i18n.locale` | The skin's own translations and the display language (synchronous; see [Translating your skin](#translating-your-skin)) |
| `api.currentTabId` | The ID of the tab this skin is shown in |

When you need something that isn't on the list:

- **You need to write data** → build a separate extension and handle it through menus or hooks. If the skin reports `media-focused`, the extension can, for example, show a badge on the preview.
- **A read or event subscription is missing** → don't reach for `window.__TAURI__`; request the addition in the core instead.

## Opening videos, images, and archives inside a skin

Instead of opening the core's viewer on double-click (`api.media.open`), you can put your own player inside the skin.

| Kind | How to open |
|------|-------------|
| Video | `<video src="http://thumb.localhost/media/{mediaId}?size=full">`. It supports Range requests, so seeking works. If a converted version exists, it is returned automatically |
| Image | `<img src="http://thumb.localhost/media/{mediaId}?size=full">` (images inside archives work too; the core extracts and returns them) |
| Archive | Get the page list with `api.archive.listPages(mediaId)`, then read one page at a time with `api.archive.readPage(mediaId, entryPath)` |
| Web bookmark | Not covered by `?size=full`. Leave it to the core's "open" (`api.media.open`) |

Doing the following as well gives the same experience as the core's viewer:

- **Check whether it can play**: look at `api.media.playbackInfo(mediaId)` first. If `actual_format` is `mpegts` and `has_remux_cache` is `false`, it can't be played as-is. Offer the user a conversion with `api.media.remux(mediaId)`. The result is created in the cache and the original file is never rewritten. Once it finishes, `?size=full` returns the converted video (videos inside archives can't be converted)
- **Record the view**: call `api.media.recordView(mediaId)` when you open an item (not when turning archive pages)
- **Follow the viewer settings**: initial volume, seek step, reading direction, and spread come from `api.viewer.getSettings()`. When "keep the last volume" is on, share volume changes with the viewer via `api.viewer.saveVolume(volume)`
- **Fullscreen**: elements inside the iframe can go fullscreen with the Fullscreen API (`element.requestFullscreen()`). **Esc does not exit it**, so the skin handles the key itself and calls `document.exitFullscreen()`

```js
async function openPlayer(item) {
  if (item.media_type === 'web_bookmark') return api.media.open(item.media_id)
  if (item.media_type === 'video') {
    const info = await api.media.playbackInfo(item.media_id)
    if (info.actual_format === 'mpegts' && !info.has_remux_cache) {
      needsRemux.value = true   // Offer "convert and play"; call api.media.remux when clicked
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

`localStorage` is unavailable too (different origin); use `api.storage` to persist skin data.

These patterns that do not work are detected when a skin is installed and when it is packed into a `.wce`, with a warning in the notification center or on stderr (comments are ignored; the install is not blocked).

| Not available | Use instead |
|------|------|
| IPC through `window.__TAURI__` | `api.*`; ask for additions to the core if something is missing |
| Network access such as `fetch` | Bundle an extension for anything that needs the network |
| The app's DOM and stores | `api.layout` for the icon bar and panels, `api.panel.setMedia` for the right panel, `api.ui.showContextMenu` for the context menu |
| `localStorage` | `api.storage` |
| `<script>` in layout.html | Put JS in `setup/` or `skin/` |
| The app's tooltips (`data-tooltip` and so on) | The app's tooltip layer does not reach inside the iframe. Use the `title` attribute or the skin's own CSS |

The reasoning is laid out in [Why Skins Are Built This Way](/en/develop/skin-design).

## Colors and CSS variables

The core and the standard components take their colors from `--skin-*` CSS variables. Changing them through a `theme` setting or a `color` setting with `css_var` re-colors the whole skin.

| Variable | Used for |
|----------|----------|
| `--skin-accent` | Accent color |
| `--skin-bg-base` / `--skin-bg-surface` / `--skin-bg-elevated` | Backgrounds (base / cards / hover and selection) |
| `--skin-text-primary` / `--skin-text-secondary` | Text colors |
| `--skin-border` | Borders |
| `--wc-color-success` / `--wc-color-warning` / `--wc-color-danger` / `--wc-color-info` | Success, warning, error, and info |

You can add your own CSS variables as well.

A skin's colors also apply to what the core draws outside the skin: the tab bar, the icon bar, the left and right panels, and the status bar. Changing the skin's theme re-colors the whole tab consistently.

From the brightness of the skin's background (`--skin-bg-base`), the core sets `color-scheme` (`light` / `dark`) on the tab and on the skin's iframe. The `--wc-color-*` variables are defined with CSS `light-dark()`, so they stay readable whether the skin is light or dark. You don't need to prepare success or warning colors for each theme. If you want to tell kinds apart by hue, you can write `light-dark(light value, dark value)` yourself.

## Restyling core components with CSS

Core components such as `<type-filter>` live in the same iframe as your skin's CSS, so you can override their classes from `styles/` to change size, color, and shape. The components' CSS is Vue-scoped (in the form `.type-filter__btn[data-v-…]`), so to avoid depending on load order, **prefix your skin's root class to make the selector one step stronger** (for example, `.my-root .type-filter__btn`).

These are the classes and attributes you may override. Other classes and the element nesting may change for the core's own reasons.

| Component | Classes / attributes | Details |
|-----------|---------------------|---------|
| `<icon-rail-toggle>` | `.icon-rail-toggle` / `.icon-rail-toggle--open` | The menu button, and the button while the icon bar is shown (32px square by default) |
| | `.icon-rail-toggle__icon`, the button's `data-label` / `aria-label` | The three-line icon (you can override `width` / `height`) and the label "Side panel" |
| `<type-filter>` | `.type-filter` / `.type-filter__btn` / `.type-filter__btn--active` | The row of type buttons, each button, and the selected button |
| | `.type-filter__label`, and the button's `data-label` / `aria-label` | The type's name |
| | The `svg` inside the button | The type's icon (`width` / `height` can be overridden) |
| `<sort-button>` | `.sort-wrap` / `.sort-key-btn` / `.sort-dir-btn` | The sort container, the key button, and the ascending / descending button |
| | `.sort-key-btn__label`, and the key button's `data-label` | The name of the current key (follows sort changes) |
| | `.sort-menu` / `.sort-menu__item` / `.sort-menu__item--active` | The sort menu |
| `<filter-panel>` | `.filter-wrap` / `.filter-btn` / `.filter-btn--active` / `.filter-btn__badge` | The filter button and the badge with the number of active filters |
| | `.filter-btn__label`, and the button's `data-label` / `aria-label` | The button's "Filter" text |
| | `.filter-panel` / `.filter-panel__label` / `.filter-pill` / `.filter-pill--active` / `.filter-panel__clear` | The filter panel |

The components use `--skin-*` variables inside too, so their colors follow a theme change on their own.

For example, to make the type buttons "icon only, with the name on hover", hide the name visually only (screen readers still get `aria-label`) and turn `data-label` into a tooltip:

```css
/* Hide the text visually only */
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

/* Show the name on hover */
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

The sort key (`.sort-key-btn__label`) and the filter button (`.filter-btn__label`) work the same way. The reference implementation is `styles/02-ctrl.css` in `skin-coverflow`.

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
| `skin-cinema` | [WhiteCanvas-skin-cinema](https://github.com/WhiteCanvas-dev/WhiteCanvas-skin-cinema) | A video-oriented skin with horizontally scrolling shelves, virtual scrolling, and its own detail modal. Fetches the filters of every shelf in one call with `filterGroups`, and lets you sort its lists |
| `skin-archive` | [WhiteCanvas-skin-archive](https://github.com/WhiteCanvas-dev/WhiteCanvas-skin-archive) | A bookshelf-style skin for archives (manga and so on) and images. Walks folders by fetching only what is directly inside with `api.source.childFolders` and `dir:`; keeps its filter in step with the folder tree through `api.search.addFilter`; favorites saved with `api.storage` (manual order and groups); drag and drop with pointer events |
| `skin-coverflow` | [WhiteCanvas-skin-coverflow](https://github.com/WhiteCanvas-dev/WhiteCanvas-skin-coverflow) | A cover flow that scrolls sideways in 3D. The reference implementation for fetching and drawing only the items around the center, the skin's own translations, restyling core components (type, sort, filter), and a skin's own player |

`skin-cinema`, `skin-archive`, and `skin-coverflow` don't ship with the app, but you can install them from **Browse** in the Extension panel. For `skin-hello`, build its `.wce` as described in the samples' README and install it.
