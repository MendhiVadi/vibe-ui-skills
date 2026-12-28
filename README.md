# vibe-ui-skills

15 UI and motion skills for AI coding agents. Ask your agent to "make this button feel alive" or "stop this looking like every AI site" and it has concrete patterns, timings and code to work from.

Each skill is a folder in the [Agent Skills](https://agentskills.io/specification) format: a short `SKILL.md` your agent reads when the task matches, a `reference.md` with extra variants and code it opens only when needed, and a self-contained `example.html` you can open in a browser. No build step and no runtime dependencies to add to your project.

## Install

### Any supported agent (Node.js required)

```sh
npx skills add MendhiVadi/vibe-ui-skills
```

This uses the [`skills` CLI](https://github.com/vercel-labs/skills), which asks which skills and which agents. Add `-g` to install for your user instead of the current project.

### Without Node

```sh
git clone https://github.com/MendhiVadi/vibe-ui-skills
cd vibe-ui-skills
```

macOS, Linux or Git Bash:

```sh
./install.sh claude
```

Windows PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -File .\install.ps1 claude
```

| Target | Installs to |
|---|---|
| `claude` | `~/.claude/skills` |
| `agents` | `~/.agents/skills` (shared folder read by Gemini CLI, GitHub Copilot and others) |
| `gemini` | `~/.gemini/skills` |
| `copilot` | `~/.copilot/skills` |
| any folder path | that folder, for example `.claude/skills` inside one project |

The installer skips a skill that already exists. Pass `--force` (`-Force` in PowerShell) to replace it.

You can also download the ZIP from the green **Code** button and copy the folders inside `skills/` yourself.

### Tools without skill support

Copy the `skills/` folder and [`AGENTS.md`](AGENTS.md) into your project, or add the contents of `AGENTS.md` to your tool's rules file. It tells the agent to open the matching `SKILL.md` before doing UI work.

## Use

Restart your agent, then describe the problem in your own words:

- "The list jumps when I sort it."
- "Add a loading state to this button."
- "My landing page looks flat."
- "Make the like button pop."

You can also name a skill: "use loader-motion here". To see the patterns first, open any `example.html` in a browser.

## Skills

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

## Where this comes from

The patterns are distilled from studying screen recordings of public short-form design and motion videos, frame by frame, plus web research for textures and palettes. The write-ups and example code were produced with AI assistance. No videos, frames, audio or transcripts are included.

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
