---
name: web-scroll-effects
description: "Use when a marketing site, landing page or portfolio needs scroll or hover effects - scroll-scrubbed video, hero zoom, sticky headers, rising headline lines, circle reveal, hover image preview, film grain, testimonial sections, footers, hover buttons, or \"add scroll animations\", \"make the site premium\". For cursor-following physics use pointer-reactive-motion; for list moves use layout-continuity-motion."
license: MIT
---

# web-scroll-effects

Two different things: effects that play over time once something happens, and effects tied to
scroll position, which have no duration, stop when the user stops and reverse on the way back.
Decide which before writing code.

Read reference.md when choosing signature moves, testimonial layouts, footers, hover buttons,
3D or particle scenes and other one-off effects, or when building sticky headers or a core pattern (extra detail, snippets).

## When to use
- Landing, launch, portfolio and editorial pages where the visit is the point.
- One hero moment plus one or two small effects.
- A short list of destinations with a picture each (hover preview).

## When to avoid
- Dashboards, forms, checkout, docs.
- Hover preview on mobile-first pages: show images inline.
- More than one scroll-hijacking section; never override native scroll speed.

## Steps
1. Sort each effect: scroll-linked, in-view, pointer-linked or ambient.
2. Build the page complete without JS; add hidden start states under a `.js` class.
3. In-view: `IntersectionObserver` adds a class once, then unobserves. Observe the unmoved parent.
4. Masked lines: `overflow:hidden` wrapper, child from `translateY(115%)`, a little bottom padding
   for descenders, `animation-fill-mode:both`.
5. Circle reveal: `clip-path: circle(r at 50% 50%)`; put a white headline copy inside the layer.
6. Scroll-linked: tall track with a `sticky` stage, `animation-timeline: view()` or `scroll()`
   inside `@supports`, declared after the `animation` shorthand; else a passive scroll handler
   setting a 0 to 1 custom property.
7. Scrubbed video: muted `playsinline preload="auto"`, never `play()`, set
   `currentTime = p * duration`; encode with frequent keyframes.
8. Sticky headers: all siblings in one container, `top: calc(n * 55px)`.
9. Hover preview: one fixed card, `pointer-events:none`, moved by `transform` with a short
   transition; show on focus too, hide on Escape.
10. Grain: fixed `pointer-events:none` `feTurbulence` layer. Curved text: `<textPath>`, animate
    `startOffset`.
11. Add reduced motion; test fast scroll, scroll back, resize and keyboard.

## Timing and easing values
Estimates.

| Pattern | What moves | Timing and easing |
|---|---|---|
| Scrubbed video | Footage advances; headline scrolls up; objects pass in front of type | Scroll position only |
| Zoom-through hero | Frame and headline scale up and out; inner scene becomes the page | Progress mapped `p*p*(3-2p)`; end headline fade 150 ms |
| Sticky stacking headers | ~55 px rounded bars dock under each other | Scroll position |
| Masked rising lines | Each line rises from its mask | 250 ms `cubic-bezier(.2,.8,.3,1)`, delay `i*390ms` |
| Circle reveal | `circle(12.5vw)` to `circle(75%)`, headline turns white | `cubic-bezier(.65,0,.35,1)`, 1000 ms if time-based |
| Hover preview | Other names go pale; ~150 x 190 px card follows cursor and bends; next image slides up | Highlight instant; swap 200 ms ease-out; follow 180 ms, tilt within 6deg (default) |
| Film grain | Noise over page | 4 jumps per 800 ms `steps(1)`, opacity .12 to .18 (default) |
| Light leak | Warm gradient sweeps and fades | ~600 ms |
| Text on path | Uppercase line on an S curve | Linear, about one word per second |
| Fan menu | Blades spread from a bottom-left rivet; wordmark shrinks; circle wipe from chosen blade | 450 ms `cubic-bezier(.65,0,.35,1)`, blades ~25 ms apart (default) |

## Small working example
Masked lines, circle reveal and progress bar. `example.html` shows more.

```html
<!doctype html>
<meta charset="utf-8">
<style>
  section { min-height:100vh; display:grid; place-content:center; }
  .line { display:block; overflow:hidden; padding-bottom:.12em; } .line > span { display:block; }
  .js .line > span { transform:translateY(115%); }
  .js .in .line > span { animation:rise 250ms cubic-bezier(.2,.8,.3,1) calc(var(--i) * 390ms) both; }
  @keyframes rise { from { transform:translateY(115%); } to { transform:none; } }
  .window { background:#126a86; color:#fff; }
  @keyframes open { from { clip-path:circle(12.5vw); } to { clip-path:circle(75%); } }
  .bar { position:fixed; inset:0 0 auto; height:3px; background:#ff7a3d; transform-origin:left; transform:scaleX(var(--p,0)); }
  @supports (animation-timeline: view()) {
    .window { animation:open cubic-bezier(.65,0,.35,1) both; animation-timeline:view(); animation-range:entry 25% entry 100%; }
  }
  @media (prefers-reduced-motion: reduce) {
    .js .line > span, .js .in .line > span { transform:none; animation:none; }
    .window { animation:none; } .bar { display:none; }
  }
</style>
<div class="bar"></div>
<section data-reveal><h1><span class="line" style="--i:0"><span>Walk the marsh</span></span>
  <span class="line" style="--i:1"><span>at low water.</span></span></h1></section>
<section class="window"><h2>Another shore</h2></section>
<script>
  document.documentElement.classList.add('js');
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.4 });
  document.querySelectorAll('[data-reveal]').forEach(el => io.observe(el));
  const progress = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    document.documentElement.style.setProperty('--p', max > 0 ? scrollY / max : 0);
  };
  addEventListener('scroll', progress, { passive: true }); addEventListener('resize', progress); progress();
</script>
```

## Reduced motion
All content simply visible: lines in place, circle open, no zoom (collapse the track, show both
headlines), video poster instead of scrub, static path text, fan menu short fade, no grain or
leak. Hover preview appears without lag, tilt or slide. Sticky headers stay. Signature moves
crossfade. Check `matchMedia` before attaching scroll handlers.

## Common mistakes
- A duration or transition on a scroll-linked effect: it lags.
- A one-shot animation where the look should follow the scroll.
- Content hidden with no JS or `@supports` fallback.
- `animation-timeline` written before the `animation` shorthand.
- `overflow:hidden` on an ancestor of a sticky element.
- Each sticky header in its own section, so nothing stacks.
- Observing the translated child inside a mask.
- Grain or preview card blocking clicks.
- Preview card flying in from the top-left on first hover.
- Mixed layout reads and writes in scroll handlers, or non-passive listeners.
- `100vh` hero hiding its button under mobile toolbars: use `100dvh`.
- Hover preview keyboard users never see.

Sources: frame studies of reels 11, 23 to 27, 33, 38, 51, 57, 59, 83, 85, 86, 88, 92, 93.
