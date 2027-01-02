---
name: inspo
description: "Use when the user types /inspo or asks to browse design inspiration - \"show me some landing pages\", \"give me ideas for the design\", \"let me pick a style\", \"what does this colour mean\", \"I don't know how it should look\" - or asks what would make their interface better, or pastes a prompt copied from the Vibe UI pages (it starts with \"Build this with the /inspo reference\"). Opens four local pages: landing pages with scroll animations, UI elements, colours and designs, and a review of the user's own project with suggested changes. Also fixes small obvious interface faults."
license: MIT
---

# inspo

Opens four pages on the user's own computer:

1. **Landing pages:** 12 complete pages, each built around one scroll animation, plus about 100 smaller ideas.
2. **UI elements:** live buttons, menus, toggles, loaders, forms, transitions and more.
3. **Colours and designs:** what each colour usually suggests, with palettes, textures and named styles.
4. **Your project:** the changes you suggest for the project you are working in. You fill this page.

A plain `/inspo` means all of steps 1 to 4 below. If the user only wants to browse, or there is no interface in this folder yet, do step 1 and stop. If they say not to change anything, skip step 2.

## 1. Open the pages

Run the `open.cjs` that sits next to this file, by its full path, from any folder. It needs Node.js 18 or newer.

```sh
node "<this skill's folder>/open.cjs" --for "<project name>"
```

- Leave out `--for` when you will not review a project. Fourth page only: add `review`. Others: `landing`, `elements`, `colours`. Stop the site: `open.cjs stop`.
- It returns at once; the site keeps running in the background and stops after two hours unused.
- If your sandbox blocks local servers or opening a browser, ask for permission to run it outside the sandbox. If the browser still does not open, run it with `--no-open` and give the user the links it prints.
- No Node.js: say so, and point to https://nodejs.org. Do not install it yourself.

Tell the user in one or two lines that the pages are open to browse, and that you are now looking at their project. Then go on.

## 2. Fix the obvious basics yourself

Look at the real screens if you can: run the app, or open a static page in a browser, at about 1280 px and 390 px wide. Otherwise read the components and styles. Fix what is clearly wrong and small, without asking:

- **Press and hover:** buttons and links with no pressed, hover or visible focus state. Press: scale to about 0.97 in 80 to 120 ms.
- **Timing:** motion that is slow, instant or `transition: all`. Small controls 100 to 200 ms, panels 200 to 300 ms, ease-out going in. Animate `transform` and `opacity`. Respect `prefers-reduced-motion`.
- **Spacing:** uneven gaps and padding between things of the same kind. Use the project's own scale.
- **Alignment:** edges, baselines and icons that are nearly in line but not quite.
- **Layering:** menus, dialogs, toasts or sticky bars that sit under something they should cover (`z-index`, stacking contexts, `overflow`).
- **Size and overflow:** tap targets under 40 px (buttons may grow a little for this), text cut off, sideways scrolling at 390 px, layout that jumps when content loads.

Limits: styles and markup only. Do not change behaviour, data, wording, brand colours, fonts or the order and arrangement of sections; those are suggestions for step 3. Letting a row wrap on a phone is fine. Add no packages. About a dozen fixes at most, in the project's own style. Leave files with somebody's unfinished edits alone. Do not commit. Run the project's own checks afterwards and undo anything that breaks them. Keep a list of what you changed.

## 3. Review the project on the strongest model you have

Good judgement matters more than speed here, so use the most capable model that is available:

- **If you can start a subagent and choose its model** (Claude Code: the Agent tool with `model`), start one read-only reviewer on the strongest tier it offers. In Claude Code that is `fable`, then `opus` if `fable` is not available; not Sonnet or Haiku. Give it the project path, what the product is, the screens that matter, and the format in step 4.
- **If you are already on the strongest model, or cannot choose one,** review it yourself with the highest reasoning setting you can use. If a stronger model exists that only the user can switch to, say so in one line.
- Never claim a stronger model was used when it was not. Put the real one in `reviewedBy`.

Choose about 6 to 9 changes that suit **this** product and its users, most useful first:

- **3 or 4 animations.** Name the exact place and trigger. When one of the 12 pages shows that same motion, set `example` to its id, and leave it out when the likeness is loose: `wheel` `explode` `assemble` `sideways` `stack` `zoom` `split` `tunnel` `words` `route` `ring` `sky`. A tool used all day needs small, quick motion, not a scroll show. Say that, and suggest small ones.
- **1 or 2 theme changes:** colour, type or surface, with exact hex values that pass contrast.
- **Layout and anything else** that holds the interface back: hierarchy, empty states, mobile, clarity.

Say what you saw that led to each one. No general advice that would fit any site.

## 4. Send it to the fourth page

Write this as a JSON file in a temporary folder, not in the project. Then run `node "<this skill's folder>/open.cjs" send "<that file>"`. The open page fills in by itself.

```json
{
  "project": "Name",
  "summary": "One or two plain sentences on what works and what holds it back.",
  "reviewedBy": "the model name only",
  "fixed": [{ "title": "Buttons now react when pressed", "where": "src/Button.css", "change": "Scale to 0.97 in 100 ms" }],
  "items": [{
    "kind": "animation",
    "title": "Let the dashboard build itself as people scroll",
    "why": "The first screen describes the product but never shows it.",
    "what": "Pieces of the real dashboard fly in and lock together over about three screens of scroll.",
    "where": "Landing page, under the headline (src/pages/index.tsx)",
    "effort": "medium",
    "example": "assemble",
    "colours": []
  }]
}
```

`kind` is `animation`, `theme`, `layout` or `other`. `effort` is `small`, `medium` or `large`. `example` and `colours` are optional. Leave secrets, keys and personal data out.

Then tell the user what you fixed in a few lines, and that your suggestions are on the **Your project** page: tick what they like, press **Copy prompt**, and paste it here. Stop there. Do not build the suggestions until they choose.

## When the user pastes a prompt

For a list of changes from the fourth page, do them one at a time, in order, and check each before the next.

1. **Watch the video first** when the prompt names one. The user may have attached it; if not, use the local path, then the GitHub link. Take your own screenshots from it with the `ffmpeg` commands in the prompt (about 4 a second over the whole video, then about 12 a second around anything fast), look at them in order, and tell the user in a few lines what moves, in what order, and where it rests. If you cannot open video or have no tool for it, use the ready-made labelled frames the prompt lists.
2. **Read the code** in the prompt, or the file it names. It is a working version of the effect: keep its mechanism, numbers and order of events.
3. **Fit it to the user's project.** Use their framework, content, brand colours and type. The demo's brand, copy and drawings are placeholders. Ask for the content if there is none.
4. **Check it moves the same way.** Run the page, capture it at the same moments, and compare with the video. Also check a 390 px wide screen and `prefers-reduced-motion`.

Colour meanings are common associations, not rules, and change with culture, shade and what sits beside them. Use them to start a choice, then judge the real screen.

## Related skills

When they are installed: `web-scroll-effects` for more scroll work, `colour-palettes` to turn a palette into roles, `surface-textures` and `visual-styles` for the look, and `ui-craft-checklist` for a last pass.
