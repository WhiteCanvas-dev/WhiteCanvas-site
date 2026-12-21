# Other features

Web bookmarks, skins, the MCP server, notifications, keyboard shortcuts, language, and the features of the bundled extensions. The features under "[Bundled extension features](#bundled-extension-features)" come from extensions that ship with the app.

[[toc]]

## MCP server {#mcp-server}

WhiteCanvas can expose your library as an MCP (Model Context Protocol) server for AI clients such as Claude Code, Claude Desktop, Cursor and VS Code.

- Clients can search, get media details and thumbnails, list tags and read statistics, as well as add / remove tags, set ratings and write memos.
- Open what the AI found in the list with "Open this query in a new tab". The current tab stays as it is, so you can try a few queries and compare them.
- Connections are limited to this PC (`127.0.0.1`) and protected by an access token. The server is off by default.
- You can restrict which sources are exposed, hide media with certain tags, and turn writes off.
- Settings show ready-to-copy connection snippets for each client.
- For extension developers there is a separate endpoint, the developer MCP (`/mcp/dev`), on the Build extensions (developers) tab of Settings → MCP Server. It lets AI reinstall extensions, send hooks, and read the logs and the database. It works only on development profiles (see [Building with AI](/en/develop/ai)).

<Shots dir="/screenshots/features/" :items="[{ src: '/screenshots/home/mcp.webp', label: 'MCP server settings', mark: [14.5, 6.5, 38.5, 43.5] }]" />

## Web bookmarks

Register URLs of videos and web pages, from YouTube and other sites, in your library alongside local files. Enter the URL from the button on the icon bar. A URL without `https://` (`youtube.com/watch?v=…`) works too.

