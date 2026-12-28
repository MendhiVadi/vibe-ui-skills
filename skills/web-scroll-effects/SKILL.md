---
name: web-scroll-effects
description: "Use when building or restyling a marketing site, landing page or portfolio that needs effects driven by scroll position or hover - scroll-scrubbed video, a hero that zooms through on scroll, sticky stacking section headers, headline lines that rise from a mask, a circle (clip-path) reveal, a preview image that follows the cursor over a list of links, film grain, text on a curved path, or a fan menu. Use it when the user says \"make the site feel premium\", \"add scroll animations\", \"scrollytelling\", \"play the video as I scroll\", \"zoom into the hero\", \"hover image preview\", \"text reveal\", \"add grain\", \"curved text\" or \"my landing page looks flat\". Also for footer effects (reveal, stretching letters, parallax, hover image), flashlight and photo-trail cursors, and a 3D hero built in steps. For list and layout moves use layout-continuity-motion."
license: MIT
---

# web-scroll-effects

Generated sites rarely react to scroll or the pointer unless asked. These effects fix that, but
they are two different things. Some play over time once something happens. Others are tied to the
scroll position: they have no duration, they stop when the user stops and reverse on the way back.
Decide which kind you are building before writing any code.

Source: frame study of a screen-recorded "website effects" reel (reel11, plus reel23 to reel27, reel33, and reels 59, 57, 51, 38).
Values were measured from 8 to 30 fps frames and are estimates. "Parallax layers" was listed on screen but not observed, so it is not described here.
The working file is `example.html` in this folder.

## When to use
- Landing, product launch, portfolio and editorial pages where the visit is the point.
- One hero moment (zoom-through or scrubbed video) plus one or two small effects.
- A short list of destinations or projects where each has a picture (hover preview).

## When to avoid
- Dashboards, forms, checkout, docs: anything used daily or read for facts.
- Mobile-first pages for hover preview (no hover). Show the images inline instead.
- More than one scroll-hijacking section per page. Never override native scroll speed.

## Patterns and measured values (estimates)

| Pattern | What moves | Timing and easing |
|---|---|---|
| 1. Scroll-linked: scrubbed video | Footage advances with scroll; headline scrolls up. Objects pass in front of the type. | Tied to scroll position. No duration, no easing seen. (~1.3 s on screen in the recording.) |
| 1. Scroll-linked: zoom-through | A frame in the hero and the headline scale up and out; the scene inside it becomes the page. Tint fades to true colour. End headline fades in after the zoom. | Tied to scroll (trigger estimated). Slow, fast, slow mapping. ~0.5 s on screen, then ~150 ms headline fade. |
| 1. Scroll-linked: sticky stacking headers | Coloured title bars (~55 px, rounded) dock under each other one at a time; content scrolls beneath. | Tied to scroll position. |
| 2. In-view: masked rising lines | Each headline line rises from under its own mask. Three lines. | ~250 ms per line, ease-out, no overshoot, starts ~380 to 400 ms apart. On page load. |
| 2. In-view: circle reveal | A round window, ~1/4 of the frame width, grows from the centre to full bleed. Headline turns white over the picture. Edge was organic and liquid. | ~1000 ms on screen, slow, fast, slow. Trigger estimated as scroll. |
| 3. Pointer-linked: hover preview | Hovered name stays dark, others go pale. A ~150 x 190 px card follows the cursor, bends slightly, and the next image slides up from the bottom. | Highlight instant. Image swap ~200 to 250 ms. Card lags with a soft follow. A fixed preview beside a word list also wiped the new image up over the old, caption ~150 ms behind. |
| 4. Ambient: film grain | Fine noise over the whole page. A warm light leak sweeps left to right and fades. | Leak ~600 ms. Grain loop speed not measured. |
| 5. Text on a path | Large uppercase line travels an S curve; letters rotate with it. | Continuous, constant speed, about one word length per second. Loop or scroll: not visible. |
| 6. Fan menu | A small fan logo scales up and its blades spread around a bottom-left rivet; the wordmark shrinks to the corner. A circle wipe starts from the chosen blade. | ~450 ms ease-in-out, most travel in the middle 200 ms, slight trailing rotation as blades settle. Click or hover. |

