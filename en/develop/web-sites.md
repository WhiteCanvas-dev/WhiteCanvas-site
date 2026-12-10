# Supporting a Website

Web bookmarks (the feature that registers a URL as media) accept URLs from any site. Adding a per-site **adapter** extension lets bookmarks from that site do the following.

| What you get | Mechanism |
|--------------|-----------|
| Show the site's logo (a badge) at the top right of the thumbnail | [`app.webBookmark.registerSite`](/en/reference/api#app-webbookmark-registersite) |
| Treat the bookmark as a video in the viewer | The `_web_content_type` metadata |
| Filter by `site:<site name>` in the search bar | `searchFilters` in the manifest + the `site` metadata |
| Add extra information such as the uploader | [`app.metadata.set`](/en/reference/api#app-metadata-set) (plus `app.http.get` to fetch pages) |
| Offer thumbnail candidates when there is no OGP image | The [`web-bookmark:thumbnail-fallback`](/en/reference/hooks#hook-web-bookmark-thumbnail-fallback) hook |
| Give the bookmark the correct name | `titlePatterns` of `registerSite` / the [`web-bookmark:title`](/en/reference/hooks#hook-web-bookmark-title) hook ([Deciding the bookmark's name](#title)) |

The official adapters (YouTube, Niconico, Vimeo) are built exactly as described on this page.

## The rules {#rules}

To make your site filterable with `site:`, every adapter writes the following.

| Item | Value |
|------|-------|
| `token` in `searchFilters` | `site` |
| `key` in `searchFilters` | `site` |
| `valueSource` in `searchFilters` | `"siteBadges"` |
| Value of the `site` metadata | Exactly the `name` passed to `registerSite` (the badge name) |

Why:

- **So there is one shared `site:` filter.** When several extensions declare the same `token`, searching for `site:` matches values written by any of them. The search suggestions also show a single `site:` entry, listing the extensions that declare it.
- **Use `site` as the `key`.** A different `key` still installs and still matches in search. But writing to the same key in every adapter makes the values easy to find for other extensions and for later migrations. The core doesn't enforce this; it is a convention the official adapters follow.
- **Value suggestions come from badge names.** With `valueSource: "siteBadges"`, the value suggestions for `site:` are the names of sites registered with `registerSite`. Registered sites are listed even if the library has no bookmarks for them yet. If the metadata value differs from the badge name, picking the suggestion finds nothing.

## A minimal example

An adapter for a fictional "Example Video" site, covering video pages on `example.com`. It is built almost the same way as the official niconico.adapter.

```text
example-video.adapter/
├── manifest.json
├── plugins/
│   └── main.js
└── locales/
    ├── ja.json
    └── en.json
```

```json
{
  "id": "example-video.adapter",
  "name": "Example Video Adapter",
  "description": "Adds the site badge and site: to Example Video URLs registered as web bookmarks.",
  "author": "Your Name",
  "version": "0.1.0",
  "minAppVersion": "0.1.0",
  "permissions": ["metadata:write"],
  "hooks": ["app-started", "web-bookmark:registered"],
  "entry": "plugins/main.js",
  "dependsOn": ["web-bookmark"],
  "group": "web-bookmark",
  "locales": { "ja": "locales/ja.json", "en": "locales/en.json" },
  "searchFilters": [
    { "token": "site", "key": "site", "label": "Site", "labelKey": "exampleVideo.searchFilters.site.label", "valueSource": "siteBadges" }
  ]
}
```

```js
// plugins/main.js
var SITE_NAME = 'Example Video';   // The badge name. Use the same string as the site: value

var ICON = '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">'
  + '<rect width="24" height="24" rx="4" fill="#2b6cb0"/>'
  + '<path d="M9.5 7.5v9l7-4.5z" fill="#fff"/>'
  + '</svg>';

app.hooks.register('app-started', function () {
  app.webBookmark.registerSite({ pattern: 'example.com', name: SITE_NAME, svgIcon: ICON });
});

app.hooks.register('web-bookmark:registered', function (payload) {
  // Called for every bookmark, so do nothing unless the URL is ours
  if (!/example\.com\/videos\//.test(payload.sourceUrl || '')) return;
  app.metadata.set(payload.mediaId, '_web_content_type', 'video');
  app.metadata.set(payload.mediaId, 'site', SITE_NAME);
});
```

```json
{
  "exampleVideo.searchFilters.site.label": "サイト"
}
```

```json
{
  "exampleVideo.searchFilters.site.label": "Site"
}
```

After installing it, register `https://example.com/videos/123` as a web bookmark. The thumbnail gets the badge, and `site:Example%20Video` in the search bar finds it (write spaces in values as `%20`).

## The manifest

| Field | Value |
|-------|-------|
| `permissions` | `metadata:write` is required (for `app.metadata.set`). Add others for the APIs you use (table below) |
| `hooks` | `app-started` and `web-bookmark:registered`. Add `web-bookmark:thumbnail-fallback` if you offer thumbnail candidates, and `web-bookmark:title` if you decide the name |
| `dependsOn` | `["web-bookmark"]`. Web bookmarks are provided by the `web-bookmark` core extension, and the extension list shows your adapter as its child |
| `group` | Optional. The official adapters use `"web-bookmark"` |
| `searchFilters` | The `site` entry ([the rules](#rules)). Put a `labelKey` next to `label` to show the suggestion name in the display language ([Localization](/en/develop/i18n#manifest-text)) |

| Permission | When you need it |
|------------|------------------|
| `metadata:write` | `app.metadata.set` (`_web_content_type`, `site`, and extra information such as the uploader) |
| `http:get` | Fetching pages or APIs with `app.http.get` |
| `media:write` | Using `app.media.setDuration` (video length) or `app.webBookmark.refetchMeta` (re-fetching the thumbnail) |
| `search:write` | Adding text to full-text search with `app.extSearchText.add` |

`app.webBookmark.registerSite` needs no permission.

## Registering the badge

Call `app.webBookmark.registerSite({ pattern, name, svgIcon })` in `app-started`.

- `pattern` is a string contained in the URL (a substring match, not a regular expression). For a site with several domains, register each one (for example, `youtube.com` and `youtu.be`).
- When a URL matches the `pattern` of several sites, the site with **the longest `pattern`** wins (for both the badge and `titlePatterns`). For example, if both `nicovideo.jp` and `anime.nicovideo.jp` are registered, a URL on `anime.nicovideo.jp` belongs to the latter. This lets a separate adapter handle just part of a domain.
- `name` is the site's name. It is also what appears in the value suggestions for `site:`.
- `svgIcon` is the inline SVG shown as the badge. Nothing is registered if `pattern` or `svgIcon` is empty.
- Registrations are lost when the app closes. Register them in `app-started` every time (`app-started` fires at startup, and also right after your extension is installed or enabled).

## Writing information on registration

When a web bookmark is registered, the [`web-bookmark:registered`](/en/reference/hooks#hook-web-bookmark-registered) hook fires with `{ mediaId, sourceUrl }`. It reaches **every adapter, for every bookmark**, so check the URL first and return right away if it isn't your site.

For your site, write these values.

| Key | Value | Effect |
|-----|-------|--------|
| `_web_content_type` | `'video'` or `'image'` | How the viewer treats it (video / image). Without it, the viewer guesses: an image file URL is an image, anything else a video |
| `site` | The badge name (`SITE_NAME`) | Makes it findable with `site:<name>` |

### Adding information

You can also fetch information from the site's API or pages and save it as metadata. The official youtube.adapter gets the uploader and title from oEmbed, and the description, view count, upload date, and video length from the page.

```js
// manifest: "permissions": ["metadata:write", "http:get"]
try {
  var res = app.http.get('https://example.com/oembed?url=' + encodeURIComponent(payload.sourceUrl));
  if (res.ok) {
    var data = JSON.parse(res.body);
    if (data.author_name) app.metadata.set(payload.mediaId, 'author', data.author_name);
  }
} catch (e) {
  // The bookmark is already registered even if this fails, so just log it
  console.error('[example-video.adapter] ' + e.message);
}
```

- Values you write appear in the right panel as your extension's information. Use English keys (such as `author`) and give them display names with [`metadataLabels`](/en/reference/manifest#metadatalabels) in the manifest (a translation key makes them follow the app's language).
- To filter by a value, declare a `token` for it in `searchFilters`. If you declare a `token` another extension already uses (for example, youtube.adapter's `author:`), search matches values from both. For values that mean the same thing, such as the uploader, sharing the `token` lets users search all sites with one syntax.
- The `type:has_video` filter (used by video skins and others) only includes web bookmarks whose video length is known. If you know the length, write it with `app.media.setDuration(mediaId, seconds)` (permission `media:write`).
- Register text for full-text search with `app.extSearchText.add(mediaId, text)` (permission `search:write`).
- Write numbers such as view counts as plain numbers. Give them a look such as "450M views" with `format` and `value` in `metadataLabels` ([Showing it in the right panel](/en/develop/data-storage#right-panel)).
- Skins can also read the badge you registered with `api.webBookmark.getSiteBadge(mediaId)` (it appears automatically on `<media-grid>` cells).

## Refreshing the information {#refresh}

It's kind to let users refresh what you fetched at registration (view counts, title details, the thumbnail, and so on). A refresh can come from three places, so put the fetching in one function and call it from all three.

| Trigger | Hook you receive | Notes |
|---|---|---|
| Registration | `web-bookmark:registered` | The URL is in `payload.sourceUrl` |
| "Refresh Metadata" in the right-click menu | `media-indexed` (`mediaType: 'web_bookmark'`) | The core web-bookmark extension refreshes the title and thumbnail. For web bookmarks it doesn't fire during scans |
| A button in the right panel (optional) | `preview-action` | When you put a `data-action` element in your section. `payload.mediaId` is the media whose section was clicked |

`media-indexed` and `preview-action` don't carry the URL, so get it with `app.media.get(mediaId).source_url` and check that it's your site (permission `media:read`).

```js
// manifest: "hooks": ["web-bookmark:registered", "media-indexed", "preview-action"]
function isMine(url) { return /example\.com\/videos\/\d+/.test(url || ''); }

function fetchDetails(mediaId, url) {
  // Same as "Adding information". Write the button here too
  app.metadata.set(mediaId, 'refresh',
    '<button type="button" class="ex-refresh" data-action="refresh">'
    + '<span class="ex-refresh__ja">情報を取り直す</span><span class="ex-refresh__en">Refresh info</span></button>',
    { isHtml: true });
}

app.hooks.register('web-bookmark:registered', function (payload) {
  if (isMine(payload.sourceUrl)) fetchDetails(payload.mediaId, payload.sourceUrl);
});
app.hooks.register('media-indexed', function (payload) {
  if (payload.mediaType !== 'web_bookmark') return;
  var item = app.media.get(payload.mediaId);
  if (item && isMine(item.source_url)) fetchDetails(payload.mediaId, item.source_url);
});
app.hooks.register('preview-action', function (payload) {
  if (payload.extensionId !== 'example-video.adapter' || payload.action !== 'refresh') return;
  var item = app.media.get(payload.mediaId);
  if (!item || !isMine(item.source_url)) return;
  fetchDetails(payload.mediaId, item.source_url);
  app.webBookmark.refetchMeta(payload.mediaId);   // the button also refreshes the title and thumbnail
});
```

- The adapter decides what to refresh. The same shape works for a site whose view count changes and for a site where you only want clean title details and a thumbnail.
- The button is optional. If you add one, put the text in for each language and pick one with CSS `:lang()` (see [Showing it in the right panel](/en/develop/data-storage#right-panel)). Style it in your `panelStyle` CSS.
- When your hook finishes, the app reloads the right panel, so the new values show up right away.
- The official youtube.adapter, niconico.adapter, and vimeo.adapter follow this shape.

## Offering thumbnail candidates

A bookmark's thumbnail normally comes from the page's OGP image. For sites with no OGP image, or one that is too small, return candidate image URLs from the [`web-bookmark:thumbnail-fallback`](/en/reference/hooks#hook-web-bookmark-thumbnail-fallback) hook. The core tries them in order and uses the first one it can download.

```js
app.hooks.register('web-bookmark:thumbnail-fallback', function (payload) {
  var m = /example\.com\/videos\/(\d+)/.exec(payload.sourceUrl || '');
  if (!m) return null;   // Not our site
  return {
    candidates: [
      'https://img.example.com/videos/' + m[1] + '/large.jpg',
      'https://img.example.com/videos/' + m[1] + '/small.jpg',
    ],
  };
});
```

## Deciding the bookmark's name {#title}

A bookmark's name normally comes from the page's name (`og:title`, or `<title>` if there is none). On some sites, decoration or other text gets mixed into it. There are two ways to fix that.

| Fix | Good for |
|-----|----------|
| `titlePatterns` of `registerSite` | Sites that put fixed decoration before or after the name ("… \| Site name" and the like), which a regular expression can cut out |
| The [`web-bookmark:title`](/en/reference/hooks#hook-web-bookmark-title) hook | Sites where text other than decoration is mixed in and a regular expression can't cut it out. Return the correct name you know from an API or the like |

`titlePatterns` is an array of regular expressions (Rust regex syntax). When the name of a bookmark whose URL contains `pattern` is taken from the page, the first capture group of the first pattern that matches becomes the name.

```js
app.webBookmark.registerSite({
  pattern: 'example.com',
  name: 'Example Video',
  svgIcon: '<svg viewBox="0 0 24 24">…</svg>',
  titlePatterns: ['^(.+?) \\| Example Video$'],   // "Title | Example Video" → "Title"
});
```

`web-bookmark:title` is a hook whose return values the core collects. The payload is `{ sourceUrl, pageTitle }`, where `pageTitle` is the page's name after `titlePatterns` have been applied. Return `{ title }` for a URL of your site, and `null` otherwise. The first name returned is used; if no adapter returns one, the page's name stays.

```js
// manifest: "hooks": ["web-bookmark:title"]
app.hooks.register('web-bookmark:title', function (payload) {
  if (!isMine(payload.sourceUrl)) return null;      // null if it isn't your site
  var data = loadDetails(payload.sourceUrl);        // from the site's API or the like (permission http:get)
  return data && data.title ? { title: data.title } : null;
});
```

- This hook is called from the registration dialog and from `app.webBookmark.refetchMeta` (when `opts.title` was not passed). The core waits up to 5 seconds.
- **When your adapter calls `refetchMeta` itself, pass the name in `opts.title` instead of relying on the hook.** While it is making the call, the adapter can't answer the hook, so the call would be kept waiting. The same goes for the thumbnail: pass an image URL you already know in `opts.thumbnailUrl`.

```js
app.hooks.register('web-bookmark:registered', function (payload) {
  if (!isMine(payload.sourceUrl)) return;
  var data = loadDetails(payload.sourceUrl);
  var opts = {};
  if (data && data.title) opts.title = data.title;
  if (data && data.thumbnailUrl) opts.thumbnailUrl = data.thumbnailUrl;
  app.webBookmark.refetchMeta(payload.mediaId, opts);   // permission media:write
});
```

- Reference implementation: the official `vimeo.adapter` (the name of a channel page has the channel name mixed in, so it returns the title from oEmbed).

## Things to know

- **Only bookmarks registered after installation get values automatically.** Bookmarks registered before your adapter was installed never receive `web-bookmark:registered`. If you follow the shape in [Refreshing the information](#refresh) (also handling `media-indexed`), `site` and other values are added when the user chooses "Refresh Metadata" in the right-click menu. The badge is chosen from the URL, so existing bookmarks do show it.
- Uninstalling the extension deletes all the metadata it wrote, including `site`.

## The official adapters

| Extension | Repository | Worth reading for |
|-----------|------------|-------------------|
| `niconico.adapter` | [WhiteCanvas-ext-niconico.adapter](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-niconico.adapter) | The minimal setup. Two domains (`nicovideo.jp`, `nico.ms`) |
| `vimeo.adapter` | [WhiteCanvas-ext-vimeo.adapter](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-vimeo.adapter) | The minimal setup |
| `youtube.adapter` | [WhiteCanvas-ext-youtube.adapter](https://github.com/WhiteCanvas-dev/WhiteCanvas-ext-youtube.adapter) | Information from oEmbed and the page, `author:`, video length, full-text search, `web-bookmark:thumbnail-fallback`, settings |

## Related pages

- [Storing Data](/en/develop/data-storage): metadata and `searchFilters`
- [Localization](/en/develop/i18n): `labelKey` and `locales`
- [manifest.json reference](/en/reference/manifest#searchfilters): `searchFilters`
- [JS API](/en/reference/api#app-webbookmark-registersite): `app.webBookmark`
- [Hooks](/en/reference/hooks#hook-web-bookmark-registered): `web-bookmark:registered` / `web-bookmark:thumbnail-fallback` / `web-bookmark:title`
