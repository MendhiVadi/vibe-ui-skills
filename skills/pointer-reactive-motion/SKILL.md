---
name: pointer-reactive-motion
description: "Use when an element should respond continuously to where the pointer or finger is, not play a fixed animation - magnetic buttons, cursor spotlight on cards, 3D tilt with glare, drag tilt, rubber-band pull at a limit, avatar group hover wave, card fan with spring, chevron nudge on hover. Use it when the user says \"make the button magnetic\", \"glow that follows the mouse\", \"tilt the card\", \"3D hover\", \"elastic overscroll\", \"the neighbours should lift too\", \"fan out the cards\" or \"make it follow the cursor\". Also for custom cursors, cursor trails and other cursor effects, and a reflection or surface that ripples under the pointer. For press, toggle and tab feedback use control-feedback-motion; for scroll and hover effects on landing pages use web-scroll-effects."
license: MIT
---

# pointer-reactive-motion

The pointer position is a live input. Map it to a small number of properties (translate, rotate,
the position of a light), cap the result, smooth the follow, and give the element a clean way
back. The effect stays tied to the hand, so it can be reversed or stopped at any moment.

Source: frame study of screen-recorded reels (reel02,
reel05, reel16, and reels 53, 35). Values were measured from 6 to 60 fps frames
and are estimates. The
working file is `example.html` in this folder (magnet, spotlight, tilt, avatar wave).

## When to use
- One or a few hero controls or cards on a desktop page: a primary button, a pass or bank card.
- A grid of feature cards where a soft light shows which one is under the cursor.
- A dragged object that should feel like it has weight.
- A list or sheet that has hit its end and needs to say so without a hard stop.
- Overlapping avatars or stacked photos where hover should pick one out or reveal the rest.

## When to avoid
- Touch screens for any hover effect. There is no hover, so gate with fine pointer media queries.
- Dense tools, tables and forms. Moving targets slow people down.
- Small or destructive buttons. A magnetic "Delete" is a mis-click risk.
- Every card on a page at once. Pick one effect per surface.
- Text the user is reading: do not tilt it.

## Patterns and measured values (estimates)

| Pattern | Mapping and limit | Follow | Release |
|---|---|---|---|
| Follow with lag: magnetic button, chevron nudge | Pointer offset from the zone centre to `translate`, max 10 px (on-screen note: desktop only). Chevron is a hover state: slides ~13 px and opens taller and narrower; the button stays. | Magnet: continuous, soft lag (amount not measured). Chevron: ~200 ms ease-out. | Magnet returns to centre (timing not measured; default 300 ms ease-out, no overshoot). Chevron: ~200 ms back. |
| Light that tracks: spotlight, glare | Pointer x/y to the position of a soft radial light, radius about a quarter of the card width, white at low opacity. | Spotlight fades in over ~300 ms, then tracks with no lag. Glare moves with the tilt. | Fade out (not measured; default 300 ms, light stays where it was). |
| Tilt from the pointer: 3D tilt, drag tilt | 3D: x to `rotateY`, y to `rotateX`, toward the pointer (max not measured; default 10 deg). Drag: horizontal speed to `rotate`, up to ~20 to 28 deg, clockwise when dragged right, pivot near the grab point at the top. | 3D: first tilt ~100 to 150 ms ease-out, then continuous. Drag: tilt lags the motion. | Drag: upright in ~300 ms, smooth. 3D: not measured; default 300 ms ease-out. |
| Resistance past a limit: rubber band | Drag past the list top moves the content less and less; ~45 to 50 px at the far point. All rows move together. | Follows the finger, each step smaller than the last. | ~450 ms, overshoots rest by ~10 px, then settles. |
| Neighbour influence: avatar wave, card fan | Wave: hovered avatar lifts ~7 px and grows a little; the ones beside it lift less. Fan: two hidden cards slide out and rotate, front card rises a few px. | Wave: ~150 ms each, ease-out, driven by the cursor, no timer. Fan: ~220 ms to the far point, settled by ~420 ms, ~17% overshoot. | Wave: ~150 ms back. Fan: not measured; default 250 ms ease-out, no overshoot. |

## Cursor effects
From a grid of looping demos with a simulated pointer (sizes are recording px in ~110 px cells) and
a water hero. All estimates. `example.html` does not show these.

