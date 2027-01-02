# Setup

This page covers every way of installing Vibe UI, then each tool, the assistant, updating and removing.

## Before you start

- The full app (setup tool, local site, assistant, voice search) needs [Node.js](https://nodejs.org) 18 or newer. Check with `node --version`.
- Without Node you can still copy the skills. See [skills only](#skills-only-without-node).
- There is nothing else to install: no `npm install` and no build step.

## Route 1: one command

```sh
npx github:MendhiVadi/vibe-ui-skills
```

`npx` downloads Vibe UI and runs setup. To run any other command this way, add it at the end:

```sh
npx github:MendhiVadi/vibe-ui-skills status
```

On the rest of this page, `vibe-ui` stands for `npx github:MendhiVadi/vibe-ui-skills`, or for `node bin/vibe-ui.js` inside a downloaded folder.

## Route 2: download and double-click

1. Open <https://github.com/MendhiVadi/vibe-ui-skills>, choose the green **Code** button, then **Download ZIP**.
2. Unzip the whole ZIP into a folder you will keep.
3. Run setup for your system:

| System | What to do |
|---|---|
| Windows | Double-click `setup.cmd` |
| macOS | Double-click `setup.command` |
| Linux | Open a terminal in the folder and run `sh setup.sh` |

If Node is missing or too old, the script says so and offers to copy the skills only. Type a tool name, press Enter for `claude`, or type `n` to skip.

If your computer blocks the script, see [troubleshooting](TROUBLESHOOTING.md#windows-or-macos-warns-me-about-the-script).

### What setup asks

It lists every supported tool with a number. `[x]` marks the tools found on this computer.

- Enter: the tools marked `[x]`, or the shared folder if none was found.
- Numbers, for example `1,3`: those tools.
- `a`: all of them.
- `n`: none.

It then installs, prints what happened and what to do next, and asks whether to open the local site (Enter means yes).

## Skills only, without Node

From a downloaded or cloned folder:

```powershell
powershell -ExecutionPolicy Bypass -File .\install.ps1 claude
```

```sh
sh install.sh claude
```

| Name you give | Folder used |
|---|---|
| `claude` | `~/.claude/skills` |
| `antigravity` | `~/.gemini/config/skills` |
| `kiro` | `~/.kiro/skills` |
| `agents`, `codex`, `gemini`, `copilot`, `cursor`, `windsurf`, `opencode`, `cline`, `amp`, `goose`, `zed` | `~/.agents/skills` |
| any folder path | that folder |

These are the same folders the setup tool uses.

The scripts skip a skill that is already there. To replace it, add `-Force` (PowerShell) or `--force` (shell).

With the `skills` CLI, which needs Node:

```sh
npx skills add MendhiVadi/vibe-ui-skills
```

It asks which skills and agents. Add `-g` to install for your user instead of the current project.

The setup tool treats skills installed by these routes as folders it did not create, and leaves them alone. To let it manage them, run `vibe-ui install <tool> --force` once.

## Claude Code

```sh
vibe-ui install claude
```

- Skills go to `~/.claude/skills`.
- Claude Code picks them up without a restart. Restart it if they do not appear.
- Type `/inspo` to browse designs.
- In one project only: `vibe-ui install claude --project`, which uses `.claude/skills`.

## Codex

```sh
vibe-ui install codex
```

- Skills go to `~/.agents/skills`, a folder several tools share.
- Restart Codex.
- Type `$inspo` to browse designs. Codex may ask for permission, because the command starts a local site and opens your browser.
- In one project only: `vibe-ui install codex --project`, which uses `.agents/skills`.
- This folder is not yet confirmed against Codex's own documentation. If the skills do not appear, see [supported tools](TOOLS.md).

## Antigravity

```sh
vibe-ui install antigravity
```

- Skills go to `~/.gemini/config/skills`.
- Restart Antigravity.
- In one project only: `vibe-ui install antigravity --project`, which uses `.agents/skills`.
- This folder is not yet confirmed against Antigravity's own documentation.

## Other tools

Gemini CLI, Cursor, GitHub Copilot, Windsurf, OpenCode, Cline, Amp, Goose, Kiro and Zed are supported too. Run `vibe-ui tools` for their names and folders, or read [supported tools](TOOLS.md), which also says what to do after installing.

```sh
vibe-ui install cursor kiro
```

You can name a tool even if it was not detected.

## From the local site

Open the site with `vibe-ui start`. On Home, each tool has a card with **Install**, **Update** and **Remove** buttons, as they apply, and there is a button to install into every detected tool. The site installs at user level only, and cannot replace a folder it did not create.

## Setting up the assistant

The assistant answers which effect to use, by typing or speaking. It is optional.

1. Get a Google Gemini API key from <https://aistudio.google.com/apikey>.
2. Run `vibe-ui start` and open **Settings**.
3. Under **Assistant**, paste the key and press **Save**, then **Test**.
4. Open the round microphone button in the bottom right corner of any page and ask.

If your browser has no built-in speech recognition and you want to speak, also set up **Speech-to-text** on the same page: see [voice search](VOICE.md). Everything else about the assistant is in [assistant](ASSISTANT.md).

## Project installs

Run these from inside the project folder:

```sh
vibe-ui install claude --project
vibe-ui uninstall claude --project
```

With route 2, run `node /path/to/vibe-ui-skills/bin/vibe-ui.js` from your project folder. `vibe-ui status` and the local site show user-level installs only.

## Custom folders

For a tool that is not in the list, give its skills folder:

```sh
vibe-ui install --dir /path/to/skills
vibe-ui uninstall --dir /path/to/skills
```

`--dir` cannot be combined with tool names, `--all` or `--project`.

## Choosing skills

```sh
vibe-ui install claude --skills loader-motion,colour-palettes
```

An unknown name stops the command and lists the valid ones.

## Updating

1. Get the new version: run the `npx` command again, or download a new ZIP (or `git pull` in a clone).
2. Run setup again, or `vibe-ui install --all`, or press **Update** on the site.

Skills that have not changed are reported as already up to date. A skill that differs from this version, including one you edited after installing, is replaced. Copy your edits under another folder name first.

If `npx` seems to give you an old copy, run `npm cache clean --force` and try again.

## Removing

```sh
vibe-ui uninstall claude
vibe-ui uninstall --all
```

- Only folders the setup tool created are removed.
- `--all` covers the tools found on this computer.
- Removing from `~/.agents/skills` removes the skills for every tool that reads it.
- Skills copied by `install.ps1`, `install.sh` or `npx skills` are not removed this way. Delete their folders yourself, or use the tool that installed them.
- Removing `inspo` from the last tool also removes `~/.vibe-ui/app`, unless you ran the command from that folder. In that case delete the folder yourself.
- Your settings and saved keys stay. Delete the `.vibe-ui` folder in your home folder to remove them.
- You can then delete the downloaded folder.
