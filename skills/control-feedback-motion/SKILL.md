---
name: control-feedback-motion
description: "Use when a small control should answer a press, toggle or selection with motion - buttons, switches, checkboxes, radios, sliders, steppers, segmented controls, tab bars, a round button that widens into a labelled pill, a search icon that opens into a field, or hold-to-delete. Use it when the user says \"the button feels dead\", \"add a press effect\", \"animate the toggle\", \"squishy switch\", \"draw the checkmark\", \"sliding tab indicator\", \"stretchy pill\", \"expand on hover\", \"expanding search\" or \"hold to confirm\". Also for docks and toolbars (magnetic dock, expanding toolbar, reorder or pin), a pull-cord or light-switch toggle, and a submenu that closes while the pointer travels to it (safe triangle). For icon-level confirmations use icon-state-motion; for magnetic, tilt and spotlight use pointer-reactive-motion; for label swaps, menus and toasts use state-swap-transitions; for validation and submit states use form-feedback-motion."
license: MIT
---

# control-feedback-motion

A control should answer the moment it is touched, and the answer should show what changed: the
button gives under the finger, the knob travels, the pill slides to the new choice. Most of it is
short (80 to 300 ms). Only squash, stretch, hold-to-confirm and drag or dial moves run longer.

Source: frame study of screen-recorded reels (reel02,
reel05, reel16, reel20, reel21, reel29, reel30, and reels 79,
55, 45, 37). Values were
measured from 6 to 30 fps frames and are estimates. The working file is `example.html` in this folder.

## When to use
- Primary and secondary buttons, switches, checkboxes, radios, segmented controls, tab bars.
- A compact action that needs a label only when the user shows interest (hover, focus).
- Destructive actions that need more than one click but not a modal dialog.

## When to avoid
- Controls used many times a minute (keyboard shortcuts, table checkboxes): keep press and
  colour change, drop squash and long stretch.
- The 550 to 900 ms showcase versions of the toggle and tab pill in dense product UI. Use the
  short versions.
- Hover-to-expand as the only way to read a label on touch screens. Show the label there.
- Hold-to-confirm when undo is possible. Undo is quicker (see layout-continuity-motion).

## Patterns and measured values (estimates)