| Mechanism | Effect | What it does and timing |
|---|---|---|
| Lag follow | Lag ring; dot and ring | ~22 px ring trails up to ~25 px, ~200 to 300 ms behind (`ring += (pointer - ring) * .1 to .15` per frame). An off-centre dot leads toward the travel direction. |
| Velocity shape | Gooey follow; comet tail | Two discs (~16 and 11 px) stretch into a neck up to ~30 px; tail length follows speed, 0 to ~30 px. |
| Snap and grow | Snap to button; hover grow | 14 px ring reshapes to hug a button (~52 x 28 px), ~330 ms ease-out in and out. 8 px dot grows to a ~30 px disc at ~40% with an underline, ~330 ms. |
| Magnetic | Magnetic pill | Shifts a few px toward the pointer, then fills solid in ~150 ms or less. |
| Lens and tilt | Magnifier; tilt card | ~34 px lens shows text at ~2x. Card tilts ~8 to 12 degrees with a glare under the pointer. |
| Press | Click burst; hold to fill | ~10 strokes fly from ~8 to ~30 px radius and fade, ~1 s. Arc fills linearly ~1.9 s, done state holds ~800 ms. |
| Field | Repel dots; grid bulge | Dots clear a ~25 px hole and spring back; or dots within ~25 px scale 2 to 7 px, falling off with distance, no lag. |
| Line | Rubber band | Line from a fixed dot sags when short, straightens as it stretches (~10 to 80 px). |
| Surface | Water reflection ripple | Only the mirrored copy bends: a wake, then rings that shift it in slices; clean again after ~1.5 to 2 s. |

Listed by label but not measured: line trail, ghost copies, elastic blob, follow chain, word trail,
sparkles, confetti, ink brush, pixel trail, orbit dots, heading arrow, crosshair, spotlight, invert
circle, view label, tooltip, text ring, click ripple, drag select, text select, compass field, dot trail.

Water ripple build (a recommendation, the real code was not shown): a flipped copy of the scene in a
canvas, a two-buffer height field damped by ~.98 per step, a drop at the pointer, and the slope used
to offset the texture by ~.04. Keep the real headline as DOM text and pause when the water is flat.

## Steps
1. Split hit area from moving part. The wrapper catches the pointer and never transforms; the
   child moves. This stops hover flicker and keeps `getBoundingClientRect()` stable.
2. Gate hover effects with `@media (hover: hover) and (pointer: fine)`, and check the same query
   with `matchMedia` in JS. Ignore `pointerType === 'touch'` for hover follow.
3. Use one `pointermove` handler. Store the last event and write once per `requestAnimationFrame`.
4. Normalise the position to -1..1 from the centre, multiply by the limit, clamp.
5. Write the results into CSS custom properties (`--tx`, `--ry`, `--gx`). CSS does the rendering.
6. Put a short transition on the moving part for the follow lag (120 ms) and a longer one for the
   release. Switch between them with an `.on` class on the zone.
7. On leave, window blur and scroll, remove the class and the properties. The transition returns it.
8. Give keyboard focus a static highlight: ring, brighter border, light centred on the card.
9. Drag effects (tilt, rubber band) use `pointerdown` and `setPointerCapture`, and do work on
   touch. Set `touch-action` on the drag surface and give every drag action a non-drag way too.

## Timing and easing values
- Follow lag: 120 ms, `cubic-bezier(.2,.8,.3,1)` (default; the notes only say "soft lag").
- Magnet and 3D tilt release: 300 ms, same curve (default, not measured).
- 3D tilt amount: later demos read ~8 to 10 and ~8 to 12 degrees, so the 10 degree default sits in range.
- Spotlight and glare fade: 300 ms `ease-out`.
- Avatar wave: 150 ms. Lift 7 px; default scale 1.08 and neighbours 3 px (amounts not measured).
- Chevron: 200 ms ease-out, `translateX(13px) scale(.85, 1.2)` (the scale is a default).
- Card fan open: 420 ms, `linear(0, .6 20%, 1.03 35%, 1.17 52%, 1.09 68%, 1.01 85%, 1)`. Default
  spread: sides `translateX(±45px) rotate(±10deg)`, front `translateY(-4px)`.
- Drag tilt: `angle = clamp(vx * 16, -24, 24)` deg with `vx` in px/ms (the gain is a default).
  Set `translate` with no transition and `rotate` with 120 ms, so only the tilt lags. When no
  move arrives for ~80 ms, or on release, set 0 deg with a 300 ms transition.
- Rubber band: `y = 80 * .55d / (80 + .55d)` for finger distance `d` (fitted default; 200 px of
  drag gives ~46 px). Release 450 ms, `linear(0, .7 25%, 1.21 50%, 1.05 72%, .98 86%, 1)`.

## Small working example

Magnet, tilt with glare and avatar wave. Save as `.html`.

