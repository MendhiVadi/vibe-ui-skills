---
name: layout-continuity-motion
description: "Use when items change place, size or membership and the user should follow them - sorting, filtering, drag reorder, delete with undo, card expanding in place, wizard back and next, interruptible panels, or \"the list jumps\", \"rows should slide\", \"FLIP animation\", \"expand the card smoothly\". For icon feedback use icon-state-motion; for content swapping in place use state-swap-transitions."
license: MIT
---

# layout-continuity-motion

Every element travels from where it was to where it is now, so the eye keeps track. The base
technique is FLIP: measure First positions, apply the change (Last), Invert with a transform,
Play the transform back to zero.

Read reference.md when building delete with undo (toast code), a wizard progress dot or a CSS-only reduced-motion path.

## When to use
- Sort, filter, reorder, insert or remove in a visible list, grid or table.
- An element that grows into a larger version of itself (summary to detail card).
- Stepped flows where direction has meaning (Next from the right, Back from the left).
- Any open or close the user can trigger again before it finishes.

## When to avoid
- Over about 50 visible rows or virtualised lists: animate only what is on screen, or fade.
- Background refreshes the user did not cause: update quietly.
- High-frequency keyboard reordering: 100 to 150 ms at most, or none.
- Full-page route changes. That is a page transition.

## Steps
1. Give every moving item a stable identity (key or same DOM node).
2. Read each item's `getBoundingClientRect()`, then apply the real DOM or state change.
3. Read the new rects and animate `transform` from the old-minus-new offset to `none`. For size
   changes also animate `scale`, or use `document.startViewTransition` where supported.
4. Read First rects while earlier animations are still running, then cancel them, so the new one
   starts from the on-screen position. Never wait or queue.
5. Removal in two beats: item leaves, then others close the gap. Insertion reverses this.
6. For destructive changes keep the item and its neighbour, show a countdown toast, restore to
   the same index.
7. Add reduced motion, then test double click, click mid-animation, undo during gap close, keyboard.

## Timing and easing values
All estimates.

| Pattern | What moves | Timing and easing |
|---|---|---|
| Animated sort | All rows travel together and pass each other; highlighted row keeps its tint; header gets a sort arrow | 400 to 450 ms, `cubic-bezier(.45,0,.25,1)`, no stagger |
| Drag reorder | Picked row follows pointer with a shadow; neighbours shift one at a time, leaving a gap | Each shift ~200 ms ease-out |
| Delete with undo | Row fades and slides left 24 px; gap closes; toast rises with a thin countdown line | Exit 100 to 120 ms `ease-in`; gap ~250 ms; undo ~170 ms |
| Toast | 12 px rise plus fade | In 150 ms, out 120 ms, countdown 5 s linear |
| Expand in place | Grows from where the card sits, one edge anchored; rows fade in after 80% of growth | ~500 ms ease-in-out, no overshoot; rows ~50 ms apart, done ~750 ms |
| Directional step (short) | Only step content slides 30 to 40 px with a crossfade; panel, buttons and dots stay | ~250 ms ease-out |
| Directional step (full width) | In a clipped step area: new step enters from 100%, old leaves to -100%; Back mirrors | 350 ms, `cubic-bezier(.77,0,.175,1)` |
| Interruptible toggle | Second click mid-way reverses from the current position | ~300 ms smooth S curve |

Neighbour shifts, gap close, undo and short step slide share `cubic-bezier(.2,.8,.3,1)`.
Keep all travel on `transform`; never animate `top`, `left`, `height` or `margin` for this.

## Small working example
Sort and delete with a reusable `flip`. `example.html` adds undo and the toast.

```html
<!doctype html>
<meta charset="utf-8">
<button id="sort">Sort by score</button>
<ul id="list">
  <li data-v="40">Brief 40 <button aria-label="Delete Brief">x</button></li>
  <li data-v="90">Tokens 90 <button aria-label="Delete Tokens">x</button></li>
  <li data-v="15">Empty states 15 <button aria-label="Delete Empty states">x</button></li>
</ul>
<script>
  const list = document.getElementById('list'), reduce = matchMedia('(prefers-reduced-motion: reduce)');
  function flip(change, duration, easing) {
    const first = new Map([...list.children].map(el => [el, el.getBoundingClientRect().top]));
    change();
    for (const el of list.children) {
      el.getAnimations().forEach(a => a.cancel());          // cancel after measuring First
      const dy = first.get(el) - el.getBoundingClientRect().top;
      if (dy && !reduce.matches)
        el.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration, easing });
    }
  }
  let desc = false;
  document.getElementById('sort').onclick = () => {
    desc = !desc;
    flip(() => [...list.children].sort((a, b) => (desc ? -1 : 1) * (a.dataset.v - b.dataset.v))
      .forEach(el => list.appendChild(el)), 450, 'cubic-bezier(.45,0,.25,1)');
  };
  list.onclick = async e => {
    const row = e.target.closest('button')?.closest('li'); if (!row) return;
    await row.animate([{ opacity: 1 }, { opacity: 0, transform: reduce.matches ? 'none' : 'translateX(-24px)' }],
      { duration: 120, easing: 'ease-in', fill: 'forwards' }).finished;   // row leaves first
    flip(() => row.remove(), 250, 'cubic-bezier(.2,.8,.3,1)');            // then the gap closes
  };
</script>
```

## Reduced motion
Remove all travel: no translate, scale or slide. Keep a 100 to 150 ms opacity fade on the item
that appears or disappears and on the toast. The undo toast and its timer stay.

## Common mistakes
- Animating `height`, `top` or `margin`: layout runs every frame.
- Cancelling old animations before measuring: the item snaps, then starts from the wrong place.
- Queueing or disabling the control until the animation ends.
- New keys on re-render, so nothing can be tracked and everything fades.
- A long full-width wizard sweep on a wide panel; use the 30 to 40 px crossfade there.
- Staggering a sort: rows leaving at different times look like a bug.
- Closing the gap while the row is still exiting, so they overlap.
- Undo that appends to the end instead of the old index.
- Toast with no time indicator, or one that steals focus. Use `role="status"`.
- Changing digit widths while rows move: use `font-variant-numeric: tabular-nums`.

Sources: frame studies of reels 2, 96.
