---
name: loader-motion
description: "Use when the user has to wait and the screen must show it - spinners and rings, dot or bar loaders, \"AI is thinking\" indicators, skeleton screens, progress bars and fills with a percentage, a button that shows loading and then success, or a full-page preloader that hands off to the page. Use it when the user says \"add a loading state\", \"make a better spinner\", \"skeleton loader\", \"shimmer\", \"typing dots\", \"progress bar\", \"loading button\", \"preloader\", \"splash screen\" or \"the wait feels long\". Also for showing that an AI is thinking. For the counting percentage number-change-motion; for the success tick icon-state-motion."
license: MIT
---

# loader-motion

A loader answers two questions: is it still working, and how long is left. Pick the mechanism by
what you know. Unknown length gets a small loop. Known layout gets a skeleton. Known progress
gets a fill and a number. A finished wait should turn into the result where the eye already is,
not vanish and reappear somewhere else.

Source: frame study of screen-recorded reels (reel13,
reel06, the skeleton and button-to-progress items of reel05, and reels 81, 65 and 34). Values are estimates
measured from frames. Loop times are demo timing, not real load times. The working file is
`example.html` in this folder (ring, dots, skeleton, liquid fill, button to done).

## When to use
- A request, upload, export or AI reply that the user is waiting on.
- Content whose layout is known before the data arrives (cards, lists, profiles).
- A job with real measurable progress or named steps.
- A first page load that is genuinely slow (heavy media, 3D, fonts).

Which one, by wait length. The notes give no thresholds. These are **general rules of thumb, not
measurements**:

| Expected wait | Show |
|---|---|
| under ~1 s | no loader (keep instant press feedback). Delay any spinner by ~300 ms |
| short, ~1 to 3 s, length unknown | spinner, dots, or a loading state inside the button |
| content loading into a known layout | skeleton |
| long, ~10 s or more, length known | determinate bar or fill with a percentage or step name |

## When to avoid
- Fast responses. A loader that flashes for 100 ms reads as a glitch.
- Fake percentages that stall at 99. If you cannot measure it, use an indeterminate loop.
- A full-page preloader on an app screen or a page people revisit often.
- Several loaders moving at once on one screen. One per region.
- Skeletons for an action (save, pay). Use the button state.

## Patterns and measured values (estimates)

| Pattern | What moves | Timing and easing |
|---|---|---|
| 1. Comet ring (unknown length) | White head with glow runs clockwise on a thin ring, fading tail behind. ~65 px ring, ~6 px stroke, ~9 px dot. | Period ~1.5 s. Slow near 6 o'clock, fast over the top. Tail stretches when fast, bunches when slow. |
| 1b. Breathing arc | An arc on a faint full ring rotates while it grows from ~60 to ~270 degrees and shrinks again. Rounded ends. | One grow and shrink ~1.5 s, ease-in-out on each end. Rotation rate not measured. |
| 2a. Elastic dots | Three ~18 px dots, ~12 px gap, jump ~35 px in turn, squash on landing, change colour in the air. A second version hops ~23 px (just over the spacing) with no visible bounce. | Period 1.0 s, airborne ~0.43 to 0.65 s, stagger ~100 to 170 ms (both seen). Ease-out up, hang, ease-in down. |
| 2b. Pulse bars | ~10 to 11 bars, ~6 px wide, a tall bump travels left to right (height ~6 to 55 px, brighter when tall). | Period ~1.0 to 1.5 s, each neighbour peaks ~80 to 100 ms later (both seen). Constant travel, bell-shaped heights. |
| 2c. Grid ripple | 5x5 squares (~9 px, ~14 px lit, pitch ~18 px) light outward from the centre. | Period ~1.5 s with ~0.3 s all dim. Notes read ~250 to 300 ms per ring. |
| 2d. Thinking text | A highlight sweeps a grey word; three dots hop. | Period ~1.5 to 1.6 s, sweep ~0.9 s linear, dots ~100 ms apart. |
| 3a. Skeleton sweep | A light band crosses the card, lighting only the avatar and text bars. | Sweep ~1.0 s + rest ~0.5 s, near linear. |
| 3b. Skeleton handoff | A wipe edge travels left to right, swapping placeholders for content in the same positions. | Wipe ~350 ms, roughly even, soft finish. No layout shift. |
| 4. Liquid fill (known progress) | Wavy liquid rises in a ~65 px circle while the percentage counts. | ~3.0 to 3.75 s loop (both seen). One: empty ~0.3 s, fill ~1.6 s ease-in-out, hold ~0.8 s, drain ~0.2 s. Other: ~10% to ~90% and back, ~1.9 s each way, smooth sine. |
| 5a. Button to progress | Pill flattens into a thin track (~290 x 18 px), fills with a percent, turns into "Open file". | To track ~230 ms ease-in-out, fill ~1.65 s near linear, hold ~200 ms, back ~200 ms. |
| 5b. Ring to "Done" pill | ~46 px ring fills, widens to a ~125 x 50 px pill; label and tick follow. | Fill ~1.1 s ease-in-out, widen ~150 to 200 ms, label ~100 ms later, "Done" holds ~0.8 s. |
| 5c. Check morph | Arc closes a ring, ring floods to a disc (~68 px), tick draws. | Flood ~150 ms with a slight swell, tick ~150 ms, hold ~0.9 s, clear ~200 ms. |
| 6a. Preloader: shape reveal or peel | Count ends, then a circle grows from the loader's moon, or the loader sheet peels off the page. | Moon to crescent ~450 ms ease-out, circle ~700 ms ease-in. Peel: hold ~150 ms, ~550 ms ease-in-out. |
| 6b. Preloader: element becomes page | Last centred photo zooms to the hero; or a line draws the wordmark, which flies to the header. | Zoom ~550 ms ease-in-out after ~300 ms at 100. Line ~1.3 s, logo move ~200 ms ease-out, headline lines ~70 ms apart. |
| 6c. Preloader: type and steps | Split-flap tiles flip to the brand name; or a step list scrolls up, current step highlighted. | Word change ~450 ms, tiles 50 to 100 ms apart. Row step ~400 ms ease-out, every ~550 ms. |

