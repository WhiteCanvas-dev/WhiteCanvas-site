# Extensions for Development

Extensions to install while you build extensions and skins. They aren't bundled with the app, so only people who build things need them (development builds install them automatically).

## WhiteCanvas DevTools {#devtools}

`devtools` · JS

Developer tools for reinstalling what you build and looking at logs and the database.

### Installing and opening it {#devtools-open}

1. In the Extension panel, open **Browse**, find `WhiteCanvas DevTools`, and click **Install** (it's in the official index).
2. Once installed, a **DevTools** button (a circle with "!") appears in the tab bar. Press it to open DevTools in its own window.

The DevTools window has these tabs:

| Tab | What it does |
|-----|--------------|
| [Dev Installer](#dev-installer) | Reinstall from your source folder without zipping |
| [Console](#console) | See your extension's `console.log` output and errors |
| [Hook Log](#hook-log) | See which hooks fired, in order, and with what payload |
| [Extensions](#extension-list) | See installed extensions' versions, whether they're enabled, and where they're installed |
| [DB Browser](#db-browser) | Look inside the library database |
| [Media](#media) | See imported media and their thumbnail status |
| [System](#system) | See thumbnail cache usage and more |

### Dev Installer {#dev-installer}

The easiest way to reinstall while you develop. You don't need to build a `.wce` or bump the version.

1. Press **Browse** and pick your source folder (the one containing `manifest.json`), or paste its path into the box.
2. Press **Install**. When it finishes, it shows `Done: <name> v<version>`.
   - A JS extension is reloaded right away.
   - A skin is re-applied to the tabs that use it.
3. After editing your source, just press **Install** again. The path stays in the box.

::: tip Editing the source isn't enough
An installed extension runs from a copy unpacked into the profile. Each time you edit your source, press **Install** again.
:::

Dev Installer doesn't show the [confirmation before installing](/en/guide/extensions#confirm) that other ways of installing show. Use it only for source folders you trust, such as your own.

For other ways to install (Add from file, Add from GitHub, and so on), see [Running Locally](/en/develop/local#install).

### Console {#console}

Shows your extensions' `console.log` and `console.error` output, and errors raised in extensions, in the order they happen. Messages a Native extension sends with `log` appear here too.

- Filter by extension ID or message in the box at the top.
- **Auto scroll** follows new output. **Clear** empties the list.

When a context menu item doesn't show up or a panel stays empty, check here for errors first.

### Hook Log {#hook-log}

Records which [hooks](/en/develop/hooks) fired, in order, and what they were passed. Use it to check whether your hook is called, and in what order things arrive.

- Filter by hook name in the box at the top.
- **Auto scroll** and **Clear** work as in the console.

### Extensions {#extension-list}

Lists installed extensions with their name, version, whether they're enabled, and where they're installed (the unpacked folder). Use it after reinstalling to check that the new version is in place and which folder's files are actually running.

### DB Browser {#db-browser}

Look inside the library database (SQLite).

- Pick a table under **Tables** on the left to show its contents.
- Write SQL in the box at the top and press **Run** (Ctrl+Enter) to see the result as a table. Only `SELECT` and `PRAGMA` are allowed, so you can't change any data.

Use it to check, for example, that values saved with `app.metadata.set` are there. The table layout may change in the future, and extension code can't read the database directly; use the `app.*` API instead.

### Media {#media}

Lists imported media. Search by file name or ID, and filter by type (image, video, web video). It also shows thumbnail status, width, height, and video length, which helps when you check an extension that makes thumbnails or reads metadata.

### System {#system}

Shows the number of thumbnail files and how much of the thumbnail cache is used (as a percentage when a limit is set).

## Related pages

- [Running Locally](/en/develop/local): installing, reinstalling, and building a `.wce`
- [How Hooks Work](/en/develop/hooks)
- [Quick Start](/en/develop/quickstart)