- **You can add any page.** How much information you get depends on whether an adapter extension for that site is installed.

  | | What gets saved |
  |---|---|
  | Sites with an adapter | The title and thumbnail, plus a site badge and detailed information (for YouTube: the uploader, view count, description, and so on) |
  | Sites without an adapter | Only the title and thumbnail the page publishes (no detailed information) |
  | Pages that publish no title | Just the URL |

  The YouTube adapter is bundled; adapters for other sites are [installed from the index](/en/official-extensions). The [Web Bookmark Pack](/en/official-extensions#web-bookmark-pack) installs the YouTube, Niconico, N Anime, Vimeo, Netflix and Prime Video adapters at once. If you install an adapter later, use "Refresh Metadata" to fetch the detailed information.
- To fetch the information again, use "Refresh Metadata" in the context menu, or the button in that extension's section of the right panel (the view count, title and thumbnail are updated).
- View counts can be shown in short form (450M views) or with every digit, set in each adapter's settings.
- Thumbnails use the same size as files: "Normal thumbnail size" in Settings → Thumbnails & previews.
- Bookmarks can be tagged, rated and searched, and double-clicking one opens it in your browser.
- There is also an adapter for direct image links, which opens the image in the viewer.

## Skins {#skins}

Apply a skin to change the look and layout of a tab. Skins aren't bundled with the app, so install the ones you want first. For how to install and apply them, see [Installing Extensions](./extensions#skins).

## Notifications

Results of imports, scans, errors and so on are collected in the notification center.

- New notifications also pop up at the bottom right of the window. When several arrive at once, up to four are stacked.
- When the same notification arrives several times in a row, it is shown as one with a count such as "×3". Count notifications — thumbnails created, scans finished and the like — add up the counts that arrive in a row into one notification.
- Some notifications have a button — for example, when thumbnail generation fails, the button opens the "Errors" tab of the queue monitor.
- If the scan at launch finds no changes, no "Scan complete" notification is shown.
- You are also notified when a drive's location is changed, when a rename finishes, when a bulk operation is stopped partway, when the database's unused space has grown large, and when a new version of the app or an extension is available.

<Shots dir="/screenshots/features/" :items="[{ src: 'notifications.webp', label: 'Notification center', mark: [77.5, 3.4, 22, 22.5] }]" />

## Keyboard shortcuts {#keyboard-shortcuts}

In the grid (on tabs without a skin), the following keys are available. They act on the checked items, or on the selected item if nothing is checked.

| Key | Action |
|------|------|
| `1`–`5` | Set rating |
| `0` | Clear rating |
| `Delete` | Move to trash (asks first, depending on settings) |
| `Shift` + `Delete` | Delete permanently (always asks first) |
| `Ctrl` + `A` | Check every item in the current results |
| `Ctrl` + `,` | Open Settings |

You can also move around the grid with the keyboard (not while typing in a text field).

| Key | Action |
|------|------|
| `←` `→` `↑` `↓` | Move the selection (selects the first item if nothing is selected; the selected item shows in the right panel) |
| `Shift` + arrow | Check everything from the starting point to where you move |
| `Space` | Check or uncheck the selected item |
| `Enter` | Open |
| `Home` / `End` | Go to the first / last item |
| `PageUp` / `PageDown` | Move up / down by one screen |

For selecting in the list (`Ctrl` + click, `Shift` + click), see [Selecting many items and bulk operations](./browsing#bulk-operations).

In skins that support it (Cinema, Archive Shelf), you can go back and forward between the screens you moved through inside the skin, as in a browser ([Using skins](./extensions#skins)).

| Key | Action |
|------|------|
| `Alt` + `←` / mouse back button | Go back to the previous screen in the skin |
| `Alt` + `→` / mouse forward button | Go forward to the next screen in the skin |

In the viewer:

| Key | Images / archives | Videos |
|------|------|------|
| `←` / `→` | Previous / next item (by spread in spread view) | Seek backward / forward |
| `Space` | — | Play / pause |
| `Esc` | Close the viewer | Close the viewer |

In the viewer's [pick mode](./viewer#frame-picker), these keys also work:

| Key | Action |
|------|------|
| `,` / `.` | Back one frame / forward one frame |
| `Ctrl` + `Z` | Undo |
| `Ctrl` + `Y` (`Ctrl` + `Shift` + `Z`) | Redo |

In Settings → Tags, select several tags with `Ctrl` + click or `Shift` + click, and all of them with `Ctrl` + `A`.

## Language

The interface is available in Japanese and English. On first launch it follows your OS language, and you can switch at any time in Settings.

## Logs {#logs}

WhiteCanvas keeps a record of what it does (a log) in `logs/whitecanvas.log` in the profile folder. Normally only warnings and errors are kept; turn on "Detailed logging" in Settings → Logs to keep information lines too. The log is split every 5 MB, and up to 5 files are kept. The log file is always written in English, whatever the display language (so that whoever receives a report can read it).

When you report a problem, use "Review what will be exported" in Settings → Logs to create a file (zip) to attach. You can check the files and their contents before saving.

- It contains: the logs (all of them), the WhiteCanvas version, the OS, the profile name, the installed extensions and their versions, and the record of failures in making thumbnails and other files
- **Your library database and thumbnails are not included**
- **Nothing is sent anywhere automatically**. You decide whether to share the zip
- **The logs contain file names and folder paths**. Check the contents before you share it

For display problems with a particular item, such as a cropped thumbnail or black bars, attaching [debug info](#debug-info) as well helps narrow down the cause quickly (it does not include file names or paths).

## Bundled extension features {#bundled-extension-features}

The features below come from extensions bundled with the app. They're installed automatically on first launch, and you can disable or remove them if you don't use them. For the full list, see [Bundled Extensions](/en/bundled-extensions).

### AI metadata {#ai-metadata}

The AI Meta extensions (one for A1111, one for ComfyUI) import the prompt, negative prompt, model and generation parameters embedded in PNG files.

- The right panel and the viewer show the prompt either as a structured view (Structured Data) or as the raw text (Source Text). LoRAs and weight syntax are highlighted.
- Search them with `prompt:`, `negative:` and `model:`; they are also part of the regular full-text search.

<Shots dir="/screenshots/features/" :items="[{ src: '/screenshots/home/ai-images.webp', label: 'Prompt display', mark: [67.5, 52, 32, 39.5] }]" />

### AI tagging

With the AI Tagger and WD Tagger v3 extensions, WhiteCanvas can suggest and apply Danbooru-style tags for your images. Inference runs locally on your CPU, and images are never sent anywhere.

- "Suggest tags with AI..." in the context menu opens a dialog of suggestions grouped by category; check the ones you want and apply them. Thresholds can be adjusted on the spot.
- Fine-tune how tags are applied with an exclude list, a replacement table, underscore-to-space conversion, and a parent tag per category (for example, character tags under `characters/`).
- Multiple images can be processed in one go.
- The rating predicted by the AI is shown in the right panel under a display name (NSFW / SFW by default; configurable) and can be searched with `airating:`. It can also be added as a tag if you turn that on in the settings (off by default).

<Shots dir="/screenshots/features/" :items="[{ src: 'ai-tagger.webp', label: 'Suggestions dialog', mark: [30.3, 30.2, 39.5, 39.4] }]" />

::: info First-time download
WD Tagger v3 downloads a model (about 380 MB to 1.3 GB) and ONNX Runtime (about 80 MB) the first time it is used.
:::

### AI chat {#ai-chat}

The AI Chat extension adds a chat to the left panel where you can work with your library in plain language (e.g. "Find the sunset photos I imported last month and tag them `landscape`").

- It can search, add tags, set ratings and write memos. By default it asks for confirmation before making changes.
- Connections to AI services are handled by provider extensions: one for Claude (Anthropic), and one for OpenAI-compatible APIs (OpenAI itself, services with compatible endpoints, and local runtimes such as LM Studio or ollama).
- You need an API key for the service you use (or the URL of your local runtime). API keys are stored in the operating system's credential store.

<Shots dir="/screenshots/features/" :items="[{ src: '/screenshots/home/ai-chat.webp', label: 'AI chat', mark: [3.5, 12.5, 21.5, 85], focus: [0, 6, 48, 80] }]" />

### Saved Views {#saved-views}

The Saved Views extension saves the current tab's state under a name so you can reopen it in a new tab later. Set up the filter combinations you keep coming back to once, save them, and bring them back right away.

- **Saving**: set up a tab the way you want it, click the bookmark icon in the icon panel to open the Saved Views panel, and press "Save". A new item appears with the tab's name; type a name and press Enter.
- **Opening**: click an item. It always opens in a new tab.
- **Organizing**: you can create folders (up to 5 levels). Drag items to reorder them, or drop one on the middle of a folder to put it inside. The right-click menu offers Open in new tab, Overwrite with the current tab, Rename and Delete.
- **Overwrite and Delete happen right away**, without a confirmation dialog; an "Undo" button appears for a few seconds afterwards. Deleting a folder keeps its contents, which move up one level.
- **What is saved**: the search text, filter pills, sort order, view (grid / justified / masonry and its sizes) and skin. If the skin supports it, the skin's own screen is saved too (for Cinema: which row "View all" is showing, its sort order and filter text, and the sort order of search results).
- **What is not saved**: the scroll position and the selection. Tabs that are not a library list (Settings, URL tabs, extension pages) cannot be saved.
- If the saved skin is not available (uninstalled or disabled), the view opens in the default layout and a notification tells you. The saved view itself is not changed, so it opens with the skin again once the skin is back.

<Shots dir="/screenshots/features/" :items="[{ src: 'saved-views.webp', label: 'Saved Views', mark: [3.5, 12.8, 21.6, 33] }]" />

### Debug info {#debug-info}

The Debug Info extension copies a summary of a media item to paste into a bug report, so you do not have to look up and write down the version, resolution and view one by one.

- **Opening**: right-click an item in the list and choose "Copy debug info…".
- **Attaching the text**: check the text that appears, press "Copy text", and paste it into your report. The text is always in a fixed English format, whatever the display language (so that whoever receives the report can read it).
- **Attaching the picture**: for display problems (cropping, black bars, and so on), also attach the "How it looks in the list" picture on the right. "Save image…" writes a file; "Copy image" puts it on the clipboard.
- **Reading the picture**: it is the thumbnail drawn in the shape of the cell you right-clicked, with the same fit. The blue frame is the cell; the dark area outside it is cropped in the list. Hatching is empty margin.
- **Mosaic**: a coarse mosaic covers the whole picture, so what it shows cannot be made out; only the cropping and any black bars remain. Choose Strong (default), Light or None. **None shows the thumbnail as it is**, so pick it only for pictures you are fine with sharing. It goes back to Strong each time you open the dialog.
- **What is included**: the WhiteCanvas version, OS, and installed extensions with their versions / the item's record (type, file extension, file size, resolution, duration) / for videos, what the file itself says (container, codec, stored size, pixel aspect ratio, rotation, frame rate) / for images, the format and size read from the file / the thumbnail's state, how it was made, and the size of the actual image / the current view (grid / justified / masonry, columns, skin) and related settings / a comparison of the aspect ratios of the record, the file and the thumbnail
- **What is not included**: file names, folder paths, source names, tags, notes, ratings, search terms, AI prompts, and metadata embedded in the file (title, location, and so on)
- **Nothing is sent anywhere**. The text or picture is only placed on the clipboard when you press "Copy text" or "Copy image", and a file is only written where you choose when you press "Save image…".

<Shots dir="/screenshots/features/" :items="[{ src: 'debug-info.webp', label: 'Debug info', mark: [21.3, 19, 57.5, 62] }]" />

## Adding features with extensions {#add-extensions}

You can add features by installing extensions and skins from the official index or from GitHub. For installing, updating and managing them, see [Installing Extensions](./extensions). The official index includes, for example, the following (described in [Official Extensions](/en/official-extensions)):

| Extension | What it does |
|------|------|
| [Remote Viewer](./remote-viewer) | View your library from a browser on a phone, tablet or another PC |
| [Video Converter](/en/official-extensions#video-convert) | Find videos that can't be played and convert them to MP4 |
| [Video Player Extension (mpv)](/en/official-extensions#player-mpv) | Play videos in formats the app can't play (wmv, flv, avi and so on) as they are, without converting, and sharpen them with the GPU while playing |
| [AI Video Enhance](/en/official-extensions#video-enhance) | Make a sharper copy of a video with AI upscaling, denoising and frame interpolation |
| [Duplicate Finder](/en/official-extensions#dup-finder) | Find files with the same contents or nearly the same names, and clean them up together |
| [Folder Tagger](/en/official-extensions#folder-tagger) | Pick folders and tag everything inside them at once. Folder names can become tags |
| [Quick Flag](/en/official-extensions#quick-flag) | Add a one-click flag, separate from star ratings |
| [Web Bookmark Pack](/en/official-extensions#web-bookmark-pack) | Install adapters that add the site name, view count and other details to YouTube, Niconico, N Anime, Vimeo, Netflix and Prime Video web bookmarks, all at once |
| Skins (CoverFlow / Cinema / Archive Shelf) | Change the look and layout ([Using skins](./extensions#skins)) |
