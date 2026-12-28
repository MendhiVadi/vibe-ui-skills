# pointer-reactive-motion: cursor and surface effects

All values are estimates. Sizes are px in small demo cells of about 110 px. `example.html` does not
show these. All need the fine-pointer gate and must be off under reduced motion.

## Cursor effects
| Mechanism | What it does and timing |
|---|---|
| Lag ring, dot and ring | ~22 px ring trails up to ~25 px, ~200 to 300 ms behind (`ring += (pointer - ring) * .1 to .15` per frame); off-centre dot leads toward travel |
| Gooey follow, comet tail | Discs ~16 and 11 px stretch into a neck up to ~30 px; tail 0 to ~30 px with speed |
| Snap and grow | 14 px ring reshapes to hug a button (~52 x 28 px), ~330 ms ease-out; or 8 px dot grows to a ~30 px disc at ~40% with an underline |
| Magnetic pill | Shifts a few px, then fills solid in 150 ms or less |
| Lens | ~34 px lens shows text at ~2x |
| Click burst | ~10 strokes fly from ~8 to ~30 px radius and fade, ~1 s |
| Hold to fill | Arc fills linearly ~1.9 s; done state holds ~800 ms |
| Field | Dots clear a ~25 px hole and spring back, or dots within ~25 px scale 2 to 7 px with distance, no lag |
| Sagging line | Line from a fixed dot sags when short, straightens as stretched (~10 to 80 px) |

Seen by name only, not measured: line trail, ghost copies, elastic blob, follow chain, word trail,
sparkles, confetti, ink brush, pixel trail, orbit dots, heading arrow, crosshair, invert circle,
view label, tooltip, text ring, click ripple, drag select, compass field, dot trail.

## Surfaces that react
| Effect | What it does | Build |
|---|---|---|
| Water reflection ripple | Only the mirrored copy bends: wake, then rings that shift slices; clean after ~1.5 to 2 s | Flipped copy in canvas, two-buffer height field damped ~.98, offset texture by ~.04; headline stays DOM text; pause when flat (recommended build, not observed code) |
| Liquid cursor reveal | Elongated blob trails the pointer; letters inside invert; old blob fades in 300 to 400 ms | Canvas metaball plus `mix-blend-mode:difference` |
| Brush-through reveal | Noisy brush swaps the image for a second one under it and heals behind | Canvas mask with noise threshold, both images aligned |
| Particle portrait | Dot image scatters near the pointer (~1 s), slowly regathers | Canvas or three.js points sampled from a photo |
| Momentum object | Flicked object spins and drifts with low friction over ~3 s, knocking letters that float back | Velocity with damping per frame |
| Gravity letters | Letters drop ~0.1 to 0.2 s apart, collide and pile (~1.8 s); can be flicked | Small 2D physics; keep the word as accessible text |

## Detail for the core patterns
| Pattern | Extra detail |
|---|---|
| Spotlight | On leave it fades out over ~300 ms (default) and stays where it was |
| 3D tilt | Turns toward the pointer; first tilt is ease-out |
| Drag tilt | Clockwise when dragged right; grab point and pivot are near the top; measured up to ~20 to 28 deg |
| Rubber band (list) | All rows move together, ~45 to 50 px at the far point, each step smaller; overshoots rest by ~10 px on release |
| Avatar wave | Driven by the cursor only, no timer |
| Card fan | Two hidden cards slide out and rotate; far point ~220 ms, settled ~420 ms, ~17% overshoot |
| Dot grows to disc | ~330 ms |

`text select` is another cursor effect seen by name only.

## Snippets: spotlight layer and avatar wave
```css
.card { position:relative; overflow:hidden; }
.glow { position:absolute; left:0; top:0; width:110px; height:110px; pointer-events:none; opacity:0;
        background:radial-gradient(closest-side, #fff4, #fff0);
        transform:translate(calc(var(--gx,110px) - 50%), calc(var(--gy,66px) - 50%));
        transition:opacity 300ms ease-out; }
.on .glow, .card:focus-visible .glow { opacity:1; }   /* JS sets --gx and --gy to pointer px */
li span { display:block; transition:transform 150ms cubic-bezier(.2,.8,.3,1); }
@media (hover: hover) and (pointer: fine) {
  li:hover span { transform:translateY(-7px) scale(1.08); }
  li:hover + li span, li:has(+ li:hover) span { transform:translateY(-3px); }
}
@media (prefers-reduced-motion: reduce) {
  .glow { transition:none; }
  li span { transform:none !important; transition:none; }
  li:hover span { outline:3px solid #c2553a; }
}
```
