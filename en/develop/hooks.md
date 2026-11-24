# How Hooks Work

Hooks let the core call your extension's handlers when something happens. The core fires hooks when media is imported, a tag is assigned, the viewer opens, settings are saved, and so on. Your extension subscribes to them to add behavior, or uses return values to change what the core does.

For the full list of hooks fired by the core and their payloads, see the [Hooks reference](/en/reference/hooks).

## Registering a handler

Subscribe with `app.hooks.register(hookName, handler)`.

```js
app.hooks.register('media-indexed', function (payload) {
  // payload.mediaId, payload.mediaType, ... (keys are camelCase)
  console.log('indexed: ' + payload.mediaId);
});
```

- **Register at the top level.** Hook registrations are handed to the core in one batch once your entry file finishes loading. Registering later, for example from inside another handler, has no effect.
- There is no API to unsubscribe (`unregister`). To turn a feature off based on a setting, `return` early at the top of the handler.
- There is no `app.hooks.on`.

### Declaring `hooks` in the manifest

List the hooks you subscribe to in the manifest's `hooks` as well. The declaration is informational: `app.hooks.register` works without it. However, if your extension declares `hooks` and then registers a hook that isn't in the list, a warning is logged.

```json
{
  "hooks": ["app-started", "media-indexed", "media-focused"]
}
```

These never trigger the warning, declared or not:

- Lifecycle hooks (`app-started`, `locale-changed`, `settings-changed`)
- Hooks in your own namespace (`<your ID>:*` and `ext:<your ID>:*`, such as context menu `actionHook`s)

### Listening for setting changes

`app.settings.onChange(handler)` is a shortcut for subscribing to `settings-changed`. That hook is delivered only to the extension whose settings were saved, so there's no need to check the ID.

```js
app.settings.onChange(function () {
  render();   // app.settings.get() always returns the latest value
});
```

### Hook names you choose yourself

A context menu item's `actionHook` and `batchActionHook` are names you pick. When the item is chosen, the core fires a hook with that name. Hook names are shared across all extensions, so prefix them with your ID, as in `my-extension:do-something`.

## Kinds of hooks

| Kind | How it runs | Return value | Main hooks |
|------|-------------|--------------|------------|
| **Notification** | Delivered to every subscribed extension at once | Ignored | `media-indexed`, `media-deleted`, `app-started`, `media-focused`, `panel-action`, ... |
| **Collecting** | Called one at a time; return values are collected (only `metadata-panel` is sent to all extensions at once) | Used by the core | `media-import-tag` (`{ tags }`), `web-bookmark:thumbnail-fallback` (`{ candidates }`), `metadata-panel` (`{ html }` / `{ fields }`) |
| **Interceptor** | Called one at a time; stops as soon as one returns `false` | `false` stops the operation | `tag-assign-pre` (reject a tag), `viewer-open` (keep the built-in viewer closed) |
| **Pipeline** | Called one at a time; each return value becomes the next handler's input | Becomes the next input | `tag-list-filter` (filter tag suggestions) |
| **Targeted** | Delivered only to the extension concerned | Ignored | `settings-changed` |

The [Hooks reference](/en/reference/hooks) lists which kind each hook is and what it can return.

## Execution order

- Each extension runs on its own thread. **Handlers within one extension run one at a time.**
- Notification hooks are sent to all subscribed extensions at once. There is no defined order between extensions.
- Collecting, interceptor, and pipeline hooks call the subscribed extensions one at a time.
- The collecting hook `metadata-panel` is the exception: because it runs every time a panel opens, it is sent to all subscribed extensions at once.

::: warning Don't depend on the order between extensions
`dependsOn` in the manifest exists to warn when a dependency is disabled or missing. In the current implementation, `dependsOn` does not change the order in which hook handlers run. Don't build logic that relies on another extension having saved its data earlier in the same hook. To pass data between extensions, call the API the other extension exposes with `app.ext.call` (see [Calling Other Extensions](/en/develop/extension-calls)).
:::

## Timeouts

The core waits a fixed amount of time, set per hook, for each handler to finish. When the time is up, it skips that handler and moves on.

