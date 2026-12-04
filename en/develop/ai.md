<script setup>
import { withBase } from 'vitepress'
// Files for AI coding agents (public/extension-template/). npm run sync-template copies them from the app repository
const tpl = (name) => withBase(`/extension-template/${name}`)
</script>

# Building with AI

How to have an AI coding agent (Claude Code, Codex, Cursor and others) build extensions and skins. The agent does more than write code: it **reinstalls the extension in a running WhiteCanvas, sends hooks, and checks the logs and the database** on its own.

You do only two things in the app. Then you paste one text into your AI, and it sets up the rest.

[[toc]]

## Getting started {#start}

### 1. Open a development profile {#profile}

Reinstalling and sending hooks can change the data in the profile. Try things on **a profile separate from the library you use every day**.

- In Settings → Profiles, press **+ New profile**, check **Create as a development profile** below the name, create the profile and switch to it.
- Register a folder with only test files as a source.
- To mark the current profile instead, press **Make development profile** on the **Build extensions (developers)** tab of Settings → MCP Server (it shows how many media items the profile has and asks first).

### 2. Turn on the developer MCP and copy the text for AI {#mcp-dev}

Open the **Build extensions (developers)** tab of Settings → MCP Server (a development profile opens on this tab), turn on **Enable the developer MCP** and save. Once it is listening, **Text for your AI (recommended)** appears. Press **Copy text for AI**.

<!-- shot: features/settings-mcp-dev.webp (not taken yet) — Settings → MCP Server → Build extensions (developers) tab, showing the "Text for your AI" box. Hide the token -->

### 3. Paste it into your AI {#paste}

Open your AI client (Claude Code or another) and paste the text. The agent then:

