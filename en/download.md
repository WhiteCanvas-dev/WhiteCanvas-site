# Download

> WhiteCanvas is currently in MVP development. Check GitHub Releases for the latest build.

## Latest version

Download it from [GitHub Releases](https://github.com/WhiteCanvas-dev/WhiteCanvas/releases).

| Platform | File |
|----------|------|
| Windows 10 / 11 (x64) | `WhiteCanvas-<version>-portable.zip` |

WhiteCanvas is free to use, including for work and commercial purposes. Please read the [Terms of Use](/en/terms) before using it.

## Installing

There is no installer. The folder you get by extracting the ZIP is WhiteCanvas itself.

1. Extract `WhiteCanvas-<version>-portable.zip` anywhere you like. You get one `WhiteCanvas` folder.
2. Run `white-canvas.exe` in the `WhiteCanvas` folder.

If the WebView2 Runtime is not installed, a message appears when you start it (Windows 11 and an up-to-date Windows 10 already have it).

## Carry it with you (portable)

The extracted folder has a `profiles` folder, where WhiteCanvas keeps your library (`.wclibrary`), thumbnails, settings, and extensions. You can move the whole folder to a USB drive or another PC.

## What's in the download

| File | What it is |
|---|---|
| `white-canvas.exe` | WhiteCanvas |
| `ffmpeg.exe` / `ffprobe.exe` | Programs that read video information and make thumbnails (FFmpeg, LGPL 2.1 or later). They are separate from WhiteCanvas; their licenses and where to get their source are in `licenses/ffmpeg/` |
| `TERMS.md` / `TERMS.ja.md` | The [Terms of Use](/en/terms) (English / Japanese) |
| `THIRD-PARTY-NOTICES.txt` | Copyright notices and licenses of the libraries WhiteCanvas uses |
| `profiles/` | Where your data is kept |

The bundled ffmpeg is built with only what WhiteCanvas needs. The sources and scripts used to build it are in the releases of [WhiteCanvas-ffmpeg](https://github.com/WhiteCanvas-dev/WhiteCanvas-ffmpeg/releases).
