# Library and sources {#library-and-sources}

How to add folders (sources) to your library, importing and file watching, and settings for large libraries.

[[toc]]

- **Register sources (watched folders)**: Add a folder of images or videos as a "source" and its files are imported into your library. Local drives, external drives and NAS shares all work. Files are never copied — WhiteCanvas only records their paths.
- **Per-source settings**: Each source has a display name, [exclude patterns](#exclude-patterns) (globs for files you don't want imported), automatic virtual expansion of archives, and a "NAS mtime trust mode" for NAS shares (the file list of a folder whose modification time hasn't changed is not read again. A folder's modification time only changes when files are added, deleted or renamed, so changes to a file's contents alone go unnoticed; in that case, rescan to check again).
- **Profiles**: Create multiple profiles, each with its own library, extensions, thumbnails and settings — for example, one for work and one for hobbies. Profiles can be open side by side in separate windows. From the person icon in the icon bar (the profile button), you can switch to another profile (the current window closes and the other profile opens), open one in a new window, or create a profile and switch to it. Deleting profiles, changing the default and **renaming** are done in Settings → Profile. Renaming keeps the library, settings, extension API keys and open tabs. To rename the profile you have open, WhiteCanvas closes and reopens with the new name. A profile that is open in another window can be renamed only after that window is closed.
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

## Exclude patterns {#exclude-patterns}

When a source has files you don't want imported, open the source's settings under Settings → Sources and write them in "Exclude patterns", one per line. Matching files are **not imported** (they don't appear in the list and can't be tagged or rated). The files themselves are not touched.

| Pattern | What it matches |
|------|------|
| `*.tmp` | Files whose name ends in `.tmp` (in any folder) |
| `thumbs/**` | Everything inside the `thumbs` folder directly under the source |
| `anime/*.jpg` | Every jpg anywhere under the `anime` folder |
| `D:\video\anime\*.jpg` | Same as above (when the source is `D:\video`) |

- Write either a **path from the source folder** or a **file name**. Upper and lower case are not distinguished.
- **`*` also matches files in subfolders.** `anime/*.jpg` matches `anime/season1/01.jpg` too (there is no way to write "this level only").
- You can also write `\` separators and absolute paths such as `D:\video\…` (so you can paste a path from Explorer as is). A path that points outside the source matches nothing.
- Below the input, WhiteCanvas shows **how many imported files match**, with examples, and any patterns it could not read. Files that are not imported yet are not counted.
- When you save a pattern that matches imported files, WhiteCanvas asks what to do with their records. Check "**Delete the matching records**" to delete just the records (tags, ratings and memos are deleted too; the files are kept). If you leave it unchecked, the records stay and the next scan marks them as missing in the list.

::: tip If you keep an image with the same name as each video
If `movie.jpg` sits next to `movie.mp4`, the [Sidecar Thumbnail](/en/official-extensions#sidecar-thumb) extension can use that image as the video's thumbnail even when you exclude the images with a pattern such as `*.jpg`.
:::

## Importing and file watching

- **Scanning**: Adding a source scans it and registers its files. You can rescan later from Settings or from the folder tree's context menu ("Rescan this source" / "Rescan this folder"). Choosing a folder checks only the files inside that folder again.
- **File watching**: While the app is running, files added, deleted, renamed or moved inside a source are picked up automatically. Changes made while the app was closed are picked up by the scan on the next launch.
- **Watcher errors**: If something goes wrong with file watching — for example, watching a folder could not be started — you are told in the notification center (once per launch for each kind of error). If a watched folder disappears and later comes back, it is watched again on the next rescan (including the scan at launch).
- **Follows moves and renames**: Moving or renaming a file within your sources keeps its tags and rating.
- **When you duplicate a file**: If you duplicate a file inside a source, its tags and rating stay with the original (they don't move to the copy). The copy is registered as a new file.
- **Images whose extension doesn't match the contents**: Images such as a `.png` that is actually a WebP get their thumbnail from the format of their contents.
- **Absent files**: A file that can no longer be found is not deleted from the library; it is marked as "absent" and comes back automatically when it reappears. If a whole drive is disconnected, that source is marked "root missing" as a unit. The "absent" button in the status bar lists these items and lets you remove the records you no longer need from the database (the files themselves are never touched). To keep absent files out of the list, turn off "Show absent files in grid view" in Settings → File management.

<!-- shot: absent-modal.webp — the list of absent files opened from the "absent" button in the status bar -->

### Finding where an absent file was moved {#relink}

When you move files in Explorer or another app, WhiteCanvas recognizes them as the same files by size, modified time and name, and carries their tags and ratings over automatically. When it can't tell, the original record stays "absent" and the moved file is imported as a new one. You can then point to the new location yourself.

1. Right-click the absent file and choose "**Find file…**" (also available in the list opened from the "absent" button in the status bar, when one absent file is selected).
2. Candidates appear: files of the same size and type that were added later (including files in other sources). If the file isn't among them, use "**Search a folder…**" and choose the folder it was moved to (only folders that are in a source).
3. Press "Use this file" to connect the absent record to the new location. Its tags, rating, memo and metadata stay as they are.

- If the file you chose also has tags, a rating or a memo, pick one of "Keep the missing file's", "Keep the selected file's" or "Combine".
- Choosing a file that was edited after the move (different modified time or size) rebuilds its thumbnail and metadata.
- **Files moved together, all at once**: When a whole folder was moved, connecting one file finds the other absent files that seem to have been moved the same way, and "Apply to all" connects them in one go (subfolders included).

## Using large libraries {#large-libraries}

Settings worth knowing about when you use a library of tens or hundreds of thousands of items, or one stored on an HDD or NAS.

- **Put the app on an SSD**: Put the WhiteCanvas folder (which holds the database and the thumbnail cache) on an SSD. Your library (the source folders) is fine on an HDD or NAS ([SSD recommended](/en/download#where-to-put)).
- **Start with the "Low" generation load**: If you use your PC while thumbnails are being made, keep the [Generation load](./thumbnails#generation-load) in Settings → Performance at the default "Low". Switch to "High" only when you want everything made quickly.
- **Sprites and contact sheets only for the videos you want**: Neither is created automatically by default. With many videos it takes a while until all of them are generated ([Video previews](./thumbnails#video-previews)).
- **Thumbnail size and quality**: Each thumbnail is small, but with hundreds of thousands of items the cache gets large. Check its size under "Cache breakdown" in Settings → Thumbnails & previews; if it bothers you, set "Thumbnail quality" to "Smaller", or lower the size and use "Regenerate all at the current size and quality".
- **Cache location and limit**: The cache can be placed on another drive. If you set a limit (in GB), generation stops when the cache reaches it ([Thumbnail cache](./thumbnails#thumbnail-cache)).
- **Scanning a NAS**: For a source on a NAS, turning on "NAS mtime trust mode" in the source's settings makes the scan at launch faster, because folders that haven't changed are not read again ([Library and sources](#library-and-sources)). You can also choose a folder and rescan only what's inside it.
- **Acting on many items**: You can select over a hundred thousand items and add tags, set ratings or move them to the trash. Progress is shown and you can stop partway ([Selecting many items and bulk operations](./browsing#bulk-operations)).
- **Optimizing the database**: After deleting a large number of files, or when things feel slow, "Optimize database" in Settings → Database makes the database file smaller and reading faster ([Database](./files#database)).
- **External drives**: If you start the app without the drive connected, its files stay as "root missing" and their tags and ratings are kept. If the drive letter changes, the same drive is picked up automatically.
- **Failed files**: Files whose thumbnails couldn't be made are grouped by reason in the "Errors" tab of the [queue monitor](./thumbnails#queue-monitor). Ones that can't be fixed can be removed from the list with "Ignore".
