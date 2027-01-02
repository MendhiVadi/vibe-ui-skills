---
name: inspo
description: "Use when the user types /inspo or asks to browse design inspiration - \"show me some landing pages\", \"give me ideas for the design\", \"let me pick a style\", \"what does this colour mean\", \"I don't know how it should look\" - or pastes a prompt copied from the Vibe UI pages (it starts with \"Build this with the /inspo reference\"). Opens three local pages to pick from: full landing pages with signature animations, UI elements, and colours and designs."
license: MIT
---

# inspo

Opens three pages on the user's own computer where they can see things moving and pick what they want:

1. **Landing pages:** 12 complete pages, each built around one signature animation (rotating wheel, exploded view, sideways scroll, zoom through a window and more), plus about 100 smaller ideas.
2. **UI elements:** live buttons, menus, toggles, loaders, forms, transitions and more.
3. **Colours and designs:** what each colour usually suggests, with palettes, textures and named styles.

Each item has a button that copies a prompt. The user pastes it back to you.

## Open the pages

Run `open.cjs` from the folder this file is in. It needs Node.js 18 or newer.

```sh
node "<this skill's folder>/open.cjs"
```

- One page only: add `landing`, `elements` or `colours`. Stop the site: `open.cjs stop`.
- It returns at once; the site keeps running in the background and stops after two hours unused.
- If your sandbox blocks local servers or opening a browser, ask for permission to run it outside the sandbox. If the browser still does not open, run it with `--no-open` and give the user the links it prints.
- No Node.js: say so, and point to https://nodejs.org. Do not install it yourself.

Then tell the user in one or two lines what opened, and to press **Copy prompt** or **Use this** and paste the result here. Stop and wait. Do not choose for them unless they ask you to.

## When the user pastes a prompt

1. **Look at the frames first** when the prompt lists them. Read the contact sheet image, then single frames where you need detail. Each has a label: scroll progress in percent, or seconds. They show what the animation does between start and end. Use the local path; if the file is not there, use the GitHub link.
2. **Read the code** in the prompt, or the file it names. It is a working version of the effect: keep its mechanism, numbers and order of events.
3. **Fit it to the user's project.** Use their framework, content, brand colours and type. The demo's brand, copy and drawings are placeholders. Ask for the content if there is none.
4. **Check it moves the same way.** Run the page, capture it at the same progress points or times, and compare with the frames. Also check a 390 px wide screen and `prefers-reduced-motion`.

Colour meanings are common associations, not rules, and change with culture, shade and what sits beside them. Use them to start a choice, then judge the real screen.

## Related skills

When they are installed: `web-scroll-effects` for more scroll work, `colour-palettes` to turn a palette into roles, `surface-textures` and `visual-styles` for the look, and `ui-craft-checklist` for a last pass.
