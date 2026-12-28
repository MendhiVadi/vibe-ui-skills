---
name: icon-state-motion
description: "Use when an icon or icon button should move to confirm a state change or action - like, favourite, bookmark, menu to close, play/pause, send, copy, download, delete, done, mute, show/hide, theme toggle. Triggers include \"animate this icon\", \"make the like button pop\", \"morph hamburger into X\", \"draw the checkmark\", \"icon micro-interaction\". For whole buttons, switches and sliders use control-feedback-motion."
license: MIT
---

# icon-state-motion

A one-shot confirmation: plays once on state change, 130 to 600 ms (mostly 250 to 600), and acts
out the meaning (a bookmark fills, a plane leaves, a tick draws). It never loops.
Working file: `example.html` (five patterns). Read reference.md for the particle burst and ring-then-tick
code, the play/pause flip variant and extra per-icon detail.

## When to use
- Toggles whose result is easy to miss: like, save, follow, mute, pin, done.
- Actions with no visible result on screen: send, copy, download, upload, delete.
- One or two hero icons per screen; the rest stay still.

## When to avoid
- Icons used many times a minute (formatting toolbar, keyboard actions).
- Tab-bar navigation icons: at most a 100 to 150 ms fill (a showcase ran ~450 ms hop-and-fill, on
  tap only).
- Endless attention loops; loops are for loading (loader-motion).
- Destructive confirmations where a playful pop reads as celebration.

## Steps
1. Decide what the change means and pick the one pattern that acts it out.
2. Inline SVG with separate parts for whatever moves; `overflow: visible` on the SVG.
3. Keep state in `aria-pressed` or `aria-checked`; style both rest states first, with no animation.
4. Add the one-shot animation behind a class set on interaction, so nothing plays on first paint or
   re-render. To restart: remove, force reflow, add.
5. Animate only `transform`, `opacity`, `clip-path`, `stroke-dashoffset`; swap fill colour at a
   keyframe, not by tween.
6. Two or three short phases: ease-in wind-up or exit, ease-out arrival, overshoot 10 to 15% on the
   pop only.
7. "Off" is quieter and faster (about 60% of the time, no overshoot or particles).
8. Add reduced motion; test rapid double clicks and keyboard.

## Timing and easing values
Estimates. Toggles 250 to 400 ms (quick snaps 100 to 150); fly-out up to 600; never above 800.
Exit `cubic-bezier(.4,0,1,1)` or `(.6,0,.9,.3)`; arrival `cubic-bezier(.2,.8,.3,1)`; wipes and draws
linear or `cubic-bezier(.2,.7,.3,1)`. Particles start 50 to 170 ms after the main move. Travel is
small: 6 px hop on a 40 px icon, fly-out about half the icon width.

| Pattern | Use for | Phases |
|---|---|---|
| Pop fill | like, star | to 0.8 in 110 ms ease-in; fill and 1.15 in 110 ease-out; 0.97 to 1 in 160. 4 to 6 dots fly 13 px from 170, fade over 320. Off: ~220, no pop. |
| Hop and wipe | bookmark, pin | hop 6 px 110 ms; fill wipes down 110 linear from the peak; land 1 to 2 px low; settle by 340. |
| Two-phase morph | menu/close, play/pause, plus/minus | parts meet on a shared line (~125), then rotate or spread (~125 ease-out); middle bar fades in 80. Reverse runs backwards. |
| Fly out and return | send, upload, download | accelerate out and fade (200 ease-in); empty beat with 2 to 3 speed lines (200); copy decelerates in from opposite side (200 ease-out). |
| Stroke draw | done, copied, mute | ring 300 ease-out, then tick 130. Undo: tick first. Faint track under the ring. |
| Path morph | play/pause | bars bend into a triangle ~200, no rotation or colour change. |
| Slash draw | mute, off | top left to bottom right ~150 ease-out, thin gap cut around it. |
| Staggered arcs | wi-fi, signal | arcs widen inner to outer ~70 apart, ~350 total; collapse inner first. |
| Turn with overshoot | refresh, hourglass | half turn 300 to 350, overshoot 15 to 20 degrees. Full turn ~600 also. |
| Blurred swap | copy to check, any A to B icon | outgoing `opacity:0; filter:blur(4px)` as incoming sharpens, ~200, label together; reads as one shape. |

