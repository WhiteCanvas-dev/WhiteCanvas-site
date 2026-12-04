# Extensions for Development

Extensions to install while you build extensions and skins. They aren't bundled with the app, so only people who build things need them (development builds install them automatically).

## WhiteCanvas DevTools {#devtools}

`devtools` · JS

Developer tools for reinstalling what you build, looking at logs and the database, and trying hooks out.

### Installing and opening it {#devtools-open}

1. In the Extension panel, open **Browse**, find `WhiteCanvas DevTools`, and click **Install** (it's in the official index).
2. Once installed, a **DevTools** button (a circle with "!") appears in the tab bar. Press it to open DevTools in its own window.

The DevTools window has these tabs. It opens on **System**.

| Tab | What it does |
|-----|--------------|
| [System](#system) | See the app version, OS, library path, and thumbnail cache usage |
| [DB Browser](#db-browser) | Look inside the library database. Run SQL and take snapshots |
| [Hook Log](#hook-log) | See fired hooks with each extension's result and time |
| [API log](#api-log) | See the `app.*` calls extensions make, with arguments, results, and time |
| [Output](#output-log) | See extensions' `console.log` output and WhiteCanvas's own warnings and errors |
| [Denied calls](#denied) | See calls refused for missing permissions, and similar |
| [Fire Hook](#hook-fire) | Send a hook with any payload and see each extension's result |
| [Extensions](#extension-list) | See and edit extensions' versions, install paths, settings, and `app.storage` |
| [Media details](#media-detail) | See what's inside the media selected in the main window |
| [Media](#media) | List imported media with their thumbnail status |
| [Dev Installer](#dev-installer) | Reinstall from your source folder without zipping, or automatically when you save |

At the top right of the window you can switch the **language** (Japanese / English) and the **color theme** right away. They are saved the same way as in Settings, and the main window switches too. Handy for checking that text isn't cut off in English, for example. The DevTools window itself also takes the colors of the chosen theme (the window frame matches the theme colors on Windows 11; on Windows 10 only light / dark follows).

::: tip When DevTools is disabled
The logs, DB Browser, Dev Installer, and the rest work only while the DevTools extension is enabled. Disabling it also discards the logs it kept.
:::

### Logs from the moment WhiteCanvas starts {#devtools-logs}

While the DevTools extension is enabled, WhiteCanvas keeps logs **from the moment it starts**. Even if you open the DevTools window later, you can still see `app-started` and everything else from startup. Switching tabs keeps your filters and opened rows.

- Each kind of log (hooks, API, output, denied calls) has a size limit; when it is reached, the oldest entries go first. Change the limits under **Log settings** in the log tabs.
- Under **Log settings** you can also stop logging API calls from busy extensions, so they don't push other entries out early.
- Secret values (values from `app.keychain` and headers passed to `app.net.fetch`) are never written to the logs.

### System {#system}

Shows the app version, OS, profile name, library path, and where the thumbnail cache is and how much of it is used (as a percentage when a limit is set).

### DB Browser {#db-browser}

Look inside the library database (SQLite). Use it to check, for example, that values saved with `app.metadata.set` are there.

- Pick a table under **Tables** on the left to show its contents. Write SQL in the box at the top and press **Run (Ctrl+Enter)** to see the result as a table.
- Results are read by the database 50 rows at a time, so even tables with hundreds of thousands of rows stay responsive. **Count rows** counts them all (fast queries are counted automatically). Long strings are cut; click one to see all of it and its length.
- **Query plan** shows which indexes the SQL uses (`EXPLAIN QUERY PLAN`) as a tree.
- **Presets** has SQL for common checks (failed thumbnails, missing files, metadata per extension, extension storage, and more). **+ Save current SQL** adds your own.

SQL normally runs on a **read-only** connection, so statements that change data are refused.

#### Making changes {#db-write}

Turn on **Allow writes** to run SQL that changes data. You are asked to confirm, and a red banner shows while writes are allowed.

- Each run is one transaction. If it fails partway, nothing is changed. When it finishes, the number of changed rows is shown.
- Before the first write, you are asked whether to take a **snapshot**.
- The app window doesn't update by itself after a write. Press **Reload the app window**.
- Writes are turned off again when you close the DevTools window or restart the app.

#### Snapshots {#db-snapshot}

**Take a snapshot** copies the database file (`db.wclibrary`). Thumbnails and settings are not included.

- Up to 3 are kept. When they are full, you are asked whether to delete the oldest one.
- **Restore** swaps the current database for the snapshot on the next start (changes made after it are lost).
- By default they are kept in `snapshots` inside the profile. You can pick another folder.

::: warning
The table layout may change in the future. Extension code can't read the database directly; use the `app.*` API instead.
:::

### Hook Log {#hook-log}

Records which [hooks](/en/develop/hooks) fired, in order, and what they were passed. For each extension that handled one, it shows the time taken and the result (return value, exception, or timeout). When an interceptor stops a hook, it shows which extension stopped it.

- Open a row to see, as a tree, the API calls, `console.log` output, and nested hooks that happened inside that hook. You can follow what happened while each hook was handled.
- Filter by text (payloads included), extension, or kind of hook, or show only exceptions, timeouts, and stopped hooks.
- Hooks sent from [Fire Hook](#hook-fire) are marked "from DevTools".

### API log {#api-log}

Shows the `app.*` calls extensions make, with arguments, results, time taken, and errors. Calls that native extensions make into WhiteCanvas show up too. Large arguments and results are cut.

### Output {#output-log}

Shows your extensions' `console.log` and `console.error` output and WhiteCanvas's own warnings and errors, in the order they happen. Messages a native extension sends with `log` appear here too.

- Filter by extension, level, or text.
- Lines from the core appear in the display language (Japanese / English). Switching the language also switches the lines already shown. Text written by extensions is shown as is. The log file (`logs/whitecanvas.log`) is always written in English, whatever the display language.
- When a context menu item doesn't show up or a panel stays empty, check here for errors first.

### Denied calls {#denied}

Shows things like these, which are good clues when something doesn't work as expected:

- API calls refused because a permission (the manifest's `permissions`) is missing
- Hooks registered without being declared in the manifest's `hooks` (the registration still goes through)
- `api.*` calls a skin is not allowed to make

### Fire Hook {#hook-fire}

Pick a hook, write a payload (JSON), and send it. You can try your hook handler without reproducing the action that fires it.

1. Under **Hook name**, pick one of the registered hooks (the number in parentheses is how many extensions receive it).
2. Under **Send to**, pick all receiving extensions or one.
3. Pick **How to send**: all at once (notification / collect), one by one stopping on false (interceptor), or one by one passing the result on (pipeline).
4. Press **Send** to see each extension's return value, exception, and time.

- You are told when it reaches an extension that does not declare the hook in the manifest's `hooks`.
- It reaches the real extensions, and permissions are not checked. You are asked once, the first time you send after opening the window.

### Extensions {#extension-list}

Lists installed extensions with their name, version, and whether they're enabled. Click a row to see, on the right:

- **Install path** (the unpacked folder). Use it after reinstalling to check which folder's files are actually running.
- **Settings**: the stored values and the values with defaults filled in. Edit them and press **Save settings**, and the extension receives `settings-changed`, just like saving in Settings. **Reset to default** clears one at a time.
- **storage** (`app.storage`): see, edit, and delete values by key. **Write to storage** adds a new key. Changing storage doesn't notify the extension; it sees the new value the next time it reads.
- **Reset to just installed**: deletes the settings, storage, this extension's metadata (`ext:<ID>`), and its cache in one go. An enabled extension has its JS restarted and receives `app-started` again. Files in `ext-data` (such as models a native extension downloaded) and core records such as tags and ratings are kept.

Anything that deletes asks you to confirm every time.

### Media details {#media-detail}

Shows what's inside the media selected in the main window. With **Follow the selection in the main window** on, it follows each new selection. You can also enter a `media_id` to open one.

- The `media` row (one row of the database)
- Tags
- Extension info (the same as the skin `api.media.getExtInfo`: the same names and values as the right panel)
- Metadata per extension
- Thumbnails (S / L) and the core and extension cache files

Use it to check an extension that saves metadata or makes cache files.

### Media {#media}

Lists imported media. Search by file name or ID, and filter by type (image, video, web video). It also shows thumbnail status, width, height, and video length.

### Dev Installer {#dev-installer}

The easiest way to reinstall while you develop. You don't need to build a `.wce` or bump the version.

1. Press **Browse** and pick your source folder (the one containing `manifest.json`), or paste its path into the box.
2. Press **Install**.
3. The folder stays under **Recent folders** (up to 10). Next time, just press **Reinstall**.

Like packing a `.wce`, `target`, `node_modules`, `.git`, and names listed in `.wceignore` are not copied (see [Running Locally](/en/develop/local)). For a native extension, list the Rust source (`native/`) in `.wceignore`: the source is not copied, and [hot reload](#hot-reload) runs only when the executable changes.

Reinstalling reloads what fits the kind of extension, and the **Results** show:

| What | Details |
|------|---------|
| What was reloaded | JS (open page tabs and panels are reloaded too), tabs using the skin, native (starts with the new executable the next time it is called) |
| Warnings | Permissions WhiteCanvas does not know, hooks not declared in the manifest's `hooks`, code not allowed in skins, a missing native executable |
| Errors while starting | JS that can't start (syntax errors and the like), exceptions and timeouts in hooks such as `app-started`, `console.error` |

#### Hot reload {#hot-reload}

Turn on **Hot reload** to watch the recent folders and reinstall automatically once your saves settle. The result lists the files that changed.

- Changes to things that aren't copied (`target`, names in `.wceignore`, and so on) don't trigger a reinstall.
- A native extension is reinstalled when the executable in `bin/` changes (when you rebuild it).
- It works only while the DevTools window is open (this window does the reinstalling). The on/off setting is remembered, so watching starts again the next time you open the window.

::: tip Editing the source isn't enough
An installed extension runs from a copy unpacked into the profile. After editing your source, press **Reinstall**, or turn on hot reload.
:::

Dev Installer doesn't show the [confirmation before installing](/en/guide/extensions#confirm) that other ways of installing show. Use it only for source folders you trust, such as your own.

For other ways to install (Add from file, Add from GitHub, and so on), see [Running Locally](/en/develop/local#install).

## Related pages

- [Running Locally](/en/develop/local): installing, reinstalling, and building a `.wce`
- [Building with AI](/en/develop/ai): using what DevTools does from an AI coding agent (the developer MCP)
- [How Hooks Work](/en/develop/hooks)
- [Quick Start](/en/develop/quickstart)
