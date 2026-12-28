---
name: icon-state-motion
description: "Use when an icon or icon button should move to confirm a state change or an action - like/favourite, bookmark/save, menu to close, send, copy, download, delete, mark done, mute, show/hide, theme toggle. Use it when the user says \"animate this icon\", \"make the like button pop\", \"morph the hamburger into an X\", \"draw the checkmark\", \"icon micro-interaction\" or wants an icon set that feels alive. This skill gives the per-icon recipes and timings."
license: MIT
---

# icon-state-motion

An icon animation is a one-shot confirmation: it plays once when the state changes, takes
0.13 to 0.6 s (most 0.25 to 0.6 s), and the motion acts out what the icon means (a bookmark fills, a plane leaves,
a tick is drawn). It is not decoration and it does not loop on its own.

Source: frame study of screen-recorded icon-motion reels (reel01, plus reel32, reel21 and reel04). All
timings are estimates. Reel 01 was measured at 30 fps, good to about one frame (33 ms); reel 32
at 15 fps (plus or minus ~70 ms on short moves) and reel 04 at 12 fps (~80 ms). The working file is `example.html` in
this folder (five patterns, click each icon).

## When to use
- Toggles whose result is otherwise easy to miss: like, save, follow, mute, pin, done.
- Actions with no visible result on the same screen: send, copy, download, upload, delete.
- One or two hero icons per screen. The rest of the icon set stays still.

## When to avoid
- Icons used many times a minute (toolbar formatting, keyboard-driven actions): no motion.
- Navigation icons in a tab bar: at most a 100 to 150 ms fill or colour change. (A showcase tab
  bar also ran ~450 ms hop-and-fill icons, on tap only; see the list below.)
- Anything looping forever to attract attention. A loop is for loading only.
- Destructive confirmations where a playful pop would read as celebration.

## The patterns

| Pattern | Use for | Phases and timing (estimates) |
|---|---|---|
| Pop fill | like, favourite, star | shrink to 0.8 in ~110 ms (ease-in), fill and overshoot to 1.15 in ~110 ms (ease-out), settle through 0.97 to 1 in ~160 ms. 4 to 6 dots fly out 13 px from ~170 ms and fade over ~320 ms. Turning off: no pop, ~220 ms. |
| Hop and wipe | bookmark, save, pin | hop up 6 px in ~110 ms, fill wipes top to bottom in ~110 ms (linear) starting as the hop peaks, land 1 to 2 px low, settle by ~340 ms. |
| Two-phase morph | menu/close, play/pause, plus/minus | parts first meet on a shared line (~125 ms), then rotate or spread to the new shape (~125 ms, ease-out). The middle bar fades in 80 ms. Reverse runs the same phases backwards. |
| Fly out and return | send, upload, download, refresh | accelerate out along the icon's direction and fade (~200 ms, ease-in), empty beat with 2 to 3 speed lines (~200 ms), a fresh copy decelerates in from the opposite side (~200 ms, ease-out). |
| Stroke draw | done, success, copied, mute slash | ring draws in ~300 ms (ease-out), then the tick in ~130 ms. Undo runs in the opposite order: tick retracts first, ring unwinds after. A faint track stays under the ring. |

| Path morph | play/pause, shape to shape | the two bars bend and merge into a triangle in ~200 ms, fast. No rotation, size or colour change. (Reel 01 used a flip with a colour swap instead.) |
| Slash draw | mute, off states | the slash draws top left to bottom right in ~150 ms, ease-out, with a thin gap cut around it. |
| Staggered arcs | wi-fi, signal, broadcast | arcs widen from their middle, inner to outer, ~70 ms apart, ~350 ms in all, ease-out per arc. They collapse inner arc first. |
| Turn with overshoot | refresh, hourglass | half a turn in ~300 to 350 ms, fast, overshoots ~15 to 20 degrees and settles. A full turn in ~600 ms was also seen for refresh. |

Other single moves seen in the same recordings, same timing family: lid hinges open about 40
degrees, an item drops in, lid snaps shut in ~120 ms (delete); bell swings about its top about
15 degrees and dies down over ~0.6 to 0.8 s while the badge dot pops back (alert); one full turn
in ~0.6 s (refresh).

