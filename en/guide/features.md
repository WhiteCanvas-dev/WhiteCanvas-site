# Features

This page walks through what WhiteCanvas can do. The features under "[Bundled extension features](#bundled-extension-features)" near the end come from extensions bundled with the app (installed automatically on first launch, and removable). To add more, see [Installing Extensions](./extensions). For where everything is on screen, see the [Screen Guide](./screens).

[[toc]]

## Library and sources

- **Register sources (watched folders)**: Add a folder of images or videos as a "source" and its files are imported into your library. Local drives, external drives and NAS shares all work. Files are never copied — WhiteCanvas only records their paths.
- **Per-source settings**: Each source has a display name, exclude patterns (one glob per line, e.g. `**/*.tmp`), automatic virtual expansion of archives, and a "NAS mtime trust mode" for NAS shares (the file list of a folder whose modification time hasn't changed is not read again. A folder's modification time only changes when files are added, deleted or renamed, so changes to a file's contents alone go unnoticed; in that case, rescan to check again).
- **Profiles**: Create multiple profiles, each with its own library, extensions, thumbnails and settings — for example, one for work and one for hobbies. Profiles can be open side by side in separate windows. From the person icon in the icon bar (the profile button), you can switch to another profile (the current window closes and the other profile opens), open one in a new window, or create a profile and switch to it. Deleting profiles and changing the default are done in Settings → Profile.
- **Merging sources**: When a folder you add contains an existing source (or sits inside one), you are asked which one to keep. If you adopt the new source, the tags, ratings, memos and viewing history of files from the old source carry over, because the same file records are attached to the new source. For example, if `D:\Photos\2024` is a source and you later add `D:\Photos`, your 2024 organization stays and only the range grows.
- **Reordering sources**: In Settings → Sources, drag the handle at the left end of a row to reorder sources. The sources in the folder tree follow the same order.
- **Work at startup**: When startup involves slow work, such as updating the database after an update, a small window shows what is being done, the progress and the elapsed time. The main window opens when it finishes.

<Shots dir="/screenshots/features/" :items="[{ src: '/screenshots/home/local.webp', label: 'Source settings', mark: [14, 10.5, 47, 40] }, { src: '/screenshots/home/files-stay.webp', label: 'Folder tree', mark: [3.7, 13.6, 19.1, 61.4], focus: [0, 4, 50, 80] }]" />

## Importing and file watching

- **Scanning**: Adding a source scans it and registers its files. You can rescan later from Settings or from the folder tree's context menu ("Rescan this source" / "Rescan this folder"). Choosing a folder checks only the files inside that folder again.
- **File watching**: While the app is running, files added, deleted, renamed or moved inside a source are picked up automatically. Changes made while the app was closed are picked up by the scan on the next launch.
- **Watcher errors**: If something goes wrong with file watching — for example, watching a folder could not be started — you are told in the notification center (once per launch for each kind of error). If a watched folder disappears and later comes back, it is watched again on the next rescan (including the scan at launch).
- **Follows moves and renames**: Moving or renaming a file within your sources keeps its tags and rating.
- **Absent files**: A file that can no longer be found is not deleted from the library; it is marked as "absent" and comes back automatically when it reappears. If a whole drive is disconnected, that source is marked "root missing" as a unit. The "absent" button in the status bar lists these items and lets you remove the records you no longer need from the database (the files themselves are never touched).

## Browsing and tabs

- **View modes**: Switch between grid, fit and mosaic (masonry) layouts. **Right-click** a view-mode button to open a menu for the number of columns (grid and mosaic), the row height (fit) and the spacing.
- **Type filter**: All / Image / Video / Archive / Virtual (archive contents) / Web Bookmark / Other.
- **Sorting**: Sort by import date, path, filename, modified date or file size, ascending or descending.
- **Built for large libraries**: Virtual scrolling and incremental loading keep scrolling smooth even with hundreds of thousands of items.
- **Tabs**: Open a tab per search and switch between them. Each tab can use a different skin.
- **URL tabs**: Right-click the "+" button in the tab bar and enter a URL to open a tool running on your machine (for example Stable Diffusion WebUI at `http://localhost:7860`) inside a tab.

<Shots dir="/screenshots/features/" :items="[{ src: 'view-grid.webp', label: 'Grid' }, { src: 'view-justified.webp', label: 'Fit' }, { src: 'view-masonry.webp', label: 'Masonry' }]" />

### Color themes {#color-themes}

Choose the colors of tabs without a skin (the default view). The tab bar, side panels, notifications and the viewer use these colors too. Tabs with a skin use that skin's own colors instead.

- **Dark**: Dark (default) / Graphite / Midnight
- **Light**: Paper / Snow / Mist
- **Custom**: Pick seven colors yourself — accent, three backgrounds, two text colors and border.

Choose a theme from "Default view" at the top of Settings → Skin, or from the swatches in the skin section of the left panel. Changes apply immediately without restarting and are saved per profile.

<Shots dir="/screenshots/features/" :items="[{ src: 'theme-dark.webp', label: 'Dark' }, { src: 'theme-graphite.webp', label: 'Graphite' }, { src: 'theme-midnight.webp', label: 'Midnight' }, { src: 'theme-paper.webp', label: 'Paper' }, { src: 'theme-snow.webp', label: 'Snow' }, { src: 'theme-mist.webp', label: 'Mist' }]" />

### Icon bar {#icon-panel}

The column of icon buttons on the left edge of the window (folders, tags, web bookmark registration, trash and so on). Drag the buttons to reorder them.

- **Settings and profiles**: The gear at the bottom opens the Settings tab. The person icon above it (the profile button) switches profiles ([Profiles](#library-and-sources)).
- **Items that don't fit**: Items that don't fit in the window's height are collected under "…" at the bottom. They come back when you make the window taller.
- **Hide**: Right-click an item and choose "Hide from the icon bar" to remove it from the bar. Hidden items can still be opened from "Hidden items" under "…", and "Show" puts them back where they were.
- **Move next to the search bar**: Items that do something right away when clicked (web bookmark registration, trash and so on) can be placed as buttons to the right of the search bar with "Move next to the search bar" in their context menu. Right-click the button and choose "Move back to the icon bar" to undo. Items that open a side panel (folders, tags and so on) can't be moved.

<Shots dir="/screenshots/features/" :items="[{ src: 'nav-overflow.webp', label: 'Items folded into …', mark: [3.5, 60, 17.5, 33], ratio: 5.61 }, { src: 'nav-contextmenu.webp', label: 'Context menu', mark: [1.8, 23.5, 16.8, 7.8] }, { src: 'nav-toolbar.webp', label: 'Moved next to the search bar', mark: [96.8, 3.2, 3, 4.2], focus: [58, 0, 42, 26] }]" />

## Thumbnails {#thumbnails}

- **Automatic generation**: Thumbnails for images, videos and archives are generated in parallel in the background. The number of workers and GPU decoding for video can be changed in Settings.
- **Waiting for a thumbnail**: Files that don't have a thumbnail yet show an icon for their type and their file name.
- **Archive covers**: An archive uses its first image as its cover.
- **Custom thumbnails**: Use "Set custom thumbnail" in the context menu — pick a scene or choose an image for videos, or pick a page for archives.
- **Contact sheets**: A grid of frames is generated for each video and shown in the right panel. You can start playback from a frame ([Video previews](#video-previews)).
- **Seek-bar previews**: Hovering over a video's seek bar shows the frame at that position (from a pre-generated sprite image). Sprites take a while to create, so by default they are not created automatically on import. Create them with "Regenerate Sprite" in the context menu, or turn on "Auto-generate sprites" under Settings → Performance. The frame density (Fine, Normal or Coarse) can be chosen in the Sprite Video settings; coarser is faster to create ([Video previews](#video-previews)).
- **Queue monitor**: See the progress and errors of thumbnail, sprite and contact-sheet generation, and pause or resume it. Open it with the list icon at the bottom right of the window (status bar); the icon shows a dot while work is in progress.
- **Failures and retrying**: Files that failed to generate are not retried automatically (they are regenerated only when the file changes or when you retry by hand). The "Errors" tab of the queue monitor shows why each one failed, and "Retry" on a row or "Retry all" generates them again. Retried items are processed first.

<Shots dir="/screenshots/features/" :items="[{ src: 'thumb-queue.webp', label: 'Queue monitor', mark: [21.9, 35.6, 56.1, 28.4] }]" />

### Video previews (contact sheets and sprites) {#video-previews}

Besides the thumbnail, two kinds of preview images can be created for a video. Neither changes the original video; both are stored as cache ([Thumbnail cache](#thumbnail-cache)).

| | Contact sheet | Sprite |
|------|------|------|
| What it is | Frames taken at even intervals across the video | A bundle of small frames taken at short intervals, for the seek bar |
| Where it appears | "Contact sheet" in the right panel (click a frame to play from there), and the detail view of the Cinema skin | The preview shown when you hover over the seek bar in the viewer |
| Default | Not created automatically | Not created automatically |
| Turning automatic creation on or off | "Auto-generate contact sheets" in Settings → Performance | "Auto-generate sprites" in Settings → Performance |
| Creating one for a single video | Right-click → Regenerate → "Regenerate Contact Sheet" | Right-click → Regenerate → "Regenerate Sprite" |

- **How they are created**: With automatic creation on, they keep being created in the background as videos are imported. This is heavy work using ffmpeg, so videos are processed one at a time, starting once a video has its thumbnail. With a large library, or videos on an HDD or NAS, it takes a long time for all of them to be ready. You can see the progress, and pause it, in the queue monitor.
- **Sprites take the longest**: A sprite has many frames, so it takes the most time. The Sprite Video setting "Frame density" offers Fine, Normal (default) and Coarse. As a rough guide, a 134-second video took about 7 seconds at Fine, about 4 at Normal and about 2 at Coarse (it depends on your PC and disk). For both, we recommend leaving automatic creation off and creating them from the context menu only for the videos you want.
- **When they are ready**: A badge appears at the bottom right of the preview in the right panel (you can hide it in the Sprite Video and Video Contact Sheet settings).

<Shots dir="/screenshots/features/" :items="[{ src: 'video-contact-sheet.webp', label: 'Contact sheet in the right panel', mark: [80, 38, 19.5, 9.5], focus: [52, 12, 48, 60] }, { src: 'video-sprite.webp', label: 'Seek-bar preview (sprite)', mark: [36, 81, 12, 13.5], focus: [20, 50, 50, 50] }]" />

### Thumbnail cache {#thumbnail-cache}

Generated thumbnails, sprites and contact sheets are saved as a cache. You can configure it in Settings → Thumbnail.

- **Cache limit**: There is no limit by default. If you set a limit (in GB), generation of new thumbnails, sprites and contact sheets stops when the cache reaches it. Old cache files are never deleted automatically. Generation resumes when you raise the limit, clear it (no limit), or the cache shrinks and there is room again (with a limit set, nothing is generated at startup until the cache size has been measured). While generation is stopped, you are told through a notification, the status bar and the queue monitor.
- **Cache location**: By default the cache is stored inside the profile. If you choose a folder, a separate folder is created inside it for each profile, so several profiles can point to the same folder without mixing. Renaming the profile keeps using the same cache, and deleting the profile deletes its cache too. A new location takes effect after restarting the app. Existing cache files are not moved, so thumbnails are regenerated after the restart.

## Tags

- **Hierarchical tags**: Tags form a tree, like folders (e.g. `characters/alice`), and can have colors.
- **Automatic parent tags**: Adding a child tag automatically adds all of its ancestors too.
- **Ways to tag**: Use the tag bar in the right panel (suggestions are shown as a tree), the "Assign tags..." dialog from the context menu (add or remove tags on many files at once), or the right panel inside the viewer. In the dialog, typing `parent/child` creates a new tag under the given parent.
- **Managing tags**: Create, rename, delete and merge tags (and choose where the child tags of a merged tag go).
- **Export and import**: Export your tag hierarchy to a file and import it into another profile (add only / add and update / replace all).

<Shots dir="/screenshots/features/" :items="[{ src: 'tags-panel.webp', label: 'Suggestion tree in the right panel', mark: [68, 69, 31.5, 27] }, { src: 'tags-dialog.webp', label: 'Assign tags dialog', mark: [35, 23.2, 30, 53.6] }]" />

::: tip Tag name rules
Tag names cannot contain `/` (it separates hierarchy levels). Leading and trailing spaces are trimmed, and names are limited to 64 characters.
:::

## Search {#search}

Results update as you type. Plain words run a full-text search over file names, paths, tags, AI prompts, text registered by extensions (such as web bookmark titles) and memos. While typing, the search bar suggests field names, tags and folders.

<Shots dir="/screenshots/features/" :items="[{ src: 'search-suggest.webp', label: 'Suggestions while typing', mark: [6.6, 7, 92.2, 21] }, { src: 'search-ext.webp', label: 'Keys under ext:', mark: [6.6, 7, 92.2, 10] }]" />

### Search syntax

| Syntax | Meaning | Example |
|------|------|------|
| `word word` | Must contain all words (AND) | `sunset beach` |
| `OR` | Contains either | `cat OR dog` |
| `-word` | Exclude items containing the word | `landscape -night` |
| `tag:` | Filter by tag, including `parent/child` paths | `tag:characters/alice` |
| `type:` | Media type: `image` `video` `archive` `virtual` `web_bookmark` `has_video` `other`. `-type:virtual` excludes files inside archives (virtual expansion children) | `type:video` |
| `rating:` | Rating (supports `>=` `<=` `>` `<` `=`) | `rating:>=4` |
| `filename:` | Part of the file name | `filename:draft` |
| `path:` | Part of the path | `path:2026/06` |
| `memo:` | Part of the memo | `memo:todo` |
| `size:` | File size (`KB` `MB` `GB`) | `size:>100MB` |
| `added:` / `created:` | Import date — a date, or relative like `-7d` `-2w` `-3m` `-1y` | `added:-7d` |
| `mtime:` | File modified date | `mtime:<2026-01-01` |
| `last_viewed:` | Last viewed date | `last_viewed:>-1m` |
| `view_count:` | Number of views | `view_count:>10` |
| `date:` | Rough modified-date range (`today` `week` `month` `year`) | `date:week` |
| `dir:` | Only the files directly in a folder (files in subfolders or inside archives are not included). `dir:<source ID>:<path>`; an empty path means directly in the source. Mainly used by skins (to show everything inside a folder, use `folder:`) | — |
| `prompt:` | AI prompt (positive) | `prompt:1girl` |
| `negative:` | Negative prompt | `negative:lowres` |
| `model:` | Model used for generation | `model:sdxl` |

To include a space in a value, write `%20` (e.g. `tag:blue%20sky`).

### Search keys added by extensions

| Syntax | Added by | Example |
|------|------|------|
| `library:` / `folder:` | Folder Tree (filter by source or folder — easiest to pick from suggestions) | — |
| `author:` | YouTube Adapter (uploader) | `author:<name>` |
| `site:` | The YouTube / Niconico / Vimeo adapters (site name, same as the badge) | `site:YouTube` |
| `airating:` | AI Tagger (rating predicted by the AI, by its display name) | `airating:SFW` |

Search keys added by non-core extensions are grouped under `ext:` in the suggestion list. Pin the ones you use often to keep them at the top level.

## Ratings and viewing history

- **Star ratings**: Rate items from 1 to 5 stars in the right panel or the viewer, or with the number keys in the grid (see [Keyboard shortcuts](#keyboard-shortcuts)).
- **Viewing history**: The number of times an item has been shown in the viewer and the time it was last viewed are recorded automatically, and can be searched with `view_count:` and `last_viewed:`.

## Viewer

Double-click an item in the grid to open it in the viewer window. You can step through neighboring items in the order of your current search and sort.

- **Images**: Zoom, pan and full-screen display.
- **Videos**: Play videos inside the viewer. The seek step and the initial / carried-over volume are configurable.
- **Read archives directly**: Page through ZIP and other archives without expanding them. The seek bar shows page thumbnails.
- **Spread view**: Show archives as two-page spreads, right-to-left (manga) or left-to-right, with a one-page offset adjustment. Wide pages are automatically shown on their own.
- **Right panel**: View file details, edit tags and see AI prompts without leaving the viewer. Toggle it with the **ⓘ** (Details) button on the title bar, which appears when you move the mouse to the top edge of the window.
- **Open in external apps**: Choose which app opens each file extension on double-click, and register apps for the "Open with" context menu.
- **Very large images**: For images over 256 MB, the viewer shows a reduced version (1280 px on the long side) instead of the original file, with a notice at the top. The reduced version is created the first time you open the image, which can take a few seconds. To view the image at its original size, use an external app, for example via "Open with" in the context menu.

<Shots dir="/screenshots/features/" :items="[{ src: 'viewer-image.webp', label: 'Image' }, { src: 'viewer-detail.webp', label: 'Right panel', mark: [70.8, 0, 29.2, 39] }, { src: 'viewer-spread.webp', label: 'Archive spread' }]" />

## Virtual expansion of archives

ZIP and CBZ archives can have the images and videos inside them registered as individual media items. This is called "virtual expansion". Nothing is actually extracted to disk.

- Use "Virtual expand..." in the context menu to pick which entries to register.
- Turn on "Auto-expand archives" in a source's settings to expand imported archives automatically — handy for archives of AI-generated images.
- If an expanded archive changes later, added, removed and modified entries are reflected automatically.

<Shots dir="/screenshots/features/" :items="[{ src: 'virtual-expansion-dialog.webp', label: 'Choosing entries to expand' }, { src: 'virtual-expansion-grid.webp', label: 'Expanded items in the grid' }]" />

### How it works {#how-virtual-expansion-works}

Virtual expansion only creates a "catalog" in the library (the database).

```text
photos.zip                       Library (database)
├── 001.png        ─────▶     Media "001.png" = 001.png inside photos.zip
├── 002.png        ─────▶     Media "002.png" = 002.png inside photos.zip
└── 003.png        ─────▶     Media "003.png" = 003.png inside photos.zip
```

1. **When you expand**: WhiteCanvas reads the archive's file list and registers one media item per file that records only *which archive* and *which path inside it*. The file contents are not copied.
2. **When you view**: Whenever the contents are needed — generating a thumbnail, showing it in the viewer, reading AI metadata — just that one file is read from the archive into memory. Thumbnails are stored in the thumbnail cache like any other media, so browsing the grid doesn't reopen the archive every time.
3. **When the archive changes**: The file list is read again and compared with what is registered, and additions, removals and changes are applied.

So files inside archives get tags, ratings and search like any other media, while the only thing added to your disk is their thumbnails. The original archive is never modified.

Only when you open one in an external app (double-click) is that single file extracted to the OS temporary folder and handed over (files older than a day are cleaned up at the next launch).

::: tip
If you move or delete the archive, its expanded media show "Parent file missing". Move the archive back and they display again.
:::

## MCP server

WhiteCanvas can expose your library as an MCP (Model Context Protocol) server for AI clients such as Claude Code, Claude Desktop, Cursor and VS Code.

- Clients can search, get media details and thumbnails, list tags and read statistics, as well as add / remove tags, set ratings and write memos.
- Connections are limited to this PC (`127.0.0.1`) and protected by an access token. The server is off by default.
- You can restrict which sources are exposed, hide media with certain tags, and turn writes off.
- Settings show ready-to-copy connection snippets for each client.

<Shots dir="/screenshots/features/" :items="[{ src: '/screenshots/home/mcp.webp', label: 'MCP server settings', mark: [14.5, 6.5, 38.5, 43.5] }]" />

## Web bookmarks

Register URLs of videos and web pages, from YouTube and other sites, in your library alongside local files. Enter the URL from the button on the icon bar.

- The page title and thumbnail are fetched when you register a URL. Site-specific adapter extensions add the site name and extra details (for YouTube: uploader, view count, description and more).
- Bookmarks can be tagged, rated and searched, and double-clicking one opens it in your browser.
- There is also an adapter for direct image links, which opens the image in the viewer.

## File operations and trash

- **Move and rename**: Move or rename files from the context menu. Moving to another source keeps tags and ratings (moving to a folder outside all sources discards the file's tags and other information).
- **Trash**: Deleted files go to WhiteCanvas's own trash first (the OS recycle bin is not used). Restore or permanently delete them from there; by default they are permanently deleted after 30 days ([Trash](#trash)).
- **More**: Show in Explorer, copy path, regenerate thumbnail and rescan are also in the context menu. "Rescan" on a file checks again whether the file exists and its size and modified date, then rereads its metadata.

### Trash {#trash}

Files you delete with "Move to trash" in the context menu or the `Delete` key are not removed right away; they go to WhiteCanvas's own trash first. Open "Trash" in the icon bar to see what is in it.

- **Where files go**: A file is moved into a per-profile folder inside the `.wc_trash` folder at the root of the drive it is on (for example `D:\Pictures\a.png` → `D:\.wc_trash\default_1a2b3c4d\<ID>\a.png`, where `default_1a2b3c4d` is the profile name followed by an 8-character ID). Files on a NAS go to the root of the shared folder (`\\NAS\share\.wc_trash\`). Because the file only moves within the same drive, even large videos are moved instantly.
- **Free space**: Moving a file to the trash does not delete it, so the drive does not gain free space. Space is freed when the file is permanently deleted.
- **Tags and other information**: While a file is in the trash, its tags, rating and metadata are kept. "Restore" puts the file back where it was, with all of its information.
- **Automatic deletion**: Files are permanently deleted 30 days after they were moved to the trash (checked at startup and every 24 hours while the app is running). Change the number of days with "Auto-delete after days" in Settings → File management. Set it to 0 to turn automatic deletion off.
- **Deleting right away**: Use "Delete permanently" or "Empty trash" in the trash view. Pressing `Shift` + `Delete` in the list deletes files immediately without going through the trash (you are always asked first).
- **Archives and web bookmarks**: Images inside an archive (virtual media) go to the trash together with the archive. Web bookmarks have no file, so only the entry goes to the trash.
- **When a drive is not connected**: If you start the app without an external drive or NAS connected, the trash for that drive is left as it is. While the drive is disconnected, its files can't be restored or permanently deleted (a notification tells you why), and automatic deletion skips them. Everything works again once the drive is reconnected.
- **When a file with the same name exists at the original location**: The trashed file is not restored and nothing is overwritten. Rename or move one of the two files first.

::: warning About the `.wc_trash` folder
- If you delete a folder or file inside `.wc_trash` in Explorer, the app treats that file as permanently deleted the next time it starts (it can no longer be restored).
- `.wc_trash` is never imported or watched. Even if a source is the root of a drive, the contents of the trash do not appear in the list.
- On the same drive, all profiles share the same `.wc_trash`, which is split into one folder per profile (the profile name followed by an 8-character ID). Each profile's trash shows only the files deleted in that profile.
- When you delete a profile that still has files in its trash, the confirmation shows how many there are and an "Also delete the files in the trash" checkbox. Leave it checked and the profile's folder is deleted with the profile. If you clear the checkbox, or a drive was not connected at the time, the files stay in `.wc_trash`.
- Folders left behind do not appear in any profile's trash and are not deleted automatically. The folder name tells you which profile they belonged to; delete them in Explorer if you no longer need them.
:::

## Skins {#skins}

Apply a skin to change the look and layout of a tab. Skins aren't bundled with the app, so install the ones you want first. For how to install and apply them, see [Installing Extensions](./extensions#skins).

## Backup and moving settings

- **Full backup (`.wcb`)**: Save the database, optionally together with thumbnails, extensions and settings. A restore takes effect after restarting the app.
- **Automatic backup**: Back up on a schedule and keep a fixed number of generations.
- **Settings export**: Export just the app settings, extension settings and tags as JSON — without the database — and bring them into another profile.
- **Database health check**: Shortly after launch the database gets a quick check, and if something is wrong you are guided to restore from a backup. Before an update changes the database structure, a copy is kept automatically.

<Shots dir="/screenshots/features/" :items="[{ src: 'backup.webp', label: 'Backup settings', mark: [14.5, 6.5, 38.5, 37.5] }]" />

## Notifications

Results of imports, scans, errors and so on are collected in the notification center.

- New notifications also pop up at the bottom right of the window. When several arrive at once, up to four are stacked.
- Some notifications have a button — for example, when thumbnail generation fails, the button opens the "Errors" tab of the queue monitor.
- If the scan at launch finds no changes, no "Scan complete" notification is shown.

<Shots dir="/screenshots/features/" :items="[{ src: 'notifications.webp', label: 'Notification center', mark: [77.5, 3.4, 22, 22.5] }]" />

## Keyboard shortcuts

In the grid (on tabs without a skin), the following keys are available. They act on the checked items, or on the selected item if nothing is checked.

| Key | Action |
|------|------|
| `1`–`5` | Set rating |
| `0` | Clear rating |
| `Delete` | Move to trash (asks first, depending on settings) |
| `Shift` + `Delete` | Delete permanently (always asks first) |
| `Ctrl` + `A` | Check every item in the current results |
| `Ctrl` + `,` | Open Settings |

In the viewer:

| Key | Images / archives | Videos |
|------|------|------|
| `←` / `→` | Previous / next item (by spread in spread view) | Seek backward / forward |
| `Space` | — | Play / pause |
| `Esc` | Close the viewer | Close the viewer |

## Language

The interface is available in Japanese and English. On first launch it follows your OS language, and you can switch at any time in Settings.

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

<Shots dir="/screenshots/features/" :items="[{ src: '/screenshots/home/ai-chat.webp', label: 'AI chat', mark: [3.5, 12.5, 19.5, 85], focus: [0, 6, 48, 80] }]" />

## Adding features with extensions {#add-extensions}

You can add features by installing extensions and skins from the official index or from GitHub (finding duplicate files, skins and more). For installing, updating and managing them, see [Installing Extensions](./extensions).
