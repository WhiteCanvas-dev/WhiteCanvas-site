# Extension Development Overview

WhiteCanvas keeps its core small and adds features through extensions. Context menu items, right-panel sections, AI metadata parsing, per-site web bookmark support, and the services behind AI chat are all built as extensions. This section explains how extensions work and how to write one.

For details on individual APIs and hooks, see the [JS API](/en/reference/api) and [Hooks](/en/reference/hooks) references.

## What extensions can do

| Goal | Mechanism |
|------|-----------|
| Add items to the right-click menu | [`app.ui.addContextMenuItem`](/en/reference/api#app-ui-addcontextmenuitem) |
| Show your own section in the right panel and the viewer's detail panel | Return it from the `metadata-panel` hook; save small HTML with `app.metadata.set(..., { isHtml: true })` ([Storing Data](/en/develop/data-storage#right-panel)) |
| Overlay a badge on a corner of the preview | [`app.ui.setPreviewOverlay`](/en/reference/api#app-ui-setpreviewoverlay) |
| Add your own panel to the left side | `app.ui.registerNavItem` + `app.ui.registerSidePanel` ([Adding to the UI](/en/develop/ui#nav-items)) |
| Open your own page that needs a large screen as a tab | `pages` in the manifest + `app.tabs.openPage` ([Page tabs](/en/develop/ui#page-tabs)) |
| Ask for confirmation or input in a modal | `app.ui.showModal` ([HTML rules](/en/develop/ui#ext-html)) |
| Run your own JS inside the side panel or a modal (drag and drop, etc.) | `pages` in the manifest + `app.ui.registerSidePanel({ id, page })` / `app.ui.showModal({ page })` ([Showing a page in the side panel or a modal](/en/develop/ui#page-hosts)) |
| Open a local web tool (localhost) as a tab | `app.tabs.openUrl` ([URL tabs](/en/develop/ui#url-tabs)) |
| Report the progress and results of your work | `app.notify.post` / `update` / `dismiss` ([Notifications](/en/develop/ui#notifications)) |
| Read metadata or add tags when media is imported | [Hooks](/en/develop/hooks) such as `media-indexed` and `media-import-tag` |
| Make your stored values searchable | `searchFilters` in the manifest ([Storing Data](/en/develop/data-storage)) |
| Find media with the same syntax as the app's search bar | `app.media.query` ([Finding media](/en/develop/data-storage#query)) |
| Extract frames from videos or convert formats | `app.ffmpeg.exec` / `app.ffmpeg.start` ([Processing Video and Images](/en/develop/media-processing)) |
| Replace the original with a converted file | `app.media.replaceFile` / `saveCopyAs` ([Processing Video and Images](/en/develop/media-processing#replace)) |
| Give bookmarks from a video or image site a badge and `site:` | A site adapter ([Supporting a Website](/en/develop/web-sites)) |
| Provide a settings screen | `settings` in the manifest (the core generates the UI) |
| Talk to external web APIs | `app.net.fetch` / `app.net.stream` (requires a permission) |
| Do heavy work (image processing, inference, reading archives) | The [Native Runtime](/en/develop/runtimes) |
| Offer functionality to other extensions | [Calling Other Extensions](/en/develop/extension-calls) (`provides`) |
| Add an archive format, a way to make thumbnails, an AI backend, or a video player | [Building Providers](/en/develop/providers) |
| Call the core's MCP tools (search, tagging, ...) | `app.mcp.listTools` / `callTool` ([Storing Data](/en/develop/data-storage#mcp)) |
| Replace how a tab looks entirely | A [Skin](/en/develop/skins) |

## Extensions, skins, and core extensions

| Kind | Role | Runs in | Examples |
|------|------|---------|----------|
| **Extension** (plugin) | Adds behavior: menus, panels, metadata, tags, integrations | The JS Runtime (QuickJS) or the Native Runtime (a separate process) | `quick-flag`, `youtube.adapter`, `wd.tagger` |
| **Skin** | Changes the look: layout and styling of a tab's main area | A sandbox iframe inside the app's window (an isolated document; [why](/en/develop/skin-design)) | `skin-cinema`, `skin-archive` |
| **Core extension** | An extension that provides basic app features. Ships with the app and can't be uninstalled (it can be disabled) | Same as extensions | `thumb-image`, `meta-image`, `archive-zip`, `folder-tree` |

Core extensions are built exactly like regular ones; there is no special flag in their manifest. The app keeps its own list of which extensions count as core. See [Bundled Extensions](/en/bundled-extensions) for everything that ships with the app.

Skins and extensions are told apart by the manifest's `type` field: `"skin"` means a skin, anything else is an extension. Skins are a layer for the look; the only library content they can change is ratings and adding or removing tags ([The `api` available to skins](/en/develop/skin-api#the-api-available-to-skins)).

## `.wce` files

Extensions are distributed as `.wce` files. A `.wce` is just a ZIP archive with a different extension, with `manifest.json` at the root.

```text
my-extension.wce   (ZIP)
├── manifest.json
├── plugins/
│   └── main.js
└── locales/
    ├── ja.json
    └── en.json
```

See [Running Locally](/en/develop/local#build) for how to create one.

## Folder layout

File and folder names are up to you, since the manifest points to them, but the bundled extensions follow this layout:

```text
my-extension/
├── manifest.json        # Required. ID, name, version, permissions, ...
├── plugins/
│   └── main.js          # JS entry point (manifest "entry")
├── locales/             # Translation files (manifest "locales")
│   ├── ja.json
│   └── en.json
├── bin/
│   └── windows/
│       └── plugin.exe   # Native entry point (manifest "nativeEntry")
└── skin/                # Skins only (layout.html, ...)
```

A minimal `manifest.json` looks like this. For every field, see the [manifest.json reference](/en/reference/manifest).

```json
{
  "id": "my-extension",
  "name": "My Extension",
  "version": "0.1.0",
  "minAppVersion": "0.1.0",
  "entry": "plugins/main.js"
}
```

::: warning Keys are camelCase
Every manifest key is camelCase (`minAppVersion`, `fileTypes`, `dependsOn`, `nativeEntry`, and so on). snake_case keys such as `min_app_version` are ignored.
:::

## Lifecycle

```text
install ─→ unpack & register ─→ enable ─→ load translations ─→ run JS (top level) ─→ app-started
                                                                          │
                                         disable / uninstall ←─ respond to hooks and menu actions
```

1. **Install**: Adding a `.wce` to the app unpacks it into the profile and registers it.
2. **Enable**: An extension is enabled right after installation. You can disable and re-enable it from the settings screen.
3. **Load translations**: Files listed under `locales` in the manifest are loaded before any JS runs.
4. **Run JS**: The `entry` file runs from top to bottom. This is where you register hook handlers (`app.hooks.register`) and public APIs (`app.ext.provide`). **Register them at the top level.** Registrations made after the file has finished loading don't take effect.
5. **`app-started`**: Fired for every extension when the app starts, and for just your extension right after it is installed or enabled. This is the usual place for initialization such as registering menu items.
6. **Running**: Your handlers are called as hooks fire and menu items are chosen.
7. **Disable**: The JS stops, hook handlers, menu items, and public APIs are unregistered, and any Native process is shut down.
8. **Uninstall**: In addition to the above, the metadata the extension saved (`app.metadata`), its settings, any `type: "secret"` settings (the values in the OS keystore), the files in its [cache folder](/en/develop/data-storage#cache-dir), and its unpacked files are deleted. Values in `app.storage` and the Native `dataDir` are kept.

::: warning Repeated errors disable an extension
If hook handlers throw uncaught exceptions three times within 30 seconds (or a Native process crashes three times), the extension is disabled automatically and a notice appears in the notification center. Handle errors inside your handlers with `try` / `catch`.
:::

## The sandbox

JS extensions run in QuickJS, a lightweight JavaScript engine that is completely separate from the app's UI. All you get is the language itself (roughly ES2020), plus the `app` object and `console` injected by the core.

| Not available | Use instead |
|---------------|-------------|
| `fetch` / `XMLHttpRequest` | `app.net.fetch` / `app.net.stream` (permission `net:fetch`), or `app.http.get` for simple GETs (permission `http:get`) |
| `setTimeout` / `setInterval` | Not available. Structure your work around hooks. To look again a little later, use `app.timer.after(ms)` (the `timer` hook arrives when the time comes). Run long ffmpeg work in the background with `app.ffmpeg.start` and receive its end through a hook |
| `localStorage` | `app.storage`, `app.metadata`, `app.settings` |
| `document` / `window` / DOM access | `app.ui.*` (hand HTML to the core to display) |
| Direct file access | Purpose-specific APIs (the [cache folder](/en/develop/data-storage#cache-dir), `app.media.readBytes`, and so on; see [Processing Video and Images](/en/develop/media-processing)) or the [Native Runtime](/en/develop/runtimes) |
| `import` / `require` | Not available. Keep your code in one file |

HTML / SVG you hand over through `app.ui.*`, `isHtml: true`, or the `metadata-panel` hook is sanitized before it enters the app's page. Elements such as `<script>` / `<iframe>` / `<form>`, event attributes like `onclick`, and `javascript:` URLs are dropped; presentational elements, form controls, `class` / `style` / `data-*`, `<style>`, and SVG shapes stay. Anything dropped is reported in the app's DevTools console as `[sanitizeExtHtml]`. Interaction is always delivered through hooks (`panel-action` / `modal-action` / `preview-action`), so there is never a reason to put scripts in your HTML.

An extension's JS runs on one thread, and handlers run one at a time in order. To run only heavy hooks on a separate thread, use the manifest's `workerHooks` ([Worker thread](/en/develop/runtimes#worker-hooks)).

Every `app.*` call is **synchronous**. It returns the value directly rather than a Promise, so there is no need for `await`. On failure it throws an `Error`. There is no error-code property; check `e.message` if you need to tell errors apart.

```js
try {
  app.metadata.set(mediaId, 'checked', '1');
} catch (e) {
  // Throws if, for example, the required permission isn't declared
  console.error('[my-extension] ' + e.message);
}
```

Output from `console.log` and friends shows up in DevTools' [Output](/en/develop/dev-extensions#output-log) tab (DevTools is one of the [extensions for development](/en/develop/dev-extensions#devtools)).

APIs that need a permission can only be called if that permission is declared in the manifest's `permissions`. See [Permissions](/en/reference/permissions) for which API needs which permission.

## Reading the source {#reading-sources}

You can read the source of working extensions here.

| What | Where |
|------|-------|
| Official extensions and skins | Each one is published in its own GitHub repository. See [WhiteCanvas-extensions](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions#readme) for the list (core extensions' source lives there too) |
| Installed extensions and skins | Once installed, they are unpacked into `<profile>/ext-cache/<ID>/`. A `.wce` is a ZIP archive, so you can also just unzip it |
| Samples (`hello-ext`, `hello-native`, `skin-hello`) | [WhiteCanvas-samples](https://github.com/WhiteCanvas-dev/WhiteCanvas-samples#readme): minimal examples of a JS extension, a hybrid (JS + Native) extension, and a skin. The README explains how to build the `.wce` |

## Where to go next

| Page | What it covers |
|------|----------------|
| [Getting Set Up](/en/develop/setup) | What WhiteCanvas uses, and what to have on your machine |
| [Extensions for Development](/en/develop/dev-extensions) | Using DevTools and the Dev Installer |
| [Building with AI](/en/develop/ai) | Having an AI coding agent build an extension and test it in the running app (the developer MCP, `AGENTS.md`) |
| [Runtimes (JS / Native / Hybrid)](/en/develop/runtimes) | The three ways to run code and how to choose |
| [Quick Start](/en/develop/quickstart) | Build and run a minimal extension |
| [How Hooks Work](/en/develop/hooks) | Receiving events and intercepting them with return values |
| [Calling Other Extensions](/en/develop/extension-calls) | Exposing functionality to other extensions and calling theirs |
| [Building Providers](/en/develop/providers) | The contracts for adding AI backends, taggers, video players, archive formats, and more |
| [Storing Data](/en/develop/data-storage) | Choosing between metadata, storage, and settings |
| [Processing Video and Images](/en/develop/media-processing) | APIs for ffmpeg, reading images, replacing files, and other media processing |
| [Adding to the UI](/en/develop/ui) | Nav items, page tabs, and notifications |
| [Supporting a Website](/en/develop/web-sites) | Site adapters that add a badge, `site:`, and extra information |
| [Localization](/en/develop/i18n) | Translation files and `app.i18n` |
| [Building Skins](/en/develop/skins) | Skins that change the look |
| [Skin API and CSS](/en/develop/skin-api) | The `api` available to skins, and changing colors and core components with CSS |
| [Why Skins Are Built This Way](/en/develop/skin-design) | Why skins run in an iframe and reach the core only through `api` |
| [Running Locally](/en/develop/local) | Installing, reinstalling, and building `.wce` files |
| [Distributing](/en/develop/distribute) | Listing in the index so your extension appears in the app's Browse (recommended), and sharing by hand |

## Reading with AI {#for-ai}

To ask an AI (ChatGPT, Claude and so on) about building extensions and skins, give it these files instead of the pages. They leave out menus and other clutter. **They are generated from the Japanese pages** (the AI can answer in English).

- <a href="/WhiteCanvas-site/llms-develop.txt">llms-develop.txt</a>: development and the reference (building extensions and skins, about 300K characters)
- <a href="/WhiteCanvas-site/llms-guide.txt">llms-guide.txt</a>: the guide only (how to use the app, about 80K characters). Enough if you just use it
- <a href="/WhiteCanvas-site/llms-full.txt">llms-full.txt</a>: every page (about 390K characters)
- <a href="/WhiteCanvas-site/llms.txt">llms.txt</a>: the files above and the list of pages, for letting the AI pick only the pages it needs
- Change `.html` to `.md` in a page's URL to read just that page as Markdown (for example <a href="/WhiteCanvas-site/develop/hooks.md">develop/hooks.md</a>)
