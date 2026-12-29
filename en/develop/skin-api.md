# Skin API and CSS

The `api` available inside a skin, and how to change colors and the look of core components with CSS. For how to build a skin, see [Building Skins](./skins).

[[toc]]

## The `api` available to skins

The `api` passed to a skin is a **fixed list** defined by the core. Unlike an extension's `permissions`, it can't be widened by declaring anything. This guarantees that installing a skin only changes how things look and never touches your data or system.

| API | Details |
|-----|---------|
| `api.media.search(params)` | Media search (meant for shelf-style lists). **It returns at most 500 items per call**; get the rest with `offset`. The manifest's `mediaFilter` is merged in automatically (`params` can override it). See [Search parameters](#search-parameters) |
| `api.media.searchCount(params)` | The number of items matching the same filters as `api.media.search` (including `filterGroups` and the manifest's `mediaFilter`). Lists that load everything through `search` use it to set their total height first |
| `api.media.searchPaged(params)` | Paged search with a query string (`query`) plus `limit` / `offset` (for virtual scrolling over large libraries). `sortKey` is `imported_at` / `path` / `filename` / `mtime` / `size` / `view_count` / `last_viewed` / `rating` (unrated items last) / `random:<seed>` (the order is fixed by the seed, so splitting into pages causes no duplicates or gaps); `sortDir` is `asc` / `desc`. For only the files directly in a folder, put `dir:<source ID>:<path>` in the query. The manifest's `mediaFilter` is not merged in (write `type:…` in `query` if you need it) |
| `api.media.count({ query, includeAbsent? })` | Get just the number of items matching a query string. **The argument is an object**; passing a string directly always returns 0. The manifest's `mediaFilter` is not merged in (use `searchCount` to count the same items as `api.media.search`) |
| `api.media.open(mediaId, items?, startTimeSec?)` / `api.media.openViewer(...)` | Open media (`open` follows Settings → Open with, the same as double-clicking in the default view). `items` (`[{ media_id }]`) is what the viewer can step through. Pass `startTimeSec` (seconds; app 0.1.9 or later) to open a video at that position |
| `api.media.startDrag(mediaIds)` | Drag files to another app (app 0.1.9 or later). Call it while the left mouse button is held down; if the button is up, nothing starts. Up to 1,000 items at a time. File paths are not passed to the skin |
| `api.media.getMetadata(mediaId)` / `api.media.getByIds(ids)` | Get details |
| `api.media.getExtInfo(mediaId)` | Information extensions hold for an item (such as a YouTube view count). Returns `[{ extensionId, name, fields: [{ key, label, value, raw }] }]`: `label` is the display name (in the display language), `value` is the formatted value (for example `450M views`), and `raw` is the stored value. Names and values match the app's right panel. Display HTML and keys starting with `_` are not included. **Each call makes the app ask the extensions**, so don't call it for every card in a list; call it for the item that is selected or has come to rest |
| `api.media.getPreviewInfo(mediaId)` | What a video preview needs (read-only): `{ durationSec, startSec, playable, frames: [{ timeSec, url }], spriteVtt? }`. `startSec` is the thumbnail position, `playable` tells whether a `<video>` inside the skin can play it, and `frames` are the frames of the contact sheet, if one has been made. Videos with a sprite also carry `spriteVtt` (the contents of the sprite's VTT; `null` if there is none). If you only place `<hover-preview>` / `<preview-clip>`, you don't need to call it yourself |
| `api.media.setRating(mediaId, rating)` | Change the rating (an integer from 1 to 5, or `null` for unrated). The same processing as an extension's `app.media.setRating`, and it shows up in the app's right panel and viewer too |
| `api.media.recordView(mediaId)` | Record a view (view count and last-viewed time). Call it when your skin's own player opens an item |
| `api.media.isOversized(mediaId)` | `true` for a very large image (over 256 MB) where `?size=full` on `thumb://` returns a reduced version (the L size) instead of the original file. Use it to show a "showing a reduced version" notice in your skin's own player. `false` for anything that isn't an image, and for images inside archives |
| `api.webBookmark.getSiteBadge(mediaId)` | The site badge of a web bookmark (registered by adapters such as YouTube's). `{ name, svgIcon }`, or `null` if it isn't a web bookmark or no site matches. The app has already sanitized `svgIcon`, so you may show it with `v-html`. `<media-grid>` cells show it on their own |
| `api.archive.listPages(mediaId)` / `api.archive.readPage(mediaId, entryPath)` | List an archive's image pages / read one page's image (a data URL). The list comes back in the same page order as the app's viewer (natural order of paths: `9` → `10` → `100`), so **don't re-sort it in the skin** (`sort()` brings back byte order) |
| `api.viewer.getSettings()` / `api.viewer.saveVolume(volume)` | Get the core viewer's settings (volume, seek step, reading direction, spread; the fields are listed in [Opening videos, images, and archives inside a skin](./skins#opening-videos-images-and-archives-inside-a-skin)) / save the "last volume" (0 to 1) shared with the viewer (the settings themselves are not changed) |
| `api.thumb.regenerateSingle(mediaId)` | Regenerate one thumbnail |
| `api.thumb.ensureLarge(mediaId)` | Make the large size (`?size=l`) in the background. `true` if it was made (or already exists); see [Large thumbnails](./skins#large-thumbnails) |
| `api.tags.list()` | List tags |
| `api.tags.listForMedia(mediaId)` | The tags attached to an item (`[{ tagId, name, parentTagId, path, source, color }]`; `path` is the `parent/child` path) |
| `api.tags.add(mediaId, tagName)` / `api.tags.remove(mediaId, tagName)` | Add / remove a tag. `tagName` can be a `parent/child` path. `add` creates the tag if it doesn't exist and adds its ancestors too. The source is recorded as `user`, as a user action. Invalid names are reported by the app as a notification, and the Promise rejects. If you pass `remove` only a name and two or more tags have that name, it is refused with `tag_name:ambiguous` (use the path) |
| `api.source.list()` / `api.source.folderList(libraryId?)` | List sources and folders. A source's `relative_root` is the part of a folder's `storagePath` above the source (use it for breadcrumbs and the like). `folderList` reads every file in the source, so call it only once, when building the whole tree |
| `api.source.childFolders(libraryId, storagePath?)` | Only the folders directly inside a folder (directly inside the source if `storagePath` is omitted). `hasChildren` tells whether a folder contains further folders. It is fast regardless of how much is underneath, so screens that browse folders should use it on every move |
| `api.search.availableFilters()` | List search tokens added by extensions (`[{ token, label, extensionName }]`). Usable as-is in the `metaFilters` of `api.media.search` |
| `api.search.filterValues(token)` | Candidate values for that token (`[{ value, label }]`), from the same sources as the search bar's suggestions (suggestions registered by the extension, the names of site badges, and the first 20 stored values). `metaFilters` matches only values identical to what is stored (case-sensitive), so let the user pick from these instead of typing. `[]` if it is not an extension token |
| `api.search.clear()` | Clear this tab's search text and all filters (the same as the × in the search bar) |
| `api.search.addFilter({ label, value })` / `api.search.removeFilter(id)` | Add / remove a filter for this tab (a pill in the search bar). `value` is a query term, and nothing is added if the same value is already there. `id` is the `id` of an element in `skinFilters`. Use the same value the folder tree uses (`folder:…` / `library:…`) so that moving around inside the skin and the folder tree stay in step |
| `api.search.mergeFilters(srcId, dstId)` / `api.search.removeFilterMember(id, index)` / `api.search.splitFilter(id)` | Operations on "any of" (OR) pills. `mergeFilters` drops pill `srcId` onto pill `dstId` and combines them into one (the `srcId` pill goes away; up to 20 conditions per pill). `removeFilterMember` removes one condition from a combined pill (`index` 0 is the leading `label` / `value`, 1 and up follow the order of `or`; when one condition is left it becomes an ordinary pill again). `splitFilter` splits it back into one pill per condition. `id` is the `id` of an element of `skinFilters` (["Any of" pills](#or-pills)) |
| `api.search.setSort({ sortKey?, sortDir? })` | Change this tab's sort order. `sortKey` is `imported_at` / `path` / `filename` / `mtime` / `size` / `random:<seed>` (the seed is an integer); `sortDir` is `asc` / `desc` (the same as `<sort-button>`; anything else is rejected). `path` / `filename` use the same natural order as File Explorer |
| `api.storage.get(key)` / `api.storage.set(key, value)` | Storage private to this skin (strings) |
| `api.tab.getViewState()` / `api.tab.setViewState(value)` | Deposit / get back the state of the skin's own screen with the core, **per tab**. The value is anything that can be turned into JSON (at most 8,192 characters as JSON). `null` clears it. Returns `null` if nothing was deposited (see [Keeping screen state with the tab](#tab-view-state)) |
| `api.nav.push(state)` / `replace` / `onChange` / `back` / `forward` / `state` | Lets the user move between pages inside the skin with back / forward (`Alt+←` / `Alt+→`, mouse buttons). The core keeps the history per tab (see [Back / forward](#nav)) |
| `api.hooks.notifyMediaFocused(mediaId)` | Tell extensions the focused media changed (the `media-focused` hook) |
| `api.events.*` | Subscribe to things that happen in the app (see [Subscribing to events](#subscribing-to-events)) |
| `api.layout.set({ iconRail?, leftPanel?, rightPanel? })` / `api.layout.toggle(part)` | Show or hide the icon bar, left panel, and right panel that the core draws outside the skin |
| `api.panel.setMedia(item \| null, { open? })` | The media shown in the core's right panel (`item` is an object with `media_id` or an ID string; the core fetches the contents itself). `null` empties it. With `open: false` the panel doesn't open on its own (see [Right panel](./skins#right-panel)) |
| `api.ui.showContextMenu({ mediaId, x, y, timeSec?, mediaIds? })` | Show the core's context menu outside the iframe (see [Context menu](./skins#context-menu)) |
| `api.ui.setItemCount(count \| null)` | Set the item count shown in the status bar; `null` hides it (see [Item count in the status bar](./skins#item-count-in-the-status-bar)) |
| `api.i18n.t(key, params?)` / `api.i18n.locale` | The skin's own translations and the display language (synchronous; see [Translating your skin](./skins#translating-your-skin)) |
| `api.currentTabId` | The ID of the tab this skin is shown in |

### Search parameters

The fields of the object you pass to `api.media.search` / `api.media.searchCount`.

| Field | Details |
|-------|---------|
| `sort` | `imported` (import date; default) / `view_count` / `last_viewed` (never-viewed items last) / `name` (file name, in the same natural order as File Explorer) / `rating` / `random` |
| `order` | `asc` / `desc` (default `desc`) |
| `limit` / `offset` | How many items (default 50, at most 500) and where to start. For lists longer than 500 items, shift `offset` to load more |
| `seed` | The seed (an integer) for `sort: 'random'`. With it, the order is fixed by the seed, so splitting into pages with `offset` causes no duplicates or gaps. Without it, the order changes on every call |
| `mediaType` | `image` / `video` / `archive` / `web_bookmark` / `has_video` (local videos plus web bookmarks whose video length is known) / `virtual` (items inside archives) / `other`. Pass an array to match any of them (from `image` / `video` / `archive` / `web_bookmark`) |
| `mediaTypeAnd` | A type added with AND on top of `mediaType` (such as `virtual`) |
| `hasDuration` | `true` for only items that have a video length |
| `tags` | An array of tag names. Items that have all of them |
| `ratingMin` / `ratingMax` | Rating range (unrated counts as 0) |
| `date` | Modified date: `today` / `week` / `month` / `year` |
| `source` (= `libraryId`) | The source ID |
| `folder` | With `<source ID>:<path>`, items inside that folder (including subfolders; it matches on folder boundaries, so `Photos` doesn't match `Photos2`). With a path alone, items whose path starts with it |
| `metaFilters` | Search tokens from extensions (`[{ token, value }]`; `token` is the `token` from `api.search.availableFilters()`) |
| `text` | A query string in the same syntax as the search bar (`filename:`, `tag:`, `-word`, OR, and so on) |
| `filterGroups` | An array of objects holding the filter fields above. Fetches everything that matches any of the sets in one call, sorts them together and cuts them at `limit` (for a shelf row with several conditions). Combined with AND with the filters at the top level |
| `videoSites` | An array of strings (up to 50). `mediaType: 'has_video'` and `hasDuration: true` let through only web bookmarks with a known length, but web bookmarks whose URL contains one of these strings pass even without a length (for example `['netflix.com', 'amazon.co.jp/gp/video/']`; case-insensitive). Meant for title pages of streaming services that don't report a length. Write it only at the top level; it applies to every set in `filterGroups`. It has no effect on `type:has_video` in the search bar or on `<media-provider>` |

```js
// "See all": load 200 items at a time
const params = { mediaType: 'video', sort: 'random', seed: 12345 }
const total = await api.media.searchCount(params)
const page = await api.media.search({ ...params, limit: 200, offset: loaded.length })
```

### "Any of" pills {#or-pills}

Pills in the search bar are combined with "all" (AND). When the user drags a pill onto another pill, the two become one pill that matches "any of" its conditions (OR). A combined pill has an `or` member in its `skinFilters` element.

```js
// An ordinary pill
{ id: 'f1', label: 'cat', value: 'tag:cat' }
// An "any of" pill: the first condition is label / value, the rest are in or
{ id: 'f2', label: 'cat', value: 'tag:cat', or: [{ label: 'dog', value: 'tag:dog' }] }
```

- A skin that lists items with `<media-provider>` is filtered by "any of" without doing anything.
- A skin that reads `skinFilters` itself and passes it to `api.media.search` and the like must not treat a pill with `or` as a single condition. In search syntax it is `( tag:cat OR tag:dog )` (usable in `query` of `api.media.searchPaged` and `text` of `api.media.search`).
- A skin that keeps its current location in a pill such as `folder:` should skip pills with `or` when looking for its own pill (the user combined them, so don't remove or replace them).
- A skin that draws pills in its own search box can offer the same operations with `api.search.mergeFilters` / `removeFilterMember` / `splitFilter`.

### Keeping screen state with the tab {#tab-view-state}

Screens a skin shows on its own (a "View all" list, tabs inside the skin, and so on) exist only in the skin's variables. Left as they are, they are lost when the app restarts or when the tab is reopened from [Saved Views](/en/guide/more-features#saved-views). Turn the screen you want to bring back into a small value and deposit it with the core through `api.tab`. The core doesn't look inside; it remembers the value together with the tab and returns it when the same skin opens.

```js
// setup.js
const saved = await api.tab.getViewState()          // the value deposited earlier, or null
if (saved && saved.v === 1 && saved.shelfView) { /* reopen that screen */ }

// Deposit when the screen changes
api.tab.setViewState({ v: 1, shelfView: { id: 'abc', sort: 'name', order: 'asc', filter: '' } })
api.tab.setViewState(null)                          // back on a screen with nothing to remember
```

- **The value must be convertible to JSON, at most 8,192 characters as JSON**: if it is larger or can't be converted, `setViewState` fails and nothing is deposited
- **Kept per tab**: `api.storage` is one store per skin, the same in every tab. Put settings such as row definitions in `api.storage`, and "which screen is showing now" in `api.tab`
- **Returned only to the skin that deposited it**: when the tab's skin is changed or removed, the value is dropped
- **Put a version number (`v`) in the value**: saved views live for a long time, so old values arrive after the skin has been updated. Discard values you can't read, unknown versions and targets that no longer exist (a deleted row, for example), and show the default screen
- **Deposit only "which screen"**: don't deposit things that can't be restored once their target is gone, such as the scroll position or an open detail view
- **Wait a little and batch values that change in quick succession**: the core saves the tabs on every call. For something like an input that changes with every keystroke, wait about 300 ms with a timer before depositing

::: warning The search text and pills are already filled in when the skin opens
The search text (`skinTextQuery`) and pills (`skinFilters`) are remembered by the core's tab and already hold their values when the skin opens. A `watch` doesn't run without a change, so **handle the initial values once as well** (add `{ immediate: true }`, or call your handler once at the start). Otherwise a tab that has a search in it opens on the skin's first screen.
:::

Skins that keep their place in the core's pills or search box (such as the current folder in Archive Shelf) come back without this API. `api.tab` is for screens held only in the skin's variables.

To keep the skin working on WhiteCanvas versions without this API, check that it exists before calling it.

```js
const tabApi = api.tab && typeof api.tab.getViewState === 'function' ? api.tab : null
const saved = tabApi ? await tabApi.getViewState() : null
```

The reference implementation is `setup/05a-view-state.js` in `skin-cinema` (it deposits which row "View all" is showing, its sort order and filter text, and the sort order of search results).

### Back / forward {#nav}

`api.nav` lets the user move between "pages" inside a skin (such as "View all" or folders) with back / forward (**`Alt+←` / `Alt+→` and the mouse back / forward buttons**). **The core keeps the history per tab and picks up the keys and mouse buttons** (including those pressed inside the skin's iframe). The skin only does two things:

1. When it moves to another page, push it with `api.nav.push(state)`
2. Register `api.nav.onChange(fn)` and draw the page for the value it receives

```js
// Example: make "View all" (the list for one row) a page. Home is null
const navApi = api.nav && typeof api.nav.push === 'function' ? api.nav : null  // still works on app versions without it
let applying = false

async function openShelf(def) {
  // ...open the screen...
  if (navApi && !applying) navApi.push({ v: 1, shelf: def.id }).catch(() => {})
}

if (navApi) {
  navApi.onChange(async (state) => {
    applying = true                  // don't push while redrawing
    try {
      const def = state && state.v === 1 ? shelves.find((d) => d.id === state.shelf) : null
      if (def) await openShelf(def)  // if it's gone (the row was deleted, etc.), show home
      else closeShelf()
    } finally {
      applying = false
    }
  })
}

// The on-screen "← Back" button uses the same history (go home if there's nowhere to go back to)
function onBackButton() {
  navApi.back().then((moved) => { if (!moved) closeShelf() })
}
```

| API | Meaning |
|-----|---------|
| `push(state)` | Pushes after the current position and drops anything ahead (forward). Returns `{ state, canBack, canForward }` |
| `replace(state)` | Rewrites the value of the current page (without pushing). Rewriting the first page (whose value is `null`) is fine |
| `onChange(fn)` | Calls `fn(state, { state, canBack, canForward })` with the value of the page reached by back / forward |
| `back()` / `forward()` | Moves through the same history from the skin's own buttons. `true` if it moved (`onChange` is called as well) |
| `state()` | The current position, `{ state, canBack, canForward }` (to show or hide your own back / forward buttons) |

- **Don't `push` inside `onChange` (while redrawing).** Pushing drops the forward history.
- **Keep the value to "which page"** (at most 8,192 characters as JSON). Reload the contents when drawing. Put a version number (`v`) in the value, and show the default screen if what it points to (a row, a folder) is gone.
- **Push only what looks like moving to another screen.** If you also push sorting, filter text or modals, the user has to press back many times. A skin that keeps its location in pills should push once after things settle, not in the middle of replacing a pill.
- **The history lives only in memory**: it is lost when the app restarts, the skin changes or the iframe is recreated (up to 100 pages per tab). Restoring the screen after a restart is the job of [`api.tab`](#tab-view-state). The core doesn't remember the scroll position; to restore it, put it into the value with `replace` before leaving.
- In a skin that doesn't use `api.nav`, pressing back / forward does nothing.

The reference implementations are `setup/05b-nav.js` in `skin-cinema` (home ⇄ "View all") and `setup/03c-nav.js` in `skin-archive` (location and tab together).

### Subscribing to events

Every `api.events.*` returns `Promise<a function that unsubscribes>`.

| API | When it fires | What `cb` receives |
|-----|---------------|--------------------|
| `onThumbGenerated(cb)` | A thumbnail (including one the user picked) was regenerated | `mediaId` |
| `onMediaRatingChanged(cb)` | A rating changed (from the app's right panel, the viewer, or a skin) | `{ mediaId, rating }`. A bulk rating of more than 200 items sends a single `{ mediaId: '', rating, bulk: true }` (the targets aren't included, so refetch what is on screen) |
| `onMediaViewed(cb)` | A view was recorded | `{ mediaId, viewCount, lastViewedAt }` |
| `onContactSheetUpdate(cb)` | A contact sheet was updated | `{ mediaId, frames }` |
| `onLibraryChanged(cb)` | The library's contents changed (imports, file watching, deletions, sources added or removed, archives expanded, and so on) | Nothing. See [Refreshing lists you fetch yourself](./skins#refreshing-lists-you-fetch-yourself) |
| `onMediaTagsChanged(cb)` | Tags were added to or removed from an item | `{ mediaId, bulk? }`. With `bulk`, `mediaId` is empty, so reload what is on screen |
| `onTagUpdated(cb)` | A tag itself (name, color, creation, deletion) changed | Nothing |
| `onMarkCommand(cb)` | A mark action from the app section of Key bindings was used (app 0.1.10 or later). Skins with multi-selection apply it to their own marks | `'all'` (mark everything in the current list) / `'none'` (clear all marks) / `'toggle'` (clear if everything is marked, otherwise mark everything) |

```js
const stop = await api.events.onMediaRatingChanged(({ mediaId, rating, bulk }) => {
  if (bulk) refreshVisible()
  else if (detail.value?.media_id === mediaId) detail.value.rating = rating
})
// Call stop() when you no longer need it
```

When you need something that isn't on the list:

- **You need to write something other than ratings and tags** → build a separate extension and handle it through menus or hooks. File operations (trash, move, rename, and so on) can be left to the app's context menu through `api.ui.showContextMenu`. If the skin reports `media-focused`, the extension can, for example, show a badge on the preview.
- **A read or event subscription is missing** → don't reach for `window.__TAURI__`; request the addition in the core instead.

## Colors and CSS variables

The core and the standard components take their colors from `--skin-*` CSS variables. Changing them through a `theme` setting or a `color` setting with `css_var` re-colors the whole skin.

| Variable | Used for |
|----------|----------|
| `--skin-accent` | Accent color |
| `--skin-bg-base` / `--skin-bg-surface` / `--skin-bg-elevated` | Backgrounds (base / cards / hover and selection) |
| `--skin-text-primary` / `--skin-text-secondary` | Text colors |
| `--skin-border` | Borders |
| `--wc-color-success` / `--wc-color-warning` / `--wc-color-danger` / `--wc-color-info` | Success, warning, error, and info |
| `--wc-thumb-fit` | The user's thumbnail fit setting for lists (`cover` or `contain`; app 0.1.10 or later). It updates as soon as the setting changes. If you draw your own `<img>` instead of using `<media-grid>`, write `object-fit: var(--wc-thumb-fit, cover)` |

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
