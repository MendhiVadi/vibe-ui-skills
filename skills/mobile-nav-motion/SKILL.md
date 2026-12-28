---
name: mobile-nav-motion
description: "Use when building or improving mobile navigation - tab bars, floating pill bars, shrink on scroll, plus button growing into a menu, swipe between tabs, drawers, long-press shortcuts, collapsing titles, swipe-back, bottom sheets, or \"make the nav feel native\", \"animate the tab bar\". For list and card changes use layout-continuity-motion; for tab icons use icon-state-motion."
license: MIT
---

# mobile-nav-motion

Navigation motion shows where the user is and where the new screen came from. The bar is the
actor: it glides, shrinks or grows into the next surface. Nothing pops up from nowhere.
Read reference.md when building the menu row stagger or matching a pattern's finer detail.

## When to use
- A bottom bar with 3 to 5 destinations in a consumer-style mobile UI.
- Content-first screens (feeds, readers, maps) where the bar should get out of the way.
- A primary "create" action that today opens a separate sheet.

## When to avoid
- Desktop layouts and dense tools: use a sidebar or top tabs.
- More than 5 destinations: fix the information architecture first.
- A native shell that already provides the tab bar.
- Hiding the bar on scroll where users switch tabs constantly.
- Invented navigation (wheels, hidden gestures as the only route): keep the familiar tab bar.

## Steps
1. Pick one or two patterns. A bar that floats, shrinks, morphs and animates icons is noise.
2. Build the bar as one persistent element, never unmounted between screens.
3. Floating pill: one highlight moved by `translateX(index * tabWidth)`, not a fade per tab.
4. Shrink on scroll: ~6 px direction threshold, collapse on down, restore on up or tap. Use
   `clip-path: inset(... round R)` and translate the strip so the active icon stays in the circle.
5. Grow into a menu: a panel at full open size revealed by `clip-path` from the bar shape. Fade
   tabs (150 ms), rotate plus 45 degrees, blur and dim the page, stagger rows. Close on the cross,
   outside tap and Escape.
6. Gestures (swipe tabs, swipe back, sheets, title collapse): drive the transform from finger or
   scroll; time only the release, and hand it the release velocity (spring, `bounce: 0`, ~500 ms)
   so a flick keeps its speed.
7. Tap targets 44 px or more; `aria-selected` or `aria-current`, `aria-expanded`, visible focus.
8. Add reduced motion; test at 320 px with the keyboard open.

## Timing and easing values
Estimates, about 80 ms of error. Default curve `cubic-bezier(.2,.8,.3,1)`.

| Pattern | What moves | Timing |
|---|---|---|
| Shrink on scroll | Bar closes to the active icon in a circle; other icons fade | 250 ms ease-out |
| Floating pill | Detached rounded bar; one capsule glides and stretches slightly | 200 ms per move |
| Grow into menu | Bar expands upward; tab icons out, plus to cross, page blurs ~6 px to opacity .55 | Panel 300 ms; rows 260 ms, first after 100 ms, 80 ms apart, done ~600 ms |
| Menu close | Rows out with no stagger, panel shrinks | Rows 120 ms, panel 300 ms |
| Gooey plus menu | Drops pull from a round button on liquid necks, become rows that sharpen from blur | ~500 ms ease-out, rows ~100 ms apart, top first |
| Swipe between tabs | Page follows finger; highlight moves in step | ~300 ms per page, then ease-out |
| Animated tab icon | Hop, fill, small burst | ~450 ms |
| Bottom search | Field and keyboard rise, page blurs and darkens, nearest result first | Rise ~250 ms, results ~80 ms apart |
| Push-over drawer | Screen slides right, shrinks, rounds, tilts in 3D; a third stays visible; rows slide in | ~400 ms; rows ~70 ms apart, done ~650 ms |
| Hold for shortcuts | Ring draws round the tab, page dims, card grows from it | Ring ~400 ms linear; card ~200 ms; rows ~70 ms apart |
| Collapsing title | Large title shrinks to top-bar centre; subtitle fades first | Tied to scroll |
| Swipe back | Detail follows finger right; list moves in slower and undims | ~600 ms, then ease-out |

