# Screen Guide

This page explains what each part of the WhiteCanvas screens does, with numbered markers. It also covers operations that are easy to miss just by looking, such as menus that only appear on right-click.

[[toc]]

## Library screen {#library}

This is the screen you see first when WhiteCanvas starts. It lists your files as thumbnails, and you search, filter and tag them here.

<ScreenGuide src="/screenshots/screens/screen-list.webp" alt="Library screen" :pins="[{ x: 5, y: 1.8, label: 'Tabs' }, { x: 27.6, y: 1.7, label: 'New tab' }, { x: 2, y: 40, label: 'Icon bar' }, { x: 9.5, y: 14.7, label: 'Left panel' }, { x: 12.8, y: 5.3, label: 'Search bar' }, { x: 42.5, y: 10, label: 'Type filter' }, { x: 80.6, y: 10, label: 'Sort' }, { x: 90, y: 13.2, label: 'Filter' }, { x: 96.3, y: 12.9, label: 'View modes' }, { x: 26.5, y: 15.2, label: 'Grid' }, { x: 81.5, y: 14.5, label: 'Right panel' }, { x: 4, y: 98.9, label: 'Item count' }, { x: 93.8, y: 96.2, label: 'Queue monitor' }, { x: 96.1, y: 93, label: 'Missing files' }, { x: 98.6, y: 96.2, label: 'Notification center' }, { x: 2, y: 91.7, label: 'Profile' }]" />

