# Adding to the UI

Extensions can add menus, panels, tabs, notifications, and more to the core's screens. This page explains how to choose among them, and how to write context menu items, side panel and modal HTML, preview replacement and badges, IconRail nav items, page tabs, pages in the side panel and in modals, URL tabs, and notifications.

For the arguments and return values of each API, see [JS API](/en/reference/api).

## Available mechanisms

| Where | Good for | Mechanism |
|-------|----------|-----------|
| Context menu | Actions on the selected media | [`app.ui.addContextMenuItem`](/en/reference/api#app-ui-addcontextmenuitem) ([Context menu items](#context-menu)) |
| Left side panel | Small UI that stays next to the list (trees, chat, etc.) | [Nav item](#nav-items) + [`app.ui.registerSidePanel`](/en/reference/api#app-ui-registersidepanel) / `setSidePanelHtml` ([HTML rules](#ext-html)) |
| Left side panel (page) | UI inside the panel that needs your own JS (reordering by drag and drop, etc.) | [Nav item](#nav-items) + `app.ui.registerSidePanel({ id, page })` ([In the side panel](#page-side-panel)) |
| Modal | Asking for confirmation or input on the spot | [`app.ui.showModal`](/en/reference/api#app-ui-showmodal) ([HTML rules](#ext-html)) |
| Modal (page) | Picking or input screens that need your own JS | `app.ui.showModal({ page })` ([In a modal](#page-modal)) |
| Right panel / viewer detail panel | Per-media information | Return it from the `metadata-panel` hook; save small HTML with `app.metadata.set(..., { isHtml: true })` ([Storing Data](/en/develop/data-storage#right-panel)) |
| Right panel preview | Replacing the selected media's preview with another image, video, or HTML | [`app.ui.setPreview`](/en/reference/api#app-ui-setpreview) ([Preview replacement and badges](#preview)) |
| Preview corners | Badges that show a state | [`app.ui.setPreviewOverlay`](/en/reference/api#app-ui-setpreviewoverlay) ([Preview replacement and badges](#preview)) |
| Page tab | Screens that need width and height (comparing items side by side, viewing results as a table, etc.) | [Page tabs](#page-tabs) |
| URL tab | Opening a web tool running locally (localhost) as a tab | [URL tabs](#url-tabs) |
| Notification center | Progress and results of long-running work | [Notifications](#notifications) |

HTML in side panels, modals, and the right panel is sanitized and scripts do not run (interactions arrive through hooks). To run your extension's JS inside the screen, use a page (the manifest `pages`). A page can be shown as a tab, in the side panel, or in a modal.

## Context menu items {#context-menu}

[`app.ui.addContextMenuItem`](/en/reference/api#app-ui-addcontextmenuitem) adds an item to the media context menu. When the item is chosen, the hook named in `actionHook` fires. No permission is required.

```js
// manifest: "hooks": ["app-started"] (hooks in your own namespace don't need to be listed)
app.hooks.register('app-started', function () {
  app.ui.addContextMenuItem({
    label: app.i18n.t('myExt.menu.analyze'),
    actionHook: 'my-ext:analyze',              // Called once per item
    batchActionHook: 'my-ext:analyze-batch',   // With several items selected, this one is called once instead
    mediaType: 'image',                        // Show only when an image is right-clicked
  });
});

app.hooks.register('my-ext:analyze', function (p) {
  // p: { mediaId, mediaType, durationMs }
  analyze(p.mediaId);
});

app.hooks.register('my-ext:analyze-batch', function (p) {
  // p: { mediaIds }
  p.mediaIds.forEach(analyze);
});
```

| Field | Description |
|-------|-------------|
| `label` | Text shown in the menu (required) |
| `actionHook` | Name of the hook fired when chosen (can be omitted only when you write `children`). Use `<your ID>:<name>` |
| `mediaType` | Which media it appears for (`'image'` / `'video'` / `'archive'`, ...). Omit it to show for everything |
| `batchActionHook` | Name of a hook fired once with `{ mediaIds }` when several items are selected |
| `batchNotify` | `{ successTitle, failureTitle }`. When several items are chosen for an item without `batchActionHook`, combines "succeeded / failed counts" into one notification at the end |
| `group` | Items with the same string are grouped into a submenu of that name (together with other extensions' items) |
| `children` | Your own submenu (`[{ label, actionHook, batchActionHook?, sortOrder? }]`, one level only) |
| `sortOrder` | Order within the same level (smaller is higher) |

- **Register inside `app-started`.** The display language is settled by then, so `app.i18n.t()` text works as is. Registering again with the same `actionHook` replaces that item ([Following display language changes](/en/develop/i18n#following-language-changes)).
- **Give items that may be used on many items a `batchActionHook`.** Without one, the core calls `actionHook` once per item, in order (progress shows in the status bar, and the user can stop partway). With thousands selected, your extension's other hooks wait the whole time.
- When called once per item, a handler that returns `{ ok: false }` counts that item as "failed" (it goes into the `batchNotify` notification).
- To put the item in the core's "Regenerate" submenu, write `group: '再生成'` (this exact string; the core shows the submenu in the display language).

## HTML rules for side panels and modals {#ext-html}

Side panels and modals show HTML that your extension builds. The HTML is sanitized and scripts don't run. **For interaction, the core reads the `data-*` attributes in your HTML and tells you through hooks.**

When you need your own JS, as with drag and drop, show a page instead of HTML ([Showing a page in the side panel or a modal](#page-hosts)).

### Side panel {#side-panel}

```js
// manifest: "hooks": ["app-started", "panel-action", "library-changed"]
var PANEL = 'my-panel';

app.hooks.register('app-started', function () {
  app.ui.registerNavItem({ id: PANEL, icon: '<svg viewBox="0 0 24 24">…</svg>', tooltip: app.i18n.t('myExt.panel') });
  app.ui.registerSidePanel({ id: PANEL });                 // Use the same id as the nav item
  app.ui.setSidePanelHtml(PANEL, '<div class="my-loading">' + esc(app.i18n.t('myExt.loading')) + '</div>');
  render();                                                // Draw "loading" first, then do the heavy reading
});

function render() {
  var rows = app.source.list().map(function (s) {
    return '<button type="button" class="my-row" data-action="pick"'
      + ' data-filter-value="library:' + esc(s.library_id) + '" data-label="' + esc(s.name) + '">' + esc(s.name) + '</button>';
  }).join('');
  app.ui.setSidePanelHtml(PANEL,
    '<input name="keyword" data-keep="kw" data-submit-on-enter="search" placeholder="…">'
    + rows
    + '<button type="button" data-action="clear">' + esc(app.i18n.t('myExt.clear')) + '</button>');
}

app.hooks.register('panel-action', function (p) {
  if (p.panelId !== PANEL) return;                         // Actions in other extensions' panels arrive too
  if (p.action === 'pick') app.search.setFilter({ label: p.label, value: p.filterValue });
  if (p.action === 'clear') app.search.clearFilter('library');
  if (p.action === 'search') console.log('[my-ext] keyword: ' + p.inputs.keyword);
});

app.hooks.register('library-changed', render);

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
```

- `app.ui.setSidePanelHtml(id, html)` is sent to the screen the moment you call it. Draw "loading" before slow reading, so the panel doesn't look stuck and empty.
- Escape the text inside your HTML yourself (file and tag names can contain `<` or `"`).
- Style it with `<style>` inside the HTML or `style` attributes. Use the `--skin-*` / `--wc-color-*` variables for colors to match the theme ([Choosing colors](/en/develop/data-storage#colors)).
- To show a clicked row as selected, give the element a `data-node-id` and call `app.ui.highlightNode(nodeId)` (only one at a time).

### Modal {#modal}

```js
// manifest: "hooks": ["modal-action"]
function openDialog(candidates) {
  var rows = candidates.map(function (c) {
    return '<label><input type="checkbox" name="' + esc(c.name) + '" checked> ' + esc(c.name) + '</label>';
  }).join('');
  app.ui.showModal({
    title: app.i18n.t('myExt.dialog.title'),
    html: rows + '<button type="button" data-action="apply">' + esc(app.i18n.t('myExt.dialog.apply')) + '</button>',
  });
}

app.hooks.register('modal-action', function (p) {
  if (p.extensionId !== 'my-ext') return;                  // Actions in other extensions' modals arrive too
  if (p.action !== 'apply') return;
  var chosen = Object.keys(p.inputs).filter(function (k) { return p.inputs[k] === true; });
  applyChoices(chosen);
  app.ui.closeModal();                                     // Closes only your own modal
});
```

- Calling `app.ui.showModal` again while it's open replaces the HTML (for example, to narrow the candidates again when a slider moves).
- Only one modal can be open at a time.
- If you only want to show a list of media, use `app.ui.showMediaListDialog({ mediaIds, title? })` instead of building HTML. The core shows a dialog with the list and a right panel.

### Available attributes {#ext-html-attrs}

| Attribute | On | Behavior |
|-----------|----|----------|
| `data-action="<name>"` | Clickable elements | A click fires the hook, with that name in `action` |
| `data-node-id` / `data-has-children="1"` / `data-filter-value` / `data-label` | The same element as `data-action` | Go into the payload's `nodeId` / `hasChildren` / `filterValue` / `label` (only `nodeId` for modals) |
| Any other `data-*` | Same as above | In side panels, all of them go into the payload's `dataset` (`data-library-id` → `dataset.libraryId`) |
| `name` | `input` / `textarea` / `select` | The current values are collected into the payload's `inputs` (checkboxes are booleans; radios give the selected `value`) |
| `data-submit-on-enter="<name>"` | `input` / `textarea` | Enter fires it as the `action` of that name (Shift+Enter inserts a line break) |
| `data-change-action="<name>"` | `select` / `input` | A value change fires it as the `action` of that name |
| `data-keep="<marker>"` | Inputs | When the HTML is redrawn, the value and focus carry over to the element with the same `name` and the same marker. Change the marker to discard them |
| `data-autoscroll` | Scrolling elements | Scrolls to the end after drawing (chat logs and the like) |
| `data-context-menu` | Side panel elements | Shows a context menu (below) |
| `data-copy-text="<text>"` | Clickable elements | A click copies that text to the clipboard. For 1.5 seconds afterwards, the element gets the `is-copied` class. Can't be on the same element as `data-action` |

Write `data-context-menu` on a side panel element, and right-clicking it makes **the core show a menu** and fire `panel-action` with the chosen item's `action`. Your extension doesn't have to draw a menu itself. The value is JSON, `[{ "label": "…", "action": "…" }]`; since it goes in an attribute, turn `"` into `&quot;`.

```js
var menu = JSON.stringify([{ label: app.i18n.t('myExt.rescan'), action: 'rescan' }]);
var html = '<div class="my-row" data-action="pick" data-library-id="' + esc(s.library_id) + '"'
  + ' data-context-menu="' + esc(menu) + '">' + esc(s.name) + '</div>';

app.hooks.register('panel-action', function (p) {
  if (p.panelId !== PANEL || p.action !== 'rescan') return;
  app.source.scan({ libraryId: p.dataset.libraryId });     // manifest: "permissions": ["source:scan"]
});
```

To give part of a row a different action (the row filters, only the ▶ at its left toggles, and so on), put a different `data-action` on that element. The core picks the `data-action` closest to the clicked element.

Of these attributes, `data-action` and `data-copy-text` also work in your section of the right panel and in preview HTML (those arrive as `preview-action`; see [Storing Data](/en/develop/data-storage#panel-features)). The payload differences are summarized in [How Hooks Work](/en/develop/hooks#ui-action-hooks).

## Preview replacement and badges {#preview}

The right panel's preview (the area showing the selected media's image) has two entry points. Neither needs a permission.

| API | Behavior |
|-----|----------|
| `app.ui.setPreview(content)` / `clearPreview()` | **Replace** the preview's content / go back to the original (the thumbnail). Right panel only |
| `app.ui.setPreviewOverlay({ position, html })` / `clearPreviewOverlay()` | **Overlay** the current display / remove it. Shown both in the right panel and over images and videos in the viewer |

Both disappear automatically when the media changes. **Use the `media-focused` hook as the cue and show them again each time.**

### Overlaying a badge {#preview-overlay}

```js
// manifest: "permissions": ["metadata:write"], "hooks": ["media-focused", "preview-action"],
//           "previewOverlay": { "label": "Favorite", "labelKey": "myExt.overlay.label" }
var current = null;

function render() {
  if (!current) { app.ui.clearPreviewOverlay(); return; }
  var liked = app.metadata.get(current, 'liked') === '1';
  app.ui.setPreviewOverlay({
    position: 'bottom-right',     // 'top-left' / 'top-right' / 'bottom-left' / 'bottom-right'
    html: '<button type="button" data-action="toggle-like" class="my-like' + (liked ? ' is-on' : '') + '">♥</button>',
  });
}

app.hooks.register('media-focused', function (p) {
  // p: { mediaId, source? }. source is 'panel' (right panel) or 'viewer' (viewer). Not set when it comes from a skin
  current = p && p.mediaId;
  render();
});

app.hooks.register('preview-action', function (p) {
  if (p.extensionId !== 'my-ext' || p.action !== 'toggle-like' || !current) return;
  if (app.metadata.get(current, 'liked') === '1') app.metadata.remove(current, 'liked');
  else app.metadata.set(current, 'liked', '1');
  render();
});
```

- Write `previewOverlay` in the manifest, and it appears under that name in "Preview badge order" in Settings → General settings → Display, where the user decides the order. When several extensions have badges in the same corner, they line up side by side.
- To keep it out of the viewer, don't show it when `p.source === 'viewer'` (letting users switch this in your settings is a nice touch).
- Reference implementation: the official `quick-flag`.

### Replacing the content {#set-preview}

```js
app.ui.setPreview({ type: 'image', url: frameUrl });       // An image
app.ui.setPreview({ type: 'video', url: videoUrl });       // A video (with controls)
app.ui.setPreview({ type: 'html', html: '<b>…</b>' });     // HTML (sanitized)
app.ui.clearPreview();                                      // Back to the thumbnail
```

- Calling it opens the preview area even if it's collapsed.
- A list of video frames can be shown in the "Contact sheet" area of the right panel and the viewer with `app.ui.setContactSheet({ mediaId, frames })`. `frames` is `[{ url, timestamp, timeSec? }]`: `url` is the frame image, `timestamp` is the time for display (`'1:23'`), and `timeSec` is the frame's position in seconds (with it, a frame can play from that position). Pass an empty array to clear the area.

## Nav items {#nav-items}

[`app.ui.registerNavItem`](/en/reference/api#app-ui-registernavitem) adds an icon to the IconRail on the left edge. What happens on click depends on what you register.

| Registration | On click |
|--------------|----------|
| With `page` | Opens that page from the manifest `pages` as a tab |
| Without `page` | Toggles the side panel registered with [`app.ui.registerSidePanel`](/en/reference/api#app-ui-registersidepanel) under the same `id` (an HTML panel or a [page panel](#page-side-panel)) |

```js
app.hooks.register('app-started', function () {
  app.ui.registerNavItem({ id: 'my-page', icon: '<svg viewBox="0 0 24 24">…</svg>', tooltip: 'My Page', page: 'main' });
});
```

How items appear in the IconRail is up to the user. An extension cannot change their order or placement.

- **Items that don't fit**: Items that do not fit in the IconRail's height are folded into the "…" menu at the bottom
- **Hiding**: Users can hide an item by right-clicking it. Hidden items can still be opened from the "…" menu and restored there
- **Moving next to the search bar**: Items that do something right away when clicked (such as items with `page`) can be moved next to the search bar by the user via right-click. Items that open a side panel cannot be moved. The core decides which kind an item is from what was registered, so there is nothing to declare on the extension side

## Page tabs {#page-tabs}

A page tab lets an extension open its own page as a tab, just like a media list. Use it for screens that are too cramped for a side panel or modal. The same "page" can also be [shown in the side panel and in a modal](#page-hosts).

### Declaring and opening

Declare the page in the manifest's [`pages`](/en/reference/manifest#pages).

```json
{
  "id": "my-ext",
  "entry": "plugins/main.js",
  "permissions": ["media:read"],
  "provides": ["myExt.list"],
  "pages": {
    "main": { "html": "pages/main.html", "js": "pages/main.js", "css": "pages/main.css", "title": "My Page" }
  }
}
```

There are two ways to open it.

| How | Code |
|-----|------|
| Clicking a nav item | `app.ui.registerNavItem({ id, icon, tooltip, page: 'main' })` |
| From the extension's JS | [`app.tabs.openPage('main', { title?, params? })`](/en/reference/api#app-tabs-openpage) |

- If a tab for the same page is already open, it is brought to the front instead of opening a new one, and only `params` is passed again
- The tab heading is taken from the `title` passed to `openPage`, then the manifest's `title`, then the extension's `name`. The page can also change it with `wcPage.setTitle()`
- Page tabs are not restored after the app restarts. Keep any state you need in `app.storage` or similar on the extension side

### What runs in a page

Like a skin, a page is drawn in a sandboxed iframe that is isolated from the app's screens. Unlike side panel HTML, the page's JS runs, with these restrictions:

| Not possible | Instead |
|--------------|---------|
| Calling core APIs directly (search, hashing, deletion, etc.) | Expose the work from the extension itself (`plugins/main.js`) with `app.ext.provide`, and call it from the page with `wcPage.call`. The extension does the work with its own permissions |
| Calling other extensions' APIs | Not possible. `wcPage.call` can only call APIs that the page's own extension exposes through `provides` |
| Network access (`fetch`, etc.) to the outside or to the app | Not possible. Do anything that needs communication in the extension itself |
| `<script>` in the HTML, or inline attributes such as `onclick` | Put JS in the manifest's `js` and attach events with `addEventListener` |
| Touching the DOM of the app's screen (the parent page) | Not possible |

Images available to a page are thumbnails (`wcPage.thumbUrl`) and `data:` / `blob:` URLs. Video and audio (`<video>` / `<audio>`) sources are likewise limited to the same thumbnail server and `blob:`.

Elements in the page can go fullscreen with the Fullscreen API (`element.requestFullscreen()`). You can request it only from within a user action such as a click.

### `wcPage`

The page's JS uses `wcPage` (also available as `window.wcPage`).

| API | Description |
|-----|-------------|
| `wcPage.call(api, params?)` | Calls one of the page's own extension's provides APIs. Returns a Promise; exceptions thrown by the provider arrive as a rejection. Up to 120 seconds per call |
| `wcPage.thumbUrl(mediaId)` | Thumbnail URL (for `<img src>`) |
| `wcPage.openViewer(mediaId, mediaIds?)` | Opens the item in the built-in viewer. `mediaIds` sets the items to page through |
| `wcPage.host` | Where the page is shown: `'tab'` / `'panel'` (side panel) / `'modal'` |
| `wcPage.setTitle(title)` | Changes the heading of the tab or modal (does nothing in the side panel) |
| `wcPage.close()` | Closes the modal (does nothing in a tab or the side panel). The `modal-closed` hook does not arrive when you close it this way |
| `wcPage.ui.showContextMenu(items, { x, y })` | The core draws a right-click menu outside the page and returns the `id` of the chosen item as a Promise (`null` if it was closed without a choice). `items` is `[{ id, label, disabled?, danger? } \| { separator: true }]` (1 to 50 items; `id` / `label` are 1 to 100 characters; otherwise it rejects). `x` / `y` are coordinates inside the page (`clientX` / `clientY` of the `MouseEvent`). Call it from a `contextmenu` handler. A menu you draw yourself gets cut off at the edge of a narrow side panel, so use this instead (it works wherever the page is shown). Called from a page that is not visible, it shows nothing and returns `null` |
| `wcPage.panel.setMedia(mediaId \| null, { open? })` | **Tabs only** (an error in the side panel or a modal). Shows the core's right panel (the same information and tag editing as the default view) at the right edge of the page tab, displaying that media item. `null` clears it. With `open: false`, it does not open automatically and appears when the user opens it with the edge button. Pages that never call it get no right panel |
| `wcPage.viewer.getSettings()` / `wcPage.viewer.saveVolume(volume)` | Gets the core viewer's settings (`{ volumeMode, defaultVolume, lastVolume, initialVolume, volumeStep, seekStepSec, readingDirection, defaultSpread }`) / saves the "last volume" shared with the viewer. Use them to match the viewer's volume and steps when playing video inside the page |
| `wcPage.clipboard.writeText(text)` | Writes text to the clipboard (up to 100,000 characters). The page can't write with `navigator.clipboard`, so the core writes for it |
| `wcPage.pickFiles({ extensions?, multiple? })` | The core shows a file picker and returns a Promise with an array of the absolute paths of the chosen files (`[]` if cancelled). A page has no other way to learn file paths, so use it for "Browse…" when importing. `extensions` are the extensions for the filter (1–10 letters or digits each, up to 20; "All files" can also be chosen). Only what the user picked is returned. Pass the paths to your own provides (`wcPage.call`) |
| `wcPage.revealMedia(mediaId)` | Opens File Explorer with that media's file selected. You ask by ID, not by path (for an image inside an archive, the archive file is shown) |
| `wcPage.t(key, params?)` / `wcPage.locale` | The extension's translations (the display-language file from the manifest `locales`; `{name}` is replaced from `params`) and the display language |
| `wcPage.escapeHtml(s)` | Escaping for building HTML |
| `wcPage.on(event, cb)` | Subscribes to an event. Call the returned function to unsubscribe |
| `wcPage.params` / `wcPage.extensionId` / `wcPage.pageId` | Values at the time the page was opened |

These events reach `wcPage.on`:

| Event | When |
|-------|------|
| A name chosen by the extension | When the extension calls [`app.tabs.postToPage(pageId, event, payload)`](/en/reference/api#app-tabs-posttopage) |
| `params` | When the same page is opened again and `params` is passed again (`openPage` for a tab, `showModal` for a modal) |
| `library-changed` | When the library changes |
| `thumb-generated` | When a thumbnail is generated |

### Example

Expose the work from the extension itself and call it from the page.

```js
// plugins/main.js (the extension itself; runs in QuickJS)
app.ext.provide('myExt.list', function (params) {
  return app.media.search({ mediaType: 'image', limit: params.limit || 50 });
});

app.hooks.register('app-started', function () {
  app.ui.registerNavItem({ id: 'my-page', icon: '<svg viewBox="0 0 24 24">…</svg>', tooltip: 'My Page', page: 'main' });
});
```

```js
// pages/main.js (the page; runs in the sandboxed iframe)
const list = document.getElementById('list');

async function render() {
  const items = await wcPage.call('myExt.list', { limit: 100 });
  list.innerHTML = items.map(m =>
    `<img src="${wcPage.thumbUrl(m.media_id)}" data-id="${m.media_id}" title="${wcPage.escapeHtml(m.filename)}">`
  ).join('');
}

list.addEventListener('click', e => {
  const id = e.target.dataset.id;
  if (id) wcPage.panel.setMedia(id);
});
list.addEventListener('dblclick', e => {
  const id = e.target.dataset.id;
  if (id) wcPage.openViewer(id);
});

wcPage.on('library-changed', render);
render();
```

### Appearance

The core's theme CSS variables (`--skin-*` / `--wc-color-*`) also apply to the page, and `color-scheme` is set from the lightness of the background. Written the same way as a right panel section, your colors follow the theme ([Choosing colors](/en/develop/data-storage#colors)). When the user changes the theme, the page updates right away.

Clicking inside the page counts as clicking outside open side panels and the like, so they close (same as skins). If the page's JS throws during initialization, the core reports it in the notification center.

## Showing a page in the side panel or a modal {#page-hosts}

A page from the manifest `pages` can be shown not only as a tab but also in the side panel and in a modal. How you write the page, its restrictions, and `wcPage` are the same wherever it is shown. You can also show one page in several places (the page reads `wcPage.host` to tell where it is).

| Where | How to open | Good for |
|-------|-------------|----------|
| Tab | `app.tabs.openPage(pageId)` / `registerNavItem({ page })` ([Page tabs](#page-tabs)) | Screens that need width and height |
| Side panel | `app.ui.registerSidePanel({ id, page })` | Interactions inside the panel that need JS (reordering by drag and drop, etc.) |
| Modal | `app.ui.showModal({ page, title?, params?, width?, height? })` | Picking or input screens that need JS |

If an HTML side panel or modal ([HTML rules](#ext-html)) is enough, keep using it. Clicks, forms, and right-click menus can all be built with HTML and hooks. Use a page when you need your own JS running in the screen, as with drag and drop or a canvas.

### In the side panel {#page-side-panel}

Pass `page` (a key of the manifest `pages`) to [`app.ui.registerSidePanel`](/en/reference/api#app-ui-registersidepanel). The panel is then drawn by the page instead of HTML (`setSidePanelHtml`).

```json
{
  "id": "my-ext",
  "entry": "plugins/main.js",
  "hooks": ["app-started"],
  "provides": ["myExt.list", "myExt.move"],
  "pages": {
    "panel": { "html": "pages/panel.html", "js": "pages/panel.js", "css": "pages/panel.css" }
  }
}
```

```js
// plugins/main.js (the extension itself; it keeps the state in app.storage)
var PANEL = 'my-panel';

function readOrder() {
  var raw = app.storage.get('order');
  try { return raw ? JSON.parse(raw) : ['a', 'b', 'c']; } catch (e) { return ['a', 'b', 'c']; }
}

app.hooks.register('app-started', function () {
  app.ui.registerNavItem({ id: PANEL, icon: '<svg viewBox="0 0 24 24">…</svg>', tooltip: app.i18n.t('myExt.panel') });
  app.ui.registerSidePanel({ id: PANEL, page: 'panel' });   // with page, the panel is drawn by the page
});

app.ext.provide('myExt.list', function () {
  return { order: readOrder() };
});
app.ext.provide('myExt.move', function (params) {
  app.storage.set('order', JSON.stringify(params.order));
  return { order: params.order };                          // return the order as written (the page redraws from it)
});
```

```js
// pages/panel.js (the page; pages/panel.html is <ul id="list"></ul>)
const list = document.getElementById('list');
let order = [];
let drag = null;   // { id, pointerId, startY, active }

function render() {
  list.innerHTML = order.map(id => `<li class="row" data-id="${wcPage.escapeHtml(id)}">${wcPage.escapeHtml(id)}</li>`).join('');
}
function save(next) {
  wcPage.call('myExt.move', { order: next }).then(res => { order = res.order; render(); });
}

// The page is reloaded every time the panel opens, so read from the extension on open
wcPage.call('myExt.list').then(res => { order = res.order; render(); });

// Reorder by dragging
list.addEventListener('pointerdown', e => {
  const row = e.target.closest('.row');
  if (e.button !== 0 || !row) return;
  drag = { id: row.dataset.id, pointerId: e.pointerId, startY: e.clientY, active: false };   // don't capture the pointer here
});
list.addEventListener('pointermove', e => {
  if (!drag || drag.active || Math.abs(e.clientY - drag.startY) < 4) return;
  drag.active = true;
  list.setPointerCapture(drag.pointerId);                  // capture once the movement has become a drag
});
list.addEventListener('pointerup', e => {
  const d = drag;
  drag = null;
  if (!d || !d.active) return;                             // a plain click
  const el = document.elementFromPoint(e.clientX, e.clientY);
  const to = el && el.closest('.row');
  if (!to || to.dataset.id === d.id) return;
  const next = order.filter(id => id !== d.id);
  next.splice(next.indexOf(to.dataset.id), 0, d.id);       // insert before the row it was dropped on
  save(next);
});
list.addEventListener('pointercancel', () => { drag = null; });

// Let the core draw the right-click menu
list.addEventListener('contextmenu', e => {
  e.preventDefault();
  const row = e.target.closest('.row');
  if (!row) return;
  const id = row.dataset.id;
  wcPage.ui.showContextMenu(
    [{ id: 'top', label: wcPage.t('myExt.menu.top') }, { separator: true }, { id: 'remove', label: wcPage.t('myExt.menu.remove'), danger: true }],
    { x: e.clientX, y: e.clientY },
  ).then(picked => {
    if (picked === 'top') save([id].concat(order.filter(x => x !== id)));
    if (picked === 'remove') save(order.filter(x => x !== id));
  });
});
```

- Passing an undeclared `page` is an error. Calling `setSidePanelHtml` on a panel registered with `page` draws nothing.
- Clicking the nav item behaves the same as for an HTML panel (it opens and closes the panel, and can't be moved next to the search bar).
- **There is only one panel page per window.** It is not reloaded when you switch tabs, so the scroll position and the like are kept. While you are on a tab with no left panel (Settings, URL tabs, page tabs), it is only hidden.
- **Closing the left panel or switching to another panel discards the page. It is reloaded every time the panel opens.** Keep the state you want to survive (the contents of a list, which folders are open, etc.) in `app.storage` on the extension side, and have the page read it with `wcPage.call` when it opens.
- The page receives the theme colors of the current tab (for a skin tab, that skin's color theme).
- Disabling, uninstalling, or reinstalling the extension (including updating it) closes its open panel.
- **When you build dragging, don't capture the pointer (`setPointerCapture`) at `pointerdown`.** If you do, the `click` of a plain click goes to the capturing element, and click handlers on the rows stop working. Capture once the movement has become a drag, as in the example above.
- Reference implementation: the bundled `saved-views` (Saved Views; reordering and grouping into folders by dragging).

### In a modal {#page-modal}

Pass `page` instead of `html` to [`app.ui.showModal`](/en/reference/api#app-ui-showmodal) (pass either `html` or `page`; both or neither is an error).

```js
// plugins/main.js
// manifest: "hooks": ["modal-closed"], "provides": ["myExt.pick"],
//           "pages": { "picker": { "html": "pages/picker.html", "js": "pages/picker.js" } }
function openPicker(mediaIds) {
  app.ui.showModal({
    page: 'picker',
    title: app.i18n.t('myExt.picker.title'),
    params: { mediaIds: mediaIds },                        // the page receives it as wcPage.params
    width: 720, height: 520,
  });
}

app.ext.provide('myExt.pick', function (params) {
  applyChoice(params.mediaId);
  return { ok: true };
});

// The user closed it without picking (backdrop click, ✕, or Esc)
app.hooks.register('modal-closed', function (p) {
  // p: { extensionId, page, reason }. reason is 'backdrop' / 'close-button' / 'escape'
  if (p.page === 'picker') cancelPending();
});
```

```js
// pages/picker.js (pages/picker.html is <div id="list"></div>)
const list = document.getElementById('list');

function show(params) {
  const ids = (params && params.mediaIds) || [];
  list.innerHTML = ids.map(id => `<img src="${wcPage.thumbUrl(id)}" data-id="${wcPage.escapeHtml(id)}">`).join('');
}
show(wcPage.params);
wcPage.on('params', show);                                 // when showModal is called again while it is open

list.addEventListener('click', e => {
  const id = e.target.dataset.id;
  if (!id) return;
  wcPage.call('myExt.pick', { mediaId: id }).then(() => wcPage.close());   // modal-closed does not arrive when you close it yourself
});
```

- `width` / `height` are the size of the outer frame including the heading, in px. The default is 640×480. The minimum is 320×200, and the maximum is whatever fits in the window.
- The heading is chosen in this order: the `title` of `showModal` → the manifest `title` → the extension's `name`. The page can also change it with `wcPage.setTitle()`.
- Calling it again with the same `page` while it is open does not reopen it; only `params` and `title` are passed again (the size stays as it was when opened). The page receives them with `wcPage.on('params', …)`.
- It closes with a click on the backdrop, ✕, Esc, `app.ui.closeModal()`, or `wcPage.close()` from the page. HTML modals do not close with Esc. If the page uses Esc itself, call `preventDefault()` in `keydown` and the modal stays open.
- **When the user closes it (backdrop, ✕, Esc), the [`modal-closed`](/en/reference/hooks#hook-modal-closed) hook arrives, only at the extension that opened it.** It does not arrive when the modal is closed with `app.ui.closeModal()` / `wcPage.close()`.
- Disabling, uninstalling, or reinstalling the extension closes its open modal (`modal-closed` does not arrive then either).

## URL tabs {#url-tabs}

You can open a web tool running locally (such as an image-generation WebUI) as an app tab.

```js
// manifest: "permissions": ["tabs:open-url"], "hooks": ["app-started"]
app.hooks.register('app-started', function () {
  // Shown as a suggestion in the URL input that appears when you right-click "+" in the tab bar (no permission needed)
  app.tabs.registerUrlSuggestion({ label: 'My WebUI', url: 'http://127.0.0.1:7860' });

  app.ui.addContextMenuItem({ label: app.i18n.t('myExt.openWebui'), actionHook: 'my-ext:open-webui' });
});

app.hooks.register('my-ext:open-webui', function () {
  app.tabs.openUrl('http://127.0.0.1:7860', 'My WebUI');   // The second argument is the tab heading (optional)
});
```

- **Only `localhost` / `127.0.0.1` URLs can be shown** (anything else isn't displayed, by the rules of the app's screen).
- Calling `registerUrlSuggestion` again with the same `label` replaces it. Registrations disappear when the app closes, so register them on every `app-started`.
- URL tabs aren't restored after the app restarts.
- Reference implementation: the bundled `sd-launcher`.

## Notifications {#notifications}

[`app.notify.post`](/en/reference/api#app-notify-post) posts a notification to the notification center. No permission is required. As the source, the notification shows the manifest's [`icon`](/en/reference/manifest#icon) at the start of the title and its `name` next to the date.

| Field | Description |
|-------|-------------|
| `title` | Heading (required) |
| `body` | Body text |
| `type` | `info` (default) / `success` / `warning` / `error` / `progress` |
| `id` | ID used to update or remove the notification later. Scoped per extension, so it never collides with other extensions |
| `progress` | `{ current, total }`. Shows a progress bar |
| `details` | An array of strings (up to 1000). Users can view the list and copy it (for example, the affected file names) |
| `errorDetail` | Error details |
| `action` | `{ label, hook, params? }`. Adds a button. Clicking it fires your own extension's hook `hook`, with `params` plus `extensionId` as the payload |

### Showing progress, then replacing it with the result

A notification posted with an `id` can be partially updated with [`app.notify.update(id, patch)`](/en/reference/api#app-notify-update) and removed with [`app.notify.dismiss(id)`](/en/reference/api#app-notify-dismiss). Setting a field in `patch` to `null` removes that field.

```js
app.notify.post({ id: 'scan', type: 'progress', title: app.i18n.t('scan.running'), progress: { current: 0, total: ids.length } });

// While working
app.notify.update('scan', { progress: { current: done, total: ids.length } });

// When done, replace it with the result and add a button to open it
app.notify.update('scan', {
  type: 'success',
  title: app.i18n.t('scan.done'),
  progress: null,
  action: { label: app.i18n.t('scan.open'), hook: 'my-ext:open-result' },
});

app.hooks.register('my-ext:open-result', function () {
  app.tabs.openPage('main');
});
```

- When `type` changes from `progress` to something else, a toast appears and the notification becomes unread again
- If the button's hook name is in your own namespace (`<id>:*`), you get no warning even without declaring it in the manifest's `hooks`
- The Native Runtime can do the same with the `notify.post` / `notify.update` / `notify.dismiss` notifications ([Native Runtime Protocol](/en/reference/native-protocol#notifications-the-core-interprets))

## Related pages

- [JS API](/en/reference/api) — details of `app.ui` / `app.tabs` / `app.notify`
- [How Hooks Work](/en/develop/hooks#ui-action-hooks) — payloads of `panel-action` / `modal-action` / `preview-action`, and `modal-closed`
- [manifest.json](/en/reference/manifest) — `pages` / `icon` / `panelStyle`
- [Storing Data](/en/develop/data-storage) — right panel sections and their CSS
- [Calling Other Extensions](/en/develop/extension-calls) — `app.ext.provide`
