---
name: control-feedback-motion
description: "Use when a small control should answer a press, hover, toggle or selection - buttons, switches, checkboxes, sliders, steppers, quantity pickers, segmented controls, tab bars, docks, expanding search or hold-to-delete. Triggers include \"the button feels dead\", \"animate the toggle\", \"button hover effect\", \"sliding tab indicator\", \"draw the checkmark\", \"hold to confirm\". For icon-only confirmations use icon-state-motion."
license: MIT
---

# control-feedback-motion

A control answers the moment it is touched and the answer shows what changed. Most of it is 80 to
300 ms; only squash, stretch, hold-to-confirm and drag or dial moves run longer.
Read reference.md for docks, toolbars, reorder, pull cord, pickers, accordions, submenu safe area,
quantity selectors, button hover effects and the toggle, pill and hold-drain code. Working file: `example.html`.

## When to use
- Buttons, switches, checkboxes, radios, segmented controls, tab bars, sliders, steppers.
- A compact action that needs a label only on hover or focus.
- Destructive actions that need more than one click but not a modal.

## When to avoid
- Controls used many times a minute: keep press and colour change, drop squash and long stretch.
- 550 to 900 ms showcase toggles and tab pills in dense product UI. Use the short versions.
- Hover-to-expand as the only way to read a label on touch screens.
- Hold-to-confirm when undo is possible; undo is quicker (see layout-continuity-motion).
- Magnetic, tilt and spotlight effects (pointer-reactive-motion); label swaps, menus, toasts
  (state-swap-transitions); validation and submit states (form-feedback-motion).

## Steps
1. Use a real `button` or `input`. Keep state in the native property, `aria-checked` or
   `aria-pressed`, and style from it, so look cannot drift from meaning.
2. Change the state first, at once. Animation only illustrates it and never blocks input.
3. Draw moving parts without layout: a knob or pill is a full-size layer cut with
   `clip-path: inset(... round ...)`; the two insets give position, width and stretch.
4. Make it interruptible: CSS transitions retarget themselves; with `element.animate`, read the
   computed value before cancelling and use it as the first keyframe.
5. Stretch by giving the leading edge the shorter duration; swap edges with direction.
6. Hold: start on `pointerdown` and Space/Enter `keydown` (ignore `repeat`); cancel on release,
   leave, blur and Escape; act only when the fill finishes.
7. Add reduced motion, then test keyboard only, double click mid-flight, touch long press.

## Timing and easing values
Estimates. Ease-out `cubic-bezier(.2,.8,.3,1)`; toggle stretch `cubic-bezier(.5,0,.3,1)`.

| Pattern | What moves | Timing and easing |
|---|---|---|
| Press | Scale 1 to 0.96 while held, no overshoot. | Down 90 ms (70 to 100), up 80 ms (50 to 100), ease-out. A quieter version: 0.97, 150 ms. |
| Toggle | Knob slides, track crossfades. Squash: knob stretches to ~1.9x, holds, trailing edge follows. | Plain 100 to 170 ms, track colour first. Squash 550 to 600 (stretch ~200, hold ~130, settle ~250); track fade ~350 starting ~100 in. |
| Check and radio | Box fills, tick draws left to right. Radio crossfades, no travelling dot. | Fill ~100, tick ~150, total 150 to 250; uncheck fade ~130; radio ~150 even fade. |
| Sliding pill | Position and width together; label colour flips under it; new click retargets mid-flight. | 200 to 300 ms ease-out (ease-in-out when smallest). Stretch ~38 to 40 px mid-travel. Showcase 850 to 900 (lead ~300, trail starts ~300 later, ~500). |
| Expand on intent | Circle ~36 px widens to a labelled pill, plus shifts left. | Open 180 ms, label fade 130 after 50; close: label 80, then shape 150 after 30. |
| Expanding search | Icon ~52 px widens to a ~202 px field, neighbours slide apart. | ~550 ms, 3/4 of width in first 300, placeholder at ~480. Also 46 to 210 px in 550 to 600, then end icon, then typing; clear text before shrinking. |
| Hold to confirm | Fill grows from left; early release drains; label still on top. | Fill ~2.3 s linear (extrapolated), drain ~500 ms ease-out. |
| Slide to confirm | Knob travels, fill follows, hint hides, done label wipes in, arrow becomes tick. | Simulated drag 450 to 500 ms, ease-in-out leaning to ease-out; label and tick 150 to 200 ms after. Real drag: follow the pointer, no transition (default). |
| Slider set by code | Thumb and fill move; may drive screen colour too (~500 ms). | ~400 ms ease-in-out, slow last ~100. No transition while dragging (default). |
| Dial | Knob, lit ticks (~270 degree ring) and number stay locked. | Sweep 1.1 to 2 s ease-in-out. |
| Stepped list | One step up a curve, new item turns bold. | ~300 ms ease-out, ~48 px; old detail out first, new in from ~180 ms. |
| Stepper / option picker | Number rolls between fixed minus and plus; or active dot shrinks as the next stretches to a pill and only the changed digits roll, with blur. | ~200 ms quick out; picker 200 to 250 ms, all parts start together. |
| Timer | Digits roll up; done state; bar drains right to left on reset. | Roll ~200; done ~200 after zero, held ~300; reset 200 to 250. |
| Swap button | Two text blocks blur and cross vertically. | 450 to 500 ms ease-in-out. |
| Theme pill | Knob slides, then a circle of the new theme grows from it. | Knob ~200, circle starts ~100 later, ~500 ease-in-out. |

