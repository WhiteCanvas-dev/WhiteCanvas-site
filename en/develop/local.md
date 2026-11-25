<script setup>
import { withBase } from 'vitepress'
// The script that builds a .wce (public/extension-template/). npm run sync-template copies it from the WhiteCanvas repository
const tpl = (name) => withBase(`/extension-template/${name}`)
</script>

# Running Locally

How to install what you build into your own WhiteCanvas and run it. While developing, the easiest way is the **Dev Installer** in [Extensions for Development](/en/develop/dev-extensions). To share your work with others, see [Distributing](/en/develop/distribute).

## Installing {#install}

| Method | Steps | Best for |
|--------|-------|----------|
| Dev Installer | In DevTools' **Dev Installer**, pick your **source folder** and install ([how to use it](/en/develop/dev-extensions#dev-installer)) | Development. Reinstall without zipping |
| Add from file | Icon rail **Extension** icon → **Add from file** in the Extension panel, then pick the `.wce` (skins: from the **Skins** tab) | Trying a `.wce` you built, or installing one someone gave you |
| Add from GitHub | Enter a repository URL under **Add from GitHub** in the Extension panel ([details](#github)) | Installing an extension kept on GitHub without listing it, or having someone try it |
| Put it in the profile folder | Place the `.wce` in `<profile>/extensions/` (skins: `<profile>/skins/`) and start the app | Installing or swapping several at once |
| Install from the index | Press **Install** in **Browse** in the Extension panel | Anything listed in the index (to list yours, see [Distributing](/en/develop/distribute#publish)) |

With **Add from file** and **Add from GitHub**, a [confirmation dialog](/en/guide/extensions#confirm) appears before installing. It shows the user the `permissions` in your manifest and whether the extension contains executables. Dev Installer and putting it in the profile folder don't show it.

Installed `.wce` files are copied into the profile's `extensions/` folder (skins: `skins/`). On every startup the app compares the `.wce` files there with what's installed: **if the version differs, it unpacks the file again**, and if a `.wce` has disappeared, it uninstalls that extension.

### Add from GitHub {#github}

You can install extensions that aren't in the index straight from a GitHub repository. Enter the repository URL under **Add from GitHub** in the Extension panel.

| URL | What gets installed |
|-----|---------------------|
| `https://github.com/<owner>/<repository>` | The `.wce` from the newest release (drafts and pre-releases excluded) that works with the user's WhiteCanvas (releases whose `minAppVersion` / `maxAppVersion` don't match are skipped). If there are no releases, the contents of the default branch |
| `https://github.com/<owner>/<repository>/tree/<branch>` | The contents of that branch |

Branch contents are packed into a `.wce` with the same rules as [the script](#local-build) (anything in [what to leave out](#wceignore) is skipped). **Nothing is built.** If the extension includes Native code, the executable must be committed to the repository (otherwise you get an error). Only public repositories are supported.

Before installing, the app shows a [confirmation](/en/guide/extensions#confirm) with the name, version, source, requested permissions, and whether it includes an executable. It doesn't go through the official index, so its contents haven't been checked. Check the source repository before you install it.

Extensions installed from GitHub remember where they came from, so the app can check them for updates. For ones installed from a release, **Update** appears when there's a newer release version; for ones installed from a branch, when there's a newer commit (checked once a day at startup, and with the check-for-updates button in the Extension panel).

## Reinstalling after a change {#reinstall}

::: warning Editing the source isn't enough
An installed extension runs from a copy unpacked into the profile. Editing the source folder doesn't change the installed extension. Reinstall after each change.
:::

| Installed with | How to reinstall | Bump the version? |
|----------------|------------------|-------------------|
| Dev Installer | Just press **Install** again (the path stays in the box) | No |
| Add from file | Rebuild the `.wce` and use **Add from file** again (an extension with the same `id` is replaced) | No |
| Profile folder | Rebuild the `.wce`, replace the file, and restart the app | **Yes** (the same version isn't unpacked again) |

If the behavior doesn't change, disable and re-enable the extension, or restart the app. You only need to bump the version when you distribute it ([Bump the version only when you distribute](/en/develop/distribute#when-to-bump)).

Uninstalling deletes the extension's metadata, settings, and secrets (keystore values). To reinstall, install over the existing one instead of uninstalling first.

## Building a `.wce` {#build}

With the Dev Installer, you don't need a `.wce` while developing. Build one to try it with **Add from file**, or to give it to someone.

### What's inside a `.wce` {#contents}

A `.wce` is **a ZIP archive with a different extension**. Put `manifest.json` at the **top level** of the ZIP, and include the files the manifest refers to, at their relative paths.

```text
my-extension.wce
├── manifest.json          # Required (top level of the ZIP)
├── plugins/main.js        # entry
├── locales/ja.json        # locales
├── locales/en.json
└── bin/windows/plugin.exe # nativeEntry (if it includes Native code)
```

### With the script (recommended) {#local-build}

Use the same script the release workflow uses when you list your extension (<a :href="tpl('pack-wce.mjs')" download="pack-wce.mjs">pack-wce.mjs</a>). It needs Node.js (20.15 / 22.2 or later). It leaves out files you don't need and produces the same file from the same contents every time.

```bash
# Builds <id>-<version>.wce into dist/ from the folder's contents and prints its SHA-256
node pack-wce.mjs <extension folder> --out dist
```

In a repository you list in the index, the script lives at `.github/scripts/pack-wce.mjs` ([Distributing](/en/develop/distribute#workflow)).

### By hand {#manual-build}

You can build one without Node.js: zip the **contents** of the folder and change the extension to `.wce`.

**In File Explorer (Windows)**

1. Open your extension folder and select everything inside it (`manifest.json`, `plugins`, and so on). Don't select the folder itself.
2. Right-click → **Compress to ZIP file** (on Windows 10, **Send to** → **Compressed (zipped) folder**).
3. Rename the resulting `.zip` to something like `my-extension.wce`.

**From the command line**

The `tar` command that ships with Windows 10 and later can write a ZIP-format `.wce` directly. Run it inside your extension folder.

```bash
# Pack the folder's contents (manifest.json and so on) into my-extension.wce one level up
cd C:/work/my-extension
tar --format zip -cf ../my-extension.wce *
```

When building by hand, move anything not used at run time (Native source code, the `target/` build output, notes, and so on) elsewhere first, or don't select it when you compress (it works fine inside the `.wce`, but only adds size).

### Keeping files out of the `.wce` {#wceignore}

When you build with the script, these never go into the `.wce`, at any depth:

- `target`, `node_modules`, `.git`, `.github`, `.gitattributes`, `.gitignore`, `.wceignore`, `.wcefetch.json`
- `*.wce` (earlier builds)

To leave out anything else, put a `.wceignore` at the top level with one name per line (`#` starts a comment). Any folder or file with a matching name, at any depth, is left out.

```text
# Not needed at run time
native
notes.md
```

### Including large files that cannot live in the repository {#wcefetch}

GitHub limits a file to 100 MB, and even smaller files of tens of megabytes bloat the repository when you commit one per version. A file like a bundled third-party library or a model can stay out of the repository and be **downloaded when the `.wce` is built**. The `.wce` your users receive already contains it, so nothing is downloaded on their machine.

Put a `.wcefetch.json` at the top level:

```json
{
  "files": [
    {
      "path": "bin/windows/big-library.dll",
      "url": "https://github.com/<owner>/<repository>/releases/download/<tag>/big-library.dll",
      "sha256": "<64 lowercase hex digits>"
    }
  ]
}
```

- Before building the `.wce`, the script checks each file against its sha256. Only a file that is missing or different is downloaded from `url` (with `curl`) and checked again; the build stops if it still does not match. A file that is already there with the right sha256 is used as is.
- `url` must start with `https://` and be reachable without signing in (the release workflow has to download it). `path` must be inside the extension folder.
- Add the file to `.gitignore` so it is not committed. `.wcefetch.json` itself does not go into the `.wce`.
- To update the file, change `url` and `sha256` together and raise the extension's version.

::: warning Installing from a branch does not download
When someone installs a branch with [Add from GitHub](#github), the files in `.wcefetch.json` are not downloaded. Distribute an extension that uses this through the `.wce` of a release.
:::

When you bundle a file someone else made, follow its license (include the license text, say where the source is, and so on).

## If it includes Native code {#native}

### Building the executable {#native-build}

For a Native or Hybrid extension, build the executable yourself and put it where `nativeEntry` in the manifest points. Even when you list it in the index, the release workflow **doesn't compile anything**; it only packs your repository into a `.wce`. Before you release, put the built executable in `bin/` and commit it. If you forget, or it's out of date, the workflow still creates the Release.

```powershell
# Rust example: build in native/, then copy the exe to the path in nativeEntry
cd native
cargo build --release
Copy-Item target/release/<package-name>.exe ../bin/windows/plugin.exe
cd ..
git add bin/windows/plugin.exe
```

The `native/` source works fine inside the `.wce`, but it only adds size, so we recommend leaving it out with a `.wceignore` at the top level that contains `native` ([Keeping files out of the `.wce`](#wceignore)). Build output (`target/`) is left out without listing it.

### Notes {#native-notes}

- List the executable per OS in the manifest's `nativeEntry` (`{ "windows": "bin/windows/plugin.exe" }`). The app uses the path for the OS it's running on (`windows`, `macos`, or `linux`). Ship an executable for each OS you support.
- When reinstalling, the app stops a running Native process before replacing its files.
- Keep persistent data, such as downloaded models, in the `dataDir` passed in `initialize`. The extension's own folder is recreated on every reinstall, while `dataDir` survives reinstalls and uninstalls.
- A Native executable runs with the user's privileges and the app cannot restrict it. When you share it, say in your README or elsewhere **that the extension includes Native code, what it does, and where the source is**, so that users can decide to trust it ([Runtimes](/en/develop/runtimes#native-runtime)).

## Versions {#versions}

| Field | Details |
|-------|---------|
| `version` | The extension's own version (e.g. `1.2.0`). Bump it when you distribute |
| `minAppVersion` | The oldest WhiteCanvas version it works with (semver). Installation fails on older apps |
| `maxAppVersion` | The newest version it's guaranteed to work with (optional). Installation fails on newer apps |

Write `version`, `minAppVersion`, and `maxAppVersion` in semver form such as `1.2.0` (`1.2.0-beta.1` for a pre-release). Any other format is rejected at install time.

## Related pages

- [Extensions for Development](/en/develop/dev-extensions): using DevTools and the Dev Installer
- [Distributing](/en/develop/distribute): listing in the index so it appears in the app's Browse
- [manifest.json reference](/en/reference/manifest)
- [Runtimes (JS / Native / Hybrid)](/en/develop/runtimes)
