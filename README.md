# vibe-ui-skills

**Type `/inspo` in your AI coding tool, pick a design you like, and paste the prompt back.**

![Landing pages in /inspo](docs/images/landing.jpg)

`/inspo` opens four pages on your own computer:

1. **Landing pages:** 12 complete pages, each built around one animation, plus 103 smaller ideas.
2. **UI elements:** live buttons, menus, toggles, loaders, forms and more, sorted by type.
3. **Colours and designs:** what each colour usually suggests, with palettes, textures and named styles.
4. **Your project:** your AI looks through the project you are in, fixes small obvious faults such as buttons that do not react, uneven spacing and menus that open behind things, then lists the bigger changes it suggests. Tick the ones you want.

Everything has a button that copies a ready prompt. For a full page, it gives your AI the steps, the exact values, the working code and a video of the animation. The prompt tells your AI to take its own screenshots from the video first, so it understands how the thing moves before it builds:

![Eight moments of the rotating wheel animation](app/inspo/frames/wheel-sheet.jpg)

| UI elements | Colours and designs | Your project |
|---|---|---|
| ![UI elements by type](docs/images/elements.jpg) | ![The colour guide](docs/images/colours.jpg) | ![Suggested changes for a project](docs/images/review.jpg) |

[How to use /inspo](docs/INSPO.md), including with Codex and ChatGPT.

## What else is inside

Vibe UI is also 15 UI and motion skills for AI coding agents, with a setup tool that copies them into Claude Code, Codex, Antigravity and other tools. It also runs a website on your own computer where you can read the skills and try live demos, with an assistant you can ask, in words or by voice, which one to use. Ask your agent to "make this button feel alive" or "stop this looking like every AI site" and it has concrete patterns, timings and code to work from.

