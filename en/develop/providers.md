# Building Providers

WhiteCanvas has several entry points that let you add support for something new without changing the core or the calling extension: backends for AI chat, tag inference engines, players for videos that can't otherwise be played, archive formats, ways to make thumbnails, and so on. This page collects the **rules (contracts)** for each of them. Add one extension that follows the rules, and the feature starts working.

Read [Calling Other Extensions](/en/develop/extension-calls) for the mechanism (`provides` and `app.ext.call`), and the [Native Runtime Protocol](/en/reference/native-protocol) for how Native code communicates, first.

## The entry points {#overview}

| What you take on | Entry point | Caller | Suitable runtime |
|------------------|-------------|--------|------------------|
| [A backend for AI chat](#ai-provider) | `ai-provider:<id>.*` in `provides` | `ai-chat` | JS |
| [Tag inference for images](#tagger) | `tagger:<id>.*` in `provides` | `ai-tagger` | Native / Hybrid |
| [Video playback](#player) | `player:<id>.*` in `provides` | The core (viewer) | Native |
| [A video's "frames at chosen positions"](#video-frames) | `video-frames:<id>.*` in `provides` | The core (the viewer's pick mode) | JS |
| [Archive formats](#archive-handler) | `fileTypes.archive` / `fileSignatures.archive` in the manifest | The core | Native |
| [Ways to make thumbnails](#thumbnailer) | `app.thumb.registerThumbnailer` | The core (the thumbnail queue) | JS |
| [Sprite and contact sheet generation](#queues) | The hooks `sprite-video:generate` / `contact-sheet:generate` | The core (the generation queues) | JS |

`<id>` is a short ID for your extension. For API names in `provides`, the extension that registers first is used, so include your ID in the names to keep them from colliding.

## AI providers (`ai-provider:<id>.*`) {#ai-provider}

These are the backends for AI chat (`ai-chat`). `ai-chat` builds its list with `app.ext.list('ai-provider:')` and shows it as choices.

```json
{
  "provides": ["ai-provider:mine.info", "ai-provider:mine.models", "ai-provider:mine.chat"],
  "permissions": ["net:fetch"],
  "dependsOn": ["ai-chat"],
  "group": "ai-chat",
  "settings": {
    "api_key": { "type": "secret", "label": "API key", "default": "" },
    "model": { "type": "string", "label": "Default model", "default": "" }
  }
}
```

| API | Arguments | Returns |
|-----|-----------|---------|
| `ai-provider:<id>.info` | — | `{ id, label, configured, defaultModel }`. `label` is the name shown as a choice; `configured` says whether the API key and so on are set up |
| `ai-provider:<id>.models` | — | `{ models: [{ id, label }] }`. Throw if the list can't be fetched (`ai-chat` shows the error and switches to typing a model ID by hand) |
| `ai-provider:<id>.chat` | Below | `{ text, toolCalls: [{ id, name, args }], stopReason, message? }`. `stopReason` is `'end'` / `'tool_use'` / `'max_tokens'` / `'refusal'` / `'aborted'`. Stream partial text with `ctx.emit({ type: 'text', text })` |

The arguments to `chat` have a shape common to every provider.

```ts
{
  model: string,
  system?: string,                       // System prompt
  messages: Array<
    | { role: 'user', text: string, images?: [{ mediaType: string, data: string /* base64 */ }] }
    | { role: 'assistant', text: string, toolCalls?: [{ id: string, name: string, args: object }] }
    | { role: 'tool', results: [{ id: string, name: string, content: string, isError?: boolean,
                                  images?: [{ mediaType, data }] }] }   // id is the id from toolCalls
  >,
  tools?: [{ name: string, description: string, inputSchema: object /* JSON Schema */ }],
  maxTokens?: number,
}
```

```js
// Register at the top level
app.ext.provide('ai-provider:mine.info', function () {
  var key = app.settings.get('api_key');
  return { id: 'mine', label: 'My AI', configured: !!key, defaultModel: app.settings.get('model') || 'my-model-1' };
});

app.ext.provide('ai-provider:mine.chat', function (params, ctx) {
  var text = '';
  // Convert the common shape to your service's shape, send it, and stream what arrives with ctx.emit
  app.net.stream('https://api.example.com/v1/chat', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + app.settings.get('api_key') },
    body: toServiceRequest(params),
  }, function (chunk) {
    var delta = readDelta(chunk);          // Pull the added text out of the service-specific shape
    if (!delta) return true;
    text += delta;
    return ctx.emit({ type: 'text', text: delta }) !== false;   // Stop if the caller stopped listening
  });
  return { text: text, toolCalls: [], stopReason: 'end' };
});
```

Key points:

- Convert the common shape of `chat` to the AI service's own API format, and map tool calls in the response back to `toolCalls` (`[{ id, name, args }]`).
- `ai-chat` runs the tool-execution loop and asks for confirmation before write operations. A provider handles a single round trip. The tool definitions passed in are the core's MCP tools (`app.mcp.listTools`) as they are.
- Keep the API key in a `type: "secret"` setting (see [Storing Data](/en/develop/data-storage#secrets)).
- Reference implementations: the bundled `claude.provider` and `openai.provider` (see [Reading the source](/en/develop/#reading-sources)).

## Taggers (`tagger:<id>.*`) {#tagger}

These are the inference engines behind AI tagging (`ai-tagger`). `ai-tagger` handles thresholds, cleanup, the suggestion dialog, and assigning tags, so a tagger only has to turn one image into tags with confidence scores.

```json
{
  "provides": ["tagger:mine.info", "tagger:mine.tag"],
  "dependsOn": ["ai-tagger"],
  "group": "ai-tagger"
}
```

| API | Arguments | Returns |
|-----|-----------|---------|
| `tagger:<id>.info` | — | `{ id, label, ready, models?, defaultThresholds? }`. When `ready` is `false`, no inference is run (the model isn't prepared yet, for example). With two or more `models` (`[{ id, label, downloaded? }]`), the suggestion dialog offers a model choice. `defaultThresholds` is `{ general, character }` |
| `tagger:<id>.tag` | `{ mediaId, imagePath, thresholds?, model? }` | `{ tags: [{ name, confidence, category }], caption?, model? }` |

Key points:

- `imagePath` is an absolute path that Native code can read directly. You don't have to return tags whose confidence is below `thresholds` (`{ general, character }`).
- Return `name` in Danbooru style (underscore-separated) as-is; `ai-tagger` does the cleanup.
- `confidence` is between 0 and 1, and `category` is one of `general`, `character`, `copyright`, `artist`, `meta`, or `rating` (anything unknown is treated as `general`). For `rating` tags, at most one of `general` / `sensitive` / `questionable` / `explicit` is used.
- If you return `caption`, it is registered for full-text search.
- The tagger doesn't save anything; `ai-tagger` does. If you throw, only that media item fails and the others continue.
- If inference is heavy, implement it in Native (or as a hybrid). You can send progress with the `progress.update` notification.
- Reference implementation: the bundled `wd.tagger` (hybrid: JS `provide`s `tagger:wd.*` and reads settings, then calls Native inference through `app.native.call`).

## Players (`player:<id>.*`) {#player}

Videos in formats that the app's screen (WebView2) can't decode (wmv, flv, avi, ...) can't be played by the core alone. When **an extension takes over playback**, the core has it draw the video inside the core's window, while the seek bar, volume, and other controls stay on the core's screen.

- While playback is handed over, the core makes the video area's background transparent. The extension draws the video **inside the window it was given, behind the WebView**. The controls sit on top of the video, and clicks still reach the core's screen.
- The extension decides which videos it takes with `mode` in `info`. With `fallback`, the core first tries to play the video itself and hands over only those it can't play. With `all`, it hands over from the start.
- When no extension takes over, the core shows "The app cannot play this format by itself." and a button to open the file in an external app.
- Only videos on disk are handed over (not web bookmarks or files inside archives). For now only the viewer does this; players inside skins aren't covered. Passing a window handle is possible only on Windows.

```json
{
  "runtime": "native",
  "permissions": ["window:embed"],
  "provides": ["player:mine.info", "player:mine.open", "player:mine.command", "player:mine.state", "player:mine.close"],
  "nativeEntry": { "windows": "bin/windows/plugin.exe" }
}
```

| API | Arguments | Returns |
|-----|-----------|---------|
| `player:<id>.info` | — | `{ id, label, ready, reason?, mode }`. `mode` is `'fallback'` or `'all'`. When `ready` is `false`, the core doesn't hand over and adds `reason` to its notice |
| `player:<id>.open` | Below | `{ ok: true }`. Return an error if it can't open (the core shows the reason) |
| `player:<id>.command` | `{ window, name, value? }` | `{ ok: true }` |
| `player:<id>.state` | `{ window }` | `{ loaded, failed, timeSec, durationSec, paused, ended, volume, muted, speed, width, height, toggles? }` |
| `player:<id>.close` | `{ window }` | `{ ok: true }`. Stops playback in that window and clears the video. Doesn't fail even if nothing is playing |

The core builds the arguments to `open`.

```ts
{
  window: string,     // Name of the core's window ("viewer"). The next open for the same window replaces the previous video
  hwnd: string,       // The window handle (a Windows HWND, as a decimal string)
  path: string,       // Absolute path of the video file
  mediaId: string,
  startSec?: number,  // Position to start at (seconds)
  paused?: boolean,   // Open paused
  volume?: number,    // 0–1
  muted?: boolean,
  loop?: boolean,
}
```

The `name`s for `command` are as follows.

| `name` | `value` | Meaning |
|--------|---------|---------|
| `play` / `pause` | — | Play / pause. `play` after playing to the end starts from the beginning |
| `seek` | Seconds | Move exactly to that position |
| `frameStep` / `frameBackStep` | — | Step one frame forward / back (and stop) |
| `setVolume` | 0–1 | Volume |
| `setMuted` / `setLoop` | Boolean | Mute / loop |
| `setSpeed` | Rate | Playback speed |
| `setMargins` | `{ left, top, right, bottom }` | The area to show the video in. Receives the margins from the window's edges as fractions (0–1) of the window's width and height. Sent every time the area's size changes |
| `setToggle` | `{ id, active }` | A toggle button on the video bar (below) was pressed. Return an error to refuse |

Key points:

- **Make `width` / `height` in `state` greater than 0 only while the video is showing.** While they are 0, the core doesn't make the video area transparent (if it did, whatever is behind the window would show through). The core asks for `state` every 0.1 seconds while playing and every 0.3 seconds while stopped.
- Create the video window as a child of the window you were given, and place it **below the WebView2 window**. It doesn't take keyboard or mouse input.
- The video is drawn behind the whole window, so keep it within the area passed by `setMargins` so it doesn't slip under the controls or panels.
- Make your Native process handle display scaling (125%, 150%) itself (Windows `SetProcessDpiAwarenessContext`). Otherwise the video window ends up smaller than the core's window.
- The core calls `close` when the window closes and when the video changes. Stop on the extension's `shutdown` too.
- `window:embed` is a declared permission ([Declared-only permissions](/en/develop/runtimes#declared-permissions)).

### Toggle buttons {#player-toggles}

When `state` returns `toggles`, the viewer shows them as icon buttons on the right of the video bar while playback is handed over (use them for features you want to switch during playback, such as turning super resolution on and off).

```ts
toggles: [{ id: 'vsr', label: 'Super resolution', labelKey: 'toggle.vsr', icon: '<svg>…</svg>', active: true }]
```

- `label` is the name shown in the tooltip. If there is a `labelKey` (a key in the extension's `locales`), its translation for the display language is used. `icon` is an SVG, sanitized by the core; without one, the first letter of the name is shown.
- When a button is pressed, the core changes its look right away and sends `setToggle` (`{ id, active }`) through `command`; after that it follows `active` in `state`. To refuse, return an error, and the button goes back at the next `state`.
- The core doesn't know what a button does. Whether to save it to the settings and whether to apply it to the video that is playing right away is up to the extension.

## A video's "frames at chosen positions" (`video-frames:<id>.*`) {#video-frames}

"Pick while playing (thumbnail & contact sheet)" in a video's right-click menu opens the viewer in **pick mode**. Markers line up on the seek bar, and positions can be picked again while playing. The core keeps the thumbnail position, but **things made from several positions in a video, such as a contact sheet, belong to extensions**. Expose `video-frames:<id>.*`, and your own row and markers appear in pick mode.

```json
{
  "provides": ["video-frames:mine.info", "video-frames:mine.get", "video-frames:mine.set"],
  "permissions": ["metadata:write"]
}
```

| API | Arguments | Returns |
|-----|-----------|---------|
| `video-frames:<id>.info` | — | `{ label, min, max }`. `label` is the name shown on screen (return it in the display language). `min` / `max` are the lower and upper limits on the number of frames (1 and 12 when omitted) |
| `video-frames:<id>.get` | `{ mediaId, durationSec }` (0 if the length is unknown) | `{ times, urls?, custom }`. `times` is the current positions (an array of seconds). `urls` is the images already made, in the same order and number as `times` (thumbnail URLs `http://thumb.localhost/media/…` only; omit it if they aren't all there). `custom` says whether the user picked the positions |
| `video-frames:<id>.set` | `{ mediaId, times }`. `times` is an array of seconds, or `null` (go back to the positions the extension decides) | `{ ok: true }` |

```js
var KEY = '_frame_times';   // A value not shown on screen, so the key starts with _

app.ext.provide('video-frames:mine.info', function () {
  return { label: app.i18n.t('myExt.framesLabel'), min: 1, max: 12 };
});

app.ext.provide('video-frames:mine.get', function (params) {
  var saved = app.metadata.get(params.mediaId, KEY);
  if (saved) return { times: JSON.parse(saved), custom: true };
  return { times: evenTimes(params.durationSec, 6), custom: false };   // Positions you decide yourself
});

app.ext.provide('video-frames:mine.set', function (params) {
  if (params.times === null) app.metadata.remove(params.mediaId, KEY);
  else app.metadata.set(params.mediaId, KEY, JSON.stringify(params.times));
  enqueueRebuild(params.mediaId);    // Queue the heavy rebuild and return right away
  return { ok: true };
});
```

Key points:

- **Remember the picked positions in metadata, not in the cache.** Picked positions stay even when the cache is cleared. Keep them through rebuilds (such as "Regenerate" in the right-click menu) too; reset them only when `set` receives `null`.
- The screen passes `times` with values down to 1/1000 of a second. Check the count, range, and order on the extension side as well.
- An extension that doesn't answer within 5 seconds doesn't appear in pick mode.
- If a rebuilt image's URL is the same as before, an open screen keeps showing the old image. Add a marker to the end of the URL (`?v=<count>`) on every rebuild.
- Reference implementation: the core extension `video-contact-sheet` (`video-frames:contact-sheet.*`).

## Archive handlers {#archive-handler}

Archive formats (ZIP, RAR, 7z, ...) can be added by a Native extension simply by declaring them in the manifest. There is no JS API.

```json
{
  "id": "archive-mine",
  "nativeEntry": { "windows": "bin/windows/plugin.exe" },
  "fileTypes": { "archive": ["zip", "cbz"] },
  "fileSignatures": { "archive": ["504B0304", "504B0506", "504B0708"] }
}
```

| manifest | Meaning |
|----------|---------|
| `fileTypes.archive` | File extensions to import as archives (no dot, lowercase) |
| `fileSignatures.archive` | The leading bytes of the content (hex, prefix match from the start). **The core first picks an extension whose leading bytes match, and only when none matches does it pick by file extension.** Write both, so that the right handler reads archives such as a `.zip` whose content is RAR |

The core calls these methods over JSON-RPC.

| method | params | Returns |
|--------|--------|---------|
| `archive/listEntries` | `{ path }` (absolute path of the archive) | `[{ entryPath, size, mediaType, hasImage, hasVideo }]` |
| `archive/readEntry` | `{ path, entryPath }` | The content as a base64 string |

Key points:

- **The core decides the page order.** It re-sorts the returned list by the natural order of `entryPath` (`9.jpg` < `10.jpg` < `100.jpg`, the same as File Explorer). The viewer's pages, the cover, and the order of expanded children all follow this order.
- **For password-protected archives, start the error `message` with `password_required`** (you may follow it with an explanation). The core uses that word to recognize "password-protected", and shows the reason in the list instead of treating it as an error.
- For an archive with no images at all, return an empty list and it is treated as "no images".
- Several requests reach the same process at once (the thumbnail queue calls in parallel). Handle each request on its own thread, and keep only the writes to stdout one line at a time.
- If you need menus such as "Virtual expand..." in the right-click menu, or to follow rewrites of an archive (receive `media-indexed` and call `app.archive.syncVirtual`), add JS and make it a hybrid.
- Reference implementations: `archive-zip` (core, hybrid), `archive-rar`, `archive-7z`.

## Thumbnailers {#thumbnailer}

For formats the core can't read (HEIC, RAW, ...), you can register a way to make thumbnails with `app.thumb.registerThumbnailer(cap, handler)`. The core makes thumbnails for JPG, PNG, WebP, GIF, BMP, TIFF, AVIF, and videos itself, so they need no registration.

```js
// manifest: "permissions": ["ffmpeg:exec"]
// Register at the top level. cap is thumbnailer:<media type>/<file extension>
app.thumb.registerThumbnailer('thumbnailer:image/heic', function (payload) {
  // payload: { mediaId, sourcePath, outputPathS, mediaType }
  var r = app.ffmpeg.exec(['-y', '-i', payload.sourcePath, '-vf', 'scale=480:-1', '-q:v', '80', payload.outputPathS]);
  if (!r || r.exit_code !== 0) throw new Error('ffmpeg failed');
});
```

- **The handler's job is to write a WebP to `outputPathS`.** When it returns without throwing, the core marks that media item's thumbnail as generated. If it throws or takes longer than 120 seconds, that media item's thumbnail fails.
- A `cap` that names the file extension, such as `thumbnailer:image/heic`, is chosen before `thumbnailer:image/*`. If no registration matches, the core makes the thumbnail itself.
- Registering needs no permission. Declare the permissions for the APIs you call inside the handler (`ffmpeg:exec` for `app.ffmpeg.exec`).
- **To leave it to the core's method, return `{ fallback: true }`.** The core then makes the thumbnail the same way it does when nothing is registered. This lets an extension decide "I won't make this one", so it can take on only the files that apply (see the example below).
- Calling `app.thumb.generateCore(payload.mediaId)` (permission `thumb:write`) inside the handler also works, but it blocks the extension's thread until the thumbnail is done. When you hand many files back to the core, use `{ fallback: true }`.
- To add the file extensions to import in the first place, declare them in the manifest's [`fileTypes`](/en/reference/manifest#filetypes).

### Taking on only the files that apply {#thumbnailer-fallback}

Even for formats the core can make, a registered handler is called first. The example below uses an image as the thumbnail only when one with the same name sits next to the video, and otherwise leaves it to the core.

```js
// manifest: "permissions": ["media:read", "thumb:write"]
app.thumb.registerThumbnailer('thumbnailer:video/*', function (payload) {
  // Returns movie.jpg, movie-poster.jpg, ... from the same folder, in the order found (images that are not imported too)
  var images = app.media.sidecarImages(payload.mediaId, { suffixes: ['-poster', '-thumb'] });
  if (images.length > 0) {
    // Set it as the thumbnail, the same way "Choose an image" in the context menu does
    app.thumb.setFromSidecar(payload.mediaId, images[0].name);
    return { sidecar: images[0].name };
  }
  return { fallback: true }; // No image: the core makes it from the video
});
```

- [`app.media.sidecarImages`](/en/reference/api#app-media-sidecarimages) returns the images in the media item's folder that have the same name, the name plus a suffix, or a folder image name (such as `poster`). It returns file names only; it is not a way to read the folder freely.
- A thumbnail set with [`app.thumb.setFromSidecar`](/en/reference/api#app-thumb-setfromsidecar) is treated like an image the user picked by hand. "Regenerate all at the current size and quality" leaves it alone, and "Regenerate" in the context menu calls the handler again.
- The handler is called once for each file that needs a thumbnail. Don't read settings on every call; reload them on [`settings-changed`](/en/reference/hooks).

## Generation queues (sprites and contact sheets) {#queues}

For sprites (the seek bar preview) and contact sheets, the core owns the **queue** (order, pausing, failure records, the queue monitor), and an extension takes on the actual generation through a hook. The official `sprite-video` / `video-contact-sheet` work this way. The rules for an extension that replaces them are as follows.

| Hook | Payload received | What to return |
|------|------------------|----------------|
| `sprite-video:generate` | `{ mediaId, fromQueue: true }` | Below. Cut off if the progress event (`sprite-video:progress`) doesn't arrive for 120 seconds |
| `contact-sheet:generate` | `{ mediaId, fromQueue: true }` | Below. Up to 120 seconds |

| Return value | Meaning |
|--------------|---------|
| `{ ok: true }` | Made |
| `{ ok: false, error, code? }` | Failed. `error` is the original text, `code` is a reason from the table below. If you omit `code`, the core decides it from the wording of `error` |
| `{ paused: true }` | Can't make it right now (paused, for example). Not counted as a failure |

| `code` | Meaning |
|--------|---------|
| `file_not_found` | The file doesn't exist (moved, deleted, or the drive isn't connected) |
| `unsupported_format` | Unsupported format |
| `timeout` | Didn't finish in time |
| `ffmpeg_missing` | ffmpeg isn't there |
| `video_probe_failed` | Can't read the video's information (length, ...) |
| `video_decode_failed` | Can't extract images from the video |
| `image_decode_failed` | Can't load the image |
| `archive_read_failed` | Can't open the archive |
| `extension_failed` | Processing in the extension failed |
| `stalled` | Stopped partway |
| `unknown` | Unknown |

- The failure reasons appear in the queue monitor's "Errors" tab, in the display language. **Failures aren't retried automatically** (only when the file changes, and when the user retries).
- A timeout in `app.ffmpeg.exec` becomes an exception. Catch it and return `{ ok: false, error: e.message }`, and the core decides it's a `timeout`.
- Add to the queues with `app.spriteQueue.add(mediaId)` / `app.contactSheetQueue.add(mediaId)` (permission `thumb:write`). Whether they are added automatically can be read with `app.config.getSpriteAutoGenerate()` / `getContactSheetAutoGenerate()` (both off by default).
- When the contact sheet queue finishes an item, the notification hook `contact-sheet:generated` (`{ mediaId }`) arrives. When you run generation on a [worker thread](/en/develop/runtimes#worker-hooks), the original thread can use it as the cue to redraw.
- Put the files you make in your own [cache folder](/en/develop/data-storage#cache-dir).

## Related pages

- [Calling Other Extensions](/en/develop/extension-calls): `provides`, `app.ext.call`, streaming
- [Runtimes (JS / Native / Hybrid)](/en/develop/runtimes): building Native code, worker threads
- [Processing Video and Images](/en/develop/media-processing): ffmpeg, the cache folder
- [Native Runtime Protocol](/en/reference/native-protocol)
