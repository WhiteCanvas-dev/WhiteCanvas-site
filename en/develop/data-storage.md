# Storing Data

Where an extension should store data depends on what the data is for.

| Store | Scope | Typical use | Permission |
|-------|-------|-------------|------------|
| [Metadata](#metadata) (`app.metadata`) | Key/value per media item | Processed flags, ratings, HTML shown in the right panel | `metadata:write` for writes (reads need none) |
| [Storage](#storage) (`app.storage`) | Key/value per extension | Last-used state, caches, internal bookkeeping | None |
| [Settings](#settings) (manifest `settings`) | Setting values per extension | Values users change on the settings screen | None |
| [Secrets](#secrets) (`type: "secret"` / `app.keychain`) | Values per extension | API keys and tokens | Only when using `app.keychain` directly |
| [Native `dataDir`](#native-datadir) | Files | Models and large caches | None |

## Choosing a store

```text
Is it a value users change on the settings screen?
  └─ YES → settings. Use type: "secret" for API keys and the like
Is it a value per media item?
  ├─ YES → metadata (app.metadata)
  │         Want to filter by it in search → also declare searchFilters in the manifest
  │         Want to show it in the right panel → save it with isHtml: true
  └─ NO  → one value for the whole extension → storage (app.storage)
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
```

- Values are stored as strings; numbers and booleans become strings too.
- `snake_case` keys are recommended.
- Uninstalling an extension deletes all of its metadata.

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

You may declare the same `token` as another extension. Search then matches values from all of them (and the suggestions show it once). For the `site:` filter shared by website adapters, see [Supporting a Website](/en/develop/web-sites#rules).

### Showing it in the right panel (`isHtml: true`) {#right-panel}

::: tip
HTML saved this way is sanitized before display (`<script>` and event attributes are dropped; `<style>` and `data-*` stay). Clicks reach you through the `preview-action` hook.
:::

Values saved with `{ isHtml: true }` are rendered as HTML in the right panel and the viewer's detail panel, in a section per extension. The section heading is the manifest's `name`.

```js
app.metadata.set(mediaId, 'summary_panel',
  '<div class="my-panel"><p>Analyzed</p></div>',
  { isHtml: true });
```

- The recommended way to style the section is a CSS file declared with the manifest's `panelStyle` ([below](#panel-style)). A `<style>` block inside the HTML also applies only within that section; it doesn't leak into other extensions or the app UI.
- Clicking an element with a `data-action` attribute fires the `preview-action` hook. The payload is `{ extensionId, mediaId, action, ... }`, where `mediaId` is the media whose section was clicked. When your hook finishes, the app reloads the right panel, so values you `app.metadata.set` inside the hook show up right away.
- Saved HTML doesn't change when the user switches the display language. Put the text in for each language and pick one with CSS `:lang()` (the app keeps `<html lang>` in sync with the display language).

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

## Storage

`app.storage` stores "key → string" per extension, for values that aren't tied to a media item. No permission is needed.

```js
app.storage.set('last_run_at', new Date().toISOString());
var last = app.storage.get('last_run_at');   // null if unset
app.storage.remove('last_run_at');
```

- Values are stored as strings; `JSON.stringify` objects before saving them.
- It's the same storage that `api.storage` uses in a skin with the same ID.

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
// Your own setting (always the latest value). null if the user hasn't saved it yet (default isn't returned)
var text = app.settings.get('badge_text');
if (text == null) text = 'Hello!';            // Fall back to the same value as default
var all = app.settings.getAll();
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

Each entry has `type`, `label`, and `default`, and can add a `description` for extra help text. `default` is what the settings screen shows initially, but `app.settings.get()` returns `null` for any setting the user has never saved, so apply the same fallback in your JS. To show `label` and friends in the display language, add translation keys such as `labelKey` next to them ([Localization](/en/develop/i18n#manifest-text)).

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

## Native `dataDir`

Native Runtime extensions receive `dataDir` (`<profile>/ext-data/<extension ID>/`) in the `initialize` call at startup. This folder survives both updates and uninstalls. Put downloaded models and large caches here (reference implementation: `wd.tagger`).

JS extensions have no API for reading or writing files directly. Do file-based work in Native code (or a hybrid extension).

::: info About custom tables (`db:schema`)
The design reserves a `db:schema` permission for extensions to create their own database tables, but no API for it exists yet. Even if you need typed values you can search by, use metadata (with `searchFilters`) and storage for now.
:::

## Related pages

- [JS API](/en/reference/api#app-metadata-set): `app.metadata`, `app.storage`, `app.settings`, `app.keychain`
- [manifest.json reference](/en/reference/manifest): `settings` and `searchFilters`
- [Permissions](/en/reference/permissions)
