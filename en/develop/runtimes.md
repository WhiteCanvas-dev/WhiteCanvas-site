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
- There is no `setTimeout` and no `import`. To do something after a short wait, use `app.timer.after(ms, meta?)` (when the time comes, the `timer` hook arrives for your extension only). You can't split code across files, so keep the entry point in a single file.

### Worker thread (`workerHooks`) {#worker-hooks}

While a heavy hook is running, such as generation that calls ffmpeg many times, the extension's other hooks (`selection-changed` and so on) wait. List hook names in the manifest's `workerHooks` to process only those hooks on a **worker thread**.

```json
{
  "hooks": ["app-started", "contact-sheet:generate", "contact-sheet:generated", "selection-changed"],
  "workerHooks": ["contact-sheet:generate"]
}
```

- The worker thread is **a second runtime that runs the same script**. Hooks listed in `workerHooks` reach only the worker thread; other hooks, `app-started`, thumbnailers, and APIs exposed with `app.ext.provide` run only on the original thread. List the `workerHooks` hooks in `hooks` as well.
- **The two runtimes don't share variables.** To pass things between them, write to `app.storage` / `app.metadata`, or have a core hook tell you (the official `video-contact-sheet` receives `contact-sheet:generated` on the original thread when the worker thread finishes, and redraws the right panel).
- The script also runs from the top on the worker thread. Separate work that should happen only once with `app.runtime.isWorker()` (`true` on the worker thread).

```js
// Register public APIs only on the original thread
if (!app.runtime.isWorker()) {
  app.ext.provide('myExt.status', function () { return { ok: true }; });
}

// A hook listed in workerHooks. It runs on the worker thread, so even when it's heavy it doesn't block other hooks
app.hooks.register('my-ext:generate', function (p) {
  generate(p.mediaId);
});
```