### More icons, same family (estimates)
- Lock: shackle drops and straightens into the body, ~130 ms, snap with no clear bounce.
- Search: a dot grows inside the lens as the magnifier scales up, ~300 ms, ~8 to 10% overshoot.
- Copied: two squares spread apart and a tick draws, ~250 ms, a few px overshoot; back ~200 ms.
- Open mail: flap folds first, then the letter slides into the envelope, ~250 ms, speeds up then stops.
- Show/hide: upper lid drops and the eye becomes one curve with lashes, ~130 ms each way.
- Charging: fill grows from a thin bar to nearly full, ~200 ms; the bolt stays on top.
- Battery: fill grows and turns red to green, bolt appears last, ~800 ms, steady.
- Add to cart: the item jumps from inside the basket to above the rim, cart wobbles slightly, ~130 ms.
- Success: disc pops in (~200 ms), short pause, white tick draws (~200 ms).
- Error: disc with cross shakes right, left, right, ~4 px, dying away, ~400 ms.
- Count badge: fades or pops on the icon, ~200 ms.
- Like, very small (~20 px heart): colour snaps in ~100 ms, fades out ~150 ms, no readable overshoot.
- Selected tab (droplet, leaf): icon lifts or tilts and fills, then small bits burst, ~450 ms, hop then settle.

## Steps
1. Decide what the icon means when it changes, and pick the one pattern that acts that out.
2. Build the icon as inline SVG with separate parts for whatever moves (fill shape, bars, tick).
   Set `overflow: visible` on the SVG so overshoot and particles are not clipped.
3. Keep state in an attribute (`aria-pressed`, `aria-checked`), and style both rest states
   first, with no animation. The page must look right with all animation removed.
4. Add the one-shot animation behind a class that script adds on interaction, so nothing plays
   on first paint or when a list re-renders. Remove the class, force a reflow, add it again to
   restart.
5. Animate only `transform`, `opacity`, `clip-path` and `stroke-dashoffset`. Swap fill colour at
   a keyframe instead of tweening it through muddy mid-tones.
6. Use two or three short phases with different easing rather than one long curve: ease-in for
   the wind-up or exit, ease-out for the arrival, a small overshoot (10 to 15%) only on the pop.
7. Make "off" quieter and faster than "on" (roughly 60% of the time, no overshoot, no particles).
8. Add the reduced-motion fallback, then test rapid double clicks and keyboard activation.

## Timing and easing values
- Total: 250 to 400 ms for toggles (quick snaps of 100 to 150 ms were also seen), up to 600 ms for
  fly out and return. Never above 800 ms.
- Wind-up or exit: `cubic-bezier(.4,0,1,1)` or `cubic-bezier(.6,0,.9,.3)`.
- Arrival and overshoot: `cubic-bezier(.2,.8,.3,1)`.
- Wipes and stroke draws: linear or a mild ease-out, `cubic-bezier(.2,.7,.3,1)`.
- Secondary bits (particles, speed lines, sparkles) start 50 to 170 ms after the main move and
  finish after it.
- Travel is small: hop 6 px on a 40 px icon, fly-out about half the icon's width.

## Small working example

Pop fill plus stroke draw. Save as an `.html` file and click the icons.

