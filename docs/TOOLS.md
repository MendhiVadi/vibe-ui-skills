# Supported tools

Vibe UI copies its 15 skills and the `inspo` skill into the skills folder of each AI coding tool you choose. This page lists
every tool the setup tool knows, where the skills go, and what to do afterwards.

This page and `lib/tools.js` say the same thing. If you change one, change the other.

## The table

`~` means your home folder (`C:\Users\you` on Windows, `/Users/you` on macOS, `/home/you` on Linux).
"Name" is what you type on the command line, for example `vibe-ui install codex`.

| Tool | Name | Where the skills go (user level) | Project folder (`--project`) | Counts as found when this exists | After installing | Source | Paths |
|---|---|---|---|---|---|---|---|
| Claude Code | `claude` | `~/.claude/skills` | `.claude/skills` | `~/.claude` | Nothing: it picks the skills up while it runs. If a skill does not appear, type `/reload-skills`. | [Claude Code docs](https://code.claude.com/docs/en/skills) | Confirmed |
| OpenAI Codex (CLI, IDE, app) | `codex` | `~/.agents/skills` | `.agents/skills` | `~/.codex` | Nothing: Codex finds the skills by itself. Restart it if they do not appear. | [Codex docs](https://learn.chatgpt.com/docs/build-skills) | Confirmed |
| Google Antigravity | `antigravity` | `~/.gemini/config/skills` | `.agents/skills` | `~/.gemini/antigravity` or `~/.gemini/config` | Start a new conversation. In the Antigravity CLI you can type `/skills reload` instead. | [Antigravity docs](https://antigravity.google/docs/skills) | Confirmed |
| Gemini CLI | `gemini` | `~/.agents/skills` | `.agents/skills` | `~/.gemini` | Type `/skills reload`, or start a new session. | [Gemini CLI docs](https://geminicli.com/docs/cli/skills/) | Confirmed |
| Cursor | `cursor` | `~/.agents/skills` | `.agents/skills` | `~/.cursor` | Restart the app, then type `/` in the agent chat to check that the skills are listed. | [Cursor docs (now under Grok Build)](https://docs.grok.com/build/agents-window/skills) | Confirmed |
| GitHub Copilot (CLI and VS Code) | `copilot` | `~/.agents/skills` | `.agents/skills` | `~/.copilot` | In Copilot CLI type `/skills reload`. In VS Code, start a new chat and check the `/` menu. | [Copilot docs](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-skills) | Confirmed for Copilot CLI |
| Windsurf (Devin Desktop) | `windsurf` | `~/.agents/skills` | `.agents/skills` | `~/.codeium/windsurf` or `~/.config/devin` | Look under Customize, then Skills. If the skills are not listed, restart the app. | [Devin Desktop docs](https://docs.devin.ai/desktop/cascade/skills) | Confirmed |
| OpenCode | `opencode` | `~/.agents/skills` | `.agents/skills` | `~/.config/opencode` | Restart OpenCode so that it finds the skills. | [OpenCode docs](https://opencode.ai/docs/skills/) | Confirmed |
| Cline | `cline` | `~/.cline/skills` | `.cline/skills` | `~/.cline` | Nothing: the skills are on by default. You can switch each one on or off in the Skills tab. | [Cline docs](https://docs.cline.bot/customization/skills) | Confirmed |
| Amp | `amp` | `~/.agents/skills` | `.agents/skills` | `~/.config/amp` | In a thread that is already open, ask Amp to "Reload my skills". New threads have them straight away. | [Amp docs](https://ampcode.com/docs/customize/skills) | Confirmed |
| Goose | `goose` | `~/.agents/skills` | `.agents/skills` | `~/.config/goose`, or `%APPDATA%\Block\goose` on Windows | Start a new session. | [Goose docs](https://goose-docs.ai/docs/guides/context-engineering/using-skills) | Confirmed |
| Kiro | `kiro` | `~/.kiro/skills` | `.kiro/skills` | `~/.kiro` | Restart Kiro if the skills do not appear. | [Kiro docs](https://kiro.dev/docs/skills/) | Confirmed |
| Zed | `zed` | `~/.agents/skills` | `.agents/skills` | `~/.config/zed`, or `%APPDATA%\Zed` on Windows | Nothing: it picks the skills up while it runs. | [Zed docs](https://zed.dev/docs/ai/skills) | Confirmed |
| Shared folder | `agents` | `~/.agents/skills` | `.agents/skills` | `~/.agents` | Depends on the tool: see its own row. | [Zed docs](https://zed.dev/docs/ai/skills), and the Codex, Goose and Amp pages above | Confirmed |

After any install, describe a UI problem in your own words ("the list jumps when I sort it") and the
tool should reach for the matching skill.

## What "confirmed" and "unconfirmed" mean

- **Confirmed**: the user-level and project folders were read on the tool's own documentation page
  (the Source column). The folders in this table were last checked in December 2026.
- **Unconfirmed**: the folder comes from summaries of the tool's documentation and has not been
  checked on the page itself. No tool in the table is in this state today, but these tools change
  quickly. If the skills do not appear, open the source link, find the folder the tool reads today,
  and install there with `--dir` (see below). Please also open an issue so the table can be
  corrected.

The setup tool and the local site show "unconfirmed" next to any tool in that state.

Three things in the table are **not** confirmed, and are marked here instead of in the Paths column:

- The "counts as found" folders. For most tools they are a best guess at where the tool keeps its
  settings. They decide only which boxes start ticked in setup. A fresh install of Devin Desktop,
  for example, may not be found; name the tool yourself (`vibe-ui install windsurf`).
- The "after installing" steps for Windsurf, OpenCode, Kiro and Goose, and for the Antigravity app
  and IDE. Their pages give no reload step, so the advice is the safe one: a new session or a
  restart.
- Whether **Copilot in VS Code** reads `~/.agents/skills`. The Copilot CLI page lists it; the VS
  Code page lists only `~/.copilot/skills` and says its list is not complete. If VS Code does not
  show the skills, install with `--dir ~/.copilot/skills`, which both read.

## The shared folder

Many tools read `~/.agents/skills` as well as a folder of their own. For those tools Vibe UI installs
into the shared folder, so:

- one copy of the skills serves all of them,
- no tool sees the same skill twice,
- `vibe-ui status` shows the same folder and the same counts for each of them.

Removing the skills for one of these tools removes them for all the tools that share the folder.

Claude Code, Antigravity, Cline and Kiro get a folder of their own at user level:

- **Claude Code** and **Cline**: their pages do not list `~/.agents/skills`.
- **Antigravity** reads the shared folder too, but its own folder is the one documented for the app,
  the CLI and the IDE alike, and it wins when a skill is in both.
- **Kiro**: the IDE reads `~/.kiro/skills`. Kiro CLI 3.7.1 and later also reads the shared folder,
  with `~/.kiro/skills` winning when a skill is in both.

The Agent Skills specification (https://agentskills.io/specification) defines the `SKILL.md` format
only. It names no install folder; `~/.agents/skills` is a convention the tools above document.

Other user-level folders these tools document, in case you would rather install there with `--dir`:

| Tool | Its own user-level folder |
|---|---|
| Gemini CLI | `~/.gemini/skills` |
| Antigravity CLI | `~/.gemini/antigravity-cli/skills`, `~/.gemini/skills` |
| Cursor | `~/.cursor/skills` (Agents Window), `~/.grok/skills` (Terminal UI) |
| GitHub Copilot | `~/.copilot/skills` |
| Windsurf (Devin Desktop) | `~/.config/devin/skills` |
| OpenCode | `~/.config/opencode/skills` |
| Amp | `~/.config/agents/skills`, `~/.config/amp/skills` |

Codex documents only `~/.agents/skills` at user level; `~/.codex/skills` is not on its page. The
older Windsurf folder `~/.codeium/windsurf/skills` is no longer on the Devin Desktop page, and
`~/.gemini/antigravity/skills` is only the older standalone Antigravity IDE folder.

Project folders some tools also read, besides the one in the main table: Cursor `.cursor/skills`,
GitHub Copilot CLI `.github/skills` and `.claude/skills`, Windsurf `.devin/skills` (and the older
`.windsurf/skills`), OpenCode `.opencode/skills` and `.claude/skills`, Cline `.clinerules/skills`
and `.claude/skills`, Amp and Goose `.claude/skills`, Antigravity the older `.agent/skills`.

## Things to know

- **Cursor** is now documented as Grok Build: the old address cursor.com/docs/skills redirects to
  docs.grok.com. Its Agents Window reads the folders in the table. Its Terminal UI reads
  `~/.agents/skills` at user level, but its project folder is `.grok/skills`, not
  `.agents/skills`, so for a project install there use `--dir .grok/skills`.
- **Goose** reads skills through its Skills extension, which is on by default. If you switched it
  off, switch it back on.
- **Cline**: a skill at user level takes the place of a project skill with the same name.
- **Zed** loads project skills only from worktrees you have marked as trusted, and each skill must
  sit directly inside the skills folder (which is how Vibe UI installs them). Over SSH, WSL or a
  dev container, Zed reads `~/.agents/skills` on the remote machine, so install there.
- **Kiro** custom agents need the skills listed as `skill://` addresses in their resources.
- **Claude Code**, **Codex** and **Zed** pick up new skills while they are running.
- **Seeing each skill twice.** OpenCode, Amp and Goose also read `~/.claude/skills`. Amp uses the
  first skill it finds with a given name, so nothing is doubled there. With OpenCode or Goose, if
  you also use Claude Code and install for both, the tool may find each skill in two places.
  Nothing breaks, but the list can be doubled. To avoid it, install for Claude Code only: the other
  tool reads the skills from the Claude Code folder.
- **Roo Code** has been discontinued and is not in the list.

## A tool that is not in the list

If your tool loads skills in the Agent Skills format (a folder with a `SKILL.md` file), point the
setup tool at its skills folder:

```sh
vibe-ui install --dir /path/to/that/skills/folder
```

Try `vibe-ui install agents` first: many tools read the shared folder without saying so prominently.

## How the setup tool decides a tool is installed

It only looks for the tool's settings folder (the "counts as found" column). It does not run the tool,
read its settings or look at anything inside the folder. A tool that was removed but left its folder
behind still counts as found. You can always name a tool yourself, found or not:

```sh
vibe-ui install cursor
```

## What is written, and what is never touched

- Each skill is copied to `<skills folder>/<skill name>/`, with a small file `.vibe-ui.json` inside
  that records the version and a checksum.
- A folder with the same name as a skill but without that file was not put there by Vibe UI. It is
  left alone unless you pass `--force`.
- `vibe-ui uninstall` removes only folders that have the `.vibe-ui.json` file. It never removes the
  skills folder itself or anything else in it.
- Installing `inspo` also saves a copy of the app in `~/.vibe-ui/app`. It is removed with the last
  user-level copy of that skill.
- Nothing else outside the skills folder is changed. No tool settings are edited.

## Useful commands

```sh
vibe-ui tools                 # this list, as the setup tool sees it
vibe-ui status                # what is installed where
vibe-ui install --all         # every tool that was found
vibe-ui install claude --project   # into the current project instead of your user folder
vibe-ui uninstall codex
```
