# Thumbnails and previews {#thumbnails}

How thumbnails are made, the queue monitor, generation load, the cache, and video previews (sprites and contact sheets).

[[toc]]

- **Automatic generation**: Thumbnails for images, videos and archives are generated in parallel in the background. How hard this works your PC is chosen with "[Generation load](#generation-load)" in Settings → Performance.
- **Size and quality**: Set with "Normal thumbnail size" (480 px by default) and "Thumbnail quality" (Smaller / Standard / Sharper / Custom; Standard by default) in Settings → Thumbnails & previews. Higher quality looks better but makes the files larger. Changes apply to thumbnails created from then on.
- **Regenerating everything**: After changing the size or quality, to apply it to existing thumbnails too, click "Regenerate" next to "**Regenerate all at the current size and quality**" in the same section.
  - Thumbnails already made at the current size and quality are skipped (the confirmation shows how many will be regenerated and how many skipped).
  - The old thumbnails keep showing while they are regenerated (the list doesn't go blank). You can follow the progress in the queue monitor.
  - Custom thumbnails you picked yourself stay as they are. Whether images inside archives are regenerated too is chosen with a check box in the confirmation.
- **Waiting for a thumbnail**: Files that don't have a thumbnail yet show an icon for their type and their file name.
- **Archive covers**: An archive uses its first image as its cover.
- **Custom thumbnails**: Use "Set custom thumbnail" in the context menu to replace a thumbnail. For videos, choose "**Pick while playing (thumbnail & contact sheet)**" (pick the position while the video plays in the viewer; see [Pick mode](./viewer#frame-picker)) or "Choose an image"; for archives, pick a page inside. "Regenerate" → "Regenerate thumbnail" in the context menu goes back to the automatic thumbnail.
- **Using an image with the same name as a video**: In libraries where `movie.jpg` sits next to `movie.mp4`, install the [Sidecar Thumbnail](/en/official-extensions#sidecar-thumb) extension and that image becomes the video's thumbnail. To keep the images out of the list, exclude them with the source's [exclude patterns](./library#exclude-patterns).
- **Contact sheets**: A grid of frames is generated for each video and shown in the right panel. Click a frame to preview 5 seconds from that point, or double-click it to start playback there ([Video previews](#video-previews)).
- **Seek-bar previews**: Hovering over a video's seek bar shows the frame at that position (from a pre-generated sprite image). Sprites take a while to create, so by default they are not created automatically on import. Create them with "Regenerate Sprite" in the context menu, or turn on "Auto-generate sprites" under Settings → Thumbnails & previews. The frame density (Fine, Normal or Coarse) can be chosen in the Sprite Video settings; coarser is faster to create ([Video previews](#video-previews)).
- **Queue monitor**: See the progress and errors of thumbnail, sprite and contact-sheet generation, and pause or resume it. Open it with the list icon at the bottom right of the window (status bar); the icon shows a dot while work is in progress ([Queue monitor](#queue-monitor)).
- **Failures and retrying**: Files that failed to generate are not retried automatically (they are regenerated only when the file changes or when you retry by hand). The "Errors" tab of the queue monitor shows why each one failed, and "Retry" or "Retry all" generates them again. Retried items are processed first.
- **Videos that are slow to open**: Videos that take a long time just to open, such as MP4 files whose contents are split into many small pieces, are regenerated one at a time with more time after they time out (marked "Retry" in the queue monitor).

<Shots :items="[{ src: '/screenshots/features/settings-thumbnail.webp', label: 'Settings → Thumbnails & previews' }]" />

<Shots dir="/screenshots/features/" :items="[{ src: 'thumb-queue.webp', label: 'Queue monitor (Progress)', mark: [21.8, 20, 56.3, 60] }]" />

## Queue monitor {#queue-monitor}

The queue monitor has two tabs: "Progress" and "Errors".

**Progress**

- Thumbnails, sprites and contact sheets each show their state (Working / Paused / Stopped at limit / Waiting / Nothing queued), a bar for this run ("N of M done"), the speed (~N/min) and a rough time left. "This run" means from when work starts with nothing queued until the queue is empty again.
- Each has "Pause" and "Resume", and there are "**Pause all**" and "Resume all" for everything.
- Below, "**In progress**" (the files being made now) and "**Up next**" (the first 50 in the queue, and "N more") are shown.
- Click "Errors N" to jump to the errors of that kind.
- Progress of [bulk operations](./browsing#bulk-operations) is shown here too.

**Errors**

- Switch the kind at the top (All / Thumb / Sprite / Contact Sheet). The counts are the number of files that are still failing.
- Failures are **grouped by reason**. Each group has "Retry" and "Ignore"; open it to see one row per file (file name and path, the error, and the date).
- Click the path on a row to open that folder in Explorer. The error message can be copied.
- Items set to "**Ignore**" leave the list. You can see them under "Ignored (N)" and put them back with "Restore". Ignored items are still regenerated if the file changes.
- You can also find failed and ignored items with a search (`queue:failed`, `queue:ignored`, or one kind only such as `queue:sprite-failed`; see [Search syntax](./browsing#search-syntax)).
- At the bottom, "Not errors:" shows the number of password-protected archives and archives with no images. Click it to filter the list to those archives.

<!-- shot: queue-errors.webp — the "Errors" tab of the queue monitor (one reason group open, "Not errors" at the bottom) -->

## Generation load {#generation-load}

Choose how much of your PC is used when creating thumbnails, sprites and contact sheets. Pick a preset under "Generation load" in Settings → Performance. Changes apply as soon as they are saved.

| Preset | What it does |
|------|------|
| **Low** (default) | Other work stays smooth while generating. Also choose this on a low-spec PC |
| **Balanced** | Balances load and speed |
| **High** | Faster, but your whole PC may feel slow while generating |
| **Custom** | Choose the options below yourself |

Click "Show details" to see four options (they are open from the start with Custom). Changing an option switches the preset to Custom.

| Option | What it does |
|------|------|
| Files at a time | How many files are processed at the same time |
| Video decoding | Whether to use the GPU when extracting frames from videos (Auto / CPU). Using the GPU lowers the CPU load |
| ffmpeg threads | Threads used by each ffmpeg process that extracts video frames |
| Priority | "Lower" lets the app and other programs respond first while generating (Lower / Normal) |

<Shots :items="[{ src: '/screenshots/features/settings-performance.webp', label: 'Settings → Performance' }]" />

## Video previews (contact sheets and sprites) {#video-previews}

Besides the thumbnail, two kinds of preview images can be created for a video. Neither changes the original video; both are stored as cache ([Thumbnail cache](#thumbnail-cache)).

| | Contact sheet | Sprite |
|------|------|------|
| What it is | Frames taken at even intervals across the video | A bundle of small frames taken at short intervals, for the seek bar |
| Where it appears | "Contact sheet" in the right panel (click a frame to loop 5 seconds from there, muted, in the preview area; double-click to play from there in the viewer), hover previews in the list (when set to "Cycle contact sheet"), and the detail view of the Cinema skin and CoverFlow | The preview shown when you hover over the seek bar in the viewer, and hover previews in the list (when set to "Scrub") |
| Default | Not created automatically | Not created automatically |
| Turning automatic creation on or off | "Auto-generate contact sheets" in Settings → Thumbnails & previews | "Auto-generate sprites" in Settings → Thumbnails & previews |
| Creating one for a single video | Right-click → Regenerate → "Regenerate Contact Sheet" | Right-click → Regenerate → "Regenerate Sprite" |

- **How they are created**: With automatic creation on, they keep being created in the background as videos are imported. This is heavy work using ffmpeg, so videos are processed one at a time, starting once a video has its thumbnail. With a large library, or videos on an HDD or NAS, it takes a long time for all of them to be ready. You can see the progress, and pause it, in the queue monitor.
- **Sprites take the longest**: A sprite has many frames, so it takes the most time. The Sprite Video setting "Frame density" offers Fine, Normal (default) and Coarse. As a rough guide, a 134-second video took about 7 seconds at Fine, about 4 at Normal and about 2 at Coarse (it depends on your PC and disk).
- **Picking the contact sheet frames yourself**: By default, contact sheet frames are taken at even intervals. In [Pick mode](./viewer#frame-picker) you can choose the positions of 1–12 frames yourself. The positions you pick are kept even when you use "Regenerate Contact Sheet".
- **Where it sits in the right panel**: The contact sheet appears right below the preview in the right panel.
- **Finding videos without them**: Search for `sheet:none` or `sprite:none` to find videos that don't have one yet (for example `type:video sheet:none`; use `has` for the ones that do). Select them all and use right-click → Regenerate to create them.
- **When they are ready**: A badge appears at the bottom right of the preview in the right panel (you can hide it in the Sprite Video and Video Contact Sheet settings). The order of the badges and the corner they appear in can be changed with "Preview badge order" in Settings → Display.

<Shots dir="/screenshots/features/" :items="[{ src: 'video-contact-sheet.webp', label: 'Contact sheet in the right panel', mark: [80, 38, 19.5, 9.5], focus: [52, 12, 48, 60] }, { src: 'video-sprite.webp', label: 'Seek-bar preview (sprite)', mark: [36, 81, 12, 13.5], focus: [20, 50, 50, 50] }]" />

## Thumbnail cache {#thumbnail-cache}

Generated thumbnails, sprites and contact sheets are saved as a cache. You can configure it in Settings → Thumbnails & previews.

- **Cache limit**: There is no limit by default. If you set a limit (in GB), generation of new thumbnails, sprites and contact sheets stops when the cache reaches it. Old cache files are never deleted automatically. Generation resumes when you raise the limit, clear it (no limit), or the cache shrinks and there is room again (with a limit set, nothing is generated at startup until the cache size has been measured). While generation is stopped, you are told through a notification, the status bar and the queue monitor.
- **Cache location**: By default the cache is stored in the `media-cache` folder inside the profile. If you choose a folder, a separate folder is created inside it for each profile, so several profiles can point to the same folder without mixing. Renaming the profile keeps using the same cache, and deleting the profile deletes its cache too. A new location takes effect after restarting the app. Existing cache files are not moved, so thumbnails are regenerated after the restart.
- **Cache breakdown**: Shows the size and number of files for each kind (Thumbnails / App temporary files / each extension). "**Delete all**" deletes one kind. Deleted files are recreated when viewed or by the generation queues (sprites and contact sheets with automatic creation off are recreated from the context menu). Thumbnails can't be deleted here (to rebuild them, use "Regenerate all at the current size and quality").
- **Cleaned up automatically**: The cache of files that leave the library — through permanent deletion, removing a source and so on — is deleted automatically in the background. Uninstalling an extension also deletes the cache it created.
