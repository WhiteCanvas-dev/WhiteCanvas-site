# Official Extensions

The official extensions and skins that are not bundled with WhiteCanvas. Except for the ones marked "Coming soon", you can install them from **Browse** in the Extension panel ([Install from the index](/en/guide/extensions#browse)). For the ones that ship with the app, see [Bundled Extensions](/en/bundled-extensions).

[[toc]]

## List

| Display name | ID | Runtime | What it does | GitHub |
|------|------|------|------|------|
| [Remote Viewer](#remote-viewer) | `remote-viewer` | Hybrid | View your library from a browser on a phone, tablet or another PC | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-remote-viewer) |
| [Video Converter](#video-convert) | `video-convert` | JS | Find videos that cannot be played and convert them to MP4 | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-video-convert) |
| [Video Player Extension (mpv)](#player-mpv) | `player-mpv` | Native | Play videos in formats the app cannot play, and sharpen them with GPU super resolution or upscalers while playing | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-player-mpv) |
| [AI Video Enhance](#video-enhance) | `video-enhance` | Hybrid | Make a sharper copy of a video with AI | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-video-enhance) |
| [Duplicate Finder](#dup-finder) | `dup-finder` | JS | Find files with identical contents or nearly identical names and clean them up | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-dup-finder) |
| [Quick Flag](#quick-flag) | `quick-flag` | JS | Mark items with one button, separately from the stars | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-quick-flag) |
| [Sidecar Thumbnail](#sidecar-thumb) | `sidecar-thumb` | JS | Use an image with the same name as a video as that video's thumbnail | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-sidecar-thumb) |
| [Folder Tagger](#folder-tagger) | `folder-tagger` | JS | Pick folders and tag everything inside them at once | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-folder-tagger) |
| [Scene Bookmark](#scene-bookmark) | `scene-bookmark` | JS | Bookmark your favorite scenes in a video with a name and open them from that point later | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-scene-bookmark) |
| [Labels](#labels) | `labels` | JS | Make your own labels with choices, such as watch status, and give one to each item | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-labels) |
| [Search by Reading (Kana / Romaji)](#reading-search) | `reading-search` | Hybrid | Search Japanese names, folder names and tags by hiragana, katakana or romaji | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-reading-search) |
| [WhiteBrowser Import](#wb-import) | `wb-import` | Hybrid | Bring tags and stars over from a WhiteBrowser database (.wb) | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-wb-import) |
| [Web Bookmark Pack](#web-bookmark-pack) | `web-bookmark-pack` | Pack | Install six video-site adapters at once | [Source](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/extras/web-bookmark-pack) |
| [Niconico Adapter](#niconico-adapter) | `niconico.adapter` | JS | Add details to Niconico Douga web bookmarks | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-niconico.adapter) |
| [Vimeo Adapter](#vimeo-adapter) | `vimeo.adapter` | JS | Add details to Vimeo web bookmarks | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-vimeo.adapter) |
| [Netflix Adapter](#netflix-adapter) | `netflix.adapter` | JS | Add title details to Netflix web bookmarks | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-netflix.adapter) |
| [Prime Video Adapter](#primevideo-adapter) | `primevideo.adapter` | JS | Add title details to Prime Video web bookmarks | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-primevideo.adapter) |
| [TikTok Adapter](#tiktok-adapter) | `tiktok.adapter` | JS | Add post details to TikTok web bookmarks | Coming soon |
| [Twitch Adapter](#twitch-adapter) | `twitch.adapter` | JS | Add details to Twitch channel, video and clip bookmarks | Coming soon |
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
- To watch a video as it is without converting it, use [Video Player Extension (mpv)](#player-mpv) ([Videos that cannot be played](/en/guide/viewer#unplayable-videos)).

<Shots :items="[{ src: '/screenshots/features/video-convert.webp', label: 'Convert to MP4' }]" />
<!-- shot: video-convert-check.webp — The "Check" screen of Video Converter (playing a converted file) -->

## Video Player Extension (mpv) {#player-mpv}

`player-mpv` · Native · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-player-mpv)

Extends video playback in the viewer with [mpv](https://mpv.io/). It plays videos that WhiteCanvas cannot play by itself (wmv, flv, avi, MP4 files that are MPEG-TS inside, and so on) as they are, and can sharpen rough old videos with GPU super resolution or upscalers while they play. Nothing is converted either way.

- Open a video in the viewer. If the built-in player cannot play it, mpv takes over automatically. There is nothing else to do.
- The viewer's own controls work as usual (the seek bar, play and pause, volume, loop, keyboard shortcuts and [pick mode](/en/guide/viewer#frame-picker)).
- You can also have every video played with mpv, not only the formats the app cannot play.
- **Super resolution**: enlarges videos smaller than the screen up to the screen height (at most 4×) with the GPU video processor (NVIDIA RTX Video Super Resolution / Intel Video Super Resolution) while making them sharper. For NVIDIA, turn on "Super Resolution" under Video in the NVIDIA App.
- **Upscaler**: sharpens anime and drawings more visibly with mpv shaders. Anime4K (HQ / Fast) and ArtCNN are included. You can add any mpv shader (`.glsl`), such as one for live action, with "Browse…" next to "Upscaler to use".
- Both can also be switched with buttons on the viewer's video bar while playing (the setting is saved too). One of the two is usually enough (the upscaler for anime and drawings, super resolution for live action).

| Setting | What it does | Default |
|------|------|------|
| Videos played with mpv | "Only formats the app cannot play" or "All videos" | Only formats the app cannot play |
| Decode on the GPU | Turn off to decode on the CPU only. Try this if the picture is corrupted | On |
| Super resolution (upscaling) | Enlarges and sharpens with the GPU video processor | Off |
| Super resolution method | NVIDIA or Intel | NVIDIA |
| Upscaler | Enlarges and sharpens with GPU shaders | Off |
| Upscaler to use | Anime4K (HQ), Anime4K (Fast), ArtCNN, and any you added with "Browse…" | Anime4K (HQ) |

**Good to know**

- Super resolution and the upscaler only apply to videos played with mpv. With the default "Only formats the app cannot play", ordinary MP4 files are not affected. Choose "All videos" to apply them to MP4 too.
- A shader is compiled for your GPU the first time it is used, so the picture takes a moment to appear (it is quick from then on). Shaders with a very large single pass (such as ArtCNN C4F32) cannot be added.
- Windows only. The mpv library (about 50 MB) is included in the extension, so nothing else needs to be installed.
- Subtitle files must be UTF-8.
- Videos on the web and files inside archives are not handled.
- It works in the viewer. Players inside skins, the hover preview in the list and the preview in the right panel are not affected.
- mpv's own on-screen controls, key bindings, configuration files and scripts are turned off. The viewer handles all input.

## AI Video Enhance {#video-enhance}

`video-enhance` · Hybrid · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-video-enhance)

Makes a sharper copy of a video with AI. It supports upscaling and denoising for anime and live action (Real-ESRGAN) and frame interpolation (RIFE). The original file does not change until you choose to replace it. Unlike [Video Player Extension (mpv)](#player-mpv), which sharpens while playing, it takes its time and writes a new file.

- Right-click videos and choose "Send to AI Video Enhance" to add them to the queue, then press "Start" on the "AI Video Enhance" page in the icon bar. Videos are processed one at a time in the background. If you pause, it continues from where it stopped.
- Choose how to enhance (upscaling model, maximum output height, frame interpolation) under "Current settings" on the left. "Anime" and "Live action" presets are included, and you can save your own.
- "10-second preview" lets you check the effect and the time before processing the whole video.
- When it is done, "Compare" plays the original and the result side by side. Then choose "Replace" (the original goes to the trash; tags, rating and notes are kept), "Save as copy" or "Discard".
- It uses the GPU (DirectML; on NVIDIA GPUs, TensorRT is faster). The time depends heavily on the GPU and the video: on an RTX 4070 SUPER, one minute of 360p video takes about 4–8 minutes.
- The models and ONNX Runtime are downloaded from their publishers the first time they are used (about 40 MB and up). The TensorRT set (about 1.3 GB) is downloaded only if you choose it.

<Shots :items="[{ src: '/screenshots/features/video-enhance-compare.webp', label: 'Compare (old color film)', mark: [7, 30, 86, 41] }, { src: '/screenshots/features/video-enhance-compare-bw.webp', label: 'Compare (old black-and-white film)', mark: [7, 30, 86, 41] }]" />

## Duplicate Finder {#dup-finder}

`dup-finder` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-dup-finder)

Finds files in your library whose contents are identical, and files whose names are nearly the same, and lists them one group per row in a tab of their own. Pick the copy to keep and move the others to the trash. "Same content" compares file contents, not names, so files with different names are grouped if their contents match. Each file shows its size, resolution, length, modified date and folder underneath.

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

**Files with similar names**

Switch to "Similar names" at the top and press "Start search" to group files whose contents differ but whose names are nearly the same (for example `[test]Sample File.zip` and `[file][test]Sample File.rar`). "Types" chooses archives, videos and images (archives and videos by default).

- The extension, brackets (`[]`, `()`, `【】` and so on) with their contents, and symbols are removed from the name, full-width and half-width characters and upper and lower case are unified, and files whose remaining names match are grouped.
- Names with fewer than 4 non-digit characters (numbered files such as `001.jpg`) are not compared.
- If a group turns out to be different works, press "**Not duplicates**" at the top of the group and it will not be shown again. It reappears if a new file with the same name joins it.

<Shots dir="/screenshots/features/" :items="[{ src: 'dup-finder.webp', label: 'The Duplicate files tab' }, { src: 'dup-finder-names.webp', label: 'Similar names' }]" />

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

<Shots :items="[{ src: '/screenshots/features/quick-flag.webp', label: 'Pick / Reject on the preview', ratio: 0.556 }]" />

## Sidecar Thumbnail {#sidecar-thumb}

`sidecar-thumb` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-sidecar-thumb)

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

**If you don't want the cover images in the list**, keep them out with the source's exclude patterns. They are still used for thumbnails.

1. Open the source's settings under Settings → Sources.
2. Write the patterns in "Exclude patterns", one per line: `*.jpg` for every jpg in that source, or something like `D:\video\**\*.jpg` for just one folder and below. The number of imported files that match is shown under the box.
3. Save. If a pattern matches images that are already imported, WhiteCanvas asks what to do with their records. Check "**Delete the matching records**" to remove them from the list (their tags, ratings and memos are deleted too; the files are kept).

Check the number of matches before saving, so that you don't exclude images you want to keep, such as photos. The rules for writing patterns are in [Exclude patterns](/en/guide/library#exclude-patterns).

| Setting | What it controls | Default |
|------|------|------|
| Suffixes after the name | Text that follows the video's name, comma-separated. Tried in order when there is no image with the same name. Leave blank to use only images with the same name | `-poster, -thumb` |
| Folder image names | Image names (without extension, e.g. `poster, folder`) to use for every video in the folder when a video has no image of its own. Suits one title per folder | (blank) |

## Folder Tagger {#folder-tagger}

`folder-tagger` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-folder-tagger)

Pick folders and tag everything inside them at once. Save the folders and tags as a named "condition" and apply it again whenever you like.

- Open the tab with "Folder Tagger" in the icon bar and check folders in the tree on the left (uncheck a folder inside to exclude it; "This folder only" is also available).
- Enter tags (several, `parent/child`, and new ones are created) and press "Apply". You see the folder tree and the tags each folder will get before adding them. Even tens of thousands of items finish quickly.
- The "Folder name" menu turns folder names into tags (the folder the file is in, n levels up, or n levels down from the checked folder). For example, type `Author/` and choose "1 down" to create a tag for each author's name under the parent tag "Author".
- Images inside expanded archives are included. Tags added this way are treated like tags you add by hand.

<Shots :items="[{ src: '/screenshots/features/folder-tagger.webp', label: 'Folder Tagger' }]" />

## Scene Bookmark {#scene-bookmark}

`scene-bookmark` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-scene-bookmark)

Bookmark your favorite scenes in a video with a name, and open them from that point later. Requires WhiteCanvas 0.1.6 or later.

- While playing in the viewer, right-click and choose "Bookmark this scene", then type a name (left empty, the time becomes the name). You can also right-click a frame of the contact sheet in the right panel to bookmark that time.
- "Scene Bookmark" in the icon column on the left opens the list page. Switch between "Thumbnails" and "List"; each entry shows the scene picture, name and time, plus the video's file name, length, resolution, folder and more. Click one to open the video from that time (if you set a default app for the extension, the time is passed to it).
- Marks appear on the viewer's seek bar. Click a mark to jump to that scene.
- Find videos with bookmarks with `scene:has` (and without with `scene:none`).
- Bookmarks are kept in the library's records; nothing is written to the video files. Up to 200 per video.

## Labels {#labels}

`labels` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-labels)

Make your own labels such as "Watch status" with their own choices (unwatched, in progress, watched and so on), and give each item one choice per label. Separate from star ratings and Quick Flag.

- Right-click an item and choose "Edit labels…" to make labels and choices (up to 10 labels, and up to 10 choices per label). Choices can have a color and a mark (a symbol such as ○ ● or an emoji). "Add sample (Watch status)" adds a label with unwatched, in progress and watched.
- Give each item one choice per label, from the label's name in the context menu or in the "Labels" section of the right panel. Select several items and right-click to set them all at once.
- Labels you set show as badges in the corner of the right panel's preview and the viewer.
- Filter with `label:Watched`. If two labels have a choice with the same name, write `label:Watch status/Watched`.
- Nothing changes labels automatically. You set and clear them by hand.

| Setting | What it does | Default |
|------|------|------|
| Badge position | The corner of the preview to show badges in | Top left |
| Show badges in the viewer too | Also show badges in the viewer | On |

## Search by Reading (Kana / Romaji) {#reading-search}

`reading-search` · Hybrid · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-reading-search)

Lets you search names, folder names and tags written in Japanese by their reading: hiragana, katakana or romaji. "neko" finds "猫の一日". Requires WhiteCanvas 0.1.6 or later (Windows only).

- After installing, open Settings → Extensions → "Search by Reading" and press "Download dictionary". The reading dictionary (about 10 MB, about 47 MB unpacked) is downloaded and readings are made for all media. The dictionary is not bundled; it comes from the [lindera releases](https://github.com/lindera/lindera/releases/tag/v7.4.2) on GitHub and is checked with SHA-256 before use.
- Readings are stored in four forms: hiragana, katakana, Hepburn (`shi`, `chi`, `tsu`) and Kunrei (`si`, `ti`, `tu`). The long vowel mark "ー" matches both doubled (`raamen`) and short (`ramen`) spellings.
- Readings are updated when files are imported, renamed or tagged. Making readings for everything takes a few minutes for 280,000 items (you can keep using the app).
- Readings come from the dictionary, so names of people and new words may get a different reading. The library database grows by the readings, and removing the extension removes them.

## WhiteBrowser Import {#wb-import}

`wb-import` · Hybrid · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-wb-import)

Brings tags and stars over from a WhiteBrowser database (`.wb`) into WhiteCanvas. Nothing needs to be exported from WhiteBrowser, and the `.wb` file is only read, never changed. Requires WhiteCanvas 0.1.6 or later (Windows only).

- "Import from WhiteBrowser" in the icon panel opens a tab. Choose the `.wb` file with "Browse…".
- Before anything is written, you see how many files matched, which did not (with the reason, and you can copy the list), the tags to add and how many have stars. "View the list" shows each item's file name, path, tags to add and rating (now → after).
- Files are matched by full path, and if none, by file name when exactly one item in the library has that name (for files whose drive letter or folder changed). Add the folders with those files as sources in WhiteCanvas first.
- Tags are only added; existing tags are kept. Stars (the tags "★" to "★★★★★") become ratings 1 to 5, written only to items without a rating in WhiteCanvas (check the box to overwrite existing ratings too).
- Tens of thousands of items can be imported, with progress, and you can stop it partway.

## Web Bookmark Pack {#web-bookmark-pack}

`web-bookmark-pack` · Pack · [Source](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/extras/web-bookmark-pack)

A [pack](/en/guide/extensions#packs) that installs the web bookmark adapters together. Once installed, bookmarking a page on each site adds a name, thumbnail and title details.

| Display name | ID | Site |
|------|------|------|
| [YouTube Adapter](/en/bundled-extensions#youtube-adapter) | `youtube.adapter` | youtube.com, youtu.be |
| [Niconico Adapter](#niconico-adapter) | `niconico.adapter` | nicovideo.jp, nico.ms |
| [N Anime Adapter](#nanime-adapter) | `nanime.adapter` | Title pages on anime.nicovideo.jp |
| [Vimeo Adapter](#vimeo-adapter) | `vimeo.adapter` | vimeo.com |
| [Netflix Adapter](#netflix-adapter) | `netflix.adapter` | netflix.com |
| [Prime Video Adapter](#primevideo-adapter) | `primevideo.adapter` | primevideo.com, and video pages on amazon.co.jp / amazon.com |

- Each adapter inside can be updated, disabled and removed on its own. When you remove the pack, you can remove them all together.
- YouTube Adapter is bundled with the app. If it is already installed, the pack updates it only when the pack's version is newer.
- N Anime Adapter is available only through this pack.

### N Anime Adapter {#nanime-adapter}

`nanime.adapter` · JS · Included in Web Bookmark Pack

Recognizes bookmarks of title pages on N Anime (`anime.nicovideo.jp`), shows the N Anime icon on them, trims the name in the list to the title, and shows the season, cast and introduction in the right panel. You can find them with `site:Nアニメ`. Episode videos (`nicovideo.jp/watch/…`) are handled by Niconico Adapter.

## Niconico Adapter {#niconico-adapter}

`niconico.adapter` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-niconico.adapter)

Recognizes Niconico Douga links (`nicovideo.jp` and `nico.ms`) registered as web bookmarks, shows the Niconico Douga icon on them and marks them as videos. It fetches the view count and shows it in the right panel, and lets you find the bookmarks with `site:ニコニコ動画`.

- The "View count" setting chooses how the view count is shown: all digits (23,132,768 views) or short (23M views). The default is all digits.
- To update the details, use "Refresh info" in the right panel or "Refresh Metadata" in the right-click menu.
- It needs the core "Web Bookmarks" extension. In the Extension panel, it is listed under that extension.

## Vimeo Adapter {#vimeo-adapter}

`vimeo.adapter` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-vimeo.adapter)

Recognizes Vimeo links registered as web bookmarks (including embed links and videos inside channels and showcases), shows the Vimeo icon on them and marks them as videos. It shows the title, uploader, upload date and description in the right panel, and uses the title as the bookmark's name. You can then find them with `site:Vimeo`. To update the details, use "Refresh info" in the right panel or "Refresh Metadata" in the right-click menu. No account or key is needed. It needs the core "Web Bookmarks" extension.

## Netflix Adapter {#netflix-adapter}

`netflix.adapter` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-netflix.adapter)

Recognizes Netflix title pages (`netflix.com/title/…`) registered as web bookmarks and shows the Netflix icon on them. It shows the title, year, rating, genres, number of seasons, cast, director and synopsis in the right panel, and lets you search with `site:Netflix` or by title, cast and synopsis. Details are stored in the page's language. Playback pages (`netflix.com/watch/…`) are not read. It needs the core "Web Bookmarks" extension.

## Prime Video Adapter {#primevideo-adapter}

`primevideo.adapter` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-primevideo.adapter)

Recognizes Prime Video title pages (`primevideo.com`, and video pages on `amazon.co.jp` / `amazon.com`) registered as web bookmarks and shows the Prime Video icon on them. It shows the title, year, rating, genres, cast, synopsis and more in the right panel, and lets you search with `site:Prime Video`. When Amazon refuses to let the app read a page, the right panel shows why and when to try again. It needs the core "Web Bookmarks" extension.

## TikTok Adapter {#tiktok-adapter}

`tiktok.adapter` · JS · Coming soon

::: info Not available yet
This extension is still in development. Once it is published, it will appear under "Browse" in the Extensions panel.
:::

Adds a name (the first line of the caption), the cover as the thumbnail and the length to TikTok posts registered as web bookmarks (short links, photo posts and embed links too), and shows the creator, post date, view count, likes and caption in the right panel. You can find them with `site:TikTok`. No account or key is needed. It reads data embedded in the post page, so it may stop working if TikTok changes its pages. It needs the core "Web Bookmarks" extension.

## Twitch Adapter {#twitch-adapter}

`twitch.adapter` · JS · Coming soon

::: info Not available yet
This extension is still in development. Once it is published, it will appear under "Browse" in the Extensions panel.
:::

Adds names, thumbnails and details to Twitch channels, videos (VODs) and clips registered as web bookmarks. You can find them with `site:Twitch`.

- Channels get their name, icon and description without a key.
- Videos and clips (title, thumbnail, channel, stream date, view count, length) come from the Twitch API, so you need **the Client ID and Client Secret of a Twitch application you create yourself**. Register an application in the [dev.twitch.tv Console](https://dev.twitch.tv/console/apps) and enter them in Twitch Adapter's settings. The keys are stored only on this PC (the Client Secret in the OS credential store) and are sent nowhere except the Twitch API.
- It needs the core "Web Bookmarks" extension.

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
