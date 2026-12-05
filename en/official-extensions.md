# Official Extensions

The official extensions and skins that are not bundled with WhiteCanvas. You can install any of them from **Browse** in the Extension panel ([Install from the index](/en/guide/extensions#browse)). For the ones that ship with the app, see [Bundled Extensions](/en/bundled-extensions).

[[toc]]

## List

| Display name | ID | Runtime | What it does | GitHub |
|------|------|------|------|------|
| [Remote Viewer](#remote-viewer) | `remote-viewer` | Hybrid | View your library from a browser on a phone, tablet or another PC | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-remote-viewer) |
| [Video Converter](#video-convert) | `video-convert` | JS | Find videos that cannot be played and convert them to MP4 | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-video-convert) |
| [mpv Player](#player-mpv) | `player-mpv` | Native | Play videos in formats the app cannot play, without converting them | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-player-mpv) |
| [Duplicate Finder](#dup-finder) | `dup-finder` | JS | Find files with identical contents and clean them up | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-dup-finder) |
| [Quick Flag](#quick-flag) | `quick-flag` | JS | Mark items with one button, separately from the stars | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-quick-flag) |
| [Sidecar Thumbnail](#sidecar-thumb) | `sidecar-thumb` | JS | Use an image with the same name as a video as that video's thumbnail | Coming soon |
| [Niconico Adapter](#niconico-adapter) | `niconico.adapter` | JS | Add details to Niconico Douga web bookmarks | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-niconico.adapter) |
| [Vimeo Adapter](#vimeo-adapter) | `vimeo.adapter` | JS | Add details to Vimeo web bookmarks | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-vimeo.adapter) |
| [WhiteCanvas DevTools](#devtools) | `devtools` | JS | Development tools for people who write extensions and skins | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-devtools) |

For skins, see [Skins](#skins). The runtimes are explained in [Bundled Extensions → About runtimes](/en/bundled-extensions#about-runtimes). Native and Hybrid extensions include an executable ([Safety](/en/guide/extensions#safety)).

## Remote Viewer {#remote-viewer}

`remote-viewer` · Hybrid · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-remote-viewer)

Lets you view your library from a browser on this PC, or on phones, tablets and other PCs on your LAN. Devices without the app only need a browser. You can walk through folders, play videos, read archives (comics), view images, and change ratings and tags. It never deletes, moves or renames files.

How to use it, its settings and the safety notes are on the [Remote Viewer](/en/guide/remote-viewer) page.

## Video Converter {#video-convert}

`video-convert` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-video-convert)

Finds videos that cannot be played in the app (AVI, FLV, WMV, MP4 files that are TS inside, and so on) and converts them to MP4 (H.264 + AAC), which plays everywhere. The MP4 is made in this extension's cache first. The original file does not change until you check the MP4 on the extension's page and press "Replace".

**What it does**

- Finds the videos in your library that cannot be played and lists them
- Also finds MP4 files split into many small pieces (Format "MP4 (fragmented)"). They may still play in the app but are slow to open, and phones and other devices may freeze on them. Video and audio stay as they are and only the container is rebuilt
- Shows what is inside before and after the conversion (container, video, audio, subtitles) side by side
- Plays the converted file on the page so you can check it
- Checks each converted file roughly and automatically, and marks odd ones (frames out of order, audio and video lengths that differ, a picture far from the original) as "Needs a look"
- Replaces the original only for the videos you checked. Or keeps the original and saves the MP4 under another name

**How to use**

1. Click "Convert to MP4" in the icon bar to open the page.
2. Press "Find videos that cannot be played". The videos that cannot be played and the fragmented MP4 files are listed. Filter them by "Format" and "State".
3. Check the ones to convert and start the conversion. Click anywhere on a row to check or uncheck it, and hold `Shift` while clicking another row to check every row in between. "Details" on a row shows its tags, location and how it will be converted (click the name to copy it, or the location to open it in Explorer).
4. When a conversion is done, press "Check" on the row to play it. Press "Discard" to throw it away if you don't need it.
5. If it looks right, press **Replace**. The original goes to the trash and the converted MP4 is put in the same folder. Tags, rating, memo and thumbnail are kept as they are. A row disappears from the list once it is replaced.

- **Save as**: To keep the original too, press "Save as" instead of "Replace". The converted MP4 is saved in the same folder as the original and added as a new item (with the original's tags, rating and memo).
- **Exclude**: Press "Exclude" to move a video you do not want to convert to the Excluded tab. Excluded videos are not listed again when searching or importing. "Restore" on the Excluded tab brings them back.
- **Right-click**: "Convert to MP4" in the right-click menu of a video in the list adds the selected videos to the conversion queue at once.
- **Files with the same name**: If another file with the same name is already in the folder, nothing is overwritten and the video is not replaced.

| State | Meaning |
|------|------|
| Not converted | Not converted yet |
| Waiting / Converting | In the conversion queue, or being converted |
| Converted | The MP4 is in the cache. The original has not been replaced yet (shown with Checking… / ✓ No problems found / ⚠ Needs a look) |
| Failed | Could not be converted (the reason is on the row) |

**Settings** ("Conversion settings" on the left of the page, or Settings → Extension → Video Converter)

| Setting | What it does |
|------|------|
| Convert automatically when imported | Adds imported videos to the conversion queue automatically (off by default) |
| Preset | The quality setting. The default is "Highest". With "Custom" you decide the quality value or bitrate, the speed, the audio bitrate and the maximum resolution yourself |
| Encoder | With Auto, the first one this PC can use is picked, in this order: NVENC → AMF → Media Foundation (GPU) → Media Foundation (CPU) |

**How videos are converted**

- Video: H.264 is kept as it is; anything else is encoded to H.264 (some H.264 in AVI is encoded again so the frames do not end up out of order).
- Audio: AAC and MP3 are kept; anything else becomes AAC.
- Text subtitles are kept. Image subtitles are lost (this is shown on the list before you convert).

**Good to know**

- The MP4 in the cache is only for checking. The viewer and skins do not play it. It becomes part of your library only when you replace the original or save it under another name.
- A file whose length differs a little from the original is not treated as failed; it is marked "Needs a look" with the reason "Length differs from the original". Often the original is damaged partway, so play it to check.
- To watch a video as it is without converting it, use [mpv Player](#player-mpv) ([Videos that cannot be played](/en/guide/viewer#unplayable-videos)).

<!-- shot: video-convert.webp — The Video Converter page (the list of candidates; conversion settings on the left, before and after on each row) -->
<!-- shot: video-convert-check.webp — The "Check" screen of Video Converter (playing a converted file) -->

## mpv Player {#player-mpv}

`player-mpv` · Native · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-player-mpv)

Plays videos that WhiteCanvas cannot play by itself (wmv, flv, avi, MP4 files that are MPEG-TS inside, and so on) with [mpv](https://mpv.io/), as they are. Nothing is converted.

- Open a video in the viewer. If the built-in player cannot play it, mpv takes over automatically. There is nothing else to do.
- The viewer's own controls work as usual (the seek bar, play and pause, volume, loop, keyboard shortcuts and [pick mode](/en/guide/viewer#frame-picker)).
- You can also have every video played with mpv, not only the formats the app cannot play.

| Setting | What it does | Default |
|------|------|------|
| Videos played with mpv | "Only formats the app cannot play" or "All videos" | Only formats the app cannot play |
| Decode on the GPU | Turn off to decode on the CPU only. Try this if the picture is corrupted | On |

**Good to know**

- Windows only. The mpv library (about 50 MB) is included in the extension, so nothing else needs to be installed.
- Subtitle files must be UTF-8.
- Videos on the web and files inside archives are not handled.
- It works in the viewer. Players inside skins, the hover preview in the list and the preview in the right panel are not affected.
- mpv's own on-screen controls, key bindings, configuration files and scripts are turned off. The viewer handles all input.

## Duplicate Finder {#dup-finder}

`dup-finder` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-dup-finder)

Finds files in your library whose contents are identical, and lists them one group per row in a tab of their own. Pick the copy to keep and move the others to the trash. It compares file contents, not names, so files with different names are grouped if their contents match.

1. Click "Duplicate files" in the icon bar to open the tab.
2. Choose the sources to search under "Sources" (all by default), and press "Start search". Progress is also shown in the notification center, and "Stop" cancels the search.
3. Each group is shown as "size × number of files". Click a file to select it and show it in the right panel. Double-click it to open the viewer.
4. With a file selected, you can do the following.

| Button | What happens |
|------|------|
| Keep this, trash the others | Moves the other files in the group to the trash |
| Move to trash | Moves the selected file to the trash |
| Open in viewer | Opens the file in the viewer |
| Move this group to trash (at the top of each group) | Moves every file in the group to the trash |

- The results are kept, so the next time you open the tab you continue from where you left off. After the first search, the button reads "Search again". Only files that are new or have changed since the last search are read again, so it finishes faster.
- Check "Delete permanently (skip the trash; cannot be undone)" to delete files instead of moving them to the trash.
- Files inside archives are not compared one by one. Duplicates are found per archive file.

<Shots dir="/screenshots/features/" :items="[{ src: 'dup-finder.webp', label: 'The Duplicate files tab' }]" />

## Quick Flag {#quick-flag}

`quick-flag` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-quick-flag)

Adds one-click buttons to mark items as positive or negative, separate from the star rating. Handy for sorting through large batches of AI-generated images.

- 👍 Pick and 👎 Reject buttons appear in a corner of the preview in the right panel and of the viewer. Click one to set the flag, and click the same button again to clear it.
- Flagged items can be found with `eval:positive` and `eval:negative` (in the search suggestions, `eval:` is under `ext:`).
- The flag is separate from the star rating. Changing one does not change the other.

| Setting | What it controls | Default |
|------|------|------|
| Position | The corner of the preview where the buttons appear | Bottom right |
| Show in the viewer too | Shows the buttons in the viewer as well | On |
| Show the positive button / Show the negative button | Whether each button is shown | On |
| Positive label / Negative label | The button's text (leave blank to show only the icon) | `Pick` / `Reject` |
| Positive icon / Negative icon | The button's icon (1–2 emoji) | 👍 / 👎 |

<!-- shot: quick-flag.webp — The Quick Flag buttons in a corner of the preview in the right panel -->

## Sidecar Thumbnail {#sidecar-thumb}

`sidecar-thumb` · JS · Coming soon

::: info Not available yet
This extension is still in development. Once it is published, it will appear under "Browse" in the Extensions panel.
:::

Uses an image that sits next to a video and has the same name (`movie.jpg` for `movie.mp4`) as that video's thumbnail. For libraries where each video already has a cover image.

- When WhiteCanvas makes a video's thumbnail, it looks in the same folder for an image and uses it instead of a frame from the video. Videos with no image get their thumbnail from the video as usual.
- The image does not have to be imported. It is used even if you keep it out of the list with the source's [exclude patterns](/en/guide/library#exclude-patterns) (for example `*.jpg`).
- For `movie.mp4`, it looks in this order:
  1. An image with the same name: `movie.jpg`, `.jpeg`, `.png`, `.webp`, `.gif`, `.bmp`, `.avif`, `.tbn`
  2. The name plus a suffix from the settings: `movie-poster.jpg`, `movie-thumb.jpg`
  3. A folder image from the settings (off by default): `poster.jpg`, `folder.jpg`
- **For videos already in the library**, select them, right-click, and choose "Regenerate" → "Regenerate thumbnail". Do the same **when you add or replace an image later** (it is not picked up automatically).
- Thumbnails set this way are kept when you use "Regenerate all at the current size and quality" in the settings.
- A thumbnail you picked yourself (a scene or an image) stays until you regenerate that video.
- An image that cannot be read is skipped and the next candidate is tried. If none can be used, the thumbnail is made from the video.

| Setting | What it controls | Default |
|------|------|------|
| Suffixes after the name | Text that follows the video's name, comma-separated. Tried in order when there is no image with the same name. Leave blank to use only images with the same name | `-poster, -thumb` |
| Folder image names | Image names (without extension, e.g. `poster, folder`) to use for every video in the folder when a video has no image of its own. Suits one title per folder | (blank) |

## Niconico Adapter {#niconico-adapter}

`niconico.adapter` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-niconico.adapter)

Recognizes Niconico Douga links (`nicovideo.jp` and `nico.ms`) registered as web bookmarks, shows the Niconico Douga icon on them and marks them as videos. It fetches the view count and shows it in the right panel, and lets you find the bookmarks with `site:ニコニコ動画`.

- The "View count" setting chooses how the view count is shown: all digits (23,132,768 views) or short (23M views). The default is all digits.
- To update the details, use "Refresh info" in the right panel or "Refresh Metadata" in the right-click menu.
- It needs the core "Web ブックマーク登録" (Web bookmark registration) extension. In the Extension panel, it is listed under that extension.

## Vimeo Adapter {#vimeo-adapter}

`vimeo.adapter` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-vimeo.adapter)

Recognizes Vimeo links registered as web bookmarks, shows the Vimeo icon on them and marks them as videos. You can then find them with `site:Vimeo`. To update the details, use "Refresh info" in the right panel or "Refresh Metadata" in the right-click menu (the site name, title and thumbnail). It needs the core "Web ブックマーク登録" (Web bookmark registration) extension.

## WhiteCanvas DevTools {#devtools}

`devtools` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-devtools)

Development tools for people who write extensions and skins. See [Development extensions](/en/develop/dev-extensions) for how to use them.

## Skins {#skins}

Skins change the look and layout. How to apply one, and what each can do, is in [Using skins](/en/guide/extensions#skins).

| Display name | ID | Good for | GitHub |
|------|------|------|------|
| CoverFlow | `skin-coverflow` | Looking through images and videos one at a time | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-skin-coverflow) |
| Cinema | `skin-cinema` | Videos | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-skin-cinema) |
| Archive Shelf | `skin-archive` | Archives such as comics, and images | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-skin-archive) |
