# Download

> WhiteCanvas is currently in MVP development. Check GitHub Releases for the latest build.

## Latest version

Download it from [GitHub Releases](https://github.com/WhiteCanvas-dev/WhiteCanvas-site/releases/latest).

| Platform | File |
|----------|------|
| Windows 10 / 11 (x64) | `WhiteCanvas-<version>-portable.zip` |

WhiteCanvas is free to use, including for work and commercial purposes. Please read the [Terms of Use](/en/terms) before using it.

## Installing

There is no installer. The folder you get by extracting the ZIP is WhiteCanvas itself.

1. Extract `WhiteCanvas-<version>-portable.zip` anywhere you like. You get one `WhiteCanvas` folder.
2. Run `white-canvas.exe` in the `WhiteCanvas` folder.

If the WebView2 Runtime is not installed, a message appears when you start it (Windows 11 and an up-to-date Windows 10 already have it).

### If you see "Windows protected your PC" {#smartscreen}

WhiteCanvas is free software distributed by an individual and is not code-signed (signed with a paid certificate that identifies the publisher). Because of this, Windows SmartScreen may show "Windows protected your PC" the first time you start it. This doesn't mean anything is wrong with WhiteCanvas; Windows shows it for apps from an unknown publisher that few people have run yet.

1. Click "**More info**".
2. Click the "**Run anyway**" button that appears.

- It appears the first time you run the file. Once you've started it with "Run anyway", WhiteCanvas in the same folder starts without asking from then on.
- Versions you get by [updating](#update) from inside the app usually don't show it (Windows decides based on a mark that only files downloaded in a browser carry). If you download a new version's ZIP in a browser and set it up again, it may appear again.
- To check that the ZIP you downloaded isn't damaged or altered, compare it with the `.sha256` value attached to the Release (in PowerShell: `Get-FileHash WhiteCanvas-<version>-portable.zip`).
- On Windows 11 PCs with **Smart App Control** turned on, unsigned apps may not start even with "Run anyway". In that case, check Windows Security → App & browser control → Smart App Control (whether to turn it off is up to you).

### SSD recommended {#where-to-put}

**Put the WhiteCanvas folder on an SSD.** Its `profiles` folder holds your library's database (`db.wclibrary`) and the thumbnail cache. Every time you scroll the list, search or tag, WhiteCanvas reads and writes small pieces all over these files (random access). HDDs are slow at this, so browsing and searching get slow.

**Your image and video library (the source folders) is fine on an HDD or NAS.** Source files are read one at a time — when importing, making thumbnails, or opening them in the viewer — and the list itself is drawn from the cached thumbnails.

- To move it later, you can move the whole WhiteCanvas folder ([Carry it with you](#portable)).
- You can also put just the thumbnail cache on another drive (Settings → Thumbnails & previews → "Cache directory"). An SSD is recommended there too.

## Updating {#update}

When it starts (once a day), WhiteCanvas checks for a new version and shows a notification if one is out.

1. Choose **Open update** in the notification, or open **Settings → General** and go to **Updates**. The release notes are shown
2. Press **Download**. WhiteCanvas checks that the downloaded file is genuine (signature) and not damaged (sha256)
3. Press **Restart and update**. WhiteCanvas closes and starts again with the new version

Your library, settings, thumbnails, and extensions (the `profiles` folder) stay as they are. If replacing the files fails, the previous version is restored. To stop the checks, turn off **Check for updates on startup** in the same place (**Check now** always works).

- The first start after an update may take a while to update the database (several minutes for a large library kept on an HDD). Meanwhile, a small window shows what is being done and how far along it is. Please wait without closing it. A copy of the database is saved automatically before it is updated.
- Core extensions and bundled extensions are updated together with the app (bundled extensions you removed are not installed again).
- If WhiteCanvas is also running with another profile, close that one before pressing **Restart and update**.

<!-- shot: app-update.webp — Settings → General, "Updates" (a new version is available; the release notes and "Download" are shown) -->

### Updating by hand {#manual-update}

If WhiteCanvas is in a folder it cannot write to, such as inside `C:\Program Files`, it cannot replace itself. Update by hand:

1. Close WhiteCanvas (including viewer and other windows)
2. Extract the new ZIP and copy the **contents** of its `WhiteCanvas` folder over your current `WhiteCanvas` folder

::: warning Don't delete the folder and put a new one in its place
Deleting your current `WhiteCanvas` folder also deletes the `profiles` folder inside it (your library, settings, and thumbnails). Always copy over it. The `profiles` folder in the ZIP is empty, so copying over doesn't remove your data.
:::

## Carry it with you (portable) {#portable}

The extracted folder has a `profiles` folder, where WhiteCanvas keeps your library (`.wclibrary`), thumbnails, settings, and extensions. You can move the whole folder to a USB drive or another PC.

- **Copying can take a while**: Copying the whole folder is fine, but the thumbnail cache is made of a great many small files (hundreds of thousands for a large library), so the copy can take a long time.
- **If you move it often, start on a portable SSD**: Keep the WhiteCanvas folder on a portable SSD, and you can use it on another PC just by plugging the drive in, without copying.
- **Your library's files don't move**: Sources point to files outside the folder (on other drives or a NAS). After moving, connect those drives or the NAS and they show up again (if the drive letter changed, the same drive is picked up automatically).

## What's in the download

| File | What it is |
|---|---|
| `white-canvas.exe` | WhiteCanvas |
| `ffmpeg.exe` / `ffprobe.exe` | Programs that read video information, make thumbnails, and convert videos (FFmpeg, LGPL 2.1 or later). They are separate from WhiteCanvas; their licenses and where to get their source are in `licenses/ffmpeg/` |
| `TERMS.md` / `TERMS.ja.md` | The [Terms of Use](/en/terms) (English / Japanese) |
| `THIRD-PARTY-NOTICES.txt` | Copyright notices and licenses of the libraries WhiteCanvas uses |
| `dist.json` | The version and the list of files in the download (used when updating) |
| `profiles/` | Where your data is kept |

The bundled ffmpeg is built with only what WhiteCanvas needs. Converting to H.264 uses your PC's GPU (NVIDIA NVENC or AMD AMF) or the Windows Media Foundation encoder (x264 is not included). The sources and scripts used to build it are in the releases of [WhiteCanvas-ffmpeg](https://github.com/WhiteCanvas-dev/WhiteCanvas-ffmpeg/releases).