```html
<!doctype html>
<meta charset="utf-8">
<style>
  :root { --ink:#15171c; --accent:#2f6bff; --muted:#b9bec8; }
  body { display:flex; gap:24px; padding:40px; background:#f3f4f6; }
  .ico { position:relative; width:56px; height:56px; border:0; background:none; color:var(--ink); cursor:pointer; }
  .ico:focus-visible { outline:2px solid var(--accent); outline-offset:2px; }
  .ico svg { width:40px; height:40px; overflow:visible; fill:none; stroke:currentColor;
             stroke-width:2.5; stroke-linecap:round; stroke-linejoin:round; }

  /* Pop fill */
  .like[aria-pressed="true"] { color:var(--accent); }
  .like[aria-pressed="true"] path { fill:currentColor; }
  .like.ran[aria-pressed="true"] svg  { animation:pop-on 380ms both; }
  .like.ran[aria-pressed="true"] path { animation:fill-late 380ms both; }
  .like.ran[aria-pressed="false"] svg { animation:pop-off 220ms ease-out both; }
  @keyframes pop-on {
    0%   { transform:scale(1);    animation-timing-function:cubic-bezier(.4,0,1,1); }
    30%  { transform:scale(.8);   animation-timing-function:cubic-bezier(.2,.8,.3,1); }
    58%  { transform:scale(1.15); animation-timing-function:ease-in-out; }
    80%  { transform:scale(.97); }
    100% { transform:scale(1); }
  }
  @keyframes fill-late { 0%, 29% { fill:transparent; stroke:var(--ink); } 30%, 100% { fill:var(--accent); stroke:var(--accent); } }
  @keyframes pop-off { from { transform:scale(.88); } to { transform:scale(1); } }
  .like i { position:absolute; left:50%; top:50%; width:4px; height:4px; margin:-2px; border-radius:50%;
            background:var(--accent); opacity:0; transform:rotate(var(--a)) translateY(-14px); }
  .like.ran[aria-pressed="true"] i { animation:burst 320ms 170ms cubic-bezier(.2,.7,.3,1) forwards; }
  @keyframes burst {
    from { opacity:1; transform:rotate(var(--a)) translateY(-14px) scale(1); }
    to   { opacity:0; transform:rotate(var(--a)) translateY(-27px) scale(.3); }
  }

  /* Stroke draw: ring then tick; undo is tick then ring */
  .done .track { stroke:var(--muted); opacity:.5; }
  .done .ring  { stroke-dasharray:63; stroke-dashoffset:63; transform:rotate(-90deg); transform-origin:12px 12px; }
  .done .tick  { stroke:var(--accent); stroke-dasharray:14; stroke-dashoffset:14; }
  .done[aria-pressed="true"] .ring, .done[aria-pressed="true"] .tick { stroke-dashoffset:0; }
  .done.ran .ring { transition:stroke-dashoffset 300ms cubic-bezier(.2,.7,.3,1) 130ms; }
  .done.ran .tick { transition:stroke-dashoffset 130ms ease-out; }
  .done.ran[aria-pressed="true"] .ring { transition-delay:0ms; }
  .done.ran[aria-pressed="true"] .tick { transition-delay:300ms; }

  @media (prefers-reduced-motion: reduce) {
    .ico, .ico * { animation:none !important;
                   transition:opacity 120ms linear, fill 120ms linear, color 120ms linear !important; }
    .like i { display:none; }
  }
</style>

<button class="ico like" aria-pressed="false" aria-label="Like">
  <svg viewBox="0 0 24 24"><path d="M12 20.5S3.5 15.6 3.5 9.3A4.6 4.6 0 0 1 12 6.9a4.6 4.6 0 0 1 8.5 2.4c0 6.3-8.5 11.2-8.5 11.2Z"/></svg>
  <i style="--a:20deg"></i><i style="--a:80deg"></i><i style="--a:140deg"></i>
  <i style="--a:200deg"></i><i style="--a:260deg"></i><i style="--a:320deg"></i>
</button>
<button class="ico done" aria-pressed="false" aria-label="Mark done">
  <svg viewBox="0 0 24 24"><circle class="track" cx="12" cy="12" r="10"/>
    <circle class="ring" cx="12" cy="12" r="10"/><path class="tick" d="M7.5 12.3l3.2 3.2 5.8-6.4"/></svg>
</button>

<script>
  document.querySelectorAll('.ico').forEach(btn => btn.addEventListener('click', () => {
    btn.classList.remove('ran');   // restart one-shot animations
    void btn.offsetWidth;
    btn.classList.add('ran');      // "ran" also stops anything playing on first paint
    btn.setAttribute('aria-pressed', btn.getAttribute('aria-pressed') !== 'true');
  }));
</script>
```

`example.html` adds hop and wipe, two-phase morph and fly out and return.

## Reduced motion
Keep the state change, remove the travel. Under `prefers-reduced-motion: reduce`: no scale,
hop, flight, overshoot or particles; the fill, colour or tick appears with a 100 to 150 ms
opacity or colour fade. Because both rest states are styled without animation (step 3),
`animation: none` is enough; do not hide the icon or leave it mid-keyframe.

## Common mistakes
- Animation plays on page load or on every re-render, because it is tied to the state selector
  instead of an interaction class.
- Particles or a delayed part flash at their start pose during the delay. Give delayed parts
  `opacity:0` at rest and use `animation-fill-mode: forwards`, not `both`.
- One long ease for the whole move. It reads as floaty; split it into wind-up and arrival.
- Overshoot on everything. Keep it for pops and quick turns (a few px on the copy spread was also
  seen); morphs and draws settle without it.
- Tweening fill colour across the whole duration, which shows a grey-brown middle. Switch the
  fill at the moment the shape is smallest.
- Fly-out clipped by `overflow:hidden` on the button or by the SVG viewBox.
- Morphing by rotating first and moving second, which makes bars swing through each other.
  Meet on the shared line first, then rotate.
- "Off" as elaborate as "on". Undo should be quick and plain.
- Stroke draw with a guessed dash length. Measure with `path.getTotalLength()`.
- No pressed state for keyboard and screen-reader users: keep `aria-pressed` and a focus ring.
