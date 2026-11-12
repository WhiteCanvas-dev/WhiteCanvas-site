# Calling Other Extensions

Extensions can't talk to each other directly. To use one extension's functionality from another, the providing side **exposes** an API and the calling side **calls** it through the core. This is how AI chat delegates to the extension that connects to an AI service, and how AI tagging delegates to an inference engine.

```text
Calling extension ──app.ext.call()──→ core ──→ Providing extension (JS / Native)
                  ←──────── return value ─────┘
```

The calling code looks the same whether the provider is written in JS or Native.

## Parents and children (`dependsOn`) {#depends-on}

If your extension only works together with another one, put that extension's ID in your manifest's `dependsOn`. For example, Claude Provider is of no use without AI Chat, so it declares `"dependsOn": ["ai-chat"]`. The extension being depended on (AI Chat) is the **parent**, and the one that depends on it (Claude Provider) is a **child**.

```json
{
  "id": "claude.provider",
  "group": "ai-chat",
  "dependsOn": ["ai-chat"],
  "permissions": ["net:fetch"]
}
```

This is a different job from `group`, which only controls how extensions are grouped in the list.

| | `group` | `dependsOn` |
|---|---|---|
| Meaning | Groups extensions in the same area in the list | Declares that your extension doesn't work without the other one |
| In the Extensions list | Listed under a collapsible heading | The child hangs from its parent with a branch line |
| When the other extension is missing or disabled | Nothing happens | A warning on startup and when enabled |
| Can the user change it? | Yes, with the pencil button | No |

When you declare `dependsOn`:

