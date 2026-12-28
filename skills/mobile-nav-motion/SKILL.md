---
name: mobile-nav-motion
description: "Use when building or improving navigation in a mobile app or mobile web view - bottom tab bars, floating pill bars, a tab bar that shrinks on scroll, a plus button that grows into a menu, swipe between tabs, push-over drawers, long-press shortcuts, collapsing large titles, bottom search, or swipe-back. Use it when the user says \"the tab bar feels generic\", \"make the nav feel native\", \"animate the tab bar\", \"add a floating nav\" or \"the app looks AI-made\" about navigation. For list and card changes use layout-continuity-motion; for the tab icon itself use icon-state-motion."
license: MIT
---

# mobile-nav-motion

Navigation motion should show where the user is and where the new screen came from. The bar
itself is the actor: it glides, shrinks, or grows into the next surface. Nothing new pops up
from nowhere.

Source: frame study of a screen-recorded reel showing ten navigation patterns in phone mockups
(reel04). Timings come from 12 fps frames, so they
are estimates with about 80 ms of error. The working file is `example.html` in this folder
(floating pill, shrink on scroll, grows into a menu).

## When to use
- A bottom bar with 3 to 5 destinations in a consumer-style mobile UI.
- Content-first screens (feeds, readers, maps) where the bar should get out of the way.
- A primary "create" action that today opens a separate sheet.

## When to avoid
- Desktop layouts and dense tools: use a sidebar or top tabs.
- More than 5 destinations: fix the information architecture first.
- Inside a native shell that already provides the tab bar; do not stack a second one.
- Hiding the bar on scroll in screens where users switch tabs constantly.

## The ten patterns (values are estimates)

| # | Pattern | What moves | Timing |
|---|---|---|---|
| 1 | Shrinks on scroll | Bar width closes toward one side until only the active tab's icon is left in a circle; other icons fade as it closes. | ~250 ms, ease-out |
| 2 | Floating pill | A detached, inset, rounded bar. One highlight capsule glides between tabs and stretches slightly in transit; icon and label colour change. | ~200 ms per move, ease-out |
| 3 | Grows into a menu | The bar expands upward into a panel. Tab icons fade out, plus rotates to a cross, the page behind blurs and dims, menu rows fade and rise in. | Panel ~300 ms (fast start, soft settle); rows ~80 ms apart, done ~600 ms after the tap |
| 4 | Swipe between tabs | The whole page follows the finger sideways; the tab highlight moves in step with it. | ~300 ms per page, follows finger then ease-out |
| 5 | Animated tab icon | Selected icon hops, fills with colour, then a small burst. | ~450 ms |
| 6 | Search at the bottom | Field and keyboard rise together, page blurs and darkens, results appear above the field, nearest first. | Rise ~250 ms, results ~80 ms apart |
| 7 | Push-over drawer | Current screen slides right, shrinks a little, rounds its corners and tilts in 3D. Menu rows underneath slide in from the left. | Screen ~400 ms; rows ~70 ms apart, done ~650 ms |
| 8 | Hold for shortcuts | A ring draws around the held tab; then the page dims and a small card grows from that tab. | Ring ~400 ms (linear), card ~200 ms, rows ~70 ms apart |
| 9 | Collapsing title | Large left title shrinks and moves to the centre of the top bar; subtitle fades first. | Tied to scroll position, not to a timer |
| 10 | Swipe back anywhere | Detail page follows the finger off to the right; the list underneath moves in more slowly (parallax) and its dim lifts. | ~600 ms, follows finger then ease-out |

## Steps
1. Pick one or two patterns for the app. A bar that floats, shrinks, morphs and has animated
   icons all at once is noise.
2. Build the bar as one persistent element that is never unmounted between screens.
3. Floating pill: render a single highlight element and move it with
   `transform: translateX(index * tabWidth)`. Do not fade one highlight out and another in.
4. Shrink on scroll: track scroll direction with a small threshold (about 6 px), collapse on
   down, restore on up or on tap. Use `clip-path: inset(... round R)` on the bar, and translate
   the tab strip so the active icon ends up in the remaining circle.
5. Grows into a menu: make the bar a panel at its full open size and reveal it with `clip-path`
   from the bar's shape. Fade the tabs out (150 ms), rotate the plus 45 degrees, blur and dim the
   page, then stagger the rows in. Close on the cross, on outside tap and on Escape.
6. Gesture-driven patterns (4, 9, 10): drive the transform from the finger or scroll position
   directly, and only use a timed ease-out for the release.
7. Keep tap targets at 44 px or more, set `aria-selected` or `aria-current`, `aria-expanded` on
   the menu button, and visible focus.
8. Add the reduced-motion path and test at 320 px width with the keyboard open.

## Timing and easing values
- Highlight glide: 200 ms, `cubic-bezier(.2,.8,.3,1)`.
- Collapse or restore: 250 ms, same curve.
- Panel grow: 300 ms, same curve. Rows: 260 ms each, first after 100 ms, then 80 ms apart.
  Closing is faster: rows out in 120 ms with no stagger, panel 300 ms.
- Page behind an open menu: blur about 6 px, opacity about 0.55, 300 ms.
- Drawer push: about 400 ms; the pushed screen keeps roughly a third of its width visible.
- Long-press ring: about 400 ms linear, because it is a progress indicator.

## Small working example

Floating pill with a gliding highlight and a plus that grows into a menu. Save as `.html`.

