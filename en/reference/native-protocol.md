# Native Runtime Protocol

A Native Runtime extension is a standalone executable that the core launches as a child process. It talks to the core with **JSON-RPC 2.0** over standard input and output (stdin / stdout). This page covers the message format, lifecycle, and error behavior you need to implement the native side.

For choosing a runtime, see [Runtimes (JS / Native / Hybrid)](/en/develop/runtimes).

## How it works

| Item | Details |
|------|---------|
| Process | One process per extension, launched by the core as a child process (no console window on Windows) |
| Channels | Core → native over stdin, native → core over stdout. Both carry **one JSON message per line** |
| Protocol | JSON-RPC 2.0 over stdio (the same approach as LSP) |
| Startup | On the first request (lazy start). Native processes are not started when the app launches |
| Concurrency | Several requests can arrive at the same process at once. Responses are matched by `id`, so you may answer in any order |
| Languages | Anything that can read stdin and write stdout. All bundled implementations are written in Rust |
| `app.*` API | Callable from the native side too ([Calling the core's `app.*` from native](#calling-the-core-from-native)). Only APIs that take a JS function, such as subscribing to Hooks, need a JS part |

## Declaring it in the manifest

Specify the native binary with `nativeEntry` in the manifest. See [manifest.json](/en/reference/manifest) for every field.

| Field | Relation to the native side |
|-------|-----------------------------|
| `nativeEntry` | Path to the executable, relative to the extension root. Either a string or a per-OS object `{ "windows": ..., "macos": ..., "linux": ... }`. If there is no key for the running OS, the extension is treated as having no native entry |
| `entry` | JS entry point. Combined with `nativeEntry`, the extension becomes a hybrid extension |
| `provides` | API names exposed to other extensions. Any name the JS side does not register with `app.ext.provide` reaches the native process with **the API name used as the JSON-RPC `method`** |
| `fileTypes.archive` | File extensions to handle as archives. When declared, the core calls the native process to read archives of that format ([Archive handler contract](#archive-handler-contract)) |
| `fileSignatures.archive` | Leading bytes (hexadecimal) of the files to handle as archives. Used to pick the handler by contents before the file extension ([manifest.json](/en/reference/manifest#filesignatures)) |
| `runtime` | Display only (`"native"`, `"hybrid"`, etc.). Not used to decide what to launch |

```json
{
  "id": "my-7z-handler",
  "version": "0.1.0",
  "minAppVersion": "0.1.0",
  "runtime": "native",
  "permissions": ["archive:read", "media:read"],
  "nativeEntry": { "windows": "bin/windows/plugin.exe" },
  "fileTypes": { "archive": ["7z", "cb7"] }
}
```

The bundled implementations place the binary at `bin/<os>/plugin.exe`. Helper files placed next to the binary (such as an external tool's executable) can be located through the `extensionDir` passed to `initialize`.

## Message format

Messages follow JSON-RPC 2.0 and are sent one per line, separated by a newline (`\n`). Never put a newline inside a single JSON message.

| Kind | Direction | Shape |
|------|-----------|-------|
| Request | core → native | `{"jsonrpc":"2.0","method":"...","params":{...},"id":1}` |
| Success response | native → core | `{"jsonrpc":"2.0","result":...,"id":1}` |
| Error response | native → core | `{"jsonrpc":"2.0","error":{"code":-32000,"message":"..."},"id":1}` |
| Notification | native → core | `{"jsonrpc":"2.0","method":"progress.update","params":{...}}` (no `id`) |
| Request to the core | native → core | `{"jsonrpc":"2.0","method":"app.media.query","params":{...},"id":"n-1"}` (both `method` and `id`) |
| Response to a request to the core | core → native | `{"jsonrpc":"2.0","result":...,"id":"n-1"}` or `{"jsonrpc":"2.0","error":{...},"id":"n-1"}` |

The core tells apart the lines the native process writes to stdout as follows:

| What the line has | Treated as |
|-------------------|------------|
| Both `method` and `id` | A request to the core ([Calling the core's `app.*` from native](#calling-the-core-from-native)) |
| No `method`, and a numeric `id` | A response to a request from the core |
| Anything else (no `id`, and so on) | A notification ([Notifications the core interprets](#notifications-the-core-interprets)) |

```json
// Request (core → native)
{"jsonrpc":"2.0","method":"archive/listEntries","params":{"path":"D:\\books\\a.zip"},"id":3}

// Success response (native → core)
{"jsonrpc":"2.0","id":3,"result":[{"entryPath":"001.jpg","size":204800,"mediaType":"image","hasImage":true,"hasVideo":false}]}

// Error response (native → core)
{"jsonrpc":"2.0","id":3,"error":{"code":-32000,"message":"invalid zip archive"}}

// Notification (native → core; no response is returned)
{"jsonrpc":"2.0","method":"progress.update","params":{"taskId":"t1","current":50,"total":100}}
```

Rules for responses:

- Echo back the `id` you received in the request (a **number**) unchanged. A response that lacks the `id`, or returns a non-numeric `id`, is not treated as a response, and the caller keeps waiting until it times out
- If `error` is present the call fails; otherwise `result` is the return value (omitting `result` yields `null`)
- Empty lines are ignored
- Flush stdout after every write. Anything left in the buffer never reaches the core

## Method names

The core does not validate method names. Some methods are sent by the core; the rest are yours to define.

| Method | Sent by | Description |
|--------|---------|-------------|
| `initialize` | core | Always sent once right after launch ([Lifecycle](#lifecycle)) |
| `shutdown` | core | Request to stop |
| `archive/listEntries` / `archive/readEntry` | core | Sent to extensions that declare `fileTypes.archive` |
| API names declared in `provides` | other extensions (`app.ext.call`) | e.g. `app.nativeTest.echo`. The API name becomes the `method` as is |
| Any name | your own JS (`app.native.call`) | e.g. `wd/tag`, `wd/models` |
| `app.<namespace>.<method>` | **native** (to the core) | A call to the core's `app.*` API ([Calling the core's `app.*` from native](#calling-the-core-from-native)) |

The bundled implementations name their methods `<category>/<action>` (`archive/readEntry`, `wd/tag`, `test/echo`). We recommend following the same pattern for your own methods.

## Lifecycle

```
core   → {"jsonrpc":"2.0","method":"initialize","params":{"appVersion":"0.1.0","dataDir":"...","extensionDir":"..."},"id":0}
native → {"jsonrpc":"2.0","id":0,"result":{"ok":true}}
(regular requests / responses / notifications follow)
core   → {"jsonrpc":"2.0","method":"shutdown","params":{},"id":42}
native → {"jsonrpc":"2.0","id":42,"result":null}
(the native process exits after responding)
```

### Startup and `initialize`

When the first request arrives, the core launches the process and sends `initialize` first. The actual request is sent only after `initialize` has been answered.

| params | Type | Description |
|--------|------|-------------|
| `appVersion` | string | WhiteCanvas version |
| `dataDir` | string | Persistent data directory for this extension (`ext-data/<id>/` inside the profile). Created by the core in advance. It survives extension updates and uninstalls, so put large files such as models and caches here |
| `extensionDir` | string | Directory that contains the executable (for example `bin/windows`), not the extension's top folder. Use it to locate bundled helper files (for files at the extension's top level, go up from here to the folder that has `manifest.json`). Its contents are replaced when the extension is updated, so do not write to it |

- The shape of the return value is up to you (the core only logs it). The bundled implementations return something like `{ "ok": true }`
- If `initialize` does not return within 60 seconds, or returns an error, the launch is treated as failed and that call fails
- The working directory of the process is not specified. Resolve files against `dataDir` / `extensionDir` instead of relative paths

### Stopping and `shutdown`

When the extension is disabled, uninstalled, or reinstalled, and when the app exits, the core sends `shutdown` to the running process. **If there is no response within 5 seconds, the process is killed.**

- It is safest to finish in-flight requests, then respond and exit (the bundled implementations wait for their workers before responding)
- Also exit when stdin is closed (EOF). Every bundled implementation leaves its loop and exits once stdin has been read to the end

## Concurrent requests

The core reads stdout continuously and routes each response to its caller by `id`. As a result, several requests can be sent to the same native process at the same time (for example, parallel thumbnail workers calling the same archive handler).

- Responses do not have to follow the order of the requests. Handling each request on its own thread lets you process them in parallel
- When several threads write to stdout, **serialize writes one line at a time** (interleaved lines cannot be parsed as JSON)
- A strictly sequential implementation still works, but later requests have to wait and are more likely to time out

## Notifications the core interprets

Lines without an `id` are processed as notifications. The core gives meaning to these five:

| method | params | What the core does |
|--------|--------|--------------------|
| `progress.update` | any object (e.g. `{ taskId, current, total }`) | Emits the in-app event `ext:<id>:progress`. The payload is `params` with `extensionId` added. Characters that are not allowed in event names are replaced with `-` (`wd.tagger` → `ext:wd-tagger:progress`). If `params` is not an object, it is wrapped as `{ value: params }` |
| `notify.post` | `{ id?, type?, title, body?, errorDetail?, progress?, details?, action? }` | Shows a notification in the notification center (same as [`app.notify.post`](/en/reference/api#app-notify-post) in JS). `type` is `info` (default) / `success` / `warning` / `error` / `progress` |
| `notify.update` | `{ id, patch }` | Applies only the fields in `patch` to a notification posted with an `id` (same as [`app.notify.update`](/en/reference/api#app-notify-update) in JS) |
| `notify.dismiss` | `{ id }` | Removes a notification posted with an `id` (same as [`app.notify.dismiss`](/en/reference/api#app-notify-dismiss) in JS) |
| `log` | `{ level?, message }` | Writes to the DevTools console. `level` is `info` (default) / `warn` / `error` |

Any other notification is only recorded in the DevTools console as `[native notify] <method>`.

Use `notify.*` to tell the user about the progress and outcome of **work that finishes entirely on the native side**, such as a model download (see wd.tagger). The `id` shares the same per-extension namespace as notifications posted from JS, so the native side can also update a notification posted from JS. Clicking an `action` button fires a hook on the extension's JS side (it is not delivered to the native process). For what each field means, see [Extension notifications](/en/develop/ui#notifications).

```json
{"jsonrpc":"2.0","method":"notify.post","params":{"id":"download","type":"progress","title":"Downloading model","progress":{"current":3,"total":10}}}
{"jsonrpc":"2.0","method":"notify.update","params":{"id":"download","patch":{"type":"success","title":"Download complete","progress":null}}}
```

## Calling the core's `app.*` from native {#calling-the-core-from-native}

A native extension can call the same [`app.*` APIs](/en/reference/api) as a JS extension. Write the request to stdout; the core handles it and writes the response to stdin (the same shape as a request from the core, only in the opposite direction).

```json
// native → core (stdout)
{"jsonrpc":"2.0","id":"n-1","method":"app.media.query","params":{"query":"type:image","limit":50}}

// core → native (stdin). The id comes back unchanged
{"jsonrpc":"2.0","id":"n-1","result":{"items":[...],"total":1234}}

// On failure
{"jsonrpc":"2.0","id":"n-1","error":{"code":-32004,"message":"PERMISSION_ERROR: 'media:write' 権限がありません"}}
```

| Item | Details |
|------|---------|
| `method` | `app.<namespace>.<method>` (`app.media.query` for `app.media.query(...)` in JS) |
| `params` | An object holding the arguments. For an API that takes a single options object, pass that object as is (`{ query, limit, … }` for `app.media.query`). For an API that takes separate arguments, pass them as a named object (for example `{ "mediaId": "…" }` for `app.media.get`, `{ "key": "…" }` for `app.settings.get` and `app.storage.get`, `{ "key": "…", "value": "…" }` for `app.storage.set`). Omitting it (`null`) is treated as `{}` |
| `id` | Yours to choose. The core returns it unchanged in the response. Use a different form, such as a string, so it cannot be confused with the `id` (a number) of requests from the core |
| Return values and error messages | The same as when called from JS |
| Permissions | The same permissions as JS are required ([Permissions](/en/reference/permissions)). They are checked on every request. Requests from a disabled extension are refused |

On stdin, requests from the core (with `method`) and responses to your own requests (without `method`) arrive mixed together. Separate them by whether `method` is present, and hand each response to whatever is waiting on that `id`.

- Each request is handled separately. You may call the core while handling a request from the core, and you may have several requests in flight at once
- You can call APIs that take data and return a result. APIs that take a JS function as an argument (`app.hooks.register`, `app.ext.provide`, `app.net.stream`, and so on) cannot be called. To receive Hooks, use a hybrid setup with a JS part
- Even a native-only extension can read the values of its manifest [`settings`](/en/reference/manifest#settings) with `app.settings.get`

The error codes are:

| Code | When |
|------|------|
| `-32601` | The `method` is malformed (does not start with `app.`, or the namespace or method is empty), or the API is unknown |
| `-32602` | `params` is not an object (an array, for example) |
| `-32004` | The permission is missing, the extension is disabled, or the extension is not registered |
| `-32003` | Any other failure |

## stdout and stderr

| Stream | Handling |
|--------|----------|
| stdout | Reserved for JSON-RPC. A line that cannot be parsed as JSON is logged to DevTools as an error and skipped (if that line was meant to be a response, the call times out) |
| stderr | For debug output. The core reads it continuously from launch. The first 100 lines go to the DevTools console as `warn`; after that, only one line in every 1000 is recorded |

Printing debug output with `println!` to stdout is a common mistake. Send logs to stderr or use the `log` notification.

## Binary data

Embedding large binary data in JSON makes responses huge. When a method produces images or similar data, we recommend writing it to a file and **returning the path** (for example under `dataDir`).

The exception is `archive/readEntry` for archive handlers: by contract with the core, it returns the entry contents as a **base64 string** ([Archive handler contract](#archive-handler-contract)).

## Errors

### Error responses and codes

Report failures with an error response (`error: { code, message }`). The core does not branch on `code`. The error object is passed to the caller as is, so put a string in `message` that the caller can act on.

We recommend using the standard JSON-RPC 2.0 codes together with the following values:

| Code | Name | Meaning |
|------|------|---------|
| `-32700` | `PARSE_ERROR` | Invalid JSON |
| `-32601` | `METHOD_NOT_FOUND` | Unsupported method |
| `-32602` | `INVALID_PARAMS` | Invalid parameters |
| `-32000` | — | Generic failure (used by most bundled implementations) |
| `-32001` | `FILE_NOT_FOUND` | The target file does not exist |
| `-32002` | `UNSUPPORTED_FORMAT` | Unsupported format |
| `-32003` | `PROCESS_ERROR` | Processing failure / internal error |
| `-32004` | `PERMISSION_DENIED` | Permission error |

### Errors seen by the caller

When JS calls the native side through [`app.native.call`](/en/reference/api#app-native-call) or [`app.ext.call`](/en/reference/api#app-ext-call), a failure is thrown as an `Error`. For an error response, `e.message` is the string `RPC エラー: ` followed by the JSON of the error object.

```js
try {
  app.native.call('wd/tag', { imagePath: path })
} catch (e) {
  // e.g. RPC エラー: {"code":-32000,"message":"downloading: ..."}
  if (e.message.indexOf('downloading:') >= 0) { /* still downloading */ }
}
```

Prefixing `message` with a machine-readable marker, as wd.tagger does (`downloading:` and so on), makes it easy for callers to branch.

## Timeouts and crashes

| Case | Core behavior |
|------|---------------|
| Timeout | Each call has a limit (`app.native.call` / `app.ext.call` default to 60 seconds and can be changed with `timeoutMs`; `archive/listEntries` is 60 seconds and `archive/readEntry` is 120 seconds). A call that exceeds it fails and is **not retried**. If nothing at all (no other response or notification) arrived from the process while waiting, the process is considered hung, killed, and relaunched on the next call. If the process was answering other requests (just busy), it is kept alive and the late response is discarded. **Timeouts do not count as crashes** |
| Process exit | When stdout closes (EOF) or stdin cannot be written, the process is discarded, **relaunched once on the spot, and the same request is retried**. If the retry also fails, the call fails |
| Automatic disable | If the process exits **3 times within 30 seconds**, the extension is disabled automatically and the notification center says so. This count is shared with Hook exceptions from the same extension's JS side. The user can re-enable it from the settings screen |
| Disable / uninstall / reinstall | `shutdown` is sent; if there is no response within 5 seconds, the process is killed |

Because the same request may be resent after a crash, make request handling **safe to run twice**.

## Calling from JS

There are three ways the native side gets called:

| Route | Caller | `method` | Permission |
|-------|--------|----------|------------|
| [`app.native.call(method, params?, opts?)`](/en/reference/api#app-native-call) | JS of the same extension (hybrid) | anything | none |
| [`app.ext.call(api, params?, opts?)`](/en/reference/api#app-ext-call) | other extensions | API name declared in `provides` | `ext:call` on the caller |
| core | reading archives, etc. | `archive/listEntries`, etc. | — |

`app.native.call` can only call the binary in your own `nativeEntry`. It returns the response's `result` (JSON), and `opts.timeoutMs` changes the wait limit (default 60000). It cannot be used while the extension is disabled.

```js
// plugins/main.js (JS side of a hybrid extension)
var r = app.native.call('wd/tag', { imagePath: path, threads: 0 }, { timeoutMs: 120000 })
```

Keep the following in mind for `provides`:

- If the JS side registers an API declared in `provides` with [`app.ext.provide`](/en/reference/api#app-ext-provide), **the JS handler takes precedence**. This is the pattern where JS reads settings and then forwards the request with `app.native.call` (wd.tagger)
- Names the JS side does not `provide` reach the native process with `method` = API name (if you offer `app.nativeTest.echo`, the `method` is `app.nativeTest.echo` too)
- The native side does not support streaming (`onChunk` of `app.ext.call`). No chunks are sent; the call returns its result once, like a regular call

For the big picture of cross-extension calls, see [Calling Other Extensions](/en/develop/extension-calls).

## Archive handler contract

A native extension that declares file extensions in `fileTypes.archive` becomes the archive handler for those formats. When reading an archive, the core first looks, among the enabled extensions, for one whose [`fileSignatures.archive`](/en/reference/manifest#filesignatures) matches the leading bytes of the archive; if there is none, it looks for one whose declaration matches the file extension (case-insensitive). It then calls the following methods. Declare `fileSignatures.archive` as well, so that archives whose extension does not match their contents can be read.

| method | params | Returns | Timeout |
|--------|--------|---------|---------|
| `archive/listEntries` | `{ path }` (absolute path of the archive file) | Array of entries `[{ entryPath, size, mediaType, hasImage, hasVideo }]` | 60 s |
| `archive/readEntry` | `{ path, entryPath }` | The entry contents encoded as a base64 string | 120 s |

- `mediaType` is `"image"` or `"video"`. Do not include directories or entries that are neither images nor videos
- Set `hasImage` / `hasVideo` to `true` / `false` to match `mediaType`
- The order of the entries does not matter. The core re-sorts them in the natural order of `entryPath` (as in Explorer: `9.jpg` < `10.jpg` < `100.jpg`) and uses that order for the viewer's pages and for the return value of [`app.archive.listEntries`](/en/reference/api#app-archive-listentries)
- The cover thumbnail uses the first entry in that order whose `hasImage` is `true`

### Password-protected archives {#password-protected-archives}

For an archive that cannot be read because it is password-protected, start the error `message` of `archive/listEntries` / `archive/readEntry` with **`password_required`** (you may add an explanation after it).

```json
{"jsonrpc":"2.0","id":3,"error":{"code":-32000,"message":"password_required: encrypted archive"}}
```

- The core recognizes "password-protected" by this word. It does not record an error, and shows the reason in the list instead. The search `thumb:encrypted` finds these archives
- For an archive with no images at all, return an empty array instead of an error (the core treats it as "no images")

Registering context menu items and following updates to the parent archive (subscribing to [`media-indexed`](/en/reference/hooks#hook-media-indexed) and calling `app.archive.syncVirtual`) are the JS side's job. archive-zip is a hybrid that does both. If you don't need context menu items or automatic syncing, an archive handler can be native only.

## Extensions that take over video playback (`player:<id>.*`) {#player-contract}

Videos in formats that the app's web view (WebView2) cannot decode (wmv, flv, avi, and so on) cannot be played by the core alone. If there is an **extension that takes over playback** (a player extension), the core lets it draw the video inside the app's own window while the controls stay those of the app. Because it draws the video in its own process, build it with the Native Runtime.

- While playback is handed over, the core makes the background of the video area transparent. The extension draws the video **inside the window it is given, behind the app's web view**. The controls sit on top of the video, and clicks still reach the app
- The extension decides which videos it takes with `mode` in `info`. With `fallback`, the core tries to play the video itself first and hands over only what it could not play. With `all`, everything is handed over from the start
- When no extension takes over, or it cannot be used, the core says that the format cannot be played in the app and shows a button to open it in an external app

In the manifest, declare the `window:embed` permission ([Declaration-only permissions](/en/reference/permissions#declaration-only)) and five APIs. `<id>` is the player's ID.

```json
{
  "runtime": "native",
  "permissions": ["window:embed"],
  "nativeEntry": { "windows": "bin/windows/plugin.exe" },
  "provides": ["player:<id>.info", "player:<id>.open", "player:<id>.command", "player:<id>.state", "player:<id>.close"]
}
```

The API names arrive as the JSON-RPC `method` as is.

| method | params | Returns |
|--------|--------|---------|
| `player:<id>.info` | — | `{ id, label, ready: boolean, reason?: string, mode: 'fallback' \| 'all' }`. If `ready` is `false`, the core does not hand over and adds `reason` to its message |
| `player:<id>.open` | See the table below | `{ ok: true }`. Return an error if it cannot be opened (the core says playback failed and shows the reason) |
| `player:<id>.command` | `{ window, name, value? }` (see the table below) | `{ ok: true }` |
| `player:<id>.state` | `{ window }` | `{ loaded, failed, timeSec, durationSec, paused, ended, volume, muted, speed, width, height, toggles? }`. `toggles` are toggle buttons for the video bar (`[{ id, label, labelKey?, icon?, active }]`; see [Toggle buttons](/en/develop/providers#player-toggles)) |
| `player:<id>.close` | `{ window }` | `{ ok: true }`. Stop playback in that window and remove the video. Do not fail when nothing is playing |

- `state` is called every 0.1 seconds while playing and every 0.3 seconds while stopped
- Make `width` / `height` in `state` **greater than 0 only while the video is being shown** (0 for a video with no picture, or when drawing failed). While they are 0, the core does not make the video area transparent (what is behind the window would show through)

The params of `open` (assembled by the core):

| Field | Type | Description |
|-------|------|-------------|
| `window` | string | Name of the app window (`"viewer"`). The next `open` for the same window replaces the previous video |
| `hwnd` | string | Window handle (a Windows HWND), a 64-bit integer passed as a decimal string |
| `path` | string | Absolute path of the video file |
| `mediaId` | string | ID of the media item |
| `startSec` | number (optional) | Position to start from, in seconds |
| `paused` | boolean (optional) | Open in the paused state |
| `volume` | number (optional) | Volume (0–1) |
| `muted` | boolean (optional) | Muted |
| `loop` | boolean (optional) | Loop |

The `name` values of `command`:

| `name` | `value` | What it does |
|--------|---------|--------------|
| `play` / `pause` | — | Play / pause. `play` after the video has finished starts from the beginning |
| `seek` | seconds | Move exactly to that position |
| `frameStep` / `frameBackStep` | — | Step one frame forward / back (and stop) |
| `setVolume` | 0–1 | Volume |
| `setMuted` / `setLoop` | boolean | Mute / loop |
| `setSpeed` | rate | Playback speed |
| `setToggle` | `{ id, active }` | A button from `toggles` in `state` was pressed. Return an error to refuse (the button goes back to `active` from the next `state`) |
| `setMargins` | `{ left, top, right, bottom }` | The area to show the video in, given as margins from the window edges, as ratios (0–1) of the window width and height. The video is drawn behind the whole window, so the core passes the space outside the video area as margins to keep it from going under the controls and panels (called every time the size of the area changes) |

Rules for the implementation:

| Item | Details |
|------|---------|
| Window stacking | Create the video window as a child of the given window and place it **below the WebView2 window** (`HWND_BOTTOM`). It takes no keyboard or mouse input (the app handles the interaction) |
| Display scaling | Make the process handle display scaling (125%, 150%) itself (`SetProcessDpiAwarenessContext`). Otherwise Windows shrinks the coordinates and the video window ends up smaller than the app window |
| Cleanup | The core calls `close` when the window is closed and when the video is switched. Stop playback on `shutdown` as well |
| Scope | Only videos on disk (web videos and archive contents are not handed over). For now, only the viewer (players inside skins are out of scope) |
| OS | A window handle can be passed only on Windows |

The official extension player-mpv is an implementation of this with mpv.

## Reference implementations

| Extension | Setup | What to look at |
|-----------|-------|-----------------|
| hello-native ([samples](https://github.com/WhiteCanvas-dev/WhiteCanvas-samples#readme)) | Hybrid (Rust + JS) | The minimal example. JS adds a context menu item, and the native side (`hello/inspect`) reads the file and returns the result. Uses the `log` notification |
| archive-zip | Hybrid (Rust + JS) | The basic archive handler. A thread per request, stdout serialized one line at a time, and waiting for workers on `shutdown` before exiting |
| wd.tagger | Hybrid (Rust + JS) | Downloading models into `dataDir`, `progress.update` / `notify.post` notifications, JS that `provide`s the API and calls the native side with `app.native.call`, and error branching by `message` prefix |

archive-zip and wd.tagger are bundled, so once installed you can read their JS and Rust source in `<profile>/ext-cache/<ID>/` (see [Reading the source](/en/develop/#reading-sources)). See [Bundled Extensions](/en/bundled-extensions) for what each extension does.

## A minimal native extension

A minimal hybrid extension whose native side is called from JS with `app.native.call`.

```
hello-native/
├── manifest.json
├── plugins/
│   └── main.js
├── bin/
│   └── windows/
│       └── plugin.exe      ← copy the executable built from native/ here
└── native/
    ├── Cargo.toml
    └── src/main.rs
```

```json
// manifest.json
{
  "id": "hello-native",
  "name": "Hello Native",
  "version": "0.1.0",
  "minAppVersion": "0.1.0",
  "type": "extension",
  "runtime": "hybrid",
  "permissions": [],
  "entry": "plugins/main.js",
  "nativeEntry": { "windows": "bin/windows/plugin.exe" }
}
```

```toml
# native/Cargo.toml
[package]
name = "hello-native"
version = "0.1.0"
edition = "2021"

[dependencies]
serde_json = "1"

[profile.release]
opt-level = "s"
strip = true
```

```rust
// native/src/main.rs
use serde_json::{json, Value};
use std::io::{self, BufRead, Write};
use std::sync::{Arc, Mutex};
use std::thread;

type Out = Arc<Mutex<io::Stdout>>;

fn main() {
    let out: Out = Arc::new(Mutex::new(io::stdout()));
    let mut workers: Vec<thread::JoinHandle<()>> = Vec::new();
    let mut data_dir = String::new();

    // Leave the loop and exit when stdin is closed (EOF)
    for line in io::stdin().lock().lines() {
        let Ok(line) = line else { break };
        if line.trim().is_empty() {
            continue;
        }
        let req: Value = match serde_json::from_str(&line) {
            Ok(v) => v,
            Err(e) => {
                eprintln!("[hello-native] JSON parse error: {e}"); // logs go to stderr
                continue;
            }
        };
        let id = req.get("id").cloned().unwrap_or(Value::Null);
        let method = req.get("method").and_then(Value::as_str).unwrap_or("").to_string();
        let params = req.get("params").cloned().unwrap_or(Value::Null);

        match method.as_str() {
            "initialize" => {
                if let Some(d) = params.get("dataDir").and_then(Value::as_str) {
                    data_dir = d.to_string();
                }
                write_line(&out, &ok(id, json!({ "ok": true })));
            }
            "shutdown" => {
                // Finish in-flight requests, then respond and exit
                for w in workers.drain(..) {
                    let _ = w.join();
                }
                write_line(&out, &ok(id, Value::Null));
                break;
            }
            _ => {
                // Handle each request on its own thread (response order does not matter)
                workers.retain(|w| !w.is_finished());
                let out = out.clone();
                let data_dir = data_dir.clone();
                workers.push(thread::spawn(move || {
                    let resp = dispatch(&out, id, &method, &params, &data_dir);
                    write_line(&out, &resp);
                }));
            }
        }
    }
}

fn dispatch(out: &Out, id: Value, method: &str, params: &Value, data_dir: &str) -> Value {
    match method {
        "hello/echo" => ok(id, json!({ "echo": params, "dataDir": data_dir })),
        "hello/count" => {
            let total = params.get("total").and_then(Value::as_u64).unwrap_or(3);
            for i in 1..=total {
                notify(out, "progress.update", json!({ "taskId": "count", "current": i, "total": total }));
            }
            notify(out, "log", json!({ "level": "info", "message": format!("counted {total}") }));
            ok(id, json!({ "counted": total }))
        }
        other => err(id, -32601, &format!("unknown method: {other}")),
    }
}

fn ok(id: Value, result: Value) -> Value {
    json!({ "jsonrpc": "2.0", "id": id, "result": result })
}

fn err(id: Value, code: i64, message: &str) -> Value {
    json!({ "jsonrpc": "2.0", "id": id, "error": { "code": code, "message": message } })
}

fn notify(out: &Out, method: &str, params: Value) {
    write_line(out, &json!({ "jsonrpc": "2.0", "method": method, "params": params }));
}

// Write one line at a time under the lock, and flush every time
fn write_line(out: &Out, v: &Value) {
    let mut line = serde_json::to_string(v).unwrap_or_default();
    line.push('\n');
    let mut o = out.lock().unwrap_or_else(|e| e.into_inner());
    let _ = o.write_all(line.as_bytes());
    let _ = o.flush();
}
```

```js
// plugins/main.js
try {
  var r = app.native.call('hello/echo', { text: 'hi' }, { timeoutMs: 10000 })
  console.log('[hello-native] ' + JSON.stringify(r))
} catch (e) {
  console.error('[hello-native] ' + e.message)
}
```

Copy the executable produced by `cargo build --release` to `bin/windows/plugin.exe`, then package the extension. See [Running Locally](/en/develop/local#native) for packaging and installation.