Also in the grid: hourglass (~1 to 3 s: drain ~0.5 to 2.1 s, flip ~0.23 to 0.6 s overshooting
~10 to 20 degrees), a dot on a figure eight (~1.0 to 1.9 s) and a Newton's cradle (~1.5 s).
Decorative; use rarely. Labels seen in a later 49 tile grid but not measured: Bar Wave, Dot Grid,
Infinity, Tile Loader, Pulse.

A later 20 loader grid (one accent, one ink, one grey on white or black) adds these, estimates:

| Loader | What moves | Period |
|---|---|---|
| Gooey merge | 3 discs slide together with liquid necks into one blob while the row turns, ease-in-out. | ~1.25 s |
| Gyroscope | 2 to 3 rings turn on different 3D axes, circle to line and back, near linear. | not measured |
| Folding square | 4 small squares in a diamond fold away one at a time (~300 ms apart), paler back face. | ~2.5 s |
| DNA helix | Dotted rungs turn on a tilted axis, each offset in phase. | not measured |
| Odometer | 3 digit wheels roll 000 to 100 (~3 s), hold ~800 ms, roll back ~800 ms. | ~5 s |
| Bending bar (known progress) | Line sags and straightens as the value rises; percentage tooltip rides the head. | ~5 s (fill ~3 s) |
| Rolling square; spirograph | A square tips corner over corner in place; a line traces an eight petal flower. | spirograph ~5 s |

The same grid widens earlier values: figure eight 1.0 to 2.5 s a lap; hourglass cycle 1 to 5 s (flip
~230 to 600 ms); Newton's cradle 1.25 to 1.5 s; liquid fill loop 3.0 to 5 s; grid ripple 1.5 to 2.5 s
(5x5 or 7x7); shape morph 2.0 to 3.3 s (each shape holds ~700 ms, each morph ~400 ms). Listed by label
only: endless stairs, dot sphere, heartbeat, iso shuffle, pendulum wave.

## Showing that an AI is thinking

From a sheet of 25 small indicators running side by side. Periods are estimates. Sizes are
recording px in a cell about 131 x 148.

