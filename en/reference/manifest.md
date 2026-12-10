# manifest.json

`manifest.json` sits at the root of an extension (skins included) and declares its ID, version, entry points, permissions, and more. JS, native, hybrid, and skin extensions all use the same format. This page lists the fields the core actually reads and the validation rules applied at install time.

## Basic rules

- Write keys in **camelCase** (`minAppVersion`, `fileTypes`, `dependsOn`, `nativeEntry`, ...). snake_case keys such as `min_app_version` are not recognized and behave as if they were missing
- Keys that are not listed below have no effect
- Bump `version` when you distribute. If the version stays the same, people who already installed it won't get the update. You don't need to bump it just to reinstall it yourself during development ([Bump the version only when you distribute](/en/develop/distribute#when-to-bump))

## Field list

| Field | Type | Required | Description |
|-------|------|:--------:|-------------|
| [`id`](#id) | string | ✅ | Unique ID of the extension |
| `name` | string | ✅ | Display name. Used in the extension list, as the heading of the extension's section in the right panel, and as the source of its notifications |
| `nameKey` | string | — | Translation key for `name`. The name in the display language is looked up in the translation files under `locales` (see [Localization](/en/develop/i18n#manifest-text)) |
| [`version`](#version-minappversion-maxappversion) | string | ✅ | Version of this extension |
| [`minAppVersion`](#version-minappversion-maxappversion) | string (semver) | ✅ | Minimum WhiteCanvas version required |
| [`maxAppVersion`](#version-minappversion-maxappversion) | string (semver) | — | Highest WhiteCanvas version the extension supports |
| `description` | string | — | Description shown on the extension settings screen and elsewhere |
| `descriptionKey` | string | — | Translation key for `description`. The **Browse** list in the app shows `description` as is, because it can't read translation files before the extension is installed |
| `author` | string | — | Author name, shown in the extension list |
| [`icon`](#icon) | string | — | Inline SVG string, or a relative path to a `.svg` / `.png` file inside the extension. Icon shown in the extension list and as the source of notifications |
| [`type`](#type) | string | — | `"skin"` for a skin, `"meta-pack"` / `"bundle"` for a pack. Anything else (`"extension"` / `"plugin"` / omitted) is a regular extension |
| [`bundles`](#type) | `{ "file": string }[]` | ✅ for a bundle pack | Relative paths of the `.wce` files inside a bundle pack |
| [`entry`](#entry-nativeentry-runtime) | string \| `{ "js": string }` | ✅ if it has JS | JS entry point |
| [`nativeEntry`](#entry-nativeentry-runtime) | string \| per-OS object | ✅ if it has a native part | Native Runtime executable |
| [`runtime`](#entry-nativeentry-runtime) | string | — | Runtime kind for display (`"quickjs"` / `"native"` / `"hybrid"`, etc.) |
| [`permissions`](#permissions) | string[] | — | Required permissions. Empty if omitted |
| [`hooks`](#hooks) | string[] | — | Hook names the extension subscribes to |
| [`workerHooks`](#workerhooks) | string[] | — | Hook names handled in the worker thread. Empty if omitted |
| `capabilities` | string[] | — | A note of the features the extension provides (for example `"metadata-reader:image/*"`). The core reads it but never uses it, so writing it has no effect |
| [`provides`](#provides) | string[] | — | API names exposed to other extensions |
| [`dependsOn`](#dependson) | string[] | — | IDs of extensions this one depends on |
| [`group`](#group) | string | — | Group name in the extension list (nest with `/`) |
| [`fileTypes`](#filetypes) | `Record<string, string[]>` | — | File extensions to add to scanning and watching |
| [`fileSignatures`](#filesignatures) | `Record<string, string[]>` | — | Leading bytes of the file contents (for archive handlers). Empty if omitted |
| [`searchFilters`](#searchfilters) | object[] | — | Makes metadata searchable as `<token>:<value>` |
| [`previewOverlay`](#previewoverlay) | `{ label: string, labelKey?: string }` | — | Declares that the extension shows badges in the preview corners |
| [`metadataLabels`](#metadatalabels) | object | — | Display names for your metadata keys in the right panel |
| [`panelStyle`](#panelstyle) | string | — | CSS file applied to your section in the right panel and the viewer's detail panel |
| [`pages`](#pages) | object | — | Declares the extension's pages (shown as a tab, in the side panel, or in a modal) |
| [`locales`](#locales) | `Record<string, string>` | — | Paths to translation files |
| [`settings`](#settings) | object | — | Settings schema. The core generates the settings UI from it |
| [`mediaFilter`](#fields-for-skins) | object | — | **Skins only.** Filter applied automatically to the skin's tab |
| [`layout`](#fields-for-skins) | object | — | **Skins only.** Initial visibility of the icon rail, left panel, and right panel that the core draws around the skin |

## Field details

### `id`

A string that uniquely identifies the extension. The core only checks that it is not empty. Bundled extensions mostly use lowercase letters, digits, and hyphens (`archive-zip`), and some use dot-separated names (`wd.tagger`).

The ID is also used for data locations and event names. Characters not allowed in event names are replaced with `-`, so the progress event of `wd.tagger` is `ext:wd-tagger:progress` ([Native Runtime Protocol](/en/reference/native-protocol#notifications-the-core-interprets)).

### `version` / `minAppVersion` / `maxAppVersion`

| Field | Validation |
|-------|------------|
| `version` | Must parse as semver (`1.2.3`, or `1.2.3-beta.1` for a pre-release). Versions are compared in semver order (`1.2.3-beta.1` < `1.2.3` < `1.2.4`) |
| `minAppVersion` | Must not be empty and must parse as semver. Installation fails if the app is older than this |
| `maxAppVersion` | If present, must parse as semver. Installation fails if the app is newer than this |

### `icon`

The icon shown in the extension list and as the source (at the start of the title) of notifications the extension posts. Write it in one of two ways:

| Form | Example |
|------|---------|
| Inline SVG string | `<svg viewBox="0 0 24 24">…</svg>` |
| Relative path to a file inside the extension (`.svg` / `.png`) | `"assets/icon.png"` |

- Write inline SVG with `viewBox="0 0 24 24"` and without `width` / `height`
- For a file, around 128×128 is recommended for PNG. Files are limited to 64 KB
- A path pointing outside the install folder (an absolute path or `..`), a file other than `.svg` / `.png`, a missing file, or a file over 64 KB logs a warning and the extension is shown without an icon (with the first letter of its name). Make sure to include the specified file when you build the `.wce`
- Colors written in `fill` / `stroke` are kept as is; `currentColor` is shown in the skin's accent color
- Sanitized before display (`<script>` and event attributes are dropped; shapes and `viewBox` / `fill` / `stroke` attributes stay)

### `type`

The only distinction the core makes is whether it is `"skin"`. With `"skin"`, the package is treated as a skin and its `.wce` is placed in the skins folder. `"extension"` and `"plugin"` mean the same thing, and omitting the field also gives you a regular extension.

`"meta-pack"` and `"bundle"` are **packs** (they install several extensions together). A pack does not run by itself; installing it installs the extensions inside. `entry`, `permissions`, `hooks` and the like are not used even if written. The fields used for display, `name` / `nameKey`, `description` / `descriptionKey`, `locales`, `icon`, and `group`, are used for packs as well (they appear in the confirmation before installing and in the pack's row in the extension list).

| `type` | How you list the contents |
|------|------|
| `"meta-pack"` | Extension IDs in [`dependsOn`](#dependson). They are fetched from the index at install time |
| `"bundle"` | Relative paths of the `.wce` files inside the pack, in `bundles` as `[{ "file": "bundles/<name>.wce" }]`. `..` and absolute paths are not allowed. A bundle pack cannot contain another bundle pack |

See [Distribute several together (packs)](/en/develop/distribute#pack) for how to make and distribute one.

### `entry` / `nativeEntry` / `runtime`

Which runtimes are launched depends on whether `entry` and `nativeEntry` are present.

| Setup | `entry` | `nativeEntry` |
|-------|:-------:|:-------------:|
| JS extension | ✅ | — |
| Native extension | — | ✅ |
| Hybrid extension (UI registration in JS, heavy work in native code) | ✅ | ✅ |

- `entry` is a path relative to the extension root. Both `"plugins/main.js"` and `{ "js": "plugins/main.js" }` work
- `nativeEntry` is a string or a per-OS object `{ "windows": "bin/windows/plugin.exe", "macos": "...", "linux": "..." }`. If there is no key for the running OS, the extension is treated as having no native entry. The native process starts on the first call ([Native Runtime Protocol](/en/reference/native-protocol))
- `runtime` is for display only and is not used to decide what to launch

### `permissions`

List the permissions required by the APIs you use. They are granted as declared at install time. See [Permissions](/en/reference/permissions) for permission names and the APIs they unlock.

```json
"permissions": ["media:read", "metadata:write", "net:fetch:api.example.com"]
```

A name that matches neither a known nor a reserved permission produces a warning in the log and the notification center (installation still proceeds).

### `hooks`

List the Hook names you subscribe to with `app.hooks.register`. See [Hooks](/en/reference/hooks) for the names.

- Declaring them is optional. Hooks can be registered without being declared
- If `hooks` lists at least one Hook, registering an undeclared Hook logs a warning (the registration still happens)
- `app-started` / `locale-changed` / `settings-changed` and your own namespace (`<id>:*` / `ext:<id>:*`, used for things like a context menu `actionHook`) never trigger the warning
- A Hook that takes a long time can be handled in the worker thread by also listing it in [`workerHooks`](#workerhooks)

### `workerHooks`

List the Hook names to handle in the worker thread.

A JS extension handles Hooks one at a time on a single thread. While a heavy Hook is running (for example generation that calls ffmpeg many times), other Hooks (such as `selection-changed`) have to wait. A Hook listed in `workerHooks` is delivered only to a second runtime that runs the same script (the worker thread), so other Hooks can be handled in the meantime.

```json
"hooks": ["app-started", "contact-sheet:generate", "contact-sheet:generated"],
"workerHooks": ["contact-sheet:generate"]
```

- List a Hook in `hooks` as well as in `workerHooks`
- Hooks not listed here, `app-started`, thumbnailers registered with [`app.thumb.registerThumbnailer`](/en/reference/api#app-thumb-registerthumbnailer), and APIs registered with [`app.ext.provide`](/en/reference/api#app-ext-provide) run only on the main thread
- **The two runtimes do not share variables.** When the worker needs to hand something to the main thread, use a core Hook (for example [`contact-sheet:generated`](/en/reference/hooks#hook-contact-sheet-generated)) or `app.storage`
- The script runs from the top in the worker thread too. Skip things that should happen only once (such as registering menus and panels) with [`app.runtime.isWorker()`](/en/reference/api#app-runtime-isworker)

```js
if (!app.runtime.isWorker()) {
  // Registrations that belong on the main thread only
  app.ui.addContextMenuItem({ label: app.i18n.t('menu.generate'), actionHook: 'my-ext:generate' })
}
```

### `provides`

List the names of APIs other extensions can call with [`app.ext.call`](/en/reference/api#app-ext-call).

| Provider | How to implement |
|----------|------------------|
| JS | Call [`app.ext.provide(api, handler)`](/en/reference/api#app-ext-provide) in JS. Names not declared in `provides` are not registered, and a warning is logged |
| Native | Declaring is enough. The API name reaches the native process as the JSON-RPC `method` |
| Hybrid | If the JS side `provide`s the same name, JS takes precedence |

If another extension already provides the same API name, the first registration wins and the later one is rejected with a warning.

```json
"provides": ["tagger:wd.info", "tagger:wd.tag", "wd.tagger.models"]
```

You can name APIs freely, but there are also contracts with a fixed shape that the core or other extensions look up and call by name.

| API name | Role | Contract |
|----------|------|----------|
| `ai-provider:<id>.*` | Provides an AI to ai-chat | "Existing contracts" in [Calling Other Extensions](/en/develop/extension-calls) |
| `tagger:<id>.*` | Provides image tag estimation to ai-tagger | Same as above |
| `player:<id>.info` / `.open` / `.command` / `.state` / `.close` | Takes over playback of videos in formats the app cannot play | [Extensions that take over video playback](/en/reference/native-protocol#player-contract) |

See [Calling Other Extensions](/en/develop/extension-calls) for usage.

### `dependsOn`

List the IDs of extensions this one relies on. In a meta pack ([`type`](#type) is `"meta-pack"`), these are the extensions the pack installs.

- At startup and when the extension is enabled, a warning appears in the log and the notification center if a dependency is not installed or is disabled. The dependent extension is not disabled automatically
- The extension list shows the dependency as the parent and the dependent as its child
- Version ranges are not supported (IDs only)

```json
"dependsOn": ["ai-tagger"]
```

For how it differs from `group` and how parents and children relate, see [Calling Other Extensions](/en/develop/extension-calls#depends-on).

### `group`

Extensions with the same `group` are shown together as a collapsible group in the extension list. Nest groups with `/`, as in `"web-bookmark/youtube"`. It is a display-only value with no functional effect.

The manifest value is the initial value at install time. If the user changes the group from the list, their choice wins and is not overwritten by extension updates.

### `fileTypes`

Declare, per media type, file extensions to add to scanning and file watching.

```json
"fileTypes": {
  "image": ["avif"],
  "archive": ["zip", "cbz"]
}
```

- Keys are media types (`"image"` / `"video"` / `"archive"`, etc.); values are arrays of lowercase file extensions without the dot
- File extensions the core already handles cannot be overridden
- An extension that declares file extensions under `archive` and has a `nativeEntry` becomes the **archive handler** for that format ([Archive handler contract](/en/reference/native-protocol#archive-handler-contract))
- An archive handler should declare [`fileSignatures`](#filesignatures) too. Archives whose extension does not match their contents (a `.zip` that is really a RAR, for example) can then be read by the handler that matches the contents

### `fileSignatures`

Declares the leading bytes of the file contents, per media type. For now only `archive` (archive handlers) uses it.

```json
"fileTypes": { "archive": ["rar", "cbr"] },
"fileSignatures": { "archive": ["526172211A07"] }
```

- Keys are media types (only `"archive"` for now); values are arrays of strings with the leading bytes written in hexadecimal. They are compared as a prefix from the start of the file (offset 0). Whitespace is ignored and case does not matter
- When the core opens an archive, it first picks the extension whose declaration matches the first 16 bytes. If none matches, or the file cannot be read, it picks by the file extension in [`fileTypes`](#filetypes)
- The official archive handlers declare: archive-zip `504B0304` / `504B0506` / `504B0708`, archive-rar `526172211A07` (shared by RAR 4 and 5), archive-7z `377ABCAF271C`

### `searchFilters`

Lets users filter by values saved with [`app.metadata.set`](/en/reference/api#app-metadata-set) by typing `<token>:<value>` in the search box.

| Field | Type | Required | Description |
|-------|------|:--------:|-------------|
| `token` | string | ✅ | Word used in the search (e.g. `eval` → `eval:positive`). Letters, digits, `_`, and `-` only |
| `key` | string | ✅ | Metadata key. It is scoped to your extension's namespace automatically, so do not include the namespace |
| `label` | string | — | Display name shown in search suggestions |
| `labelKey` | string | — | Translation key for `label`, looked up in your own `locales` for the display language. Falls back to `label` if there is no translation ([Localization](/en/develop/i18n#manifest-text)) |
| `valueSource` | string | — | Where value suggestions come from. Defaults to the saved metadata values. `"siteBadges"` suggests every site name registered with `app.webBookmark.registerSite` (including sites with no bookmarks yet) |
| `match` | string | — | How to match. Defaults to matching the value. `"exists"` ignores the value and matches whether a record for the key exists (`<token>:has`) or not (`<token>:none`). Value suggestions are `has` / `none` |

```json
"searchFilters": [
  { "token": "eval", "key": "evaluation", "label": "Evaluation", "labelKey": "myExt.searchFilters.eval" }
]
```

`token` has the following constraints. Violating them makes installation fail.

- Must not be empty (nor may `key`)
- Only letters, digits, `_`, and `-` are allowed
- Core reserved words cannot be used: `tag` `type` `date` `rating` `library` `folder` `or` `and` `not` `ext` `filename` `path` `memo` `size` `created` `added` `mtime` `last_viewed` `view_count` `prompt` `negative` `model` `thumb` `queue` `dir`
- Must be unique within the manifest (case-insensitive)

You may declare the same `token` as another extension. Search then matches values from any of them (OR). The search suggestions show the token once, listing the extensions that declare it. The `key` may differ between extensions.

Use `match: "exists"` when you want to search by whether a record exists, such as "created / not yet created". Any value will do: write it when you create something, for example `app.metadata.set(mediaId, "<key>", "1")`, and remove it with `app.metadata.remove` when it's gone. Keys that start with `_` are not shown in the right panel or elsewhere in the UI.

```json
"searchFilters": [
  { "token": "made", "key": "_made", "match": "exists", "label": "Created", "labelKey": "myExt.searchFilters.made" }
]
```

Declared filters appear in the "Extensions" part of the list shown when the search box is clicked (filters of core extensions appear in the upper part). Users can show, hide and reorder them in Settings → Search. Installing, removing, enabling or disabling an extension updates the list right away.

Website adapters follow a convention for `site:`: declare it with token `site`, key `site`, and `valueSource: "siteBadges"`, and write the badge name as the value ([Supporting a Website](/en/develop/web-sites#rules)).

### `previewOverlay`

Declares that the extension shows badges in the preview corners with [`app.ui.setPreviewOverlay`](/en/reference/api#app-ui-setpreviewoverlay). `label` is the name shown in the badge order list on the settings screen. Put a translation key in `labelKey` to show the translation for the display language from your own `locales` (falling back to `label`).

```json
"previewOverlay": { "label": "Quick Flag", "labelKey": "quickFlag.previewOverlay.label" }
```

### `metadataLabels`

Metadata you save with [`app.metadata.set`](/en/reference/api#app-metadata-set) shows up in the right panel and the viewer's detail panel as `key: value`. With `metadataLabels` you can show a display name instead of the key.

```json
"metadataLabels": {
  "author":    { "label": "Author", "labelKey": "myExt.metadata.author" },
  "published": { "label": "Published", "labelKey": "myExt.metadata.published" }
}
```

- `labelKey` is a translation key from your extension's `locales`; the translation for the current language is shown (or `label` if there is none)
- Keys appear in the order you list them. Keys you don't list follow, shown as the raw key
- Use English keys. Keys are data that search also uses (the `key` in `searchFilters`), so they can't change with the language. Translate the display name here instead
- Keys that start with `_` are not shown in the right panel or the viewer's detail panel (even if listed in `metadataLabels`). Start the key of an internal value that should not be shown with `_`. When you rename a key, [`app.metadata.renameAll`](/en/reference/api#app-metadata-renameall) carries the saved values over

Save numbers as plain digits and choose how they are shown with `format`. They are formatted the way the app's language writes numbers.

```json
"metadataLabels": {
  "views": {
    "label": "Views", "labelKey": "myExt.metadata.views",
    "format": { "setting": "views_format" },
    "value": "{value} views", "valueKey": "myExt.metadata.viewsValue"
  }
}
```

| `format` | How it is shown |
|---|---|
| `"number"` | All digits (450,123,456 in both English and Japanese) |
| `"compactNumber"` | Short (450M in English, 4.5億 in Japanese) |
| `{ "setting": "<setting key>" }` | Chosen by the value of one of your extension's [`settings`](#settings): `"number"` or `"compactNumber"`. Uses its `default` if the user hasn't saved one |

- `value` / `valueKey` is how the value is written. `{value}` is replaced with the formatted number (for example `"{value} views"` in English, `"{value} 回"` in Japanese)
- Values that aren't numbers are shown as they are
- Don't save the format into the value (don't save `"450M views"`). If you save digits, switching the setting or the language changes the display without rewriting saved values

### `panelStyle`

Specifies, as a relative path inside the extension, a CSS file applied to your own section in the right panel and the viewer's detail panel (both HTML returned from the `metadata-panel` hook and HTML saved with `app.metadata.set(..., { isHtml: true })`).

```json
"panelStyle": "panel.css"
```

- The core reads this file every time it renders and applies it only inside your section (it never leaks into other extensions or the app's screens)
- Once declared, `<style>` inside saved HTML is ignored. Fixing the CSS and reinstalling is enough to change how already-saved media looks (no rescan needed)
- Only a `.css` file inside the install folder can be specified, up to 64 KB. If the path is invalid, the file is missing, or it exceeds the limit, a warning is logged, the setting is ignored, and the section is drawn with the `<style>` in the saved HTML

See [Storing Data](/en/develop/data-storage#panel-style) for how to write it and how to choose colors.

### `pages`

Declares the extension's own pages. A page can be shown as a tab, in the side panel, or in a modal. Keys are page IDs and values are the files that make up each page.

```json
"pages": {
  "main": { "html": "pages/main.html", "js": "pages/main.js", "css": "pages/main.css", "title": "My Page" }
}
```

| Field | Required | Description |
|-------|:--------:|-------------|
| `html` | ✅ | The page body (the contents of `<body>`). `<script>` does not run, so put JS in `js` |
| `js` | — | JS that runs in the page |
| `css` | — | CSS applied to the page |
| `title` | — | Heading of the tab or modal. Defaults to the extension's `name` |

- Paths must be relative paths inside the extension. Each file is limited to 2 MB. The files are read when the page is opened; if they cannot be read, the tab shows an error
- As a tab, open a page with [`app.tabs.openPage`](/en/reference/api#app-tabs-openpage) or with [`app.ui.registerNavItem`](/en/reference/api#app-ui-registernavitem) and its `page` option
- Show it in the side panel with [`app.ui.registerSidePanel({ id, page })`](/en/reference/api#app-ui-registersidepanel), or in a modal with [`app.ui.showModal({ page })`](/en/reference/api#app-ui-showmodal). Both throw an error for an undeclared page

See [Page tabs](/en/develop/ui#page-tabs) and [Showing a page in the side panel or a modal](/en/develop/ui#page-hosts) for how to write the page itself.

### `locales`

Pairs of language code and translation file (JSON) path. The core reads the files before starting the JS (at app startup, when the extension is enabled, and right after installation) and merges them into the translations. If a file is missing or is not valid JSON, a warning is logged and the extension starts anyway.

```json
"locales": { "ja": "locales/ja.json", "en": "locales/en.json" }
```

They are loaded for extensions without JS too (such as translation-only extensions). Page tabs (`wcPage.t`) and skins (`t()` / `api.i18n.t()`) receive the file for the display language (falling back to `ja`, then `en`). See [Localization](/en/develop/i18n) for the file format.

### `settings`

When you declare settings, the core builds the settings UI for you (the settings screen for extensions, and a panel opened from the gear icon in the skin list for skins). Keys are setting names; values are schemas.

```json
"settings": {
  "threshold": { "type": "number", "label": "Threshold", "min": 0, "max": 1, "step": 0.05, "default": 0.35 },
  "api_key":   { "type": "secret", "label": "API key", "default": "", "placeholder": "sk-..." }
}
```

#### Common fields

| Field | Required | Description |
|-------|:--------:|-------------|
| `type` | ✅ | Kind of setting (see below) |
| `label` | ✅ | Label to display |
| `default` | ✅ except `info` | Initial value on the settings screen |
| `description` | — | Help text. Shown under the label for every `type` |
| `labelKey` / `descriptionKey` / `placeholderKey` | — | Translation keys for `label` / `description` / `placeholder` (below) |

#### Translating the text {#settings-translation}

Put `labelKey` / `descriptionKey` / `placeholderKey` next to `label` / `description` / `placeholder`, and the core looks up the translation for the display language in your own `locales`. If there is no translation for the display language, the literal text (`label` and so on) is shown. Option names can be translated the same way.

| Target | How to write it |
|--------|-----------------|
| A setting | `{ "label": "…", "labelKey": "…", "description": "…", "descriptionKey": "…" }` |
| Options of `select` and others | `{ "value": 480, "label": "Medium", "labelKey": "…" }` (plain string options can't be translated) |
| Options of a skin's `theme` | `{ "night": { "label": "Night", "labelKey": "…", "vars": { … } } }` |

```json
"thumb_size": {
  "type": "select",
  "label": "Thumbnail size",
  "labelKey": "myExt.settings.thumbSize.label",
  "default": 480,
  "options": [
    { "value": 240, "label": "Small", "labelKey": "myExt.settings.thumbSize.small" },
    { "value": 480, "label": "Medium", "labelKey": "myExt.settings.thumbSize.medium" }
  ]
}
```

Only the displayed text is translated; the stored value (`value`) stays the same. See [Localization](/en/develop/i18n#manifest-text) for the translation files.

#### `type` values for extensions

| `type` | UI | Extra fields |
|--------|----|--------------|
| `boolean` | Toggle switch | — |
| `number` | Number input. With both `min` and `max`, a slider is added | `min` / `max` / `step` (default 1) / `placeholder` |
| `select` | Segmented buttons for up to 4 options, a dropdown for 5 or more | `options` (`string[]` or `{ label, value, labelKey? }[]`) / `display` (`"auto"` (default) / `"segment"` / `"select"`) |
| `select` + `optionsFrom` | Dropdown whose options come from a provides API | `optionsFrom` (below) / `placeholder` |
| `color` | Color picker | — |
| `string` | Single-line text input | `placeholder` |
| `textarea` | Multi-line text input | `placeholder` |
| `path` | Text input + file picker button | `placeholder` / `filter` (file extension filter for the picker, e.g. `"exe"`) |
| `path_dir` | Text input + folder picker button | `placeholder` |
| `secret` | Masked input (for API keys and other secrets) | `placeholder` |
| `info` | Read-only text (collapsible). Holds no value and is not saved | `text` (body) / `i18nKey` (translation key for the body; takes precedence over `text`) / `collapsible` (default `true`) |

`toggle` is an alias of `boolean` and works in both extensions and skins (same UI and stored value).

#### `optionsFrom`

Adding `optionsFrom` to a `select` makes the core call a provides API and build the options from its return value. The API may be your own or another extension's.

| Field | Default | Description |
|-------|---------|-------------|
| `api` | — | Name of the provides API to call |
| `path` | the return value itself | Key in the return value that holds the array (e.g. `"models"`) |
| `value` | `"id"` | Key for each item's value. If an item is a string, the string itself |
| `label` | `"label"` | Key for each item's display name. Falls back to the value |
| `allowCustom` | `true` | When `false`, the field never switches to manual input (values not in the list can't be chosen; if fetching fails, only an error is shown) |
| `import` | — | `{ api, extensions?, multiple? }`. Adds a "Browse…" button. The core lets the user pick files (`extensions` filters by extension, `multiple` allows several) and passes `{ paths: string[] }` to `api`. The extension adds them to the options, for example by copying the files to its own folder, and returns `{ id }`. The core reloads the options and selects `id` |
| `remove` | — | `{ api }`. Shows "Remove" while an option whose item has `removable: true` is selected. After confirmation, passes `{ id }` to `api`, resets the value to the setting's `default`, and reloads |

```json
"model": {
  "type": "select",
  "label": "Model",
  "default": "wd-vit-tagger-v3",
  "optionsFrom": { "api": "wd.tagger.models", "path": "models", "value": "id", "label": "label" }
}
```

If the options cannot be fetched (no API key yet, offline, and so on), the field switches to manual input, so the setting can always be changed (except with `allowCustom: false`). When the value is empty, and after "Remove", the setting's `default` is shown as selected.

#### `secret`

- The entered value is stored in the OS key store (such as Windows Credential Manager), separately per profile and extension. Only the marker `"__secret__"` is kept in the settings storage, so exports and backups of settings do not contain the actual value
- From JS, [`app.settings.get`](/en/reference/api#app-settings-get) / `app.settings.getAll` return the actual value (no permission needed). With the `keychain:read` permission, `app.keychain.get(key)` reads the same value
- Saving an empty value removes it from the key store as well. It is also removed on uninstall
- Set `default` to an empty string

#### `type` values for skins

| `type` | UI | Extra fields |
|--------|----|--------------|
| `boolean` / `toggle` | Toggle switch (`toggle` is an alias of `boolean`) | — |
| `number` | Same as for extensions | `min` / `max` / `step` / `placeholder` |
| `select` | Same as for extensions | `options` / `display` |
| `string` | Single-line text input. Saved when confirmed (Enter or leaving the field) | `placeholder` |
| `color` | Color picker | `css_var` (CSS custom property that reflects changes immediately) |
| `theme` | Choose from theme cards. Choosing one overrides a set of CSS custom properties at once | `options` (keys are theme IDs, values are `{ label, labelKey?, vars }`) |
| `select_or_input` | Preset buttons + number input | `options` (`{ label, value: number }[]`) / `min` / `max` |

#### Reading setting values

- Read values with [`app.settings.get(key)`](/en/reference/api#app-settings-get) / `app.settings.getAll()`
- A setting the user has never saved returns the schema's `default` (`null` if the field has no `default`). Falling back from `null` in your code keeps working
- To react to changes, use `app.settings.onChange(handler)` or the [`settings-changed`](/en/reference/hooks#hook-settings-changed) Hook

```js
var v = app.settings.get('threshold')
var threshold = v == null ? 0.35 : v
```

### Fields for skins

A skin's manifest has `"type": "skin"`. The skin's JS, CSS, and templates are not listed in the manifest; they go into a fixed folder layout ([Building Skins](/en/develop/skins)).

| Field | Description |
|-------|-------------|
| `type` | `"skin"` |
| `settings` | Skin settings schema ([`type` values for skins](#type-values-for-skins)) |
| `mediaFilter` | Filter applied automatically to the skin's tab, in the form `{ "mediaType": ... }`. The value is a media type string or an array (OR). The special value `"has_video"` covers local videos and web bookmarks whose video duration is known (`api.media.search()` returns the same results) |
| `dependsOn` | Extensions the skin depends on. If any are missing or disabled, a warning appears in the notification center when the skin is loaded |
| `layout` | Initial visibility of the icon bar, left panel, and right panel that the core draws outside the skin: `{ "iconRail": bool, "leftPanel": bool, "rightPanel": bool }`. Defaults to `iconRail: true, leftPanel: true, rightPanel: false`. Switch at runtime with `api.layout`. Users can override `iconRail` per skin in Settings → Skin (see [How the icon bar is shown](/en/develop/skins#how-the-icon-bar-is-shown)). With `rightPanel: false`, the right panel is not placed at all and `api.panel.setMedia` shows nothing (skins that use the right panel should set it to `true`; it stays closed while it has no content) |
| `locales` | Translation files for the skin's UI strings (same format as [`locales`](#locales)). The file for the display language is passed to the skin and can be looked up with `t()` in `layout.html` and `api.i18n.t()` in `setup.js` |

```json
"mediaFilter": { "mediaType": "archive" }
```

## Validation rules

| When | Check | Result |
|------|-------|--------|
| Install | `id` / `name` / `version` / `minAppVersion` are not empty | Installation fails if not |
| Install | `version` / `minAppVersion` / `maxAppVersion` are semver and the app version is within range | Installation fails if not |
| Install | Constraints on `searchFilters` `token` / `key` ([`searchFilters`](#searchfilters)) | Installation fails if not |
| Install, startup, enable | `permissions` contains no unknown permission names | Warning (log; also the notification center at startup and on enable). Installation proceeds, and unknown permissions grant nothing |
| JS load | No Hook outside `hooks` is registered (only when `hooks` is declared) | Warning (log) |
| JS load | Names passed to `app.ext.provide` are declared in `provides` | Undeclared names are not registered; warning (log) |
| Startup, enable | Extensions in `dependsOn` are installed and enabled | Warning (log and notification center) |
| Before JS load | `locales` files are readable and valid JSON | Unreadable files are skipped with a warning (log) |
| When the extension list is shown | An `icon` file path points to an existing `.svg` / `.png` of 64 KB or less inside the install folder | Warning (log); shown without an icon (first letter) |
| When the right panel is rendered | `panelStyle` points to an existing `.css` of 64 KB or less inside the install folder | Warning (log) and ignored; drawn with the `<style>` in the saved HTML |
| When a page is opened | The page passed to `app.tabs.openPage` is declared in `pages` | If not, `app.tabs.openPage` throws |
| When a page loads | The `pages` files exist inside the install folder and are 2 MB or less | The tab shows an error and the page is not drawn |

## Full example

A hybrid extension with both JS and native parts.

```json
{
  "id": "my-tagger",
  "name": "My Tagger",
  "description": "Suggests tags for images using a local model.",
  "author": "Your Name",
  "version": "1.0.0",
  "minAppVersion": "0.1.0",
  "type": "extension",
  "runtime": "hybrid",
  "permissions": ["media:read", "tags:write", "metadata:write"],
  "hooks": ["media-indexed"],
  "provides": ["tagger:my.info", "tagger:my.tag", "my-tagger.models"],
  "dependsOn": ["ai-tagger"],
  "entry": { "js": "plugins/main.js" },
  "nativeEntry": { "windows": "bin/windows/plugin.exe" },
  "locales": { "ja": "locales/ja.json", "en": "locales/en.json" },
  "group": "ai-tagger",
  "searchFilters": [
    { "token": "mytag", "key": "status", "label": "My Tagger" }
  ],
  "settings": {
    "about": {
      "type": "info",
      "label": "About this model",
      "i18nKey": "myTagger.about"
    },
    "model": {
      "type": "select",
      "label": "Model",
      "default": "base",
      "optionsFrom": { "api": "my-tagger.models", "path": "models" }
    },
    "threshold": {
      "type": "number",
      "label": "Threshold",
      "min": 0,
      "max": 1,
      "step": 0.05,
      "default": 0.35
    },
    "auto_run": {
      "type": "boolean",
      "label": "Run automatically on import",
      "default": false
    }
  },
  "icon": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><circle cx=\"12\" cy=\"12\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/></svg>"
}
```
