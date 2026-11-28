<script setup>
import { withBase } from 'vitepress'
// 一覧に載せるためのファイル（public/extension-template/）。npm run sync-template が本体から写す
const tpl = (name) => withBase(`/extension-template/${name}`)
</script>

# Distributing

How to get others using the extensions and skins you build. To run them on your own machine first, see [Running Locally](/en/develop/local).

## Ways to distribute {#ways}

There are two ways. **If other people will use your extension, list it in the index.**

| | [List it in the index](#publish) (recommended) | [Distribute by hand](#manual) |
|---|---|---|
| Installing | One click from **Browse** in the app's Extension panel | Download the `.wce` and use **Add from file**, or use **Add from GitHub** with the repository URL |
| Updates | When you release a new version, the app shows **Update** | Installed from GitHub: the app shows **Update**. Shared as a file: users reinstall it themselves |
| Safety | The SHA-256 is checked after download. Extensions with Native code are marked | No check. Before installing, users see the requested permissions and whether it contains Native code |
| WhiteCanvas versions | The app picks the version that works on the user's WhiteCanvas | Users pick |
| Your effort | Register once. After that, just push a tag | Build and upload a `.wce` for every version |

Distributing by hand suits extensions you don't list: ones for your own use, builds you want someone to try, or ones you sell.

## List it in the index (recommended) {#publish}

This section shows how to get your extension or skin into **Browse** in WhiteCanvas's Extension panel. You **register your repository once** with the index ([WhiteCanvas-registry](https://github.com/WhiteCanvas-dev/WhiteCanvas-registry)). After that, every Release you create in your own repository shows up in the index as a new version.

All official extensions are listed the same way ([real examples](#examples)).

### What can be listed {#publish-free}

The index lists only extensions and skins that **anyone can install and use for free**. The `.wce` in your Release must work without a purchase, a license key, or a subscription to unlock it.

- **Fine**: a link for donations or sponsorship, paid support, and features that use the user's own account or API key for an outside service (such as an AI provider)
- **Not listed**: extensions that are sold, or that need a purchase from you to work

Selling extensions and skins is allowed by the [Terms of Use](/en/terms). Distribute the ones you sell [by hand](#manual).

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

::: tip Native / Hybrid
The release workflow doesn't compile anything. Put the built executable in `bin/` and commit it before you release ([Building the executable](/en/develop/local#native-build)). We recommend leaving the `native/` source out with `.wceignore`.
:::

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

::: tip License
These two files are under [MIT-0](https://opensource.org/license/mit-0): change and share them freely, with no need to keep a copyright notice. Your extension's own license is up to you; put a `LICENSE` file in your repository (the official extensions use MIT).
:::

To build the same `.wce` on your machine and try it, see [With the script](/en/develop/local#local-build). To leave files out, see [Keeping files out of the `.wce`](/en/develop/local#wceignore).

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

The index lists the 3 newest versions plus the last version for each `minAppVersion`. That way, even after your latest version starts requiring a newer WhiteCanvas, there's still a version that installs on older ones. **When you start using a new API, raise `minAppVersion` to the WhiteCanvas version that added it.** If you forget, older WhiteCanvas versions will install a version that doesn't work on them. "Add from GitHub" works the same way: it picks the newest release that works with the user's WhiteCanvas.

#### Bump the version only when you distribute {#when-to-bump}

You don't need to bump the version every time you change something during development.

| When | How | Bump the version? |
|------|-----|-------------------|
| Trying it yourself while developing | Pick your source folder in DevTools' **Dev Installer** ([Dev Installer](/en/develop/dev-extensions#dev-installer)) | No. It reinstalls without looking at the version |
| Trying a `.wce` yourself | **Add from file** | No. An extension with the same `id` is replaced |
| Having someone else try it | Bump the version, push the tag, and mark the Release as a **pre-release** on GitHub | Yes |
| Publishing | Bump the version and push the tag | Yes |

- **A version's `.wce` can't be replaced once it is published.** The release workflow refuses to overwrite a Release that already has a `.wce`. If the contents changed under the same version, people who already installed it would keep the old contents while new installs get the new ones. After a fix, bump the version, for example `1.0.1` → `1.0.2`.
- **Draft and pre-release Releases are not picked up by the index.** Publish test builds as pre-releases to share them without listing them.
- **Pre-release version numbers such as `1.1.0-beta.1` work too.** WhiteCanvas compares versions in semver order, so `1.1.0-beta.1` comes before the final `1.1.0` (`1.1.0-beta.1` < `1.1.0-rc.1` < `1.1.0` < `1.1.1`). A pre-release version in a normal Release is listed in the index and reaches people as an update, so if you only want testers to try it, publish it as a pre-release.

### README and images {#readme}

`README.md` at the top of your repository is shown in the app's detail view, which opens when you click an entry in **Browse**.

- `README.md` is your main README. Add other languages as `README.<language>.md` (for example `README.ja.md`). The app shows the one that matches its display language, or `README.md` if none does.
- Keep images in the same repository and use relative paths (for example `![Screen](docs/screenshot.webp)`). PNG, JPG, WebP, GIF, and SVG are supported, up to 8 MB each. External images and images outside the folder (`..`) are not shown.
- You can use HTML, but only what documents need gets through: `<img width>`, `<p align>`, `<div>`, `<span>`, `<details>`, `<kbd>`, tables, and so on. `<script>`, `style` / `class` attributes, `<iframe>`, and `<video>` are dropped.

The README is read from your default branch, so edits show up in the detail view without a new version. The icon comes from `icon` in the `manifest.json` inside your latest `.wce`.

### If it includes Native code {#publish-native}

The workflow doesn't compile anything. **Commit your built executables to the repository** (for example `bin/windows/plugin.exe`, the path that `nativeEntry` in `manifest.json` points to; see [Building the executable](/en/develop/local#native-build)).

- Your source (such as `native/`) works fine inside the `.wce` but only adds size, so we recommend leaving it out with `.wceignore`. Keeping the source readable in the repository makes it easier for users to trust your extension.
- An extension that listens on the network or draws inside the app's window should list `net:listen` / `window:embed` in the manifest's `permissions` ([Declared-only permissions](/en/develop/runtimes#declared-permissions)). They are shown to the user in the confirmation before installing.
- The index lists the OSes in `nativeEntry` as supported platforms. **Browse** and the detail view show an **Includes an executable** badge.
- Say in your README **that the extension includes Native code, what it does, and where the source is** ([Notes for Native code](/en/develop/local#native-notes)).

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

Minimal samples (`hello-ext`, `hello-native`, `skin-hello`) are in [WhiteCanvas-samples](https://github.com/WhiteCanvas-dev/WhiteCanvas-samples). It keeps several samples in one repository for reading and is not in the index. An extension you list in the index needs a repository of its own, like the official ones above.

## Distribute several together (packs) {#pack}

A **pack** installs several extensions and skins together (the same idea as an extension pack in VS Code). Use it to hand out related extensions as one set. You can list other authors' extensions too.

A pack has no code of its own and requests no permissions; the extensions inside do the work. A pack is also a `.wce`, and you distribute it the same way as an extension ([list it in the index](#publish) or [distribute by hand](#manual)).

### Kinds of packs {#pack-kinds}

| | Meta pack | Bundle pack |
|---|---|---|
| `type` | `"meta-pack"` | `"bundle"` |
| How you list the contents | Extension IDs in `dependsOn` | Paths of the `.wce` files inside, in `bundles` |
| What the `.wce` holds | Only `manifest.json` | `manifest.json` and the `.wce` files to install |
| Where the contents come from | Fetched from the index (what **Browse** shows) at install time | Installed from inside the pack (no network needed) |
| Good for | Grouping extensions that are in the index | Grouping ones that are not in the index, or handing them over offline |

If you are unsure, use a **meta pack**. The extensions inside are updated one by one, and you only rebuild the pack when you add or remove something.

### Make a meta pack {#pack-meta}

Put a single `manifest.json` in a repository.

```json
{
  "id": "alice.photo-pack",
  "name": "Photo Pack",
  "description": "Installs the extensions I use to organize photos.",
  "author": "alice",
  "version": "1.0.0",
  "minAppVersion": "0.1.0",
  "type": "meta-pack",
  "dependsOn": ["alice.photo-tagger", "alice.exif-panel", "bob.dup-finder"]
}
```

- The IDs in `dependsOn` must be in the user's index (the official index and any index the user added). One that is not there is shown as "can't be installed" and skipped; the rest are installed
- Core extensions are not installed even if listed (they are always there)
- With **Add from GitHub**, telling people the repository URL is enough. No Release and no build are needed

### Make a bundle pack {#pack-bundle}

Put the `.wce` files in `bundles/` and list them in `bundles` in `manifest.json`.

```
my-pack/
├── manifest.json
└── bundles/
    ├── photo-tagger.wce
    └── exif-panel.wce
```

```json
{
  "id": "alice.starter-pack",
  "name": "Starter Pack",
  "version": "1.0.0",
  "minAppVersion": "0.1.0",
  "type": "bundle",
  "bundles": [
    { "file": "bundles/photo-tagger.wce" },
    { "file": "bundles/exif-panel.wce" }
  ]
}
```

When you build it with [`pack-wce.mjs`](/en/develop/local#build), only the `.wce` files listed in `bundles` go in (it stops if a listed file is missing).

- A bundle pack cannot contain another bundle pack (it can contain a meta pack)
- When you raise the version of an extension inside, replace its `.wce` and raise the pack's `version` too
- To distribute on GitHub, **attach the pack's `.wce` to a Release** (the [Release workflow](#workflow) works as it is; commit the `.wce` files under `bundles/`)

### What users see {#pack-user}

- The confirmation before installing lists **each extension inside**, with what happens to it (install, update, already installed, can't be installed), the permissions it requests, and whether it includes an executable
- An extension that is already installed is updated only when the bundle pack has a newer version. A meta pack leaves installed ones as they are
- The installed pack appears at the top of the list in the Extension panel, and the extensions inside appear as regular rows. Each can be updated, disabled, or removed on its own
- When a user uninstalls the pack, **the extensions inside can be removed together** (core extensions and ones that belong to another pack stay)
- When you release a new version of the pack, users see "Update available". Updating installs anything you added

### List a pack in the index {#pack-publish}

The steps are the same as for an extension ([List it in the index](#publish)): set up a repository, create a Release, and send a registration issue. The `id` rule (`<owner>.<name>`) is the same too.

- The extensions in a meta pack's `dependsOn` should be ones that are in the index
- The contents of a bundle pack are checked at registration and on every Release (each `.wce` in `bundles` exists, and there is no bundle pack inside)
- The conditions in [What can be listed](#publish-free) apply to what is inside a pack as well

## Distribute by hand {#manual}

To share without listing it (for your own use, for someone to try, or to sell it), [build a `.wce`](/en/develop/local#build) and hand it over, or share your GitHub repository.

| How you share it | How users install it |
|------------------|----------------------|
| Send the `.wce` file | **Add from file** in the Extension panel |
| Share the GitHub repository URL | **Add from GitHub** in the Extension panel ([details](/en/develop/local#github)) |
| Publish your own list (`index.json`) and share its URL | Add the URL under Settings → Extension → **Extension lists**, then install from **Browse** ([details](/en/guide/extensions#lists)) |

Whichever way you share it, users see a [confirmation dialog](/en/guide/extensions#confirm) before installing, showing the `permissions` in your manifest and whether it contains Native code.

A list uses the same format as the [WhiteCanvas-registry README](https://github.com/WhiteCanvas-dev/WhiteCanvas-registry/blob/main/README.md). WhiteCanvas doesn't promote unofficial lists; whoever publishes a list is responsible for its contents and for keeping it running.

Extensions shared as a file don't get updates from the app. Share new versions the same way. If people installed it from GitHub, publishing a new release (or committing to the branch, if you don't use releases) makes **Update** appear in their app.

## Related pages

- [Running Locally](/en/develop/local): installing, reinstalling, and building a `.wce`
- [manifest.json reference](/en/reference/manifest)
- [Index format (WhiteCanvas-registry)](https://github.com/WhiteCanvas-dev/WhiteCanvas-registry#readme)
