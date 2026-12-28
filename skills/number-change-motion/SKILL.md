---
name: number-change-motion
description: "Use when a number on screen changes and the change should be noticed or followed - counters, prices, totals, stats, KPI cards, percentages, scores, notification badges, countdowns, timers and progress values. Use it when the user says \"animate the number\", \"count up\", \"odometer\", \"rolling digits\", \"flip clock\", \"slot machine\", \"ticker\", \"price change animation\", \"progress ring\", \"gauge\" or \"the number just jumps\". For waiting states use loader-motion; for rows that move when values change order use layout-continuity-motion."
license: MIT
---

# number-change-motion

A number that swaps instantly is easy to miss. A good change shows that it happened, which way it
went and, sometimes, how far. Pick the mechanism by the job: interpolate the value, roll the
digits, swap old for new, pop it, or move a shape that follows it. The number stays readable and
ends exactly on the true value.

Source: frame study of screen-recorded reels (reel10,
plus the number counter in reel02 and the loader percentages in reel06). All values are
estimates measured from frames. The working file is `example.html` in this folder.

## When to use
- **Money and totals:** count-up tween, or digit roll when "$" and commas should stay still.
- **Live counters** (views, users, signups): odometer or a short push swap.
- **Scores** and single small integers: push swap or flip card, so the direction reads.
- **Notification badges** and likes: pop.
- **Countdowns and limits:** draining ring for one short span, flip cards for clock digits.
- **Progress and percentages:** bar, ring or gauge with the number locked to the shape.
- A one-off reveal (result, prize, code): slot machine or scramble.

## When to avoid
- Values that update more than about once a second. The motion never finishes; swap instantly.
- Dense tables and spreadsheets. Many rolling cells are noise. Tint the changed cell instead.
- Numbers the user is typing or comparing right now.
- Slot, scramble and retype on money or anything that must be trusted at a glance. They show
  wrong values on the way.

## Patterns and measured values (estimates)

| Pattern | What moves | Timing and easing | Best for |
|---|---|---|---|
| Count-up tween | The value itself is interpolated; both directions. An underline may change length with it. | ~900 to 1000 ms, ease-out (strong: big steps first, tiny steps at the end). | Totals, revenue, stats. |
| Digit roll / odometer | Each changed digit rolls vertically in its own clipped column, with blur and fade at the edges. Symbols stay. | Digit roll ~650 ms ease-out, columns settle left to right. Odometer ~800 ms, right digit rolls most. Loader percent: a step every ~130 ms, each roll ~70 ms. | Prices, live counters. |
| Swap (push, flip, stagger) | Old value leaves and the new one enters. Push slides, flip folds a top flap over the seam, stagger drops digits one by one with a slight tilt. | Push ~250 ms, few px overshoot, direction triangle flips first. Flip ~350 ms, accelerates into the seam. Stagger ~450 ms, 50 to 70 ms per digit. | Scores, rank, clock digits. |
| Pop and delta badge | Number shrinks to almost nothing, swaps, grows back with a thin ring. Or a percent pill scales and fades in under a counted figure. | Pop ~250 ms (~100 down, ~100 up), 5 to 8% overshoot. Badge ~200 ms, after the count lands (~750 ms). | Badges, likes, "+12%". |
| Shape follows value | Bar fill, ring arc or gauge needle moves with the number. A bar label rides the fill end. | Bar ~1000 ms ease-in-out. Ring ~900 ms ease-in-out. Countdown ~linear, refill ~450 ms ease-out. Gauge ~650 ms spring, ~9% overshoot. | Progress, quota, countdown. |
| Spin reveal (slot, scramble, retype) | Reels spin with blur, digits cycle at random, or characters are deleted and retyped. | Slot ~1100 ms, stops ~300 ms apart. Scramble ~1000 ms, locks left to right. Retype ~750 ms, ~100 ms per character, stepped. | Rare reveals only. |

## Steps
1. Keep the true value in state. Animation only changes how it is drawn.
2. Set `font-variant-numeric: tabular-nums` so the width does not jitter.
3. Split the accessible value from the visual one: real number in visually hidden text, animated
   digits `aria-hidden="true"`. Announce only the final value (one `role="status"` line).
4. Pick one pattern per number from the table. Make increase and decrease travel opposite ways:
   up enters from below, down enters from above (the downward direction is a chosen default).
5. Animate digits and shapes with `transform` or `stroke-dashoffset`. Use
   `requestAnimationFrame` only when the text itself must count.
6. On a new value mid-flight, start from what is on screen, not from the old target.
7. Order two-part changes: the number lands, then the badge arrives.
8. Add the reduced-motion path, then test: fast repeat clicks, going down, more digits than
   before (rebuild the columns when the length changes), negative numbers.

