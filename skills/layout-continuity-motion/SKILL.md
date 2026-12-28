---
name: layout-continuity-motion
description: "Use when items change place, size or membership and the user should be able to follow them - sorting or filtering a list or table, drag-and-drop reorder, deleting a row with undo, a card that expands in place, stepping forward and back in a wizard, or a panel that can be toggled again mid-animation. Use it when the user says \"the list jumps\", \"animate the reorder\", \"rows should slide\", \"add an undo toast\", \"make it interruptible\", \"FLIP animation\" or \"expand the card smoothly\". For icon-level feedback use icon-state-motion."
license: MIT
---

# layout-continuity-motion

When the layout changes, every element should travel from where it was to where it is now, so
the eye keeps track of it. An instant swap makes the user re-read the screen. The technique
underneath almost all of this is FLIP: measure First positions, apply the change (Last), Invert
with a transform, Play the transform back to zero.

Source: frame study of a screen-recorded "without / with" comparison reel (reel02). Timings were measured from 15 to 30 fps frames and
are estimates. The working file is `example.html` in this folder (sort, delete, undo).

## When to use
- Sort, filter, reorder, insert or remove in a list, grid or table the user is looking at.
- An element that grows into a larger version of itself (summary card to detail card).
- Stepped flows where direction has meaning (Next comes from the right, Back from the left).
- Any open/close the user can trigger again before it finishes.

## When to avoid
- Lists longer than about 50 visible rows, or virtualised lists: animate only what is on screen,
  or skip the travel and fade.
- Changes the user did not cause and is not watching (background refresh): update quietly.
- Keyboard-heavy, high-frequency reordering: 100 to 150 ms at most, or none.
- Full-page route changes. That is a page transition, not layout continuity.

## Patterns and measured values (estimates)

| Pattern | What moves | Timing and easing |
|---|---|---|
| Animated sort | All rows travel to their new slots together and pass each other. A highlighted row keeps its tint; a sort arrow appears on the header. | ~450 ms, ease-in-out. No stagger. |
| Drag reorder | Picked-up row follows the pointer, raised with a shadow. Neighbours slide out of the way one at a time as it crosses them, leaving a gap. | Each neighbour shift ~200 ms, ease-out. |
| Delete with undo | Row fades and slides left. Then rows below close the gap and a toast rises from below. Undo: rows part, the row returns to the same index, toast drops. | Row exit ~120 ms, gap close ~250 ms, toast in 100 to 150 ms, undo ~170 ms. Ease-out on rows. Toast has a thin countdown line. |
| Expand in place | Card width and height grow from where the card sits; one edge stays anchored. Inner rows fade in once it is nearly full size. | Growth ~500 ms, ease-in-out, no overshoot. Rows stagger ~50 ms apart, done by ~750 ms. |
| Directional step | Only the step content slides, with a crossfade. Panel and buttons stay still. Progress dot updates at once. | ~250 ms, ease-out. Travel is short, 30 to 40 px, not the full panel width. |
| Interruptible toggle | Panel slides in; a second click mid-way reverses it from its current position. No queue, no jump. | Full travel ~300 ms, smooth S curve. |

## Steps
1. Give every moving item a stable identity (a key or the same DOM node). FLIP cannot track an
   item that is destroyed and recreated.
2. Before the change, read each item's `getBoundingClientRect()`.
3. Apply the real change to the DOM or state (sort, remove, insert, resize).
4. Read the new rects, and for each item animate `transform` from the old-minus-new offset back
   to `none`. For size changes also animate `scale`, or use the View Transitions API
   (`document.startViewTransition`) where supported.
5. Read the First rects while earlier animations are still running, then cancel them. The new
   animation then starts from the current on-screen position. This is what makes it
   interruptible; never wait for the previous animation to end and never queue.
6. Sequence removals in two beats: the item leaves first, then the others close the gap. For
   insertions do the reverse: open the gap, then the item arrives.
7. For destructive changes add the undo: keep the removed item and its neighbour, show a toast
   with a countdown, and restore to the same index.
8. Add the reduced-motion path, then test: double click, click during animation, undo during
   gap close, and keyboard operation.

## Timing and easing values
- Travel across the list (sort): 400 to 450 ms, `cubic-bezier(.45,0,.25,1)`.
- Neighbour shifts, gap close, undo, step slide: 170 to 250 ms, `cubic-bezier(.2,.8,.3,1)`.
- Exits: 100 to 120 ms, `ease-in`, 24 px slide plus fade.
- Expand in place: about 500 ms ease-in-out, content fades in after 80% of the growth.
- Toast: in 150 ms (12 px rise plus fade), out 120 ms, countdown 5 s linear.
- Keep all travel on `transform`; never animate `top`, `left`, `height` or `margin` for this.

## Small working example

Sort, delete and undo on one list. Save as `.html`.

