# Quick Start

In this guide you'll build a minimal JS extension that adds a "mark" action to the right-click menu and lets you filter marked media from the search bar. It is a simplified version of `hello-ext` from the [samples](https://github.com/WhiteCanvas-dev/WhiteCanvas-samples).

When you're done:

- Right-clicking a media item shows **My First: Mark**
- Choosing it saves `marked = yes` as metadata and shows a notification
- Typing `myfirst:yes` in the search bar shows only the marked media
- The menu and notification text follow the app's display language (Japanese / English)

::: tip Before you start
Install [WhiteCanvas DevTools](/en/develop/dev-extensions#devtools), one of the extensions for development. It shows your `console.log` output and errors, and can reinstall your extension straight from its source folder.
:::

## 1. Create the folder

```text
my-first-ext/
├── manifest.json
├── plugins/
│   └── main.js
└── locales/
    ├── ja.json
    └── en.json
```

## 2. Write manifest.json

```json
{
  "id": "my-first-ext",
  "name": "My First Extension",
  "description": "A sample that marks media from the context menu and finds them with myfirst:yes",
  "version": "0.1.0",
  "minAppVersion": "0.1.0",
  "type": "extension",
  "permissions": ["metadata:write"],
  "hooks": ["app-started"],
  "entry": "plugins/main.js",
  "locales": {
    "ja": "locales/ja.json",
    "en": "locales/en.json"
  },
  "searchFilters": [
    { "token": "myfirst", "key": "marked", "label": "My First mark" }
  ]
}
```

| Field | Meaning |
|-------|---------|
| `id` | The extension's unique ID. Also used to scope its metadata and hook names |
| `version` | The extension's own version. Bump it whenever you change something |
| `minAppVersion` | The oldest WhiteCanvas version it works with |
| `permissions` | Permissions required by the APIs you use. `app.metadata.set` needs `metadata:write`. Users see them in the confirmation before installing |
| `hooks` | The hooks you subscribe to (informational; registering an undeclared hook logs a warning) |
| `locales` | Translation files, loaded before your JS runs |
| `searchFilters` | Makes values saved with `app.metadata.set` searchable as `<token>:<value>` |

For every field, see the [manifest.json reference](/en/reference/manifest).

## 3. Write the translation files

`locales/ja.json`:

```json
{
  "myFirstExt.menu.mark": "My First: マークする",
  "myFirstExt.notify.marked": "マークしました（検索: myfirst:yes）"
}
```

`locales/en.json`:

```json
{
  "myFirstExt.menu.mark": "My First: Mark",
  "myFirstExt.notify.marked": "Marked (search: myfirst:yes)"
}
```

All extensions share a single translation dictionary, so prefix your keys with your extension's name, as in `myFirstExt.`.

## 4. Write the JS

`plugins/main.js`:

```js
// Use the same key as in searchFilters so that myfirst:yes finds it
var MARK_KEY = 'marked';

// app-started fires when the app starts, and right after install or enable
app.hooks.register('app-started', function () {
  app.ui.addContextMenuItem({
    label: app.i18n.t('myFirstExt.menu.mark'),
    // Choosing the menu item fires a hook with this name
    actionHook: 'my-first-ext:mark',
  });
});

// Runs when the menu item is chosen. With several items selected, it runs once per item (payload: { mediaId, mediaType, durationMs })
app.hooks.register('my-first-ext:mark', function (payload) {
  app.metadata.set(payload.mediaId, MARK_KEY, 'yes');
  app.notify.post({
    type: 'info',
    title: app.i18n.t('myFirstExt.notify.marked'),
  });
  console.log('[my-first-ext] marked: ' + payload.mediaId);
});
```

Three things to note:

- **Register hooks at the top level.** Calling `app.hooks.register` after the file has finished loading has no effect.
- **Register menu items inside `app-started`.** It also fires right after installation, so the menu appears without restarting the app.
- **Name your `actionHook` `<your ID>:<name>`.** Hook names are shared across all extensions, so keep yours from colliding.

## 5. Package it as a `.wce`

ZIP the contents of the folder and rename the file to `.wce`. Make sure **`manifest.json` sits at the root of the ZIP**. If you zip the folder itself (producing `my-first-ext/manifest.json`), the app can't read it.

From the command line, you can use the `tar` command built into Windows:

```bash
# Run inside the my-first-ext folder
cd C:/work/my-first-ext
tar --format zip -cf ../my-first-ext.wce *
# → creates C:/work/my-first-ext.wce
```

See [Running Locally](/en/develop/local) for more.

## 6. Install and try it

1. In the icon bar on the far left, click the **Extension** icon to open the extension manager.
2. Click **Add from file** and choose `my-first-ext.wce`. A confirmation dialog shows the name, version, and requested permissions (`metadata:write`); click **Install**.
3. Once "My First Extension" appears in the list, it is installed and loaded.
4. Right-click a media item in the grid and choose **My First: Mark**. A "Marked" notice appears in the notification center.
5. Type `myfirst:yes` in the search bar to see only the marked media.

::: tip If something doesn't work
- If a notification mentions an unknown permission name, check the spelling in `permissions`.
- If the menu item doesn't show up, check DevTools' [Output](/en/develop/dev-extensions#output-log) tab for errors (DevTools is one of the [extensions for development](/en/develop/dev-extensions#devtools)). Your `console.log` output appears there too.
- If installation fails with a search-token error, make sure your `token` doesn't clash with a reserved word (`tag`, `type`, `rating`, ...).
:::

## 7. Make changes and reinstall

Editing the source doesn't affect the installed extension. After a change, reinstall it:

1. Bump `version` in the manifest (for example `0.1.0` → `0.1.1`).
2. Build the `.wce` again and install it with **Add from file**.
3. If the behavior doesn't change, disable and re-enable the extension, or restart the app.

The **Dev Installer** in DevTools can reinstall straight from the source folder without zipping (see [using the Dev Installer](/en/develop/dev-extensions#dev-installer)).

## Next steps

- Handle a multi-selection in one call → `batchActionHook` on `addContextMenuItem` ([Context menu items](/en/develop/ui#context-menu))
- Show your own section in the right panel → the `metadata-panel` hook (`app.metadata.set(..., { isHtml: true })` for small HTML; [Storing Data](/en/develop/data-storage#right-panel))
- Add a settings screen → `settings` in the manifest ([Storing Data](/en/develop/data-storage#settings))
- Learn more about reacting to and intercepting events → [How Hooks Work](/en/develop/hooks)
- See a larger example → `hello-ext` from the [samples](https://github.com/WhiteCanvas-dev/WhiteCanvas-samples) (badges, settings, and a public API)
