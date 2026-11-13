# Getting Set Up

Before you start building an extension or skin, here is what WhiteCanvas runs your code on (and so what you can write), and what to have on your machine. Once you're set up, continue to the [Quick Start](/en/develop/quickstart).

## What WhiteCanvas uses {#tech}

Where your code runs, and what you can use, depends on what you're building.

| What you build | Where it runs | What you write and can use |
|----------------|---------------|----------------------------|
| JS extension | **QuickJS** inside the app (a lightweight JavaScript engine) | JavaScript (roughly ES2020). Only the `app.*` API and `console` are available; there are no Node.js or browser APIs (`fetch`, `setTimeout`, the DOM, and so on). There is no `import` either, so keep your code in a single file ([JS Runtime](/en/develop/runtimes#js-runtime)) |
| Skin | An isolated iframe inside the app's screen (**WebView2**, which is Chromium) | HTML, CSS, and JavaScript. `layout.html` uses **Vue 3** template syntax (`v-for`, `v-if`, `@click`, and so on). The core is reached only through `api` ([Building Skins](/en/develop/skins)) |
| Native extension | A **separate process** from the app | Any language that produces an executable. It exchanges JSON-RPC with the app over standard input and output ([Native Runtime Protocol](/en/reference/native-protocol)). The official extensions are written in **Rust** |
| Hybrid extension | The JS part in QuickJS, the Native part in a separate process | A combination of the two above |

To choose between them, see [Runtimes (JS / Native / Hybrid)](/en/develop/runtimes). If in doubt, see whether JS is enough first.

npm packages can't be used as they are, because there is no `import`. Packages that rely on Node.js or browser APIs won't work either.

::: details For reference: what the app itself is built with
The app itself is built with Tauri v2 (Rust). Its screens use Vue 3 and TypeScript, and data is stored in SQLite. You don't need to know any of this to build an extension.
:::

## What you need {#tools}

| Tool | JS | Skin | Native / Hybrid | What it's for |
|------|----|------|-----------------|---------------|
| WhiteCanvas | Required | Required | Required | Install and run what you build (releases currently target Windows (x64)) |
| [WhiteCanvas DevTools](/en/develop/recommended-extensions#devtools) | Recommended | Recommended | Recommended | Reinstall from your source folder (Dev Installer), and see `console.log` output and hooks as they fire |
| Something to write code with | Any | Any | Any | An editor such as VS Code, or an AI coding tool; either works |
| Git and a GitHub account | To list it | To list it | To list it | Create a repository and publish Releases ([List it in the index](/en/develop/build-and-distribute#publish)) |
| Node.js (20.15 / 22.2 or later) | Optional | Optional | Optional | Building a `.wce` on your machine ([Building a `.wce` locally](/en/develop/build-and-distribute#local-build)). Releases for the index are built on GitHub, so you can publish without it |
| Rust ([rustup](https://rustup.rs/)) and Visual Studio Build Tools (C++) | — | — | If you write it in Rust | Building the executable. Building Rust on Windows needs Microsoft's C++ build tools (install them as rustup instructs) |

- **For JS and skins, something to write code with and WhiteCanvas are all you need.** There is no build step.
- **For Native and Hybrid, you commit the built executable to your repository yourself** ([Native / Hybrid: build the executable yourself and commit it](/en/develop/build-and-distribute#native-build)).

## Where to go next {#next}

| Page | What it covers |
|------|----------------|
| [Recommended extensions for developers](/en/develop/recommended-extensions) | Installing and using DevTools |
| [Quick Start](/en/develop/quickstart) | Build and run a minimal JS extension |
| [Runtimes (JS / Native / Hybrid)](/en/develop/runtimes) | The three ways to run code and how to choose |
| [Building Skins](/en/develop/skins) | Skins that change the look |
| [Build & Distribute](/en/develop/build-and-distribute) | Building `.wce` files and listing them in the index |