## Small working example
Gliding pill plus a plus button that grows into a menu. `example.html` adds shrink on scroll.

```html
<!doctype html>
<meta charset="utf-8">
<style>
  nav { position:fixed; left:16px; right:16px; bottom:16px; height:200px; border-radius:28px; background:#1f3d34; color:#fff;
        clip-path:inset(calc(100% - 56px) 0 0 0 round 28px); transition:clip-path 300ms cubic-bezier(.2,.8,.3,1); }
  nav.menu { clip-path:inset(0 round 28px); }
  button { all:unset; cursor:pointer; box-sizing:border-box; width:64px; height:56px; text-align:center; position:relative; }
  :focus-visible { outline:2px solid #fff; outline-offset:-6px; }
  .tabs, .plus, .rows { position:absolute; }  .tabs { left:4px; bottom:0; display:flex; }
  .glide { position:absolute; left:4px; top:8px; width:56px; height:40px; border-radius:20px; background:#fff3;
           transform:translateX(calc(var(--i, 0) * 64px)); transition:transform 200ms cubic-bezier(.2,.8,.3,1); }
  .plus { right:4px; bottom:0; transition:transform 300ms; }  .menu .plus { transform:rotate(45deg); }
  .rows { left:16px; top:16px; display:grid; visibility:hidden; }  .menu .rows { visibility:visible; }
  .menu .tabs { visibility:hidden; }
  @media (prefers-reduced-motion: reduce) { nav, .glide, .plus { transition:none; } }
</style>
<nav aria-label="Main">
  <div class="rows"><button>Note</button><button>List</button></div>
  <div class="tabs"><span class="glide"></span><button aria-current="page">Home</button><button>Library</button></div>
  <button class="plus" aria-label="Create" aria-expanded="false">+</button>
</nav>
<script>
  const nav = document.querySelector('nav'), tabs = nav.querySelector('.tabs'), plus = nav.querySelector('.plus');
  tabs.onclick = e => [...tabs.querySelectorAll('button')].forEach((b, i) => {
    if (b === e.target) { tabs.style.setProperty('--i', i); b.setAttribute('aria-current', 'page'); }
    else if (e.target.closest('button')) b.removeAttribute('aria-current');
  });
  const setMenu = open => { nav.classList.toggle('menu', open); plus.setAttribute('aria-expanded', open); };
  plus.onclick = () => setMenu(!nav.classList.contains('menu'));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  addEventListener('click', e => { if (!nav.contains(e.target)) setMenu(false); });
</script>
```

## Reduced motion
Highlight, collapse and panel change state without travel; rows only fade (120 ms, no stagger or
rise); the menu blur may stay as it is a state. No parallax, 3D tilt, gooey necks or icon bursts.
Finger-following motion stays, since the user drives it.

## Common mistakes
- A highlight per tab that fades instead of one that glides.
- `all: unset` wiping the hidden state of menu rows, so they show before their stagger.
- Animating bar `width` or `height` and reflowing each frame: clip a fixed panel.
- Collapsing on tiny scroll changes, or while a menu is open.
- No outside-tap or Escape close, or focus left on hidden tabs.
- Timed animation for a gesture, or a release that restarts from zero speed.
- A floating bar covering the last list item: pad by bar height plus inset and respect
  `env(safe-area-inset-bottom)`.
- `100vh` screens that hide the bottom button under the browser toolbar: use `100dvh`.
- Stagger chains longer than three or four rows at 70 to 80 ms; beyond that, shorten the gap.
- A dimmed row label set with opacity, which the stagger takes back to 1: dim with colour.

Sources: frame studies of reels 4, 86, 91, 95, 96.
