<script setup>
import { withBase } from 'vitepress'
// Files for AI coding agents (public/extension-template/). npm run sync-template copies them from the app repository
const tpl = (name) => withBase(`/extension-template/${name}`)
</script>

# Building with AI

How to have an AI coding agent (Claude Code, Codex, Cursor and others) build extensions and skins. The agent does more than write code: it can **reinstall the extension in a running WhiteCanvas, send hooks, and check the logs and the database** to see that it works.

[[toc]]

## The flow {#flow}

| | What | Who |
|---|---|---|
| 1 | Create a development profile and install DevTools | You (once) |
| 2 | Turn on the developer MCP and add it to your AI client | You (once) |
| 3 | In a folder with `AGENTS.md`, tell the agent what to build | You |
| 4 | Write → reinstall → send a hook / ask you to act → read the logs and the database, and repeat | The agent |
| 5 | To let it see the UI, start the app with remote debugging (optional) | You |

## 1. Prepare a development profile {#profile}

Reinstalling and sending hooks can change the data in the profile. Try things on **a profile separate from the library you use every day**.

- In Settings → Profiles, check **Create as a development profile**, create the profile and open it.
- To mark the current profile instead, press **Make development profile** in Settings → MCP Server (it shows how many media items the profile has and asks first).
- The developer MCP and the remote debugging below work **only on profiles with this mark**.
- Register a folder with only test files as a source.

