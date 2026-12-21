# Permissions

Some of the `app.*` APIs called from an extension's JS can only be used after the permission is declared in the manifest's `permissions`. This page lists the permission names and the APIs they unlock, the error you get without them, and guidance for declaring them.

For per-API details, see [JS API](/en/reference/api).

## How to declare

List permission names as strings in the manifest's `permissions`.

```json
{
  "id": "my-ext",
  "name": "My Extension",
  "version": "1.0.0",
  "minAppVersion": "0.1.0",
  "entry": "plugins/main.js",
  "permissions": ["media:read", "metadata:write"]
}
```

- Permissions are granted at install time exactly as declared in the manifest
- When installing with Add from file, Add from GitHub, or from an unofficial list, users see the permissions first ([the confirmation before installing](/en/guide/extensions#confirm)). `media:delete`, `media:replace`, `net:fetch`, `net:fetch:<host>`, `net:listen`, `http:get`, `keychain:read`, `keychain:write`, `mcp:call`, and `ffmpeg:exec` are highlighted as powerful permissions. Declare only the permissions you need
- For extensions in the official index, the permissions are shown on the details screen (no confirmation when installing)
- Names are matched exactly (case-sensitive). Wildcards are only available in the host part of `net:fetch:<host>`
- When you add or remove a permission, bump `version` and reinstall. Granted permissions are fixed at install time

## Permission list

| Permission | APIs it unlocks | Description |
|------------|-----------------|-------------|
| `media:read` | `app.media.list` / `search` / `query` / `get` / `open` / `findByPaths` / `findByNames` / `getFilePath` / `playbackInfo` / `readBytes` / `sidecarImages` / `groupBy` / `computeHash`, `app.thumb.getStatus` / `getInfo` / `getPath`, `app.image.readExif` / `resized`, `app.aiMeta.readChunk` / `get`, `app.meta.extractImage` / `extractVideo` (deprecated) | Listing, searching, and fetching media; reading file paths, EXIF, and PNG chunks |
| `media:write` | `app.media.setRating` / `setMemo` / `setDuration` / `saveVideoDetail` / `recordView`, `app.image.saveDetail`, `app.aiMeta.save`, `app.search.setPrompt`, `app.webBookmark.register` / `refetchMeta` | Writing media attributes, details, and AI prompts; registering web bookmarks |
| `media:delete` | `app.media.delete` | Deleting media (moving it to the in-app trash, or permanently deleting the actual files) |
| `media:replace` | `app.media.replaceFile` / `saveCopyAs` | Replacing the file of a media item with another file while keeping its record (the original goes to the in-app trash); putting a converted file in the library under a different name |
| `tags:write` | `app.tags.add` / `addMany` / `remove` / `assignBulk` | Adding and removing tags. `assignBulk` tags everything that matches a search at once |
| `metadata:write` | `app.metadata.set` / `remove` / `removeAll` / `renameAll` | Writing and deleting key-value metadata. Reading with `app.metadata.get` needs no permission |
| `thumb:write` | `app.thumb.generate` / `generatePending` / `generateCore` / `generateFromUrl` / `setFromUrl` / `setFromSidecar` / `forceRegenerate` / `deleteFrames` / `getFrameDir` / `writeFile` / `fileExists` / `readFile` / `removeFile`, `app.spriteQueue.add`, `app.contactSheetQueue.add` | Generating and regenerating thumbnails, reading and writing the frame cache, adding to generation queues |
| `ffmpeg:exec` | `app.ffmpeg.exec` / `start` / `cancel` / `running` / `h264Encoders`, `app.ffmpeg.extractFrames` (deprecated) | Running the ffmpeg / ffprobe bundled with the app |
| `http:get` | `app.http.get`, `app.thumb.generateFromUrl` (also needs `thumb:write`) | External HTTP GET |
| `net:fetch` | `app.net.fetch`, `app.net.stream`, `app.thumb.setFromUrl` (also needs `thumb:write`) | External HTTP requests (any method, streaming responses). Applies to every host |
| `net:fetch:<host>` | `app.net.fetch`, `app.net.stream`, `app.thumb.setFromUrl` (also needs `thumb:write`) | The same APIs as `net:fetch`, allowed only for the given host ([format](#net-fetch-host-format)) |
| `archive:read` | `app.archive.listEntries` / `expandVirtual` / `syncVirtual` / `readEntry` / `extractEntry` | Listing archive entries, virtual expansion, resync, and reading entries |
| `search:write` | `app.extSearchText.add` / `remove` | Registering text for full-text search |
| `search:query` | `app.search.setQuery` | Putting a query into the search box of the active media tab and running it |
| `tabs:open-url` | `app.tabs.openUrl` | Opening a localhost URL as a tab |
| `tabs:read` | `app.tabs.getActive` | Reading the state of the current tab (search, pills, sort order, view, skin, name) |
| `tabs:open` | `app.tabs.open` | Opening a new media tab with a given state |
| `ext:call` | `app.ext.call` (including with `onChunk`) | Calling APIs that other extensions expose through `provides` |
| `keychain:read` | `app.keychain.get` | Reading from the OS key store (your own extension's values only) |
| `keychain:write` | `app.keychain.set` / `remove` | Writing to and deleting from the OS key store (your own extension's values only) |
| `mcp:call` | `app.mcp.callTool` | Running MCP tools. Listing them with `app.mcp.listTools` needs no permission |
| `env:read` | `app.env.info` | Reading the app version, OS, installed extensions with their versions, and the settings for display and generation (no paths, profile names or library contents) |
| `source:scan` | `app.source.scan` | Rescanning a source or a folder inside a source. Files are only read, never rewritten |
| `net:listen` | — (declaration) | Declares that the native part listens on the network itself (an HTTP server, for example). The core does not block anything with this permission ([Declaration-only permissions](#declaration-only)) |
| `window:embed` | — (declaration) | Declares that the native part draws inside an app window handed to it by the core ([Extensions that take over video playback](/en/reference/native-protocol#player-contract)). The core does not block anything with this permission |

### Declaration-only permissions {#declaration-only}

`net:listen` and `window:embed` have no matching `app.*` API. A Native Runtime process is a regular OS process, so it could open a port or draw in a window without declaring anything. These two exist to tell users what the extension does, in the confirmation before installing and on the details screen. An extension that does either must declare it.

## `net:fetch:<host>` format

Append a host after `net:fetch:` to allow requests to that host only. Declare as many hosts as you need.

| Pattern | Allowed URLs |
|---------|--------------|
| `net:fetch:api.example.com` | URLs whose host is `api.example.com` (any port) |
| `net:fetch:*.example.com` | `example.com` and all of its subdomains (`api.example.com`, etc.) |
| `net:fetch:127.0.0.1:8391` | Only URLs whose host and port both match (`127.0.0.1:9999` is rejected) |
| `net:fetch` | Every host |

- Whatever the pattern, only the `http` and `https` schemes are allowed
- Host matching is case-insensitive

```json
"permissions": ["net:fetch:api.anthropic.com", "net:fetch:127.0.0.1:8391"]
```

## APIs that need no permission

The following APIs can be used without declaring any permission.

| Category | APIs |
|----------|------|
| Reading tags and metadata | `app.tags.list` / `listForMedia`, `app.metadata.get` |
| UI | `app.ui.*` (context menus, panels, modals, previews, badges, etc.) |
| Hooks and events | `app.hooks.register`, `app.event.emit` |
| Your own data and settings | `app.storage.*`, `app.settings.*`, `app.i18n.*` |
| Notifications | `app.notify.post` / `update` / `dismiss` |
| Search UI | `app.search.setFilter` / `clearFilter` / `registerSuggestions` |
| Cross-extension | `app.ext.provide`, `app.ext.list` |
| Native | `app.native.call` (calling your own native binary) |
| Other | `app.config.*`, `app.spriteQueue.isPaused`, `app.contactSheetQueue.isPaused`, `app.source.list` / `folderList` / `childFolders` / `searchFolders`, `app.viewer.getSettings`, `app.timer.after` / `cancel`, `app.runtime.isWorker`, `app.webBookmark.registerSite`, `app.thumb.registerThumbnailer`, `app.tabs.registerUrlSuggestion` / `openPage` / `postToPage`, `app.mcp.listTools` |

## Reserved permission names

The following names are reserved for future APIs. Because the corresponding APIs do not exist yet, **declaring them grants nothing**. They are not typos, so no warning is shown either.

| Permission | Intended use |
|------------|--------------|
| `media:move` | Moving and renaming files |
| `thumb:generate` | Thumbnail generation (currently merged into `thumb:write`; `thumb:generate` does not unlock `app.thumb.*`) |
| `fs:read-library` / `fs:write-library` / `fs:cache` | File I/O under the library and in the cache area |
| `external:exec` | Launching external processes |
| `ui:overlay` | Overlays on the UI (`app.ui.setPreviewOverlay` needs no permission) |
| `db:schema` | Creating and altering extension-specific tables |
| `search:read` | Reading registered full-text search text |

A name that appears in neither the list above nor the reserved list is treated as a possible typo and triggers a warning. Installation still proceeds, but that permission grants nothing. The warning is logged, and at app startup and when the extension is enabled it is also shown in the notification center.

## Error when a permission is missing

Calling an API whose permission is not declared throws an `Error` immediately. There is no property such as `e.code`, so check `e.message`.

| Case | Example `e.message` |
|------|---------------------|
| Regular permissions | `PERMISSION_ERROR: 'metadata:write' 権限がありません` |
| `app.net.fetch` / `app.net.stream` | `PERMISSION_ERROR: 'net:fetch' または 'net:fetch:api.example.com' 権限がありません` |

```js
try {
  app.metadata.set(mediaId, 'liked', '1')
} catch (e) {
  if (e.message.indexOf('PERMISSION_ERROR') === 0) {
    console.error('[my-ext] add metadata:write to permissions in manifest.json')
  } else {
    console.error('[my-ext] ' + e.message)
  }
}
```

The rest of the message is currently in Japanese and may change in the future. Only rely on the leading `PERMISSION_ERROR`.

## Native Runtime and permissions

Permissions only restrict the `app.*` APIs. A Native Runtime process runs as a regular OS process, so the file and network access the process does by itself is not limited by permissions (wd.tagger downloads its models itself and has an empty `permissions`).

When native code calls the core's `app.*` ([Calling the core's `app.*` from native](/en/reference/native-protocol#calling-the-core-from-native)), it needs the same permissions as JS. They are checked on every call, and an API whose permission is not declared returns an error (code `-32004`). Calls from a disabled extension are refused too.

Native code that listens on the network or draws inside an app window should declare [`net:listen` / `window:embed`](#declaration-only).

When you publish an extension with a native part, explain in its `description` or on its distribution page what it reads and writes and where it connects. See [Native Runtime Protocol](/en/reference/native-protocol) for how the native side works.

## Best practices

- **Declare only what you need**: do not list permissions for APIs you do not use. It makes the extension's behavior easier for users to understand
- **Restrict hosts**: if the destinations are known, use `net:fetch:<host>` instead of `net:fetch`
- **Skip write permissions when reading is enough**: `app.metadata.get` and `app.tags.list` need no permission
- **Take API keys through a `secret` setting**: values entered in a `type: "secret"` setting can be read with `app.settings.get`, so no `keychain:*` permission is needed. Use `keychain:*` when you want to store values without going through the settings screen ([manifest.json](/en/reference/manifest#secret))
- **Do not swallow permission errors**: catch them with `try` / `catch` and surface the cause in the log or a notification
- **Bump the version when permissions change**: granted permissions are fixed at install time, so a reinstall is required
