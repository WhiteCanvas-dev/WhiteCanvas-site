# Bundled Extensions

The official extensions bundled with WhiteCanvas. Regular extensions link to their GitHub page (one repository per extension); core extensions link to their source in [WhiteCanvas-extensions](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions). Display names are the names shown in the Extensions list in the app (some are in Japanese).

## Kinds of extensions

| Kind | Installation | Disable | Uninstall | Updates |
|------|------|------|------|------|
| **Core extension** | Ships with the app and is always installed | Yes (with a warning, since related features stop working) | No | Replaced automatically when the version bundled with the app changes |
| **Regular extension (auto-installed)** | Installed automatically on first launch | Yes | Yes | Updated automatically only when the bundled version is newer |

Core extensions do the groundwork other features depend on, such as generating thumbnails and reading metadata. Everything else is a regular extension, so you can disable or uninstall whatever you don't use.

### How the Extensions list is organized

The Extensions list brings related extensions together in two ways.

| Arrangement | Meaning | Examples |
|------|------|------|
| **Group** | Extensions in the same area are listed under one collapsible heading. Each of them works on its own. | AI Meta (A1111 / ComfyUI) under "ai" |
| **Parent and child** | An extension that needs another one to work (the child) hangs from that extension (the parent) with a branch line. | YouTube Adapter under "Web ブックマーク登録" (Web Bookmark); Claude Provider and OpenAI Compatible Provider under AI Chat; WD Tagger v3 under AI Tagger |

- Inside a group, parent-and-child sets come first, followed by standalone extensions.
- If the parent is disabled or not installed, the child's row shows a warning. The child is not disabled automatically.
- You can rename an extension's group with its pencil button. When you move a parent to another group, its children move with it (a child can't be moved on its own).

