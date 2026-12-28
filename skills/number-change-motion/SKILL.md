---
name: number-change-motion
description: "Use when a number on screen changes and should be noticed or followed - counters, prices, totals, KPI cards, percentages, scores, badges, countdowns, timers and gauges. Triggers include \"animate the number\", \"count up\", \"odometer\", \"rolling digits\", \"flip clock\", \"split-flap\", \"slot machine\", \"progress ring\", \"the number just jumps\". For waiting states use loader-motion."
license: MIT
---

# number-change-motion

An instant swap is easy to miss. A good change shows that it happened, which way it went and
sometimes how far. The number stays readable and ends exactly on the true value.
Working file: `example.html`.
Read reference.md when adding a delta badge after a count: it has the code.

## When to use
| Job | Pattern |
|---|---|
| Money, totals, revenue | Count-up, or digit roll when "$" and commas should stay still |
| Live counters | Odometer or short push swap |
| Scores, small integers | Push swap or flip card, so direction reads |
| Badges, likes | Pop |
| Countdowns, limits | Draining ring for one short span; flip cards for clock digits |
| Progress, percentages | Bar, ring, gauge or segments locked to the number |
| One-off reveal (result, code, headline word) | Slot, scramble, retype or split-flap |

## When to avoid
- Values updating more than about once a second: swap instantly.
- Dense tables: tint the changed cell instead.
- Numbers the user is typing or comparing right now.
- Slot, scramble, retype or split-flap on money or anything trusted at a glance; they show wrong
  values on the way.
- Rows that re-order as values change belong to layout-continuity-motion.

## Steps
1. Keep the true value in state; animation only changes how it is drawn.
2. Set `font-variant-numeric: tabular-nums` so width does not jitter.
3. Real number in visually hidden text, animated digits `aria-hidden="true"`; announce only the
   final value (one `role="status"` line).
4. One pattern per number. Up enters from below, down from above (a chosen default).
5. Animate with `transform` or `stroke-dashoffset`; use `requestAnimationFrame` only when the text
   itself must count.
6. A new value mid-flight starts from what is on screen, not the old target.
7. Two-part changes: the number lands, then the badge arrives.
8. Test fast repeat clicks, going down, more digits than before (rebuild columns), negatives.

## Timing and easing values
Estimates; curves are chosen to match measured spacing.

| Pattern | What moves | Timing and easing |
|---|---|---|
| Count-up | Value interpolated, both directions; an underline may track its length. | 900 to 1000 ms, `1 - (1 - t)^4`. |
| Digit roll | Changed digits roll in clipped columns with blur and fade at edges; symbols stay. | 650 ms `cubic-bezier(.2,.8,.2,1)`; each column to the left ends ~100 ms sooner. Small stepper: ~150 ms. |
| Odometer | Right digit rolls most. | ~800 ms. |
| Loader percent | Stepped rolls. | A step every ~130 ms, roll ~70 ms. |
| Push swap | Old slides out, new in; direction triangle flips first. | ~250 ms, 8% overshoot, starts 60 ms after the triangle. |
| Flip card | Top flap folds over the seam. | ~350 ms, accelerating into the seam. |
| Stagger | Digits drop one by one with slight tilt. | ~450 ms, 50 to 70 ms per digit. |
| Pop | Shrinks to almost nothing, swaps, grows back with a thin ring. | ~250 ms (~100 down, ~100 up), 5 to 8% overshoot. |
| Delta badge | "+12%" pill scales and fades in under the figure. | ~200 ms, after the count lands (~750 ms); scale .6, 1.07, 1. |
| Bar / ring | Fill or arc moves with the number; label rides the fill end. | Bar ~1000, ring ~900 ms, `cubic-bezier(.45,0,.25,1)`, number on the same curve. |
| Countdown | Ring drains. | ~linear; refill ~450 ms ease-out. Real countdowns tick once a second. |
| Gauge | Needle springs. | ~650 ms, ~9% overshoot. |
| Slot | Reels spin with blur. | ~1100 ms, stops ~300 ms apart. |
| Scramble | Digits cycle, lock left to right. | ~1000 ms. |
| Retype | Characters deleted and retyped, stepped. | ~750 ms, ~100 ms per character. |
| Split-flap | Each character on its own tile flips through glyphs, settling left to right. | ~1.1 s per change, ~100 ms per letter, word holds ~1 s. |

## Small working example
Digit roll and count-up. Save as `.html`.

```html
<!doctype html>
<meta charset="utf-8">
<style>
  body { font:700 32px/1.2 system-ui; font-variant-numeric:tabular-nums; display:grid; place-items:center; gap:16px; padding-top:60px }
  .row { display:flex; height:1.2em }
  .col { height:1.2em; overflow:hidden; mask-image:linear-gradient(#0000,#000 14% 86%,#0000) }
  .col b, .col i { display:block; font-style:normal }
  .col i { height:1.2em }
  .sr { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%) }
  button { font:600 14px system-ui; padding:10px 16px }
</style>
<span class="sr" id="sr" role="status">$2480, 940 orders</span>
<div class="row" id="price" aria-hidden="true">$</div>
<div id="orders" aria-hidden="true">940</div>
<button id="go">Change values</button>
<script>
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const at = d => `translateY(${-d * 1.2}em)`;
  const strips = [...'2480'].map(d => {
    const b = price.appendChild(Object.assign(document.createElement('span'), { className:'col' })).appendChild(document.createElement('b'));
    b.innerHTML = [...'0123456789'].map(n => `<i>${n}</i>`).join('');
    b.style.transform = at(d);
    return b;
  });
  let shown = 940, frame = 0, high = false;
  go.onclick = () => {
    high = !high;
    const money = high ? '3150' : '2480', n = high ? 1185 : 940;
    strips.forEach((s, i) => {
      const from = getComputedStyle(s).transform;          // on-screen position, even mid-flight
      s.getAnimations().forEach(a => a.cancel());
      s.style.transform = at(money[i]);
      if (!calm.matches) s.animate({ transform:[from, at(money[i])] }, { duration:350 + i * 100, easing:'cubic-bezier(.2,.8,.2,1)' });
    });
    cancelAnimationFrame(frame);
    sr.textContent = `$${money}, ${n} orders`;
    if (calm.matches) return void (orders.textContent = shown = n);
    const from = shown, t0 = performance.now();
    frame = requestAnimationFrame(function step(t) {
      const p = Math.min(1, Math.max(0, (t - t0) / 900));
      orders.textContent = shown = Math.round(from + (n - from) * (1 - (1 - p) ** 4));
      if (p < 1) frame = requestAnimationFrame(step);
    });
  };
</script>
```

This rolls the shortest way along one 0 to 9 strip; `example.html` repeats the strip so digits
always roll in the direction of the change.

## Reduced motion
Show the new value at once: no roll, count, spin, flip, overshoot or ring sweep; bars and arcs jump
to their end. A 100 to 150 ms opacity fade marks the change. Check `matchMedia` for JS counts.

## Common mistakes
- Proportional digits; the figure and its neighbours jitter.
- Screen readers reading every column digit or every frame of a count.
- Ending on a rounded in-between value.
- Same direction for up and down, or colour as the only sign; add an arrow or sign.
- Counting from zero on every re-render instead of from the last value.
- Restarting from the old target on a second change, so the number jumps back.
- Badge popping while the figure is still counting.
- Overshoot on money. A gauge needle may spring; a balance must not pass its value.

Sources: frame studies of reels 2, 6, 10, 82, 93.
