# Contributing

- One skill per folder in `skills/<name>/`, with `SKILL.md`, `reference.md` and `example.html`. (`inspo` is the exception: it has a small script instead.) Keep `SKILL.md` under about 190 lines; long tables, rare variants and long code go in `reference.md` beside it, with one line in `SKILL.md` saying when to read it.
- `name` is lowercase with hyphens and matches the folder. `description` says when to use the skill and stays under 1024 characters.
- Extend an existing skill when it already covers the technique.
- `example.html` is self-contained, works offline, is keyboard usable and respects `prefers-reduced-motion`.
- Say whether a number was measured, printed on screen, or is your own default.
- Do not add other people's videos, images, transcripts, brand assets or copied code.

## The setup tool and local site

- Zero dependencies: Node.js 18 or newer and its built-in modules only, CommonJS with `'use strict'`. No packages, no build step, no framework.
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) describes how the parts fit together. Tool folders are listed in both `lib/tools.js` and [docs/TOOLS.md](docs/TOOLS.md); change them together.
- `app/gallery/` is generated, and so are `landing-*`, `palettes-*` and `textures-*` in `app/inspo/`. Do not edit them by hand.
- The other `/inspo` pages, and how to capture their frames and videos again, are described in [docs/INSPO.md](docs/INSPO.md#changing-the-pages).
- Plain English in anything a user sees, British spelling, no emoji.
- The assistant ([docs/ASSISTANT.md](docs/ASSISTANT.md)) is `lib/assistant.js`, its routes in `lib/server.js`, and `app/assistant.js` with `app/assistant.css`. Its limits, error sentences and what it sends to Google are written out in the documentation; change them together.

## Running the tests

```sh
node --test test/
```

When you try the setup tool or the site by hand, set `VIBE_UI_HOME` to an empty temporary folder first, so your own tool folders and settings are not touched. Never put a real API key in a test or a commit. To try the assistant without calling Google, use the key `test-key-000` and set `VIBE_UI_GEMINI_ENDPOINT` to a fake server on `127.0.0.1` or `localhost`.

macOS and Linux:

```sh
export VIBE_UI_HOME="$(mktemp -d)"
node bin/vibe-ui.js status
```

Windows PowerShell:

```powershell
$env:VIBE_UI_HOME = Join-Path $env:TEMP "vibe-ui-check"
node bin/vibe-ui.js status
```