| Pattern | What moves | Timing and easing |
|---|---|---|
| Press | Whole button scales 1 to 0.96 while held, then back. No overshoot visible. | Down ~70 to 100 ms, release ~50 to 100 ms, ease-out. |
| Toggle | Plain: knob slides, track colour crossfades. Squash: knob stretches to ~1.9x width, holds, then the trailing edge catches up. | Plain ~100 to 150 ms. Squash ~550 to 600 ms (stretch ~200, hold ~130, collapse and settle ~250). Track fade ~350 ms, starting ~100 ms in. |
| Check and radio | Box fills, then the tick draws left to right. Radio selection crossfades, no travelling dot. | Fill ~100 ms, tick ~150 ms, check total ~150 to 250 ms. Uncheck fade ~130 ms. Radio ~150 ms even fade. |
| Sliding selection pill | Position and width change together. Label colour flips under the pill. It may stretch in transit, and a new click retargets from where it is. | Product: ~200 to 300 ms ease-out (ease-in-out on the smallest one). Stretchy showcase: ~850 to 900 ms, leading edge ~300 ms, trailing edge starts ~300 ms later and takes ~500 ms. |
| Expand on intent | Circle (~36 px) widens to a labelled pill, plus shifts left. Search icon (~52 px) widens to a field (~202 px), neighbours slide apart. | Hover or focus: open ~180 ms, close ~150 ms, label ~50 ms after width, label leaves first. Search on click: ~550 ms, 3/4 of the width in the first 300 ms, placeholder at ~480 ms. |
| Hold to confirm | Fill grows from the left while held; early release drains it. Label stays still on top. | Fill ~2.3 s linear (extrapolated from partial holds). Drain ~500 ms ease-out. |
| Slide to confirm | Knob travels, accent fill follows, hint hides, done label wipes in from the left, arrow becomes a tick. | Simulated drag ~450 to 500 ms, ease-in-out leaning to ease-out. Label and tick ~150 to 200 ms after. |
| Dial and stepped list | Dial: knob, lit ticks on a ~270 degree ring and centre number stay locked together. List: one step up a curve, new item turns bold. | Dial sweep ~1.1 to 2 s ease-in-out (simulated drag). List step ~300 ms ease-out, ~48 px; old detail fades out first, new one in from ~180 ms. |
| Size or option picker | Active dot shrinks while the next stretches into a pill; only the changed digits roll, with blur. | ~200 to 250 ms ease-out, all parts start together. |
| Row inset | Highlight slides to the row; left text shifts right and right text shifts left, about 12 px (card ~430 to 540 px wide). Seen on hover. | ~150 ms ease-in-out. |
| Checklist strike | Ring darkens to accent as a press cue, fills with a tick, line strikes left to right, counter rolls. | Cue ~200 ms, held ~300 ms, then fill, tick and strike ~200 ms; counter roll ~300 ms, ease-out. |
| Icon line change | Plus: the vertical bar rotates down to make a minus. Menu: top line shortens to ~70% and the label dims. | Both ~130 to 150 ms, fast. |
| Magnetic dock | Tile under the cursor grows to ~1.45x and lifts ~12 px (tile ~35 px), neighbour grows part way, tooltip follows. | Each hand-over ~200 ms, ease-out, no overshoot. |
| Launch from the dock | Clicked tile turns light and jumps ~20 px while a small window grows up from behind the bar. | ~220 ms, fast ease-out, at most a tiny overshoot. |
| Capsule resize | Black pill shrinks to a compact version and back; contents cross-fade. | Collapse ~900 ms strong ease-out, expand ~200 ms. |
| Expanding toolbar | Bar narrows to one button; buttons leave right to left and return left to right. | ~800 ms each way, ease-in-out, 100 to 200 ms per button. |
| Drag to reorder or pin | Dragged tile lifts and grows (~35 to 41 px), neighbours open a gap; on an empty slot it snaps in and a badge pops. | Neighbours ~200 ms ease-out, drop ~400 ms, badge under 100 ms. |
| Pull cord switch | A handle drags a string down; past 30 px the state toggles; the handle springs back. | Return ~300 ms (estimate). Room colour 0.8 s ease; glow scale .5 to 1.5 over 0.8 s ease-out. |
| Rating stars | Stars fill left to right, the newest one paler for a frame. | ~100 ms per star, ~550 ms for five. |
| Picker wheel | Columns scroll under a fixed band and settle on a row. | ~400 ms, ease-out. |
| Accordion row | Row grows by clipping, rows below move down, chevron turns 180 degrees, detail last. | ~270 ms, ease-out. |
| Submenu safe area | Keep the submenu open while the pointer is inside the shape from the pointer to all four submenu corners; redraw on every move. | If the pointer rests inside for 50 ms, let the item under it respond. A 500 ms close delay works but feels slow. |

## Steps
1. Start from a real `button` or `input`. Put state in the native property or `aria-checked` /
   `aria-pressed`, and style from that state, so the look cannot drift from the meaning.
2. Change the state first, at once. The animation only illustrates it, and input is never blocked.
3. Draw moving parts so they need no layout: a knob or pill is a full-size layer cut with
   `clip-path: inset(... round ...)`. Animating the two insets gives position, width and stretch.
4. Make it interruptible: CSS transitions retarget by themselves; with `element.animate`, read the
   current computed value before cancelling and use it as the first keyframe.
5. Stretch by giving the leading edge the shorter duration. Swap which edge leads with direction.
6. For hold: start on `pointerdown` and Space or Enter `keydown` (ignore `repeat`), cancel on
   release, leave, blur and Escape, and act only when the fill finishes.
7. Add reduced motion, then test keyboard only, double click mid-flight, touch long press.