## Timing and easing values
Curves are not visible in the recordings; these are sensible matches for the measured spacing.
- Count-up: 900 ms, `1 - (1 - t)^4`.
- Digit roll: 650 ms, `cubic-bezier(.2,.8,.2,1)`; each column to the left ends ~100 ms sooner.
- Push swap: 250 ms, same ease-out, 8% overshoot; start 60 ms after the triangle turns.
- Badge: 200 ms, delayed until the number lands, scale .6 to 1.07 to 1.
- Ring and bar: 900 to 1000 ms, `cubic-bezier(.45,0,.25,1)`, number on the same curve.
- Other measured spans: odometer 800 ms; loader percent step every 130 ms with a 70 ms roll;
  flip 350 ms; stagger 450 ms (60 ms per digit); pop 250 ms; gauge 650 ms; countdown drain
  ~linear, refill 450 ms; slot 1100 ms (stops 300 ms apart); scramble 1000 ms; retype 750 ms.
- A real countdown ticks once per second (the reel's faster tick is compressed for the loop).

## Small working example

Digit roll, count-up and a late badge. Save as `.html`.

```html
<!doctype html>
<meta charset="utf-8">
<style>
  body { font:700 32px/1.2 system-ui; font-variant-numeric:tabular-nums; display:grid; place-items:center; gap:16px; padding-top:60px; }
  .row { display:flex; height:1.2em; }
  .col { height:1.2em; overflow:hidden; mask-image:linear-gradient(transparent,#000 14%,#000 86%,transparent); }
  .col b { display:block; }
  .col i { display:block; height:1.2em; font-style:normal; }
  .sr { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
  #badge { font-size:14px; padding:3px 9px; border-radius:99px; background:#e2e8f0; }
  button { font:600 14px system-ui; padding:10px 16px; }
  button:focus-visible { outline:3px solid #0f766e; outline-offset:3px; }
</style>
<span class="sr" id="sr" role="status">$2,480, 940 orders</span>
<div class="row" id="price" aria-hidden="true"></div>
<div id="orders" aria-hidden="true">940</div>
<span id="badge" aria-hidden="true">0%</span>
<button id="go">Change values</button>
<script>
  const price = document.getElementById('price'), orders = document.getElementById('orders');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const at = d => `translateY(${-d * 1.2}em)`;
  for (const ch of '$2,480') {
    const cell = price.appendChild(document.createElement('span'));
    if (!/\d/.test(ch)) { cell.textContent = ch; continue; }
    cell.className = 'col';
    const strip = cell.appendChild(document.createElement('b'));
    for (let i = 0; i < 10; i++) strip.appendChild(document.createElement('i')).textContent = i;
    strip.style.transform = at(+ch);
  }
  function roll(text) {
    const strips = [...price.querySelectorAll('b')], digits = text.replace(/\D/g, '');
    strips.forEach((s, i) => {
      const from = getComputedStyle(s).transform;            // on-screen position, even mid-flight
      s.getAnimations().forEach(a => a.cancel());
      s.style.transform = at(+digits[i]);
      if (!reduce.matches) s.animate([{ transform:from }, { transform:at(+digits[i]) }],
        { duration:650 - (strips.length - 1 - i) * 100, easing:'cubic-bezier(.2,.8,.2,1)' });
    });
  }
  let shown = 940, frame = 0, high = false;
  function count(to) {
    cancelAnimationFrame(frame);
    if (reduce.matches) { orders.textContent = shown = to; return; }
    const from = shown; let t0;
    frame = requestAnimationFrame(function step(t) {
      t0 ??= t;
      const p = Math.min(1, (t - t0) / 900);
      shown = Math.round(from + (to - from) * (1 - (1 - p) ** 4));
      orders.textContent = shown;
      if (p < 1) frame = requestAnimationFrame(step);
    });
  }
  document.getElementById('go').onclick = () => {
    high = !high;
    const money = high ? '$3,150' : '$2,480', n = high ? 1185 : 940;
    roll(money); count(n);
    const badge = document.getElementById('badge');
    badge.textContent = high ? '\u25B2 +27%' : '\u25BC \u221221%';
    badge.getAnimations().forEach(a => a.cancel());
    if (!reduce.matches) badge.animate([{ opacity:0, transform:'scale(.6)' }, { opacity:1, transform:'scale(1.07)', offset:.7 }, { transform:'none' }],
      { duration:200, delay:650, fill:'backwards' });
    document.getElementById('sr').textContent = `${money}, ${n} orders`;
  };
</script>
```

This short version rolls the shortest way along one 0 to 9 strip. `example.html` repeats the
strip so digits always roll in the direction of the change.

## Reduced motion
Under `prefers-reduced-motion: reduce` show the new value at once: no roll, count, spin, flip,
overshoot or ring sweep. Bars and arcs jump to their end value. A 100 to 150 ms opacity fade is
enough to mark the change. Check with `matchMedia`, since JS-driven counts ignore CSS rules.

## Common mistakes
- Proportional digits. The figure and everything beside it jitters. Use `tabular-nums`.
- Letting screen readers read ten digits per column, or every frame of a count.
- Ending on a rounded in-between value. Set the exact final number at the last frame.
- Same direction for up and down, or colour as the only sign of direction. Add an arrow or sign.
- Counting up from zero on every re-render. Count from the last shown value.
- Restarting from the old target on a second change, which makes the number jump back.
- Badge popping while the figure is still counting.
- Overshoot on money. A gauge needle may spring; a balance should not pass its value.
