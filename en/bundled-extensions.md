# Bundled Extensions

The official extensions bundled with WhiteCanvas. Regular extensions link to their GitHub page (one repository per extension); core extensions link to their source in [WhiteCanvas-extensions](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions). Display names are the names shown in the Extensions list in the app (some are in Japanese). Official extensions that aren't bundled (Remote Viewer, Video Converter and so on) are listed in [Official Extensions](/en/official-extensions).

## Kinds of extensions

| Kind | Installation | Disable | Uninstall | Updates |
|------|------|------|------|------|
| **Core extension** | Ships with the app and is always installed | Yes (with a warning, since related features stop working) | No | Replaced automatically when the version bundled with the app changes |
| **Regular extension (auto-installed)** | Installed automatically on first launch | Yes | Yes | Updated automatically only when the bundled version is newer |

Core extensions do the groundwork other features depend on, such as generating thumbnails and reading metadata. Everything else is a regular extension, so you can disable or uninstall whatever you don't use.

### How the Extensions list is organized

The **Installed** list of the Extension panel shows one extension per row. "Group by" lets you choose one of the following.

| Group by | Meaning | Examples |
|------|------|------|
| **Group** | Extensions in the same area are listed under one heading. Each of them works on its own. | AI Meta (A1111 / ComfyUI) under "ai"; the archive extensions under "archive" |
| **Pack** | Extensions installed with a [pack](#packs) are listed under a heading for each pack. | The RAR / 7Z archive handlers under "Archive Pack" |
| **None** | Listed without grouping. | — |

Whichever you choose, an extension that needs another one (the main extension) to work (a child) is indented under the main extension.

| Main extension | Children |
|------|------|
| Web Bookmarks | YouTube Adapter (and the adapters for other sites, if you install them from the index; see [Web Bookmark Pack](/en/official-extensions#web-bookmark-pack)) |
| AI Chat | Claude Provider / OpenAI Compatible Provider |
| AI Tagger | WD Tagger v3 |

- If the main extension is disabled or not installed, the child's row shows a warning. The child is not disabled automatically.
- You can rename the group with "Change group" in the details panel that opens when you click a row. When you move a main extension to another group, its children move with it (a child can't be moved on its own).
- The order is chosen with the icon to the right of the search box: Name / Date added / Enabled / disabled, ascending or descending.

<Shots :items="[{ src: '/screenshots/features/ext-panel.webp', label: 'Extension panel and details panel', mark: [18.5, 13, 21.8, 85], focus: [0, 6, 54, 90] }, { src: '/screenshots/features/ext-panel-pack.webp', label: 'Group by = Pack', focus: [0, 6, 50, 80] }]" />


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
| [ZIP/CBZ Archive Handler](#archive-zip) | `archive-zip` | Hybrid | [Source](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/core/archive-zip) |
| [Folder Tree](#folder-tree) | `folder-tree` | JS | [Source](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/core/folder-tree) |
| [Web Bookmarks](#web-bookmark) | `web-bookmark` | JS | [Source](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/core/web-bookmark) |

### Thumb Image {#thumb-image}

`thumb-image` · JS · [Source](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/core/thumb-image)

The entry point for thumbnail generation. It queues media that need thumbnails, and the app generates them in parallel in the background. If disabled, no thumbnails are created for new media. The size and quality of thumbnails are set in Settings → Thumbnails & previews, and the load while creating them in Settings → Performance ([Thumbnails](/en/guide/thumbnails#thumbnails)).

### Meta Image {#meta-image}

`meta-image` · JS · [Source](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/core/meta-image)

Reads image width, height, format and EXIF data (capture date, camera, exposure, location and so on) so they can be shown in the right panel. Supports JPEG, PNG, WebP, GIF, TIFF and many more formats. For images whose extension doesn't match their contents, the format of the contents is recorded.

### Meta Video {#meta-video}

`meta-video` · JS · [Source](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/core/meta-video)

Reads video duration, resolution, codec, frame rate, bitrate and more, and creates a thumbnail from a representative frame. Supports a wide range of formats including MP4, MKV, WebM, AVI, MOV and TS. It uses the ffmpeg / ffprobe binaries bundled with the app.

### Video Contact Sheet {#video-contact-sheet}

`video-contact-sheet` · JS · [Source](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/core/video-contact-sheet)

Generates a "contact sheet" — a grid of frames — for each video and shows it in the right panel. Click a frame to loop 5 seconds from that point, muted, in the preview area; double-click it to play from there in the viewer. Automatic generation on import can be turned on or off with "Auto-generate contact sheets" under Settings → Thumbnails & previews (off by default), and you can create one at any time with "Regenerate Contact Sheet" in the context menu. Items with a generated sheet show a badge (its position is configurable).

- By default, frames are taken at even intervals across the video. In the viewer's [pick mode](/en/guide/viewer#frame-picker) you can choose the positions of 1–12 frames yourself. The positions you pick are kept when the sheet is regenerated.
- This contact sheet is also used by hover previews in the list when set to "Cycle contact sheet" (Settings → Display), and by the Cinema and CoverFlow skins.

### Sprite Video {#sprite-video}

`sprite-video` · JS · [Source](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/core/sprite-video)

Generates the preview images (sprites) shown when you hover over the seek bar in the viewer. Automatic generation on import can be turned on or off with "Auto-generate sprites" under Settings → Thumbnails & previews (off by default), and you can create sprites at any time with "Regenerate Sprite" in the context menu. Items with generated sprites show a badge. The "Frame density" setting lets you choose how many frames to use: Fine, Normal (default) or Coarse. Normal uses half as many frames as Fine and Coarse a quarter, so they are faster to create (existing sprites change when you regenerate them).

### ZIP/CBZ Archive Handler {#archive-zip}

`archive-zip` · Hybrid · [Source](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/core/archive-zip)

Virtually expands ZIP and CBZ archives, registering the images and videos inside as individual media. It also handles cover thumbnails, direct reading in the viewer, automatic expansion via source settings, and keeping expanded contents in sync when an archive changes. The Native side does the actual archive reading.

- Pages inside are in natural order, the same as Windows Explorer (`9` → `10` → `100`).
- ZIP archives with Japanese (Shift_JIS) names are read without garbled characters.
- ZIP archives with a partly damaged index, ZIP archives containing files without an image extension, and large ZIP archives of several GB can all be read. AVIF images inside archives are supported too.
- The archive format is decided by the contents, not the extension, so an archive named `.zip` that is actually a RAR is read by the RAR extension.
- Password-protected archives and archives with no images are not treated as errors; the list shows "Password protected" or "No images".

### Folder Tree {#folder-tree}

`folder-tree` · JS · [Source](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/core/folder-tree)

Adds a folder button to the icon bar and shows a folder tree for each source in the left panel. Click a folder to filter to it (including subfolders). Use the ▶ at the left of a row to expand or collapse it, and "Show All" to clear the filter (clicking the same row again does not clear it). Sources appear in the order you arranged them in Settings → Sources. Right-click a row to choose "Rescan this folder" or "Rescan this source". While the folder list is loading, the panel says so. It also provides `library:` (source) and `folder:` suggestions in the search bar. The tree and the `folder:` suggestions also include folders that hold only subfolders and no files of their own.

### Web Bookmarks {#web-bookmark}

`web-bookmark` · JS · [Source](https://github.com/WhiteCanvas-dev/WhiteCanvas-extensions/tree/main/core/web-bookmark)

Registers web pages and videos in your library from a URL entered via the icon bar button. The page title and thumbnail are fetched on registration. Site-specific support, such as for YouTube, is added by the adapter extensions below. To fetch the information again after registering, use "Refresh Metadata" in the context menu.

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
| [Saved Views](#saved-views) | `saved-views` | JS | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-saved-views) |
| [Debug Info](#debug-info) | `debug-info` | JS | [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-debug-info) |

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

When a YouTube URL is registered as a web bookmark, fetches the uploader, title, description, view count, upload date and more, and adds them to full-text search. Adds the `author:` (uploader) and `site:` (site name) search keys. View counts can be shown in short form (450M views) or with every digit, set in the settings. To fetch the information again, use the button in the YouTube section of the right panel, or "Refresh Metadata" in the context menu. The thumbnail size follows "Normal thumbnail size" under Settings → Thumbnails & previews, like other media. Adapters for other video sites can be installed together with the [Web Bookmark Pack](/en/official-extensions#web-bookmark-pack).

### Web Image Adapter {#web-image-adapter}

`web-image.adapter` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-web-image.adapter)

When a direct image URL (`.jpg`, `.png`, `.webp` and so on) is registered as a web bookmark, creates a thumbnail from that image and lets you view it in the viewer.

### SD Launcher {#sd-launcher}

`sd-launcher` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-sd-launcher)

Opens a web tool running on your machine (by default Stable Diffusion WebUI at `http://localhost:7860`) in a WhiteCanvas tab. Open it from the context menu or from the suggestions in the tab bar's URL dialog. The URL and tab name are configurable.

### Saved Views {#saved-views}

`saved-views` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-saved-views)

Saves the current tab's state (search text, filter pills, sort order, view and skin) under a name, and reopens it in a new tab with one click from the Saved Views list in the side panel. If the skin supports it, the skin's own screen (such as "View all" in Cinema) is saved as well. You can rename items, reorder them by dragging and organize them into folders (up to 5 levels). For how to use it, see [More Features → Saved Views](/en/guide/more-features#saved-views).

### Debug Info {#debug-info}

`debug-info` · JS · [GitHub](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-debug-info)

Copies a summary of a media item to paste into a bug report. Right-click an item in the list and choose "Copy debug info…" to get the WhiteCanvas version, OS, installed extensions, the item's record, the actual size of its thumbnail, and the current view and settings as text in a fixed format. For display problems you can also attach a coarsely pixelated picture of how the item looks in the list. File names, folder paths, tags and notes are not included, and nothing is sent anywhere. See [More features → Debug info](/en/guide/more-features#debug-info) for how to use it.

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

- **RAR**: Supports archives with Japanese names, archives split into `.part1.rar`, `.part2.rar` and so on, and archives that were cut off partway (read as far as possible).
- **7Z**: Solid archives (7-Zip's default format) are read on from where the last page left off, instead of being extracted from the beginning on every page turn.
