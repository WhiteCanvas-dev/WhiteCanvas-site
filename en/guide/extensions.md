# Installing Extensions

You can add features to WhiteCanvas by installing extensions. Skins (which change how a tab looks) are a kind of extension and are installed the same way. This page explains how to install, update and manage them.

[[toc]]

## Kinds of extensions {#kinds}

| Kind | How it gets installed | Can you remove it? |
|------|------|------|
| **Core extensions** | Bundled with the app and always installed (thumbnails, metadata, archives, folder tree and so on) | No (you can disable them) |
| **Bundled extensions** | Bundled with the app and installed automatically on first launch (AI metadata, AI tagging, AI chat, RAR and 7Z archives and so on) | Yes |
| **Additional extensions and skins** | You install them yourself (the methods on this page) | Yes |

For the list of core and bundled extensions, see [Bundled Extensions](/en/bundled-extensions); for the official extensions that aren't bundled, see [Official Extensions](/en/official-extensions).

## The Extension panel {#panel}

You manage extensions in the Extension panel, which opens in the left panel when you click the **Extension** icon in the icon bar.

- **Installed** and **Browse** at the top switch between what you've installed and the official index.
- The tabs below switch between **Extensions** and **Skins**.
- The buttons to the right of the heading are **Add from file**, **Add from GitHub**, and one that opens the Extension section of Settings.

The **Installed** list is arranged like this:

