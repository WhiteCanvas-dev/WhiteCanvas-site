# Files and data

Moving and renaming files, the trash, backups and moving settings.

[[toc]]

## File operations and trash

- **Move and rename**: Move or rename files from the context menu. Moving to another source keeps tags and ratings (moving to a folder outside all sources discards the file's tags and other information).
- **Renaming**: Besides "Rename" in the context menu, you can rename from the "**…**" at the right end of the "Basic info" heading in the right panel ("…" has "Rename", "Copy name" and "Copy path").
  - You can change just the upper and lower case.
  - Characters that can't be used (`\ / : * ? " < > |`), a trailing `.` or space, and a name that already exists in the same place are refused, with the reason shown on screen.
  - When the drive is not connected, or the original file can't be found, the file is not renamed.
  - Files inside archives (virtual media) can't be renamed, and neither can several selected files at once.
- **Trash**: Deleted files go to WhiteCanvas's own trash first (the OS recycle bin is not used). Restore or permanently delete them from there; by default they are permanently deleted after 30 days ([Trash](#trash)).
- **More**: Show in Explorer, copy path, regenerate thumbnail and rescan are also in the context menu. "Rescan" on a file checks again whether the file exists and its size and modified date, then rereads its metadata. Clicking the file path in the right panel also opens the file's location in Explorer.
- **Acting on many files**: When you select many files and move them or move them to the trash, progress is shown and you can stop partway ([Selecting many items and bulk operations](./browsing#bulk-operations)).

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