::: details For extension authors
Groups come from `group` in the manifest, and parent-and-child sets from `dependsOn`. See [`group`](/en/reference/manifest#group) and [`dependsOn`](/en/reference/manifest#dependson) in the manifest reference.
:::

## About runtimes

Extensions come in three kinds depending on where their code runs (the runtime).

| Runtime | Description |
|------|------|
| **JS** | Runs on the JavaScript engine built into the app. Nothing else needs to be installed. |
| **Native** | Runs an executable included in the extension as a separate process. The official extensions currently include Windows executables. The executable runs with your privileges and the app cannot restrict it, so outside the bundled set, only install Native extensions from a source you trust. |
| **Hybrid** | Uses both: JS for UI and settings, Native for the heavy lifting. |

See [Choosing a runtime](/en/develop/runtimes) for details.

## Core extensions

| Display name | ID | Runtime | Source |
|------|------|------|------|
| [Thumb Image](#thumb-image) | `thumb-image` | JS | [Source](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/core/thumb-image) |
| [Meta Image](#meta-image) | `meta-image` | JS | [Source](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/core/meta-image) |
| [Meta Video](#meta-video) | `meta-video` | JS | [Source](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/core/meta-video) |
| [Video Contact Sheet](#video-contact-sheet) | `video-contact-sheet` | JS | [Source](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/core/video-contact-sheet) |
| [Sprite Video](#sprite-video) | `sprite-video` | JS | [Source](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/core/sprite-video) |
| [ZIP/CBZ アーカイブハンドラ](#archive-zip) (ZIP/CBZ archive handler) | `archive-zip` | Hybrid | [Source](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/core/archive-zip) |
| [Folder Tree](#folder-tree) | `folder-tree` | JS | [Source](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/core/folder-tree) |
| [Web ブックマーク登録](#web-bookmark) (Web bookmark registration) | `web-bookmark` | JS | [Source](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/core/web-bookmark) |

### Thumb Image {#thumb-image}

`thumb-image` · JS · [Source](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/core/thumb-image)

The entry point for thumbnail generation. It queues media that need thumbnails, and the app generates them in parallel in the background. If disabled, no thumbnails are created for new media.

### Meta Image {#meta-image}

`meta-image` · JS · [Source](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/core/meta-image)

Reads image width, height, format and EXIF data (capture date, camera, exposure, location and so on) so they can be shown in the right panel. Supports JPEG, PNG, WebP, GIF, TIFF and many more formats.

### Meta Video {#meta-video}

`meta-video` · JS · [Source](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/core/meta-video)

Reads video duration, resolution, codec, frame rate, bitrate and more, and creates a thumbnail from a representative frame. Supports a wide range of formats including MP4, MKV, WebM, AVI, MOV and TS. It uses the ffmpeg / ffprobe binaries bundled with the app.

### Video Contact Sheet {#video-contact-sheet}

`video-contact-sheet` · JS · [Source](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/core/video-contact-sheet)

Generates a "contact sheet" — a grid of frames — for each video and shows it in the right panel. Double-click a frame to start playback from that point. Automatic generation on import can be turned on or off under Settings → Performance, and you can regenerate a sheet from the context menu. Items with a generated sheet show a badge (its position is configurable).

### Sprite Video {#sprite-video}

`sprite-video` · JS · [Source](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/core/sprite-video)

Generates the preview images (sprites) shown when you hover over the seek bar in the viewer. Automatic generation on import can be turned on or off under Settings → Performance (off by default), and you can create sprites at any time with "Regenerate Sprite" in the context menu. Items with generated sprites show a badge. The "Frame density" setting lets you choose how many frames to use: Fine, Normal (default) or Coarse. Normal uses half as many frames as Fine and Coarse a quarter, so they are faster to create (existing sprites change when you regenerate them).

### ZIP/CBZ アーカイブハンドラ {#archive-zip}

`archive-zip` · Hybrid · [Source](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/core/archive-zip)

Virtually expands ZIP and CBZ archives, registering the images and videos inside as individual media. It also handles cover thumbnails, direct reading in the viewer, automatic expansion via source settings, and keeping expanded contents in sync when an archive changes. The Native side does the actual archive reading.

### Folder Tree {#folder-tree}

`folder-tree` · JS · [Source](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/core/folder-tree)

Adds a folder button to the icon bar and shows a folder tree for each source in the left panel. Click a folder to filter to it (including subfolders). Use the ▶ at the left of a row to expand or collapse it, and "Show All" to clear the filter (clicking the same row again does not clear it). Sources appear in the order you arranged them in Settings → Sources. Right-click a row to choose "Rescan this folder" or "Rescan this source". While the folder list is loading, the panel says so. It also provides `library:` (source) and `folder:` suggestions in the search bar.

### Web ブックマーク登録 {#web-bookmark}

`web-bookmark` · JS · [Source](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/core/web-bookmark)

Registers web pages and videos in your library from a URL entered via the icon bar button. The page title and thumbnail are fetched on registration. Site-specific support, such as for YouTube, is added by the adapter extensions below.

## Regular extensions (auto-installed)

These are installed automatically on first launch. Disable or uninstall them if you don't need them.

| Display name | ID | Runtime | GitHub |
|------|------|------|------|
| [AI Meta — Stable Diffusion / A1111](#ai-meta-a1111) | `ai-meta-a1111` | JS | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-ai-meta-a1111) |
| [AI Meta — ComfyUI](#ai-meta-comfyui) | `ai-meta-comfyui` | JS | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-ai-meta-comfyui) |
| [AI Chat](#ai-chat) | `ai-chat` | JS | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-ai-chat) |
| [Claude Provider](#claude-provider) | `claude.provider` | JS | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-claude.provider) |
| [OpenAI Compatible Provider](#openai-provider) | `openai.provider` | JS | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-openai.provider) |
| [AI Tagger](#ai-tagger) | `ai-tagger` | JS | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-ai-tagger) |
| [WD Tagger v3](#wd-tagger) | `wd.tagger` | Hybrid | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-wd.tagger) |
| [YouTube Adapter](#youtube-adapter) | `youtube.adapter` | JS | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-youtube.adapter) |
| [Web Image Adapter](#web-image-adapter) | `web-image.adapter` | JS | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-web-image.adapter) |
| [SD Launcher](#sd-launcher) | `sd-launcher` | JS | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-sd-launcher) |

### AI Meta — Stable Diffusion / A1111 {#ai-meta-a1111}

`ai-meta-a1111` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-ai-meta-a1111)

Reads the prompt, negative prompt, model and generation parameters that Stable Diffusion WebUI (A1111) stores in PNG files. They are shown in a structured view in the right panel and the viewer, and are searchable with `prompt:`, `negative:`, `model:` and full-text search. Highlighting of LoRAs and weight syntax, and folding of long prompts, can be toggled in the settings.

### AI Meta — ComfyUI {#ai-meta-comfyui}

`ai-meta-comfyui` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-ai-meta-comfyui)

Reads the prompt, model and generation parameters from the workflow ComfyUI stores in PNG files, following the KSampler node. Display, search and settings are the same as the A1111 version.

### AI Chat {#ai-chat}

`ai-chat` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-ai-chat)

Adds a chat to the left panel where you can ask, in plain language, to search the library, add tags, set ratings or write memos. You can require confirmation before changes (on by default), append to the system prompt, and allow attaching thumbnails of selected items (attached images are sent to the AI service).

**Requires**: a provider extension (Claude Provider or OpenAI Compatible Provider) and its connection settings.

### Claude Provider {#claude-provider}

`claude.provider` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-claude.provider)

Lets AI Chat use Anthropic's Claude (Messages API). Supports streaming, tool use and image input. Once an API key is saved, you can pick a model from the list.

**Requires**: an Anthropic API key (stored in the operating system's credential store).

### OpenAI Compatible Provider {#openai-provider}

`openai.provider` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-openai.provider)

Lets AI Chat use OpenAI's Chat Completions API and compatible APIs. By changing the base URL you can connect to services such as OpenRouter, Groq or DeepSeek, or to local runtimes such as LM Studio and ollama. The display name can be changed to match the service.

**Requires**: the base URL of the service and, if needed, an API key.

### AI Tagger {#ai-tagger}

`ai-tagger` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-ai-tagger)

Suggests and applies Danbooru-style tags to images using AI. "Suggest tags with AI..." in the context menu opens a dialog where you review suggestions by category (general, character, copyright, artist, meta) and apply them. You can configure thresholds (or let MCut pick them automatically), an exclude list, a replacement table and a parent tag per category.

The rating the AI predicts is handled under a display name. By default `explicit` becomes NSFW and everything else (`general` / `sensitive` / `questionable`) becomes SFW; the mapping can be changed in the settings. The same display name is used in the right panel, in `airating:` searches (e.g. `airating:NSFW`) and in tag names. The settings also let you add the rating as a tag (off by default; added as something like `レーティング/NSFW`) and choose whether to show it in the right panel (on by default).

**Requires**: a tagger extension to run inference (WD Tagger v3).

### WD Tagger v3 {#wd-tagger}

`wd.tagger` · Hybrid · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-wd.tagger)

Runs SmilingWolf's WD v3 taggers (classification models for Danbooru-style tags) locally and provides inference to AI Tagger. It runs on the CPU, so no GPU is needed, and images are never sent anywhere. Choose between ViT (lightweight, default), ConvNeXt, SwinV2 and EVA02-Large (most accurate, largest).

**Requires**: AI Tagger. On first use it downloads a model (about 380 MB to 1.3 GB) and ONNX Runtime (about 80 MB) from Hugging Face / GitHub (automatic download can be turned off in the settings).

### YouTube Adapter {#youtube-adapter}

`youtube.adapter` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-youtube.adapter)

When a YouTube URL is registered as a web bookmark, fetches the uploader, title, description, view count, upload date and more, and adds them to full-text search. Adds the `author:` (uploader) and `site:` (site name) search keys.

### Web Image Adapter {#web-image-adapter}

`web-image.adapter` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-web-image.adapter)

When a direct image URL (`.jpg`, `.png`, `.webp` and so on) is registered as a web bookmark, creates a thumbnail from that image and lets you view it in the viewer.

### SD Launcher {#sd-launcher}

`sd-launcher` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-sd-launcher)

Opens a web tool running on your machine (by default Stable Diffusion WebUI at `http://localhost:7860`) in a WhiteCanvas tab. Open it from the context menu or from the suggestions in the tab bar's URL dialog. The URL and tab name are configurable.

## Bundled packs {#packs}

A **pack** installs several extensions together ([Using extensions → Packs](/en/guide/extensions#packs)). The extensions inside a bundled pack are installed automatically on first launch. They are treated like regular extensions (auto-installed): you can disable or uninstall them, and ones you removed are not reinstalled when the app is updated.

### Archive Pack {#archive-pack}

`archive-pack` · Pack · [Source](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/bundled/archive-pack)

A pack of the extensions that read archives other than ZIP. ZIP and CBZ are handled by the core [ZIP/CBZ archive handler](#archive-zip).

| Name | ID | Archives | Runtime | GitHub |
|------|------|------|------|------|
| RAR/CBR Archive Handler | `archive-rar` | `.rar` `.cbr` | Native | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-archive-rar) |
| 7Z/CB7 Archive Handler | `archive-7z` | `.7z` `.cb7` | Native | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-archive-7z) |

Like ZIP, both expand an archive virtually and register the images inside as separate media, create a cover thumbnail, and let the viewer read the archive directly. If you don't use a format, remove just that extension. Uninstalling the pack can remove both together.
