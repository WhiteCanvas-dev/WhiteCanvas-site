# Listing Your Extension

This page shows how to get your extension or skin into **Browse** in WhiteCanvas's Extension panel. You **register your repository once** with the index ([WhiteCanvas-registry](https://github.com/WhiteCanvas-dev/WhiteCanvas-registry)). After that, every Release you create in your own repository shows up in the index as a new version.

All official extensions are listed the same way. If you're unsure about anything, copy one of the [example repositories](#examples).

## How it works

| When | What you do | What the index does |
|------|-------------|---------------------|
| Once | 1. Set up a repository<br>2. Add the release workflow<br>3. Create your first Release<br>4. Open a registration PR | Checks the PR automatically (repository, Release, `id`) |
| For every version | Bump `version` and push a `v<version>` tag | Visits your Releases every 6 hours and picks up new versions |

The only thing you write into the index is **where your repository is**. The index reads everything else — the version, the WhiteCanvas versions it supports, the hash, the icon, and where the README is — from your `.wce` and your repository.

## 1. Set up a repository {#repository}

Create one **public GitHub repository** per extension (or skin), with `manifest.json` **at the top level**. The index can't read private repositories.

```text
my-extension/
├── manifest.json            # Required (top level)
├── plugins/main.js          # Files the manifest refers to
├── locales/ja.json          # Translations (optional)
├── locales/en.json
├── README.md                # Your main README (shown in the app's detail view)
├── README.ja.md             # Other languages (optional)
├── docs/screenshot.webp     # Images for the README (optional)
├── .gitattributes           # Keeps line endings consistent (recommended)
└── .github/
    ├── workflows/release.yml
    └── scripts/pack-wce.mjs
```

You can name the repository anything you like (official ones use `WhiteCanvas-ext-<id>` for extensions and `WhiteCanvas-skin-<name>` for skins). The `id` in `manifest.json` must not clash with any other entry in the index ([manifest.json reference](/en/reference/manifest)).

## 2. Add the release workflow {#workflow}

