# Processing Video and Images

This page collects the APIs for extensions that read media files to make something (generating thumbnails or previews, converting formats, finding duplicates, and so on). JS extensions can't read or write files directly, so the core provides an entry point for each purpose.

For the arguments and return values of each API, see the [JS API](/en/reference/api).

## Choosing an API {#overview}

| What you want to do | API | Permission |
|---------------------|-----|------------|
| Find where the file is | `app.media.getFilePath(mediaId)` → `{ path }` | `media:read` |
| Read an image's size, format, and EXIF | [`app.image.readExif`](#image) | `media:read` |
| Read a video's length and codec | [`app.ffmpeg.exec` (ffprobe)](#ffmpeg-exec) | `ffmpeg:exec` |
| Read just a little of a file, such as its start | [`app.media.readBytes`](#read-bytes) | `media:read` |
| Extract frames from a video, or other short work | [`app.ffmpeg.exec`](#ffmpeg-exec) | `ffmpeg:exec` |
| Run a conversion that takes minutes | [`app.ffmpeg.start`](#ffmpeg-start) | `ffmpeg:exec` |
| Store the files you make | The [cache folder](/en/develop/data-storage#cache-dir) (`app.thumb.getFrameDir`) | `thumb:write` |
| Replace the original with a converted file, or put it next to it | [`app.media.replaceFile` / `saveCopyAs`](#replace) | `media:replace` |
| Find and delete files with the same content | [`app.media.groupBy` / `computeHash` / `delete`](#hash) | `media:read` / `media:delete` |
| Read what's inside an archive | [`app.archive.*`](#archive) | `archive:read` |

Hand your own CPU-heavy processing (inference, decoding a custom format, ...) to the [Native Runtime](/en/develop/runtimes#native-runtime) rather than JS.

## Calling ffmpeg (`app.ffmpeg.exec`) {#ffmpeg-exec}

`app.ffmpeg.exec(args, options?)` runs the ffmpeg (or ffprobe) bundled with the app, **waits for it to finish**, and returns `{ stdout, stderr, exit_code }`.

| `options` | Default | Meaning |
|-----------|---------|---------|
| `binary` | `'ffmpeg'` | `'ffprobe'` runs ffprobe |
| `timeout_ms` | `60000` | When exceeded, the process is stopped and an exception is thrown |
| `useGpu` | `false` | Adds the GPU method and thread count the user configured to video decoding. Retries on the CPU if that fails |

```js
// manifest: "permissions": ["media:read", "ffmpeg:exec"]

// Read a video's information with ffprobe
var file = app.media.getFilePath(mediaId);
var probe = app.ffmpeg.exec(
  ['-v', 'quiet', '-print_format', 'json', '-show_streams', '-show_format', file.path],
  { binary: 'ffprobe' }
);
if (probe && probe.exit_code === 0) {
  var info = JSON.parse(probe.stdout);   // info.streams / info.format
}
```

```js
// manifest: "permissions": ["media:read", "ffmpeg:exec", "thumb:write"]

// Extract one frame at 5 seconds into your own cache folder
var file = app.media.getFilePath(mediaId);
var dir = app.thumb.getFrameDir(mediaId).path;
app.ffmpeg.exec(
  ['-y', '-ss', '5.0', '-i', file.path, '-vframes', '1', '-vf', 'scale=480:-1', '-q:v', '80', dir + '/001.webp'],
  { useGpu: true }
);
if (!app.thumb.fileExists(mediaId, '001.webp')) {
  // Couldn't make it (see "Checking that it worked" below)
}
```

- **Output can go only inside the library or the cache folder.** Normally you write to the folder from `app.thumb.getFrameDir(mediaId)`.
- **Add `useGpu: true` to calls that decode video.** They then follow the generation load the user set in Settings → Performance (the GPU method and the number of ffmpeg threads). It has no effect on ffprobe or on work that doesn't decode video.
- ffmpeg and ffprobe processes run at a lower priority if the user has set one.
- While it runs, your extension's other hooks wait. For generation that calls it many times in a row, consider moving it to a [worker thread](/en/develop/runtimes#worker-hooks).

### Checking that it worked {#ffmpeg-check}

**Don't judge ffmpeg's success by the exit code alone.** With videos whose index is broken, for example, it can exit with 0 having written not a single frame, leaving only an empty file.

- Check the file you wrote with `app.thumb.fileExists(mediaId, filename)`. **An empty (0-byte) file returns `false`.**
- Putting `-ss` before `-i` seeks quickly using the index, but can fail on videos with a broken index. If it fails, retry with `-ss` after `-i` (reading forward), or with the first frame.
- A timeout becomes an exception. Some videos, such as fragmented ones, take more than 10 seconds just to open.

## Running long work in the background (`app.ffmpeg.start`) {#ffmpeg-start}

Using `exec` for a conversion that takes minutes or tens of minutes stops your extension the whole time, and you can't show progress. `app.ffmpeg.start(args, options?)` **starts ffmpeg in the background and returns `{ jobId }` right away**. Progress and completion arrive through hooks.

| `options` | Default | Meaning |
|-----------|---------|---------|
| `durationMs` | — | The length of the input. Pass it to get a fraction (`progressPct`) in the progress |
| `limitThreads` | `true` | Adds the thread count from the user's settings (`-threads N`) |
| `meta` | — | A value attached as is to the progress and completion hooks (which media item the work is for, and so on) |

```js
// manifest: "permissions": ["media:read", "ffmpeg:exec", "thumb:write"],
//           "hooks": ["ffmpeg-job-progress", "ffmpeg-job-done"]
var OUT_NAME = 'converted.mp4';
var running = null;   // { mediaId, jobId }

function startConvert(mediaId, durationMs) {
  var src = app.media.getFilePath(mediaId).path;
  var out = app.thumb.getFrameDir(mediaId).path + '\\' + OUT_NAME;
  var args = ['-y', '-i', src, '-c:v', 'copy', '-c:a', 'aac', '-movflags', '+faststart', out];
  var r = app.ffmpeg.start(args, { durationMs: durationMs, meta: { mediaId: mediaId } });
  running = { mediaId: mediaId, jobId: r.jobId };
  app.notify.post({ id: 'convert', type: 'progress', title: app.i18n.t('myExt.converting'), progress: { current: 0, total: 100 } });
}

app.hooks.register('ffmpeg-job-progress', function (p) {
  if (!running || p.jobId !== running.jobId) return;
  if (typeof p.progressPct === 'number') {
    app.notify.update('convert', { progress: { current: Math.round(p.progressPct * 100), total: 100 } });
  }
});

app.hooks.register('ffmpeg-job-done', function (p) {
  if (!running || p.jobId !== running.jobId) return;
  var mediaId = running.mediaId;
  running = null;
  if (p.ok && app.thumb.fileExists(mediaId, OUT_NAME)) {
    app.notify.update('convert', { type: 'success', title: app.i18n.t('myExt.converted'), progress: null });
  } else {
    app.thumb.removeFile(mediaId, OUT_NAME);          // Discard the half-written file
    if (p.canceled) app.notify.dismiss('convert');
    else app.notify.update('convert', { type: 'error', title: app.i18n.t('myExt.failed'), errorDetail: p.error, progress: null });
  }
});
```

- Progress arrives as `ffmpeg-job-progress` (`{ jobId, outTimeMs, progressPct, speed, meta }`, at most once per second), and completion as `ffmpeg-job-done` (`{ jobId, ok, canceled, exitCode, error, meta }`). Both arrive **only for the extension that started the job**.
- To stop a job, call `app.ffmpeg.cancel(jobId)` (`true` if it stopped). `ffmpeg-job-done` then arrives with `canceled: true`. `app.ffmpeg.running()` returns the IDs of running jobs.
- When the extension is disabled or removed, or the app quits, running jobs are stopped. JS variables (`running` above) are lost, so **write any state you need to continue to `app.storage`** and read it back in `app-started`.
- The restrictions on output are the same as for `exec`. Unlike `exec`, GPU decoding isn't added automatically (a long conversion can't be redone on the CPU if it fails partway). Choose the method in the arguments.

### Passing frames to your native part (named pipes) {#ffmpeg-pipe}

`exec` and `start` can use **the calling extension's own named pipes**, `\\.\pipe\wc-<extension ID>~<name>`, for input and output. When ffmpeg decodes frames, your native part (in a hybrid extension) processes them, and ffmpeg encodes them again, the frames can be passed along without writing them to disk (standard output is used for progress, so it can't be used for this).

```js
// The native part creates the pipe and waits first; the JS passes it to ffmpeg
var raw = '\\\\.\\pipe\\wc-my-ext~frames-in';   // when your ID is my-ext
app.ffmpeg.start(['-i', src, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-y', raw], { meta: { mediaId: mediaId } });
```

- The name is 1–64 characters of `[A-Za-z0-9_-]`. The ID and the name are separated by `~`.
- Another extension's pipes are refused. Extensions whose ID contains anything other than letters, digits, `.`, `_` and `-` can't use pipes.
- The native part creates the pipe. Create it so that only the current user can connect.

### Choosing an H.264 encoder {#h264-encoders}

The bundled ffmpeg doesn't include a software H.264 encoder (x264). When re-encoding, check which encoders work on that PC with `app.ffmpeg.h264Encoders(options?)`.

```js
var found = app.ffmpeg.h264Encoders();   // { available: ['h264_nvenc', 'h264_mf'], checkedAt }
var encoder = found.available[0];        // In order of preference (GPU first). An empty array if there are none
```

| Name | What it is | ffmpeg arguments |
|------|------------|------------------|
| `h264_nvenc` | NVIDIA GPU | `-c:v h264_nvenc` |
| `h264_amf` | AMD GPU | `-c:v h264_amf` |
| `h264_mf_hw` | Media Foundation (GPU) | `-c:v h264_mf -hw_encoding 1` |
| `h264_mf` | Media Foundation (CPU) | `-c:v h264_mf` |

- The core checks by actually encoding a little, and remembers the result (later calls return right away). `{ force: true }` checks again.
- How to turn quality settings into each encoder's arguments is up to the extension.

## Reading images {#image}

| API | Meaning |
|-----|---------|
| `app.image.readExif(mediaId)` | `{ width, height, format, colorSpace, hasAlpha, bitDepth, exif }`. **It reads only the file's header and EXIF**, without decoding pixels, so it's fast. The format is decided by the content, not the file extension |
| `app.aiMeta.readChunk(mediaId, keyword)` | Returns a PNG text chunk (`parameters`, `prompt`, ...) as a string. Reading the same file repeatedly reads it from disk only once, so it's fine to call it per keyword |
| `app.image.resized(mediaId, maxEdge?, { inline? })` | Turns the image into something a browser can show and returns its path (below) |

`app.image.resized` is the entry point for extensions that serve images themselves (Native code returning them over HTTP, for example).

- For jpg, png, gif, webp, bmp, and avif whose long edge is within `maxEdge` (256–16384), it returns **the original file's path**. Otherwise (tiff and the like, or larger than `maxEdge`), it makes a shrunk WebP and returns its path. Omit `maxEdge` to convert only the format.
- The return value is `{ path, data?, mime, width, height, resized }`. Images inside archives work too.
- With `inline: true`, archive contents that don't need shrinking aren't written to a file but returned as `data` (base64), with `path` empty. This keeps full-size copies from piling up in the cache.
- What it makes goes in the core's cache, and the oldest are deleted once the total exceeds 1 GB. Don't remember the path; call it each time you need it.

The thumbnail file itself is available from `app.thumb.getPath(mediaId, size?)` (`size` is `'s'` or `'l'`; returns `{ path, exists }`).

## Reading a little of a file (`app.media.readBytes`) {#read-bytes}

`app.media.readBytes(mediaId, offset, length, opts?)` reads part of a media file. It's meant for inspecting a file's header (mp4 boxes, a custom format's signature, ...); **don't use it to read whole files**.

```js
// manifest: "permissions": ["media:read"]
var r = app.media.readBytes(mediaId, 0, 16, { encoding: 'hex' });
// r: { data: '0000001c66747970…', read: 16, size: 734003200 }
var isMp4 = r.read >= 8 && r.data.slice(8, 16) === '66747970';   // 'ftyp'
```

- `length` is at most 64 KB per call. If `offset` is at or past the end of the file, `read: 0` is returned.
- `opts.encoding` is `'base64'` (default) or `'hex'`. `size` is the size of the whole file.
- Files inside archives (virtual children) and missing files can't be read (exception).

## Replacing a file or putting one next to it {#replace}

There are two ways to bring a converted file into the library. Both need the `media:replace` permission, which is shown to the user as a strong permission in the confirmation before installing.

| API | Behavior | Returns |
|-----|----------|---------|
| `app.media.replaceFile(mediaId, path)` | **Moves the original file to the trash** and puts the file you pass in the same place. **The record keeps the same `mediaId`** and carries everything over (tags, rating, memo, metadata, view history, thumbnail) | `{ relativePath, filename, trashMediaId }` |
| `app.media.saveCopyAs(mediaId, path, name)` | Leaves the original as is. Puts the file you pass next to the original as `name` and registers it as a new record (copying the original's tags, rating, and memo) | `{ relativePath, filename, mediaId }` (`mediaId` is the new record) |

```js
// manifest: "permissions": ["media:replace", "thumb:write"]
var path = app.thumb.getFrameDir(mediaId).path + '\\' + OUT_NAME;
try {
  var r = app.media.replaceFile(mediaId, path);
  console.log('[my-ext] replaced: ' + r.filename);
} catch (e) {
  // e.message looks like 'replace:exists: …'
  if (String(e.message).indexOf('replace:exists') === 0) notifyNameTaken();
  else throw e;
}
```

- **`path` can only be a file inside your own cache folder for that media item (`app.thumb.getFrameDir(mediaId)`).** The file you pass is gone after it's placed.
- The name `replaceFile` uses is the original name with only its extension changed to that of `path`. **If another file with the same name exists in the same folder, it's refused** (no overwriting, no renaming).
- `saveCopyAs`'s `name` is a file name only (`/ : * ? " < > |` aren't allowed; if it has no extension, the one from `path` is added).
- Replacing sends `media-moved`, `media-indexed`, and `library-changed` (`reason: "media-replaced"`). The video's information (length, codec) is read again.
- When refused, the exception has the form `replace:<reason>: …`.

| Reason | Meaning |
|--------|---------|
| `exists` | A file (or record) with the same name exists |
| `name` | `name` can't be used (`saveCopyAs`) |
| `offline` | The drive isn't connected |
| `missing` | The original file doesn't exist |
| `virtual` | A file inside an archive, or a web bookmark |
| `source` | `path` isn't a file inside your own cache folder |
| `copy` / `trash` / `place` / `db` / `register` / `copyTags` | A step partway through failed (the files are put back) |

::: warning Ask the user before replacing
This operation touches the original file. The official `video-convert` first makes the converted file in the cache, and lets the user play it on screen to check before pressing "Replace". Don't replace automatically.
:::

## Finding files with the same content {#hash}

| API | Meaning |
|-----|---------|
| `app.media.groupBy(field, opts?)` | Groups of media sharing a value, `[{ key, mediaIds }]`. `field` is `'file_size'` or `'hash'`. `opts` is `{ minCount?, minSize?, libraryIds?, mediaIds? }` (`minCount` defaults to 2) |
| `app.media.computeHash(mediaIds)` | Computes and saves the content hash, and returns `[{ mediaId, hash, error? }]`. Already-computed items don't read the file. **Up to 200 items per call** |
| `app.media.delete(mediaIds, { permanent? })` | Deletes (permission `media:delete`). By default to the app's trash (can be restored). `permanent: true` deletes the files too. Returns `{ deleted }` |

```js
// manifest: "permissions": ["media:read"]
// 1. Narrow down to items with the same size (a database aggregation, so it's fast even with hundreds of thousands)
var bySize = app.media.groupBy('file_size');
// 2. Hash only the candidates (a large video takes seconds each, so split the work and show progress)
var ids = [].concat.apply([], bySize.map(function (g) { return g.mediaIds; }));
for (var i = 0; i < ids.length; i += 50) {
  app.media.computeHash(ids.slice(i, i + 50));
  app.notify.update('scan', { progress: { current: Math.min(i + 50, ids.length), total: ids.length } });
}
// 3. Groups with the same hash are files with the same content
var dups = app.media.groupBy('hash', { mediaIds: ids });
```

- Only media that has a file is covered (items in the trash, files inside archives, web bookmarks, and missing files aren't included).
- When a file's content changes, the core clears the saved hash. You never get a stale value.
- `app.media.delete` doesn't delete media whose drive isn't connected. It finishes what it can, then throws `trash_offline:<count>:<drive>`.
- Reference implementation: the official `dup-finder`.

## Reading what's inside an archive {#archive}

| API | Meaning |
|-----|---------|
| `app.archive.listEntries(mediaId)` | The list of files in the archive, `[{ entryPath, size, mediaType, hasImage, hasVideo }]`. **It comes back in page order (natural order of paths)**, so don't re-sort it (`sort()` puts `10.jpg` before `9.jpg`) |
| `app.archive.extractEntry(mediaId, entryPath, { maxEdge?, inline? })` | Extracts one file and returns its path (`{ path, data?, mime, width, height, resized }`). Works for archives that aren't expanded too. `maxEdge` / `inline` are the same as for `app.image.resized` |
| `app.archive.readEntry(mediaId)` | Returns the content of a virtually expanded child as base64. It opens the archive, so don't call it many times in a row |
| `app.archive.expandVirtual(parentId, entries)` / `syncVirtual(parentId)` | Register an archive's contents as child media / reread an expanded archive and bring it in line |

All of them need the `archive:read` permission. Which formats can be read depends on the installed archive handlers ([Building Providers](/en/develop/providers#archive-handler)).

## Related pages

- [Storing Data](/en/develop/data-storage#cache-dir): the cache folder
- [How Hooks Work](/en/develop/hooks#ffmpeg-job): `ffmpeg-job-progress` / `ffmpeg-job-done`
- [Building Providers](/en/develop/providers): thumbnailers, generation queues, archive handlers
- [Runtimes (JS / Native / Hybrid)](/en/develop/runtimes): worker threads, Native
- [Permissions](/en/reference/permissions)
