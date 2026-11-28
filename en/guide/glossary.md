# Glossary

Terms used in WhiteCanvas and its documentation. The first half is for everyday use; the second half covers extensions.

## Library and files

### Library (`.wclibrary`)

The database that records your imported media, tags, ratings and so on. Each profile has one, stored as an SQLite file named `db.wclibrary`. It does not contain the files themselves — only their paths and the information attached to them. → [Features](/en/guide/features#library-and-sources)

### Profile

A folder that bundles a library, settings, installed extensions and the thumbnail cache. You can create one per purpose, and each runs independently. If there is a `profiles` folder next to `white-canvas.exe`, profiles are created inside it (portable mode). Switch between profiles with the person icon in the icon bar (the **profile button**). → [What is WhiteCanvas?](/en/guide/what-is-whitecanvas#design-principles)

### Source

A folder registered for import (a watched folder). Files inside a source are registered and kept up to date through scanning and file watching. Exclude patterns and automatic archive expansion are configured per source. If the drive letter changes, the source is re-linked automatically as long as it is the same drive. → [Library and sources](/en/guide/features#library-and-sources)

### Media

A single item in the library. Besides images, videos and archives, files inside archives (virtual children) and web bookmarks are media too.

### Virtual expansion / virtual child

**Virtual expansion** registers the images and videos inside an archive (ZIP / CBZ / RAR / CBR / 7Z / CB7) as individual media without extracting anything to disk. Items registered this way are **virtual children**, and `type:virtual` filters for them. The archive itself remains as their parent. → [Virtual expansion of archives](/en/guide/features#virtual-expansion-of-archives)

### Absent

A library item whose file can't be found — typically because it was deleted or moved outside your sources. It returns to normal automatically if the file comes back. Related states are **root missing** (unmounted), where the whole drive is unavailable, and **no source** (source_removed), where a source was removed but its media records were kept.

### Trash

WhiteCanvas's own trash. Deleted files are moved here first and stay until you restore them or they expire (30 days by default), at which point they are permanently deleted. The OS recycle bin is not used. Files are moved to the `.wc_trash` folder at the root of the drive they are on. → [Trash](/en/guide/features#trash)

### Cache (`media-cache`)

Where things that can be recreated from the original files — thumbnails, sprites, contact sheets and so on — are kept. By default it is the `media-cache` folder inside the profile, and it can be placed on another drive. Under **Cache breakdown** in Settings → Thumbnails & previews you can check the size of each kind and delete it. → [Thumbnail cache](/en/guide/features#thumbnail-cache)

### Web bookmark

A URL — from YouTube and the like — registered in the library just like a local file. Its title and thumbnail are fetched on registration, and site-specific adapter extensions add further details.

## Organizing and searching

### Tag / parent tag

A **tag** is a label attached to media, and tags can be nested like folders (written as `parent/child`). A tag higher up the tree is a **parent tag**; adding a child tag adds its parents automatically. → [Tags](/en/guide/features#tags)

### Rating

A 1–5 star score on a media item, searchable with `rating:`.

### Bulk operations

Selecting many files and tagging, rating or moving them to the trash in one go. When it takes a while, progress is shown and you can stop partway with **Stop**. → [Multiple selection and bulk operations](/en/guide/features#bulk-operations)

### Search syntax

Field filters you can type in the search bar, such as `tag:`, `type:`, `filename:` and `prompt:`. Extensions can add their own keys (for example `airating:`). → [Search syntax](/en/guide/features#search-syntax)

### Metadata

Information attached to a file: image resolution and EXIF, video codec and duration, prompts of AI-generated images, web bookmark titles and so on. Most of it is imported by extensions.

### Tab / URL tab

A **tab** is a view you open per search, and each tab can use its own skin. A **URL tab** shows a web tool running on your machine inside a tab.

### Default view

How tabs without a skin are displayed. You can choose its color theme (dark, light or custom), and the tab bar, the viewer and so on use the same colors. → [Color themes](/en/guide/features#color-themes)

### Icon bar

The column of icon buttons on the left edge of the window (folders, tags, web bookmark registration, trash and so on). Items can be reordered, hidden or moved next to the search bar. → [Icon bar](/en/guide/features#icon-panel)

### Queue monitor

A window that shows the progress of thumbnail, sprite and contact-sheet generation (Progress) and lists the files that failed (Errors). Failed items are retried from here, or removed from the list with **Ignore**. → [Queue monitor](/en/guide/features#queue-monitor)

### Sprite / contact sheet

Both are preview images made from a video. A **contact sheet** is a set of frames taken from the video, shown in the right panel. A **sprite** is a bundle of small frames used for the preview when you hover over the seek bar in the viewer. By default neither is generated automatically; you create them from the context menu. → [Video previews](/en/guide/features#video-previews)

### Pick mode

A viewer screen where, while playing a video, you choose the position to use as its thumbnail and the positions of its contact-sheet frames. → [Pick mode](/en/guide/features#frame-picker)

### Generation load

The setting for how much of your PC is used when creating thumbnails and the like (Low / Balanced / High / Custom). → [Generation load](/en/guide/features#generation-load)

## Extensions

### Extension

A package that adds features to WhiteCanvas. Much of the app — metadata readers, archive handling, web bookmarks, AI integrations — is built as extensions. → [Bundled Extensions](/en/bundled-extensions) / [Extension development](/en/develop/)

### `.wce`

The file format extensions are distributed in (WhiteCanvas Extension): a ZIP archive containing `manifest.json` and the extension's code. Install one with "Add from file" in the Extensions list (or, from a GitHub repository, "Add from GitHub"). → [Running Locally](/en/develop/local), [Distributing](/en/develop/distribute)

### Official index / "Browse"

The list of extensions and skins published by WhiteCanvas. It appears under **Browse** in the Extensions list, where you can install and update them. You can also add lists published by other authors. → [Install from the index](/en/guide/extensions#browse)

### Pack

A way to install several extensions together. A pack does nothing by itself; installing it installs the extensions inside. The Archive Pack, which reads RAR and 7Z archives, is bundled. → [Packs](/en/guide/extensions#packs)

### Core extension

An extension that ships with the app and cannot be uninstalled. Core extensions handle work other features depend on, such as generating thumbnails and reading metadata. They can be disabled, but you'll get a warning because the related features stop working. → [Bundled Extensions](/en/bundled-extensions)

### Skin

An extension (`type: "skin"`) that replaces the look and layout. Skins are applied per tab and can have settings such as color themes. → [Skins](/en/develop/skins)

### Manifest

The `manifest.json` file describing an extension: its ID, name, version, runtime, permissions, settings, supported file extensions and more. → [Manifest reference](/en/reference/manifest)

### Hook

An event the core fires at specific moments — when a file is imported, when media is selected, when the app starts, and so on. Extensions work by registering handlers for hooks. Besides hooks that simply notify, some let a handler stop the action by returning `false` (interceptors) and some let it transform and return a value (pipelines). → [Using hooks](/en/develop/hooks) / [Hook list](/en/reference/hooks)

### Runtime (JS / Native / Hybrid)

The environment an extension's code runs in.

| Runtime | Description |
|------|------|
| **JS** | Runs on the built-in JavaScript engine (QuickJS), in a sandbox separate from the UI, with access to the `app.*` APIs only. Good for adding UI and light processing. |
| **Native** | An executable written in Rust or another language, launched as a separate process and talking JSON-RPC over standard input/output. Good for heavy work such as reading archives or running inference. |
| **Hybrid** | Has both: JS handles UI and settings, Native handles the heavy lifting. |

→ [Choosing a runtime](/en/develop/runtimes) / [Native protocol](/en/reference/native-protocol)

### provides

The mechanism for an extension to publish APIs that other extensions can call. The API names are declared in the manifest's `provides`, and callers use `app.ext.call()`. AI Chat and its providers, and AI Tagger and its taggers, are connected this way. → [Calling other extensions](/en/develop/extension-calls)

### dependsOn

A manifest field declaring other extensions this one builds on. In the Extensions list, such an extension is shown nested under the one it depends on. → [Parents and children (`dependsOn`)](/en/develop/extension-calls#depends-on)

### Permissions

The kinds of APIs an extension uses, declared in the manifest's `permissions` (e.g. `media:read`, `tags:write`, `net:fetch`). Calling an API that requires a permission without declaring it results in an error. When installing from anywhere other than the official index, the user sees the permissions first ([the confirmation before installing](/en/guide/extensions#confirm)); once installed, the declared permissions are granted as-is. → [Permission list](/en/reference/permissions)

### MCP server

A server built into WhiteCanvas that lets AI clients search and work with your library (Model Context Protocol). → [MCP server](/en/guide/features#mcp-server)

### Remote Viewer

An official extension (not bundled) that lets you view your library from a browser on the same PC, or on a phone, tablet or another PC on your LAN. → [Remote Viewer](/en/guide/remote-viewer)

### Provider extension

An extension that connects AI Chat to an AI service: Claude Provider and OpenAI Compatible Provider. In the same way, an extension that performs inference for AI Tagger (WD Tagger v3) is called a "tagger".
