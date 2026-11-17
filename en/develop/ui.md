# Adding to the UI

Extensions can add menus, panels, tabs, notifications, and more to the core's screens. This page explains how to choose among them, and how to write IconRail nav items, page tabs, and notifications.

For the arguments and return values of each API, see [JS API](/en/reference/api).

## Available mechanisms

| Where | Good for | Mechanism |
|-------|----------|-----------|
| Context menu | Actions on the selected media | [`app.ui.addContextMenuItem`](/en/reference/api#app-ui-addcontextmenuitem) |
| Left side panel | Small UI that stays next to the list (trees, chat, etc.) | [Nav item](#nav-items) + [`app.ui.registerSidePanel`](/en/reference/api#app-ui-registersidepanel) / `setSidePanelHtml` |
| Modal | Asking for confirmation or input on the spot | [`app.ui.showModal`](/en/reference/api#app-ui-showmodal) |
| Right panel / viewer detail panel | Per-media information | Return it from the `metadata-panel` hook; save small HTML with `app.metadata.set(..., { isHtml: true })` ([Storing Data](/en/develop/data-storage#right-panel)) |
| Preview corners | Badges that show a state | [`app.ui.setPreviewOverlay`](/en/reference/api#app-ui-setpreviewoverlay) |
| Page tab | Screens that need width and height (comparing items side by side, viewing results as a table, etc.) | [Page tabs](#page-tabs) |
| Notification center | Progress and results of long-running work | [Notifications](#notifications) |

HTML in side panels, modals, and the right panel is sanitized and scripts do not run (interactions arrive through hooks). To run your extension's JS inside the screen, use a page tab.

## Nav items {#nav-items}

[`app.ui.registerNavItem`](/en/reference/api#app-ui-registernavitem) adds an icon to the IconRail on the left edge. What happens on click depends on what you register.

| Registration | On click |
|--------------|----------|
| With `page` | Opens that page from the manifest `pages` as a tab |
| Without `page` | Toggles the side panel registered with [`app.ui.registerSidePanel`](/en/reference/api#app-ui-registersidepanel) under the same `id` |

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

A page tab lets an extension open its own page as a tab, just like a media list. Use it for screens that are too cramped for a side panel or modal.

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

Images available to a page are thumbnails (`wcPage.thumbUrl`) and `data:` / `blob:` URLs.

### `wcPage`

The page's JS uses `wcPage` (also available as `window.wcPage`).

| API | Description |
|-----|-------------|
| `wcPage.call(api, params?)` | Calls one of the page's own extension's provides APIs. Returns a Promise; exceptions thrown by the provider arrive as a rejection. Up to 120 seconds per call |
| `wcPage.thumbUrl(mediaId)` | Thumbnail URL (for `<img src>`) |
| `wcPage.openViewer(mediaId, mediaIds?)` | Opens the item in the built-in viewer. `mediaIds` sets the items to page through |
| `wcPage.setTitle(title)` | Changes the tab heading |
| `wcPage.panel.setMedia(mediaId \| null, { open? })` | Shows the core's right panel (the same information and tag editing as the default view) at the right edge of the page tab, displaying that media item. `null` clears it. With `open: false`, it does not open automatically and appears when the user opens it with the edge button. Pages that never call it get no right panel |
| `wcPage.t(key, params?)` / `wcPage.locale` | The extension's translations (the display-language file from the manifest `locales`; `{name}` is replaced from `params`) and the display language |
| `wcPage.escapeHtml(s)` | Escaping for building HTML |
| `wcPage.on(event, cb)` | Subscribes to an event. Call the returned function to unsubscribe |
| `wcPage.params` / `wcPage.extensionId` / `wcPage.pageId` | Values at the time the page was opened |

These events reach `wcPage.on`:

| Event | When |
|-------|------|
| A name chosen by the extension | When the extension calls [`app.tabs.postToPage(pageId, event, payload)`](/en/reference/api#app-tabs-posttopage) |
| `params` | When the same page is opened again and `params` is passed again |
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
- [manifest.json](/en/reference/manifest) — `pages` / `icon` / `panelStyle`
- [Storing Data](/en/develop/data-storage) — right panel sections and their CSS
- [Calling Other Extensions](/en/develop/extension-calls) — `app.ext.provide`