| Group | Indicator | What moves | Period | Stagger |
|---|---|---|---|---|
| Dots | Elastic Dots | 3 dots hop ~23 px, 20 px apart | 1.0 s | ~170 ms |
| Dots | Liquid Merge | 2 dots slide together and apart, thin neck between, sine | 0.5 s | none (mirrored) |
| Pulse | Pulse Core | centre dot scales ~8 to 16 to 8 px, holds at both ends | 1.0 s | none |
| Pulse | Focus Frame | 4 corner brackets open ~23 to 49 px and close, ease-in-out | 1.0 s | none |
| Wave | Waveform | ~11 bars, a diamond shaped swell travels left to right | 1.0 s | ~80 ms |
| Wave | Pendulum | bob swings ~26 px each side on a shallow arc, short trail, sine | 1.0 s | trail lags |
| Text | Type Cursor | a short word typed, block cursor blinks, holds ~300 ms, clears | 1.0 s | ~130 ms per letter |
| Text | Cipher Lock | 4 slots flicker symbols, lock left to right into a word | 1.0 s | ~130 ms per letter |
| Steps | Step Ladder | 4 bars fill in turn, hold ~500 ms, reset | 1.0 s | ~100 ms per bar |
| Flip | Folding Grid | 2x2 tiles, one squashes to a sliver and shows the accent, clockwise | 1.0 s | ~250 ms per tile |
| Flip | Hourglass | sand drains ~500 ms, flips ~230 ms with ~10 to 15 degree overshoot | 1.0 s | drain then flip |
| Shape | Morph Poly | outline goes hexagon, square, triangle and back, rotating slowly | 2.0 s | none |

Seen but not timed closely (1.0 s unless shown): Token Stream, Matrix Scan, Orbital Pair, Neural
Spark, Phase Dial, Cube Wire (2.0 s), Ripple Ping (0.5 s), Shimmer Bar, Radar Sweep, Prism Split,
Lissajous, Orbit Ring, Spark Burst.

Choosing one (rule of thumb, not measured):
- Chat reply: a shimmer on the status text or three dots, next to where the reply will appear.
- Inline status (row, button, toolbar): a compact glyph such as Pulse Core, with a text label.
- Named steps: show the real step text. Do not fake progress with Step Ladder or typed words.
- Never more than one indicator per response. Stop it as soon as the first output arrives.

## Steps
1. Decide what you know: nothing (1, 2), the layout (3), the progress (4), the outcome (5).
2. Reserve the loader's space, or overlay it, so nothing jumps when it appears or leaves.
3. Delay short loaders, and once shown keep them ~500 ms (rule of thumb) to avoid a flash.
4. Drive determinate fills and numbers from the same real value. Never move backwards.
5. Hand off in place: wipe the skeleton, morph the button, or grow the preloader element into
   the page. Start the handoff when the work is done, not when a timer ends.
6. Block double submits without `disabled`, which drops focus: ignore clicks and set
   `aria-disabled`.
7. Handle failure and timeout. A loop with no exit is a bug.
8. Add `role="status"`, `aria-busy` or `role="progressbar"` with a text label, then the
   reduced-motion path.

## Timing and easing values
- Ring: 1500 ms per turn, start at 6 o'clock, `cubic-bezier(.4,.15,.6,.85)`; tail 60 to 200
  degrees over the same period (arc lengths are chosen, not measured).
- Dots: 1000 ms, delay `i * 110ms`; up `cubic-bezier(.2,.7,.4,1)`, down `cubic-bezier(.6,0,.8,.3)`.
- Bars: 1500 ms, delay `i * 100ms`, `ease-in-out`. Grid: 1500 ms, delay `ring * 280ms`.
  Thinking text: 1550 ms, sweep 900 ms `linear`, dot delay 100 ms.
- Skeleton: 1500 ms loop, band moves in the first 1000 ms, `linear`. Wipe 350 ms
  `cubic-bezier(.35,.1,.25,1)` with `clip-path: inset()`.
- Liquid: 3000 ms, fill `ease-in-out`. Wave drift 900 ms linear (not measured; a default).
- Button: shape 230 ms `ease-in-out`, ring fill 1100 ms, pill 180 ms, label and tick at +100 ms,
  tick draw 150 ms with `stroke-dashoffset`.
- Preloaders: see rows 6a to 6c. Counter rolls are ~70 ms, in steps ~130 ms apart.

## Small working example

Ring, dots, skeleton sweep and a button that ends in "Done". Save as `.html`.