1. **Tabs**: Keep a separate tab for each search and switch between them. Click the name of the active tab to rename it, and drag tabs to reorder them. Each tab can use a different [skin](./more-features#skins). Closing the last tab opens a new "Library" tab.
2. **New tab (+)**: Click to open a new tab. **Right-click** it to enter a URL and open a tool running on your computer (such as Stable Diffusion WebUI at `http://localhost:7860`) inside a tab.
3. **Icon bar**: Chooses what the left panel shows (folders, tags, extensions, adding a web bookmark, trash, AI chat and so on; installed extensions can add more).
   - The **≡** at the top opens and closes the left panel.
   - The **gear** at the bottom opens the settings. The person icon above it is the **profile button** (16).
   - **Right-click** an item to hide it or move it next to the search bar. Items that do not fit are grouped under "…" (see [Icon bar](./browsing#icon-panel)).
4. **Left panel**: Shows what you picked on the icon bar. The picture shows the folder tree; click a folder to filter the list to that folder and its subfolders.
5. **Search bar**: Search by filename, tags, prompts and more. Typing `tag:`, `folder:` and similar shows suggestions (see [Search syntax](./browsing#search-syntax)). The **↻** on the left reloads the list.
6. **Type filter**: Switch between All / Image / Video / Archive / Virtual (archive contents) / Web Bookmark / Other.
7. **Sort**: Choose what to sort by (import date, path, filename, modified date, file size or random) and the order (ascending or descending). While it is random, a "Shuffle again" button appears in place of the order button.
8. **Filter**: Filter by modified date (today, this week, this month, this year). The button shows the number of active conditions.
9. **View modes**: Switch between grid, fit and mosaic (masonry). **Right-click** a button to open a menu that changes the size for that mode.
   - Grid and mosaic: number of columns
   - Fit: row height
   - All modes: spacing between thumbnails
10. **Grid**: Click to select a file (its details appear in the right panel), and double-click to open the [viewer](#viewer). Hold Ctrl or Shift while clicking, or use the check box at the top left of a thumbnail, to select several files (see [Selecting many items and bulk operations](./browsing#bulk-operations)). Hovering over a video thumbnail plays a preview. Right-click for the [menu](#context-menu).
11. **Right panel**: Shows the preview, basic information, rating, tags, AI prompts and more for the selected file. Close it with the **×** at the top right; while it is closed, open it with the **‹** at the right edge of the window. The adjust icon at the top right chooses which sections to show.
    - The **…** at the right end of the "Basic info" heading offers Rename, Copy name and Copy path. Click the file path to open its location in Explorer.
    - Click a frame in a video's "Contact sheet" to loop 5 seconds from that point, muted, in the preview area. Double-click it to play from there in the viewer.
    - With several files selected, it shows how many are selected and the tags they have in common.
12. **Item count**: The number of items in the list and the number of selected items. While you act on many selected items, the progress and a "Stop" button appear here.
13. **Queue monitor**: Shows the progress and errors of thumbnail, sprite and contact-sheet generation. The icon shows a dot while work is in progress. Click it to open the monitor: pause and resume in the "Progress" tab, and retry or ignore failed files in the "Errors" tab (see [Queue monitor](./thumbnails#queue-monitor)).
14. **Missing files**: The number of files that can no longer be found in your source folders. Click it to see the list and delete records you no longer need (the files themselves are not touched).
15. **Notification center**: Messages such as finished imports and errors (see [Notifications](./more-features#notifications)).
16. **Profile button**: Shows the name of the current profile. Click another profile to open it in a separate window (the current window stays open; profiles already running can't be clicked). There are also "Create and open" and "Manage profiles".

### The context menu {#context-menu}

The menu that appears when you right-click a file in the list. The items depend on the kind of file selected. Installed extensions can add items too ("Suggest tags with AI...", "Convert to MP4" and so on).

<Shots :items="[{ src: '/screenshots/features/context-menu.webp', label: 'Right-clicking a video and opening “Set custom thumbnail”', mark: [26.3, 17.4, 28.6, 36], focus: [10, 10, 60, 60] }]" />

| Item | What it does |
|------|------|
| Assign tags... | Pick tags and add or remove them on all selected files |
| Open with | Open with a registered app, or with an app chosen via "Choose another app" |
| Show in Explorer | Open the file's location |
| Copy path | Copy the file's path |
| Move file | Move to another folder |
| Rename | Change the file's name (when one file is selected) |
| Find file… | Choose where an absent file was moved and reconnect it, keeping its tags and rating (when one absent file is selected; see [Finding where an absent file was moved](./library#relink)) |
| Set custom thumbnail | For videos, "Pick while playing (thumbnail & contact sheet)" or "Choose an image"; for archives, pick from the pages inside |
| Virtual expand... | Register the files inside an archive one by one |
| Regenerate | "Regenerate thumbnail", "Regenerate Sprite", "Regenerate Contact Sheet" |
| Rescan | Check the file again and reread its metadata |
| Move to trash | Move to WhiteCanvas's own trash |

### The sections of the left panel {#left-panels}

What you pick on the icon bar appears in the left panel.

**Folders**

- A folder tree for each source. Click a row to filter to that folder (including subfolders). Expand or collapse with the ▶ at the left of the row.
- "Show All" clears the filter.
- Right-click a row for "Rescan this folder" and "Rescan this source".

**Tags**

1. **Heading buttons**: Export and import the tag list, and open Settings → Tags.
2. **Search box and sorting**: Filter by name. The icon on the right chooses Manual order / Name / Item count / Date created / Last assigned, ascending or descending.
3. **New tag**: Create a tag with a name, a color and a parent.
4. **Tag rows**: Click to filter by that tag. The number of items with it is shown on the right. Right-click for "Add child tag...", "Rename...", "Set color...", "Merge..." and "Delete...". In manual order, drag to reorder or change the parent.

<Shots :items="[{ src: '/screenshots/features/tag-panel.webp', label: 'Tag section of the left panel', mark: [3.6, 13.5, 14.6, 66], focus: [0, 6, 46, 74] }]" />

**Extension**

1. **Installed / Browse**: Switch between what you've installed and the official index.
2. **Extension / Skins**: Switch with the tabs below.
3. **Heading buttons**: Add from file, Add from GitHub, check for updates, and open Extensions in Settings.
4. **Search box and sorting**: Filter by name, ID or description. The icon on the right chooses the order (Name / Date added / Enabled / disabled) and ascending or descending. "Group by" chooses Group / Pack / None.
5. **Extension rows**: Icon, name, version, and an enable/disable switch. Click a row to open the details panel, where you can see the description, settings and permissions, change the group, and uninstall.
6. **Skin rows**: "Apply" on the right applies the skin to the current tab. While applied, it becomes "Remove". Click the "Default view" row at the top to choose a color theme.

<Shots :items="[{ src: '/screenshots/features/ext-panel.webp', label: 'Extension panel and details panel', mark: [18.5, 13, 21.8, 85], focus: [0, 6, 54, 90] }, { src: '/screenshots/features/skin-panel.webp', label: 'Color theme of the default view', mark: [18.5, 13, 21.8, 40], focus: [0, 6, 50, 56] }]" />

For details, see [Installing Extensions](./extensions#panel).

**Others**

- **Trash**: Opens the trash window (see [Trash](./files#trash)).
- **Web bookmark registration**: Opens the screen for entering a URL.
- Items added by extensions (AI chat, Remote Viewer, Convert to MP4, duplicate files and so on) open in the left panel or in a tab of their own.

## Viewer {#viewer}

Double-clicking in the list opens the viewer in its own window. You can move back and forth through images, videos and archives in the current search order. The picture shows an archive in two-page spread with the right panel open.

<ScreenGuide src="/screenshots/screens/screen-viewer.webp" alt="Viewer" :pins="[{ x: 6, y: 1.9, label: 'Filename' }, { x: 58.6, y: 2, label: 'Title bar' }, { x: 84, y: 2.2, label: 'Right panel' }, { x: 5, y: 95, label: 'Spread' }, { x: 39.4, y: 95, label: 'Seek bar' }, { x: 65.5, y: 95, label: 'Page thumbnails' }, { x: 69.6, y: 92, label: 'Wheel action' }, { x: 72, y: 95, label: 'Drag to move' }, { x: 74.4, y: 92, label: 'Full screen' }, { x: 76.8, y: 95, label: 'Position' }]" />

1. **Filename**: The name of the file being shown.
2. **Title bar**: Appears **only when you move the mouse to the top edge of the window**. From left to right: Details (opens and closes the right panel), minimize, maximize and close.
3. **Right panel**: Shows the filename, rating, path, tags and AI prompts; you can edit tags and the rating here. Close it with the **×** at the top right or the Details button on the title bar.

4. **Spread** (archives): From left to right: toggle two-page spread, shift back one page, shift forward one page (to change how pages are paired) and reading direction (right-to-left or left-to-right). Landscape pages are shown on their own automatically.
5. **Seek bar**: Your position in the current search results (or in the pages of an archive). Drag to move, and hover to see a thumbnail of that position.
6. **Page thumbnails** (archives): Progress of creating the page thumbnails shown on the seek bar. It says "キャッシュ済み" (cached) when done.
7. **Wheel action**: Switches the mouse wheel between moving to the previous/next file and zooming.
8. **Drag to move**: Turns dragging the image on or off (useful after zooming in).
9. **Full screen**: Shows the viewer full screen. Double-clicking an image also toggles it (when zoom or drag is turned on, double-clicking resets the zoom instead). In full screen, the filename and the bottom bar appear only when you move the mouse to the top or bottom edge.
10. **Position**: The number of the current file and the total.

When an image takes a while to load, a "読み込み中…" (loading) message and a moving bar appear in the center. For images over 256 MB, the viewer shows a reduced version instead of the original file, with a notice at the top (see [Viewer](./viewer#viewer)).

### Videos {#viewer-video}

For a video, the bottom bar changes to playback controls. The picture shows a video played by the [Video Player Extension (mpv)](./viewer#upscale).

<ScreenGuide src="/screenshots/screens/screen-viewer-video.webp" alt="Viewer (video)" :pins="[{ x: 1.5, y: 92, label: 'Play / pause' }, { x: 3.5, y: 89, label: 'Previous file' }, { x: 5.5, y: 92, label: 'Next file' }, { x: 7.5, y: 89, label: 'Volume' }, { x: 10.5, y: 92, label: 'Time' }, { x: 40, y: 92, label: 'Seek bar' }, { x: 87.8, y: 92, label: 'Super resolution' }, { x: 89.6, y: 89, label: 'Upscaler' }, { x: 91.7, y: 92, label: 'Pick frames' }, { x: 93.7, y: 89, label: 'Loop' }, { x: 95.6, y: 92, label: 'Full screen' }, { x: 98, y: 89, label: 'Position' }]" />

1. **Play / pause**
2. **Previous file**: moves to the previous file in the current search results.
3. **Next file**: moves to the next file.
4. **Volume**: you can also change it with the mouse wheel.
5. **Time**: the current position and the length of the video.
6. **Seek bar**: drag to move. Hovering previews the frame at that position (when a sprite image has been created).
7. **Super resolution** (when playing with mpv): enlarges videos smaller than the screen and improves their quality using the GPU's video processing ([Playing in higher quality](./viewer#upscale)).
8. **Upscaler** (when playing with mpv): enlarges and improves quality with GPU shaders.
9. **Pick frames** (the film-frame button): opens the screen for choosing the thumbnail and contact sheet frame positions ([Pick mode](./viewer#frame-picker)).
10. **Loop**: repeats the current video.
11. **Full screen**: shows the viewer full screen.
12. **Position**: which file this is, out of how many.

- Click the video to play or pause, and double-click it for full screen.
- Use the mouse wheel to change the volume.
- Hover over the seek bar to preview the frame at that position (when a sprite image has been created).
- Change the seek step and the initial volume in Settings → Viewer.
- The film-frame button switches to the screen for picking the positions of the thumbnail and contact sheet frames (see [Pick mode](./viewer#frame-picker)).
- Formats the app can't play by itself (wmv, flv, avi and so on) play as they are in the same screen once the "Video Player Extension (mpv)" is installed. Without it, a notice and an "Open in external app" button appear (see [Videos that can't be played](./viewer#unplayable-videos)).

<Shots :items="[{ src: '/screenshots/features/frame-picker.webp', label: 'Pick mode' }]" />

### Keyboard {#viewer-keys}

| Key | Images and archives | Videos |
|---|---|---|
| ← → | Previous / next file (pages in an archive; two pages at a time in spread) | Seek (step set in settings) |
| Space | — | Play / pause |
| Esc | Close the viewer | Close the viewer |

In pick mode, `,` / `.` go back / forward one frame, `Ctrl` + `Z` undoes and `Ctrl` + `Y` redoes.

## Settings {#settings}

The gear in the icon bar (or `Ctrl` + `,`) opens the Settings tab. Choose a section from the list on the left. Clicking "General settings" or "Display settings" shows their sections one after another.

| Section | What you can do |
|------|------|
| Sources | Add, remove, reorder and scan sources. Per source: display name, exclude patterns, automatic virtual expansion of archives, NAS mtime trust mode, and changing the drive location |
| General settings → General | Display language; checking for and downloading updates |
| General settings → Thumbnails & previews | Normal thumbnail size, thumbnail quality, regenerate all at the current size and quality, automatic sprite / contact sheet creation, cache location and limit, cache breakdown |
| General settings → Performance | Generation load (Low / Balanced / High / Custom) |
| General settings → File management | Whether absent files are shown in the list, confirmation before deleting, days until the trash is emptied automatically, the URL tab warning |
| Display settings → Viewer | Volume (carry-over, default volume, scroll step), seek step, window size and position, spread view and reading direction, page thumbnails |
| Display settings → New tab | Skin, view mode, sort order, columns and spacing of newly opened tabs ([Browsing and tabs](./browsing#list-and-tabs)) |
| Display settings → Mouse hover | Hover preview |
| Display settings → Preview badges | Preview badge order |
| External apps → Context menu apps / Default apps | The apps shown under "Open with", and the app that opens each file extension on double-click. Arguments passed to the app (such as the playback position), with argument examples per player |
| Tags | Search, sort, filter and bulk-edit tags; export and import |
| Search | Which filters appear when you open the search box, and their order ([Search](./browsing#search)) |
| Extension | The extension list and details (settings, permissions, updates, uninstalling), and Extension lists (adding lists other than the official one) |
| Skin | Color theme of the default view, per-skin settings, how the icon panel is shown |
| Profile | Create profiles (optionally as a development profile) and delete them, change the default, open in a new window |
| Backup | Full backup and restore, automatic backup, settings export / import |
| Database | Database optimization (size, free space and the last result) and the periodic integrity check |
| Logs | "Detailed logging" and exporting a file (zip) for a report ([Logs](./more-features#logs)) |
| MCP Server | On / off, access token, sources to expose, tags hidden from AI, whether writes are allowed, connection settings. The developer MCP and UI control (remote debugging; see [Building with AI](/en/develop/ai)) |

- Most settings apply right away (or when you click "Save"). Only the cache location takes effect after restarting the app.
- Settings are saved per profile (the display language is shared by all profiles).

<Shots :items="[{ src: '/screenshots/features/settings-thumbnail.webp', label: 'Settings → Thumbnails & previews' }, { src: '/screenshots/features/settings-performance.webp', label: 'Settings → Performance' }, { src: '/screenshots/features/settings-display.webp', label: 'Settings → Mouse hover' }, { src: '/screenshots/features/settings-sources.webp', label: 'Settings → Sources' }, { src: '/screenshots/features/settings-tags.webp', label: 'Settings → Tags' }, { src: '/screenshots/features/settings-extension.webp', label: 'Settings → Extension' }, { src: '/screenshots/features/settings-skin.webp', label: 'Settings → Skin' }, { src: '/screenshots/features/settings-backup.webp', label: 'Settings → Backup' }, { src: '/screenshots/features/settings-database.webp', label: 'Settings → Database' }]" />
