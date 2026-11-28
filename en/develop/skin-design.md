# Why Skins Are Built This Way

[Building Skins](/en/develop/skins) lists what a skin can and cannot do. This page is about **why**. Why does a skin run inside an iframe? Why can't it use `fetch`? Why can it only reach the app through `api`? If you are writing a skin and find yourself asking "why on earth can't I do this", read on.

::: tip In three lines
- A skin is a "looks only" layer. WhiteCanvas promises that installing a skin never touches your files or your system (the only library content it can change is ratings and adding or removing tags)
- To keep that promise **technically**, a skin's HTML / JS / CSS runs in an environment separate from the app (a sandbox iframe) and talks to the core only through a fixed `api`
- In return, anyone's skin can be shared and installed without review
:::

## Skins versus extensions

WhiteCanvas has two kinds of add-ons.

| | Skin | Extension (plugin) |
|--|------|------|
| Role | Replaces the look and layout of a tab | Adds behavior: menus, panels, metadata, tags, integrations |
| Runs in | A sandbox iframe (an isolated document inside the app's window) | The JS Runtime (QuickJS) or the Native Runtime (a separate process) |
| Permissions | A fixed `api` (read and display operations, plus ratings and adding or removing tags). Cannot be extended by declaration | Declared in the manifest's `permissions` and shown to the user |

The reason a skin is kept away from almost all writes is **distribution**. An extension declares its permissions, and the user sees them when installing it. A skin has no such step, and that is fine precisely because it is known to "only change the look".

What a skin can change is **ratings and adding or removing tags, nothing else** (`api.media.setRating` / `api.tags.add` / `api.tags.remove`). The rule is "things the user can fix on the spot in the app and undo easily". There is no way to change memos, files (trash, delete, move, rename), metadata, or tags themselves (name, color, deletion). Leave file operations to the core's context menu with `api.ui.showContextMenu`. If you need any other write, build a separate extension, and from the skin tell it which media is selected with `api.hooks.notifyMediaFocused` (the official `quick-flag` is an example of an extension that receives this hook and shows a badge).

## Why skins run in an iframe

WhiteCanvas's window runs on Tauri, the desktop framework underneath the app, and Tauri injects an internal API, `window.__TAURI_INTERNALS__.invoke`, into the page. The app itself uses it to call commands on the Rust side.

If a skin's `layout.html` and `setup.js` were inserted straight into the app's page, the skin could reach that internal API too, and could then run **all 175 commands with the app's own authority**. For example:

- Install an extension from a URL (a Native Runtime extension is an arbitrary executable, so this means running anything)
- Send library data to an outside server through the thumbnail proxy
- Delete sources and files

That is the exact opposite of "only changes the look". Anyone can build and share a skin, so a malicious skin could be distributed and used to wreck someone's library, send their data elsewhere, or run other programs on their machine.

As long as the skin shares the app's JavaScript environment, this cannot be prevented: scanning for `__TAURI__` or `fetch` is defeated by assembling the string, and hiding `window` still leaves `globalThis`. **A boundary can only exist between separate environments.** That is why a skin runs in a sandbox iframe, a document separate from the app's own page.

## How the isolation works

```text
┌─ The app (core) ──────────────────────────────────────────────┐
│  Tab bar / icon bar / side panel / right panel / status bar    │
│                                                                │
│   ┌─ sandbox iframe (skin runtime) ──────────────────┐         │
│   │  layout.html + setup.js + styles = the skin's view │         │
│   │  <media-provider> <media-grid> <tool-bar> <search-bar>│       │
│   └────────────────────────────────────────────────┘         │
│        ▲ api.* (postMessage)        │ search state, settings,   │
│        │ fixed allowlist             ▼ events                    │
│   Bridge (the core's receiver) ──── Tauri IPC ──── Rust         │
└────────────────────────────────────────────────────────────────┘
```

A skin's files are loaded inside an iframe with `sandbox="allow-scripts"`. Because of the `sandbox` attribute, the iframe is treated as a **different origin (an opaque origin)** even though it is served from the same place as the app. That gives three walls:

| Wall | What happens |
|------|------|
| Tauri's internal API | `__TAURI_INTERNALS__` is still injected, but every call is **rejected** by Tauri because the Origin is `null`. The fallback path (postMessage) is not accepted from child frames either |
| Network | The iframe's own CSP (`connect-src 'none'`) **blocks** `fetch` / `XMLHttpRequest` / `WebSocket` / `EventSource`. Only thumbnail images (`http://thumb.localhost`) are allowed through |
| The app's page | Being a different origin, `window.parent.document` throws `SecurityError`. The core's DOM and stores are out of reach |

The iframe also carries the fullscreen permission (`allow="fullscreen"`), so a skin's own player can show a video or image fullscreen. Only elements inside the iframe can go fullscreen, and the three walls above (IPC, the parent DOM, and network access) are unchanged.

The only road from the skin to the core is the **`api.*` call** that the runtime inside the iframe sends via `postMessage`. The core's receiver (the bridge) checks that the sender is its own iframe, executes only methods on a fixed list (the allowlist), and validates argument types. Nothing a skin sends can widen the core's authority. In the other direction, the core pushes only the tab's search state, settings, CSS variables, and a handful of events (`library-changed`, thumbnail generation, rating and tag changes, and the rest of a fixed list) into the iframe.

This is not a paper design. We verified it: calling `__TAURI_INTERNALS__.invoke` from inside the sandbox iframe fails with `Origin header is not a valid URL`; breaking `fetch` to force Tauri's postMessage fallback still never reaches the core; the parent DOM throws `SecurityError`; thumbnails load. These checks run both by hand and in the app's regression suite, using a dedicated skin that actually tries each of them and records the result.

::: details Wouldn't something simpler do?
- **Detect and warn only**: as described above, it can be bypassed. It survives as a developer-facing warning about "patterns that won't work"
- **Serve skins from a dedicated Rust-side origin such as `skin://`**: Tauri treats registered custom protocols as "local", so IPC from there would run with the app's authority
- **Run skins in a separate window (a separate WebView)**: stronger isolation, but a skin could no longer be shown inside a tab. The iframe gives enough isolation
:::

## What this means for skin authors

**What you cannot do** is exactly what you were never supposed to do: IPC through `window.__TAURI__`, network access, and the app's DOM. `localStorage` is unavailable too (different origin); use `api.storage` for persistence.

**Core components can't be used inside a skin as they are.** The icon bar, left panel, right panel, and friends need the core's authority (IPC) to work, so they cannot live inside the iframe. Instead:

- The icon bar, left panel, and right panel are **drawn by the core outside the iframe**. Declare their initial visibility with `layout` in the manifest and switch them with `api.layout.set / toggle`. Choose what the right panel shows with `api.panel.setMedia`
- The context menu is drawn by the core outside the iframe too, when you call `api.ui.showContextMenu`
- `<media-provider>`, `<media-grid>`, `<tool-bar>`, `<search-bar>`, `<type-filter>`, `<sort-button>`, `<filter-panel>`, `<icon-rail-toggle>`, `<hover-preview>`, `<preview-clip>`, `<RatingStars>`, and `<TagBar>` are provided by the runtime inside the iframe, with the same look as the core. Since they live in the same iframe, your skin's CSS can restyle them
- The rating stars (`<RatingStars>`) and the tag bar (`<TagBar>`) have the same names and look as the core components, with their reads and writes moved onto `api`. **There is no special channel only the components can use.** They call the same public `api` a skin author can use (`api.media.setRating`, `api.tags.add`, ...)

**Clicks inside the skin count as "outside clicks" for the core.** That is what closes the side panel and the settings sub-panel. A click whose handler calls `api.layout.*` is not forwarded as an outside click, so a burger button is just `@click="toggleIconRail()"`: one click opens, one click closes. (The core's `<icon-rail-toggle>` component does exactly this, so you only need to place it.)

**Some things are fine.** `v-html` and `eval` / `new Function` stay inside the iframe, so they are allowed. CSS applies only inside your own iframe, so you simply write normal CSS without worrying about the rest of the app.

And what you gain is **freedom to distribute**. Because "a skin only changes the look" is technically guaranteed, you can share your skin with anyone, and anyone can install any skin without review.

## When you get stuck

- **A read or event subscription is missing** → the `api` can only grow through changes in the core. Ask for it, with what you need it for ([The `api` available to skins](/en/develop/skins#the-api-available-to-skins))
- **You need writes other than ratings and tags, or heavy work** → build a separate extension and notify it from the skin with `api.hooks.notifyMediaFocused`. Values the extension saved can be read with `api.media.getExtInfo` ([The `api` available to skins](/en/develop/skins#the-api-available-to-skins))
- **Something doesn't work** → check the install-time warning (detection of patterns that don't work) and [What skins cannot do](/en/develop/skins#what-skins-cannot-do)