| Icon | Move |
|---|---|
| Delete | lid opens ~40 degrees, item drops, lid snaps shut ~120 ms |
| Bell | swings ~15 degrees from top, dies over 0.6 to 0.8 s, badge dot pops back |
| Lock | shackle drops into body ~130 ms, snap |
| Search | dot grows in lens as glass scales up ~300 ms, 8 to 10% overshoot |
| Copied | squares spread and tick draws ~250 ms, few px overshoot; back ~200 |
| Open mail | flap folds, then letter slides in ~250 ms |
| Show/hide | lid drops into one curve with lashes, ~130 ms each way |
| Charging / battery | fill grows ~200 ms; battery red to green ~800 ms, bolt last |
| Add to cart | item jumps above rim, cart wobbles, ~130 ms |
| Success / error | disc pops ~200, pause, tick ~200 / disc shakes ~4 px dying away ~400 |
| Count badge | fades or pops ~200 ms |
| Tiny heart (~20 px) | colour snaps ~100 ms in, ~150 out, no overshoot |
| Selected tab | lifts or tilts, fills, bits burst ~450 ms |
| Done badges on a grid | pop one by one ~60 ms apart |

A play triangle in a circle sits slightly right of the geometric centre so it looks centred.

## Small working example
Pop fill plus stroke draw. Save as `.html` and click.

```html
<!doctype html>
<meta charset="utf-8">
<style>
  body { display:flex; gap:24px; padding:40px }
  .ico { width:56px; height:56px; border:0; background:none; color:#15171c; cursor:pointer }
  .ico:focus-visible { outline:2px solid #2f6bff }
  svg { width:40px; height:40px; overflow:visible; fill:none; stroke:currentColor; stroke-width:2.5; stroke-linecap:round; stroke-linejoin:round }
  .like[aria-pressed="true"] { color:#2f6bff }
  .like[aria-pressed="true"] path { fill:currentColor }
  .like.ran[aria-pressed="true"] svg { animation:pop 380ms both }
  .like.ran[aria-pressed="false"] svg { animation:off 220ms ease-out both }
  @keyframes pop { 0% { scale:1; animation-timing-function:cubic-bezier(.4,0,1,1) } 30% { scale:.8; animation-timing-function:cubic-bezier(.2,.8,.3,1) } 58% { scale:1.15 } 80% { scale:.97 } 100% { scale:1 } }
  @keyframes off { from { scale:.88 } }
  .ring { opacity:.3 }
  .tick { stroke-dasharray:1; stroke-dashoffset:1; opacity:0 }
  .done[aria-pressed="true"] .tick { stroke-dashoffset:0; opacity:1; color:#2f6bff }
  .done.ran .tick { transition:stroke-dashoffset 130ms ease-out, opacity 0s }
  .done.ran[aria-pressed="false"] .tick { transition:stroke-dashoffset 130ms ease-out, opacity 0s 130ms }
  @media (prefers-reduced-motion:reduce) { .ico * { animation:none !important; transition:none !important } }
</style>
<button class="ico like" aria-pressed="false" aria-label="Like"><svg viewBox="0 0 24 24"><path d="M12 20.5S3.5 15.6 3.5 9.3A4.6 4.6 0 0 1 12 6.9a4.6 4.6 0 0 1 8.5 2.4c0 6.3-8.5 11.2-8.5 11.2Z"/></svg></button>
<button class="ico done" aria-pressed="false" aria-label="Mark done"><svg viewBox="0 0 24 24"><circle class="ring" cx="12" cy="12" r="10"/><path class="tick" pathLength="1" d="M7.5 12.3l3.2 3.2 5.8-6.4"/></svg></button>
<script>
  document.querySelectorAll('.ico').forEach(btn => btn.onclick = () => {
    btn.classList.remove('ran'); void btn.offsetWidth; btn.classList.add('ran');
    btn.setAttribute('aria-pressed', btn.getAttribute('aria-pressed') !== 'true');
  });
</script>
```

`example.html` adds particles, ring draw, hop and wipe, two-phase morph and fly out.

## Reduced motion
Keep the state change, remove travel: no scale, hop, flight, overshoot or particles; fill, colour or
tick appears with a 100 to 150 ms fade at most. Rest states are styled without animation, so
`animation: none` is enough; never leave an icon hidden or mid-keyframe.

## Common mistakes
- Plays on load or re-render because it is tied to the state selector, not an interaction class.
- Delayed particles flash at their start pose: `opacity:0` at rest, `fill-mode: forwards`.
- One long ease; split into wind-up and arrival.
- Overshoot on morphs and draws.
- Tweening fill colour (muddy mid-tone); switch when the shape is smallest.
- Fly-out clipped by `overflow:hidden` or the viewBox.
- Morph that rotates before the bars meet, so they swing through each other.
- "Off" as elaborate as "on".
- Guessed dash length; use `pathLength` or `getTotalLength()`.
- No `aria-pressed` or focus ring.

Sources: frame studies of reels 1, 4, 21, 32, 85, 86, 94, 95.