## Timing and easing values
- Ease-out: `cubic-bezier(.2,.8,.3,1)`. Toggle stretch: `cubic-bezier(.5,0,.3,1)`.
- Press: 90 ms down, 80 ms up, `scale(.96)`.
- Pill in the example: leading edge 200 ms, trailing edge 280 ms (chosen inside the measured range).
- Expand: 180 ms open, label fade 130 ms after 50 ms; close: label 80 ms, then shape 150 ms after 30 ms.
- Slider, when the value is set by code or a preset: thumb and fill ~400 ms ease-in-out, slow last
  ~100 ms. While dragging, no transition (not measured; a sensible default).
- Stepper: the number rolls vertically between fixed minus and plus, ~200 ms, quick out.
- Slide to confirm while really dragging: knob follows the pointer, no transition (not measured;
  a sensible default).
- Timer: digits roll up in ~200 ms; done state ~200 ms after zero, held ~300 ms; reset drains the
  bar right to left in ~200 to 250 ms.
- Swap button: the two text blocks blur and cross vertically, ~450 to 500 ms ease-in-out.
- Theme pill: knob slides in ~200 ms, then ~100 ms later a circle of the new theme grows from it
  over ~500 ms ease-in-out.
- Completed hold: not shown in the reels. A sensible default is to swap the label and offer Restore.
- Other sets widen these: plain switch 100 to 170 ms (track colour first); sliding pill step ~200 ms
  (stretches ~38 to 40 px mid travel); search open 550 to 600 ms (46 px square to 210 px field,
  then the end icon, then typing; clear the text before it shrinks).
- A slider may drive the screen colour too: ~500 ms ease-in-out, all from the knob value.
- Pull cord, as shown on screen (the string is one SVG path that follows the drag):

```js
const d = useTransform([x, y], ([latestX, latestY]) => `M 0 0 L ${latestX} ${80 + latestY}`);
const handleDragEnd = (event, info) => { if (info.offset.y > 30) setIsOn(prev => !prev); };
```

## Small working example

Squash toggle, stretching pill and hold-to-delete. Save as `.html`.