For ffmpeg conversions that take minutes, running them in the background with `app.ffmpeg.start` suits better than splitting threads ([Processing Video and Images](/en/develop/media-processing#ffmpeg-start)).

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

### Calling the app's `app.*` from Native {#native-calls-core}

Native extensions can call the same `app.*` as JS extensions. It's the same shape as a request from the app, just in the other direction: **write a line with `method` and `id` to stdout**, and the app processes it and returns the response on stdin.

```json
// Native → app (stdout). method is app.<namespace>.<method>; params is an object whose names match the JS arguments
{"jsonrpc":"2.0","id":"nt-1","method":"app.media.query","params":{"query":"type:image","limit":50}}

// App → Native (stdin). The id comes back unchanged
{"jsonrpc":"2.0","id":"nt-1","result":{"items":[],"total":0}}
{"jsonrpc":"2.0","id":"nt-1","error":{"code":-32004,"message":"PERMISSION_ERROR: 'media:read' 権限がありません"}}
```

- **Two kinds of lines arrive on stdin.** Lines with `method` are requests from the app; lines without `method` are responses to your own requests. To keep them apart, give your own `id`s a different shape from the app's, such as strings.
- **Permissions are the same as for JS.** You can call only the APIs whose permissions are declared in the manifest's `permissions`. Return shapes and error messages are also the same as in JS. Requests from a disabled extension are refused.
- Requests from the app keep arriving while you wait for a response. It's fine to call `app.*` in the middle of handling a request.
- **What you can't call is any API that takes a JS function as an argument** (`app.hooks.register`, `app.ext.provide`, `app.net.stream`, ...). If you need to subscribe to hooks or register menus, add JS and make it a hybrid.

```rust
// Minimal example (Rust). Keep track of the requests waiting for a response, by id
type Waiters = Arc<Mutex<HashMap<String, mpsc::Sender<Value>>>>;
static NEXT_ID: AtomicU64 = AtomicU64::new(1);

// In the loop that reads stdin: hand lines without method to the waiter, as responses to your requests
//   if req.get("method").is_none() {
//       if let Some(tx) = waiters.lock().unwrap().remove(req["id"].as_str().unwrap_or("")) { let _ = tx.send(req); }
//       continue;
//   }

fn call_core(stdout: &Mutex<io::Stdout>, waiters: &Waiters, method: &str, params: Value) -> Result<Value, String> {
    let id = format!("nt-{}", NEXT_ID.fetch_add(1, Ordering::Relaxed));   // A shape that won't mix with the app's ids
    let (tx, rx) = mpsc::channel();
    waiters.lock().unwrap().insert(id.clone(), tx);
    let mut line = json!({ "jsonrpc": "2.0", "id": id, "method": method, "params": params }).to_string();
    line.push('\n');
    {
        let mut out = stdout.lock().unwrap();                              // One line at a time, without mixing with other writes
        out.write_all(line.as_bytes()).map_err(|e| e.to_string())?;
        out.flush().map_err(|e| e.to_string())?;
    }
    let reply = rx.recv_timeout(Duration::from_secs(50)).map_err(|_| "no reply from the app".to_string())?;
    match reply.get("error") {
        Some(e) => Err(e["message"].as_str().unwrap_or("error").to_string()),
        None => Ok(reply.get("result").cloned().unwrap_or(Value::Null)),
    }
}

// Caller: let found = call_core(&stdout, &waiters, "app.media.query", json!({ "query": "type:video", "limit": 20 }))?;
```

For how to tell lines apart, error codes, and the other rules in detail, see the [Native Runtime Protocol](/en/reference/native-protocol). The official `remote-viewer` (which listens so you can browse from a web browser) uses this to search, fetch thumbnails, and read archives.

### How Native code gets called

| Route | Details |
|-------|---------|
| `provides` | API names listed in the manifest's `provides` become JSON-RPC method names as-is. Other extensions call them with `app.ext.call` (see [Calling Other Extensions](/en/develop/extension-calls)) |
| `fileTypes.archive` / `fileSignatures.archive` | Declaring archive file extensions and the leading bytes of the content makes the app delegate reading archives in that format to your Native code (as the archive handlers like `archive-zip` do; see [Building Providers](/en/develop/providers#archive-handler)) |
| `app.native.call` | Called from the JS of the same extension (see Hybrid below) |

For message formats, methods, and error codes, see the [Native Runtime Protocol](/en/reference/native-protocol).

### Declared-only permissions {#declared-permissions}

A Native process is an ordinary program, so the app can't stop it from opening a port or creating a window. The following two permissions are **declarations that inform the user**. They stand out as strong permissions in the confirmation before installing. If your extension does one of these things, list it in the manifest's `permissions`.

| Permission | When to list it |
|------------|-----------------|
| `net:listen` | You start your own HTTP server or the like and listen on the network |
| `window:embed` | You draw inside the app's window yourself (a player that takes over video playback; see [Building Providers](/en/develop/providers#player)) |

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
| `app.*` API | Yes | Yes (requested through stdout; APIs that take functions are excluded) | On both sides |
| Register UI / subscribe to hooks | Yes | No | On the JS side |
| Heavy work | Poor fit (blocks the extension's other handlers) | Good fit (separate process, handles requests in parallel) | Hand it to the Native side |
| When it crashes | The extension stops (the app keeps running) | The process is restarted automatically | Same as each side |
| What you ship | JS files | One executable per OS | Both |
| Ease of development | High | Needs a build toolchain | Needs a build toolchain |

## Choosing a runtime

1. **Start by asking whether JS is enough.** UI integration, reading and writing metadata, and calling web APIs all work fine in JS.
2. **Add Native when something burns CPU for a long time**, such as image processing, inference, or a custom archive format.
3. **Go hybrid when you need to subscribe to hooks, add menus, or read settings.** The JS side gathers information with `app.*` and passes it along with `app.native.call`. Native code can also call `app.*` itself ([Calling the app's `app.*` from Native](#native-calls-core)).
4. **To add an archive format alone, Native by itself is enough.** Declare `fileTypes.archive` and the app calls your Native code directly.

## Examples from the bundled extensions

| Extension | Form | How it's built |
|-----------|------|----------------|
| `claude.provider` / `openai.provider` | JS | Streams from AI APIs with `app.net.stream` and offers the result to AI chat via `provides` |
| `archive-zip` | Hybrid | JS handles the context menu and auto-expansion on `media-indexed`; Native reads ZIP contents (`fileTypes.archive`) |
| `wd.tagger` | Hybrid | JS `provide`s `tagger:wd.*` and reads settings, then calls Native ONNX inference through `app.native.call`. Models are downloaded into `dataDir` |
| `video-contact-sheet` | JS | Moves the generation hook, which calls ffmpeg many times, to a worker thread with `workerHooks` |
| `video-convert` | JS | Runs conversions in the background with `app.ffmpeg.start` and shows the results in a page tab |
| `remote-viewer` | Hybrid | Native listens over HTTP (`net:listen`) and calls `app.*` through stdout to search and serve |
| `player-mpv` (being prepared for release) | Native | Draws video inside the app's window (`window:embed`). Exposes `player:mpv.*` through `provides` |

Official extensions that aren't bundled (`video-convert`, `remote-viewer`, ...) can be installed from **Browse** in the Extensions panel. Once installed, an extension's source can be read in `<profile>/ext-cache/<ID>/`. The minimal samples `hello-ext` (JS) and `hello-native` (hybrid: JS handles the context menu and the notification, and Native code written in Rust does the file work) are in the [samples](https://github.com/WhiteCanvas-dev/WhiteCanvas-samples).
