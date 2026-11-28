# Features

This page walks through what WhiteCanvas can do. The features under "[Bundled extension features](#bundled-extension-features)" near the end come from extensions bundled with the app (installed automatically on first launch, and removable). To add more, see [Installing Extensions](./extensions). For where everything is on screen, see the [Screen Guide](./screens).

[[toc]]

## Library and sources {#library-and-sources}

- **Register sources (watched folders)**: Add a folder of images or videos as a "source" and its files are imported into your library. Local drives, external drives and NAS shares all work. Files are never copied — WhiteCanvas only records their paths.
- **Per-source settings**: Each source has a display name, exclude patterns (one glob per line, e.g. `**/*.tmp`), automatic virtual expansion of archives, and a "NAS mtime trust mode" for NAS shares (the file list of a folder whose modification time hasn't changed is not read again. A folder's modification time only changes when files are added, deleted or renamed, so changes to a file's contents alone go unnoticed; in that case, rescan to check again).
- **Profiles**: Create multiple profiles, each with its own library, extensions, thumbnails and settings — for example, one for work and one for hobbies. Profiles can be open side by side in separate windows. From the person icon in the icon bar (the profile button), you can switch to another profile (the current window closes and the other profile opens), open one in a new window, or create a profile and switch to it. Deleting profiles and changing the default are done in Settings → Profile.
- **Merging sources**: When a folder you add contains an existing source (or sits inside one), you are asked "Merge into the new source?". If you choose "**Merge into the new source**", the tags, ratings, memos and viewing history of files from the old source carry over, because the same file records are attached to the new source (tags and ratings on individual images inside archives carry over too). Choosing "**Don't add (keep existing)**" changes nothing. For example, if `D:\Photos\2024` is a source and you later add `D:\Photos`, your 2024 organization stays and only the range grows.
- **Reordering sources**: In Settings → Sources, drag the handle at the left end of a row to reorder sources. The sources in the folder tree follow the same order.
- **When the drive letter changes**: Even if a drive letter changes (`X:` → `D:`) — because you plugged a USB drive back in or moved it to another PC, for example — WhiteCanvas recognizes the same drive and points the source at it automatically (a notification tells you when it does). Tags and ratings stay as they are.
  - This happens automatically only when exactly one place is found that is the same drive and contains the source folder. If two or more are found, nothing is changed and a notification tells you.
  - To change it by hand, open the source's settings in Settings → Sources and click "**Change drive location…**". The connected drives are listed with "Same drive" and "Source folder found" badges; pick one and click "**Change**". You can also enter a location such as `\\server\share` under "Other location". Files are not touched.
  - If a different drive is now at the recorded drive letter, WhiteCanvas does not read it and treats the source as not connected.
- **Moving the app folder**: If you move the WhiteCanvas folder to another location or drive, your library, settings and installed extensions keep working.
- **Work at startup**: When startup involves slow work, such as updating the database after an update, a small window shows what is being done, the progress and the elapsed time. The main window opens once everything is ready (the small window appears only if the preparation takes more than 1.5 seconds).

<!-- shot: source-relocate.webp — Settings → Sources, source settings open, after clicking "Change drive location…" (candidates with the "Same drive" and "Source folder found" badges) -->
<!-- shot: source-merge-dialog.webp — the "Merge into the new source?" dialog shown when adding a folder that overlaps an existing source -->
<!-- shot: startup-splash.webp — the small window at startup (while updating the database) -->
<Shots :items="[{ src: '/screenshots/features/settings-sources.webp', label: 'Settings → Sources' }, { src: '/screenshots/features/profile-menu.webp', label: 'Profile button menu', mark: [4, 68.4, 16.3, 23.5], focus: [0, 44, 50, 56] }]" />

<Shots dir="/screenshots/features/" :items="[{ src: '/screenshots/home/local.webp', label: 'Source settings', mark: [14, 10.5, 47, 40] }, { src: '/screenshots/home/files-stay.webp', label: 'Folder tree', mark: [3.7, 13.6, 19.1, 61.4], focus: [0, 4, 50, 80] }]" />

## Importing and file watching

- **Scanning**: Adding a source scans it and registers its files. You can rescan later from Settings or from the folder tree's context menu ("Rescan this source" / "Rescan this folder"). Choosing a folder checks only the files inside that folder again.
- **File watching**: While the app is running, files added, deleted, renamed or moved inside a source are picked up automatically. Changes made while the app was closed are picked up by the scan on the next launch.
- **Watcher errors**: If something goes wrong with file watching — for example, watching a folder could not be started — you are told in the notification center (once per launch for each kind of error). If a watched folder disappears and later comes back, it is watched again on the next rescan (including the scan at launch).
- **Follows moves and renames**: Moving or renaming a file within your sources keeps its tags and rating.
- **When you duplicate a file**: If you duplicate a file inside a source, its tags and rating stay with the original (they don't move to the copy). The copy is registered as a new file.
- **Images whose extension doesn't match the contents**: Images such as a `.png` that is actually a WebP get their thumbnail from the format of their contents.
- **Absent files**: A file that can no longer be found is not deleted from the library; it is marked as "absent" and comes back automatically when it reappears. If a whole drive is disconnected, that source is marked "root missing" as a unit. The "absent" button in the status bar lists these items and lets you remove the records you no longer need from the database (the files themselves are never touched). To keep absent files out of the list, turn off "Show absent files in grid view" in Settings → File management.

<!-- shot: absent-modal.webp — the list of absent files opened from the "absent" button in the status bar -->

## Browsing and tabs

- **View modes**: Switch between grid, fit and mosaic (masonry) layouts. **Right-click** a view-mode button to open a menu for the number of columns (grid and mosaic), the row height (fit) and the spacing.
- **Type filter**: All / Image / Video / Archive / Virtual (archive contents) / Web Bookmark / Other.
- **Sorting**: Sort by import date, path, filename, modified date or file size, ascending or descending. Paths and filenames are sorted in natural order, the same as Windows Explorer (`Vol 9` → `Vol 10` → `Vol 100`).
- **Random**: Choose "Random" in the sort menu to shuffle into a new order each time. While it is random, a "**Shuffle again**" button appears in place of the ascending/descending button. Each tab remembers its order, so it stays the same when you change the search or filters, and after restarting the app.
- **Hover previews**: Hovering over a video thumbnail plays 5 seconds from the thumbnail position, muted and looping (it starts after a short pause and stops as soon as you move away). Under "Hover preview" in Settings → Display, choose **Off / Preview (default) / Cycle contact sheet**. "Cycle contact sheet" steps through the frames of the video's contact sheet, if one has been created. For videos that can't be played in the list, the contact sheet is shown instead of the preview when there is one. This setting applies to skins' lists too.
- **Archive notes**: Password-protected archives show "Password protected" and archives with no images show "No images" (they are not treated as errors; filter them with [`thumb:`](#search-syntax)).
- **Built for large libraries**: Virtual scrolling and incremental loading keep scrolling smooth even with hundreds of thousands of items. In grid, fit and mosaic alike, you can grab the scroll bar and jump anywhere at once.
- **Tabs**: Open a tab per search and switch between them. Each tab can use a different skin.
- **URL tabs**: Right-click the "+" button in the tab bar and enter a URL to open a tool running on your machine (for example Stable Diffusion WebUI at `http://localhost:7860`) inside a tab.

<Shots dir="/screenshots/features/" :items="[{ src: 'view-grid.webp', label: 'Grid' }, { src: 'view-justified.webp', label: 'Fit' }, { src: 'view-masonry.webp', label: 'Masonry' }]" />

<!-- shot: hover-preview.webp — the mouse over a video cell in the list, with the preview playing -->
<Shots :items="[{ src: '/screenshots/features/settings-display.webp', label: 'Settings → Display' }]" />
<!-- shot: archive-notes.webp — "Password protected" and "No images" archive cells in the list -->
<Shots :items="[{ src: '/screenshots/features/sort-random.webp', label: 'Random order and “Shuffle again”' }]" />

### Selecting many items and bulk operations {#bulk-operations}

You can select many files and act on all of them at once.

**How to select**

| Action | What it does |
|------|------|
| Click | Select one item |
| `Ctrl` + click | Add or remove one item at a time |
| `Shift` + click | Select everything between the previous selection and this one (including items not loaded yet — everything in between is selected) |
| Check box at the top left of a thumbnail | Check it to select it |
| `Ctrl` + `A` | Check every item in the current results (instant even with over a hundred thousand items) |

**What you can do with a selection**

- Add or remove tags (the tag bar in the right panel, "Assign tags..." in the context menu)
- Set or clear the rating (the `1`–`5` and `0` keys)
- Move to trash or delete permanently (context menu, `Delete` / `Shift` + `Delete`)
- Move files
- Regenerate thumbnails and rescan
- "Restore", "Delete permanently" and "Empty trash" in the trash view
- Items that extensions add to the context menu

**Progress and "Stop"**

When an operation covers many items and takes more than a second, the bottom of the window (status bar) shows progress such as "Adding tags 12,000 / 160,000" and a "**Stop**" button. It also appears in the "Progress" tab of the queue monitor.

- Click "Stop" to stop there. Whatever was already done stays done (there is no undo).
- When you stop, a notification says "Stopped partway"; if some items could not be processed, it tells you how many.
- The trash window and the move-files dialog show the same progress.

<!-- shot: bulk-progress.webp — the status bar while adding tags to many selected items (progress and "Stop") -->

### Color themes {#color-themes}

Choose the colors of tabs without a skin (the default view). The tab bar, side panels, notifications and the viewer use these colors too. Tabs with a skin use that skin's own colors instead.

- **Dark**: Dark (default) / Graphite / Midnight
- **Light**: Paper / Snow / Mist
- **Custom**: Pick seven colors yourself — accent, three backgrounds, two text colors and border.

Choose a theme from "Default view" at the top of Settings → Skin, or in the details panel that opens when you click the "Default view" row in the skin section of the left panel. Changes apply immediately without restarting and are saved per profile.

<Shots :items="[{ src: '/screenshots/features/skin-panel.webp', label: 'Color theme of the default view', mark: [18.5, 13, 21.8, 40], focus: [0, 6, 50, 56] }]" />

<Shots dir="/screenshots/features/" :items="[{ src: 'theme-dark.webp', label: 'Dark' }, { src: 'theme-graphite.webp', label: 'Graphite' }, { src: 'theme-midnight.webp', label: 'Midnight' }, { src: 'theme-paper.webp', label: 'Paper' }, { src: 'theme-snow.webp', label: 'Snow' }, { src: 'theme-mist.webp', label: 'Mist' }]" />

### Icon bar {#icon-panel}

The column of icon buttons on the left edge of the window (folders, tags, web bookmark registration, trash and so on). Drag the buttons to reorder them.

- **Settings and profiles**: The gear at the bottom opens the Settings tab. The person icon above it (the profile button) switches profiles ([Profiles](#library-and-sources)).
- **Items that don't fit**: Items that don't fit in the window's height are collected under "…" at the bottom. They come back when you make the window taller.
- **Hide**: Right-click an item and choose "Hide from the icon bar" to remove it from the bar. Hidden items can still be opened from "Hidden items" under "…", and "Show" puts them back where they were.
- **Move next to the search bar**: Items that do something right away when clicked (web bookmark registration, trash and so on) can be placed as buttons to the right of the search bar with "Move next to the search bar" in their context menu. Right-click the button and choose "Move back to the icon bar" to undo. Items that open a side panel (folders, tags and so on) can't be moved.

<Shots dir="/screenshots/features/" :items="[{ src: 'nav-overflow.webp', label: 'Items folded into …', mark: [3.5, 60, 17.5, 33], ratio: 5.61 }, { src: 'nav-contextmenu.webp', label: 'Context menu', mark: [1.8, 23.5, 16.8, 7.8] }, { src: 'nav-toolbar.webp', label: 'Moved next to the search bar', mark: [96.8, 3.2, 3, 4.2], focus: [58, 0, 42, 26] }]" />

## Thumbnails {#thumbnails}

- **Automatic generation**: Thumbnails for images, videos and archives are generated in parallel in the background. How hard this works your PC is chosen with "[Generation load](#generation-load)" in Settings → Performance.
- **Size and quality**: Set with "Normal thumbnail size" (480 px by default) and "Thumbnail quality" (Smaller / Standard / Sharper / Custom; Standard by default) in Settings → Thumbnails & previews. Higher quality looks better but makes the files larger. Changes apply to thumbnails created from then on.
- **Regenerating everything**: After changing the size or quality, to apply it to existing thumbnails too, click "Regenerate" next to "**Regenerate all at the current size and quality**" in the same section.
  - Thumbnails already made at the current size and quality are skipped (the confirmation shows how many will be regenerated and how many skipped).
  - The old thumbnails keep showing while they are regenerated (the list doesn't go blank). You can follow the progress in the queue monitor.
  - Custom thumbnails you picked yourself stay as they are. Whether images inside archives are regenerated too is chosen with a check box in the confirmation.
- **Waiting for a thumbnail**: Files that don't have a thumbnail yet show an icon for their type and their file name.
- **Archive covers**: An archive uses its first image as its cover.
- **Custom thumbnails**: Use "Set custom thumbnail" in the context menu to replace a thumbnail. For videos, choose "**Pick while playing (thumbnail & contact sheet)**" (pick the position while the video plays in the viewer; see [Pick mode](#frame-picker)) or "Choose an image"; for archives, pick a page inside. "Regenerate" → "Regenerate thumbnail" in the context menu goes back to the automatic thumbnail.
- **Contact sheets**: A grid of frames is generated for each video and shown in the right panel. Click a frame to preview 5 seconds from that point, or double-click it to start playback there ([Video previews](#video-previews)).
- **Seek-bar previews**: Hovering over a video's seek bar shows the frame at that position (from a pre-generated sprite image). Sprites take a while to create, so by default they are not created automatically on import. Create them with "Regenerate Sprite" in the context menu, or turn on "Auto-generate sprites" under Settings → Thumbnails & previews. The frame density (Fine, Normal or Coarse) can be chosen in the Sprite Video settings; coarser is faster to create ([Video previews](#video-previews)).
- **Queue monitor**: See the progress and errors of thumbnail, sprite and contact-sheet generation, and pause or resume it. Open it with the list icon at the bottom right of the window (status bar); the icon shows a dot while work is in progress ([Queue monitor](#queue-monitor)).
- **Failures and retrying**: Files that failed to generate are not retried automatically (they are regenerated only when the file changes or when you retry by hand). The "Errors" tab of the queue monitor shows why each one failed, and "Retry" or "Retry all" generates them again. Retried items are processed first.
- **Videos that are slow to open**: Videos that take a long time just to open, such as MP4 files whose contents are split into many small pieces, are regenerated one at a time with more time after they time out (marked "Retry" in the queue monitor).

<Shots dir="/screenshots/features/" :items="[{ src: 'thumb-queue.webp', label: 'Queue monitor (Progress)', mark: [21.8, 20, 56.3, 60] }]" />

<Shots :items="[{ src: '/screenshots/features/settings-thumbnail.webp', label: 'Settings → Thumbnails & previews' }]" />

### Queue monitor {#queue-monitor}

The queue monitor has two tabs: "Progress" and "Errors".

**Progress**

- Thumbnails, sprites and contact sheets each show their state (Working / Paused / Stopped at limit / Waiting / Nothing queued), a bar for this run ("N of M done"), the speed (~N/min) and a rough time left. "This run" means from when work starts with nothing queued until the queue is empty again.
- Each has "Pause" and "Resume", and there are "**Pause all**" and "Resume all" for everything.
- Below, "**In progress**" (the files being made now) and "**Up next**" (the first 50 in the queue, and "N more") are shown.
- Click "Errors N" to jump to the errors of that kind.
- Progress of [bulk operations](#bulk-operations) is shown here too.

**Errors**

- Switch the kind at the top (All / Thumb / Sprite / Contact Sheet). The counts are the number of files that are still failing.
- Failures are **grouped by reason**. Each group has "Retry" and "Ignore"; open it to see one row per file (file name and path, the error, and the date).
- Click the path on a row to open that folder in Explorer. The error message can be copied.
- Items set to "**Ignore**" leave the list. You can see them under "Ignored (N)" and put them back with "Restore". Ignored items are still regenerated if the file changes.
- At the bottom, "Not errors:" shows the number of password-protected archives and archives with no images. Click it to filter the list to those archives.

<!-- shot: queue-errors.webp — the "Errors" tab of the queue monitor (one reason group open, "Not errors" at the bottom) -->

### Generation load {#generation-load}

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

### Video previews (contact sheets and sprites) {#video-previews}

Besides the thumbnail, two kinds of preview images can be created for a video. Neither changes the original video; both are stored as cache ([Thumbnail cache](#thumbnail-cache)).

| | Contact sheet | Sprite |
|------|------|------|
| What it is | Frames taken at even intervals across the video | A bundle of small frames taken at short intervals, for the seek bar |
| Where it appears | "Contact sheet" in the right panel (click a frame to loop 5 seconds from there, muted, in the preview area; double-click to play from there in the viewer), hover previews in the list (when set to "Cycle contact sheet"), and the detail view of the Cinema skin and CoverFlow | The preview shown when you hover over the seek bar in the viewer |
| Default | Not created automatically | Not created automatically |
| Turning automatic creation on or off | "Auto-generate contact sheets" in Settings → Thumbnails & previews | "Auto-generate sprites" in Settings → Thumbnails & previews |
| Creating one for a single video | Right-click → Regenerate → "Regenerate Contact Sheet" | Right-click → Regenerate → "Regenerate Sprite" |

- **How they are created**: With automatic creation on, they keep being created in the background as videos are imported. This is heavy work using ffmpeg, so videos are processed one at a time, starting once a video has its thumbnail. With a large library, or videos on an HDD or NAS, it takes a long time for all of them to be ready. You can see the progress, and pause it, in the queue monitor.
- **Sprites take the longest**: A sprite has many frames, so it takes the most time. The Sprite Video setting "Frame density" offers Fine, Normal (default) and Coarse. As a rough guide, a 134-second video took about 7 seconds at Fine, about 4 at Normal and about 2 at Coarse (it depends on your PC and disk).
- **Picking the contact sheet frames yourself**: By default, contact sheet frames are taken at even intervals. In [Pick mode](#frame-picker) you can choose the positions of 1–12 frames yourself. The positions you pick are kept even when you use "Regenerate Contact Sheet".
- **Where it sits in the right panel**: The contact sheet appears right below the preview in the right panel.
- **When they are ready**: A badge appears at the bottom right of the preview in the right panel (you can hide it in the Sprite Video and Video Contact Sheet settings). The order of the badges and the corner they appear in can be changed with "Preview badge order" in Settings → Display.

<Shots dir="/screenshots/features/" :items="[{ src: 'video-contact-sheet.webp', label: 'Contact sheet in the right panel', mark: [80, 38, 19.5, 9.5], focus: [52, 12, 48, 60] }, { src: 'video-sprite.webp', label: 'Seek-bar preview (sprite)', mark: [36, 81, 12, 13.5], focus: [20, 50, 50, 50] }]" />

### Thumbnail cache {#thumbnail-cache}

Generated thumbnails, sprites and contact sheets are saved as a cache. You can configure it in Settings → Thumbnails & previews.

- **Cache limit**: There is no limit by default. If you set a limit (in GB), generation of new thumbnails, sprites and contact sheets stops when the cache reaches it. Old cache files are never deleted automatically. Generation resumes when you raise the limit, clear it (no limit), or the cache shrinks and there is room again (with a limit set, nothing is generated at startup until the cache size has been measured). While generation is stopped, you are told through a notification, the status bar and the queue monitor.
- **Cache location**: By default the cache is stored in the `media-cache` folder inside the profile. If you choose a folder, a separate folder is created inside it for each profile, so several profiles can point to the same folder without mixing. Renaming the profile keeps using the same cache, and deleting the profile deletes its cache too. A new location takes effect after restarting the app. Existing cache files are not moved, so thumbnails are regenerated after the restart.
- **Cache breakdown**: Shows the size and number of files for each kind (Thumbnails / App temporary files / each extension). "**Delete all**" deletes one kind. Deleted files are recreated when viewed or by the generation queues (sprites and contact sheets with automatic creation off are recreated from the context menu). Thumbnails can't be deleted here (to rebuild them, use "Regenerate all at the current size and quality").
- **Cleaned up automatically**: The cache of files that leave the library — through permanent deletion, removing a source and so on — is deleted automatically in the background. Uninstalling an extension also deletes the cache it created.

## Tags {#tags}

- **Hierarchical tags**: Tags form a tree, like folders (e.g. `characters/alice`), and can have colors.
- **Automatic parent tags**: Adding a child tag automatically adds all of its ancestors too.
- **Ways to tag**: Use the tag bar in the right panel (suggestions are shown as a tree), the "Assign tags..." dialog from the context menu (add or remove tags on many files at once), or the right panel inside the viewer. In the dialog, typing `parent/child` creates a new tag under the given parent.
- **Managing tags**: Create, rename, delete and merge tags (and choose where the child tags of a merged tag go). This is done in the tag section of the left panel and in Settings → Tags ([The tag section and tag settings](#tag-management)).
- **Tagging in bulk**: Even when you add or remove tags on tens of thousands of selected items, progress is shown and you can stop partway ([Selecting many items and bulk operations](#bulk-operations)).
- **When you rename**: Renaming or merging a tag is reflected in search right away.
- **Export and import**: Export your tag hierarchy to a file and import it into another profile (add only / add and update / replace all).

<Shots dir="/screenshots/features/" :items="[{ src: 'tags-panel.webp', label: 'Suggestion tree in the right panel', mark: [68, 69, 31.5, 27] }, { src: 'tags-dialog.webp', label: 'Assign tags dialog', mark: [35, 23.2, 30, 53.6] }]" />

### The tag section and tag settings {#tag-management}

**The tag section of the left panel** (the tag icon in the icon bar)

- Tags are shown as a tree, with the number of items that have each tag on the right of its row. Click a tag to filter the list by it.
- Click "**New tag**" at the top of the list to create a tag with a name, a color and its parent tag. "Add child tag..." in a tag's context menu opens the same dialog.
- Typing in the search box keeps the matching tags, together with their parents.
- The icon to the right of the search box sorts the tags (**Manual order / Name / Item count / Date created / Last assigned**, ascending or descending). In manual order, drag tags to reorder them or change their parent.
- The buttons in the heading export and import the tag list and open Settings → Tags.

**Settings → Tags**

- The tag tree is on the left, and the details of the selected tag (Tag name, Color, Parent tag, Used on, Child tags) on the right. "Open in a list" shows the items with that tag in the list. "Add child tag", "Merge into another tag..." and "Delete..." are here too.
- Besides searching and sorting, you can filter by **All / Unused / No color**.
- Select several tags with `Ctrl` / `Shift` (`Ctrl` + `A` selects all) to set their color ("Random" gives each a different color), remove their color, change their parent, merge them into one, or delete them, all at once.
- In manual order with no filter, drag tags to reorder them or change their parent. You can select several and move them together.
- Deleting a tag removes it from items, but no files are deleted. Child tags are kept and moved up one level.

<Shots :items="[{ src: '/screenshots/features/tag-panel.webp', label: 'Tag section of the left panel', mark: [3.6, 13.5, 14.6, 66], focus: [0, 6, 46, 74] }, { src: '/screenshots/features/tag-sort-menu.webp', label: 'Sorting the tag section', mark: [16.3, 21, 15.2, 16.5], focus: [0, 8, 46, 56] }, { src: '/screenshots/features/tag-create.webp', label: '“New tag”', mark: [39.5, 34.8, 21.1, 30.3], focus: [22, 22, 56, 56] }, { src: '/screenshots/features/settings-tags.webp', label: 'Settings → Tags' }, { src: '/screenshots/features/settings-tags-bulk.webp', label: 'Bulk actions' }]" />

::: tip Tag name rules
Tag names cannot contain `/` (it separates hierarchy levels). Leading and trailing spaces are trimmed, and names are limited to 64 characters.
:::

## Search {#search}

Results update as you type. Plain words run a full-text search over file names, paths, tags, AI prompts (including negative prompts), text registered by extensions (such as web bookmark titles) and memos. While typing, the search bar suggests field names, tags and folders.

<Shots dir="/screenshots/features/" :items="[{ src: 'search-suggest.webp', label: 'Suggestions while typing', mark: [6.6, 7, 92.2, 21] }, { src: 'search-ext.webp', label: 'Keys under ext:', mark: [6.6, 7, 92.2, 10] }]" />

### Search syntax {#search-syntax}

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
| `thumb:` | Thumbnail state: `encrypted` (password-protected archives), `noimage` (archives with no images), `failed` (could not be created), `none` (not created yet) | `thumb:encrypted` |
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
| `eval:` | [Quick Flag](/en/official-extensions#quick-flag) (one-click flags: `positive` / `negative`) | `eval:positive` |

Search keys added by non-core extensions are grouped under `ext:` in the suggestion list. Pin the ones you use often to keep them at the top level.

## Ratings and viewing history

- **Star ratings**: Rate items from 1 to 5 stars in the right panel or the viewer, or with the number keys in the grid (see [Keyboard shortcuts](#keyboard-shortcuts)).
- **Viewing history**: The number of times an item has been shown in the viewer and the time it was last viewed are recorded automatically, and can be searched with `view_count:` and `last_viewed:`.

## Viewer

Double-click an item in the grid to open it in the viewer window. You can step through neighboring items in the order of your current search and sort.

- **Images**: Zoom, pan and full-screen display.
- **Videos**: Play videos inside the viewer. The seek step and the initial / carried-over volume are configurable. For formats the app can't play by itself, see [Videos that can't be played](#unplayable-videos).
- **Picking the thumbnail and frames**: While a video plays, you can pick the positions of its thumbnail and contact sheet frames ([Pick mode](#frame-picker)).
- **Read archives directly**: Page through ZIP and other archives without expanding them. The seek bar shows page thumbnails. Pages are in natural order, the same as Windows Explorer (`9` → `10` → `100`).
- **Spread view**: Show archives as two-page spreads, right-to-left (manga) or left-to-right, with a one-page offset adjustment. Wide pages are automatically shown on their own.
- **Right panel**: View file details, edit tags and see AI prompts without leaving the viewer. Toggle it with the **ⓘ** (Details) button on the title bar, which appears when you move the mouse to the top edge of the window.
- **Open in external apps**: Choose which app opens each file extension on double-click, and register apps for the "Open with" context menu.
- **Very large images**: For images over 256 MB, the viewer shows a reduced version (1280 px on the long side) instead of the original file, with a notice at the top. The reduced version is created the first time you open the image, which can take a few seconds. To view the image at its original size, use an external app, for example via "Open with" in the context menu.

<Shots dir="/screenshots/features/" :items="[{ src: 'viewer-image.webp', label: 'Image' }, { src: 'viewer-detail.webp', label: 'Right panel', mark: [70.8, 0, 29.2, 39] }, { src: 'viewer-spread.webp', label: 'Archive spread' }]" />

<!-- shot: viewer-image.webp / viewer-detail.webp / viewer-spread.webp (retake) — same framing, with the current look where the seek bar is rounded and set in from the edges -->

### Pick mode (choosing the thumbnail and contact sheet frames) {#frame-picker}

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
- This also works for videos played with the [mpv Player](#unplayable-videos) (wmv and so on).

<Shots :items="[{ src: '/screenshots/features/frame-picker.webp', label: 'Pick mode' }]" />

### Videos that can't be played {#unplayable-videos}

The WhiteCanvas viewer plays videos a browser can play — H.264, VP8, VP9, AV1 and so on in MP4, MOV or WebM — as they are. When you open any other video (wmv, flv, avi, an mp4 whose contents are MPEG-TS, and so on), it shows "The app cannot play this format by itself. Install the "mpv Player" extension to play it." and an "**Open in external app**" button. You have three options:

| Option | What happens | Good when |
|------|------|------|
| Install the [mpv Player](/en/official-extensions#player-mpv) | The video plays as it is inside the viewer, without converting. The seek bar, volume and other controls work as usual | You want to watch it as is, without changing the file |
| Convert with [Video Converter](/en/official-extensions#video-convert) | It finds videos that can't be played and converts them to MP4 (H.264 + AAC). After you check the result, it replaces the original file (the original goes to the trash; tags, ratings and so on carry over) | You want a format that also plays on phones and other devices |
| Open in an external app | Open it in a player installed on your PC with "Open in external app" in the notice or "Open with" in the context menu | You don't want to install anything |

Neither extension is bundled with the app. Install them from **Browse** in the Extension panel ([Installing Extensions](./extensions#browse)).

- Hover previews in the list and frame previews in the right panel only play for videos the app's own player can play.
- [Remote Viewer](./remote-viewer), for viewing from a browser on a phone and so on, converts videos the browser can't play on the PC while it sends them.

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
- **Password-protected or without images**: Password-protected archives and archives with no images can't be read, but they are not treated as errors; the list shows "Password protected" or "No images" (filter them with [`thumb:`](#search-syntax)).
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

## MCP server {#mcp-server}

WhiteCanvas can expose your library as an MCP (Model Context Protocol) server for AI clients such as Claude Code, Claude Desktop, Cursor and VS Code.

- Clients can search, get media details and thumbnails, list tags and read statistics, as well as add / remove tags, set ratings and write memos.
- Connections are limited to this PC (`127.0.0.1`) and protected by an access token. The server is off by default.
- You can restrict which sources are exposed, hide media with certain tags, and turn writes off.
- Settings show ready-to-copy connection snippets for each client.

<Shots dir="/screenshots/features/" :items="[{ src: '/screenshots/home/mcp.webp', label: 'MCP server settings', mark: [14.5, 6.5, 38.5, 43.5] }]" />

## Web bookmarks

Register URLs of videos and web pages, from YouTube and other sites, in your library alongside local files. Enter the URL from the button on the icon bar.

- **You can add any page.** How much information you get depends on whether an adapter extension for that site is installed.

  | | What gets saved |
  |---|---|
  | Sites with an adapter | The title and thumbnail, plus a site badge and detailed information (for YouTube: the uploader, view count, description, and so on) |
  | Sites without an adapter | Only the title and thumbnail the page publishes (no detailed information) |
  | Pages that publish no title | Just the URL |

  The YouTube adapter is bundled; the Niconico and Vimeo adapters are [installed from the index](/en/official-extensions). If you install an adapter later, use "Refresh Metadata" to fetch the detailed information.
- To fetch the information again, use "Refresh Metadata" in the context menu, or the button in that extension's section of the right panel (the view count, title and thumbnail are updated).
- View counts can be shown in short form (450M views) or with every digit, set in each adapter's settings.
- Bookmarks can be tagged, rated and searched, and double-clicking one opens it in your browser.
- There is also an adapter for direct image links, which opens the image in the viewer.

## File operations and trash

- **Move and rename**: Move or rename files from the context menu. Moving to another source keeps tags and ratings (moving to a folder outside all sources discards the file's tags and other information).
- **Renaming**: Besides "Rename" in the context menu, you can rename from the "**…**" at the right end of the "Basic info" heading in the right panel ("…" has "Rename", "Copy name" and "Copy path").
  - You can change just the upper and lower case.
  - Characters that can't be used (`\ / : * ? " < > |`), a trailing `.` or space, and a name that already exists in the same place are refused, with the reason shown on screen.
  - When the drive is not connected, or the original file can't be found, the file is not renamed.
  - Files inside archives (virtual media) can't be renamed, and neither can several selected files at once.
- **Trash**: Deleted files go to WhiteCanvas's own trash first (the OS recycle bin is not used). Restore or permanently delete them from there; by default they are permanently deleted after 30 days ([Trash](#trash)).
- **More**: Show in Explorer, copy path, regenerate thumbnail and rescan are also in the context menu. "Rescan" on a file checks again whether the file exists and its size and modified date, then rereads its metadata. Clicking the file path in the right panel also opens the file's location in Explorer.
- **Acting on many files**: When you select many files and move them or move them to the trash, progress is shown and you can stop partway ([Selecting many items and bulk operations](#bulk-operations)).

<Shots :items="[{ src: '/screenshots/features/meta-basic-menu.webp', label: 'The “…” menu of “Basic info”', focus: [52, 8, 48, 70] }]" />
<!-- shot: trash-view.webp — the trash view (restore, delete permanently, empty trash) -->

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
- **What backups don't include**: Settings exports don't include the record of the packs you installed (the extensions inside are included).

For database optimization and the integrity check, see [Database](#database).

<Shots :items="[{ src: '/screenshots/features/settings-backup.webp', label: 'Settings → Backup' }]" />

## Database {#database}

Your library's records (the file list, tags, ratings, metadata and so on) are kept in the database file in your profile (`db.wclibrary`). Settings → Database is where you look after this file. To restore a damaged database, use [Backup](#backup-and-moving-settings).

- **Optimizing the database**: Deleting records does not make the database file smaller; the unused space stays inside the file. Repeated additions and deletions also scatter the data across the file (fragmentation), which can slow down reading, especially on an HDD. "Optimize database" rebuilds the database, reclaiming the unused space and putting the data back in order. The file gets smaller and reading gets faster. Use it after deleting a lot, or when things feel slow.
  - It shows the "Database size", the "Unused space" (roughly how much optimizing can reclaim) and the last result.
  - "**Optimize on next start**" schedules it (undo with "Cancel schedule"). "**Restart and optimize now**" closes and restarts the app and optimizes before opening the library.
  - On an HDD it can take a few minutes. Meanwhile, the small window at startup shows the progress. It can't run when there isn't enough free disk space.
  - A notification tells you when the unused space has grown large (its button opens this section).
- **Integrity check**: Once every 7 days, after the startup scan finishes, the database gets a quick check in the background, and if something is wrong you are guided to restore from a backup. Turn it off with "Check database integrity regularly".
- **Copy before updates**: Before an update changes the database structure, a copy is kept automatically.

<Shots :items="[{ src: '/screenshots/features/settings-database.webp', label: 'Settings → Database' }]" />

## Notifications

Results of imports, scans, errors and so on are collected in the notification center.

- New notifications also pop up at the bottom right of the window. When several arrive at once, up to four are stacked.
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

For selecting in the list (`Ctrl` + click, `Shift` + click), see [Selecting many items and bulk operations](#bulk-operations).

In the viewer:

| Key | Images / archives | Videos |
|------|------|------|
| `←` / `→` | Previous / next item (by spread in spread view) | Seek backward / forward |
| `Space` | — | Play / pause |
| `Esc` | Close the viewer | Close the viewer |

In the viewer's [pick mode](#frame-picker), these keys also work:

| Key | Action |
|------|------|
| `,` / `.` | Back one frame / forward one frame |
| `Ctrl` + `Z` | Undo |
| `Ctrl` + `Y` (`Ctrl` + `Shift` + `Z`) | Redo |

In Settings → Tags, select several tags with `Ctrl` + click or `Shift` + click, and all of them with `Ctrl` + `A`.

## Using large libraries {#large-libraries}

Settings worth knowing about when you use a library of tens or hundreds of thousands of items, or one stored on an HDD or NAS.

- **Put the app on an SSD**: Put the WhiteCanvas folder (which holds the database and the thumbnail cache) on an SSD. Your library (the source folders) is fine on an HDD or NAS ([Put it on an SSD](/en/download#where-to-put)).
- **Start with the "Low" generation load**: If you use your PC while thumbnails are being made, keep the [Generation load](#generation-load) in Settings → Performance at the default "Low". Switch to "High" only when you want everything made quickly.
- **Sprites and contact sheets only for the videos you want**: Neither is created automatically by default. With many videos it takes a while until all of them are generated ([Video previews](#video-previews)).
- **Thumbnail size and quality**: Each thumbnail is small, but with hundreds of thousands of items the cache gets large. Check its size under "Cache breakdown" in Settings → Thumbnails & previews; if it bothers you, set "Thumbnail quality" to "Smaller", or lower the size and use "Regenerate all at the current size and quality".
- **Cache location and limit**: The cache can be placed on another drive. If you set a limit (in GB), generation stops when the cache reaches it ([Thumbnail cache](#thumbnail-cache)).
- **Scanning a NAS**: For a source on a NAS, turning on "NAS mtime trust mode" in the source's settings makes the scan at launch faster, because folders that haven't changed are not read again ([Library and sources](#library-and-sources)). You can also choose a folder and rescan only what's inside it.
- **Acting on many items**: You can select over a hundred thousand items and add tags, set ratings or move them to the trash. Progress is shown and you can stop partway ([Selecting many items and bulk operations](#bulk-operations)).
- **Optimizing the database**: After deleting a large number of files, or when things feel slow, "Optimize database" in Settings → Database makes the database file smaller and reading faster ([Database](#database)).
- **External drives**: If you start the app without the drive connected, its files stay as "root missing" and their tags and ratings are kept. If the drive letter changes, the same drive is picked up automatically.
- **Failed files**: Files whose thumbnails couldn't be made are grouped by reason in the "Errors" tab of the [queue monitor](#queue-monitor). Ones that can't be fixed can be removed from the list with "Ignore".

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

You can add features by installing extensions and skins from the official index or from GitHub. For installing, updating and managing them, see [Installing Extensions](./extensions). The official index includes, for example, the following (described in [Official Extensions](/en/official-extensions)):

| Extension | What it does |
|------|------|
| [Remote Viewer](./remote-viewer) | View your library from a browser on a phone, tablet or another PC |
| [Video Converter](/en/official-extensions#video-convert) | Find videos that can't be played and convert them to MP4 |
| [mpv Player](/en/official-extensions#player-mpv) | Play videos in formats the app can't play (wmv, flv, avi and so on) as they are, without converting |
| [Duplicate Finder](/en/official-extensions#dup-finder) | Find files with the same contents and clean them up together |
| [Quick Flag](/en/official-extensions#quick-flag) | Add a one-click flag, separate from star ratings |
| Niconico Adapter / Vimeo Adapter | Add the site name and view count to Niconico and Vimeo web bookmarks |
| Skins (CoverFlow / Cinema / Archive Shelf) | Change the look and layout ([Using skins](./extensions#skins)) |
