// extension-api.ts の英訳。キーは日本語データ側の値（ID・シグネチャ・Hook 名）。
// 翻訳が無いキーは表示側で日本語にフォールバックする。
export interface MethodTranslation { summary: string; returns?: string | null; example?: string }
export interface HookTranslation { summary: string; payload?: string; returns?: string | null }
export interface CatalogTranslation {
  bundled: Record<string, { name: string; summary: string }>          // キー: BundledExtension.id
  namespaces: Record<string, { summary: string }>                      // キー: ApiNamespace.id
  methods: Record<string, MethodTranslation>                           // キー: ApiMethod.signature（完全一致）
  hookCategories: Record<string, string>                               // キー: HookEntry.category（日本語のカテゴリ名）
  hooks: Record<string, HookTranslation>                               // キー: HookEntry.name
}

export const en: CatalogTranslation = {
  bundled: {
    'archive-zip': { name: 'ZIP/CBZ Archive Handler', summary: 'Virtually expands ZIP and CBZ archives (the reference implementation for adding archive formats).' },
    'folder-tree': { name: 'Folder Tree', summary: 'Filters media by a per-source folder tree.' },
    'meta-image': { name: 'Meta Image', summary: 'Extracts image width, height, and EXIF data.' },
    'meta-video': { name: 'Meta Video', summary: 'Extracts video metadata with ffprobe.' },
    'sprite-video': { name: 'Sprite Video', summary: 'Generates sprite sheets for seek bar previews.' },
    'thumb-image': { name: 'Thumb Image', summary: 'Manages the thumbnail generation queue.' },
    'video-contact-sheet': { name: 'Video Contact Sheet', summary: 'Generates contact sheets for videos.' },
    'web-bookmark': { name: 'Web Bookmark', summary: 'Registers URLs as web bookmarks.' },
    'ai-chat': { name: 'AI Chat', summary: 'Search, tag, and rate media from a chat.' },
    'ai-meta-a1111': { name: 'AI Meta — A1111', summary: 'Extracts A1111-style generation parameters.' },
    'ai-meta-comfyui': { name: 'AI Meta — ComfyUI', summary: 'Parses ComfyUI node graphs.' },
    'ai-tagger': { name: 'AI Tagger', summary: 'Suggests and applies tags using AI.' },
    'wd.tagger': { name: 'WD Tagger v3', summary: 'Runs the WD v3 tagger locally.' },
    'claude.provider': { name: 'Claude Provider', summary: 'Makes Claude available as a provider for ai-chat.' },
    'openai.provider': { name: 'OpenAI Compatible Provider', summary: 'Makes OpenAI-compatible APIs available as a provider.' },
    'sd-launcher': { name: 'SD Launcher', summary: 'Opens tools running on localhost in a tab.' },
    'saved-views': { name: 'Saved Views', summary: 'Saves the current tab\'s state and reopens it later.' },
    'debug-info': { name: 'Debug Info', summary: 'Copies a summary of a media item for bug reports.' },
    'youtube.adapter': { name: 'YouTube Adapter', summary: 'Fetches video information from YouTube.' },
    'web-image.adapter': { name: 'Web Image Adapter', summary: 'Handles bookmarks of direct image links.' },
  },

  namespaces: {
    media: { summary: 'Search and retrieve media, and write attributes such as rating and memo' },
    metadata: { summary: 'Extension-scoped key-value metadata, also used to render small pieces of HTML in the right panel' },
    tags: { summary: 'List, assign, and remove tags' },
    search: { summary: 'Control the search bar, filter pills, and suggestions' },
    extSearchText: { summary: 'Add extension-provided text to full-text search' },
    ui: { summary: 'UI extensions such as context menu items, side panels, previews, and modals' },
    tabs: { summary: 'URL tabs (open localhost tools in an iframe), extension page tabs, and reading the state of a media tab or opening one with a given state' },
    notify: { summary: 'Notification center' },
    hooks: { summary: 'Subscribe to hooks (core events)' },
    event: { summary: 'Send events to skins and the core UI' },
    settings: { summary: 'Setting values declared in the manifest `settings`' },
    storage: { summary: 'Persistent per-extension key-value store (the same area as a skin\'s `api.storage`)' },
    keychain: { summary: 'Store secrets such as API keys in the OS keystore' },
    net: { summary: 'HTTP requests (regular fetch and streaming responses)' },
    ext: { summary: 'Cross-extension API calls (the provides registry)' },
    native: { summary: 'Call your own native binary from the JS side of a hybrid extension' },
    mcp: { summary: 'Use the built-in MCP server\'s tool layer directly' },
    env: { summary: 'Read the running environment (app version, OS, installed extensions, settings)' },
    thumb: { summary: 'Thumbnail generation queue and frame cache' },
    queue: { summary: 'Generation queues for sprites and contact sheets' },
    ffmpeg: { summary: 'Run the bundled ffmpeg / ffprobe' },
    image: { summary: 'Image EXIF and dimensions' },
    aiMeta: { summary: 'Metadata for AI-generated images (reading PNG chunks; saving to and reading back from a unified schema)' },
    archive: { summary: 'Archive (ZIP / 7Z / RAR) entries and virtual expansion' },
    webBookmark: { summary: 'Web bookmarks (register URLs as media)' },
    source: { summary: 'Read sources (watched folders) and core settings' },
    i18n: { summary: 'Extension localization' },
    viewer: { summary: 'Read the settings of the built-in viewer' },
    timer: { summary: 'Send yourself a hook after a short wait (instead of `setTimeout`)' },
    runtime: { summary: 'Information about the runtime your script is running in' },
    meta: { summary: 'Legacy metadata extraction API (deprecated)' },
  },

  methods: {
    // app.media
    'app.media.search(filter)': {
      summary: 'Searches media with a filter. You can narrow results by sort order, tags, rating, folder, and full-text search. `sort` is `imported` / `view_count` / `last_viewed` / `name` / `rating` / `random` (`name` uses the same natural order as Explorer, so `Vol. 10` < `Vol. 100`, and ignores case). A `MediaItem` has `media_id` / `filename` / `media_type` / `thumb_status` / `width` / `height` / `view_count` / `last_viewed_at` / `library_id` / `file_size` (bytes) / `hash` (content hash; null if not computed yet) / `mtime` / `rating` / `source_url` (the URL of a web bookmark; null for files) / `thumb_note` (why no cover could be made, when that is not an error: `encrypted` = password-protected / `no_image` = no images).',
    },
    'app.media.list(filter)': {
      summary: 'Lists media. Accepts the same filter as `search`.',
    },
    'app.media.get(mediaId)': {
      summary: 'Gets a single media item, or null if it does not exist.',
      example: `const m = app.media.get(payload.mediaId)
if (m && m.media_type === 'video') {
  // Handle videos only
}`,
    },
    'app.media.getFilePath(mediaId)': {
      summary: 'Returns the absolute path of the media file, for passing to ffmpeg or native processing.',
    },
    'app.media.setRating(mediaId, rating)': {
      summary: 'Sets the star rating (1–5). Pass null to clear it. Fires the `media-updated` hook and is reflected in the UI immediately.',
      example: `app.media.setRating(mediaId, 5)
app.media.setRating(mediaId, null) // Clear the rating`,
    },
    'app.media.setMemo(mediaId, memo)': {
      summary: 'Sets the memo. It is also indexed for full-text search (including `memo:`). Pass null or an empty string to clear it.',
      example: `app.media.setMemo(mediaId, 'Review later')`,
    },
    'app.media.saveVideoDetail(mediaId, meta)': {
      summary: 'Saves detailed video metadata (duration, resolution, codec, etc.).',
    },
    'app.media.setDuration(mediaId, seconds)': {
      summary: 'Updates only the duration. Intended for web bookmarks, which do not go through ffprobe.',
    },
    'app.media.groupBy(field, opts?)': {
      summary: 'Returns groups of media that share the same value. `field` is `"file_size"` or `"hash"`. The grouping runs in the core\'s database, so you never compare items one by one in JS, even with hundreds of thousands of them. Only media with an actual file are included (items in the trash, virtual children inside archives, web bookmarks, and missing files are excluded). `opts` is `{ minCount? (default 2), minSize? (default 1, which excludes 0-byte files), libraryIds?, mediaIds? }`.',
      returns: '{ key, mediaIds }[] (key is a number for sizes and a string for hashes)',
      example: `// Narrow down by identical size first, then confirm with hashes
const ids = app.media.groupBy('file_size').flatMap(g => g.mediaIds)
for (let i = 0; i < ids.length; i += 200) app.media.computeHash(ids.slice(i, i + 200))
const dups = app.media.groupBy('hash', { mediaIds: ids })`,
    },
    'app.media.computeHash(mediaIds)': {
      summary: 'Computes and stores a hash of the file contents (xxHash3). Already computed hashes are returned without reading the file. Up to 200 items per call (a large video can take several seconds on its own, so split the work and show progress). Virtual children inside archives and missing files return `hash: null` with an `error`. The stored hash is cleared when the file contents change, so you never get a stale value.',
      example: `const results = app.media.computeHash(batch)
results.filter(r => r.error).forEach(r => console.warn(r.mediaId, r.error))`,
    },
    'app.media.delete(mediaIds, opts?)': {
      summary: 'Deletes media. By default the files move to the in-app trash (they can be restored); with `opts.permanent: true` the actual files are deleted without going through the trash. Like deleting from the UI, it fires the `media-deleted` hook.',
      example: `app.media.delete(ids)                      // Move to the trash
app.media.delete(ids, { permanent: true })  // Delete permanently`,
    },
    'app.media.query(opts)': {
      summary: 'Searches with the same query syntax as the app\'s search bar. `opts` is `{ query?, sort?, order?, limit? (default 50, max 500), offset?, includeAbsent? (default false), libraryIds?, excludeTags?, mediaIds? }`. `query` uses the search bar syntax (`tag:` / `type:` / `dir:` / an extension\'s `searchFilters`, and so on). `libraryIds` limits the search to those sources, `excludeTags` leaves out items that have a tag with that name (child tags are not included), and `mediaIds` limits the search to those IDs. `sort` / `order` are the same as in the app\'s list. Unlike `app.media.search` (its own filter, no total), the result matches the app\'s list. Each entry of `items` has `file_size`, `mtime`, and `imported_at` in addition to the `MediaItem` fields.',
      returns: '{ items: MediaItem[], total } (total is the number of items that match)',
      example: `const { items, total } = app.media.query({
  query: 'type:image tag:landscape',
  limit: 50,
  offset: 0,
})`,
    },
    'app.media.recordView(mediaId)': {
      summary: 'Records a view (adds 1 to the view count and sets the last viewed time to now). The `media-updated` hook arrives, as it does when the item is opened in the built-in viewer. Use it when your extension shows media on its own screen.',
    },
    'app.media.readBytes(mediaId, offset, length, opts?)': {
      summary: 'Reads part of a media file. `length` is at most 64 KB. If `offset` is at or past the end of the file, `read` is 0. `opts.encoding` is `base64` (default) or `hex`. Contents of archives (virtual children) and missing files are refused. It is meant for inspecting file headers (such as MP4 boxes), not for reading whole files.',
    },
    'app.media.sidecarImages(mediaId, opts?)': {
      summary: 'Returns the "sidecar images" in the same folder as a media item. It exists for using an image with the same name as a video (`movie.jpg` for `movie.mp4`) as its thumbnail, and it also returns images that are not imported (ones left out by the source\'s exclude patterns). `opts.suffixes` are forms that follow the name (`["-poster", "-thumb"]`); `opts.folderNames` are folder image names (`["poster", "folder"]`, without extension). Up to 32 of each. Results are ordered by `kind`: `same` (same name), then `suffix` (in the order given), then `folder` (in the order given). Only image extensions are looked at (jpg / jpeg / png / webp / gif / bmp / avif / tbn). The folder is not listed; each candidate name is checked for existence, so `name` has a lower-case extension. Not available for contents of archives (virtual children) or web bookmarks. Only file names are returned (use `app.thumb.setFromSidecar` to set the thumbnail).',
      example: `const images = app.media.sidecarImages(mediaId, { suffixes: ['-poster'] })
if (images.length > 0) app.thumb.setFromSidecar(mediaId, images[0].name)`,
    },
    'app.media.playbackInfo(mediaId)': {
      summary: 'Returns playback information for a video. `actualFormat` is the ffprobe format name (`mov` / `mpegts`, and so on). `codec` / `audioCodec` / `durationMs` / `width` / `height` are null when they are not known.',
      example: `const info = app.media.playbackInfo(mediaId)
if (info.actualFormat === 'mpegts') { /* browsers cannot play it */ }`,
    },
    'app.media.replaceFile(mediaId, path)': {
      summary: 'Replaces the file of a media item while keeping its record. `path` must be a file inside the calling extension\'s folder for that media item (`app.thumb.getFrameDir`). The new file gets the original name with only the extension changed to that of `path`. The original file goes to the trash, and the record keeps the same `media_id` with the new file (tags, rating, memo, metadata, view history, thumbnails, and so on). If another file with the same name is in the same folder, the call is refused (nothing is overwritten or renamed). The file you pass is gone after the replacement. `media-indexed`, `media-moved`, and `library-changed` (`reason: "media-replaced"`) arrive. A refusal is an error of the form `replace:<exists|offline|missing|virtual|source|copy|trash|place|db>: …`.',
      example: `const { path: dir } = app.thumb.getFrameDir(mediaId)
try {
  app.media.replaceFile(mediaId, dir + '/converted.mp4')
} catch (e) {
  if (e.message.indexOf('replace:exists') >= 0) { /* a file with the same name exists */ }
}`,
    },
    'app.media.saveCopyAs(mediaId, path, name)': {
      summary: 'Puts a converted file next to the original under a different name (the original file and its record stay as they are). `path` must be a file inside the calling extension\'s folder for that media item, as with `replaceFile`. `name` is a file name only (if it has no extension, the one from `path` is added). The new file is registered right away (thumbnail queue and `media-indexed` included), and the tags, rating, and memo of the original are copied to it. If a file with the same name exists, the call is refused (`replace:exists`). The file you pass is gone once it is placed. A refusal is an error of the form `replace:<exists|name|offline|missing|virtual|source|copy|place|register|copyTags>: …`.',
      returns: '{ relativePath, filename, mediaId } (mediaId is the new record)',
    },
    'app.media.open(mediaId, opts?)': {
      summary: 'Opens the item the way the app does (the same as double-clicking it in the list): the default app set for its file extension if there is one, otherwise the built-in viewer. Archives open at their pages; web bookmarks open in the viewer if they are images and in the browser otherwise. `opts.items` is the list the viewer steps through (an array of media IDs; just this item by default). `opts.startTimeSec` opens a video at that position (passed to a default app through placeholders such as `{sec}`).',
    },
    'app.media.findByPaths(paths)': {
      summary: 'Looks up media by full path. Use it to match records from other software. Up to 1,000 per call. `/` and `\\` are treated the same, and case is ignored. Trashed items, archive contents (virtual children) and web bookmarks are excluded; missing files are included. One call reads the table once, so it is much faster than calling `app.media.query` per item (0.25–0.4 s per call with 160,000 items).',
      returns: '{ path, mediaId, rating }[] (in the order given; mediaId is null if not found)',
    },
    'app.media.findByNames(names)': {
      summary: 'Looks up media by file name (with extension). Up to 1,000 per call; case is ignored. The scope is the same as `findByPaths`. Every item with that name is returned, so your extension decides how many matches count as the same item.',
      returns: '{ name, matches: { mediaId, rating }[] }[] (in the order given)',
      example: `const [row] = app.media.findByNames(['a.mp4'])
if (row.matches.length === 1) { /* treat a single match as the same item */ }`,
    },

    // app.metadata
    'app.metadata.set(mediaId, key, value, opts?)': {
      summary: 'Writes a key-value pair to a media item. The `ext:<id>` namespace is added automatically. With `isHtml: true`, the value is rendered as an HTML section in the right panel and the viewer. Large HTML that can be rebuilt from saved data should not be saved; return it from the `metadata-panel` hook instead. Keys that start with `_` do not appear in the right panel or in a skin\'s `api.media.getExtInfo`, so start internal values that should not be shown with `_`.',
      example: `app.metadata.set(mediaId, 'views', '12,345')

// Show as HTML in the right panel
app.metadata.set(mediaId, 'panel', '<div class="info">12,345 views</div>', { isHtml: true })`,
    },
    'app.metadata.get(mediaId, key)': {
      summary: 'Gets a value from your own extension\'s namespace, or null if it is not set.',
    },
    'app.metadata.remove(mediaId, key)': {
      summary: 'Deletes a key-value pair, returning it to the unset state.',
    },
    'app.metadata.removeAll(key)': {
      summary: 'Deletes the rows for that key in your own namespace from every media item. It returns right away and the core deletes them in the background, a few at a time (continuing on the next launch if the app is closed midway), so asking once is enough. Use it to clean up a key you no longer save.',
      example: `// Clean up, once, the panel HTML an earlier version saved per media item
app.hooks.register('app-started', () => {
  if (app.storage.get('legacy_panel_removed') === '1') return
  app.metadata.removeAll('panel')
  app.storage.set('legacy_panel_removed', '1')
})`,
    },
    'app.metadata.renameAll(from, to)': {
      summary: 'Renames the rows for key `from` in your own namespace to `to`, on every media item. If a media item already has a row for `to`, `to` is kept and `from` is deleted. When it has already been done there are simply no rows to change, so you can call it on every `app-started`. Use it to carry saved values over when you rename a key.',
      returns: 'number (the number of rows renamed)',
      example: `// Rename a key that was shown in the right panel to an internal name (starting with _)
app.hooks.register('app-started', () => {
  app.metadata.renameAll('frame_times', '_frame_times')
})`,
    },

    // app.tags
    'app.tags.list(opts?)': {
      summary: 'Returns the list of tags. `opts` is `{ query?, limit? }` (`query` is a partial name match; `limit` defaults to 15). Sorted by how many media items have the tag, then by name. `path` is the `parent/child` path and can be passed as is to `app.tags.add` and the like (passing only the name of a child tag creates a top-level tag with that name).',
    },
    'app.tags.listForMedia(mediaId)': {
      summary: 'Returns the tags assigned to a media item. `path` is in `parent/child` form.',
    },
    'app.tags.add(mediaId, tagName)': {
      summary: 'Assigns a tag, creating it if it does not exist. Accepts a `parent/child` path, and ancestor tags are assigned as well (cascade).',
    },
    'app.tags.remove(mediaId, tagName)': {
      summary: 'Removes a tag.',
    },
    'app.tags.assignBulk({ tags, query, includeAbsent? })': {
      summary: 'Assigns tags to everything that matches a search string, in one go. `tags` is an array of names or `parent/child` paths (created if missing; ancestors are assigned too). `query` uses the same syntax as the search bar (`folder:` / `dirx:` / parentheses and `OR`, and so on). `includeAbsent` includes missing files (default `false`; use the same value if you count the targets with `app.media.query`). The app looks up the targets and runs the same process as tagging a selection in the list (1,000 items at a time, progress in the status bar, the user can stop it, `tag-assign-pre` once per batch). The source of the tags is `user`, as a user action (unlike `app.tags.add`). If any tag name is invalid, nothing is created and an error is thrown (`tag_name:<code>`). If there are no targets, no tags are created either. It does not return until it finishes (about 23 seconds for 160,000 items), so consider running it in the worker thread.',
      returns: '{ total, done, failed, cancelled, virtualCount, error } (done includes items that already had the tag)',
      example: `const r = app.tags.assignBulk({
  tags: ['author/Yamada'],
  query: 'dirx:' + libraryId + ':' + storagePath,
})
if (r.cancelled) { /* the user stopped it */ }`,
    },
    'app.tags.addMany(items)': {
      summary: 'Adds tags to many media items at once. `items` is `[{ mediaId, tags: [name or parent/child path] }]` (up to 1,000 items per call and 100,000 media × tag pairs; over that it throws without doing anything). The rules are the same as `app.tags.add` (missing tags are created, ancestors are added too, and the source is the extension). Everything is written in a single transaction, and the UI is notified once at the end. Tags with an invalid name are skipped one by one, and media without a record are skipped. Calling `app.tags.add` thousands of times commits and notifies every time and gets slow, so use this for large batches.',
      returns: '{ media, tags, failed: { tag, error }[], missing: mediaId[] } (media is the number of items received; tags is the number of distinct tags added)',
      example: `const r = app.tags.addMany([
  { mediaId: 101, tags: ['Artist/Yamada', 'done'] },
  { mediaId: 102, tags: ['Artist/Yamada'] },
])
if (r.failed.length) { /* some tag names were invalid */ }`,
    },

    // app.search
    'app.search.setFilter({ label, value })': {
      summary: 'Adds a filter pill to the active tab to narrow the results.',
    },
    'app.search.clearFilter(prefix)': {
      summary: 'Removes all filters that start with the given prefix.',
    },
    'app.search.setQuery(query)': {
      summary: 'Puts a query into the search box of the active media tab and runs the search. Pass an empty string to clear it.',
    },
    'app.search.registerSuggestions(prefix, label, items)': {
      summary: 'Registers a custom prefix and its candidates for search bar autocomplete. Calling again with the same prefix overwrites them.',
      example: `app.search.registerSuggestions('eval', 'Quick rating', [
  { value: 'positive', label: '👍 positive' },
  { value: 'negative', label: '👎 negative' },
])`,
    },
    'app.search.setPrompt(mediaId, positive, negative)': {
      summary: 'Registers AI generation prompts in the full-text search index (`prompt:` / `negative:`).',
    },

    // app.extSearchText
    'app.extSearchText.add(mediaId, text)': {
      summary: 'Makes text such as OCR results or video descriptions searchable with full-text search. Queries of one or two characters also match.',
    },
    'app.extSearchText.remove(mediaId)': {
      summary: 'Removes the text your extension registered for that media item. Use it to drop previously registered text when its source no longer exists. When an extension is uninstalled, the app removes all text it registered.',
      returns: '{ removed } (the number of rows removed)',
    },

    // app.ui
    'app.ui.addContextMenuItem(item)': {
      summary: 'Adds an item to the media context menu. Clicking it calls the hook named in `actionHook`. `item` is `{ label, actionHook, mediaType?, group?, children?, batchActionHook?, batchNotify?, sortOrder? }`. For a multiple selection, `batchActionHook` is called once with `{ mediaIds }` if it is set; otherwise `actionHook` is called once per item (set `batchActionHook` on items that may be used on thousands of items). `sortOrder` sets the order for both parents and `children`.',
    },
    'app.ui.registerNavItem({ id, icon, tooltip, page? })': {
      summary: 'Adds an icon to the IconRail on the left edge. With `page`, clicking it opens that page tab from the manifest `pages`; without it, it toggles the side panel reserved with `registerSidePanel`. Items that do not fit are folded into the "…" menu at the bottom, and users can hide items by right-clicking them. Items with `page` (items that do something right away when clicked) can be moved next to the search bar by the user (items that open a side panel cannot; the core decides this). The order, hidden items, and placement belong to the user and cannot be changed by an extension. The `invoke` option you may see in the source of the official extensions opens a fixed screen of the app, and accepts only `debug_open_window` (the developer window) and `web_bookmark_open_dialog` (the dialog for adding a web bookmark). Any other name throws and the item is not registered. To run your own code, use `page` or a side panel.',
      example: `// An item that opens a side panel
app.ui.registerNavItem({ id: 'my-panel', icon: '<svg>…</svg>', tooltip: 'My Panel' })
// An item that opens a page tab
app.ui.registerNavItem({ id: 'my-page', icon: '<svg>…</svg>', tooltip: 'My Page', page: 'main' })`,
    },
    'app.ui.registerSidePanel({ id, page? })': {
      summary: 'Reserves a render target for a side panel. Use the same id as in `registerNavItem`. With `page` (a key of the manifest `pages`), the panel is drawn by that page instead of HTML (`setSidePanelHtml`), so the extension\'s JS runs inside the panel. Specifying an undeclared page throws an error. Calling `setSidePanelHtml` on a page panel draws nothing. There is one panel page per window, and it is not reloaded when you switch tabs. It is discarded when the panel is closed or switched to another panel, and reloaded every time the panel opens.',
      example: `// An HTML panel (drawn with setSidePanelHtml)
app.ui.registerSidePanel({ id: 'my-panel' })
// A page panel (drawn by "panel" in the manifest pages)
app.ui.registerSidePanel({ id: 'my-panel', page: 'panel' })`,
    },
    'app.ui.setSidePanelHtml(id, html)': {
      summary: 'Renders HTML in a side panel. Clicks on `[data-action]` elements and form input arrive via the `panel-action` hook. If you put `data-context-menu=\'[{"label":"…","action":"…"}]\'` on an element, the app shows a menu on right-click and fires `panel-action` with the `action` of the chosen item (that element\'s `data-*` is passed as `dataset`). The HTML is sent to the screen as soon as you call this, so you can draw a "loading" message before heavy work.',
      example: `app.ui.setSidePanelHtml('my-panel', \`
  <button data-action="refresh">Reload</button>
\`)
app.hooks.register('panel-action', p => {
  if (p.action === 'refresh') render()
})`,
    },
    'app.ui.showModal({ html, title? } | { page, title?, params?, width?, height? })': {
      summary: 'Shows a modal. Pass either `html` or `page` (both or neither is an error). `html` shows extension HTML; interactions arrive via the `modal-action` hook, with input values in `inputs`. `page` shows a page from the manifest `pages`, and the extension\'s JS runs inside it (an undeclared page is an error). The size of a page modal is set with `width` / `height` (the outer frame including the heading, in px; default 640×480, minimum 320×200, maximum whatever fits in the window). Calling it again with the same `page` while it is open does not reopen it; only `params` and `title` are passed again. A page modal also closes with Esc, and the `modal-closed` hook arrives when the user closes it.',
      example: `// An HTML modal
app.ui.showModal({
  title: 'Confirm',
  html: '<input name="q"><button data-action="ok">OK</button>',
})
app.hooks.register('modal-action', p => {
  if (p.action === 'ok') { console.log(p.inputs.q); app.ui.closeModal() }
})

// A page modal ("picker" in the manifest pages)
app.ui.showModal({ page: 'picker', title: 'Pick', params: { mediaIds }, width: 720, height: 520 })`,
    },
    'app.ui.closeModal()': {
      summary: 'Closes the modal you opened (an HTML modal or a page modal). The `modal-closed` hook does not arrive when you close it this way.',
    },
    'app.ui.showMediaListDialog({ mediaIds, title? })': {
      summary: 'Shows thumbnails of the given media in a dialog (for example, to present duplicate candidates).',
      example: `app.ui.showMediaListDialog({ mediaIds: dupIds, title: 'Possible duplicates' })`,
    },
    'app.ui.setPreview(content)': {
      summary: 'Replaces the right panel preview with an image, video, or HTML. It reverts automatically when another media item is selected.',
    },
    'app.ui.clearPreview()': {
      summary: 'Restores the default preview.',
    },
    'app.ui.setPreviewOverlay({ position, html })': {
      summary: 'Overlays HTML such as badges on a corner of the preview. The usual pattern is to draw it from the `media-focused` hook.',
    },
    'app.ui.clearPreviewOverlay()': {
      summary: 'Removes the preview overlay you added.',
    },
    'app.ui.setContactSheet({ mediaId, frames })': {
      summary: 'Shows a list of frames in the "Contact sheet" section of the right panel and the viewer. Pass an empty array to hide it.',
    },
    'app.ui.registerMetaSection({ id, label })': {
      summary: 'Adds a custom section to the metadata panel.',
      example: `app.ui.registerMetaSection({ id: 'stats', label: 'Stats' })`,
    },
    'app.ui.updateMetaSection({ id, mediaId, rows })': {
      summary: 'Updates the contents of a registered section. It is rendered only when it matches the media currently shown.',
      example: `app.ui.updateMetaSection({
  id: 'stats', mediaId,
  rows: [{ label: 'Views', value: '1,234' }],
})`,
    },
    'app.ui.highlightNode(nodeId)': {
      summary: 'Marks the `[data-node-id]` element in extension HTML as selected (for example, to show the selection in a tree).',
    },
    'app.ui.setSeekMarkers({ mediaId, markers })': {
      summary: 'Shows markers on the seek bar of a video in the viewer. `markers` is `[{ timeSec, label? }]` (up to 500; `label` up to 200 characters). They are shown only while that media item is displayed; clicking one seeks to it, and hovering shows the `label` and time. Each call replaces your extension\'s markers (an empty array removes them). When the viewer switches to another item you receive `media-focused` with `source: \'viewer\'`, so call it from there (without checking `source`, a selection in the right panel would replace the viewer\'s markers).',
      example: `app.hooks.on('media-focused', (p) => {
  if (p.source !== 'viewer') return
  app.ui.setSeekMarkers({ mediaId: p.mediaId, markers: [{ timeSec: 83.5, label: 'Chorus' }] })
})`,
    },
    'app.ui.clearSeekMarkers()': {
      summary: 'Removes all seek bar markers set by the calling extension.',
    },

    // app.tabs
    'app.tabs.getActive()': {
      summary: 'Reads the state of the current tab. Returns `null` if the current tab is not a media tab (a list): Settings, URL tabs and page tabs, and also right after startup before the state has arrived. `query` is the search text, `filters` are the pills, `sort.key` is `random:<seed>` for a random order, `view.mode` is `grid` / `justified` / `masonry`, `view.gap` is the spacing of the current view and `view.gaps` the spacing of each view, and `skinId` is `null` in the default view. `skinState` is the screen state the skin deposited with the tab (the skin\'s `api.tab.setViewState`); its contents are up to the skin (`null` if nothing was deposited or in the default view). Extensions should not interpret it; pass it to `open` unchanged. State a skin has not deposited, the scroll position and the selection are not included. The UI sends a copy whenever the state changes, so it can lag by up to about 50 ms (right after `open`, `skinId` can be `null` until the skin has finished loading). It may be called inside `app-started`.',
      returns: '{ title, query, filters: [{ label, value }], sort: { key, dir }, view: { mode, gridColumns, mosaicColumns, rowHeight, gap, gaps: { grid, justified, masonry } }, skinId, skinState } | null',
    },
    'app.tabs.open(state?, opts?)': {
      summary: 'Opens a new media tab with the given state and brings it to the front (always a new tab; there is no way to rewrite an existing tab or list other tabs). `state` has the same shape as the return value of `getActive()`, and everything can be omitted (omitted fields take the new-tab defaults the user set in Settings → Display → New tab; omitting `skinId` uses the default skin, and `null` means the default view; when the default skin is used, the view, sort, column counts and spacing are the built-in defaults of the app; a filter without `label` shows its `value`). For spacing, `view.gaps` takes priority; without it, `view.gap` is used for all three views. `opts` is `{ title? }`; the name is taken from `opts.title`, then `state.title`, then the default name (empty or whitespace-only counts as not given). If the skin in `skinId` is not installed, is disabled or is not a skin, the tab opens without a skin and `skinMissing: true` is returned (the app shows no notification, so the extension decides whether to tell the user). **Rejected with an error**: wrong types, `query` over 2,000 characters, more than 50 `filters` (`label` / `value` up to 500 characters each), `title` over 100 characters, `skinState` over 8,192 characters as JSON. **Silently replaced with the default**: an unknown sort `key` (the direction also becomes the default), an unknown `sort.dir` / `view.mode`, column counts out of range and the like (so that a state saved by a different app version still opens). `skinState` goes together with `skinId`: it is dropped when there is no `skinId` or when the tab opened without the skin (`skinMissing`).',
      example: `const res = app.tabs.open(
  { query: 'sunset', filters: [{ value: 'type:image' }], sort: { key: 'imported_at', dir: 'desc' } },
  { title: 'Sunset' },
)
if (res.skinMissing) app.notify.post({ title: 'The skin is not available, so the tab opened in the default view' })`,
    },
    'app.tabs.openUrl(url, title?)': {
      summary: 'Opens a localhost URL as a tab inside the app.',
    },
    'app.tabs.registerUrlSuggestion({ label, url })': {
      summary: 'Adds a suggestion to the URL input dialog opened by right-clicking "+". Call it inside `app-started`.',
    },
    'app.tabs.openPage(pageId, opts?)': {
      summary: 'Opens one of your own pages declared in the manifest `pages` as a tab. `opts` is `{ title?, params? }`. If a tab for the same page is already open, it is brought to the front instead of opening a new one, and `params` is passed again (the page receives it with `wcPage.on(\'params\', …)`). Specifying an undeclared page throws an error.',
    },
    'app.tabs.postToPage(pageId, event, payload?)': {
      summary: 'Sends an event to one of your own pages that is open (the page receives it with `wcPage.on(event, cb)`). Does nothing if the page is not open.',
    },

    // app.notify
    'app.notify.post({ id?, type?, title, body?, errorDetail?, progress?, details?, action? })': {
      summary: 'Posts a notification to the notification center. `type` is `info` (default) / `success` / `warning` / `error` / `progress`. With an `id`, a later `post` / `update` with the same `id` overwrites it and `dismiss` removes it (ids are scoped per extension, so they never collide with other extensions). `progress` is `{ current, total }`, `details` is an array of strings (up to 1000; users can list and copy them), and `action` is a `{ label, hook, params? }` button that fires your own extension\'s hook `hook` with `params` as the payload. The notification shows the manifest `icon` and `name` as its source.',
      example: `app.notify.post({
  id: 'scan',
  type: 'progress',
  title: 'Searching for duplicates',
  progress: { current: 120, total: 800 },
})`,
    },
    'app.notify.update(id, patch)': {
      summary: 'Applies only the fields in `patch` to a notification you posted with an `id` (`title` / `body` / `type` / `errorDetail` / `progress` / `details` / `action`; `null` removes that field). When `type` changes from `progress` to something else, a toast appears and the notification becomes unread again. For an unknown `id`, it behaves like `post` if `title` is given.',
      example: `app.notify.update('scan', {
  type: 'success',
  title: 'Found 12 duplicate groups',
  progress: null,
  action: { label: 'Open results', hook: 'my-ext:open-result' },
})
app.hooks.register('my-ext:open-result', () => app.tabs.openPage('main'))`,
    },
    'app.notify.dismiss(id)': {
      summary: 'Removes a notification you posted with an `id`.',
    },

    // app.hooks
    'app.hooks.register(name, handler)': {
      summary: 'Subscribes to a hook. Only the core fires hooks. Some hooks let the handler stop processing or return a result through its return value (see the Hooks reference).',
      example: `app.hooks.register('media-indexed', p => {
  if (p.mediaType !== 'image') return
  // Extract metadata, etc.
})`,
    },

    // app.event
    'app.event.emit(name, payload)': {
      summary: 'Sends an event to the whole WebView. The name must start with `ext:<your ID>:` or `<your ID>:`. Skins receive it by listening for it.',
    },

    // app.settings
    'app.settings.get(key)': {
      summary: 'Gets a single setting value. Always returns the latest value.',
    },
    'app.settings.set(key, value)': {
      summary: 'Saves a setting value.',
    },
    'app.settings.getAll()': {
      summary: 'Gets all of your setting values at once.',
    },
    'app.settings.onChange(handler)': {
      summary: 'Called when settings are saved. The standard way to re-render immediately.',
    },

    // app.storage
    'app.storage.get(key)': {
      summary: 'Gets a string, or null if it is not set.',
    },
    'app.storage.set(key, value)': {
      summary: 'Saves a string (overwriting any existing value).',
    },
    'app.storage.remove(key)': {
      summary: 'Deletes a key.',
    },

    // app.keychain
    'app.keychain.get(key)': {
      summary: 'Gets a secret. Secrets are namespaced per profile and per extension, so other extensions cannot read them.',
    },
    'app.keychain.set(key, value)': {
      summary: 'Saves a secret. With `type: "secret"` in the settings schema, values entered in the UI are stored in the keychain automatically.',
    },
    'app.keychain.remove(key)': {
      summary: 'Deletes a secret.',
    },

    // app.net / app.http
    'app.net.fetch(url, options?)': {
      summary: 'Sends an HTTP request with any method. Passing an object as the body sends it as JSON.',
    },
    'app.net.stream(url, options, onChunk)': {
      summary: 'Receives SSE / chunked responses incrementally. Intended for streaming LLM responses. Returning false from `onChunk` aborts the request.',
      example: `app.net.stream(url, { method: 'POST', body, sse: true }, chunk => {
  appendText(chunk.data)
  return !cancelled // Return false to abort
})`,
    },
    'app.http.get(url)': {
      summary: 'A simple HTTP GET (10-second timeout). Intended for fetching OGP data and public APIs.',
    },

    // app.ext
    'app.ext.provide(api, handler)': {
      summary: 'Exposes an API to other extensions. It must be declared in the manifest `provides`. You can also stream responses with `ctx.emit()`.',
    },
    'app.ext.call(api, params, opts?)': {
      summary: 'Calls an API exposed by another extension. Throws `ExtensionNotAvailable` if the provider is disabled. Use `onChunk` to receive results incrementally.',
    },
    'app.ext.list(prefix?)': {
      summary: 'Lists the currently provided APIs by prefix match (for example, to detect installed providers).',
    },

    // app.native
    'app.native.call(method, params?, opts?)': {
      summary: 'Calls a JSON-RPC method of your own `nativeEntry` and returns the result. Starts the native process if it is not running.',
    },

    // app.mcp
    'app.mcp.listTools()': {
      summary: 'Returns the MCP tool definitions, for passing to LLM function calling.',
    },
    'app.mcp.callTool(name, args?)': {
      summary: 'Runs an MCP tool without going through HTTP. Exposure scope and write permission follow the MCP settings.',
    },

    // app.thumb
    'app.thumb.generate(mediaId)': {
      summary: 'Adds one item to the thumbnail generation queue.',
    },
    'app.thumb.generatePending()': {
      summary: 'Queues all media without thumbnails and returns the count.',
    },
    'app.thumb.getStatus(mediaId)': {
      summary: 'Returns the thumbnail generation status.',
    },
    'app.thumb.forceRegenerate(mediaId)': {
      summary: 'Deletes the thumbnail and frame cache and regenerates them.',
    },
    'app.thumb.generateFromUrl(mediaId, url)': {
      summary: 'Downloads an image from a URL and uses it as the thumbnail.',
    },
    'app.thumb.setFromUrl(mediaId, url, options?)': {
      summary: 'Uses the image at a URL as the thumbnail of that media item. It is recorded as a hand-picked image, like "Choose from image" in the right-click menu, so regenerating thumbnails in bulk does not turn it back into a video frame. Works for any media type. `options` is `{ headers?, timeoutMs? }` (the same as `app.net.fetch`; you can pass Cookie, Referer and User-Agent; `timeoutMs` defaults to 30 seconds). GET only, up to 32 MB. It throws on 4xx / 5xx, on content that cannot be read as an image, and when the media does not exist. For web bookmarks where the next refresh may replace it, use `generateFromUrl`.',
    },
    'app.thumb.registerThumbnailer(cap, handler)': {
      summary: 'Replaces thumbnail generation for a specific type with your own implementation (service registration). When the handler returns without throwing, the core marks the thumbnail as generated. Returning `{ fallback: true }` makes the core go on with its own method (for taking on only the files that apply).',
      example: `app.thumb.registerThumbnailer('thumbnailer:video/*', p => {
  const images = app.media.sidecarImages(p.mediaId)
  if (images.length === 0) return { fallback: true } // leave it to the core
  app.thumb.setFromSidecar(p.mediaId, images[0].name)
})`,
    },
    'app.thumb.generateCore(mediaId)': {
      summary: 'Explicitly calls the core\'s built-in thumbnail generation (for delegating from `registerThumbnailer`). It blocks the extension\'s thread until the thumbnail is done, so return `{ fallback: true }` from the handler when you hand many files back.',
    },
    'app.thumb.setFromSidecar(mediaId, name)': {
      summary: 'Sets a sidecar image (a `name` returned by `app.media.sidecarImages`) as the media item\'s thumbnail. Like "Choose an image" in the context menu, it is recorded as an image picked by hand, so "Regenerate all at the current size and quality" does not turn it back into a video frame. `name` is a file name only (path separators, `..` and `:` are refused) and must be an image in the same folder as the media item. A missing file, a non-image extension, or an unreadable image throws.',
    },
    'app.thumb.getFrameDir(mediaId)': {
      summary: 'Returns the calling extension\'s per-media folder (the frame cache), creating it if needed. Use it as the ffmpeg output location. `writeFile` / `readFile` / `fileExists` / `removeFile` look at the same folder. Folders are separate per extension, so files made by other extensions are not visible.',
    },
    'app.thumb.writeFile(mediaId, filename, content)': {
      summary: 'Writes a text file (VTT / JSON, etc.) to the frame cache.',
    },
    'app.thumb.readFile(mediaId, filename)': {
      summary: 'Reads a text file from the frame cache, or returns null if it does not exist.',
    },
    'app.thumb.fileExists(mediaId, filename)': {
      summary: 'Checks whether a file exists in the frame cache. An empty (0-byte) file counts as `false` (when ffmpeg could not write a single frame, only an empty file is left behind).',
    },
    'app.thumb.deleteFrames(mediaId)': {
      summary: 'Deletes the thumbnail and frame cache (for cleanup on `media-deleted`).',
    },
    'app.thumb.removeFile(mediaId, filename)': {
      summary: 'Deletes one file from the frame cache (`deleteFrames` also deletes the thumbnail, so use this to discard a single file you made). `filename` cannot contain path separators.',
      returns: 'boolean (true if deleted, false if there was no such file)',
    },
    'app.thumb.getPath(mediaId, size?)': {
      summary: 'Returns the path of the thumbnail file. `size` is `"s"` (default) or `"l"`. If it has not been made yet, `exists` is false. Use it when your extension serves thumbnails itself.',
    },
    'app.thumb.getInfo(mediaId)': {
      summary: 'Returns the thumbnail record and the size of the actual images. `type` is `auto`, `custom_scene` or `custom_image`. `builtSize` / `builtQuality` are the settings it was made with, or `null` if not recorded. `s` / `l` are `{ exists: false }` when the file is missing. Use it to tell whether the recorded resolution and the thumbnail picture have the same aspect ratio. No paths are returned (use `getPath` for those).',
      returns: '{ status, type, note, builtSize, builtQuality, timeMs, s: { exists, bytes, width, height }, l: { … } } | null (null if there is no such media)',
    },

    // app.env
    'app.env.info()': {
      summary: 'Returns the app version, OS, display language, installed extensions with their versions, and the settings for display and generation. Use it to build text that is handed to a person as is, such as a bug report. `config` holds values with defaults applied (`thumbFit`, `hoverPreview`, `thumbSizeNormal`, `thumbQuality`, `genParallel`, `genHwaccel`, and so on). Paths, profile names, sources and library contents are never returned.',
    },

    // app.spriteQueue / app.contactSheetQueue
    'app.spriteQueue.add(mediaId)': {
      summary: 'Adds one item to the sprite generation queue. Processing happens through the `sprite-video:generate` hook.',
    },
    'app.spriteQueue.isPaused()': {
      summary: 'Whether the sprite generation queue is paused.',
    },
    'app.contactSheetQueue.add(mediaId)': {
      summary: 'Adds one item to the contact sheet generation queue.',
    },
    'app.contactSheetQueue.isPaused()': {
      summary: 'Whether the contact sheet generation queue is paused.',
    },

    // app.ffmpeg
    'app.ffmpeg.exec(args, options?)': {
      summary: 'Runs ffmpeg or ffprobe. Output is restricted to the library or the thumbnail cache area. `options`: `binary` (`ffmpeg` / `ffprobe`), `timeout_ms` (default 60 s; when exceeded the process is killed and an error is thrown, except when `progressEvent` is given, where it only stops waiting), `useGpu` (use the configured GPU decoder, falling back to CPU on failure), and `progressEvent` / `durationMs` / `progressMeta` (receive progress as a Tauri event). The calling extension\'s own named pipes `\\\\.\\pipe\\wc-<extension ID>~<name>` can be used for input and output (the name is 1–64 characters of `[A-Za-z0-9_-]`; another extension\'s pipes are refused).',
    },
    'app.ffmpeg.start(args, options?)': {
      summary: 'Starts ffmpeg in the background and returns `{ jobId }` right away (for conversions that take minutes or tens of minutes; `exec` does not return until ffmpeg finishes, and the extension\'s JS is blocked meanwhile). Output is restricted in the same way as `exec`. `options`: `durationMs` (the length of the input; when given, progress is reported as a ratio), `limitThreads` (default `true`; adds the thread count from the app\'s generation load setting), and `meta` (attached to the notifications as is). Progress arrives through the `ffmpeg-job-progress` hook and the end through `ffmpeg-job-done`, delivered only to the extension that started the job. The job is stopped when the extension is disabled or removed, or when the app quits. As with `exec`, your own named pipes (`\\\\.\\pipe\\wc-<extension ID>~<name>`) can be used for input and output (to pass frames to and from your native part; standard output is used for progress).',
    },
    'app.ffmpeg.cancel(jobId)': {
      summary: 'Stops a job started with `app.ffmpeg.start`. When stopped, `ffmpeg-job-done` arrives with `canceled: true`. Returns `false` for another extension\'s job or a job that has already finished.',
      returns: 'boolean (true if stopped)',
    },
    'app.ffmpeg.running()': {
      summary: 'Returns the IDs of the running jobs (those started by this extension).',
      returns: 'Array of jobId',
    },
    'app.ffmpeg.h264Encoders(options?)': {
      summary: 'Returns the H.264 encoders that work on this PC. `available` lists the names in order of preference (GPU first): `h264_nvenc` (NVIDIA) / `h264_amf` (AMD) / `h264_mf_hw` (Media Foundation on the GPU; the arguments are `-c:v h264_mf -hw_encoding 1`) / `h264_mf` (Media Foundation, CPU). The core actually encodes a little to check each one and remembers the result (later calls return right away). Pass `options.force: true` to check again. The bundled ffmpeg does not include x264.',
      example: `const { available } = app.ffmpeg.h264Encoders()
const encoder = available[0] // undefined if none works`,
    },
    'app.ffmpeg.extractFrames(mediaId, count, maxWidth)': {
      summary: 'Legacy API. Use `app.ffmpeg.exec` + `app.thumb.getFrameDir` instead.',
      example: `// Deprecated: use app.ffmpeg.exec`,
    },

    // app.image
    'app.image.readExif(mediaId)': {
      summary: 'Reads the image dimensions, format, and EXIF data.',
    },
    'app.image.saveDetail(mediaId, meta)': {
      summary: 'Saves detailed image metadata.',
    },
    'app.image.resized(mediaId, maxEdge?, { inline? })': {
      summary: 'Returns the path of an image in a form a browser can show. If the format can be shown as is (jpg, png, gif, webp, bmp, avif) and the long edge is within `maxEdge`, it returns the path of the original file; otherwise it makes a WebP with the long edge reduced to `maxEdge` and returns that path. `maxEdge` is 256–16384 (values outside the range are clamped; when omitted, only the format is converted). The format is determined from the contents, not the extension. Images inside archives (virtual children) are supported too. Passing `{ inline: true }` makes archive contents that need no resizing come back as data (`data`, base64) instead of being written to a file, with an empty `path` (from native code, add `inline: true` to params). What it makes is kept in the cache and returned as is from the second call on (up to 1 GB in total; the oldest are deleted beyond that).',
      returns: '{ path, data?, mime, width, height, resized } (resized: whether it was resized or converted)',
    },

    // app.aiMeta
    'app.aiMeta.readChunk(mediaId, keyword)': {
      summary: 'Returns a PNG tEXt / iTXt chunk as a string.',
    },
    'app.aiMeta.save(mediaId, data, generator?)': {
      summary: 'Saves prompts, model, and generation parameters in a unified schema. Used by searches such as `model:`.',
    },
    'app.aiMeta.get(mediaId)': {
      summary: 'Returns what `app.aiMeta.save` saved: the object you passed to `save` (missing values are null) plus `generator`. The store is shared by AI metadata extensions, so check `generator` to see whether the data is yours. Use it to build right-panel HTML in the `metadata-panel` hook instead of saving the HTML.',
      example: `app.hooks.register('metadata-panel', p => {
  const meta = app.aiMeta.get(p.mediaId)
  if (!meta || meta.generator !== 'a1111') return null // show only what you saved
  return { html: buildPanelHtml(meta) }
})`,
    },

    // app.archive
    'app.archive.listEntries(mediaId)': {
      summary: 'Returns the list of entries in an archive. Processing is delegated to the native extension that supports the format. Entries come back in page order (the natural order of the entry paths, as in Explorer: `9.jpg` < `10.jpg` < `100.jpg`), so do not sort them when you use them as pages (`sort()` would put them back in byte order).',
    },
    'app.archive.expandVirtual(parentId, entries)': {
      summary: 'Registers the contents of an archive as virtual child media (syncs the differences if it is already expanded).',
    },
    'app.archive.syncVirtual(parentId)': {
      summary: 'Re-reads an already expanded archive and syncs the differences. Call it when the parent archive is updated.',
    },
    'app.archive.readEntry(mediaId)': {
      summary: 'Returns the original bytes of a virtual child media item as base64.',
    },
    'app.archive.extractEntry(archiveMediaId, entryPath, { maxEdge?, inline? })': {
      summary: 'Writes an entry of an archive to a file in the cache and returns its path. Archives that have not been expanded can be read too (`entryPath` is the `entryPath` from `listEntries`). Unlike `readEntry`, the contents are not put into JSON, so large pages stay light. With `maxEdge`, images are reduced by the same rules as `app.image.resized`. Passing `inline: true` makes contents that need no resizing come back as data (`data`, base64) instead of being written to a file, with an empty `path`. For entries that are not images, `width` / `height` are null and `mime` comes from the extension.',
    },

    // app.webBookmark
    'app.webBookmark.register({ url, title, thumbnailUrl? })': {
      summary: 'Registers a URL as a web bookmark and returns its mediaId. If it is already registered, returns the existing ID.',
    },
    'app.webBookmark.registerSite({ pattern, name, svgIcon, titlePatterns? })': {
      summary: 'Registers a site badge (the logo at the top right of the thumbnail). pattern is a string contained in the URL (substring match). `titlePatterns` is an array of regular expressions (Rust regex syntax) that strip the site\'s decoration ("… | Site name" and the like) from the page\'s name. When the name of a bookmark whose URL contains `pattern` is taken from the page (the registration dialog, `refetchMeta`), the first capture group of the first pattern that matches becomes the name.',
    },
    'app.webBookmark.refetchMeta(mediaId, opts?)': {
      summary: 'Re-fetches OGP data and updates the title and thumbnail. `opts` is `{ thumbSize?, thumbWidth?, thumbHeight?, thumbnailUrl?, title? }`. `thumbSize` (the same value for both sides) or `thumbWidth` / `thumbHeight` set the maximum thumbnail size (the aspect ratio is kept; defaults to the normal thumbnail size in the settings). `thumbnailUrl` is the image URL to use when the page has no OGP image (if omitted, the `web-bookmark:thumbnail-fallback` hook is asked). `title` is the bookmark\'s name and takes priority over the page\'s name (if omitted, the `web-bookmark:title` hook is asked, and the page\'s name is used when there is no answer).',
      example: `app.webBookmark.refetchMeta(mediaId, { thumbWidth: 640, thumbHeight: 360 })
// Pass the name and thumbnail the adapter already knows
app.webBookmark.refetchMeta(mediaId, { title: data.title, thumbnailUrl: data.thumbnail_url })`,
    },

    // app.source / app.config
    'app.source.list()': {
      summary: 'Returns the list of registered sources. `relative_root` is the relative path from the top of the storage (drive or share) to the source\'s folder (empty if the source is the top of the storage). A folder\'s `storagePath` is `<relative_root>\\<path inside the source>`.',
    },
    'app.source.folderList(libraryId?)': {
      summary: 'Returns the list of folders under a source. It reads every file in the source, so use it to build the whole tree (do not call it on every move).',
    },
    'app.source.childFolders({ libraryId, storagePath? })': {
      summary: 'Returns only the folders directly inside a folder, sorted by name (directly inside the source if `storagePath` is omitted). It looks up the index once per child folder, regardless of how much is underneath. Folders are counted the same way as in `folderList`. `hasChildren` tells whether the folder contains further folders (so a tree can show whether it can be expanded before opening it).',
      returns: '{ libraryId, name, relPath, storagePath, hasChildren }[]',
    },
    'app.source.searchFolders({ query, libraryIds?, limit? })': {
      summary: 'Finds folders by name. Returns the folders whose names contain **all** the words of `query` split by spaces (letter case is ignored; no words means an empty result). Omit `libraryIds` to search every source. `limit` defaults to 50 (max 500); when the result is cut, `truncated` is `true`. Sorted by: names starting with the first word, then shallower folders, then natural name order. Intermediate folders that contain only subfolders are included. Sources themselves (the roots) are not. It is based on `folderList`, so the time it takes grows with the number of files in the sources.',
      example: `const { items } = app.source.searchFolders({ query: '2024 trip', limit: 20 })`,
    },
    'app.source.scan({ libraryId, folder? })': {
      summary: 'Checks a source, or a folder inside a source (`folder` is a `storagePath` from `folderList`), again. It starts in the background and returns right away; the app shows the progress and completion in notifications. When it finishes, `library-changed` and `library-scan-completed` (with `folder` in the payload) arrive. For a single folder, everything is checked without using the NAS mtime trust mode.',
    },
    'app.config.getSpriteAutoGenerate()': {
      summary: 'Returns the "Auto-generate sprites" setting.',
    },
    'app.config.getContactSheetAutoGenerate()': {
      summary: 'Returns the "Auto-generate contact sheets" setting.',
    },

    // app.i18n
    'app.i18n.registerLocale(locale, messages, { label? })': {
      summary: 'Registers translation messages. If you declare `locales` in the manifest, they are loaded automatically.',
      example: `app.i18n.registerLocale('en', { menu: { suggest: 'Suggest tags with AI...' } })`,
    },
    'app.i18n.t(key)': {
      summary: 'Returns the translated string for the current language.',
    },
    'app.i18n.locale()': {
      summary: 'Returns the current language (`ja` / `en`). Detect changes with the `locale-changed` hook.',
    },

    // app.viewer
    'app.viewer.getSettings()': {
      summary: 'Returns, from the settings of the built-in viewer, the default for two-page spreads and the reading direction for archives. Use them as the defaults when your extension lets people read archives on its own screen.',
    },

    // app.timer
    'app.timer.after(ms, meta?)': {
      summary: 'After `ms` milliseconds, sends the `timer` hook (`{ id, meta }`) only to the calling extension. JS extensions have no `setTimeout`, so use this to "look again a little later", for example while waiting for a download or re-checking progress. `ms` is an integer from 100 to 3,600,000 (values out of range or with decimals throw). `meta` is attached to the notification as is (JSON). An extension can have up to 64 timers waiting at once (beyond that, an exception starting with `timer_limit` is thrown). Add `timer` to the manifest `hooks`. When the extension is disabled or removed, its JS is reloaded, or the app quits, waiting timers are discarded and never arrive.',
    },
    'app.timer.cancel(id)': {
      summary: 'Stops a waiting timer. Returns `false` for another extension\'s timer or a timer that has already fired.',
      returns: 'boolean (true if stopped)',
    },

    // app.runtime
    'app.runtime.isWorker()': {
      summary: 'Returns `true` when running in the worker thread (a second runtime of the same script that handles the hooks listed in the manifest `workerHooks`). The script runs from the top in the worker thread as well, so use this to skip things that should happen only once (such as registering menus and panels).',
    },

    // app.meta
    'app.meta.extractImage(mediaId) / extractVideo(mediaId)': {
      summary: 'Legacy API. Use `app.image.readExif` + `saveDetail`, or `app.ffmpeg.exec` + `saveVideoDetail` instead.',
      example: `// Deprecated`,
    },
  },

  hookCategories: {
    'アプリ': 'App',
    '取り込み': 'Import',
    'メディア': 'Media',
    'タグ': 'Tags',
    'UI': 'UI',
    'ビューアー': 'Viewer',
    'ライブラリ': 'Library',
    'サムネイル': 'Thumbnails',
    'Web ブックマーク': 'Web bookmarks',
    'Extension': 'Extension',
  },

  hooks: {
    'app-started': { summary: 'Fires at startup, and right after the extension is enabled or installed. The starting point for initialization.' },
    'app-quit': { summary: 'When the app quits. For saving and cleanup (waits up to 5 seconds).' },
    'media-indexed': { summary: 'When new media is registered. The starting point for metadata extraction extensions.' },
    'media-import-tag': { summary: 'The tagging phase during import (scan path only).', returns: 'Return { tags: [...] } and the core assigns them' },
    'media-updated': { summary: 'When the rating, memo, or view history changes. When many items are selected in the list and rated, the core works through them in batches of up to 1,000 and the hook arrives once per batch. For one item the payload has `mediaId`; for two or more it has `mediaIds` (and no `mediaId`), so read both, as in `payload.mediaIds ?? [payload.mediaId]`.', payload: '{ mediaId, changed: string[], ... } (for a batch rating, mediaIds: string[] instead of mediaId)' },
    'media-deleted': { summary: 'After media is deleted. Use it to clean up caches.' },
    'media-moved': { summary: 'After a file is moved or renamed. It also arrives when `app.media.replaceFile` changes the extension.' },
    'tag-assign-pre': { summary: 'Right before a tag is assigned. Can be stopped by an ignore list, for example. When many items are selected in the list and tagged, the core works through them in batches of up to 1,000 and the hook arrives once per batch. For one item the payload has `mediaId`; for two or more it has `mediaIds` (and no `mediaId`). Returning `false` keeps the tag off every item in that batch.', payload: '{ mediaId, tagId, tagName, source, assignedBy } (for batch tagging, mediaIds: string[] instead of mediaId)', returns: 'Return false to reject the assignment' },
    'tag-list-filter': { summary: 'Modifies the list of tag candidates.', returns: 'Return { candidates } to replace the candidates' },
    'selection-changed': { summary: 'When the selection in the list changes.' },
    'media-focused': { summary: 'When focus moves to a single item in the right panel or the viewer. The starting point for drawing preview overlays.' },
    'metadata-panel': { summary: 'Fires every time the right panel or the detail panel of the viewer fetches the information of a media item (also for `api.media.getMetadata` in a skin). Build views that can be recreated from saved data here and return them, instead of saving them per media item with `app.metadata.set`. Sent to all subscribed extensions at once; the core waits up to 3 seconds in total. It runs on every open, so do not read files or make network requests.', returns: 'Return { html } or { fields: [{ key, value, isHtml? }] } to show it in your section; null if there is nothing to show' },
    'panel-action': { summary: 'Interaction with `[data-action]` in side panel HTML, and items chosen from a `data-context-menu` menu. `dataset` is every `data-*` of the clicked element (camelCase).' },
    'preview-action': { summary: 'Interaction with `[data-action]` in right panel HTML (setPreview / ext_panels).' },
    'modal-action': { summary: 'Interaction with `[data-action]` in modal HTML.' },
    'modal-closed': { summary: 'When the user closes a page modal opened with `app.ui.showModal({ page })` (delivered only to the extension that opened it). `reason` is `backdrop` (a click on the backdrop), `close-button` (✕), or `escape` (Esc). It does not arrive when the modal is closed with `app.ui.closeModal()` / `wcPage.close()`, or for HTML modals. Use it to clean up on the side that is waiting for a result from a picker-style modal.' },
    'viewer-open': { summary: 'Right before the viewer opens. Use it to replace the built-in viewer with your own.', returns: 'Return false to keep the built-in viewer from opening' },
    'viewer-opened': { summary: 'When media is opened in the viewer.' },
    'library-added': { summary: 'When a source is registered.' },
    'library-removed': { summary: 'When a source is removed.' },
    'library-scan-completed': { summary: 'After a scan completes. For a folder scan (`folder` in `app.source.scan`), `folder` is set.' },
    'library-changed': { summary: 'A combined change notification for additions, removals, completed scans, and changes picked up by file watching. Reordering sources (dragging in Settings → Sources) sends it with `reason: "sources-reordered"` (nothing else changes, so rereading `app.source.list()` is enough).' },
    'thumb-generated': { summary: 'When a thumbnail is generated. The starting point for follow-up generation.' },
    'sprite-video:generate': { summary: 'When the sprite queue requests generation. On failure, return `{ ok: false, error, code }` (`code` is the reason code shown in the Errors tab of the queue monitor, in the display language; if omitted, the core derives it from `error`).' },
    'contact-sheet:generate': { summary: 'When the contact sheet queue requests generation. Report failures the same way as `sprite-video:generate`.' },
    'contact-sheet:generated': { summary: 'When the contact sheet queue has finished one item (the queue moves on without waiting). An extension that generates in the worker thread (the manifest `workerHooks`) uses it to redraw the result from its main thread.' },
    'web-bookmark:registered': { summary: 'Right after a web bookmark is registered. The starting point for fetching site-specific information.' },
    'web-bookmark:thumbnail-fallback': { summary: 'When no OGP image is available, return candidate thumbnail URLs.' },
    'web-bookmark:title': { summary: 'Lets an adapter decide a bookmark\'s name (a collecting hook). Called from the registration dialog and from `app.webBookmark.refetchMeta` (when `opts.title` was not passed). `pageTitle` is the page\'s name after the `titlePatterns` of `registerSite` have been applied. Return the correct name for a URL of your site, and `null` for any other URL. The first name returned is used; if no adapter returns one, the page\'s name stays. An adapter that calls `refetchMeta` itself should pass the name in `opts.title` instead of relying on this hook (while it is making the call it cannot answer the hook, so the call would be kept waiting).' },
    'settings-changed': { summary: 'When your settings are saved (delivered only to you).' },
    'ffmpeg-job-progress': { summary: 'Progress of an ffmpeg job running in the background from `app.ffmpeg.start` (delivered only to the extension that started it; at most once per second). `progressPct` is 0–1 only when `durationMs` was given; otherwise null.' },
    'ffmpeg-job-done': { summary: 'When an ffmpeg job from `app.ffmpeg.start` finishes, is stopped, or fails (delivered only to the extension that started it). `error` is the tail of standard error (`"canceled"` when stopped). It arrives after the progress notifications.' },
    timer: { summary: 'When the time requested with `app.timer.after(ms, meta?)` comes (delivered only to the extension that requested it). `meta` is the value passed at the time of the request. Timers that were waiting when the extension was disabled or removed, its JS was reloaded, or the app quit are discarded and never arrive.' },
    'locale-changed': { summary: 'When the display language changes.' },
  },
}