| Hooks | Approximate wait |
|-------|------------------|
| `metadata-panel` | 3 seconds in total (one wait for everyone's answers, not per extension) |
| `app-started`, `app-quit`, `settings-changed`, `locale-changed`, `tag-assign-pre`, `tag-list-filter`, `viewer-open` | 5 seconds |
| Hooks fired by UI actions (`selection-changed`, `media-focused`, `panel-action`, `preview-action`, `modal-action`, ...) | 10 seconds |
| Media hooks such as `media-indexed` and `media-import-tag` | 30–60 seconds |
| Context menu `actionHook`s | 60 seconds |
| `thumb-generated` | 300 seconds |

- A timeout doesn't abort the handler itself. Your extension's next hook still waits until it finishes.
- An interceptor that times out counts as "pass" (nothing is blocked).
- Split long work into smaller handlers, or hand it to the [Native Runtime](/en/develop/runtimes).

## Changing behavior with return values

### Rejecting a tag (interceptor)

This example prevents certain automatically assigned tags from being added. Only `false` blocks; anything else (`true`, `undefined`, an object, ...) lets it through.

```js
var BLOCKED = ['monochrome', 'simple_background'];

app.hooks.register('tag-assign-pre', function (p) {
  // p: { mediaId, tagId, tagName, source, assignedBy } (mediaIds instead of mediaId for a bulk operation)
  if (p.source === 'user') return;            // Let tags the user added by hand through
  if (BLOCKED.indexOf(p.tagName) >= 0) return false;
});
```

::: tip Bulk operations on a large selection
When the user tags or rates a large selection, the core works through it in batches of up to 1,000 items and calls each hook once per batch. In that case the payload of `tag-assign-pre` and `media-updated` carries `mediaIds` (an array) instead of `mediaId`. With a single target it is still `mediaId`. Read both when you need the targets:

```js
var ids = p.mediaIds || [p.mediaId];
```

Returning `false` from `tag-assign-pre` skips that tag for every item in the batch; you cannot reject individual items.

A context menu item with a `batchActionHook` is called once with `{ mediaIds }`. Without one, `actionHook` is called once per item (the core runs them in the background, shows progress, and lets the user stop partway). Add a `batchActionHook` to any item that may be used on thousands of items.
:::

### Adding tags at import time (collecting)

Return `{ tags: [...] }` from `media-import-tag` and the core assigns those tags. Missing tags are created, and you can specify a hierarchy as `parent/child`.

```js
// manifest: "permissions": ["media:read"] (needed for app.media.get)
app.hooks.register('media-import-tag', function (p) {
  var media = app.media.get(p.mediaId);
  if (media && /\.gif$/i.test(media.filename)) {
    return { tags: ['Format/GIF'] };
  }
  return null;   // Add nothing
});
```

::: tip
`media-import-tag` fires for media imported by a full scan (including the scan at startup). It does not fire for media picked up by folder watching or for virtual archive expansion. To handle every route, use `media-indexed` and call `app.tags.add` from the handler.
:::

### Building the right-panel view when it opens (collecting) {#metadata-panel}

`metadata-panel` is called with `{ mediaId, mediaType }` every time the right panel or the viewer's detail panel fetches a media item's information. Return `{ html }` or `{ fields: [{ key, value, isHtml? }] }` and it appears in your section. Return views that can be rebuilt from saved data here instead of saving them per media item with `app.metadata.set(..., { isHtml: true })` (saving them bloats the database).

```js
app.hooks.register('metadata-panel', function (p) {
  var score = app.metadata.get(p.mediaId, 'score');    // A value you saved at import time
  if (score == null) return null;                      // null for media you have nothing to show for
  return { html: '<div class="my-score">Score <b>' + score + '</b></div>' };
});
```

It runs on every open, and the core waits up to 3 seconds in total. Don't read files or make network requests; just read your saved data and build the HTML. See [Storing Data](/en/develop/data-storage#metadata-panel) for the return value shapes and when to use which approach.

### Filtering tag suggestions (pipeline)

`tag-list-filter` receives `{ candidates }` and must return `{ candidates }`. Returning a bare array is ignored.

```js
app.hooks.register('tag-list-filter', function (p) {
  return {
    candidates: p.candidates.filter(function (t) { return t.name.indexOf('_tmp') !== 0; }),
  };
});
```

## General rules

| Rule | Details |
|------|---------|
| Write handlers as synchronous functions | `app.*` is synchronous. If you use an `async` function or return a Promise, the return value isn't picked up correctly |
| Payload keys are camelCase | `mediaId`, `mediaIds`, `libraryId`, ... |
| Handle exceptions in the handler | Uncaught exceptions are logged to the DevTools console and only that handler is skipped. Three within 30 seconds disable the extension automatically |
| Extensions can't fire hooks | Only the core fires hooks. To connect extensions, use `provides` and `app.ext.call` |
| Hooks marked "not fired" are never called | Some hook names are reserved but not currently fired by the core. Check the [Hooks reference](/en/reference/hooks) |

## Related pages

- [Hooks reference](/en/reference/hooks): payloads and return values for every hook
- [Calling Other Extensions](/en/develop/extension-calls): calling another extension's functionality directly instead of through hooks
- [JS API](/en/reference/api#app-hooks-register): `app.hooks.register`
