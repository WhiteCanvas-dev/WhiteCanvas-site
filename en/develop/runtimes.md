# Runtimes (JS / Native / Hybrid)

There are two runtimes for extension code, which gives you three ways to build an extension.

| Form | Manifest | Runs in |
|------|----------|---------|
| **JS** | `entry` only | QuickJS (a JavaScript engine) inside the app |
| **Native** | `nativeEntry` only | An executable running as a separate process |
| **Hybrid** | Both `entry` and `nativeEntry` | JS and Native shipped in the same extension |

Which runtime starts is decided solely by whether `entry` and `nativeEntry` are present. The manifest's `runtime` field (`"quickjs"`, `"native"`, `"hybrid"`, ...) is informational and has no effect.

To users, all three look the same: an extension they can install, enable, and disable.

## JS Runtime

Extensions written in JavaScript run in QuickJS inside the app. They are fully isolated from the app's UI (WebView) and can only use the `app.*` API and `console` (see [The sandbox](/en/develop/#the-sandbox)).

```json
{
  "id": "my-extension",
  "name": "My Extension",
  "version": "0.1.0",
  "minAppVersion": "0.1.0",
  "entry": "plugins/main.js"
}
```

`entry` can be written as either `"plugins/main.js"` or `{ "js": "plugins/main.js" }`.

### How it runs

- Each extension gets its own thread, and its JS runs on that thread.
- Every `app.*` call is **synchronous**. Database queries and HTTP requests block until the result comes back.
- Handlers in the same extension run **one at a time**. While one handler is busy (for example, receiving a stream via `app.net.stream`), the next hook for that extension waits. Other extensions are not affected.
- There is no `setTimeout` and no `import`. You can't split code across files, so keep the entry point in a single file.

### Good fit for

- UI integration: context menus, the right panel, side panels, modals
- Parsing metadata at import time (for example, text in PNG chunks) and tagging
- Talking to web APIs (`app.net.fetch`)
- Combining results from other extensions or from your own Native code

## Native Runtime

An executable built with Rust or any other language runs as a **separate process**. It talks to the app with JSON-RPC 2.0 over stdin/stdout, one message per line.

::: warning Native code runs outside the app
A Native executable is an ordinary program running on the user's PC with the user's privileges. There is no equivalent of the JS Runtime's permissions or the skin isolation: **the app restricts nothing**. From the user's point of view, installing your extension means trusting you enough to run your executable. Use Native only when you really need it (see "What it's good for" below), and when you distribute it, say that it includes Native code and what that code does. The official distribution channel will warn about Native extensions that are neither bundled nor listed in the official index.
:::

```json
{
  "id": "my-native",
  "name": "My Native Extension",
  "version": "0.1.0",
  "minAppVersion": "0.1.0",
  "provides": ["app.myNative.process"],
  "nativeEntry": { "windows": "bin/windows/plugin.exe" }
}
```

`nativeEntry` is an object with one path per OS (keys: `windows`, `macos`, `linux`).

### How it runs

- The process **starts on demand**, on its first call. Right after it starts, it receives `initialize` with `dataDir`, a persistent data folder that survives updates and uninstalls, and `extensionDir`, the folder containing the executable.
- The app sends **multiple requests to the same process concurrently**. Responses are matched by `id`, so you don't need to answer in order.
- Messages without an `id` are treated as notifications. You can send progress (`progress.update`), notification-center posts, updates, and removals (`notify.post` / `notify.update` / `notify.dismiss`), and logs (`log`).
- Write only JSON-RPC messages to stdout. Send debug output to stderr; it shows up in the DevTools console.
- If the process crashes, the app restarts it once and retries the request. Three crashes within 30 seconds disable the extension automatically.
- Each call waits up to 60 seconds by default.

::: warning Native code can't call `app.*`
The Native process only answers requests from the app. Anything that needs the `app.*` API, such as searching media or saving metadata, belongs on the JS side. If you need both, make it a hybrid extension and have the JS pass what it gathered to the Native side.
:::

### How Native code gets called