Also install and enable [WhiteCanvas DevTools](/en/develop/dev-extensions#devtools) (Extension → Browse). The developer MCP answers only while DevTools is enabled, because DevTools is what collects the logs.

## 2. Add the developer MCP {#mcp-dev}

In Settings → MCP Server → **Developer MCP**, turn on **Enable the developer MCP** and save. It listens on `/mcp/dev`, on the same port as the regular MCP server. Copy the command shown there and run it (Claude Code example):

```bash
claude mcp add --transport http whitecanvas-dev http://127.0.0.1:38451/mcp/dev --header "Authorization: Bearer <token>"
```

- The token, the on / off switch and **Allow writes** are **separate** from the regular MCP server (`/mcp`).
- With **Allow writes** off, the agent can only read logs, the database and settings (no reinstalling, sending hooks, or changing settings and storage).
- Connections are limited to this PC (`127.0.0.1`). If the token leaks, revoke it with **Regenerate**.

### Tools {#tools}

What DevTools does, in a form the agent can call.

| Tool | What it does |
|---|---|
| `reinstall_extension` | Reinstalls from a source folder (the one with `manifest.json`) and reloads it. Returns warnings (unknown permissions, missing executable) and errors (JS load / start). Same as the [Dev Installer](/en/develop/dev-extensions#dev-installer) |
| `list_extensions` / `get_extension` | Installed extensions. One extension's settings, storage keys and metadata count |
| `get_logs` / `clear_logs` | Hook fires (each handler's result, error and time), API calls, console output and refused calls. Pass the previous `nextSeq` as `since_seq` to read only new entries |
| `list_hooks` / `fire_hook` | Which extensions listen to which hook. Send a hook with any payload (handlers run for real) |
| `list_tables` / `query_db` | Read the database (SQLite), read-only. SQL that writes cannot be run |
| `get_selection` / `get_media_detail` | The media selected in the app. Everything stored for one item: its record, metadata, tags and cache files |
| `set_extension_settings` / `get_storage` / `set_storage` / `delete_storage` | Change settings (the extension gets `settings-changed`), and read / write / delete `app.storage` values |

`query_db` reads the whole database, regardless of the "sources to expose" and "tags hidden from AI" of the regular MCP server. That is why it works only on development profiles.

## 3. Add AGENTS.md {#agents-md}

`AGENTS.md` is the file an AI coding agent reads first when it opens a folder. There is one written for WhiteCanvas:

- The kinds of WhiteCanvas extensions, and reading [llms-develop.txt](#docs) instead of guessing API names
- The rules (`version`, `permissions`, `hooks` and `minAppVersion` in the manifest, translations, internal metadata keys starting with `_`, `workerHooks` for slow hooks, not touching the user's files, building native code itself)
- How to build a `.wce` and release (asking you before pushing a tag)
- How to reinstall and test through the MCP above

Where to get it:

- **To start a new extension**, the quickest way is [WhiteCanvas-samples](https://github.com/WhiteCanvas-dev/WhiteCanvas-samples). It has `AGENTS.md` at the top, and you can copy a sample (`hello-ext`, `hello-native`, `skin-hello`) to begin.
- **To add it to your own repository**, put these two files at the top of the repository. They are written for a repository whose top is the extension folder (where `manifest.json` is).

| File | What it is for |
|---|---|
| <a :href="tpl('AGENTS.md')" download="AGENTS.md">AGENTS.md</a> | Notes for AI coding agents |
| <a :href="tpl('CLAUDE.md')" download="CLAUDE.md">CLAUDE.md</a> | Just the line `@AGENTS.md`. Claude Code reads this file, and it pulls in `AGENTS.md` |

```bash
curl.exe -fsSL -o AGENTS.md https://whitecanvas-dev.github.io/WhiteCanvas-site/extension-template/AGENTS.md -o CLAUDE.md https://whitecanvas-dev.github.io/WhiteCanvas-site/extension-template/CLAUDE.md
```

`AGENTS.md` and `CLAUDE.md` are not packed into the `.wce` ([Keeping files out of the `.wce`](/en/develop/local#wceignore)). Feel free to add notes for your own extension (build commands, things to watch when testing).

::: details What AGENTS.md says

<<< @/public/extension-template/AGENTS.md{md}

:::

## 4. Let the agent build it {#loop}

Open your AI client in that folder and say what you want. For example:

> Build an extension that adds a "checked" metadata value to images from the context menu, searchable with `checked:yes`. Reinstall it through the developer MCP and check that it works.

The agent repeats:

1. Write the code (and build native code if there is any)
2. `reinstall_extension`, then fix the warnings and errors it returns
3. `get_logs` and remember `nextSeq`
4. `fire_hook`, or ask you to do something in the app (select files, use the context menu)
5. `get_logs` with `since_seq` and `extension_id` to see the handlers' results, errors and `console.log`
6. `get_media_detail`, `query_db` and `get_storage` to check what was written

For actions the agent cannot do directly, such as the context menu, it asks you. The files you select reach the agent through `get_selection`. To let the agent use the UI itself, see the next section.

## 5. Showing the UI (optional) {#ui}

The developer MCP cannot see the screen. To let the agent see and click the UI, start the app with the `--dev-remote-debug` option and connect a browser-automation MCP (the Chrome DevTools MCP or the Playwright MCP) to that port. The WhiteCanvas UI is WebView2 (Chromium), so it is driven the same way as a browser.

```powershell
& "<WhiteCanvas folder>\white-canvas.exe" --profile "<development profile>" --dev-remote-debug=9222
```

```bash
# Chrome DevTools MCP
claude mcp add whitecanvas-ui -- cmd /c npx -y chrome-devtools-mcp@latest --browserUrl http://127.0.0.1:9222 --usageStatistics=false
# Playwright MCP
claude mcp add whitecanvas-ui -- cmd /c npx -y @playwright/mcp@latest --cdp-endpoint http://127.0.0.1:9222
```

- Settings → MCP Server → **UI control (remote debugging)** shows the current state, and these commands with this PC's executable and profile filled in.
- Change the port with `--dev-remote-debug=<port>` (1024 to 65535; 9222 if omitted).
- **It opens only on a development profile.** On a profile without the mark, the app starts normally without it and tells you so. It also tells you when it opens.
- While the port is open, other programs on this PC can also control the app. When you are done, restart without the option.
- Each window is its own page: the main window, and the viewer window (its URL has `?viewer=1`). Skins and extension pages are iframes inside the main window.
- With the Playwright MCP, list the tabs once before selecting one (otherwise it says "Tab 1 not found").

## Giving the agent the docs {#docs}

So that the agent does not guess API names or hook payloads, give it the documentation. `AGENTS.md` says the same.

- <a href="/WhiteCanvas-site/llms-develop.txt">llms-develop.txt</a>: the development and reference pages in one file (about 300K characters; **generated from the Japanese pages**)
- <a href="/WhiteCanvas-site/llms.txt">llms.txt</a>: the list of pages. Change `.html` to `.md` in a page's URL to read just that page as Markdown

For the other files, see [Reading with AI](/en/develop/#for-ai) in the overview.

## Related pages

- [Extensions for Development](/en/develop/dev-extensions): DevTools and the Dev Installer (the same things, on screen)
- [Running Locally](/en/develop/local): installing, reinstalling, and building a `.wce`
- [Distributing](/en/develop/distribute): listing in the index and the release workflow
- [MCP server](/en/guide/more-features#mcp-server) in Other features: the regular MCP server for using your library from AI