```html
<!doctype html>
<meta charset="utf-8">
<style>
  @property --l { syntax:'<length>'; inherits:false; initial-value:0px; }
  @property --r { syntax:'<length>'; inherits:false; initial-value:0px; }
  body { font:500 14px system-ui; display:grid; gap:20px; justify-items:start; padding:40px; }
  button { font:inherit; border:0; cursor:pointer; }
  button:focus-visible { outline:2px solid #0f6b66; outline-offset:2px; }
  #sw { position:relative; width:56px; height:30px; border-radius:99px; background:#d8d1c3; transition:background-color 350ms linear 100ms; }
  #sw i { position:absolute; inset:2px; background:#fff; clip-path:inset(0px 26px 0px 0px round 13px); }
  #sw[aria-checked="true"] { background:#0f6b66; }
  #sw[aria-checked="true"] i { clip-path:inset(0px 0px 0px 26px round 13px); }
  #tabs { position:relative; display:flex; width:270px; background:#efeade; border-radius:99px; }
  #tabs i { position:absolute; inset:0; background:#0f6b6633; clip-path:inset(0px var(--r) 0px var(--l) round 99px); --r:180px;
            transition:--r 200ms cubic-bezier(.2,.8,.3,1), --l 280ms cubic-bezier(.2,.8,.3,1); }
  #tabs.back i { transition-duration:280ms, 200ms; }
  #tabs button { position:relative; flex:1; padding:9px; background:none; border-radius:99px; }
  #del { position:relative; overflow:hidden; isolation:isolate; padding:12px 40px; border-radius:12px; background:#efeade; color:#93264a; touch-action:none; user-select:none; }
  #del i { position:absolute; inset:0; z-index:-1; background:#f1ccd8; transform:scaleX(0); transform-origin:left; }
  #del:active, #tabs button:active { scale:.96; }
  @media (prefers-reduced-motion: reduce) { #sw { transition-duration:100ms; transition-delay:0s; } #tabs i { transition:none; } }
</style>
<button id="sw" role="switch" aria-checked="false" aria-label="Sync"><i></i></button>
<div id="tabs" role="group" aria-label="Range"><i></i><button aria-pressed="true">Day</button><button aria-pressed="false">Week</button><button aria-pressed="false">Month</button></div>
<button id="del"><i></i>Hold to delete</button>
<script>
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const knob = sw.firstElementChild;
  sw.onclick = () => {
    const from = getComputedStyle(knob).clipPath;
    knob.getAnimations().forEach(a => a.cancel());
    const on = sw.getAttribute('aria-checked') !== 'true';
    sw.setAttribute('aria-checked', on);
    if (reduce.matches) return;
    const long = on ? 'inset(0px 2.6px 0px 0px round 13px)' : 'inset(0px 0px 0px 2.6px round 13px)';
    knob.animate([{ clipPath:from, easing:'cubic-bezier(.5,0,.3,1)' }, { clipPath:long, offset:.34 },
      { clipPath:long, offset:.57, easing:'ease-out' }, { clipPath:getComputedStyle(knob).clipPath }], 580);
  };

  const pill = tabs.firstElementChild, items = [...tabs.querySelectorAll('button')];
  let at = 0;
  items.forEach((b, i) => b.onclick = () => {
    tabs.classList.toggle('back', i < at); at = i;
    items.forEach(x => x.setAttribute('aria-pressed', x === b));
    pill.style.setProperty('--l', b.offsetLeft + 'px');
    pill.style.setProperty('--r', tabs.clientWidth - b.offsetLeft - b.offsetWidth + 'px');
  });

  const fill = del.firstElementChild;
  let anim, holding = false;
  const level = () => new DOMMatrix(getComputedStyle(fill).transform).a;
  function go(to, ms, easing) {
    const from = level(); anim?.cancel();
    return anim = fill.animate([{ transform:`scaleX(${from})` }, { transform:`scaleX(${to})` }], { duration:ms, easing, fill:'forwards' });
  }
  const start = () => { if (!holding) { holding = true; go(1, 2300 * (1 - level()), 'linear').onfinish = () => del.lastChild.textContent = 'Deleted'; } };
  const stop = () => { if (holding && level() < 1) { holding = false; go(0, reduce.matches ? 0 : 500, 'ease-out'); } };
  del.onpointerdown = e => e.button === 0 && start();
  del.onpointerup = del.onpointerleave = del.onpointercancel = del.onblur = stop;
  del.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) start(); } };
  del.onkeyup = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); stop(); } };
</script>
```

## Reduced motion
State changes are instant or a 100 ms colour fade: no press scale (use a brightness change), no
knob squash or slide, no pill travel, no width growth, no tick draw. Hold-to-confirm still needs
the full hold and shows a plain linear fill, because the fill is information. It clears at once
on release. Check `matchMedia` for JS animations; CSS rules do not stop `element.animate`.

## Common mistakes
- Acting on `click` for hold-to-confirm, or letting key repeat restart it.
- Slide to confirm that only works by dragging. Give keyboard users a button or a key path.
- Letting a dial's knob, ticks and number drift apart. Drive all three from one value.
- Keyboard holds ignored. `keyup` must cancel, and so must `blur`, or the fill runs on unattended.
- No route for screen readers, which cannot hold. Offer a two-step confirm (see `example.html`).
- Disabling the button or moving focus while the key is still down. Use `aria-disabled`.
- Animating `width` and `left` on the knob or pill. Use `clip-path` insets.
- `scaleX` to stretch a round knob: the ends turn into ovals.
- `clip-path` on a button cuts off its focus ring. Use a negative inset in the focused state.
- Tick with round caps showing a dot when unchecked: hide it with opacity as well as dash offset.
- A transition on first paint, so the pill flies in from the left on load.
- Relying on `:active` for Enter. Add a pressed class on keydown if the keyboard should match.
- A submenu that closes while the pointer moves diagonally toward it. Test that move; use the safe
  area above, not only a delay.
- A pull cord or drag switch with no click or key path. Make the handle a real toggle button too.
