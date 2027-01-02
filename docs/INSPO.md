# The /inspo command

`/inspo` opens four pages on your own computer. You look at things moving, press a button on the one you like, and paste the prompt into your AI tool.

| Page | What is on it |
|---|---|
| 1. Landing pages | 12 complete pages, each built around one animation, and 103 smaller ideas |
| 2. UI elements | Live buttons, menus, toggles, forms, loaders, numbers, icons, dialogs, hover and scroll effects, by type |
| 3. Colours and designs | What 14 colours usually suggest, then palettes, textures and named styles |
| 4. Your project | Changes your AI suggests for the project you are in, and the small faults it has already fixed |

![The landing pages](images/landing.jpg)

## Use it

1. Install once: `npx github:MendhiVadi/vibe-ui-skills`, and choose your AI tool. You need [Node.js](https://nodejs.org) 18 or newer.
2. In your AI tool, run the skill:

   | Tool | Type |
   |---|---|
   | Claude Code | `/inspo` |
   | Codex | `$inspo`, or pick it from `/skills` |
   | Any other tool | "Use the inspo skill" |
   | No AI tool | `npx github:MendhiVadi/vibe-ui-skills inspo` in a terminal |

3. Hover over a page to see it move. Press **Copy prompt** or **Use this**, and paste it into your AI tool.

One page only: `/inspo landing`, `/inspo elements`, `/inspo colours` or `/inspo review`. To stop the site: `/inspo stop`. It also stops by itself after two hours unused.

## Your project

When you run `/inspo` inside a project, your AI tool also:

1. **Fixes small obvious faults.** Buttons with no pressed or focus state, slow or missing transitions, uneven spacing, things nearly in line, menus and dialogs that open behind something, text cut off on a phone. It changes styles and markup only, adds no packages and does not commit. To undo it, discard the changes in git or ask your AI to revert them.
2. **Reviews the interface** on the strongest model it can use. In Claude Code that is a separate reviewer on a higher model. Other tools may not let a skill choose the model. Then the one you picked does the review, and the page shows which one it was.
3. **Sends a list to page 4:** three or four animations that suit your product, one or two colour or type changes, and layout fixes. Tick what you want, press **Copy prompt** and paste it back. Nothing on the list is built until you choose it.

![Suggested changes for a project](images/review.jpg)

A stronger model uses more of your plan. Say "/inspo, just browsing" to open the pages only, or "/inspo, do not change anything" to get the list without the fixes.

The review is saved in `~/.vibe-ui/review.json` on your computer, and the next review replaces it. Your AI tool reads your project in the usual way, under its own terms.

## What the prompt contains

For a full landing page:

- what the animation does, in steps
- the exact numbers: section height, angles, easing, offsets, times
- a 60 frames a second video of it, and how to take screenshots from that video before building
- eight ready-made labelled frames, for an AI that cannot open video
- the working CSS and JavaScript
- what changes on a phone, and the mistakes that break the effect

Frames of a scroll animation are labelled by how far you have scrolled (0% to 100%), because its speed is up to the visitor. Frames of an animation that runs by itself are labelled in seconds, spaced to suit its speed.

![Eight frames of the exploded view](../app/inspo/frames/explode-sheet.jpg)

Smaller ideas and UI elements copy their name, timings, CSS and where to find the working demo. Palettes copy their colours by role.

### In ChatGPT or another chat

1. Press **Copy prompt** and paste it.
2. Press **Save video** and attach the video to the same message.

The prompt tells the AI to take about four screenshots a second across the video, look closer where things change quickly, tell you what moves and in what order, and only then build. A coding tool on your computer finds the video by itself, so you can skip step 2.

If your AI cannot open video, press **Copy frames** on the full page and paste that picture instead. The prompt also carries GitHub links to all of it.

## The 12 pages

| | |
|---|---|
| ![Rotating wheel](../app/inspo/frames/wheel-5.jpg) **Rotating wheel**, for a restaurant | ![Exploded view](../app/inspo/frames/explode-5.jpg) **Exploded view**, for a product |
| ![Sideways journey](../app/inspo/frames/sideways-4.jpg) **Sideways journey**, for an event | ![Stacked sheets](../app/inspo/frames/stack-4.jpg) **Stacked sheets**, for an agency |
| ![Zoom through a window](../app/inspo/frames/zoom-4.jpg) **Zoom through a window**, for a hotel | ![Pieces become the product](../app/inspo/frames/assemble-4.jpg) **Pieces become the product**, for software |
| ![Split screen](../app/inspo/frames/split-4.jpg) **Split screen, opposite ways**, for a portfolio | ![Flight through depth](../app/inspo/frames/tunnel-3.jpg) **Flight through depth**, for an AI tool |
| ![Record ring](../app/inspo/frames/ring-4.jpg) **Record ring**, for a shop | ![A route that draws itself](../app/inspo/frames/route-4.jpg) **A route that draws itself**, for a delivery service |
| ![Words that fill](../app/inspo/frames/words-4.jpg) **Words that fill, a meadow that grows**, for a charity | ![Day turns to night](../app/inspo/frames/sky-4.jpg) **Day turns to night**, for an app |

They are original designs for invented brands, so you can use them freely under the [MIT licence](../LICENSE). Most also link to published articles or demos where the same kind of animation is used. Those sites belong to their owners: learn from them, do not copy them.

## The colour guide

![The colour guide](images/colours.jpg)

Each colour says what it usually suggests, what it is good for, what to be careful about, what it means in different places and what goes with it. These are common associations, not rules. Check with the people you are designing for.

## How it works

- Installing the `inspo` skill also saves a copy of the app in `~/.vibe-ui/app`, so the pages open from any project and work offline. Removing the skill from your last tool removes that copy.
- The skill runs `open.cjs`, which starts the local site in the background and opens the pages. If the saved copy is missing, as it is after a skills-only install, it uses `npx` to fetch the app from GitHub.
- The pages are served on `127.0.0.1` only, behind the same private link as the rest of the site. See [security](SECURITY.md).

## Changing the pages

- `app/inspo/full-<id>.html` is one self-contained page. Its animation is in `<style data-signature>` and `<script data-signature>`, and its description in `<script id="brief">`. The prompt is built from those three, so keep them in step.
- `#signature` says how frames are taken: `data-capture="scroll"`, with optional positions in `data-at="0,7,14"`, or `data-capture="time"` with `data-interval` in seconds.
- After changing a page, take its frames and record its video again: `node tools/capture-frames.cjs <id>` and `node tools/record-video.cjs <id>`. Both need Chrome or Edge, and Node.js 22 or newer. The video also needs [ffmpeg](https://ffmpeg.org).
- Keep it smooth: animate `transform` and `opacity` on the element that moves. Do not drive a big drawing through a CSS variable on its parent, because the browser then restyles and redraws all of it on every frame.
- `smooth-scroll.js` glides mouse wheel scrolling on the full pages. Touch, keyboard and reduced motion are left to the browser.
- List a new page in `app/inspo/pages.js`. `node --test test/` checks that every page is complete.
- `landing-*.html`, `palettes-*.html` and `textures-*.html` are generated. Do not edit them by hand.
