# What is WhiteCanvas?

WhiteCanvas is a desktop app for organizing, searching and viewing the images, videos and archives on your PC or NAS — without moving them anywhere. It comes with tagging, ratings, full-text search and a built-in viewer, and anything it doesn't do out of the box can be added with extensions.

## What it's for

Photos and illustrations, videos, comic archives: there are excellent apps for managing each kind of thing you collect, but you end up juggling separate apps, and we couldn't find one that handles them all together. WhiteCanvas brings the images, videos and archives you have into a single library, so you can find, organize and open them all the same way.

- **Images, videos and archives in one place**: Images, videos, archives (ZIP, RAR, 7Z) and web bookmarks (YouTube and others) all live in the same grid.
- **Video features too**: Contact sheets and seek-bar previews help you take in a video collection at a glance.
- **Built for AI-generated images**: WhiteCanvas reads the prompts, models and generation parameters that Stable Diffusion WebUI (A1111) and ComfyUI embed in PNG files, so you can search with `prompt:` or `model:`. It can also suggest Danbooru-style tags using AI.
- **Hundreds of thousands of files, NAS included**: SQLite indexes, full-text search, virtual scrolling and background thumbnail generation keep large libraries responsive. Folders on a NAS can be registered as sources just like local ones.
- **Add the features you want with extensions**: The app itself stays small, and anything it lacks is added with extensions. You can install them from the [official index](/en/official-extensions) or [build your own](/en/develop/). For example:
  - [Remote Viewer](/en/guide/remote-viewer): browse your library from a browser on a phone, tablet or another PC on the same network
  - [Video Converter](/en/official-extensions#video-convert): convert videos the app can't play into a format it can
  - [Duplicate Finder](/en/official-extensions#dup-finder): find files with identical contents and clean them up

::: info Supported platforms
Releases currently target Windows (x64).
:::

## Design principles

Every feature in WhiteCanvas follows these principles.

| Principle | What it means |
|------|------|
| **Never touch your files on its own** | Importing only records file paths; nothing is copied or rewritten. Files are deleted, moved or renamed only when you ask, and deletions go to the in-app trash first. |
| **Small core, features as extensions** | The app itself (the core) provides the foundation — importing, search, tags, the grid — plus the APIs extensions build on. Metadata readers, archive handling, web bookmarks and AI integrations are all extensions. |
| **Scales to hundreds of thousands of items** | The target is to stay comfortable at around 300,000 items: a full-text index for search, virtual scrolling for the grid, asynchronous thumbnail generation. Even when you select and act on well over a hundred thousand items at once, progress is shown and you can stop partway. |
| **Portable** | If there is a `profiles` folder next to `white-canvas.exe`, all data is stored inside it (portable mode). You can carry the whole folder to a USB drive or another PC. It keeps working even if the folder's location or the drive letter changes. |
| **Local-first** | Your library data — database, thumbnails, settings — stays on your machine, and no cloud account is required. The network is used only by features you choose to use, such as checking for a new version of the app (once a day; can be turned off in the settings), fetching the extension index and checking for and downloading extension updates, fetching web bookmark details, AI chat providers, or downloading the AI tagging model. Connections from other devices are accepted only when you have installed Remote Viewer and opened it up. |

## How it fits together

WhiteCanvas consists of the **core** application plus the **extensions** and **skins** that run on top of it.

```text
Skin (look and feel)
  Replaces layout and colors, per tab
  e.g. Cinema / Archive Shelf / CoverFlow
        │
Extensions (features)
  ├─ Core extensions … always installed foundation
  │    thumbnails, image/video metadata, ZIP expansion,
  │    folder tree, web bookmarks, contact sheets, ...
  └─ Regular extensions … add or remove as needed
       AI metadata, AI chat, AI tagging, RAR / 7Z archives,
       Remote Viewer, video conversion, duplicate detection, ...
        │  APIs / Hooks
Core (the app itself)
  import, file watching, database and full-text search, tags, viewer,
  trash, backup, MCP server, APIs and hooks for extensions
        │  references paths only (files stay where they are)
Local folders / external drives / NAS
```

- The **core** handles importing and watching files, the database and search, tags, the viewer and everything else the rest depends on. Extensions use it through APIs and hooks (events).
- **Core extensions** ship with the app and cannot be uninstalled. They do the groundwork other features rely on, such as generating thumbnails and reading metadata.
- **Regular extensions** can be installed, disabled and uninstalled freely. Some of them are installed automatically on first launch.
- **Skins** are extensions that change the look, and can be switched per tab.

See [Bundled Extensions](/en/bundled-extensions) and [Official Extensions](/en/official-extensions) for what each extension does, and the [Glossary](/en/guide/glossary) for terminology.

::: warning Before you install an extension
Extensions run in three different ways, and they are protected differently.

| Kind | Protection |
|------|------|
| Skin | Runs in an isolated environment and can do nothing but change the look. Safe to install from anyone |
| JS extension | Runs in the app's sandbox and can only use the permissions declared in its manifest |
| **Extension with Native code** | **Runs an executable on your PC with your privileges.** The app cannot restrict it. Treat it like installing any other program: only use the bundled extensions or ones from a source you trust |

You can tell whether an extension includes Native code from the [Bundled Extensions](/en/bundled-extensions) list or from the publisher's description (the manifest's `nativeEntry`).
:::

## Where to go next

- [Library and sources](/en/guide/library) — the first page of "Using WhiteCanvas"
- [Glossary](/en/guide/glossary) — libraries, sources, extensions and more
- [Screen Guide](/en/guide/screens) — what is where on each screen
- [Bundled Extensions](/en/bundled-extensions) — the extensions that come with the app
- [Official Extensions](/en/official-extensions) — extensions you can install from the index
- [Extension development](/en/develop/) — build your own extension
- [Download](/en/download)

## Reading with AI {#for-ai}

To ask an AI (ChatGPT, Claude and so on) about WhiteCanvas, give it these files instead of the pages. They leave out menus and other clutter. **They are generated from the Japanese pages** (the AI can answer in English).

- <a href="/WhiteCanvas-site/llms-guide.txt">llms-guide.txt</a>: the guide only (how to use the app, about 80K characters). Enough if you just use it
- <a href="/WhiteCanvas-site/llms-develop.txt">llms-develop.txt</a>: development and the reference (building extensions and skins, about 300K characters)
- <a href="/WhiteCanvas-site/llms-full.txt">llms-full.txt</a>: every page (about 390K characters)
- <a href="/WhiteCanvas-site/llms.txt">llms.txt</a>: the files above and the list of pages, for letting the AI pick only the pages it needs
- Change `.html` to `.md` in a page's URL to read just that page as Markdown (for example <a href="/WhiteCanvas-site/guide/thumbnails.md">guide/thumbnails.md</a>)