```html
<!doctype html>
<meta charset="utf-8">
<style>
  body { font:500 14px system-ui; background:#eef0f3; display:grid; place-items:center; min-height:100vh; margin:0; }
  .card { position:relative; width:340px; padding:14px 14px 70px; border-radius:16px; background:#17181c; color:#f2f3f5; overflow:hidden; }
  .card > button { all:unset; cursor:pointer; padding:6px; color:#9aa0ab; }
  ul { list-style:none; margin:8px 0 0; padding:0; display:grid; gap:6px; }
  li { display:flex; align-items:center; height:44px; padding:0 8px 0 14px; border-radius:10px; background:#22242a;
       font-variant-numeric:tabular-nums; }
  li b { flex:1; font-weight:500; }
  li button, .toast button { all:unset; cursor:pointer; padding:6px 10px; color:#9aa0ab; }
  button:focus-visible { outline:2px solid #49d17d; outline-offset:2px; }
  .toast { position:absolute; left:14px; right:14px; bottom:14px; display:flex; padding:10px 14px; border-radius:10px; background:#000; }
  .toast[hidden] { display:none; }
  .toast p { margin:0; flex:1; }
  .toast button { color:#49d17d; }
</style>
<div class="card">
  <button id="sort">Sort by score</button>
  <ul id="list">
    <li data-v="40"><b>Brief</b>40<button aria-label="Delete Brief">&#x2715;</button></li>
    <li data-v="90"><b>Tokens</b>90<button aria-label="Delete Tokens">&#x2715;</button></li>
    <li data-v="15"><b>Empty states</b>15<button aria-label="Delete Empty states">&#x2715;</button></li>
    <li data-v="70"><b>Motion pass</b>70<button aria-label="Delete Motion pass">&#x2715;</button></li>
  </ul>
  <div class="toast" id="toast" hidden role="status"><p>Deleted</p><button id="undo">Undo</button></div>
</div>
<script>
  const list = document.getElementById('list'), toast = document.getElementById('toast');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const OUT = 'cubic-bezier(.2,.8,.3,1)', INOUT = 'cubic-bezier(.45,0,.25,1)';

  function flip(change, duration, easing) {
    const first = new Map([...list.children].map(el => [el, el.getBoundingClientRect().top]));
    change();                                            // the real DOM change
    for (const el of list.children) {
      if (!first.has(el)) continue;
      el.getAnimations().forEach(a => a.cancel());       // rects were read mid-flight: no jump
      const dy = first.get(el) - el.getBoundingClientRect().top;
      if (Math.abs(dy) > 0.5 && !reduce)
        el.animate([{ transform:`translateY(${dy}px)` }, { transform:'none' }], { duration, easing });
    }
  }

  let desc = false;
  document.getElementById('sort').onclick = () => {
    desc = !desc;
    flip(() => [...list.children].sort((a, b) => desc ? b.dataset.v - a.dataset.v : a.dataset.v - b.dataset.v)
                                 .forEach(el => list.appendChild(el)), 450, INOUT);
  };

  let removed = null, timer = 0;
  list.onclick = async e => {
    const btn = e.target.closest('button'); if (!btn) return;
    const row = btn.closest('li'), next = row.nextElementSibling;
    await row.animate([{ opacity:1 }, { opacity:0, transform: reduce ? 'none' : 'translateX(-24px)' }],
                      { duration:120, easing:'ease-in', fill:'forwards' }).finished;   // 1. row leaves
    flip(() => row.remove(), 250, OUT);                                               // 2. gap closes
    removed = { row, next };
    toast.hidden = false;                                                             // 3. toast rises
    toast.animate([{ opacity:0, transform: reduce ? 'none' : 'translateY(12px)' }, { opacity:1, transform:'none' }],
                  { duration:150, easing:OUT });
    clearTimeout(timer); timer = setTimeout(() => { toast.hidden = true; removed = null; }, 5000);
  };

  document.getElementById('undo').onclick = () => {
    if (!removed) return;
    const { row, next } = removed; removed = null;
    flip(() => {                                                      // rows part
      list.insertBefore(row, next && next.isConnected ? next : null);
      row.getAnimations().forEach(a => a.cancel());   // cancel the exit only once the row is back in the DOM
    }, 170, OUT);
    row.animate([{ opacity:0 }, { opacity:1 }], { duration:170, easing:OUT });             // row returns
    clearTimeout(timer); toast.hidden = true;
  };
</script>
```

## Reduced motion
Under `prefers-reduced-motion: reduce` remove all travel: no translate, no scale, no slide. Keep
a 100 to 150 ms opacity fade on the item that appears or disappears and on the toast, so the
change is still noticeable. The undo toast and its timer stay. In CSS-driven versions set
`transition: opacity 120ms linear` and drop transform transitions.

## Common mistakes
- Animating `height`, `top` or `margin` instead of a transform: layout runs every frame and the
  list stutters.
- Measuring after cancelling old animations. The item snaps to its end position first, and the
  next animation starts from the wrong place. Measure, then cancel.
- Queueing or disabling the control until the animation ends. Fast users feel the UI is stuck.
- Re-rendering rows with new keys on sort, so nothing can be tracked and everything fades.
- Sliding wizard steps across the full panel width. A 30 to 40 px slide with a crossfade reads
  as direction without the long sweep.
- Staggering a sort. Rows that leave at different times look like a bug; move them together.
- Closing the gap at the same moment the row exits. The row and its neighbours overlap; let the
  row go first.
- Undo that puts the item at the end of the list instead of where it was.
- Toast with no time indicator, or one that steals focus. Use `role="status"` and a visible
  countdown.
- Digits that change width while rows move. Use `font-variant-numeric: tabular-nums`.