## Page-level signature moves (seen in template sites)
From website templates and recorded sites (estimates). Triggers were often not visible. Use one
per page. `example.html` does not show these.

| Effect | What moves | Measured timing |
|---|---|---|
| Liquid flood theme swap | Next colour rises from the bottom with a wavy top until it covers the hero; product lifts out; then the level drops to mid height, headline sharpens and the new product falls in and bobs. | Fill ~300 to 350 ms, accelerating. Drain ~250 ms. Fall ~300 ms, dip and recover ~600 to 800 ms. |
| Depth carousel | Row slides; incoming item scales up and sharpens, outgoing shrinks and blurs; giant word behind changes colour. | ~300 ms, fast start, soft settle. Text back by ~350 ms. |
| Circle wipe plus squash letters | Solid circle in the next scene's colour grows from near the product; then headline letters grow up from flat slivers, overshoot and settle. A scene wipe, much quicker than pattern 2's circle reveal. | Wipe ~300 ms, speeding up. Word ~300 to 350 ms, letters ~40 ms apart, springy. |
| 3D corridor gallery and detail zoom | Framed pictures travel along a curved wall in perspective, title follows the nearest. Click: camera pushes in, picture moves to the left half, panel fades in. | Glide continuous. Zoom ~400 ms, fast start, long settle; panel ~150 to 200 ms later. Back ~600 ms ease-in-out. |
| Cursor-follow gaze | A character's head and eyes turn toward the pointer; shoulders barely move. May be pre-rendered angles. | Side to side ~500 to 700 ms, lags slightly, smooth. |
| Letter hover lift | The headline letter near the pointer stretches taller, rises and returns. | ~250 to 350 ms, quick rise, softer return, small spring. |
| Section wave divider | Next section rises with one soft hill on its top edge, which flattens as it climbs; text then fades in word by word. | ~600 ms rise, fast then slowing (speed set by scroll). |
| Page slide-over | New page pushes up from the bottom; old page moves up more slowly and darkens. | ~350 ms, fast middle, soft end. |
| Scroll-stacked cards | Title card stays pinned; numbered cards rise and cover the previous one, which shrinks a little and peeks out. | Follows scroll (~1 s per card in the take). |
| Card to fullscreen | A small card grows and rises to fill the view while the background blurs. Seen as a video edit, not a site. | ~350 ms ease-out. |

### More effects from later sets (estimates; not in `example.html`)

| Effect | What moves | Measured timing |
|---|---|---|
| Flashlight mode | A soft circle (~45% of window width) follows the cursor over a near-black page. | Small lag. |
| Photo trail | Tilted photo cards spawn along the cursor path and stack over the headline. | A new card about every 100 ms. |
| Pointer warps | Ripple rings that refract photo and type; a clear blob lens that stretches as it moves; page behaving as hanging cloth on drag; image breaking into shards. | Ring grows 30 to 70% of width in ~600 ms, ease-out. Shatter 800 ms or more. Others continuous. |
| 3D follow type and book | Chunky letters tilt toward the cursor; book pages curl on drag. | Continuous; one page turn ~300 ms. |
| Scroll scenes | Liquid pours and the level rises from 25 to 65% (text turns white under it); sky goes day to night with stars and lanterns. | Follows scroll (~500 to 600 ms in the take). |
| Split-flap, scramble | On hover or load, tiles flip or random symbols lock left to right into the word. | Flap ~900 ms, 80 ms per tile. Scramble ~1.4 s, one letter per ~150 ms. |
| Word by word, typewriter | Words fade grey to dark and rise; or characters type with a bar cursor. | ~250 ms per word, ~220 ms apart. ~90 ms per character. |
| Number counter | Digit columns roll in a mask, left digits settle first. | ~1.3 s, strong ease-out. |
| Sideways scroll, reading bar | Vertical scroll moves a card row left; a 2 to 3 px top bar grows with progress. | Follows scroll. |
| Image reveal, highlighter | Image rises, grows from ~77 to 87% width and rounds its corners; a marker band wipes behind a phrase. | ~750 ms and ~800 ms, ease-out. |

Footers (give the last screen one large element; all follow scroll unless noted):