```html
<!doctype html>
<meta charset="utf-8">
<style>
  body { font:500 14px system-ui; background:#f3efe7; display:flex; gap:40px; justify-content:center; align-items:center; min-height:100vh; margin:0; }
  .zone { display:grid; place-items:center; width:220px; height:140px; perspective:700px; }
  .move { border:0; border-radius:14px; background:#1f3a36; color:#fff; font:inherit;
          transform:translate(var(--tx,0px), var(--ty,0px)) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));
          transition:transform 300ms cubic-bezier(.2,.8,.3,1); }
  .on .move { transition-duration:120ms; }
  .magnet { padding:14px 24px; }
  .card { position:relative; width:220px; height:132px; overflow:hidden; }
  .glow { position:absolute; left:0; top:0; width:110px; height:110px; pointer-events:none; opacity:0;
          background:radial-gradient(closest-side, #fff4, #fff0);
          transform:translate(calc(var(--gx,110px) - 50%), calc(var(--gy,66px) - 50%)); transition:opacity 300ms ease-out; }
  .on .glow, .card:focus-visible .glow { opacity:1; }
  button:focus-visible { outline:3px solid #c2553a; outline-offset:3px; }
  ul { display:flex; list-style:none; padding:0; }
  li span { display:block; width:48px; height:48px; margin-right:-8px; border:3px solid #fff; border-radius:50%;
            background:#2f6f73; transition:transform 150ms cubic-bezier(.2,.8,.3,1); }
  @media (hover: hover) and (pointer: fine) {
    li:hover span { transform:translateY(-7px) scale(1.08); }
    li:hover + li span, li:has(+ li:hover) span { transform:translateY(-3px); }
  }
  @media (prefers-reduced-motion: reduce) {
    .move { transform:none; transition:none; }
    .glow { transition:none; }
    li span { transform:none !important; transition:none; }
    .move:hover, li:hover span { outline:3px solid #c2553a; }
  }
</style>
<div class="zone" data-fx="magnet"><button class="move magnet">Start a draft</button></div>
<div class="zone" data-fx="tilt"><button class="move card" aria-label="Sample card"><span class="glow"></span></button></div>
<ul aria-hidden="true"><li><span></span></li><li><span></span></li><li><span></span></li><li><span></span></li></ul>
<script>
  const fine = matchMedia('(hover: hover) and (pointer: fine)'), reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let active = null, last = null, queued = false;
  function release() {
    if (!active) return;
    active.classList.remove('on');
    ['--tx', '--ty', '--rx', '--ry'].forEach(p => active.style.removeProperty(p));
    active = null;
  }
  function apply() {
    queued = false;
    if (!last) return;
    const zone = last.target.closest('[data-fx]');
    if (zone !== active) release();
    if (!zone) return;
    active = zone; zone.classList.add('on');
    const r = zone.getBoundingClientRect(), x = last.x - r.left, y = last.y - r.top;
    const nx = x / r.width * 2 - 1, ny = y / r.height * 2 - 1;
    const set = (n, v) => zone.style.setProperty(n, v);
    if (zone.dataset.fx === 'magnet') {
      const k = 10 / Math.max(1, Math.hypot(nx, ny));            // max 10px
      set('--tx', nx * k + 'px'); set('--ty', ny * k + 'px');
    } else {
      set('--gx', x + 'px'); set('--gy', y + 'px');
      set('--ry', nx * 10 + 'deg'); set('--rx', -ny * 10 + 'deg');
    }
  }
  document.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' || !fine.matches || reduce.matches) return;
    last = { x: e.clientX, y: e.clientY, target: e.target };
    if (!queued) { queued = true; requestAnimationFrame(apply); }
  });
  const reset = () => { last = null; release(); };
  document.documentElement.addEventListener('pointerleave', reset);
  addEventListener('blur', reset);
  addEventListener('scroll', reset, { passive: true, capture: true });
</script>
```

## Reduced motion
No follow, no tilt, no lift, no fan spread and no overshoot. Hover and focus give a static
highlight: ring, brighter border, or the light shown still at the card centre. In drag effects
keep the object under the finger (that is direct manipulation), drop the tilt, and let the
rubber band return without bounce in ~150 ms or stop at the limit. Fanned content that hover
reveals must still appear, as an instant swap or short fade.

## Common mistakes
- Transforming the element that catches the pointer. It slides out from under the cursor and
  flickers, and its rect changes while you measure it.
- One listener per card, or a style write on every `pointermove`. Use one handler and one frame.
- No cap. Magnetic travel above ~10 px or a large tilt makes the target hard to click.
- Forgetting the release on window blur or scroll, so a card stays stuck at an angle.
- One long transition for both follow and release. The follow then feels like syrup.
- Animating `background-position`, `left` or `top` for the light. Translate a gradient layer.
- Overshoot on the magnet or tilt release. In these notes, spring belongs to the fan and the
  rubber band.
- Linear resistance past a limit (for example half speed forever). Each step should shrink.
- Showing information only on hover. Touch and keyboard users never see it.
