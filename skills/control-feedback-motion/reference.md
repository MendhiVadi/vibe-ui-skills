# control-feedback-motion: extra patterns, hovers and code

All values are estimates from frame studies.

## Contents
Secondary controls · Quantity selectors · Button hover effects · Stretch toggle and pill code · Hold that resumes · Pull cord code

## Secondary controls

| Pattern | What moves | Timing and easing |
|---|---|---|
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
| Picker wheel | Columns scroll under a fixed band and settle on a row; neighbours dimmer and smaller. | ~400 ms ease-out; one step ~150 ms, four steps ~400 ms. |
| Accordion row | Row grows by clipping, rows below move down, chevron turns 180 degrees, detail last. | ~270 ms, ease-out. |
| Submenu safe area | Keep the submenu open while the pointer is inside the shape from the pointer to all four submenu corners; redraw on every move. | If the pointer rests inside for 50 ms, let the item under it respond. A 500 ms close delay works but feels slow. |
| Toolbar tooltips | Only the first tooltip waits; moving on to a neighbour shows the next at once. | Delay 600 ms, skip window 300 ms. |

## Quantity selectors

| Variant | What moves | Timing |
|---|---|---|
| Stepper | Pressed button shrinks; old number rolls out of a clipped window as the new one arrives. | Press ~200 ms, roll ~150 ms. |
| Preset tiles | Selected tile slides to the choice, passing over the ones between; helper line updates. | ~150 ms ease-out. |
| Block meter | Upright blocks fill or empty under click or drag; value bubble sits above the last filled one. | ~130 to 200 ms per block. |
| Unit switch (pieces / cases) | Thumb stretches as it slides; field value converts. Keep "24 pieces, 12 per case" visible. | ~150 ms ease-out. |
| Direct entry | Field opens a small keypad, old value shown selected, pressed key flashes, tick closes it. | Flash ~200 ms. |

Under a visual selector, state the count and the limit in words ("3 selected / 8 available").

## Button hover effects
Pointer-only decoration: give touch and keyboard users a clear button without it (`:focus-visible` gets the same end state). One effect per product.

| Effect | What moves | Timing |
|---|---|---|
| Fill expand | A small accent tile at one end stretches over the whole button; label fades; chevrons light in turn. | In ~250 ms, out ~200 ms, fast start, soft stop. |
| Gooey detach | Arrow circle pulls off the pill, the neck snaps, arrow turns to point right. Blur plus alpha-contrast SVG filter (`stdDeviation=8`, `18 -7`). | ~300 ms ease-in-out, back ~250 ms. |
| Block swap | Arrow square and label block swap sides; label tilts ~4 degrees. | ~300 ms, slight springy overshoot. |
| Side swap | Dot on the right shrinks while one grows on the left; pill slides over. | ~250 ms ease-in-out. |
| Pixel dissolve | Dark fill appears as random square blocks; label inverts. | ~350 ms each way, stepped. |
| Bud-out circle | Arrow circle grows out of the pill end; pill shifts to keep the pair centred. | In 250 to 300 ms, out ~150 ms, ease-out. |
| Dock merge | A separate arrow circle slides into the pill, which widens to hold it. | ~350 to 400 ms ease-in-out. |
| Arrow shift / icon swap | Trailing arrow leaves as a new one enters in front; or leading icon fades, label slides, arrow enters. Width fixed. | ~200 ms ease-out. |
| Text rollover | Label rolls vertically in the pill while the fill changes colour. | ~200 ms ease-in-out. |
| Corner brackets | Four brackets move from inside the box to just outside; a light sweep crosses. | ~200 ms ease-out. |

## Stretch toggle and pill code

```js
// Squash toggle. .knob rests at inset(0px 26px 0px 0px round 13px), checked at inset(0px 0px 0px 26px round 13px)
function flip(sw) {
  const knob = sw.firstElementChild, from = getComputedStyle(knob).clipPath;
  knob.getAnimations().forEach(a => a.cancel());
  const on = sw.getAttribute('aria-checked') !== 'true';
  sw.setAttribute('aria-checked', on);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const long = on ? 'inset(0px 2.6px 0px 0px round 13px)' : 'inset(0px 0px 0px 2.6px round 13px)';
  knob.animate([{ clipPath:from, easing:'cubic-bezier(.5,0,.3,1)' }, { clipPath:long, offset:.34 },
    { clipPath:long, offset:.57, easing:'ease-out' }, { clipPath:getComputedStyle(knob).clipPath }], 580);
}
```

Stretching pill: a full-size layer with `clip-path: inset(0px var(--r) 0px var(--l) round 99px)`,
`--l` and `--r` registered with `@property` as `<length>`. Transition the leading edge 200 ms and the
trailing edge 280 ms (`cubic-bezier(.2,.8,.3,1)`), swapping which is which by direction.

Click handler for the pill (`tabs` holds the `<i>` layer, then the buttons; give the layer a
starting `--r` so it covers only the first tab; `.back` swaps the two durations):

```js
const pill = tabs.firstElementChild, items = [...tabs.querySelectorAll('button')];
let at = 0;
items.forEach((b, i) => b.onclick = () => {
  tabs.classList.toggle('back', i < at); at = i;
  items.forEach(x => x.setAttribute('aria-pressed', x === b));
  pill.style.setProperty('--l', b.offsetLeft + 'px');
  pill.style.setProperty('--r', tabs.clientWidth - b.offsetLeft - b.offsetWidth + 'px');
});
```

## Hold that resumes
Drains from wherever the fill is, and a second press only takes the time still left.

```js
const fill = del.firstElementChild;   // full-size layer, transform-origin left, scaleX(0)
let anim, holding = false;
const level = () => new DOMMatrix(getComputedStyle(fill).transform).a;
function go(to, ms, easing) {
  const from = level(); anim?.cancel();
  return anim = fill.animate([{ transform:`scaleX(${from})` }, { transform:`scaleX(${to})` }],
    { duration:ms, easing, fill:'forwards' });
}
const start = () => { if (!holding) { holding = true;
  go(1, 2300 * (1 - level()), 'linear').onfinish = () => del.lastChild.textContent = 'Deleted'; } };
const stop = () => { if (holding && level() < 1) { holding = false;
  go(0, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 500, 'ease-out'); } };
```

## Pull cord code
The string is one SVG path that follows the drag:

```js
const d = useTransform([x, y], ([latestX, latestY]) => `M 0 0 L ${latestX} ${80 + latestY}`);
const handleDragEnd = (event, info) => { if (info.offset.y > 30) setIsOn(prev => !prev); };
```