- **Warning**: If a child starts (or is enabled) while its parent is missing or disabled, a "dependencies not satisfied" warning appears in DevTools and in the notification center. For a skin, the notification appears when the skin is loaded.
- **No automatic disabling**: The child keeps running. Without its parent, `app.ext.call` throws `ExtensionNotAvailable`; catch it and degrade gracefully (see [Errors and availability](#errors-and-availability)).
- **Parent-and-child display in the Extensions list**: Within a group, the child appears under its parent, and its row shows a warning when the parent is disabled. If the user moves the parent to another group, its children move with it. Give the child the same `group` as its parent so they start out together.

`dependsOn` doesn't affect the order in which hooks run (handlers for the same hook are called in registration order). You can't specify a version range either; it takes IDs only.

## The `provides` registry

The core keeps a registry of which extension provides which API name.

- The provider declares API names in its manifest's `provides`.
- **When two extensions provide the same name, the first one to register wins.** The later one logs a warning and isn't registered, so pick names that won't collide.
- When the provider is disabled or uninstalled, its APIs are removed from the registry.
- API names are plain strings. By convention they look like `app.<namespace>.<method>` or `<contract>:<id>.<method>`. They live in a separate namespace from the core `app.*` API, so they never clash with it.

## Exposing an API from JS

Declare the name in the manifest's `provides`, then call `app.ext.provide(apiName, handler)` in JS. Names that aren't listed in `provides` are not registered.

```json
{
  "id": "hello-ext",
  "provides": ["app.hello.greet"]
}
```

```js
// Register at the top level (as with hooks, registrations made after loading don't take effect)
app.ext.provide('app.hello.greet', function (params) {
  var name = params && params.name ? String(params.name) : 'world';
  return { greeting: 'Hello, ' + name + '!' };
});
```

- The handler is a **synchronous function** that receives `(params, ctx)`. Its return value is serialized to JSON and returned to the caller (`undefined` becomes `null`).
- If the handler throws, the caller's `app.ext.call` throws too, with a message naming the API. Unlike hook errors, these don't count toward the provider's crash limit.

## Calling an API

The caller declares the `ext:call` permission in its manifest and calls `app.ext.call(apiName, params, options)`.

```json
{
  "permissions": ["ext:call"],
  "dependsOn": ["hello-ext"]
}
```

```js
try {
  var r = app.ext.call('app.hello.greet', { name: 'WhiteCanvas' }, { timeoutMs: 10000 });
  console.log(r.greeting);   // "Hello, WhiteCanvas!"
} catch (e) {
  // No provider or provider disabled, an exception in the provider, a timeout, ...
  console.warn('[my-ext] ' + e.message);
}
```

| Option | Default | Details |
|--------|---------|---------|
| `timeoutMs` | `60000` | How long to wait for a response, in milliseconds |
| `onChunk` | — | Callback for receiving a streamed response (see below) |

### Finding available APIs

`app.ext.list(prefix)` returns the APIs whose names start with the prefix and that are currently available (their provider is enabled). No permission is needed.

```js
var providers = app.ext.list('ai-provider:');
// → [{ api: 'ai-provider:claude.chat', extensionId: 'claude.provider', runtime: 'js' }, ...]
```

Use it to let users pick from whatever plugins are installed.

## Exposing an API from Native

A Native extension exposes an API simply by declaring it in the manifest's `provides`. **The API name becomes the JSON-RPC method name**, and the arguments passed to `app.ext.call` arrive as `params`.

```json
{
  "id": "native-test",
  "provides": ["app.nativeTest.echo"],
  "nativeEntry": { "windows": "bin/windows/plugin.exe" }
}
```

If the process isn't running, the first call starts it. In a hybrid extension that also `provide`s the same name from JS, the JS handler wins, which lets the JS side read settings and forward the call with `app.native.call`. For protocol details, see the [Native Runtime Protocol](/en/reference/native-protocol).

## Streaming (`onChunk` / `ctx.emit`)

For work whose result arrives bit by bit, such as an AI response, you can stream progress back while it runs.

- The provider sends chunks with `ctx.emit(chunk)`, using the handler's second argument `ctx`.
- The caller receives them in order through `onChunk(chunk)`. The handler's return value becomes the final return value of `app.ext.call`.

```js
// Provider
app.ext.provide('app.myStream.count', function (params, ctx) {
  for (var i = 1; i <= 3; i++) {
    // Returns false if the caller didn't pass onChunk, or has stopped listening
    if (ctx.emit({ step: i }) === false) break;
  }
  return { done: true };
});
```

```js
// Caller
var result = app.ext.call('app.myStream.count', {}, {
  timeoutMs: 30000,   // With onChunk, this is the limit for waiting on the next chunk
  onChunk: function (c) {
    console.log('step ' + c.step);
    return true;      // Return false to stop listening; app.ext.call then returns null
  },
});
```

- The callback is called synchronously. Until streaming ends, the calling extension doesn't process other hooks.
- When the provider is Native, no chunks are streamed; you get only the final response, as with a normal call.

## Errors and availability {#errors-and-availability}

| Situation | Result |
|-----------|--------|
| No provider, or the provider is disabled | Throws `ExtensionNotAvailable: ...` |
| `ext:call` isn't declared | Throws a permission error |
| The provider throws | Throws an error naming the API and the provider's message |
| Timeout | Throws. A JS provider's work isn't aborted and keeps running until it finishes |
| Calling an API you provide yourself | Rejected |
| A calls B, and B calls A while handling it | **Deadlocks.** The core doesn't detect this, so avoid it in your design |

## Existing contracts

Some bundled extensions define "contracts": fixed API names plus argument and return shapes. Add one extension that implements a contract, and the core and the calling extension pick it up without any changes. `<id>` is a short ID for your extension; because the first registration wins, include it in the API names to avoid collisions.

### AI providers (`ai-provider:<id>.*`)

These are the backends for AI chat (`ai-chat`), which builds its list with `app.ext.list('ai-provider:')`.

| API | Returns |
|-----|---------|
| `ai-provider:<id>.info` | `{ id, label, configured, defaultModel }`. `configured` says whether the API key and so on are set up |
| `ai-provider:<id>.models` | `{ models: [{ id, label }] }`. Throw if the list can't be fetched |
| `ai-provider:<id>.chat` | `{ text, toolCalls, stopReason, message? }`. Stream partial text with `ctx.emit({ type: 'text', text })` |

```json
{
  "provides": ["ai-provider:mine.info", "ai-provider:mine.models", "ai-provider:mine.chat"],
  "permissions": ["net:fetch"],
  "dependsOn": ["ai-chat"],
  "settings": {
    "api_key": { "type": "secret", "label": "API key", "default": "" }
  }
}
```

Key points:

- `chat` receives a common format (`model`, `system`, `messages`, `tools`, `maxTokens`). Convert it to the AI service's own API format, and map tool calls in the response back to `toolCalls` (`[{ id, name, args }]`).
- `ai-chat` runs the tool-execution loop and asks for confirmation before write operations. A provider handles a single round trip.
- Keep the API key in a `type: "secret"` setting (see [Storing Data](/en/develop/data-storage#secrets)).
- Reference implementations: the bundled `claude.provider` and `openai.provider`, plus the mock `mock-ai.provider` in the sample collection (coming soon; see [Reading the source](/en/develop/#reading-sources)).

### Taggers (`tagger:<id>.*`)

These are the inference engines behind AI tagging (`ai-tagger`). `ai-tagger` handles thresholds, cleanup, the suggestion dialog, and assigning tags, so a tagger only has to turn one image into tags with confidence scores.

| API | Arguments | Returns |
|-----|-----------|---------|
| `tagger:<id>.info` | — | `{ id, label, ready, models?, defaultThresholds? }`. When `ready` is `false`, no inference is run |
| `tagger:<id>.tag` | `{ mediaId, imagePath, thresholds?, model? }` | `{ tags: [{ name, confidence, category }], caption?, model? }` |

Key points:

- Return `name` in Danbooru style (underscore-separated) as-is; `ai-tagger` does the cleanup.
- `confidence` is between 0 and 1, and `category` is one of `general`, `character`, `copyright`, `artist`, `meta`, or `rating`.
- The tagger doesn't save anything; `ai-tagger` does.
- If inference is heavy, implement it in Native (or as a hybrid). `imagePath` is an absolute path that Native code can read directly.
- Reference implementations: the bundled `wd.tagger` (hybrid), plus the mock `mock.tagger` in the sample collection (coming soon; see [Reading the source](/en/develop/#reading-sources)).

Check the reference implementations' sources for the exact argument and return shapes.

## Related pages

- [JS API](/en/reference/api#app-ext-call): `app.ext.provide`, `app.ext.call`, `app.ext.list`, `app.native.call`
- [Runtimes (JS / Native / Hybrid)](/en/develop/runtimes)
- [Native Runtime Protocol](/en/reference/native-protocol)