1. Asks you where to create the extension's folder. If it is somewhere else, the agent creates the folder and asks you to open the client there and paste the text again (the MCP is registered per folder)
2. Registers the developer MCP (in Claude Code it runs `claude mcp add …`)
3. Checks the connection and the profile (it stops and tells you if the profile is not a development profile, and shows you the profile name and media count)
4. If the DevTools extension is not installed, asks whether to install it (if you agree, the agent installs it)
5. Puts [`AGENTS.md`](#agents-md) in the folder (the rules for WhiteCanvas extensions and how to test them)
6. Asks you what you want to build

All that is left is to say what you want. For example:

> Build an extension that adds a "checked" metadata value to images from the context menu, searchable with `checked:yes`.

::: tip If it asks you to reopen the conversation
In Claude Code, a newly registered MCP may not be usable in the same conversation. If the agent asks, reopen the conversation and say "continue".
:::

::: warning The text contains a token
The text for AI contains the developer MCP's token. Do not share it. If it leaks, revoke it with **Regenerate** in Settings → MCP Server.
:::

## What the agent does {#loop}

Following `AGENTS.md`, the agent repeats:

1. Write the code (and build native code if there is any)
2. `reinstall_extension`, then fix the warnings and errors it returns
3. `fire_hook`, or ask you to do something in the app (select files, use the context menu; the files you select reach it through `get_selection`)
4. `get_logs` to see the handlers' results, errors and `console.log`
5. `get_media_detail`, `query_db` and `get_storage` to check what was written

When it needs to see or click the UI, the agent asks whether to set up [UI control](#ui). If you agree, it asks you to close the app, starts it again with remote debugging, and registers a browser-automation MCP itself. When you are done, you can restart the app without it.

---

The rest of this page explains what the agent uses. You do not need it to get started.

## The developer MCP {#about-mcp-dev}

An endpoint for building extensions, served at `/mcp/dev` on the same port as the regular [MCP server](/en/guide/more-features#mcp-server). It offers what [DevTools](/en/develop/dev-extensions#devtools) does, in a form the agent can call.

- It opens **only on profiles with the development mark**.
- The token, the on / off switch and **Allow writes** are **separate** from the regular MCP server (`/mcp`).
- With **Allow writes** off, the agent can only read logs, the database and settings (no installing DevTools, reinstalling, sending hooks, or changing settings and storage).
- While it is on, the app collects logs even without the DevTools extension. With [DevTools](/en/develop/dev-extensions#devtools) installed, you can see the same logs, the database and reinstalls in its window (the agent asks whether to install it).
- Connections are limited to this PC (`127.0.0.1`).
- To register it by hand, use the "Claude Code (run in a terminal)" command in the same section:

```bash
claude mcp add --transport http whitecanvas-dev http://127.0.0.1:38451/mcp/dev --header "Authorization: Bearer <token>"
```

### Tools {#tools}

| Tool | What it does |
|---|---|
| `get_status` | App version, the open profile (name, development mark, media count), whether writes are allowed, whether DevTools is installed, and the UI control state. The agent calls it first |
| `install_devtools` | Installs the DevTools extension from the official list (with the same checks as Browse). Only DevTools can be installed this way. The agent asks you first |
| `reinstall_extension` | Reinstalls from a source folder (the one with `manifest.json`) and reloads it. Returns warnings (unknown permissions, missing executable) and errors (JS load / start). Same as the [Dev Installer](/en/develop/dev-extensions#dev-installer) |
| `list_extensions` / `get_extension` | Installed extensions. One extension's settings, storage keys and metadata count |
| `get_logs` / `clear_logs` | Hook fires (each handler's result, error and time), API calls, console output and refused calls. Pass the previous `nextSeq` as `since_seq` to read only new entries |
| `list_hooks` / `fire_hook` | Which extensions listen to which hook. Send a hook with any payload (handlers run for real) |
| `list_tables` / `query_db` | Read the database (SQLite), read-only. SQL that writes cannot be run |
| `get_selection` / `get_media_detail` | The media selected in the app. Everything stored for one item: its record, metadata, tags and cache files |
| `set_extension_settings` / `get_storage` / `set_storage` / `delete_storage` | Change settings (the extension gets `settings-changed`), and read / write / delete `app.storage` values |

`query_db` reads the whole database, regardless of the "sources to expose" and "tags hidden from AI" of the regular MCP server. That is why it works only on development profiles.

## AGENTS.md {#agents-md}

The file an AI coding agent reads first when it opens a folder. There is one written for WhiteCanvas. The text for AI tells the agent to put it in place, so you usually do not need to add it by hand.

What it says:

- The kinds of WhiteCanvas extensions, and reading [llms-develop.txt](#docs) instead of guessing API names
- The rules (`version`, `permissions`, `hooks` and `minAppVersion` in the manifest, translations, internal metadata keys starting with `_`, `workerHooks` for slow hooks, not touching the user's files, building native code itself)
- How to build a `.wce` and release (asking you before pushing a tag)
- How to reinstall and test through the developer MCP

| File | What it is for |
|---|---|
| <a :href="tpl('AGENTS.md')" download="AGENTS.md">AGENTS.md</a> | Notes for AI coding agents. Written for a repository whose top is the extension folder (where `manifest.json` is) |
| <a :href="tpl('CLAUDE.md')" download="CLAUDE.md">CLAUDE.md</a> | Just the line `@AGENTS.md`. Claude Code reads this file, and it pulls in `AGENTS.md` |

- [WhiteCanvas-samples](https://github.com/WhiteCanvas-dev/WhiteCanvas-samples) also has `AGENTS.md` at the top (for starting from a copy of a sample).
- `AGENTS.md` and `CLAUDE.md` are not packed into the `.wce` ([Keeping files out of the `.wce`](/en/develop/local#wceignore)). Feel free to add notes for your own extension (build commands, things to watch when testing).

::: details What AGENTS.md says

<<< @/public/extension-template/AGENTS.md{md}

:::

## UI control (remote debugging) {#ui}

The developer MCP cannot see the screen. To let the agent see and click the UI, start the app with the `--dev-remote-debug` option and connect a browser-automation MCP (the Chrome DevTools MCP or the Playwright MCP) to that port. The WhiteCanvas UI is WebView2 (Chromium), so it is driven the same way as a browser. The text for AI contains the start and register commands, so the agent usually asks you first and then does this itself. The rest of this section is for setting it up by hand.

```powershell
& "<WhiteCanvas folder>\white-canvas.exe" --profile "<development profile>" --dev-remote-debug=9222
```

```bash
# Chrome DevTools MCP
claude mcp add whitecanvas-ui -- cmd /c npx -y chrome-devtools-mcp@latest --browserUrl http://127.0.0.1:9222 --usageStatistics=false
# Playwright MCP
claude mcp add whitecanvas-ui -- cmd /c npx -y @playwright/mcp@latest --cdp-endpoint http://127.0.0.1:9222
```

- **UI control (remote debugging)** on the Build extensions (developers) tab of Settings → MCP Server shows the current state, and these commands with this PC's executable and profile filled in.
- Change the port with `--dev-remote-debug=<port>` (1024 to 65535; 9222 if omitted).
- **It opens only on a development profile.** On a profile without the mark, the app starts normally without it and tells you so. It also tells you when it opens.
- While the port is open, other programs on this PC can also control the app. When you are done, restart without the option.
- Each window is its own page: the main window, and the viewer window (its URL has `?viewer=1`). Skins and extension pages are iframes inside the main window.
- With the Playwright MCP, list the tabs once before selecting one (otherwise it says "Tab 1 not found").

## Giving the agent the docs {#docs}

So that the agent does not guess API names or hook payloads, `AGENTS.md` tells it to read:

- <a href="/WhiteCanvas-site/llms-develop.txt">llms-develop.txt</a>: the development and reference pages in one file (about 300K characters; **generated from the Japanese pages**)
- <a href="/WhiteCanvas-site/llms.txt">llms.txt</a>: the list of pages. Change `.html` to `.md` in a page's URL to read just that page as Markdown

For the other files, see [Reading with AI](/en/develop/#for-ai) in the overview.

## Related pages

- [Extensions for Development](/en/develop/dev-extensions): DevTools and the Dev Installer (the same things, on screen)
- [Running Locally](/en/develop/local): installing, reinstalling, and building a `.wce`
- [Distributing](/en/develop/distribute): listing in the index and the release workflow
- [MCP server](/en/guide/more-features#mcp-server) in Other features: the regular MCP server for using your library from AI
