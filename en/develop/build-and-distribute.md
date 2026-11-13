<script setup>
import { withBase } from 'vitepress'
// 一覧に載せるためのファイル（public/extension-template/）。npm run sync-template が本体から写す
const tpl = (name) => withBase(`/extension-template/${name}`)
</script>

# Build & Distribute

Extensions, including skins, are installed and distributed as `.wce` files. A `.wce` is **a ZIP archive with a different extension**.

## Ways to distribute {#ways}

There are two ways. **If other people will use your extension, list it in the index.**

| | [List it in the index](#publish) (recommended) | [Distribute by hand](#manual) |
|---|---|---|
| Installing | One click from **Browse** in the app's Extension panel | Download the `.wce`, then **Add from file** or **Add from URL** |
| Updates | When you release a new version, the app shows **Update** | Users reinstall it themselves |
| Safety | The SHA-256 is checked after download. Extensions with Native code are marked | No check |
| WhiteCanvas versions | The app picks the version that works on the user's WhiteCanvas | Users pick |
| Your effort | Register once. After that, just push a tag | Build and upload a `.wce` for every version |

Distributing by hand suits extensions you don't list: ones for your own use, or builds you want someone to try.

## What's inside a `.wce`

Put `manifest.json` at the **root** of the ZIP, along with the files the manifest refers to, at their relative paths.

```text
my-extension.wce
├── manifest.json          # Required (at the ZIP root)
├── plugins/main.js        # entry
├── locales/ja.json        # locales
├── locales/en.json
└── bin/windows/plugin.exe # nativeEntry (if you ship Native code)
```

## List it in the index (recommended) {#publish}

This section shows how to get your extension or skin into **Browse** in WhiteCanvas's Extension panel. You **register your repository once** with the index ([WhiteCanvas-registry](https://github.com/WhiteCanvas-dev/WhiteCanvas-registry)). After that, every Release you create in your own repository shows up in the index as a new version.

All official extensions are listed the same way ([real examples](#examples)).

### How it works {#publish-flow}

| When | What you do | What the index does |
|------|-------------|---------------------|
| Once | 1. Set up a repository<br>2. Add the release workflow<br>3. Create your first Release<br>4. Send a registration issue | Checks it automatically (repository, Release, `id`) and opens a registration pull request (merged by a maintainer) |
| For every version | Bump `version` and push a `v<version>` tag | Visits your Releases every 6 hours and picks up new versions |

The only thing you write into the index is **where your repository is**. The index reads everything else — the version, the WhiteCanvas versions it supports, the hash, the icon, and where the README is — from your `.wce` and your repository.

### 1. Set up a repository {#repository}

Create one **public GitHub repository** per extension (or skin), with `manifest.json` **at the top level**. The index can't read private repositories.

What goes in it depends on the kind of extension. Pick the tab that matches what you're making. Each kind has an official repository you can copy.

::: code-group

```text [JS]
my-extension/
├── manifest.json            # Required (top level). "entry": "plugins/main.js"
├── plugins/main.js          # The extension itself (JS)
├── locales/ja.json          # Translations (optional)
├── locales/en.json
└── (the files under "All kinds" below)
```

```text [Skin]
my-skin/
├── manifest.json            # Required (top level). "type": "skin"
├── skin/
│   ├── layout.html          # The screen's structure (template)
│   ├── setup/*.js           # Behavior (loaded in file-name order)
│   └── styles/*.css         # Look
├── locales/ja.json          # Translations (optional)
├── locales/en.json
└── (the files under "All kinds" below)
```

```text [Native / Hybrid]
my-native-extension/
├── manifest.json            # Required (top level). "nativeEntry": { "windows": "bin/windows/plugin.exe" }
├── bin/windows/plugin.exe   # The built executable (build it yourself and commit it)
├── native/                  # Source of the executable (for example a Rust Cargo project)
├── plugins/main.js          # Hybrid only (the JS part). "runtime": "hybrid"
├── .wceignore               # Contains "native" (keeps the source out of the .wce)
└── (the files under "All kinds" below)
```

```text [All kinds]
├── README.md                # Your main README (shown in the app's detail view)
├── README.ja.md             # Other languages (optional)
├── docs/screenshot.webp     # Images for the README (optional)
├── .gitattributes           # Keeps line endings consistent (optional)
├── .gitignore               # (optional)
└── .github/
    ├── workflows/release.yml   # (added in step 2)
    └── scripts/pack-wce.mjs    # (added in step 2)
```

:::

| Kind | Key parts of `manifest.json` | Real example |
|------|------------------------------|--------------|
| JS | `"entry": "plugins/main.js"` | [WhiteCanvas-ext-quick-flag](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-quick-flag) |
| Skin | `"type": "skin"`. The screen lives in `skin/` ([Building Skins](/en/develop/skins)) | [WhiteCanvas-skin-coverflow](https://github.com/WhiteCanvas-dev/WhiteCanvas-skin-coverflow) |
| Native | `"runtime": "native"`, `"nativeEntry": { "windows": "bin/windows/plugin.exe" }` | [WhiteCanvas-ext-archive-7z](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-archive-7z) |
| Hybrid (JS + Native) | `"runtime": "hybrid"`, `"entry": { "js": "plugins/main.js" }`, `"nativeEntry"` | [WhiteCanvas-ext-wd.tagger](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-wd.tagger) |

To choose between them, see [Runtimes (JS / Native / Hybrid)](/en/develop/runtimes).

You can name the repository anything you like (official ones use `WhiteCanvas-ext-<id>` for extensions and `WhiteCanvas-skin-<name>` for skins). Set `id` in `manifest.json` to **the repository owner (your GitHub user or organization name) + `.` + a name** (for example `alice.photo-tagger` for the repository `alice/photo-tagger`). GitHub names are unique, so your `id` won't clash with other authors' without you having to search the index. Case doesn't matter ([manifest.json reference](/en/reference/manifest)).

::: warning Don't change the `id` after you publish
The `id` decides where the extension is installed and where its settings and saved data are kept, and other extensions refer to it (`dependsOn` and so on). Changing it makes a different extension, and users lose their settings and data.
:::

#### Native / Hybrid: build the executable yourself and commit it {#native-build}

The release workflow **doesn't compile anything**; it only packs your repository into a `.wce`. Before you release, build the executable on your machine, put it in `bin/`, and commit it. If you forget, or it's out of date, the workflow still creates the Release.

```powershell
# Rust example: build in native/, then copy the exe to the path in nativeEntry
cd native
cargo build --release
Copy-Item target/release/<package-name>.exe ../bin/windows/plugin.exe
cd ..
git add bin/windows/plugin.exe
```

The `native/` source works fine inside the `.wce`, but it only adds size, so we recommend leaving it out with a `.wceignore` at the top level that contains `native` ([Keeping files out of the `.wce`](#wceignore)). Build output (`target/`) is left out without listing it.

### 2. Add the release workflow {#workflow}

Two files are required. Use them **as they are**; there is nothing to edit.

**Add them with a command (recommended)**

Run this one line at the top level of your repository. It works the same in PowerShell and Git Bash (it uses `curl.exe`, which ships with Windows 10 and later; in PowerShell, `curl` is an alias for another command, so write `.exe`). If the files already exist, they are replaced with the latest version, so you can also use it to update.

```bash
curl.exe -fsSL --create-dirs -o .github/workflows/release.yml https://whitecanvas-dev.github.io/WhiteCanvas-site/extension-template/release.yml -o .github/scripts/pack-wce.mjs https://whitecanvas-dev.github.io/WhiteCanvas-site/extension-template/pack-wce.mjs
```

**Add them from a ZIP**

<a class="wc-download" :href="tpl('whitecanvas-extension-template.zip')" download>whitecanvas-extension-template.zip</a>

Download it and extract it at the **top level** of your repository. You get a `.github/` folder (folders starting with `.` may be hidden in File Explorer).

| File | Put it at | What it does |
|---|---|---|
| <a :href="tpl('release.yml')" download="release.yml">release.yml</a> | `.github/workflows/release.yml` | Runs when you push a `v*` tag, builds the `.wce`, and attaches it to a Release |
| <a :href="tpl('pack-wce.mjs')" download="pack-wce.mjs">pack-wce.mjs</a> | `.github/scripts/pack-wce.mjs` | Builds the `.wce`. Needs only Node (no extra packages) |

::: details Contents of .github/workflows/release.yml

<<< @/public/extension-template/release.yml{yaml}

:::

::: details Contents of .github/scripts/pack-wce.mjs

<<< @/public/extension-template/pack-wce.mjs{js}

:::

The workflow:

- Compares the `version` in `manifest.json` with the tag and **fails if they differ**, so a `.wce` never ships under the wrong label.
- Produces **the same file** from the same contents, whenever and wherever it runs (files are sorted by name, and timestamps are fixed). The index lists this file's SHA-256, and the app checks it after downloading.
- Pins the actions it uses (`actions/checkout`, `actions/setup-node`) to a commit rather than a tag. When you update one, take the commit from the action's official release and change the version comment next to it at the same time.

#### Optional: `.gitignore` and `.gitattributes` {#optional-files}

You can release without them. Decide for yourself whether to add them. If you already have these files, don't replace them; add the contents below instead.

| File | What it's for | Without it |
|---|---|---|
| <a :href="tpl('gitignore')" download=".gitignore">.gitignore</a> | Keeps `.wce` files you build locally (`dist/`) and Native build output (`target/`) out of your commits | You may commit them by accident |
| <a :href="tpl('gitattributes')" download=".gitattributes">.gitattributes</a> | Normalizes text files to LF | Releases still work. A `.wce` you build locally may have a different SHA-256 from the Release's |

::: details What to add to .gitignore

<<< @/public/extension-template/gitignore{txt}

:::

::: details What to add to .gitattributes

<<< @/public/extension-template/gitattributes{txt}

:::

#### Keeping files out of the `.wce` {#wceignore}

These never go into the `.wce`, at any depth:

- `target`, `node_modules`, `.git`, `.github`, `.gitattributes`, `.gitignore`, `.wceignore`
- `*.wce` (earlier builds)

To leave out anything else, put a `.wceignore` at the top level with one name per line (`#` starts a comment). Any folder or file with a matching name, at any depth, is left out.

```text
# Not needed at run time
native
notes.md
```

#### Building a `.wce` locally {#local-build}

The workflow's script works on your machine too (Node 20.15 / 22.2 or later).

```bash
# Writes <id>-<version>.wce into dist/ and prints its SHA-256
node .github/scripts/pack-wce.mjs . --out dist
```

### 3. Create your first Release {#release}

Set `version` in `manifest.json`, commit, then tag the commit as `v<version>` and push the tag.

```bash
git tag v1.0.0
git push origin v1.0.0
```

Within a few minutes, `<id>-1.0.0.wce` appears under your repository's Releases. You can follow the run on the Actions tab. To redo a version (a missing or failed release), run the **release** workflow from **Run workflow** on the Actions tab and give it the existing tag.

### 4. Register with the index {#register}

Open the [registration issue form](https://github.com/WhiteCanvas-dev/WhiteCanvas-registry/issues/new?template=register.yml), enter your repository (`alice/photo-tagger` or its GitHub URL), and submit. **No fork or pull request needed.**

Within a few minutes, a bot checks that:

- The repository is public and has a Release with a `.wce` attached
- The `version` in `manifest.json` matches the Release tag
- The `id` starts with the repository owner's name + `.`
- The `id` isn't already taken

You don't need to enter the `id`; it is read from `manifest.json` in your Release's `.wce`.

| Result | What the bot does | What you do |
|--------|-------------------|-------------|
| Passed | Opens a registration pull request and lets you know on the issue | Nothing. Your extension is listed once a maintainer merges it |
| Failed | Comments on the issue with what to fix | Fix your repository (release again if needed), then edit the issue to run the check again |

Once merged, your extension appears in the app's **Browse**. Extensions not made by WhiteCanvas carry a **Third-party** badge (authors can't label their own work as official).

Registrations are accepted only through the issue form. A pull request is closed automatically with a pointer to the form.

### 5. Release a new version {#update}

You register only once, so there's no need to send another issue.

1. Bump `version` in `manifest.json` and commit.
2. Push a `v<version>` tag.
3. The index picks it up within 6 hours, and the app's Extension panel shows **Update**.

The index lists the 3 newest versions plus the last version for each `minAppVersion`. That way, even after your latest version starts requiring a newer WhiteCanvas, there's still a version that installs on older ones. **When you start using a new API, raise `minAppVersion` to the WhiteCanvas version that added it.** If you forget, older WhiteCanvas versions will install a version that doesn't work on them.

#### Bump the version only when you distribute {#when-to-bump}

You don't need to bump the version every time you change something during development.

| When | How | Bump the version? |
|------|-----|-------------------|
| Trying it yourself while developing | Pick your source folder in DevTools' **Dev Installer** ([Dev Installer](#dev-installer)) | No. It reinstalls without looking at the version |
| Trying a `.wce` yourself | **Add from file** | No. An extension with the same `id` is replaced |
| Having someone else try it | Bump the version, push the tag, and mark the Release as a **pre-release** on GitHub | Yes |
| Publishing | Bump the version and push the tag | Yes |

- **A version's `.wce` can't be replaced once it is published.** The release workflow refuses to overwrite a Release that already has a `.wce`. If the contents changed under the same version, people who already installed it would keep the old contents while new installs get the new ones. After a fix, bump the version, for example `1.0.1` → `1.0.2`.
- **Draft and pre-release Releases are not picked up by the index.** Publish test builds as pre-releases to share them without listing them.
- **Don't use pre-release version numbers such as `1.1.0-beta.1`.** WhiteCanvas currently compares versions as numbers split on `.`, so it would treat `1.1.0-beta.1` as newer than the final `1.1.0`. Bump test builds normally too, like `1.0.1` and `1.0.2`.

### README and images {#readme}

`README.md` at the top of your repository is shown in the app's detail view, which opens when you click an entry in **Browse**.

- `README.md` is your main README. Add other languages as `README.<language>.md` (for example `README.ja.md`). The app shows the one that matches its display language, or `README.md` if none does.
- Keep images in the same repository and use relative paths (for example `![Screen](docs/screenshot.webp)`). PNG, JPG, WebP, GIF, and SVG are supported, up to 8 MB each. External images and images outside the folder (`..`) are not shown.
- You can use HTML, but only what documents need gets through: `<img width>`, `<p align>`, `<div>`, `<span>`, `<details>`, `<kbd>`, tables, and so on. `<script>`, `style` / `class` attributes, `<iframe>`, and `<video>` are dropped.

The README is read from your default branch, so edits show up in the detail view without a new version. The icon comes from `icon` in the `manifest.json` inside your latest `.wce`.

### If it includes Native code {#publish-native}

The workflow doesn't compile anything. **Commit your built executables to the repository** (for example `bin/windows/plugin.exe`, the path that `nativeEntry` in `manifest.json` points to; see [Native / Hybrid: build the executable yourself and commit it](#native-build)).

- Your source (such as `native/`) works fine inside the `.wce` but only adds size, so we recommend leaving it out with `.wceignore`. Keeping the source readable in the repository makes it easier for users to trust your extension.
- The index lists the OSes in `nativeEntry` as supported platforms. **Browse** and the detail view show an **Includes an executable** badge.
- Say in your README **that the extension includes Native code, what it does, and where the source is** ([Notes for Native code](#native)).

### Troubleshooting {#troubleshooting}

| Symptom | Cause and fix |
|---------|---------------|
| The workflow fails with "does not match the expected version" | The tag and the `version` in `manifest.json` differ. Fix `version`, commit, and tag again |
| The registration check fails with "no Release with a .wce attached" | Create a Release first. Drafts and pre-releases don't count, and private repositories can't be read |
| The check says the id must start with the repository owner's name | Set `id` to `<owner>.<name>`, release again, then edit the issue to run the check again |
| The check says the id is already registered or taken | That `id` is already registered (check it doesn't clash with another of your own extensions). Change the `id` in `manifest.json` and release again |
| The workflow fails with "already has a .wce" | That version's `.wce` is already published and can't be replaced. Bump `version` and push a new tag |
| A new version doesn't appear in the index | The index updates every 6 hours. If it takes longer, check that the `.wce`'s `id` and `version` match the tag and your registration. A mismatching Release stops your entry at what was picked up before |
| The app's **Browse** doesn't show the update | The app keeps the index for a while. Use the **Reload the index** button in **Browse** |

### Real examples (official repositories) {#examples}

Every official extension and skin is published in the form this page describes. The full list is in [WhiteCanvas-extensions](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions#readme).

| Repository | Kind | What to look at |
|---------|------|-----------------|
| [WhiteCanvas-ext-quick-flag](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-quick-flag) | JS extension | A small layout (just `manifest.json` and `plugins/`). Settings, a search filter, and a preview badge |
| [WhiteCanvas-ext-archive-7z](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-archive-7z) | Native extension | Where to put built executables (`bin/`) and source (`native/`) |
| [WhiteCanvas-skin-coverflow](https://github.com/WhiteCanvas-dev/WhiteCanvas-skin-coverflow) | Skin | An English and Japanese README with images |

Minimal samples such as `hello-ext`, `native-test`, and `skin-hello` will be published separately as a sample collection (coming soon).

## Distribute by hand {#manual}

To distribute without listing, or to try something out, build the `.wce` yourself and hand it over. (When you list your extension, the [release workflow](#workflow) builds it for you.)

### Building a `.wce` {#manual-build}

No special tools are needed: zip the **contents** of the folder and change the extension to `.wce`.

**With File Explorer (Windows)**

1. Open your extension folder and select everything inside it (`manifest.json`, `plugins`, and so on). Don't select the folder itself.
2. Right-click → "Compress to ZIP file" (on Windows 10: "Send to" → "Compressed (zipped) folder").
3. Rename the resulting `.zip` to something like `my-extension.wce`.

**From the command line**

The `tar` command that ships with Windows 10 and later can write a ZIP-format `.wce` directly. Run it inside your extension folder.

```bash
# Pack the folder's contents (manifest.json and so on) into my-extension.wce one level up
cd C:/work/my-extension
tar --format zip -cf ../my-extension.wce *
```

Anything not used at run time (Native source code, the `target/` build output, notes, and so on) works fine inside the `.wce` but only adds size. Move it elsewhere first, or don't select it when you compress.

## Installing

| Method | Steps | Best for |
|--------|-------|----------|
| Install from the index | Icon rail **Extension** icon → **Browse** in the Extension panel, then press **Install** on the one you want | Extensions and skins in the index (to list yours, see [List it in the index](#publish)) |
| Add from file | Icon rail **Extension** icon → **Add from file** in the extension manager, then pick the `.wce`. Add skins from the manager's **Skins** section | Normal installs |
| Add from URL | Enter the `.wce` file's URL under **Add from URL** in the extension manager (the URL must end in `.wce`) | Extensions published on the web |
| Put it in the profile folder | Place the `.wce` in `<profile>/extensions/` (skins: `<profile>/skins/`) and start the app | Installing or swapping several at once |
| Dev Installer | DevTools → **Dev Installer**, then choose the **source folder** | Testing during development |

Installed `.wce` files are copied into the profile's `extensions/` folder (skins: `skins/`). On every startup the app compares the `.wce` files there with what's installed: **if the version differs, it unpacks the file again**, and if a `.wce` has disappeared, it uninstalls that extension.

### Dev Installer

The Dev Installer reinstalls an extension straight from its source folder, without zipping. After installing, it reloads the JS, or re-applies the skin. The path stays in the input box, so after editing your source you just press the button again.

The Dev Installer is part of [WhiteCanvas DevTools](/en/develop/recommended-extensions#devtools), one of the recommended extensions for developers. Once DevTools is installed, it opens from a button in the tab bar. It also has a console showing your extension's `console.log` output and a hook log that records hooks as they fire.

## Updating

::: warning Editing the source isn't enough
An installed extension runs from a copy unpacked into the profile. Editing the source folder doesn't change the installed extension. Always **rebuild, then reinstall** (with the Dev Installer, just pick the folder again).
:::

1. If you're distributing it, bump `version` in the manifest (not needed just to try it yourself; see [Bump the version only when you distribute](#when-to-bump)).
2. Rebuild the `.wce`.
3. Reinstall it with **Add from file** (an extension with the same ID is replaced).
4. If the behavior doesn't change, disable and re-enable the extension, or restart the app.

Only the profile-folder method treats a file with the same `version` as "the same version" and doesn't unpack it again. To reinstall that way, bump the version, or use **Add from file** or the Dev Installer instead.

Uninstalling deletes the extension's metadata, settings, and secrets (keystore values). To update, install over the existing version instead of uninstalling first.

## Versions

| Field | Details |
|-------|---------|
| `version` | The extension's own version (semver, e.g. `1.2.0`) |
| `minAppVersion` | The oldest WhiteCanvas version it works with (semver). Installation fails on older apps |
| `maxAppVersion` | The newest version it's guaranteed to work with (optional). Installation fails on newer apps |

Write them in semver form such as `1.2.0`. Any other format is rejected at install time.

## Notes for Native code {#native}

- List the executable per OS in the manifest's `nativeEntry` (`{ "windows": "bin/windows/plugin.exe" }`). The app uses the path for the OS it's running on (`windows`, `macos`, or `linux`). Ship an executable for each OS you support.
- Your Native source (such as `native/`) and build output (`target/`) aren't used at run time. They work fine inside the `.wce` but only add size, so we recommend leaving them out (with `.wceignore` when you list your extension; `target/` is left out without listing it).
- When updating, the app stops a running Native process before replacing its files.
- Keep persistent data, such as downloaded models, in the `dataDir` passed in `initialize`. The extension's own folder is recreated on every update, while `dataDir` survives updates and uninstalls.
- A Native executable runs with the user's privileges and the app cannot restrict it. On your download page or README, say **that the extension includes Native code, what it does, and where the source is**, so that users can decide to trust it ([Runtimes](/en/develop/runtimes#native-runtime)).

## Related pages

- [manifest.json reference](/en/reference/manifest)
- [Index format (WhiteCanvas-registry)](https://github.com/WhiteCanvas-dev/WhiteCanvas-registry#readme)
- [Quick Start](/en/develop/quickstart): the whole flow from writing to running
- [Runtimes (JS / Native / Hybrid)](/en/develop/runtimes)
