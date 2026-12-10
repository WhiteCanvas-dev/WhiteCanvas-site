# Storing Data

Where an extension should store data depends on what the data is for.

| Store | Scope | Typical use | Permission |
|-------|-------|-------------|------------|
| [Metadata](#metadata) (`app.metadata`) | Key/value per media item | Processed flags, ratings, small pieces of HTML shown in the right panel | `metadata:write` for writes (reads need none) |
| [Storage](#storage) (`app.storage`) | Key/value per extension | Last-used state, caches, internal bookkeeping | None |
| [Settings](#settings) (manifest `settings`) | Setting values per extension | Values users change on the settings screen | None |
| [Secrets](#secrets) (`type: "secret"` / `app.keychain`) | Values per extension | API keys and tokens | Only when using `app.keychain` directly |
| [Cache folder](#cache-dir) (`app.thumb.getFrameDir`) | Files per media item | Output you can rebuild (extracted frames, converted videos, ...) | `thumb:write` |
| [Native `dataDir`](#native-datadir) | Files | Models and large caches | None |

## Choosing a store

```text
Is it a value users change on the settings screen?
  └─ YES → settings. Use type: "secret" for API keys and the like
Is it a value per media item?
  ├─ YES → metadata (app.metadata)
  │         Want to filter by it in search → also declare searchFilters in the manifest
  │         Want to show it in the right panel
  │           A view that can be rebuilt from saved data → don't save it (return it from the metadata-panel hook)
  │           Small HTML such as a button → save it with isHtml: true
  └─ NO  → one value for the whole extension → storage (app.storage)
Is it a file made from a media item (one you can rebuild)?
  └─ YES → the cache folder (app.thumb.getFrameDir)
Is it a large file (model, binary)?
  └─ YES → the Native Runtime's dataDir
```

## Metadata

`app.metadata` stores "media item × key → string". The core adds the namespace (`ext:<extension ID>`) automatically, so you never specify it, and **you can't read or write other extensions' data**.

```js
// manifest: "permissions": ["metadata:write"]
app.metadata.set(mediaId, 'ocr_done', '1');    // Write (values are stored as strings)
app.metadata.get(mediaId, 'ocr_done');         // → '1', or null if unset (no permission needed)
app.metadata.remove(mediaId, 'ocr_done');      // Delete the entry, returning it to "unset"
app.metadata.removeAll('ocr_done');            // Delete this key's rows from every media item (see below)
```

- Values are stored as strings; numbers and booleans become strings too.
- `snake_case` keys are recommended.
- **Keys starting with `_` aren't shown on screen** (the right panel, the viewer's detail panel, and a skin's `api.media.getExtInfo`). Start the key with `_` for values users shouldn't see, such as processed flags or internal JSON. Values under any other key appear in your section of the right panel ([Showing it in the right panel](#right-panel)).
- Uninstalling an extension deletes all of its metadata.

### Deleting a key everywhere (`removeAll`) {#remove-all}

`app.metadata.removeAll(key)` deletes your rows for that key from **every media item** (permission `metadata:write`). Use it to clean up a key you no longer save.

```js
// Clean up, once, the panel HTML an earlier version saved per media item
app.hooks.register('app-started', function () {
  if (app.storage.get('legacy_panel_removed') === '1') return;
  app.metadata.removeAll('panel');
  app.storage.set('legacy_panel_removed', '1');   // Done marker; later launches don't ask again
});
```

- The call returns right away and the app deletes the rows in the background, a few at a time. The app stays usable meanwhile.
- If the app is closed midway, it continues on the next launch. **Asking once is enough**, so leave a done marker in `app.storage` as above.
- Rows with large values take around 20 ms each when the database is on an HDD. With tens of thousands of rows, it takes tens of minutes to finish.

### Renaming a key (`renameAll`) {#rename-all}

`app.metadata.renameAll(from, to)` moves your rows for the key `from` to `to` on **every media item** (permission `metadata:write`). Use it to carry saved values over when you rename a key.

```js
// Move frame_times, which used to be shown on screen, to the internal _frame_times
app.hooks.register('app-started', function () {
  app.metadata.renameAll('frame_times', '_frame_times');
});
```

- If the same media item already has a `to` row, the `to` row is kept and `from` is deleted.
- It finishes in one call and returns the number of rows moved. Once done, there are simply no rows left to match, so it's fine to call it on every `app-started`.

### Making values searchable (`searchFilters`)

Declare `searchFilters` in the manifest, and users can filter by your saved values with `<token>:<value>` in the search bar (exact match).

```json
{
  "searchFilters": [
    { "token": "eval", "key": "evaluation", "label": "Evaluation" }
  ]
}
```

```js
app.metadata.set(mediaId, 'evaluation', 'positive');   // → search for eval:positive
```

A `token` may contain only letters, digits, `_`, and `-`. Core search keywords (`tag`, `type`, `rating`, `date`, `folder`, `filename`, `ext`, ...) are rejected at install time.

The name shown in the suggestions is `label`; add `labelKey` next to it to follow the display language ([Localization](/en/develop/i18n#manifest-text)).

You may declare the same `token` as another extension. Search then matches values from all of them (and the suggestions show it once). For the `site:` filter shared by website adapters, see [Supporting a Website](/en/develop/web-sites#rules).

### Showing it in the right panel {#right-panel}

Values saved with `app.metadata.set` appear in the right panel and the viewer's detail panel, in a section per extension (except keys starting with `_`). The section heading is the manifest's `name`.

**Text values are listed as key and value, as is.** Give them display names and a value format with [`metadataLabels`](/en/reference/manifest#metadatalabels) in the manifest. **Save keys in English and numbers as plain numbers, and decide how they look here.**

```json
{
  "metadataLabels": {
    "author": { "label": "Uploader", "labelKey": "myExt.meta.author" },
    "view_count": { "label": "Views", "labelKey": "myExt.meta.viewCount", "format": "compactNumber", "value": "{value} views", "valueKey": "myExt.meta.viewCountValue" }
  }
}
```

- `labelKey` / `valueKey` are translation keys (the display language's translation is shown when there is one). Keys are listed in the order declared; undeclared keys follow, shown as the key itself.
- `format` controls how numbers look: `"number"` (450,123,456), `"compactNumber"` (450M), or `{ "setting": "<setting key>" }` (whichever the user picked in your settings). `{value}` in `value` is replaced with the formatted value.
- A skin's `api.media.getExtInfo` receives the same display names and the same formatted values.

A section can also show HTML. There are two ways to do that; pick one by what you show.

| Content | How |
|---------|-----|
| A view that can be rebuilt from saved data (lists, tables, badges; these tend to get large) | **Don't save it.** Build it when the panel opens and return it from the [`metadata-panel` hook](#metadata-panel) |
| Small HTML such as a button or a one-line note (up to about 1 KB), or something with no source to rebuild it from | Save it with [`app.metadata.set(..., { isHtml: true })`](#is-html) |

::: warning Don't save large HTML
A saved value stays in the database for every media item. The bundled `ai-meta-a1111` used to save its prompt panel's HTML per image: about 36 KB each, roughly 19 times the original prompt. For a library of 160,000 images that works out to more than 10 GB. It now saves only the source data and builds the HTML when the panel opens.
:::

::: tip
Either kind of HTML is sanitized before display (`<script>` and event attributes are dropped; `<style>` and `data-*` stay). Clicks reach you through the `preview-action` hook.
:::

#### Building it when the panel opens (`metadata-panel` hook) {#metadata-panel}

`metadata-panel` is a hook called every time the right panel or the viewer's detail panel fetches a media item's information. Return `{ html }` or `{ fields: [...] }` and it appears in your section. At import time, save only the source data; turn it into HTML here.

```js
// manifest: "hooks": ["media-indexed", "metadata-panel"], "permissions": ["metadata:write"]

// At import time: save only the source value (small)
app.hooks.register('media-indexed', function (p) {
  var colors = extractPalette(p.mediaId);              // Your own analysis, e.g. ['#aa3311', '#224466']
  app.metadata.set(p.mediaId, 'palette', JSON.stringify(colors));
});

// When the panel opens: build the HTML from the saved value and return it (nothing is saved)
app.hooks.register('metadata-panel', function (p) {    // p: { mediaId, mediaType }
  var saved = app.metadata.get(p.mediaId, 'palette');
  if (!saved) return null;                             // null for media you have nothing to show for
  var chips = JSON.parse(saved).map(function (c) {
    return '<span class="my-chip" style="background:' + c + '"></span>';
  }).join('');
  // Returning the same key as a saved value shows this HTML in place of that value (the JSON string)
  return { fields: [{ key: 'palette', value: '<div class="my-palette">' + chips + '</div>', isHtml: true }] };
});
```

| Return value | What is shown |
|--------------|---------------|
| `{ html: '...' }` | One piece of HTML (treated as the key `panel`) |
| `{ fields: [{ key, value, isHtml? }] }` | A value per key. Those with `isHtml: true` are rendered as HTML, the rest as text |
| `null` (or nothing) | Nothing |

- **A saved value with the same key is replaced in the display by the value you return** (the database isn't changed). When you move away from saving, leftover rows don't show up twice.
- Your section appears whenever you return a value, even for media with no saved values at all.
- The hook is called no matter which media item is opened. Return `null` right away for media that isn't yours.
- It is sent to all subscribed extensions at once, and the app waits up to 3 seconds in total. An extension that doesn't answer in time has no section that time. **It runs on every open, so don't read files or make network requests**; just read your saved data and build the HTML.
- Because the HTML is built on every display, installing a version with a new layout or wording changes how already-imported media looks. Use `app.i18n.t()` for the text and it follows the display language at the time the panel opens.
- It is also called when a skin fetches a media item's information with `api.media.getMetadata` / `api.media.getExtInfo` (`getExtInfo` receives only the values that aren't HTML).

An extension that saves AI image metadata with `app.aiMeta.save` reads it back with `app.aiMeta.get(mediaId)` (permission `media:read`). The store is shared by AI metadata extensions, so check `generator` to see whether the data is yours (reference implementations: the bundled `ai-meta-a1111` / `ai-meta-comfyui`).

```js
app.hooks.register('metadata-panel', function (p) {
  if (p.mediaType !== 'image') return null;
  var meta = app.aiMeta.get(p.mediaId);                  // What you passed to save, plus generator; null if nothing is saved
  if (!meta || meta.generator !== 'a1111') return null;  // Show only what you saved
  return { html: buildPromptHtml(meta) };                // meta.positivePrompt / meta.modelName / meta.seed, ...
});
```

If an earlier version of your extension saved the HTML, clean up the old rows with [`app.metadata.removeAll`](#remove-all).

#### Saving it (`isHtml: true`) {#is-html}

Values saved with `{ isHtml: true }` are rendered as HTML in the same section. Use this for small things such as a button.

```js
app.metadata.set(mediaId, 'refetch_button',
  '<button type="button" class="my-btn" data-action="refetch">'
  + '<span class="my-btn__ja">情報を取り直す</span><span class="my-btn__en">Refresh info</span></button>',
  { isHtml: true });
```

#### What you can use inside the section {#panel-features}

The following applies to the HTML of both approaches.

- The recommended way to style the section is a CSS file declared with the manifest's `panelStyle` ([below](#panel-style)). A `<style>` block inside the HTML also applies only within that section; it doesn't leak into other extensions or the app UI.
- Clicking an element with a `data-action` attribute fires the `preview-action` hook. The payload is `{ extensionId, mediaId, action, ... }`, where `mediaId` is the media whose section was clicked. When your hook finishes, the app reloads the right panel, so values you `app.metadata.set` inside the hook show up right away.
- Saved HTML doesn't change when the user switches the display language. Put the text in for each language and pick one with CSS `:lang()` (the app keeps `<html lang>` in sync with the display language). HTML returned from `metadata-panel` is built when the panel opens, so you can put `app.i18n.t()` text straight into it.

```css
.my-btn__ja:not(:lang(ja)) { display: none; }  /* hide Japanese unless the language is Japanese */
.my-btn__en:lang(ja) { display: none; }         /* hide English when the language is Japanese */
```
- Clicking an element with a `data-copy-text` attribute copies that value to the clipboard.
- The section carries the extension's current settings as `data-ext-setting-<key>` attributes, so you can switch styles based on settings with CSS attribute selectors instead of regenerating the HTML.

```css
[data-ext-setting-compact="true"] .my-panel p { margin: 0; }
```

#### Section CSS (`panelStyle`) {#panel-style}

Put the section's CSS in a CSS file inside the extension and declare it with the manifest's [`panelStyle`](/en/reference/manifest#panelstyle). Don't include `<style>` in the HTML.

```json
{ "entry": "plugins/main.js", "panelStyle": "panel.css" }
```

```css
/* panel.css. Applies only inside your section */
.my-panel { color: var(--skin-text-secondary); }
.my-panel .ok { color: var(--wc-color-success); }
```

| Approach | When you fix the CSS |
|----------|----------------------|
| `panelStyle` (recommended) | Reinstalling is enough to change how already-saved media looks (no rescan needed) |
| `<style>` inside the HTML | The CSS is saved per media item, so it stays outdated until a rescan saves it again |

- Once `panelStyle` is declared, `<style>` inside saved HTML is ignored (even if an older version embedded outdated CSS, the new CSS is used)
- You can target the section itself with `:scope` (for example, `:scope { --my-gap: 4px; }` defines a variable only inside the section)
- `@keyframes` are taken out of the section (they become global), so prefix their names

#### Choosing colors {#colors}

The app's theme (the default view's color theme or a skin's theme) can be light or dark, so avoid fixed colors and use the CSS variables the core provides. You don't need to write separate light and dark versions.

| Purpose | How to write it |
|---------|-----------------|
| Text, background, borders, accent | `--skin-*` (`--skin-text-primary` / `--skin-text-secondary` / `--skin-bg-surface` / `--skin-bg-elevated` / `--skin-border` / `--skin-accent`, etc.) |
| Success, warning, error, info | `--wc-color-success` / `--wc-color-warning` / `--wc-color-danger` / `--wc-color-info` (readable in every theme) |
| Telling kinds apart by hue (tag categories, etc.) | Write two colors with the standard CSS `light-dark(light, dark)` |

```css
.my-badge.lora { color: light-dark(#0b5cad, #7cb8ff); }
```

The core sets `color-scheme` to match the lightness of wherever the section is placed, so `light-dark()` and `--wc-color-*` resolve to the right colors there (even with a light theme, the right panel of a tab showing a dark skin picks the dark colors). The same variables work inside [page tabs](/en/develop/ui#page-tabs).

::: tip
Updating a value with `app.metadata.set` doesn't redraw a right panel that is already showing. It updates when the media item is selected again.
:::

### When JSON is acceptable

Keep JSON strings in metadata to cases that meet all of these:

1. You don't search or filter by what's inside the value
2. It's small, up to about 1 KB
3. Other extensions don't read it

```js
app.metadata.set(mediaId, 'last_config', JSON.stringify({ mode: 'auto', threshold: 0.8 }));
var config = JSON.parse(app.metadata.get(mediaId, 'last_config') || '{}');
```

### Adding text to full-text search

To make text such as OCR results or captions searchable, register it with `app.extSearchText.add(mediaId, text)` (permission `search:write`).

Put AI image prompts in with `app.search.setPrompt(mediaId, positive, negative)` (the permission is **`media:write`**). They then match plain words in the search bar and `prompt:` / `negative:`. `app.aiMeta.save` alone doesn't make them searchable, so call both. There is one pair per media item; a later call replaces it, and calling with both empty removes it.

## Finding media {#query}

To use the values you saved, you need to find the media they belong to. There are two ways.

| API | How you filter | Returns | Good for |
|-----|----------------|---------|----------|
| `app.media.search(filter)` | An object with one field per condition (`mediaType`, `tags`, `ratingMin`, `folder`, `text`, ...) | `MediaItem[]` | Fixed conditions |
| `app.media.query(opts)` | **A string in the same syntax as the app's search bar** (`tag:`, `type:`, `dir:`, tokens from extensions' `searchFilters`, ...) | `{ items, total }` | Using a search the user wrote as is, needing the total count, limiting what is exposed |

Both need the `media:read` permission. For a single item, use `app.media.get(mediaId)` (`null` if it doesn't exist).

```js
// manifest: "permissions": ["media:read"]

// By fields: 100 images rated 4 or higher, newest imports first
var items = app.media.search({ mediaType: 'image', ratingMin: 4, sort: 'imported', order: 'desc', limit: 100 });

// In search-bar syntax: your own searchFilters tokens work too
var r = app.media.query({ query: 'type:video eval:positive', limit: 50, offset: 0 });
console.log(r.items.length + ' of ' + r.total);
```

| `app.media.query` `opts` | Meaning |
|--------------------------|---------|
| `query` | A string in the same syntax as the search bar |
| `sort` / `order` | The same orderings as the app's list |
| `limit` / `offset` | `limit` defaults to 50, at most 500 |
| `includeAbsent` | Whether to include missing files (default `false`) |
| `libraryIds` | Only these sources |
| `excludeTags` | Exclude items with a tag of these names |
| `mediaIds` | Only these IDs (use it to check whether one item matches a condition) |

- The main `MediaItem` fields are `media_id` / `filename` / `media_type` / `thumb_status` / `width` / `height` / `rating` / `view_count` / `last_viewed_at` / `library_id` / `file_size` / `hash` / `mtime` / `source_url` (a web bookmark's URL).
- `app.media.search`'s `sort` is `imported` / `view_count` / `last_viewed` / `name` / `rating` / `random`. `name` uses the same natural order as File Explorer (`Vol10` < `Vol100`).
- **Don't fetch a condition that matches tens of thousands of items in one call.** Split it with `limit` and `offset`. If you only want to collect items sharing a value, use `app.media.groupBy` ([Processing Video and Images](/en/develop/media-processing#hash)).

### Sources and folders {#sources}

| API | Meaning |
|-----|---------|
| `app.source.list()` | The list of sources (`library_id` / `name` / `full_path` / `relative_root` / `virtual_expansion`, ...) |
| `app.source.folderList(libraryId?)` | The folders inside a source. **It reads every file in the source to build this**, so call it only once, when building a whole tree |
| `app.source.childFolders({ libraryId, storagePath? })` | Only the folders directly under a folder (`[{ libraryId, name, relPath, storagePath, hasChildren }]`; `hasChildren` tells whether it contains further folders). Fast regardless of how much is below, so screens that walk folders use this on every move |
| `app.source.searchFolders({ query, libraryIds?, limit? })` | Finds folders by name. Returns the folders whose names contain all the space-separated words, as `{ items, truncated }` (`limit` defaults to 50, max 500). Folders that contain only subfolders are included |
| `app.source.scan({ libraryId, folder? })` | Recheck a source, or a folder in it (permission `source:scan`). It starts in the background and returns right away. When done, `library-changed` and `library-scan-completed` arrive |

- The value for filtering by folder is `storagePath`. For everything below it, use the search syntax `folder:<source ID>:<storagePath>`; for direct children only, `dir:<source ID>:<storagePath>`. `dirx:<source ID>:<storagePath>` adds the contents of archives directly inside (those already expanded) to the direct files.
- To tag everything that matches a search, don't collect the IDs and tag them one by one; pass the search string to `app.tags.assignBulk({ tags, query })` (permission `tags:write`). The app looks up the targets and runs it the same way as tagging a selection in the list: 1,000 items at a time, with progress, and the user can stop it.
- When the sources were only reordered, `library-changed` arrives with `reason: "sources-reordered"`. Reload just `app.source.list()` ([How Hooks Work](/en/develop/hooks#library-changed)).

### Driving the search bar {#search-ui}

| API | Meaning |
|-----|---------|
| `app.search.setFilter({ label, value })` / `clearFilter(prefix)` | Add a filter (a pill in the search bar) to the open tab / remove those whose `value` starts with that prefix. Use it to filter from a side panel ([Adding to the UI](/en/develop/ui#ext-html)) |
| `app.search.setQuery(query)` | Put a string in the search bar of the open media tab and run the search (permission `search:query`). An empty string clears it |
| `app.search.registerSuggestions(prefix, label, items)` | Add your prefix and value suggestions (`[{ value, label, sublabel? }]`) to the search bar's suggestions. Calling again with the same `prefix` replaces them |

### Using MCP tools {#mcp}

The core exposes search, tagging, rating, and more as tools of its MCP server. Extensions can call the same tools without going through HTTP, and can pass the tool definitions straight to an AI (the official `ai-chat` works this way).

| API | Meaning |
|-----|---------|
| `app.mcp.listTools()` | The tool definitions `[{ name, description, inputSchema }]`. No permission needed. Works even if the MCP server is disabled |
| `app.mcp.callTool(name, args?)` | Run a tool (permission `mcp:call`). Returns `{ content: [{ type: 'text', text }], isError }`, where `text` is a JSON string |

There are nine tools. Check the shape of the arguments in `inputSchema` from `listTools()`.

| Kind | Tools |
|------|-------|
| Read | `search_media` (search), `get_media` (one item's information), `get_thumbnail` (thumbnail), `list_tags` (tag list), `get_stats` (statistics) |
| Write | `add_tag`, `remove_tag`, `set_rating`, `set_memo` |

What is exposed (sources, excluded tags) and whether writes are allowed follow exactly what the user set in Settings → MCP Server.

## Storage

`app.storage` stores "key → string" per extension, for values that aren't tied to a media item. No permission is needed.

```js
app.storage.set('last_run_at', new Date().toISOString());
var last = app.storage.get('last_run_at');   // null if unset
app.storage.remove('last_run_at');
```

- Values are stored as strings; `JSON.stringify` objects before saving them.
- It's the same storage that `api.storage` uses in a skin with the same ID.
- **It isn't deleted on uninstall** (unlike metadata and settings). Reinstall and the old values read back as they were. Remove values you no longer need yourself with `app.storage.remove`.

## Settings

Declare settings in the manifest's `settings`, and the core builds the settings screen (Settings → Extension) and stores the values.

```json
{
  "settings": {
    "badge_text": { "type": "string", "label": "Badge text", "default": "Hello!" },
    "position": {
      "type": "select",
      "label": "Position",
      "options": [
        { "label": "Top left", "value": "top-left" },
        { "label": "Bottom right", "value": "bottom-right" }
      ],
      "default": "top-left"
    },
    "notify": { "type": "boolean", "label": "Show notifications", "default": true }
  }
}
```

```js
// Your own setting (always the latest value). If the user hasn't saved it yet, the manifest's default is returned
var text = app.settings.get('badge_text');    // 'Hello!' if unsaved
var all = app.settings.getAll();              // Only saved values (not filled in with defaults)
app.settings.set('badge_text', 'Hi');         // You can also save from JS

// Redraw when the user saves settings
app.settings.onChange(function () { render(); });
```

Main `type`s available to extensions:

| type | Control | Notes |
|------|---------|-------|
| `boolean` | Toggle switch | The alias `toggle` is for skins; use `boolean` in extensions |
| `string` | Single-line input | |
| `textarea` | Multi-line input | |
| `number` | Number input | With both `min` and `max`, a slider is added. `step` is also supported |
| `select` | Choices | `options` is an array of strings or of `{ label, value }`. `optionsFrom` can load the choices from another extension's API |
| `color` | Color picker | |
| `path` / `path_dir` | Path input + Browse button | Opens a file / folder picker |
| `secret` | Masked input | Stored in the OS keystore (see below) |
| `info` | Read-only text | Holds no value. Set the body with `text` or a translation key `i18nKey` |

Each entry has `type`, `label`, and `default`, and can add a `description` for extra help text. `default` is what the settings screen shows initially, and it is also what `app.settings.get()` returns for a setting the user has never saved (`null` for settings with no `default`). `app.settings.getAll()` returns only saved values, so fill in defaults yourself when reading everything at once. Skins receive values with unsaved settings filled in from `default`. To show `label` and friends in the display language, add translation keys such as `labelKey` next to them ([Localization](/en/develop/i18n#manifest-text)).

### Secrets

Use `type: "secret"` for API keys and similar values.

- The settings screen shows a masked input.
- The value is stored in the **OS keystore** (such as Windows Credential Manager), not in the database. Settings exports and backups don't contain the actual value.
- From JS, `app.settings.get('api_key')` returns the actual value.
- Saving it empty removes it from the keystore. It is also removed on uninstall.

```json
{
  "settings": {
    "api_key": { "type": "secret", "label": "API key", "default": "" }
  }
}
```

To store secrets without going through the settings screen, use `app.keychain` (permissions `keychain:read` / `keychain:write`). Its namespace is separate per profile and per extension, so other extensions can't read your values. `type: "secret"` settings can also be read with `app.keychain.get` under the same key.

```js
// manifest: "permissions": ["keychain:read", "keychain:write"]
app.keychain.set('refresh_token', token);
var t = app.keychain.get('refresh_token');   // null if unset
app.keychain.remove('refresh_token');
```

## Cache folder {#cache-dir}

Put files you make from a media item (extracted frames, converted videos, position lists, ...) in the folder returned by `app.thumb.getFrameDir(mediaId)`. The folder is separate **per extension and per media item**, and you can't see other extensions' files.

```js
// manifest: "permissions": ["thumb:write"]
var dir = app.thumb.getFrameDir(mediaId).path;          // Created if missing. Use it as ffmpeg's output folder
app.thumb.writeFile(mediaId, 'index.json', JSON.stringify({ count: 12 }));
var text = app.thumb.readFile(mediaId, 'index.json');   // null if missing
if (app.thumb.fileExists(mediaId, '001.webp')) { /* already made */ }
app.thumb.removeFile(mediaId, 'old.mp4');                // Delete just one
```

| API | Meaning |
|-----|---------|
| `app.thumb.getFrameDir(mediaId)` | The folder's path `{ path }` |
| `app.thumb.writeFile(mediaId, filename, content)` / `readFile(mediaId, filename)` | Write / read a text file |
| `app.thumb.fileExists(mediaId, filename)` | Whether it exists. **An empty (0-byte) file returns `false`** |
| `app.thumb.removeFile(mediaId, filename)` | Delete one (`true` if deleted) |

- `filename` can't contain folder separators.
- **This is a cache.** Under Settings → Thumbnails & previews → "Cache breakdown", users can see the size per extension and clear it all at once. Keep only things that can be rebuilt; save things that must not disappear, such as values the user picked, in metadata.
- When a media item's record is deleted, the core deletes that item's folder. Uninstalling an extension deletes all of its cache folders.
- `app.thumb.deleteFrames(mediaId)` and `app.thumb.forceRegenerate(mediaId)` delete that media item's cache **including the thumbnail and other extensions' files**. To delete just one of your own files, use `removeFile`.

For using it with ffmpeg, see [Processing Video and Images](/en/develop/media-processing).

## Native `dataDir`

Native Runtime extensions receive `dataDir` (`<profile>/ext-data/<extension ID>/`) in the `initialize` call at startup. This folder survives both updates and uninstalls. Put downloaded models and large caches here (reference implementation: `wd.tagger`).

JS extensions have no API for reading or writing arbitrary files. What they can use is reading and writing text in the [cache folder](#cache-dir), and `app.media.readBytes`, which reads part of a media file ([Processing Video and Images](/en/develop/media-processing#read-bytes)). Do work that needs any other file in Native code (or a hybrid extension).

::: info About custom tables (`db:schema`)
The design reserves a `db:schema` permission for extensions to create their own database tables, but no API for it exists yet. Even if you need typed values you can search by, use metadata (with `searchFilters`) and storage for now.
:::

## Related pages

- [JS API](/en/reference/api#app-metadata-set): `app.metadata`, `app.storage`, `app.settings`, `app.keychain`
- [Processing Video and Images](/en/develop/media-processing): ffmpeg, reading files, replacing files
- [manifest.json reference](/en/reference/manifest): `settings` and `searchFilters`
- [Permissions](/en/reference/permissions)
