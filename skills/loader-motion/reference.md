# loader-motion: more loaders, AI thinking sheet and demo code

All values are estimates from frame studies; loop times are demo timing.

## Contents
Decorative loaders · AI thinking indicators · Dots code · Motion detail · Button morph code

## Decorative loaders (use rarely)

| Loader | What moves | Period |
|---|---|---|
| Hourglass | Drain ~0.5 to 2.1 s, flip ~230 to 600 ms overshooting ~10 to 20 degrees. | 1 to 5 s cycle |
| Figure eight dot | Dot laps the path. | 1.0 to 2.5 s |
| Newton's cradle | End balls swing. | 1.25 to 1.5 s |
| Liquid fill (variants) | See the main table. | loop 3.0 to 5 s |
| Grid ripple (5x5 or 7x7) | Squares light outward. | 1.5 to 2.5 s |
| Shape morph | Each shape holds ~700 ms, each morph ~400 ms. | 2.0 to 3.3 s |
| Gooey merge | 3 discs slide into one blob with liquid necks while the row turns, ease-in-out. | ~1.25 s |
| Gyroscope | 2 to 3 rings turn on different 3D axes, circle to line, near linear. | not measured |
| Folding square | 4 squares in a diamond fold away ~300 ms apart, paler back face. | ~2.5 s |
| DNA helix | Dotted rungs turn on a tilted axis, phase offset. | not measured |
| Odometer | 3 wheels roll 000 to 100 (~3 s), hold ~800 ms, back ~800 ms. | ~5 s |
| Bending bar (known progress) | Line sags and straightens as value rises; percent tooltip rides the head. | ~5 s (fill ~3 s) |
| Rolling square; spirograph | Square tips corner over corner; line traces an eight petal flower. | spirograph ~5 s |

Labels only, not measured: Bar Wave, Dot Grid, Infinity, Tile Loader, Pulse, endless stairs, dot
sphere, heartbeat, iso shuffle, pendulum wave.

## AI thinking indicators
Sizes are recording px in a cell about 131 x 148.

| Group | Indicator | What moves | Period | Stagger |
|---|---|---|---|---|
| Dots | Elastic Dots | 3 dots hop ~23 px, 20 px apart | 1.0 s | ~170 ms |
| Dots | Liquid Merge | 2 dots slide together and apart, thin neck, sine | 0.5 s | mirrored |
| Pulse | Pulse Core | centre dot scales ~8 to 16 to 8 px, holds at ends | 1.0 s | none |
| Pulse | Focus Frame | 4 corner brackets open ~23 to 49 px and close, ease-in-out | 1.0 s | none |
| Wave | Waveform | ~11 bars, diamond swell travels left to right | 1.0 s | ~80 ms |
| Wave | Pendulum | bob swings ~26 px each side, short trail, sine | 1.0 s | trail lags |
| Text | Type Cursor | word typed, block cursor, holds ~300 ms, clears | 1.0 s | ~130 ms/letter |
| Text | Cipher Lock | 4 slots flicker symbols, lock left to right | 1.0 s | ~130 ms/letter |
| Steps | Step Ladder | 4 bars fill in turn, hold ~500 ms, reset | 1.0 s | ~100 ms/bar |
| Flip | Folding Grid | 2x2 tiles, one squashes to a sliver showing accent, clockwise | 1.0 s | ~250 ms/tile |
| Flip | Hourglass | sand ~500 ms, flip ~230 ms, ~10 to 15 degree overshoot | 1.0 s | drain then flip |
| Shape | Morph Poly | hexagon, square, triangle and back, slow rotation | 2.0 s | none |

A working row may also show a spinner (~0.7 s a turn) beside a growing waveform, ending in a green
check. Seen but not timed closely (1.0 s unless shown): Token Stream, Matrix Scan, Orbital Pair,
Neural Spark, Phase Dial, Cube Wire (2.0 s), Ripple Ping (0.5 s), Shimmer Bar, Radar Sweep, Prism
Split, Lissajous, Orbit Ring, Spark Burst.

## Dots code

```html
<div class="dots" role="status" aria-label="Writing a reply"><i style="--i:0"></i><i style="--i:1"></i><i style="--i:2"></i></div>
<style>
  .dots { display:flex; gap:12px; padding-top:35px }
  .dots i { width:18px; height:18px; border-radius:50%; background:#0f766e; animation:hop 1000ms calc(var(--i) * 110ms) infinite }
  @keyframes hop {
    0% { transform:none; animation-timing-function:cubic-bezier(.2,.7,.4,1) }
    30%, 38% { transform:translateY(-35px); animation-timing-function:cubic-bezier(.6,0,.8,.3) }
    65% { transform:none } 72% { transform:scale(1.35,.65) } 82% { transform:scale(.92,1.1) }
    92%, 100% { transform:none }
  }
  @media (prefers-reduced-motion:reduce) { .dots i { animation:none } }
</style>
```

## Motion detail for the main patterns

| Pattern | Detail |
|---|---|
| Comet ring | White head with glow runs clockwise; slow near 6 o'clock, fast over the top; tail stretches when fast, bunches when slow. |
| Breathing arc | Sits on a faint full ring. |
| Pulse bars | Bars are brighter when tall; the bump travels at a constant speed; heights follow a bell shape. |
| Skeleton handoff | Wipe edge runs left to right, roughly even with a soft finish; no layout shift. |
| Button to progress | The track fills with a percentage shown. |

## Button morph code (pill to ring to "Done")

Shape 230 ms, ring fill 1100 ms, pill 180 ms, label and tick at +100 ms, tick drawn in 150 ms with
`stroke-dashoffset`. Clip an inner shape so the focus ring is not cut.

```html
<button type="button"><span class="shape"></span><span class="lbl">Publish</span></button>
<style>
  button { position:relative; width:150px; height:50px; border:0; background:none; color:#fff; cursor:pointer }
  button span { position:absolute; inset:0; display:grid; place-items:center }
  .shape { background:#1d2321; clip-path:inset(0 0 round 25px); transition:clip-path 230ms ease-in-out, background-color 230ms }
  button[aria-busy="true"] .shape { clip-path:inset(2px 52px round 23px); background:#0f766e; animation:breathe 1100ms ease-in-out }
  button[data-done] .shape { clip-path:inset(0 12.5px round 25px); background:#0f766e; transition-duration:180ms }
  button[aria-busy="true"] .lbl { opacity:0 }
  button:focus-visible { outline:2px solid #d9603b; outline-offset:3px }
  @keyframes breathe { 50% { opacity:.45 } }
  @media (prefers-reduced-motion:reduce) { .shape { transition:none; animation:none !important } }
</style>
<script>
  const b = document.querySelector('button'), lbl = b.querySelector('.lbl');
  b.onclick = async () => {
    if (b.ariaBusy === 'true') return;
    b.ariaBusy = 'true';
    await new Promise(r => setTimeout(r, 1100));   // stand-in for the request
    b.ariaBusy = 'false'; b.dataset.done = ''; lbl.textContent = 'Done';
  };
</script>
```
