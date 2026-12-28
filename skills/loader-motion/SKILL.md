---
name: loader-motion
description: "Use when the user has to wait and the screen must show it - spinners, dot or bar loaders, \"AI is thinking\" indicators, skeleton screens, progress bars with percentages, loading buttons and full-page preloaders. Triggers include \"add a loading state\", \"better spinner\", \"skeleton shimmer\", \"typing dots\", \"progress bar\", \"splash screen\", \"the wait feels long\". For the counting figure use number-change-motion."
license: MIT
---

# loader-motion

A loader answers: is it still working, and how long is left. Unknown length gets a small loop,
known layout a skeleton, known progress a fill and number. A finished wait turns into the result
where the eye already is.
Read reference.md for decorative loaders, the AI-thinking sheet, finer motion detail and the dots
and button morph code.
Working file: `example.html` (ring, dots, skeleton, liquid fill, button to done).

## When to use
| Expected wait (rule of thumb, not measured) | Show |
|---|---|
| under ~1 s | no loader; instant press feedback; delay any spinner ~300 ms |
| ~1 to 3 s, length unknown | spinner, dots or button loading state |
| content into a known layout | skeleton |
| ~10 s or more, length known | determinate fill with percent or step name |
| first load that is truly slow (media, 3D, fonts) | preloader |

Aim to show something real (first result or skeleton) within ~0.4 s of a tap.

## When to avoid
- Fast responses; a 100 ms flash reads as a glitch.
- Fake percentages that stall at 99; use an indeterminate loop.
- Full-page preloader on app screens or often-revisited pages.
- Several loaders moving at once; one per region, one indicator per AI reply.
- Skeletons for an action (save, pay); use the button state.

## Steps
1. Decide what you know: nothing, layout, progress or outcome.
2. Reserve the loader's space or overlay it, so nothing jumps.
3. Delay short loaders; once shown keep them ~500 ms (rule of thumb).
4. Drive fill and number from one real value; never move backwards.
5. Hand off in place (wipe skeleton, morph button, grow preloader element) when work is done, not
   on a timer.
6. Block double submits with `aria-disabled` and a flag, not `disabled`.
7. Handle failure and timeout; a loop with no exit is a bug.
8. Add `role="status"`, `aria-busy` or `role="progressbar"` with a label, then reduced motion.

AI thinking: chat reply gets a status-text shimmer or three dots where the reply will appear;
inline status a compact pulsing dot with a text label; named steps show the real step text (never
fake progress with Step Ladder or typed words). Stop at the first output.

## Timing and easing values
Estimates.

| Pattern | What moves | Timing and easing |
|---|---|---|
| Comet ring | Glowing head, fading tail, ~65 px ring, ~6 px stroke, ~9 px dot. | 1500 ms/turn from 6 o'clock, `cubic-bezier(.4,.15,.6,.85)`; tail 60 to 200 degrees (chosen). |
| Breathing arc | Arc grows ~60 to ~270 degrees while rotating, round ends. | ~1.5 s grow and shrink, ease-in-out; rotation not measured. |
| Elastic dots | 3 dots ~18 px, ~12 px gap, jump ~35 px (or ~23, no bounce), squash on landing, may change colour. | 1000 ms, airborne 430 to 650, delay 100 to 170 (`i*110`); up `cubic-bezier(.2,.7,.4,1)`, down `cubic-bezier(.6,0,.8,.3)`. |
| Pulse bars | 10 to 11 bars ~6 px wide, bump travels, height ~6 to 55 px. | 1.0 to 1.5 s, delay 80 to 100 ms per bar, ease-in-out. |
| Grid ripple | 5x5 squares (~9 px, ~14 lit, pitch ~18) light from centre. | 1.5 s with ~0.3 s all dim; ring delay 250 to 300 ms. |
| Thinking text | Highlight sweeps grey word; three dots hop. | 1550 ms, sweep 900 ms linear, dots 100 ms apart. |
| Skeleton sweep | Light band lights avatar and text bars only. | 1500 ms loop: sweep 1000 linear, rest 500. |
| Skeleton handoff | Wipe swaps placeholders for content in place. | 350 ms `cubic-bezier(.35,.1,.25,1)`, `clip-path: inset()`. |
| Liquid fill | Wavy liquid rises in ~65 px circle as percent counts. | 3.0 s: empty 0.3, fill 1.6 ease-in-out, hold 0.8, drain 0.2; or 10 to 90% sine, 1.9 s each way. Wave drift 900 ms (default). |
| Button to progress | Pill flattens to ~290 x 18 track, fills, becomes "Open file". | To track 230 ease-in-out, fill ~1.65 s near linear, hold 200, back 200. |
| Ring to "Done" | ~46 px ring fills, widens to ~125 x 50 pill. | Fill 1100 ease-in-out, widen 150 to 200, label and tick +100, hold ~800. |
| Check morph | Arc closes, floods to ~68 px disc, tick draws. | Flood 150 with slight swell, tick 150, hold ~900, clear 200. |
| Preloader reveal | Circle grows from the loader, or loader sheet peels off. | Moon to crescent 450 ease-out, circle 700 ease-in; peel: hold 150, 550 ease-in-out. |
| Preloader to page | Centre photo zooms to hero; or a line draws the wordmark, which flies to header. | Zoom 550 ease-in-out after ~300 at 100; line ~1.3 s, logo 200 ease-out, headline lines 70 apart. |
| Preloader type/steps | Split-flap brand name, or step list with current row lit. | Word ~450 ms, tiles 50 to 100 apart; row 400 ease-out every ~550. |
| Counter | Rolls while loading. | Roll ~70 ms, a step every ~130 ms. |