```html
<!doctype html>
<meta charset="utf-8">
<style>
  :root { --out:cubic-bezier(.2,.8,.3,1); --tab:64px; }
  body { margin:0; min-height:100vh; display:grid; place-items:center; background:#e9ebef; font:500 14px system-ui; }
  .phone { position:relative; width:300px; height:520px; border-radius:32px; background:#f7f5f0; overflow:hidden; }
  .page { height:100%; padding:28px 20px; transition:filter 300ms var(--out), opacity 300ms var(--out); }
  .phone.menu .page { filter:blur(6px); opacity:.55; }

  /* One panel at full size; clip-path shows either the slim bar or the whole menu. */
  .bar { position:absolute; left:16px; right:16px; bottom:16px; height:230px; border-radius:28px;
         background:#1f3d34; color:#f2f4ef;
         clip-path:inset(calc(100% - 56px) 0 0 0 round 28px); transition:clip-path 300ms var(--out); }
  .phone.menu .bar { clip-path:inset(0 round 28px); }

  .tabs { position:absolute; left:4px; bottom:0; height:56px; display:flex; transition:opacity 150ms linear; }
  .tabs button, .plus { all:unset; cursor:pointer; width:var(--tab); height:56px; text-align:center; position:relative; z-index:1; opacity:.6; }
  .tabs [aria-selected="true"] { opacity:1; }
  .bar button:focus-visible { outline:2px solid #f2f4ef; outline-offset:-6px; border-radius:20px; }
  .glide { position:absolute; left:4px; top:8px; width:calc(var(--tab) - 8px); height:40px; border-radius:20px;
           background:rgba(255,255,255,.16);
           transform:translateX(calc(var(--i) * var(--tab))); transition:transform 200ms var(--out); }
  .phone.menu .tabs { opacity:0; pointer-events:none; }

  .plus { position:absolute; right:4px; bottom:0; width:56px; opacity:1; font-size:22px; transition:transform 300ms var(--out); }
  .phone.menu .plus { transform:rotate(45deg); }

  .bar .rows { position:absolute; inset:16px 14px auto; display:grid; gap:4px; }
  .bar .rows button { all:unset; cursor:pointer; padding:12px 10px; border-radius:14px;
                      opacity:0; transform:translateY(8px); transition:opacity 120ms linear, transform 120ms linear; }
  .phone.menu .bar .rows button { opacity:1; transform:none;
      transition:opacity 260ms var(--out), transform 260ms var(--out);
      transition-delay:calc(100ms + var(--n) * 80ms); }
  .phone:not(.menu) .rows { pointer-events:none; }

  @media (prefers-reduced-motion: reduce) {
    .bar, .glide, .plus, .page { transition-duration:1ms; }
    .bar .rows button, .phone.menu .bar .rows button { transform:none; transition:opacity 120ms linear; transition-delay:0ms; }
  }
</style>
<div class="phone" id="phone">
  <div class="page"><h1>Today</h1><p>Page content</p></div>
  <nav class="bar" aria-label="Main">
    <div class="rows">
      <button style="--n:0">New note</button>
      <button style="--n:1">New list</button>
      <button style="--n:2">Scan a page</button>
    </div>
    <div class="tabs" id="tabs" role="tablist" style="--i:0">
      <span class="glide"></span>
      <button role="tab" aria-selected="true">Home</button>
      <button role="tab" aria-selected="false">Library</button>
      <button role="tab" aria-selected="false">Search</button>
    </div>
    <button class="plus" id="plus" aria-label="Create" aria-expanded="false">+</button>
  </nav>
</div>
<script>
  const phone = document.getElementById('phone'), tabs = document.getElementById('tabs'), plus = document.getElementById('plus');
  tabs.addEventListener('click', e => {
    const btn = e.target.closest('button'); if (!btn) return;
    [...tabs.querySelectorAll('button')].forEach((b, i) => {
      b.setAttribute('aria-selected', b === btn);
      if (b === btn) tabs.style.setProperty('--i', i);      // one highlight, moved by index
    });
  });
  function setMenu(open) { phone.classList.toggle('menu', open); plus.setAttribute('aria-expanded', open); }
  plus.addEventListener('click', () => setMenu(!phone.classList.contains('menu')));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
</script>
```

`example.html` adds the shrink-on-scroll state and icon tabs.

## Reduced motion
Under `prefers-reduced-motion: reduce` the highlight, collapse and panel change state without
travel (1 ms), the rows only fade (120 ms, no stagger, no rise), and the blur behind the menu
can stay because it is a state, not movement. Skip parallax, 3D tilt and icon bursts entirely.
Gesture-following motion (swipe between tabs, swipe back) stays, since the user is driving it.

## Common mistakes
- A separate highlight per tab that fades, instead of one that glides. It loses the sense of
  direction.
- `all: unset` on buttons wiping the hidden state of menu rows, so they show through before
  their stagger. Keep the hidden-state selector more specific than the reset.
- Animating `width` or `height` of the bar and reflowing the page each frame. Clip a fixed-size
  panel instead.
- Collapsing the bar on every tiny scroll change. Use a direction threshold, and never collapse
  while a menu is open.
- A grown menu with no outside-tap or Escape close, or with focus left behind on the hidden
  tabs.
- Opacity on a row label that is also being faded by the stagger: the label ends at full
  opacity. Dim with colour instead.
- Timed animations for gestures. A page that keeps moving after the finger stops feels broken.
- A floating bar that covers the last list item. Add bottom padding equal to bar height plus
  its inset, and respect `env(safe-area-inset-bottom)`.
- Long stagger chains. Three or four rows at 70 to 80 ms is the limit; beyond that, shorten the
  gap.