```html
<!doctype html>
<meta charset="utf-8">
<style>
  body { margin:0; min-height:100vh; display:grid; place-content:center; justify-items:center; gap:28px;
         font:600 14px system-ui; background:#f3efe6; }
  .ring { width:65px; height:65px; border-radius:50%; background:conic-gradient(#0000 25%, #0f766e);
          -webkit-mask:radial-gradient(farthest-side, #0000 calc(100% - 6px), #000 calc(100% - 5px));
          mask:radial-gradient(farthest-side, #0000 calc(100% - 6px), #000 calc(100% - 5px));
          animation:spin 1500ms cubic-bezier(.4,.15,.6,.85) infinite; }
  @keyframes spin { from { transform:rotate(180deg); } to { transform:rotate(540deg); } }
  .dots { display:flex; gap:12px; padding-top:35px; }
  .dots i { width:18px; height:18px; border-radius:50%; background:#0f766e;
            animation:hop 1000ms infinite; animation-delay:calc(var(--i) * 110ms); }
  @keyframes hop {
    0% { transform:none; animation-timing-function:cubic-bezier(.2,.7,.4,1); }
    30%, 38% { transform:translateY(-35px); animation-timing-function:cubic-bezier(.6,0,.8,.3); }
    65% { transform:none; }
    72% { transform:scale(1.35,.65); }
    82% { transform:scale(.92,1.1); }
    92%, 100% { transform:none; }
  }
  .bone { width:200px; height:12px; border-radius:6px; background:#ddd5c5; overflow:hidden; }
  .bone::after { content:""; display:block; width:200px; height:100%; background:linear-gradient(90deg, #0000, #fff, #0000);
          animation:sweep 1500ms linear infinite; }
  @keyframes sweep { 0% { transform:translateX(-100%); } 66.7%, 100% { transform:translateX(100%); } }
  button { position:relative; width:150px; height:50px; border:0; background:none; color:#fff; font:inherit; cursor:pointer; }
  button span { position:absolute; inset:0; display:grid; place-items:center; }
  button .shape { background:#1d2321; clip-path:inset(0 0 round 25px); transition:clip-path 230ms ease-in-out, background-color 230ms; }
  button[aria-busy="true"] .shape { clip-path:inset(2px 52px round 23px); background:#0f766e; animation:breathe 1100ms ease-in-out; }
  button[data-done] .shape { clip-path:inset(0 12.5px round 25px); background:#0f766e; transition-duration:180ms; }
  button[aria-busy="true"] .lbl { opacity:0; }
  button:focus-visible { outline:2px solid #d9603b; outline-offset:3px; }
  @keyframes breathe { 50% { opacity:.45; } }
  @media (prefers-reduced-motion: reduce) {
    .ring, .dots i { animation:breathe 2000ms ease-in-out infinite; }
    .bone::after { display:none; }
    button .shape { transition:none; }
  }
</style>
<div role="status" aria-label="Loading"><div class="ring"></div></div>
<div class="dots" role="status" aria-label="Writing a reply">
  <i style="--i:0"></i><i style="--i:1"></i><i style="--i:2"></i>
</div>
<div role="status" aria-busy="true" aria-label="Loading content"><div class="bone"></div></div>
<button type="button"><span class="shape"></span><span class="lbl">Publish</span></button>
<div id="say" role="status"></div>
<script>
  const b = document.querySelector('button'), lbl = b.querySelector('.lbl'), say = document.getElementById('say');
  const work = () => new Promise(done => setTimeout(done, 1100));   // stand-in for the real request
  b.onclick = async () => {
    if (b.getAttribute('aria-busy') === 'true') return;
    if ('done' in b.dataset) {                                      // press again to reset
      delete b.dataset.done; lbl.textContent = 'Publish'; say.textContent = '';
      return;
    }
    b.setAttribute('aria-busy', 'true'); say.textContent = 'Publishing';
    await work();                                                   // add try/catch for failure
    b.setAttribute('aria-busy', 'false'); b.dataset.done = '';
    lbl.textContent = 'Done'; say.textContent = 'Published';
  };
</script>
```

## Reduced motion
No spinning, sweeping, hopping, waves or morph travel. Show a static ring or dots with visible
text, or a slow opacity pulse (~2 s, a default; the reels show no reduced-motion path). Skeletons
stay as flat blocks and crossfade to content in ~150 ms. Determinate progress keeps updating:
set the level and number in steps. A button swaps its label (Publishing, Done) with no travel.
Skip preloader reveals and show the page, or crossfade. Check `matchMedia` for JS animations.

## Common mistakes
- Showing a spinner for a wait too short to read.
- A linear, even spin. The recorded ring speeds up and slows within each turn.
- All dots or bars moving together. The stagger is the effect.
- Skeleton shapes that do not match the content, so it jumps on arrival.
- A preloader that plays in full after the page is ready. Cap it and let it be skipped.
- Percentage and fill driven by separate timers. They drift.
- `disabled` on a loading button, losing focus and the announced state.
- Announcing every percent through a live region. Use `role="progressbar"` and announce the end.
- Digits that change width while counting. Use `font-variant-numeric: tabular-nums`.
- `clip-path` on the button itself, which also clips its focus ring. Clip an inner shape.