| Footer | What moves |
|---|---|
| Frosted glass overlay | A blurred translucent panel slides up over the hero (~1.2 s in the take), after the CTA pill shrinks (~400 ms). |
| Background reveal | A photo fades in behind the white section (~1 s), headline turns white, footer sheet and huge wordmark rise over it. |
| Stretching letters | Letters of a giant word grow downward by different amounts, up to ~2 to 2.5x. |
| Parallax | Photo moves slower while a flat footer colour matched to it rises; headline words appear ~150 ms apart. |
| Staircase edge | A stepped `clip-path` edge closes in from both sides between a dark and a pale section. |
| Hover image wordmark | The hovered letter swaps to a photo crop, ~200 ms ease-out (pointer, not scroll). |

A half-hidden, half-blurred giant logo footer was also seen; it barely moved, so no timing.

3D hero in steps (one hero build): wordmark grows edge to edge (~700 ms ease-in-out); letters rebuild
as 19 rows of bars (~2.2 s); fill drops to 1 px outlines (~600 ms); a gradient slides down (~1.1 s);
zoom into the icon, which becomes a particle flower (~900 ms); the flower grows behind the word
(~600 ms); on mouse move it scatters (~800 ms) and reforms (~1.4 s, slow ease-out).

## Steps
1. Sort each effect into scroll-linked, time-based (in view), pointer-linked or ambient.
2. Build the page complete and readable with no JS. Add the hidden start states under a `.js` class.
3. In-view: `IntersectionObserver` adds a class once, then unobserves. Observe the unmoved parent.
4. Masked lines: wrapper with `overflow:hidden`, child from `translateY(115%)` to none. Add a
   little bottom padding so descenders are not cut. Use `animation-fill-mode: both`.
5. Circle reveal: `clip-path: circle(r at 50% 50%)`. For the colour change, put a white copy of
   the headline inside the clipped layer. For a liquid edge use an SVG mask or `path()` (not measured).
6. Scroll-linked: a tall track with a `position:sticky` stage. Use `animation-timeline: view()` or
   `scroll()` inside `@supports (animation-timeline: view())`, and declare it after the `animation`
   shorthand. Where unsupported, a passive `scroll` handler sets a 0 to 1 custom property.
7. Scrubbed video: a muted `playsinline preload="auto"` video, never `play()`; set
   `video.currentTime = p * video.duration`. Encode with frequent keyframes or seeking stutters.
8. Sticky headers: all headers are siblings in one container, `top: calc(n * 55px)`.
9. Hover preview: one fixed card with `pointer-events:none`, moved by `transform`. A short
   transform transition gives the lag. Show it on focus too, hide on Escape.
10. Grain: a fixed, `pointer-events:none` layer with an SVG `feTurbulence` data URI (or a small
    canvas noise tile). Curved text: `<textPath href="#id">`, animate `startOffset`.
11. Add the reduced-motion path, then test fast scroll, scroll back up, resize and keyboard.

## Timing and easing values
- Rising lines: 250 ms, `cubic-bezier(.2,.8,.3,1)`, delay `i * 390ms`.
- Circle reveal: from `circle(12.5vw)` to `circle(75%)`, `cubic-bezier(.65,0,.35,1)`, 1000 ms if time-based.
- Zoom-through: map progress with `p*p*(3-2p)`; end headline fade 150 ms. No duration for the zoom.
- Image swap: 200 ms, ease-out, `translateY(100%)` to none.
- Card follow: not measured; a sensible default is a 180 ms ease-out transform transition, tilt within 6deg.
- Grain: not measured; a sensible default is 4 jumps per 800 ms with `steps(1)`, opacity .12 to .18.
- Light leak: 600 ms, warm gradient translated left to right while fading (easing not measurable).
- Text on path: constant speed (`linear`), about one word per second if looping.
- Fan menu: 450 ms, `cubic-bezier(.65,0,.35,1)`; blade stagger not measured, default ~25 ms.

## Small working example

Masked lines, a circle reveal, sticky headers and a scroll progress bar. Save as `.html`.

