# UI and motion skills

Before building or changing anything visual, pick the matching skill below, read its `SKILL.md` in full, and follow it. Read only the skills the task needs. Open the `reference.md` beside it only when `SKILL.md` points you there. Each folder also has a working `example.html`.

A person can browse live demos of the patterns with `npx github:MendhiVadi/vibe-ui-skills start`, and ask the assistant on that site which one to use (it needs their own Gemini API key, saved in Settings). You do not need the site or any key to use the skills, and should not ask for one.

Treat timings and colours marked as estimates as starting points. Respect the project's existing design system over any default in a skill.

### Browse

| Skill | Reach for it when |
|---|---|
| [`inspo`](skills/inspo/SKILL.md) | The user types `/inspo`, wants to look at designs and pick one, asks what would improve their interface, or pastes a prompt that starts with "Build this with the /inspo reference" |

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
