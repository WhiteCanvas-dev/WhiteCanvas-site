# Installing Extensions

You can add features to WhiteCanvas by installing extensions. Skins (which change how a tab looks) are a kind of extension and are installed the same way. This page explains how to install, update and manage them.

[[toc]]

## Kinds of extensions {#kinds}

| Kind | How it gets installed | Can you remove it? |
|------|------|------|
| **Core extensions** | Bundled with the app and always installed (thumbnails, metadata, archives, folder tree and so on) | No (you can disable them) |
| **Bundled extensions** | Bundled with the app and installed automatically on first launch (AI metadata, AI tagging, AI chat, RAR and 7Z archives and so on) | Yes |
| **Additional extensions and skins** | You install them yourself (the methods on this page) | Yes |

For the list of core and bundled extensions, see [Bundled Extensions](/en/bundled-extensions).

## The Extension panel {#panel}

You manage extensions in the Extension panel, which opens in the left panel when you click the **Extension** icon in the icon bar.

- **Installed** and **Browse** at the top switch between what you've installed and the official index.
- The tabs below switch between **Extensions** and **Skins**.
- The buttons to the right of the heading are **Add from file** and **Add from GitHub**.

## Installing {#install}

| Method | When to use it |
|------|------|
| [Install from the index](#browse) (recommended) | The extension is in the official index |
| [Add from GitHub](#github) | The extension isn't in the index, but its author keeps it in a GitHub repository |
| [Add from file](#file) | Someone gave you a `.wce` file |
| [Add another list](#lists) | You want to browse a list published by someone other than WhiteCanvas |

When you add from GitHub, add from a file, or install from a list you added (or an item marked Third-party in the index), a [confirmation dialog](#confirm) appears before installing.

### Install from the index (recommended) {#browse}

1. Click **Browse** in the Extension panel.
2. Choose the **Extensions** or **Skins** tab. You can filter by name or description.
3. Click a row to open its details: the description (README), its versions, any extensions it needs, and the **permissions** it requests.
4. Click **Install**. Items marked Official are installed right away, without the confirmation dialog.

When you install from the index, the app checks that the downloaded file matches the index before installing it, and picks the version that works on your WhiteCanvas. Rows can carry these badges:

| Badge | Meaning |
|------|------|
| Official | An official WhiteCanvas extension |
| Third-party | Made by someone else. Its author is responsible for how it behaves and whether it's safe. A [confirmation dialog](#confirm) appears before installing |
| Includes an executable | Runs part of its work in an executable (see [Safety](#safety)) |
| The list's name | From a [list you added](#lists), not the official index |

### Add from GitHub {#github}

Extensions that aren't in the index can still be installed if the author keeps them on GitHub.

1. Click **Add from GitHub** (the chain-link icon) to the right of the Extension panel heading.
2. Enter the repository URL (`https://github.com/<owner>/<repository>`) and click **Add**.
3. A [confirmation dialog](#confirm) appears. Use the source link to open the GitHub page and check it.
4. Click **Install**.

If the repository's releases have a `.wce`, the newest one that works with your WhiteCanvas is installed; if there are no releases, the repository's contents are installed. This doesn't go through the official index, so **its contents haven't been checked**. Only install extensions from authors you trust.

### Add from file {#file}

If someone gave you a `.wce` file, click **Add from file** (the up-arrow icon) to the right of the Extension panel heading and pick the file. A [confirmation dialog](#confirm) appears; check it and click **Install**. This doesn't go through the index, so its contents haven't been checked.

### Add another list {#lists}

Besides the official index, you can add the URL of a list (`index.json`) that an author publishes. Its extensions then appear in **Browse** too.

1. Open Settings → **Extension** and choose **Extension lists** at the top of the left column.
2. Enter the list's URL (starting with `https://`) and, optionally, a name, then click **Add**.
3. In **Browse**, the list's extensions appear after the official ones. Their rows carry the list's name as a badge.

- Installing or updating from a list you added shows the [confirmation dialog](#confirm). **Update all** only updates extensions from the official index.
- If an ID is also in the official index, only the official one is shown.
- If a list can't be loaded, only that list is skipped, and **Browse** shows "Could not load the list "name"" at the top.
- To stop using a list, click **Remove** on the same page. Extensions you installed from it stay installed.

Extensions in lists you add are not reviewed by WhiteCanvas. Only add lists you trust.

### The confirmation before installing {#confirm}

When you add from GitHub, add from a file, install from a list you added, or install an item marked Third-party, a confirmation dialog appears first. It shows:

- The name, version (for an update, "current version → new version"), source, author, and ID
- **Permissions**: what the extension is allowed to use. **Powerful permissions**, such as deleting files or communicating over the network, are marked and listed first. For an update, permissions the installed version didn't have are marked **New**
- **Contains executables**: a warning, shown only when it does (see [Safety](#safety))

Check it and click **Install** (or **Update**) to install, or **Cancel** to stop. You can't install an extension with only some of its permissions. If you're not comfortable with what it requests, don't install it.

### Packs (install several together) {#packs}

A **pack** installs several extensions together. In the index it carries a **Pack** badge. A pack does not run by itself; installing it installs the extensions inside.

- Installing a pack always shows the [confirmation dialog](#confirm), even for one from the official index. It lists **each extension inside**, with what happens to it (install, update, already installed, can't be installed), the permissions it requests, and whether it includes an executable
- An extension that is already installed is updated only when the pack has a newer version
- The installed pack appears at the top of **Installed**, with the names of the extensions inside. Those extensions also appear as regular rows, and each can be updated, disabled, or removed on its own
- The trash button on the pack removes it. If **Also remove the extensions inside** is checked in the confirmation, they are removed together (core extensions and ones that belong to another pack stay)

The extensions that read RAR and 7Z archives ship with the app as the [Archive Pack](/en/bundled-extensions#archive-pack).

## Updates {#update}

| Installed from | How to update |
|------|------|
| The index | When a new version comes out, you get a notification and an **Update** badge. Update from the row in **Browse**, or with **Update all** |
| GitHub | The app checks at startup (once a day) and when you click the check-for-updates button to the right of the Extension panel heading. If there's a new version (or commit), you get a notification and a badge; update with the button, after confirming |
| A file | Add the new `.wce` from file again |
| Core extensions | They're updated along with the app. They always run the version that ships with the app, and can't be installed from the index, GitHub, or a file |
| Packs | For a pack installed from the index or GitHub, "**Update available**" appears on the pack's row when a new version is out. Updating installs any extension added to the pack. The extensions inside are updated one by one, each by the way it was installed |
| Bundled extensions | They're updated along with the app (if you already installed a newer version from the index, that version stays). Ones you uninstalled aren't reinstalled when the app updates |

## Managing extensions {#manage}

Each row under **Installed** has these controls:

- **Enable / disable**: The switch on the right. Disabling keeps the extension's settings and data. Disabling a core extension stops related features, so the app asks first.
- **Settings**: The gear button opens the extension's settings. You can also open them from the **Extension** page in Settings.
- **Uninstall**: The trash button removes the extension, along with the data it saved. Core extensions can't be uninstalled.
- **Groups**: Related extensions are shown together. See [How the Extensions list is organized](/en/bundled-extensions#how-the-extensions-list-is-organized).

## Using skins {#skins}

Apply a skin to change the look and layout of a tab. WhiteCanvas doesn't bundle any skins, so install the ones you want using the methods above (for example the **Skins** tab in **Browse**).

- **Apply**: In the **Skins** tab of the Extension panel, click **Apply** on a skin to use it in the tab you have open. Each tab can use a different skin.
- **Remove**: Click **Remove** on the skin in use to go back to the default view.
- **Settings**: Each skin has its own color and display settings. Open them with the gear button, or from Settings → Skin.
- **Icon bar**: Some skins don't show the icon bar on the left edge and open it with a button (three lines) instead, for example at the skin's top left. Under "Icon panel" in Settings → Skin, you can choose "Always show" or "Menu button" for each skin ("Skin default" is what the skin chose). For a skin without that button, the icon bar stays on the left edge even if you choose "Menu button".

The official list has these skins:

| Skin | Best for | What it does |
|------|------|------|
| CoverFlow | Browsing images and videos one at a time | A 3D view that flows sideways. Move with drag, the wheel or the scrubber; double-click opens the skin's own player. Choose the item size (S / M / L); wide items are shown wider |
| Cinema | Videos | A large hero and shelves that scroll sideways. Each shelf can be filtered by tags, folders and type, with its own order. "See all" and search results can be sorted (date added, play count, last played, file name, rating, random) |
| Archive Shelf | Manga and other archives, and images | Walk through it like a bookshelf: source → folder → archives and images, with a breadcrumb at the top. Sorting and name search (partial match). Favorites are colored stars you can put on folders, archives and images, and filter by color. On the Favorites tab you can reorder them by drag and drop and stack them into groups. The background image can be turned off in favor of black, white or a color of your choice |

<Shots dir="/screenshots/features/" :items="[{ src: 'skin-coverflow.webp', label: 'CoverFlow' }, { src: 'skin-cinema.webp', label: 'Cinema' }, { src: 'skin-archive.webp', label: 'Archive Shelf' }]" />

## Safety {#safety}

- **From the official index**: The app checks that the downloaded file matches the index. Extensions with the **Third-party** badge were made by someone else.
- **From GitHub, a file, or a list you added**: The contents haven't been checked. Use the confirmation dialog to check where it came from and what permissions it requests before installing it.
- **Extensions that include an executable**: The executable runs with your privileges on this PC, and WhiteCanvas can't restrict what it does. Only install ones whose author and source you trust.

## Related pages

- [Bundled Extensions](/en/bundled-extensions): the extensions that ship with the app
- [Features](./features): what WhiteCanvas can do
- If you build extensions, see [Extension Development](/en/develop/)