A completed hold was not shown; a sensible default is to swap the label and offer Restore.

## Small working example
Toggle and hold-to-delete. Save as `.html`.

```html
<!doctype html>
<meta charset="utf-8">
<style>
  body { font:500 14px system-ui; display:grid; gap:20px; justify-items:start; padding:40px }
  button { font:inherit; border:0; cursor:pointer }
  button:focus-visible { outline:2px solid #0f6b66; outline-offset:2px }
  #sw { position:relative; width:56px; height:30px; border-radius:99px; background:#d8d1c3; transition:background-color 350ms linear 100ms }
  #sw i { position:absolute; inset:2px; background:#fff; clip-path:inset(0 26px 0 0 round 13px); transition:clip-path 150ms cubic-bezier(.2,.8,.3,1) }
  #sw[aria-checked="true"] { background:#0f6b66 }
  #sw[aria-checked="true"] i { clip-path:inset(0 0 0 26px round 13px) }
  #del { position:relative; overflow:hidden; isolation:isolate; padding:12px 40px; border-radius:12px; background:#efeade; color:#93264a; touch-action:none; user-select:none }
  #del i { position:absolute; inset:0; z-index:-1; background:#f1ccd8; transform:scaleX(0); transform-origin:left; transition:transform 500ms ease-out }
  #del.hold i { transform:none; transition:transform 2300ms linear }
  #del:active { scale:.96 }
  @media (prefers-reduced-motion:reduce) { #sw { transition:background-color 100ms } #sw i, #del:not(.hold) i { transition:none } #del:active { scale:1; filter:brightness(.95) } }
</style>
<button id="sw" role="switch" aria-checked="false" aria-label="Sync"><i></i></button>
<button id="del"><i></i><span role="status">Hold to delete</span></button>
<script>
  sw.onclick = () => sw.setAttribute('aria-checked', sw.getAttribute('aria-checked') !== 'true');
  let timer = 0, done = false;
  const start = () => { if (timer || done) return; del.classList.add('hold');
    timer = setTimeout(() => { done = true; del.lastChild.textContent = 'Deleted'; }, 2300); };
  const stop = () => { if (done) return; clearTimeout(timer); timer = 0; del.classList.remove('hold'); };
  del.onpointerdown = e => e.button === 0 && start();
  del.onpointerup = del.onpointerleave = del.onpointercancel = del.onblur = stop;
  del.onkeydown = e => { if (e.key === 'Escape') stop(); if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) start(); } };
  del.onkeyup = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); stop(); } };
</script>
```

## Reduced motion
State changes are instant or a 100 ms colour fade: no press scale (change brightness), no knob
squash or slide, pill travel, width growth or tick draw. Hold-to-confirm keeps the full hold and a
linear fill, because the fill is information; it clears at once on release. Check `matchMedia` for
JS animations; CSS rules do not stop `element.animate`.

## Common mistakes
- Acting on `click` for hold-to-confirm, or letting key repeat restart it.
- Hold without `keyup` and `blur` cancel, so the fill runs on unattended.
- No screen-reader route for hold (offer a two-step confirm, see `example.html`) or for slide and
  pull cord (give a button or key path).
- Disabling the button or moving focus while the key is down; use `aria-disabled`.
- Animating `width` or `left` on a knob or pill; `scaleX` on a round knob (ovals).
- `clip-path` on a button clips its focus ring; use a negative inset when focused.
- Round-capped tick showing a dot when unchecked: hide with opacity as well as dash offset.
- A transition on first paint, so the pill flies in on load.
- Relying on `:active` for Enter; add a pressed class on keydown.
- A theme switch where surfaces fade at different speeds: set `transition: none !important` on
  everything while switching.
- A submenu that closes on a diagonal move towards it; use the safe area, not only a delay.
- Dial knob, ticks and number driven separately; use one value.

Sources: frame studies of reels 2, 5, 16, 20, 21, 29, 30, 37, 45, 55, 79, 82, 92, 96.
