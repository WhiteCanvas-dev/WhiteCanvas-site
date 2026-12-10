# Browsing, search and tags

How the list and tabs work, search, tags and ratings: the features for finding and organizing what is in your library.

[[toc]]

## Browsing and tabs {#list-and-tabs}

- **View modes**: Switch between grid, fit and mosaic (masonry) layouts. **Right-click** a view-mode button to open a menu for the number of columns (grid and mosaic), the row height (fit) and the spacing. Spacing is remembered per view mode.
- **Type filter**: All / Image / Video / Archive / Virtual (archive contents) / Web Bookmark / Other.
- **Sorting**: Sort by import date, path, filename, modified date or file size, ascending or descending. Paths and filenames are sorted in natural order, the same as Windows Explorer (`Vol 9` → `Vol 10` → `Vol 100`).
- **Random**: Choose "Random" in the sort menu to shuffle into a new order each time. While it is random, a "**Shuffle again**" button appears in place of the ascending/descending button. Each tab remembers its order, so it stays the same when you change the search or filters, and after restarting the app.
- **Hover previews**: Hovering over a video thumbnail plays 5 seconds from the thumbnail position, muted and looping (it starts after a short pause and stops as soon as you move away). Under "Hover preview" in Settings → Display settings → Mouse hover, choose **Off / Preview (default) / Cycle contact sheet / Scrub**. "Cycle contact sheet" steps through the frames of the video's contact sheet, if one has been created. "Scrub" shows the frame at the mouse position as you move across the thumbnail (only for videos with a sprite; others show the preview). For videos that can't be played in the list, the contact sheet is shown instead of the preview when there is one. This setting applies to skins' lists too.
- **Archive notes**: Password-protected archives show "Password protected" and archives with no images show "No images" (they are not treated as errors; filter them with [`thumb:`](#search-syntax)).
- **Drag to other apps**: Drag thumbnails from the list onto Explorer, an image editor, a chat app and so on to hand them over as files. If several are selected, they go together (up to 1,000 at a time). Files are only copied; nothing in your library moves. For a file inside an archive, that one file is extracted and handed over. Web bookmarks and absent files can't be dragged out.
- **Built for large libraries**: Virtual scrolling and incremental loading keep scrolling smooth even with hundreds of thousands of items. In grid, fit and mosaic alike, you can grab the scroll bar and jump anywhere at once.
- **Tabs**: Open a tab per search and switch between them. Each tab can use a different skin. When you switch to another tab and come back, the list returns to where you had scrolled (except in tabs with a skin).
- **New tab defaults**: Choose the skin, view mode, sort order, columns and spacing of newly opened tabs in Settings → Display settings → New tab. They are used by the New tab button and the library tab at startup; tabs that are already open don't change. When you choose a skin, the skin decides the view mode, sort order, columns and spacing.
- **URL tabs**: Right-click the "+" button in the tab bar and enter a URL to open a tool running on your machine (for example Stable Diffusion WebUI at `http://localhost:7860`) inside a tab.

<!-- shot: hover-preview.webp — the mouse over a video cell in the list, with the preview playing -->
<!-- shot: settings-display.webp (retake) — Settings → Display settings → Mouse hover (the current look, with the left list split into "General settings" and "Display settings"). One more of the New tab section -->
<Shots :items="[{ src: '/screenshots/features/settings-display.webp', label: 'Settings → Mouse hover' }]" />
<!-- shot: archive-notes.webp — "Password protected" and "No images" archive cells in the list -->
<Shots :items="[{ src: '/screenshots/features/sort-random.webp', label: 'Random order and “Shuffle again”' }]" />

<Shots dir="/screenshots/features/" :items="[{ src: 'view-grid.webp', label: 'Grid' }, { src: 'view-justified.webp', label: 'Fit' }, { src: 'view-masonry.webp', label: 'Masonry' }]" />

### Selecting many items and bulk operations {#bulk-operations}

You can select many files and act on all of them at once.

**How to select**

| Action | What it does |
|------|------|
| Click | Select one item |
| `Ctrl` + click | Add or remove one item at a time |
| `Shift` + click | Select everything between the previous selection and this one (including items not loaded yet — everything in between is selected) |
| Check box at the top left of a thumbnail | Check it to select it |
| `Ctrl` + `A` | Check every item in the current results (instant even with over a hundred thousand items) |

**What you can do with a selection**

- Add or remove tags (the tag bar in the right panel, "Assign tags..." in the context menu)
- Set or clear the rating (the `1`–`5` and `0` keys)
- Move to trash or delete permanently (context menu, `Delete` / `Shift` + `Delete`)
- Move files
- Regenerate thumbnails and rescan
- "Restore", "Delete permanently" and "Empty trash" in the trash view
- Items that extensions add to the context menu

**Progress and "Stop"**

When an operation covers many items and takes more than a second, the bottom of the window (status bar) shows progress such as "Adding tags 12,000 / 160,000" and a "**Stop**" button. It also appears in the "Progress" tab of the queue monitor.

- Click "Stop" to stop there. Whatever was already done stays done (there is no undo).
- When you stop, a notification says "Stopped partway"; if some items could not be processed, it tells you how many.
- The trash window and the move-files dialog show the same progress.

<!-- shot: bulk-progress.webp — the status bar while adding tags to many selected items (progress and "Stop") -->

### Color themes {#color-themes}

Choose the colors of tabs without a skin (the default view). The tab bar, side panels, notifications and the viewer use these colors too. Tabs with a skin use that skin's own colors instead.

- **Dark**: Dark (default) / Graphite / Midnight
- **Light**: Paper / Snow / Mist
- **Custom**: Pick seven colors yourself — accent, three backgrounds, two text colors and border.

Choose a theme from "Default view" at the top of Settings → Skin, or in the details panel that opens when you click the "Default view" row in the skin section of the left panel. Changes apply immediately without restarting and are saved per profile.

<Shots :items="[{ src: '/screenshots/features/skin-panel.webp', label: 'Color theme of the default view', mark: [18.5, 13, 21.8, 40], focus: [0, 6, 50, 56] }]" />

<Shots dir="/screenshots/features/" :items="[{ src: 'theme-dark.webp', label: 'Dark' }, { src: 'theme-graphite.webp', label: 'Graphite' }, { src: 'theme-midnight.webp', label: 'Midnight' }, { src: 'theme-paper.webp', label: 'Paper' }, { src: 'theme-snow.webp', label: 'Snow' }, { src: 'theme-mist.webp', label: 'Mist' }]" />

### Icon bar {#icon-panel}

The column of icon buttons on the left edge of the window (folders, tags, web bookmark registration, trash and so on). Drag the buttons to reorder them.

- **Settings and profiles**: The gear at the bottom opens the Settings tab. The person icon above it (the profile button) opens another profile in a separate window ([Profiles](./library#library-and-sources)).
- **Items that don't fit**: Items that don't fit in the window's height are collected under "…" at the bottom. They come back when you make the window taller.
- **Hide**: Right-click an item and choose "Hide from the icon bar" to remove it from the bar. Hidden items can still be opened from "Hidden items" under "…", and "Show" puts them back where they were.
- **Move next to the search bar**: Items that do something right away when clicked (web bookmark registration, trash and so on) can be placed as buttons to the right of the search bar with "Move next to the search bar" in their context menu. Right-click the button and choose "Move back to the icon bar" to undo. Items that open a side panel (folders, tags and so on) can't be moved.

<Shots dir="/screenshots/features/" :items="[{ src: 'nav-overflow.webp', label: 'Items folded into …', mark: [3.5, 60, 17.5, 33], ratio: 5.61 }, { src: 'nav-contextmenu.webp', label: 'Context menu', mark: [1.8, 23.5, 16.8, 7.8] }, { src: 'nav-toolbar.webp', label: 'Moved next to the search bar', mark: [96.8, 3.2, 3, 4.2], focus: [58, 0, 42, 26] }]" />

## Tags {#tags}

- **Hierarchical tags**: Tags form a tree, like folders (e.g. `characters/alice`), and can have colors. Press "**Random**" in the color picker to give a tag a random color.
- **Automatic parent tags**: Adding a child tag automatically adds all of its ancestors too.
- **Ways to tag**: Use the tag bar in the right panel (suggestions are shown as a tree), the "Assign tags..." dialog from the context menu (add or remove tags on many files at once), or the right panel inside the viewer. In the dialog, typing `parent/child` creates a new tag under the given parent. The color swatch to the right of the new-tag row picks the color of the tag you create, and right-clicking a suggestion or an assigned tag changes that tag's color.
- **Managing tags**: Create, rename, delete and merge tags (and choose where the child tags of a merged tag go). This is done in the tag section of the left panel and in Settings → Tags ([The tag section and tag settings](#tag-management)).
- **Tagging in bulk**: Even when you add or remove tags on tens of thousands of selected items, progress is shown and you can stop partway ([Selecting many items and bulk operations](#bulk-operations)).
- **When you rename**: Renaming or merging a tag is reflected in search right away.
- **Export and import**: Export your tag hierarchy to a file and import it into another profile (add only / add and update / replace all).

<Shots dir="/screenshots/features/" :items="[{ src: 'tags-panel.webp', label: 'Suggestion tree in the right panel', mark: [68, 69, 31.5, 27] }, { src: 'tags-dialog.webp', label: 'Assign tags dialog', mark: [35, 23.2, 30, 53.6] }]" />

### The tag section and tag settings {#tag-management}

**The tag section of the left panel** (the tag icon in the icon bar)

- Tags are shown as a tree, with the number of items that have each tag on the right of its row. Click a tag to filter the list by it.
- Click "**New tag**" at the top of the list to create a tag with a name, a color and its parent tag. "Add child tag..." in a tag's context menu opens the same dialog.
- Typing in the search box keeps the matching tags, together with their parents.
- The icon to the right of the search box sorts the tags (**Manual order / Name / Item count / Date created / Last assigned**, ascending or descending). In any order other than manual, tags that have child tags come first, just as folders come first. In manual order, drag tags to reorder them or change their parent.
- The buttons in the heading export and import the tag list and open Settings → Tags.

**Settings → Tags**

- The tag tree is on the left, and the details of the selected tag (Tag name, Color, Parent tag, Used on, Child tags) on the right. "Open in a list" shows the items with that tag in the list. "Add child tag", "Merge into another tag..." and "Delete..." are here too.
- Besides searching and sorting, you can filter by **All / Unused / No color**. In any order other than manual, tags with a parent or children come first.
- Select several tags with `Ctrl` / `Shift` (`Ctrl` + `A` selects all) to set their color ("Random" gives each a different color), remove their color, change their parent, merge them into one, or delete them, all at once.
- In manual order with no filter, drag tags to reorder them or change their parent. You can select several and move them together.
- Deleting a tag removes it from items, but no files are deleted. Child tags are kept and moved up one level.

<Shots :items="[{ src: '/screenshots/features/tag-panel.webp', label: 'Tag section of the left panel', mark: [3.6, 13.5, 14.6, 66], focus: [0, 6, 46, 74] }, { src: '/screenshots/features/tag-sort-menu.webp', label: 'Sorting the tag section', mark: [16.3, 21, 15.2, 16.5], focus: [0, 8, 46, 56] }, { src: '/screenshots/features/tag-create.webp', label: '“New tag”', mark: [39.5, 34.8, 21.1, 30.3], focus: [22, 22, 56, 56] }, { src: '/screenshots/features/settings-tags.webp', label: 'Settings → Tags' }, { src: '/screenshots/features/settings-tags-bulk.webp', label: 'Bulk actions' }]" />

::: tip Tag name rules
Tag names cannot contain `/` (it separates hierarchy levels). Leading and trailing spaces are trimmed, and names are limited to 64 characters.
:::

## Search {#search}

Results update as you type. Plain words run a full-text search over file names, paths, tags, AI prompts (including negative prompts), text registered by extensions (such as web bookmark titles) and memos.

- **Click the search box to see every filter you can use.** The upper part lists the built-in filters (`tag:`, `type:`, `thumb:` and so on) and the part below the "Extensions" divider lists the filters added by extensions. Each part scrolls on its own. Type the first letters to narrow the list.
- Pick a filter to see value suggestions (tags, types, example dates and so on). Values that would return nothing are suggested too (for example, `site:` lists every supported site, even ones with no bookmarks yet). For filters without a fixed set of values (such as `author:`), a note appears while there are no values yet, and you can search for what you type.
- Installing, removing, enabling or disabling an extension updates the suggestions right away (no restart needed).
- **Choose which filters appear and in what order in Settings → Search.** Use each row's toggle to show or hide it and drag rows to reorder them. Hidden filters still appear when you type their first letters, and typed filters keep working.
- **Filters become "pills".** A filter you pick from the suggestions sits in the search box as a rounded chip (a pill). Pressing Enter without picking a suggestion turns the words you typed into a pill too (`tag:`, `type:`, `rating:`, `date:` and so on become a pill of that filter). Remove a pill with its ×.
- **Pills side by side mean "all"; stacked pills mean "any of".** Pills next to each other find items matching all of them (AND). Drag a pill onto another pill to combine them into one pill that finds items matching any of them (OR; shown as "cat or dog"). You can mix kinds — tags, folders, text. Click a combined pill for a menu that removes conditions one by one or offers "Split back into separate pills (AND)".
- **Recent searches**: Click the search box to see up to 20 recent searches (pills are remembered with them). Click one to go back to that search. "Clear search history" removes them. For searches you use again and again, give them a name in [Saved Views](./more-features#saved-views).

<Shots dir="/screenshots/features/" :items="[{ src: 'search-suggest.webp', label: 'After clicking the search box', mark: [6.6, 7.1, 92.1, 39.4] }, { src: 'search-values.webp', label: 'Value suggestions (added:)', mark: [6.6, 7.1, 92.1, 20.7] }, { src: 'settings-search.webp', label: 'Settings → Search' }]" />

### Search syntax {#search-syntax}

| Syntax | Meaning | Example |
|------|------|------|
| `word word` | Must contain all words (AND) | `sunset beach` |
| `OR` | Contains either | `cat OR dog` |
| `-word` | Exclude items containing the word | `landscape -night` |
| `"…"` | Search for a phrase with spaces as one term (the words in the same order). `-"…"` excludes it. Also works in a filter's value | `"blue sky"`, `filename:"my file"` |
| `( … )` | Group. Inside, filters can be joined with `OR` / `AND` / `NOT` too | `(tag:cat OR tag:dog) type:image` |
| `*` | Anything in between (wildcard). Works in words and in partial-match filters such as file name | `img*final`, `filename:a*.png` |
| `tag:` | Filter by tag, including `parent/child` paths | `tag:characters/alice` |
| `type:` | Media type: `image` `video` `archive` `virtual` `web_bookmark` `has_video` `other`. `-type:virtual` excludes files inside archives (virtual expansion children) | `type:video` |
| `rating:` | Rating (supports `>=` `<=` `>` `<` `=`) | `rating:>=4` |
| `filename:` | Part of the file name | `filename:draft` |
| `path:` | Part of the path | `path:2026/06` |
| `memo:` | Part of the memo | `memo:todo` |
| `size:` | File size (`KB` `MB` `GB`) | `size:>100MB` |
| `added:` | Date added — a date (`YYYY-MM-DD`), or relative like `-1d` `-7d` `-2w` `-3m` `-1y` (`-7d` means the last 7 days, `<-1y` more than a year ago). `created:` means the same | `added:-7d` |
| `mtime:` | File modified date (same format as `added:`) | `mtime:<2026-01-01` |
| `last_viewed:` | Last viewed date (same format as `added:`) | `last_viewed:<-1m` |
| `view_count:` | Number of views | `view_count:>10` |
| `tagged:` | Whether the item has any tags: `yes` or `no`. Use `tagged:no` to find items you have not tagged yet | `tagged:no` |
| `date:` | A quick way to filter by file modified date: `today`, `week` (last 7 days), `month` (last month), `year` (last year) | `date:week` |
| `dir:` | Only the files directly in a folder (files in subfolders or inside archives are not included). `dir:<source ID>:<path>`; an empty path means directly in the source. Mainly used by skins (to show everything inside a folder, use `folder:`) | — |
| `thumb:` | Thumbnail state: `encrypted` (password-protected archives), `noimage` (archives with no images), `failed` (could not be created), `none` (not created yet) | `thumb:encrypted` |
| `queue:` | Generation failures ([queue monitor](./thumbnails#queue-monitor) errors): `failed` (failed and not ignored), `ignored` (ignored). Add `thumb-`, `sprite-` or `sheet-` in front for one kind only | `queue:sprite-failed` |
| `sheet:` / `sprite:` | Whether a [contact sheet or sprite](./thumbnails#video-previews) has been created (`has` / `none`). To find videos without one, use `type:video sheet:none` | `type:video sprite:none` |
| `prompt:` | AI prompt (positive only; does not match negative prompts, file names or tags) | `prompt:1girl` |
| `negative:` | Negative prompt | `negative:lowres` |
| `model:` | Model used for generation | `model:sdxl` |

To include a space in a value, write `%20` (e.g. `tag:blue%20sky`). A parenthesis without a partner, or parentheses closed inside a single word — as in the file name `(1).jpg` — are searched as plain characters. Words with symbols, such as `blue \(sky\)` written the A1111 prompt way, and words of two characters or fewer also match AI prompts (you can paste a prompt as written).

### Search keys added by extensions

| Syntax | Added by | Example |
|------|------|------|
| `library:` / `folder:` | Folder Tree (filter by source or folder — easiest to pick from suggestions) | — |
| `author:` | YouTube Adapter (uploader) | `author:<name>` |
| `site:` | The YouTube / Niconico / N Anime / Vimeo / Netflix / Prime Video adapters (site name, same as the badge) | `site:YouTube` |
| `airating:` | AI Tagger (rating predicted by the AI, by its display name) | `airating:SFW` |
| `eval:` | [Quick Flag](/en/official-extensions#quick-flag) (one-click flags: `positive` / `negative`) | `eval:positive` |

Filters added by non-core extensions appear in the "Extensions" part of the search box suggestions.

## Ratings and viewing history

- **Star ratings**: Rate items from 1 to 5 stars in the right panel or the viewer, or with the number keys in the grid (see [Keyboard shortcuts](./more-features#keyboard-shortcuts)).
- **Viewing history**: The number of times an item has been shown in the viewer and the time it was last viewed are recorded automatically, and can be searched with `view_count:` and `last_viewed:`.