| Route | Details |
|-------|---------|
| `provides` | API names listed in the manifest's `provides` become JSON-RPC method names as-is. Other extensions call them with `app.ext.call` (see [Calling Other Extensions](/en/develop/extension-calls)) |
| `fileTypes.archive` | Declaring archive file extensions makes the app delegate reading archives in that format to your Native code (as the archive handlers like `archive-zip` do) |
| `app.native.call` | Called from the JS of the same extension (see Hybrid below) |

For message formats, methods, and error codes, see the [Native Runtime Protocol](/en/reference/native-protocol).

### Good fit for

- CPU-heavy work such as image decoding, inference (ONNX and the like), and unpacking archives
- Work that needs an existing native library
- Large files such as models (store them in `dataDir`)

## Hybrid

A hybrid extension has both `entry` and `nativeEntry`. The JS side registers UI, subscribes to hooks, and reads settings; the Native side does the heavy lifting. JS calls its own Native methods with `app.native.call`, which needs no permission.

```json
{
  "id": "my-hybrid",
  "name": "My Hybrid Extension",
  "version": "0.1.0",
  "minAppVersion": "0.1.0",
  "entry": "plugins/main.js",
  "nativeEntry": { "windows": "bin/windows/plugin.exe" }
}
```

```js
// plugins/main.js
app.hooks.register('my-hybrid:analyze', function (payload) {
  var file = app.media.getFilePath(payload.mediaId);   // app.* lives on the JS side (permission media:read)
  try {
    // Call the Native "analyze/run" method; the process starts if it isn't running
    var result = app.native.call('analyze/run', { path: file.path }, { timeoutMs: 120000 });
    console.log('[my-hybrid] ' + JSON.stringify(result));
  } catch (e) {
    // An error response from Native becomes an exception that carries its message
    console.error('[my-hybrid] ' + e.message);
  }
});
```

If the same API name is provided both from JS (`app.ext.provide`) and from Native (`provides`), the JS one wins. That lets the JS side read settings, shape the arguments, and then call into Native.

## Comparison

| | JS | Native | Hybrid |
|-|----|--------|--------|
| Language | JavaScript (about ES2020) | Anything that produces an executable | Both |
| `app.*` API | Yes | No | On the JS side |
| Register UI / subscribe to hooks | Yes | No | On the JS side |
| Heavy work | Poor fit (blocks the extension's other handlers) | Good fit (separate process, handles requests in parallel) | Hand it to the Native side |
| When it crashes | The extension stops (the app keeps running) | The process is restarted automatically | Same as each side |
| What you ship | JS files | One executable per OS | Both |
| Ease of development | High | Needs a build toolchain | Needs a build toolchain |

## Choosing a runtime

1. **Start by asking whether JS is enough.** UI integration, reading and writing metadata, and calling web APIs all work fine in JS.
2. **Add Native when something burns CPU for a long time**, such as image processing, inference, or a custom archive format.
3. **Go hybrid when the Native work needs settings or media information.** The JS side gathers it with `app.*` and passes it along with `app.native.call`.
4. **To add an archive format alone, Native by itself is enough.** Declare `fileTypes.archive` and the app calls your Native code directly.

## Examples from the bundled extensions

| Extension | Form | How it's built |
|-----------|------|----------------|
| `claude.provider` / `openai.provider` | JS | Streams from AI APIs with `app.net.stream` and offers the result to AI chat via `provides` |
| `archive-zip` | Hybrid | JS handles the context menu and auto-expansion on `media-indexed`; Native reads ZIP contents (`fileTypes.archive`) |
| `wd.tagger` | Hybrid | JS `provide`s `tagger:wd.*` and reads settings, then calls Native ONNX inference through `app.native.call`. Models are downloaded into `dataDir` |

Once installed, the source of a bundled extension can be read in `<profile>/ext-cache/<ID>/`. The minimal samples `hello-ext` (JS) and `hello-native` (hybrid: JS handles the context menu and the notification, and Native code written in Rust does the file work) are in the [samples](https://github.com/WhiteCanvas-dev/WhiteCanvas-samples).