Copy the two files under `.github/` from an [example repository](#examples) as they are. Each one is self-contained, and there's nothing to edit.

```bash
# Run at the top of your repository
mkdir -p .github/workflows .github/scripts
BASE=https://raw.githubusercontent.com/WhiteCanvas-dev/WhiteCanvas-skin-coverflow/main
curl -fsSL -o .github/workflows/release.yml  $BASE/.github/workflows/release.yml
curl -fsSL -o .github/scripts/pack-wce.mjs   $BASE/.github/scripts/pack-wce.mjs
curl -fsSL -o .gitattributes                 $BASE/.gitattributes
```

| File | What it does |
|------|--------------|
| `.github/workflows/release.yml` | Runs when you push a `v*` tag, builds the `.wce`, and attaches it to a Release |
| `.github/scripts/pack-wce.mjs` | Builds the `.wce`. Needs only Node (no extra packages) |
| `.gitattributes` | Normalizes text files to LF, so the `.wce` comes out the same on every OS |

The workflow:

- Compares the `version` in `manifest.json` with the tag and **fails if they differ**, so a `.wce` never ships under the wrong label.
- Produces **the same file** from the same contents, whenever and wherever it runs (files are sorted by name, and timestamps are fixed). The index lists this file's SHA-256, and the app checks it after downloading.
- Pins the actions it uses (`actions/checkout`, `actions/setup-node`) to a commit rather than a tag. When you update one, take the commit from the action's official release and change the version comment next to it at the same time.

### Keeping files out of the `.wce` {#wceignore}

These never go into the `.wce`, at any depth:

- `target`, `node_modules`, `.git`, `.github`, `.gitattributes`, `.gitignore`, `.wceignore`
- `*.wce` (earlier builds)

To leave out anything else, put a `.wceignore` at the top level with one name per line (`#` starts a comment). Any folder or file with a matching name, at any depth, is left out.

```text
# Not needed at run time
native
notes.md
```

### Building a `.wce` locally {#local-build}

The workflow's script works on your machine too (Node 20.15 / 22.2 or later).

```bash
# Writes <id>-<version>.wce into dist/ and prints its SHA-256
node .github/scripts/pack-wce.mjs . --out dist
```

## 3. Create your first Release {#release}

Set `version` in `manifest.json`, commit, then tag the commit as `v<version>` and push the tag.

```bash
git tag v1.0.0
git push origin v1.0.0
```

Within a few minutes, `<id>-1.0.0.wce` appears under your repository's Releases. You can follow the run on the Actions tab. To redo a version (a missing or failed release), run the **release** workflow from **Run workflow** on the Actions tab and give it the existing tag.

## 4. Register with the index {#register}

Fork [WhiteCanvas-registry](https://github.com/WhiteCanvas-dev/WhiteCanvas-registry), add `sources/community/<id>.json`, and open a PR. Use the same `<id>` as in `manifest.json`. The file contains only where your repository is:

```json
{
  "repo": "your-name/my-extension"
}
```

The PR automatically checks that:

- The repository exists and has a Release with a `.wce` attached
- The `id` in the `.wce`'s `manifest.json` matches the `<id>` in the file name
- The `version` in `manifest.json` matches the Release tag
- The `id` isn't already taken

Once merged, your extension appears in the app's **Browse**. Extensions not made by WhiteCanvas carry a **Third-party** badge. (`sources/official/` holds the extensions WhiteCanvas makes, so authors can't label their own work as official.)

## 5. Release a new version {#update}

You register only once, so there's no need to open another PR.

1. Bump `version` in `manifest.json` and commit.
2. Push a `v<version>` tag.
3. The index picks it up within 6 hours, and the app's Extension panel shows **Update**.

The index lists the 3 newest versions plus the last version for each `minAppVersion`. That way, even after your latest version starts requiring a newer WhiteCanvas, there's still a version that installs on older ones. **When you start using a new API, raise `minAppVersion` to the WhiteCanvas version that added it.** If you forget, older WhiteCanvas versions will install a version that doesn't work on them.

::: tip Releases that stay out of the index
Draft and pre-release Releases are not picked up. Publish test builds as pre-releases to share them without listing them.
:::

## README and images {#readme}

`README.md` at the top of your repository is shown in the app's detail view, which opens when you click an entry in **Browse**.

- `README.md` is your main README. Add other languages as `README.<language>.md` (for example `README.ja.md`). The app shows the one that matches its display language, or `README.md` if none does.
- Keep images in the same repository and use relative paths (for example `![Screen](docs/screenshot.webp)`). PNG, JPG, WebP, GIF, and SVG are supported, up to 8 MB each. External images and images outside the folder (`..`) are not shown.
- You can use HTML, but only what documents need gets through: `<img width>`, `<p align>`, `<div>`, `<span>`, `<details>`, `<kbd>`, tables, and so on. `<script>`, `style` / `class` attributes, `<iframe>`, and `<video>` are dropped.

The README is read from your default branch, so edits show up in the detail view without a new version. The icon comes from `icon` in the `manifest.json` inside your latest `.wce`.

## If it includes Native code {#native}

The workflow doesn't compile anything. **Commit your built executables to the repository** (for example `bin/windows/plugin.exe`, the path that `nativeEntry` in `manifest.json` points to).

- To keep your source (such as `native/`) out of the `.wce`, list it in `.wceignore`. Keeping the source readable in the repository makes it easier for users to trust your extension.
- The index lists the OSes in `nativeEntry` as supported platforms. **Browse** and the detail view show an **Includes an executable** badge.
- Say in your README **that the extension includes Native code, what it does, and where the source is** ([Notes for Native code](/en/develop/build-and-distribute#native)).

## Troubleshooting {#troubleshooting}

| Symptom | Cause and fix |
|---------|---------------|
| The workflow fails because the version doesn't match the expected one | The tag and the `version` in `manifest.json` differ. Fix `version`, commit, and tag again |
| The registration PR's check fails with "no Release with a .wce attached" | Create a Release first. Drafts and pre-releases don't count, and private repositories can't be read |
| The check says the id is already taken | Your `id` clashes with another extension. Change the `id` in `manifest.json` and release again |
| A new version doesn't appear in the index | The index updates every 6 hours. If it takes longer, check that the `.wce`'s `id` and `version` match the tag and your registration. A mismatching Release stops your entry at what was picked up before |
| The app's **Browse** doesn't show the update | The app keeps the index for a while. Use the **Reload the index** button in **Browse** |

## Example repositories {#examples}

Every official extension and skin is published in the form this page describes. The full list is in [WhiteCanvas-extensions](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions#readme).

| Example | Kind | What to look at |
|---------|------|-----------------|
| [WhiteCanvas-ext-quick-flag](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-quick-flag) | JS extension | A small layout (just `manifest.json` and `plugins/`). Settings, a search filter, and a preview badge |
| [WhiteCanvas-ext-archive-7z](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-archive-7z) | Native extension | Where to put built executables (`bin/`) and source (`native/`) |
| [WhiteCanvas-skin-coverflow](https://github.com/WhiteCanvas-dev/WhiteCanvas-skin-coverflow) | Skin | An English and Japanese README with images |

Minimal samples such as `hello-ext`, `native-test`, and `skin-hello` will be published separately as a sample collection (coming soon).

## Related pages

- [Build & Distribute](/en/develop/build-and-distribute): what's in a `.wce`, distributing by hand, and installing
- [manifest.json reference](/en/reference/manifest)
- [Index format (WhiteCanvas-registry)](https://github.com/WhiteCanvas-dev/WhiteCanvas-registry#readme)