```html
<!doctype html>
<meta charset="utf-8">
<style>
  body { margin:0; font:400 18px Georgia, serif; background:#f3efe6; color:#1d2140; }
  section { min-height:100vh; display:grid; place-content:center; text-align:center; }
  h1, h2 { font-size:56px; margin:0; font-weight:400; }
  .line { display:block; overflow:hidden; padding-bottom:.12em; }
  .line > span { display:block; }
  .js .line > span { transform:translateY(115%); }
  .js .in .line > span { animation:rise 250ms cubic-bezier(.2,.8,.3,1) calc(var(--i) * 390ms) both; }
  @keyframes rise { from { transform:translateY(115%); } to { transform:none; } }
  .window { min-height:100vh; display:grid; place-content:center; color:#fff;
            background:linear-gradient(160deg,#126a86,#0b1638); clip-path:circle(12.5vw at 50% 50%); }
  @keyframes open { from { clip-path:circle(12.5vw at 50% 50%); } to { clip-path:circle(75% at 50% 50%); } }
  .window.in { animation:open 1000ms cubic-bezier(.65,0,.35,1) both; }
  @supports (animation-timeline: view()) {
    .window, .window.in { animation:open cubic-bezier(.65,0,.35,1) both;
                          animation-timeline:view(); animation-range:entry 25% entry 100%; }
  }
  .stack h3 { position:sticky; top:calc(var(--n) * 55px); height:55px; margin:0; padding:0 20px;
              display:flex; align-items:center; border-radius:12px; color:#fff; background:var(--c); }
  .stack p { height:60vh; margin:0; padding:20px; }
  .bar { position:fixed; top:0; left:0; right:0; height:4px; background:#ff7a3d; z-index:2;
         transform-origin:left; transform:scaleX(var(--p, 0)); }
  @media (prefers-reduced-motion: reduce) {
    .js .line > span, .js .in .line > span { transform:none; animation:none; }
    .window, .window.in { animation:none; clip-path:none; }
    .bar { display:none; }
  }
</style>
<div class="bar"></div>
<section data-reveal>
  <h1>
    <span class="line" style="--i:0"><span>Walk the marsh</span></span>
    <span class="line" style="--i:1"><span><em>at low water,</em></span></span>
    <span class="line" style="--i:2"><span>then draw it.</span></span>
  </h1>
</section>
<div class="window" data-reveal><h2>Another shore</h2></div>
<div class="stack">
  <h3 style="--n:0; --c:#a8324a">Tides</h3><p>Two low waters a day.</p>
  <h3 style="--n:1; --c:#5b3a78">Birds</h3><p>Waders arrive with the ebb.</p>
</div>
<section><p>End of the walk.</p></section>
<script>
  document.documentElement.classList.add('js');
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.4 });
  document.querySelectorAll('[data-reveal]').forEach(el => io.observe(el));

  // Scroll-linked: no duration, just a function of position.
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    document.documentElement.style.setProperty('--p', max > 0 ? scrollY / max : 0);
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();
</script>
```

## Reduced motion
Under `prefers-reduced-motion: reduce` all content is simply visible: lines in place, circle fully
open, no zoom (collapse the tall track and show both headlines), no video scrub (show a poster),
text on the path static, fan menu appears with a short fade. Stop the grain and drop the light
leak. The hover preview still appears, with no follow lag, tilt or slide. Sticky headers can stay:
they only follow the user's own scroll. Check `matchMedia` before attaching scroll handlers.
For the signature moves: crossfade instead of flood, wipe, zoom or slide, and no gaze follow,
letter spring or bobbing.

## Common mistakes
- Giving a scroll-linked effect a duration or CSS transition. It lags and feels detached.
- Triggering a one-shot animation from a scroll handler when the look should follow the scroll.
- Hiding content in CSS with no JS or `@supports` fallback, so it never appears.
- `animation-timeline` written before the `animation` shorthand, which resets it.
- `overflow:hidden` on an ancestor of a sticky element, which stops it sticking.
- Each sticky header inside its own section: the next section pushes it away, so nothing stacks.
- Observing the translated child inside a mask. It is clipped, so it may never count as visible.
- Grain or preview card that blocks clicks. Both need `pointer-events:none`.
- Preview card flying in from the top-left on first hover. Place it before turning transitions on.
- Layout reads and writes mixed in the scroll handler, or a non-passive listener.
- Hover preview that keyboard users never see.