Each skill is a folder in the [Agent Skills](https://agentskills.io/specification) format: a short `SKILL.md` your agent reads when the task matches, a `reference.md` it opens only when needed, and a self-contained `example.html` you can open in a browser. Nothing is added to your project's dependencies.

## Get it

The full app needs [Node.js](https://nodejs.org) 18 or newer. Pick one route.

### 1. One command with Node

```sh
npx github:MendhiVadi/vibe-ui-skills
```

### 2. Download and double-click

1. On the GitHub page, open the green **Code** button and choose **Download ZIP**.
2. Unzip it completely. Do not run files from inside the ZIP.
3. Run setup:
   - Windows: double-click `setup.cmd`.
   - macOS: double-click `setup.command`.
   - Linux: run `sh setup.sh` in a terminal in that folder.

If your computer warns you about the file, see [troubleshooting](docs/TROUBLESHOOTING.md#windows-or-macos-warns-me-about-the-script).

### 3. Skills only, without Node

From the downloaded or cloned folder, name the tool to install for.

```powershell
powershell -ExecutionPolicy Bypass -File .\install.ps1 claude
```

```sh
sh install.sh claude
```

Or use the [`skills` CLI](https://github.com/vercel-labs/skills), which itself needs Node and asks which skills and agents you want. Add `-g` to install for your user instead of the current project.

```sh
npx skills add MendhiVadi/vibe-ui-skills
```

These routes copy the skills only. See [setup](docs/SETUP.md#skills-only-without-node) for the folders they use.

## What setup does

1. Looks for the settings folders of the supported tools.
2. Lists every tool, with the ones it found ticked.
3. Asks which to set up. Press Enter for the ticked ones, type numbers, `a` for all or `n` for none. If none was found, Enter picks the shared folder `~/.agents/skills`.
4. Copies the 15 skills and `/inspo` into each chosen folder. A folder of the same name that Vibe UI did not create is left alone.
5. Tells you what to do next for each tool, such as restarting it.
6. Offers to open the local site.

Add `--yes` to install into every found tool without being asked. The same happens when there is no terminal to ask in.

Then type `/inspo` to browse (in Codex, `$inspo`), or describe the problem to your agent in your own words:

- "The list jumps when I sort it."
- "Add a loading state to this button."
- "My landing page looks flat."
- "Make the like button pop."

You can also name a skill: "use the loader-motion skill here".

## The voice feature: ask the assistant

Say or type what you are building. The assistant answers which effect, texture, palette or style to use, points at live tiles in the gallery, and can read its answer aloud. It is a round microphone button in the corner of the local site's pages, except the `/inspo` pages.

It needs your own [Google Gemini API key](https://aistudio.google.com/apikey): open **Settings**, paste it under **Assistant**, then press **Save** and **Test**. Chrome, Edge and Safari can generally hear you with nothing extra; in a browser without speech recognition you type, or add the optional speech-to-text key below. Details: [assistant](docs/ASSISTANT.md).

## The local site

The site runs on `127.0.0.1`, normally on port 4747, and only your computer can reach it. It opens through a private link that Vibe UI makes each time it starts, so typing `http://127.0.0.1:4747` yourself shows a page telling you to open it from the start script instead. To open it again, run the start script or `vibe-ui start`: if the site is already running, that just opens it.

| Page | What it is for |
|---|---|
| Home | One card per tool: install, update or remove the skills, and stop the site |
| Inspiration | The three `/inspo` pages |
| Skills | Each skill's text and working example |
| Gallery | Live demos of the patterns |
| Settings | The Gemini key for the assistant, and the optional speech-to-text key |

To open it again, double-click `start.cmd` (Windows) or `start.command` (macOS), run `sh start.sh` (Linux), or run:

```sh
npx github:MendhiVadi/vibe-ui-skills start
```

Keep that window open while you use the site. Press Ctrl+C to stop it.

## Voice search (optional)

A second feature, for finding rather than asking. Press the microphone button in the top bar, say what you want, and press it again. Matching demos and skills are listed.

It needs a different key from the assistant, and it is optional. The recording is turned into text by OpenAI, Groq or an OpenAI-compatible server of your choice, so you need that provider's API key (a server on your own computer may need none), saved under **Speech-to-text** in Settings. Typed search works without a key. Details: [voice search](docs/VOICE.md).

## Supported tools

| Tool | Name | User-level folder |
|---|---|---|
| Claude Code | `claude` | `~/.claude/skills` |
| OpenAI Codex | `codex` | `~/.agents/skills` |
| Google Antigravity | `antigravity` | `~/.gemini/config/skills` |
| Gemini CLI | `gemini` | `~/.agents/skills` |
| Cursor | `cursor` | `~/.agents/skills` |
| GitHub Copilot | `copilot` | `~/.agents/skills` |
| Windsurf | `windsurf` | `~/.agents/skills` |
| OpenCode | `opencode` | `~/.agents/skills` |
| Cline | `cline` | `~/.agents/skills` |
| Amp | `amp` | `~/.agents/skills` |
| Goose | `goose` | `~/.agents/skills` |
| Kiro | `kiro` | `~/.kiro/skills` |
| Zed | `zed` | `~/.agents/skills` |
| Shared folder | `agents` | `~/.agents/skills` |

Some of these folders are not yet confirmed against the tool's own documentation. See [supported tools](docs/TOOLS.md) for which, and for tools that are not listed.

For a tool without skill support, copy the `skills/` folder and [`AGENTS.md`](AGENTS.md) into your project, or add the contents of `AGENTS.md` to the tool's rules file.

## Commands

`vibe-ui` below stands for `npx github:MendhiVadi/vibe-ui-skills`, or `node bin/vibe-ui.js` inside a downloaded folder.

| Command | What it does |
|---|---|
| `vibe-ui` or `vibe-ui setup` | Choose tools, install, offer to open the site. `--yes` skips the questions |
| `vibe-ui install claude codex` | Install or update. Options: `--all`, `--project`, `--dir <path>`, `--skills a,b`, `--force` |
| `vibe-ui uninstall claude` | Remove. Options: `--all`, `--project`, `--dir <path>`, `--skills a,b` |
| `vibe-ui status` | What is installed in each tool's user-level folder |
| `vibe-ui inspo` | Open the four inspiration pages and return. Add `landing`, `elements`, `colours` or `review` for one page, `--no-open` to print the links |
| `vibe-ui start` | Run the local site. Options: `--port <n>`, `--no-open`, `--idle <minutes>` |
| `vibe-ui stop` | Stop a site started earlier |
| `vibe-ui tools` | List supported tools and their folders |
| `vibe-ui help` | Show the help. Also `--help`, `-h` |
| `vibe-ui --version` | Show the version. Also `-v` |

## Skills

### Browse

| Skill | Reach for it when |
|---|---|
| [`inspo`](skills/inspo/SKILL.md) | You want to see designs, animations and colours and pick one |

### Motion

| Skill | Reach for it when |
|---|---|
| [`motion-vocabulary`](skills/motion-vocabulary/SKILL.md) | A motion request is vague or existing motion needs naming |
| [`icon-state-motion`](skills/icon-state-motion/SKILL.md) | An icon or icon button should move to confirm a state change or an action |
| [`control-feedback-motion`](skills/control-feedback-motion/SKILL.md) | A small control should answer a press, toggle or selection with motion |
| [`state-swap-transitions`](skills/state-swap-transitions/SKILL.md) | One piece of UI is replaced by another in place, or a small surface enters and leaves |
| [`layout-continuity-motion`](skills/layout-continuity-motion/SKILL.md) | Items change place, size or membership and the user should be able to follow them |
| [`number-change-motion`](skills/number-change-motion/SKILL.md) | A number on screen changes and the change should be noticed or followed |
| [`loader-motion`](skills/loader-motion/SKILL.md) | The user has to wait and the screen must show it |
| [`pointer-reactive-motion`](skills/pointer-reactive-motion/SKILL.md) | An element should respond continuously to where the pointer or finger is, not play a fixed animation |
| [`mobile-nav-motion`](skills/mobile-nav-motion/SKILL.md) | Building or improving navigation in a mobile app or mobile web view |
| [`web-scroll-effects`](skills/web-scroll-effects/SKILL.md) | Building or restyling a marketing site, landing page or portfolio that needs effects driven by scroll position or hover |
| [`form-feedback-motion`](skills/form-feedback-motion/SKILL.md) | A form has to tell the user what is wrong and what happened, with motion |

### Visual design

| Skill | Reach for it when |
|---|---|
| [`visual-styles`](skills/visual-styles/SKILL.md) | A site, app screen, poster or animation should have a deliberate named look instead of the default one |
| [`colour-palettes`](skills/colour-palettes/SKILL.md) | Choosing or applying colour for a site, app or landing page |
| [`surface-textures`](skills/surface-textures/SKILL.md) | A UI looks flat, plain or generic and a surface needs a background or material |
| [`ui-craft-checklist`](skills/ui-craft-checklist/SKILL.md) | Building or reviewing any screen and you want a quick rule-by-rule craft pass on spacing and gaps, type, colour, buttons, forms, layout shift, iOS and mobile details, lists, tables and copy |

## Privacy

The site runs on your computer and is reachable only from it.

- When you ask the assistant something, your question, the recent conversation and the list of gallery tile names and descriptions go to Google. Nothing is sent until you ask.
- A recording goes to your chosen speech provider only when you use a microphone that needs it. A browser's own speech recognition may send audio to the browser maker.
- **Test** in Settings contacts that provider, or Google, with your key.
- Keys are stored in plain text in `~/.vibe-ui/config.json`. The conversation stays in the browser tab until you clear it or close the tab.

Details: [security](docs/SECURITY.md).

## Uninstall

```sh
npx github:MendhiVadi/vibe-ui-skills uninstall --all
```

This removes the skills the setup tool installed at user level, from the tools it can find. Name a tool to remove from one only. Project and `--dir` installs are removed with the same option you installed them with. Removing `/inspo` from your last tool also removes the copy of the app in `~/.vibe-ui/app`. To delete your settings and saved keys, delete the `.vibe-ui` folder in your home folder. See [removing](docs/SETUP.md#removing) for the skills-only routes.

## Where this comes from

The patterns are distilled from studying screen recordings of public short-form design and motion videos, frame by frame, plus web research for landing pages, textures and palettes. The 12 full pages are original designs for invented brands. The write-ups and example code were produced with AI assistance. No videos, frames, audio or transcripts are included.

What that means for you:

- **Timings, sizes and colours are estimates** read from video frames unless a skill says otherwise. Tune them by eye.
- "reel 12" or a bare number like "(31:19)" is a citation ID from the study notes. The notes are not published.
- Research entries are tagged **[read]**, **[search]** or **[ref]**, and palettes **verified** or **approximate**. Check a source before relying on it.
- The skills teach techniques. Do not copy anyone's brand, artwork or photos.
- Test reduced motion, keyboard use and contrast in your own product. A skill is guidance, not an audit.

Some skills mention general-purpose companions (for example broader timing or polish rules). They are not part of this repo, and each skill works on its own.

## Contributing

Issues and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

If you are a creator and believe something here should be credited or removed, open an issue.

## Licence

[MIT](LICENSE). Use it, change it, ship it.
