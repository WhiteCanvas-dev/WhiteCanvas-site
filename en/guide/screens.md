# Screen Guide

This page explains what each part of the WhiteCanvas screens does, with numbered markers. It also covers operations that are easy to miss just by looking, such as menus that only appear on right-click.

[[toc]]

## Library screen {#library}

This is the screen you see first when WhiteCanvas starts. It lists your files as thumbnails, and you search, filter and tag them here.

<ScreenGuide src="/screenshots/screens/screen-list.webp" alt="Library screen" :pins="[{ x: 7.9, y: 1.8, label: 'Tabs' }, { x: 29.2, y: 1.8, label: 'New tab' }, { x: 2.0, y: 40, label: 'Icon bar' }, { x: 9.5, y: 14.7, label: 'Left panel' }, { x: 12.8, y: 5.3, label: 'Search bar' }, { x: 42.5, y: 10, label: 'Type filter' }, { x: 75.6, y: 10, label: 'Sort' }, { x: 89.6, y: 13.2, label: 'Filter' }, { x: 95.6, y: 12.9, label: 'View modes' }, { x: 24.2, y: 15.2, label: 'Grid' }, { x: 80, y: 14.5, label: 'Right panel' }, { x: 8.6, y: 98.9, label: 'Item count' }, { x: 93.2, y: 96.2, label: 'Queue monitor' }, { x: 96.1, y: 93.0, label: 'Missing files' }, { x: 99.0, y: 96.2, label: 'Notification center' }]" />

1. **Tabs**: Keep a separate tab for each search and switch between them. Click the name of the active tab to rename it, and drag tabs to reorder them. Each tab can use a different [skin](./features#skins). Closing the last tab opens a new "Library" tab.
2. **New tab (+)**: Click to open a new tab. **Right-click** it to enter a URL and open a tool running on your computer (such as Stable Diffusion WebUI at `http://localhost:7860`) inside a tab.
3. **Icon bar**: Chooses what the left panel shows (folders, tags, extensions, adding a web bookmark, trash, AI chat and so on; installed extensions can add more).
   - The **≡** at the top opens and closes the left panel.
   - The **gear** at the bottom opens the settings.
   - **Right-click** an item to hide it or move it next to the search bar. Items that do not fit are grouped under "…" (see [Icon bar](./features#icon-panel)).
4. **Left panel**: Shows what you picked on the icon bar. The picture shows the folder tree; click a folder to filter the list to that folder and its subfolders.
5. **Search bar**: Search by filename, tags, prompts and more. Typing `tag:`, `folder:` and similar shows suggestions (see [Search syntax](./features#search-syntax)). The **↻** on the left reloads the list.
6. **Type filter**: Switch between All / Image / Video / Archive / Virtual (archive contents) / Web Bookmark / Other.
7. **Sort**: Choose what to sort by (import date, path, filename, modified date or file size) and the order.
8. **Filter**: Filter by modified date (today, this week, this month, this year). The button shows the number of active conditions.
9. **View modes**: Switch between grid, fit and mosaic (masonry). **Right-click** a button to open a menu that changes the size for that mode.
   - Grid and mosaic: number of columns
   - Fit: row height
   - All modes: spacing between thumbnails
10. **Grid**: Click to select a file (its details appear in the right panel), and double-click to open the [viewer](#viewer). Hold Ctrl or Shift while clicking, or use the check box at the top left of a thumbnail, to select several files. Right-click for a menu with tagging, custom thumbnails, moving to the trash and more.
11. **Right panel**: Shows the preview, basic information, rating, tags, AI prompts and more for the selected file. Close it with the **×** at the top right; while it is closed, open it with the **‹** at the right edge of the window. The adjust icon at the top right chooses which sections to show.
12. **Item count**: The number of items in the list and the number of selected items.
13. **Queue monitor**: Shows the progress and errors of thumbnail, sprite and contact-sheet generation. The icon shows a dot while work is in progress. Click it to open the monitor, where you can pause, resume and retry failed files (see [Thumbnails](./features#thumbnails)).
14. **Missing files**: The number of files that can no longer be found in your source folders. Click it to see the list and delete records you no longer need (the files themselves are not touched).
15. **Notification center**: Messages such as finished imports and errors (see [Notifications](./features#notifications)).

## Viewer {#viewer}

Double-clicking in the list opens the viewer in its own window. You can move back and forth through images, videos and archives in the current search order. The picture shows an archive in two-page spread with the right panel open.

<ScreenGuide src="/screenshots/screens/screen-viewer.webp" alt="Viewer" :pins="[{ x: 6.0, y: 1.9, label: 'Filename' }, { x: 58.6, y: 2.0, label: 'Title bar' }, { x: 80.5, y: 2.6, label: 'Right panel' }, { x: 5.7, y: 94.3, label: 'Spread' }, { x: 36.9, y: 94.3, label: 'Seek bar' }, { x: 59.2, y: 94.3, label: 'Page thumbnails' }, { x: 62.5, y: 91.0, label: 'Wheel action' }, { x: 65.4, y: 94.3, label: 'Drag to move' }, { x: 68.4, y: 91.0, label: 'Full screen' }, { x: 71.3, y: 94.3, label: 'Position' }]" />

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

When an image takes a while to load, a "読み込み中…" (loading) message and a moving bar appear in the center. For images over 256 MB, the viewer shows a reduced version instead of the original file, with a notice at the top (see [Viewer](./features#viewer)).

### Videos {#viewer-video}

For a video, the bottom bar changes to playback controls. From left to right: play/pause, previous file, next file, volume, time, loop, full screen and position.

- Click the video to play or pause, and double-click it for full screen.
- Use the mouse wheel to change the volume.
- Hover over the seek bar to preview the frame at that position (when a sprite image has been created).
- Change the seek step and the initial volume in Settings → Viewer.

### Keyboard {#viewer-keys}

| Key | Images and archives | Videos |
|---|---|---|
| ← → | Previous / next file (pages in an archive; two pages at a time in spread) | Seek (step set in settings) |
| Space | — | Play / pause |
| Esc | Close the viewer | Close the viewer |
