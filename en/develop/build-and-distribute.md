# Build & Distribute

Extensions, including skins, are installed and distributed as `.wce` files. A `.wce` is **a ZIP archive with a different extension**.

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

## Building a `.wce`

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

Leave out anything you don't want to ship (Native source code, the `target/` build output, notes, and so on) by moving it elsewhere first or not selecting it when you compress.

## Installing

| Method | Steps | Best for |
|--------|-------|----------|
| Install from the index | Icon rail **Extension** icon → **Browse** in the Extension panel, then press **Install** on the one you want | Extensions and skins in the index (to list yours, see [Listing Your Extension](/en/develop/publish)) |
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

1. Bump `version` in the manifest.
2. Rebuild the `.wce`.
3. Reinstall it with **Add from file** (an extension with the same ID is replaced).
4. If the behavior doesn't change, disable and re-enable the extension, or restart the app.

If you forget to bump `version`, the profile-folder method treats the file as "the same version" and doesn't unpack it again. Making a habit of bumping the version on every change keeps every method working.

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
- Don't put your Native source (such as `native/`) or build output (`target/`) in the `.wce`. They make the package large and aren't used at run time.
- When updating, the app stops a running Native process before replacing its files.
- Keep persistent data, such as downloaded models, in the `dataDir` passed in `initialize`. The extension's own folder is recreated on every update, while `dataDir` survives updates and uninstalls.
- A Native executable runs with the user's privileges and the app cannot restrict it. On your download page or README, say **that the extension includes Native code, what it does, and where the source is**, so that users can decide to trust it ([Runtimes](/en/develop/runtimes#native-runtime)).

## Related pages

- [Listing Your Extension](/en/develop/publish): create Releases from your own repository and appear in the app's Browse
- [manifest.json reference](/en/reference/manifest)
- [Quick Start](/en/develop/quickstart): the whole flow from writing to running
- [Runtimes (JS / Native / Hybrid)](/en/develop/runtimes)