- **One row per extension**: Each row has the icon, name, version and an enable/disable switch. Click a row to open the **details panel**, where you can see the description, author, source and permissions, change settings and the group, and uninstall ([Managing extensions](#manage)).
- **Search**: The search box filters by name, ID and description.
- **Sorting**: The icon to the right of the search box chooses Name / Date added / Enabled / disabled, ascending or descending (Name / Date added for skins).
- **Group by**: Choose one of "Group", "Pack" and "None".
  - Group: extensions in the same area are gathered under a heading.
  - Pack: extensions installed with a [pack](#packs) are gathered by pack.
  - None: listed without grouping.
- **Main extension and children**: An extension that needs another extension (the main one) to work (a child) is indented under the main one, whichever grouping you choose (for example, YouTube Adapter under "Web Bookmarks").

<Shots :items="[{ src: '/screenshots/features/ext-panel.webp', label: 'Extension panel and details panel', mark: [18.5, 13, 21.8, 85], focus: [0, 6, 54, 90] }, { src: '/screenshots/features/ext-sort-menu.webp', label: 'Sort menu', focus: [0, 6, 50, 60] }, { src: '/screenshots/features/ext-panel-pack.webp', label: 'Group by = Pack', focus: [0, 6, 50, 80] }]" />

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

The list can be filtered by All / Updates / Not installed / Installed.

<Shots :items="[{ src: '/screenshots/features/ext-browse.webp', label: 'Browse in the Extension panel', mark: [3.5, 13.5, 21.2, 84], focus: [0, 6, 50, 92] }, { src: '/screenshots/features/ext-detail-modal.webp', label: 'Details (README, versions, permissions)' }]" />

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

<Shots :items="[{ src: '/screenshots/features/ext-install-confirm.webp', label: 'Confirmation before installing (update)' }]" />

### Packs (install several together) {#packs}

A **pack** installs several extensions together. In the index it carries a **Pack** badge. A pack does not run by itself; installing it installs the extensions inside.

- Installing a pack always shows the [confirmation dialog](#confirm), even for one from the official index. It lists **each extension inside**, with what happens to it (New, Update, Installed, Not available), the permissions it requests, and whether it includes an executable
- An extension that is already installed is updated only when the pack has a newer version
- The installed pack appears as one row in **Installed** (with Group by set to "Pack", the pack becomes a heading with its extensions listed below it). Click the pack's row to open its details panel, which lists the extensions inside and lets you update or uninstall it. The extensions inside also appear as regular rows, and each can be updated, disabled, or removed on its own
- "Uninstall pack" in the pack's details panel removes the pack. If **Also remove the extensions inside** is checked in the confirmation, they are removed together (core extensions and ones that belong to another pack stay)
- When a pack has an update, a dot appears on its row
- Packs are not counted in the number shown on the Extensions tab

<Shots :items="[{ src: '/screenshots/features/ext-pack-confirm.webp', label: 'Confirmation when installing a pack' }]" />

The extensions that read RAR and 7Z archives ship with the app as the [Archive Pack](/en/bundled-extensions#archive-pack).

## Updates {#update}

| Installed from | How to update |
|------|------|
| The index | When a new version comes out, you get a notification and an **Update** badge. Update from the row in **Browse**, or with **Update all** |
| GitHub | The app checks at startup (once a day) and when you click the check-for-updates button to the right of the Extension panel heading. If there's a new version (or commit), you get a notification and a badge; update with the button, after confirming |
| A file | Add the new `.wce` from file again |
| Core extensions | They're updated along with the app. They always run the version that ships with the app, and can't be installed from the index, GitHub, or a file |
| Packs | For a pack installed from the index or GitHub, "**Update**" appears on the pack's row when a new version is out. Updating installs any extension added to the pack. The extensions inside are updated one by one, each by the way it was installed |
| Bundled extensions | They're updated along with the app (if you already installed a newer version from the index, that version stays). Ones you uninstalled aren't reinstalled when the app updates |

## Managing extensions {#manage}

You can do the following in the **Installed** list. Everything except the switch is in the details panel that opens when you click a row.

- **Enable / disable**: The switch on the right. Disabling keeps the extension's settings and data. Disabling a core extension stops related features, so the app asks first.
- **Settings**: The details panel shows the extension's settings. You can also open them from the **Extension** page in Settings.
- **Uninstall**: "Uninstall" in the details panel removes the extension, along with the data it saved and the cache it created (sprites and so on). Core extensions can't be uninstalled.
- **Permissions and source**: The details panel shows the permissions the extension uses and where it was installed from (bundled, the index, GitHub).
- **Groups**: Related extensions are shown together. Change the group name with "Change group" in the details panel ("Reset to default" puts it back). See [How the Extensions list is organized](/en/bundled-extensions#how-the-extensions-list-is-organized).
- **Ready right away**: Extensions you install or enable can be used without restarting the app.

### The Extension section of Settings {#settings-extension}

Settings → Extension offers the same operations, with the list on the left and the details of the selected item on the right.

- Extensions that have no settings are listed too.
- Besides the same search, sorting and grouping as the Extension panel, you can filter by All / Has settings / Updates / Disabled.
- "Extension lists" at the top of the left column lets you [add other lists](#lists).

<Shots :items="[{ src: '/screenshots/features/settings-extension.webp', label: 'Settings → Extension' }]" />

## Using skins {#skins}

Apply a skin to change the look and layout of a tab. WhiteCanvas doesn't bundle any skins, so install the ones you want using the methods above (for example the **Skins** tab in **Browse**).

- **Apply**: In the **Skins** tab of the Extension panel, click **Apply** on a skin's row to use it in the tab you have open. Each tab can use a different skin.
- **Remove**: Click **Remove** on the skin in use to go back to the default view.
- **Settings**: Each skin has its own color and display settings. Change them in the details panel that opens when you click the skin's row, or in Settings → Skin. Uninstalling is also done from the details panel.
- **Default view**: "Default view" at the top of the Skins tab is how tabs look without a skin. Click its row to choose a [color theme](./browsing#color-themes).
- **Ratings and tags**: You can set ratings (stars) and add or remove tags inside a skin too (in skins that support it: CoverFlow and Cinema). Changes show up right away in the right panel and the viewer.
- **Hover previews**: "Hover preview" in Settings → Display settings → Mouse hover also applies to skins' lists.
- **Back and forward**: In skins that support it (Cinema, Archive Shelf), use `Alt` + `←` / `Alt` + `→` or the mouse back / forward buttons to move between the screens you visited inside the skin. Cinema goes back between the home screen and "View all"; Archive Shelf goes back to the place and tab you had open.
- **Icon bar**: Some skins don't show the icon bar on the left edge and open it with a button (three lines) instead, for example at the skin's top left. Under "Icon panel" in Settings → Skin, you can choose "Always show" or "Menu button" for each skin ("Skin default" is what the skin chose). For a skin without that button, the icon bar stays on the left edge even if you choose "Menu button".

The official list has these skins:

| Skin | Best for | What it does |
|------|------|------|
| CoverFlow | Browsing images and videos one at a time | A 3D view that flows sideways. Move with drag, the wheel or the scrubber; double-click opens the skin's own player. Choose the item size (S / M / L); wide items are shown wider. Hovering over the centered item shows its information (type, resolution, duration, ★ and so on) above it and the contact sheet frames in a row below it. Click the information to open all of its details and edit the rating and tags. A video that stops at the center previews without sound |
| Cinema | Videos | A large hero and shelves that scroll sideways. Each shelf can be filtered by tags, folders, type and extension filters such as site (pick the value from the suggestions), with its own order. Reorder shelves by dragging the handle (⠿) in their heading. The hero and the detail view preview videos without sound, and so do cards when you hover over them. "View all" and search results can be sorted (date added, play count, last played, file name, rating, random) and narrowed with the box in their heading (combined with the search). In the detail view you can play from a contact sheet frame and edit the rating and tags |
| Archive Shelf | Manga and other archives, and images | Walk through it like a bookshelf: source → folder → archives and images, with a breadcrumb at the top. Sorting and name search (partial match). Favorites are colored stars you can put on folders, archives and images, and filter by color. On the Favorites tab you can reorder them by drag and drop and stack them into groups. Folder cards show an archive or image inside them as a cover; right-click a folder to choose another ("Back to automatic" undoes it). Archive cards carry the same kind of mark as folders. The background image can be turned off in favor of black, white or a color of your choice |

<Shots dir="/screenshots/features/" :items="[{ src: 'skin-coverflow.webp', label: 'CoverFlow' }, { src: 'skin-cinema.webp', label: 'Cinema' }, { src: 'skin-cinema-detail.webp', label: 'Cinema details' }, { src: 'skin-cinema-refine.webp', label: 'Refining Cinema search results', mark: [66.5, 10.3, 20.5, 3.9] }, { src: 'skin-archive.webp', label: 'Archive Shelf' }, { src: 'skin-archive-folders.webp', label: 'Archive Shelf folder covers' }, { src: 'skin-archive-cover-picker.webp', label: 'Choosing a cover (right-click)' }]" />

<Shots :items="[{ src: '/screenshots/features/skin-panel.webp', label: 'Color theme of the default view', mark: [18.5, 13, 21.8, 40], focus: [0, 6, 50, 56] }, { src: '/screenshots/features/settings-skin.webp', label: 'Settings → Skin' }]" />

The main settings of each skin:

| Skin | Main settings |
|------|------|
| CoverFlow | Item size (S / M / L), Show info card, Show contact sheet, Preview the centered video |
| Cinema | Adding and filtering shelves, the "View all" limit, the hero's display order (Date added / Random) and automatic switching, "Preview videos (muted)", "Loop the preview", "Open details with a single click on a thumbnail", "Sites to show even without a duration" (sites such as Netflix whose web bookmarks have no duration) |
| Archive Shelf | Show file extensions, Show folder covers automatically, Show background image, Background color when the image is off (Black / White / Custom) |

## Safety {#safety}

- **From the official index**: The app checks that the downloaded file matches the index. Extensions with the **Third-party** badge were made by someone else.
- **From GitHub, a file, or a list you added**: The contents haven't been checked. Use the confirmation dialog to check where it came from and what permissions it requests before installing it.
- **Extensions that include an executable**: The executable runs with your privileges on this PC, and WhiteCanvas can't restrict what it does. Only install ones whose author and source you trust.

## Related pages

- [Bundled Extensions](/en/bundled-extensions): the extensions that ship with the app
- [Official Extensions](/en/official-extensions): official extensions that aren't bundled, installed from the index
- [Remote Viewer](./remote-viewer): view your library from a browser on a phone or another PC
- [Other features](./more-features#bundled-extension-features): what the bundled extensions can do
- If you build extensions, see [Extension Development](/en/develop/)
