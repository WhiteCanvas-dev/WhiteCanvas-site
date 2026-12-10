# Viewer {#viewer}

The viewer for images, videos and archives, and virtual expansion of archives.

[[toc]]

Double-click an item in the grid to open it in the viewer window. You can step through neighboring items in the order of your current search and sort.

- **Images**: Zoom, pan and full-screen display.
- **Videos**: Play videos inside the viewer. The seek step and the initial / carried-over volume are configurable. For formats the app can't play by itself, see [Videos that can't be played](#unplayable-videos).
- **Picking the thumbnail and frames**: While a video plays, you can pick the positions of its thumbnail and contact sheet frames ([Pick mode](#frame-picker)).
- **Read archives directly**: Page through ZIP and other archives without expanding them. The seek bar shows page thumbnails. Pages are in natural order, the same as Windows Explorer (`9` → `10` → `100`).
- **Spread view**: Show archives as two-page spreads, right-to-left (manga) or left-to-right, with a one-page offset adjustment. Wide pages are automatically shown on their own.
- **Right panel**: View file details, edit tags and see AI prompts without leaving the viewer. Toggle it with the **ⓘ** (Details) button on the title bar, which appears when you move the mouse to the top edge of the window.
- **Context menu**: Right-click an image or video to get the same menu as in the grid (move, rename, add tags, move to trash, open with, extension items and so on). After moving a file to the trash, the viewer shows the next file (or the previous one if it was the last). When you are reading an archive without expanding it, the archive itself is the target.
- **Open in external apps**: Choose which app opens each file extension on double-click, and register apps for the "Open with" context menu. Both are set in Settings → External apps.
  - **Pass the playback position**: An app's arguments can use `{sec}` (seconds), `{ms}` (milliseconds), `{hms}` (h:mm:ss) and `{file}` (the file path). Without `{file}`, the path is added at the end. "Argument examples" in the settings shows how to write them for MPC-HC / MPC-BE, VLC, mpv and PotPlayer.
  - Right-click a video in the viewer, or a contact-sheet frame in the right panel, to open it in an external player from that position — "Open with (from 1:23)".
  - For videos whose extension has a default app, double-clicking a contact-sheet frame in the right panel opens that app at the frame's position (without a default app, the built-in viewer opens at that position).
- **Very large images**: For images over 256 MB, the viewer shows a reduced version (1280 px on the long side) instead of the original file, with a notice at the top. The reduced version is created the first time you open the image, which can take a few seconds. To view the image at its original size, use an external app, for example via "Open with" in the context menu.

<!-- shot: viewer-image.webp / viewer-detail.webp / viewer-spread.webp (retake) — same framing, with the current look where the seek bar is rounded and set in from the edges -->

<Shots dir="/screenshots/features/" :items="[{ src: 'viewer-image.webp', label: 'Image' }, { src: 'viewer-detail.webp', label: 'Right panel', mark: [70.8, 0, 29.2, 39] }, { src: 'viewer-spread.webp', label: 'Archive spread' }, { src: 'viewer-context-menu.webp', label: 'Context menu', mark: [31.1, 25.7, 11.8, 29.9] }]" />

## Pick mode (choosing the thumbnail and contact sheet frames) {#frame-picker}

While a video plays, you can pick the position used for its thumbnail and the positions of its contact sheet frames.

**How to open it**

- In the list, right-click a video → "Set custom thumbnail" → "**Pick while playing (thumbnail & contact sheet)**"
- With a video open in the viewer, the film-frame button in the bottom bar ("Pick thumbnail & frames", to the left of the loop button)

**The screen**

- Above the bottom bar, the images at the currently picked positions are lined up: one **thumbnail** on the left, then the **contact sheet frames** to its right (numbered, 1–12), with the time below each image.
- The seek bar shows markers too: a triangle on top for the thumbnail, and numbered circles below for the frames.

**How to pick**

1. Click an image (or a marker on the seek bar) to pick it. The seek bar moves to that position.
2. Then move the seek bar, play, or step frame by frame, and the picked image's position and contents follow. Click it again to release it.
3. Click "**Save**" to rebuild the thumbnail and contact sheet.

| Control | What it does |
|------|------|
| ◀ ▶ (`,` / `.` keys) | Back one frame / forward one frame |
| Playback speed | ×0.25 / ×0.5 / ×1 |
| Add this position | Add a frame at the current position (up to 12) |
| × on an image | Remove this frame |
| Undo / Redo (`Ctrl` + `Z` / `Ctrl` + `Y`) | Go back one step / redo what you undid |
| Revert all | Go back to the saved state in one step |
| Back to even spacing | Drop the positions you picked and rebuild with the automatic ones (applied right away) |

- The seek bar markers can be grabbed and dragged. When the images don't fit, move them sideways with the mouse wheel or by dragging.
- In pick mode, the viewer does not move to the previous or next video (you set them one at a time).
- If you go back to the normal player or close the viewer with unsaved changes, you are asked "You have unsaved changes" (Save / Don't save / Cancel).
- A thumbnail set with "Choose an image" shows "Set from an image".
- This also works for videos played with the [Video Player Extension (mpv)](#unplayable-videos) (wmv and so on).

<Shots :items="[{ src: '/screenshots/features/frame-picker.webp', label: 'Pick mode' }]" />

## Videos that can't be played {#unplayable-videos}

The WhiteCanvas viewer plays videos a browser can play — H.264, VP8, VP9, AV1 and so on in MP4, MOV or WebM — as they are. When you open any other video (wmv, flv, avi, an mp4 whose contents are MPEG-TS, and so on), it shows "The app cannot play this format by itself. Install the "mpv Player" extension to play it." and an "**Open in external app**" button. You have three options:

| Option | What happens | Good when |
|------|------|------|
| Install the [Video Player Extension (mpv)](/en/official-extensions#player-mpv) (coming soon) | The video plays as it is inside the viewer, without converting. The seek bar, volume and other controls work as usual | You want to watch it as is, without changing the file |
| Convert with [Video Converter](/en/official-extensions#video-convert) | It finds videos that can't be played and converts them to MP4 (H.264 + AAC). After you check the result, it replaces the original file (the original goes to the trash; tags, ratings and so on carry over) | You want a format that also plays on phones and other devices |
| Open in an external app | Open it in a player installed on your PC with "Open in external app" in the notice or "Open with" in the context menu | You don't want to install anything |

Neither extension is bundled with the app. Install Video Converter from **Browse** in the Extension panel ([Installing Extensions](./extensions#browse)). The Video Player Extension (mpv) is coming soon.

- Hover previews in the list and frame previews in the right panel only play for videos the app's own player can play.
- [Remote Viewer](./remote-viewer), for viewing from a browser on a phone and so on, converts videos the browser can't play on the PC while it sends them.

### Playing in higher quality {#upscale}

The Video Player Extension (mpv) has two ways to improve rough-looking old videos with the GPU while they play. Turn them on in the extension's settings.

| Feature | What it does |
|------|------|
| Super resolution | Uses the GPU's video processing (NVIDIA RTX Video Super Resolution / Intel Video Super Resolution) to enlarge videos smaller than the screen while improving quality. For NVIDIA, turn on "Super Resolution" under Video in the NVIDIA App |
| Upscaler | Enlarges and improves the picture with GPU shaders. Best for anime and illustrations. Anime4K and ArtCNN are included, and you can add your own shaders (.glsl) with "Browse…" under "Upscaler to use" |

- While a video plays, "Super resolution" and "Upscaler" buttons appear on the viewer's video bar so you can switch them on the spot (the change is saved to the settings too).
- They only apply to videos played with mpv. By default, only formats the app can't play are played with mpv. To use them on ordinary mp4 files too, set "Videos played with mpv" to "All videos".

<!-- shot: viewer-unplayable.webp — the notice shown when opening a format that can't be played ("Install the mpv Player…" and "Open in external app") -->
<Shots :items="[{ src: '/screenshots/features/video-convert.webp', label: 'Convert to MP4' }]" />

## Virtual expansion of archives {#virtual-expansion-of-archives}

ZIP and CBZ archives (and RAR, CBR, 7Z and CB7 with the bundled [Archive Pack](/en/bundled-extensions#archive-pack)) can have the images and videos inside them registered as individual media items. This is called "virtual expansion". Nothing is actually extracted to disk.

- Use "Virtual expand..." in the context menu to pick which entries to register.
- Turn on "Auto-expand archives" in a source's settings to expand imported archives automatically — handy for archives of AI-generated images.
- If an expanded archive changes later, added, removed and modified entries are reflected automatically.

<Shots dir="/screenshots/features/" :items="[{ src: 'virtual-expansion-dialog.webp', label: 'Choosing entries to expand' }, { src: 'virtual-expansion-grid.webp', label: 'Expanded items in the grid' }]" />

### Archives WhiteCanvas can read {#readable-archives}

- **Formats**: ZIP, CBZ, RAR, CBR, 7Z and CB7. Archives whose extension doesn't match their contents (a `.zip` that is actually a RAR, for example) are read by looking at the contents.
- **Names**: ZIP and RAR archives with Japanese (Shift_JIS) names are read without garbled characters.
- **Split RAR archives**: RAR archives split into `.part1.rar`, `.part2.rar` and so on are read together as one archive.
- **Damaged archives**: RAR archives that were cut off partway and ZIP archives with a partly damaged index are read as far as possible.
- **Images inside**: JPEG, PNG, WebP, GIF, AVIF and more. Files without an image extension are read too if their contents are an image.
- **Large archives**: ZIP archives of several GB and solid 7Z archives (7-Zip's default format) are read without starting over from the beginning on every page turn.
- **Password-protected or without images**: Password-protected archives and archives with no images can't be read, but they are not treated as errors; the list shows "Password protected" or "No images" (filter them with [`thumb:`](./browsing#search-syntax)).
- **Thumbnail size**: Thumbnails of images inside a virtually expanded archive are made at the same size as normal thumbnails.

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