## Small working example
Ring, skeleton sweep and a button that ends in "Done". Save as `.html`.

```html
<!doctype html>
<meta charset="utf-8">
<style>
  body { margin:0; min-height:100vh; display:grid; place-content:center; justify-items:center; gap:28px; font:600 14px system-ui; background:#f3efe6 }
  .ring { width:65px; height:65px; border-radius:50%; background:conic-gradient(#0000 25%, #0f766e); mask:radial-gradient(farthest-side, #0000 calc(100% - 6px), #000 calc(100% - 5px)); animation:spin 1500ms cubic-bezier(.4,.15,.6,.85) infinite }
  @keyframes spin { from { rotate:180deg } to { rotate:540deg } }
  .bone { width:200px; height:12px; border-radius:6px; background:#ddd5c5; overflow:hidden }
  .bone::after { content:""; display:block; height:100%; background:linear-gradient(90deg,#0000,#fff,#0000); animation:sweep 1500ms linear infinite }
  @keyframes sweep { 0% { translate:-100% } 66.7%, 100% { translate:100% } }
  button { width:150px; height:50px; border:0; border-radius:25px; background:#1d2321; color:#fff; font:inherit; cursor:pointer }
  button[aria-busy="true"] { animation:breathe 1100ms ease-in-out infinite }
  button:focus-visible { outline:2px solid #d9603b; outline-offset:3px }
  @keyframes breathe { 50% { opacity:.45 } }
  @media (prefers-reduced-motion:reduce) { .ring { animation:breathe 2000ms ease-in-out infinite } .bone::after { display:none } button[aria-busy="true"] { animation:none } }
</style>
<div role="status" aria-label="Loading"><div class="ring"></div></div>
<div role="status" aria-busy="true" aria-label="Loading content"><div class="bone"></div></div>
<button type="button">Publish</button>
<div id="say" role="status"></div>
<script>
  const b = document.querySelector('button');
  b.onclick = async () => {
    if (b.ariaBusy === 'true') return;
    b.ariaBusy = 'true'; b.textContent = say.textContent = 'Publishing';
    await new Promise(r => setTimeout(r, 1100));          // stand-in for the request; add try/catch
    b.ariaBusy = 'false'; b.textContent = 'Done'; say.textContent = 'Published';
  };
</script>
```

The shape morph into ring and "Done" pill is in `example.html`.

## Reduced motion
No spinning, sweeping, hopping, waves or morph travel. Static ring or dots with visible text, or a
slow opacity pulse (~2 s, a default). Skeletons stay flat and crossfade in ~150 ms. Determinate
progress still updates, in steps. Buttons swap label only. Skip preloader reveals. Check
`matchMedia` for JS animations.

## Common mistakes
- A spinner for a wait too short to read.
- A perfectly even spin where a speeding and slowing one was intended.
- Dots or bars moving together; the stagger is the effect.
- Skeleton shapes that do not match content.
- A preloader that plays in full after the page is ready; cap it and allow skip.
- Percent and fill on separate timers.
- `disabled` on a loading button.
- Announcing every percent; use `role="progressbar"` and announce the end.
- Counting digits without `tabular-nums`.
- `clip-path` on the button, clipping its focus ring; clip an inner shape.

Sources: frame studies of reels 5, 6, 13, 34, 65, 81, 89, 91.
