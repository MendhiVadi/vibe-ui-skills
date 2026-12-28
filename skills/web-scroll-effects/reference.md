# web-scroll-effects: more effects

All values are estimates. `example.html` does not show these. Use one signature move per page.
Under reduced motion replace each with a crossfade or its final static state.

## Signature moves
| Effect | What moves | Timing |
|---|---|---|
| Liquid flood theme swap | Next colour rises with a wavy top; product lifts out; level drops to mid; new product falls in and bobs | Fill 300 to 350 ms accelerating; drain ~250 ms; fall ~300 ms; bob 600 to 800 ms |
| Depth carousel | Incoming scales up and sharpens, outgoing shrinks and blurs; giant word changes colour | ~300 ms fast start; text back by ~350 ms |
| Circle wipe plus squash letters | Solid circle grows from the product; letters rise from flat slivers and overshoot | Wipe ~300 ms; letters 300 to 350 ms, ~40 ms apart |
| 3D corridor gallery | Frames travel a curved wall; click pushes in, panel fades in | Zoom ~400 ms; panel 150 to 200 ms later; back ~600 ms |
| Cursor-follow gaze | Character head and eyes turn to pointer | ~500 to 700 ms, slight lag |
| Letter hover lift | Letter near pointer stretches and returns | 250 to 350 ms, small spring |
| Section wave divider | One soft hill on the next section flattens as it climbs; words fade in | ~600 ms, speed set by scroll |
| Page slide-over | New page pushes up; old moves slower and darkens | ~350 ms |
| Scroll-stacked cards | Pinned title; cards cover the previous one, which shrinks and peeks | Scroll (~1 s per card) |
| Card to fullscreen | Card grows to fill view, background blurs | ~350 ms ease-out |
| Liquid distortion between sections | Headline and art ripple and tear, next section rises with a wavy edge, then sharpens. SVG `feTurbulence` plus `feDisplacementMap` (scale 0 to 80 and back) or shader | Scroll; bell-shaped strength (~2.6 s in the take) |
| Brushstroke wipe | Ragged horizontal bars of the next picture streak across, offset from each other | ~200 ms |

## Scroll scenes
| Effect | What moves | Timing |
|---|---|---|
| Exploded view | Product layers separate vertically; hairline labels fade in top to bottom; soft contact shadow stays | Scroll (~2 s); labels ~0.2 s apart |
| Product flip | 3D pack turns front to back while list rows darken one at a time | Scroll, linear |
| Tunnel | Section word scales past the camera, then a corridor of photo walls with a counter; next word sharpens ahead | Title ~450 ms ease-in; word focus ~300 ms |
| 3D flythrough | Model cuts away, camera dives to a new viewpoint, caption fades in | Dive ~600 ms; card fade ~100 ms |
| Particle morph | Point cloud changes shape, headline and stats fade in | Change 350 to 450 ms; stats 300 ms, 80 ms steps |
| Dot burst | Halftone sphere's dots stretch into streaks and fly out; headline stays still | Scroll (~3 s) |
| Liquid level | Level rises 25 to 65%, text turns white under it; sky goes day to night | Scroll (~500 to 600 ms) |
| Image reveal, highlighter | Image grows ~77 to 87% width, rounds corners; marker band wipes behind a phrase | ~750 and ~800 ms ease-out |
| Sideways scroll, reading bar | Cards move left; 2 to 3 px bar grows | Scroll |

## Testimonial sections (replace the three star cards; pair each quote with a result, product or photo)
| Layout | What moves | Timing |
|---|---|---|
| Clip reveal | Quote cards rise through a dotted map; photo shifts inside its clip; heading fixed | Scroll (~1 s per card) |
| Masked panels | Photo stays put while its rounded clip grows from a strip to full and back; small quote card scrolls at its own speed | Scroll (~800 ms per hand-over) |
| Logo switcher | Two tilted cards swap on logo click | See state-swap-transitions |
| Diagonal slider | Cards travel a slanted line; only the active one bright | 500 to 700 ms per step |
| Stat cards | Rows of portrait, quote and large number ("7x") | Plain scroll |
| Service list sync | Large list brightens one item; quote and thumbnail follow | Quote out ~100 ms, in ~300 ms; highlight under 100 ms |
| Tilted stack | Portrait cards rise and land on a pile at varying angles | Scroll (~500 ms), decelerating |

## Hover buttons (one flat accent; show the same state on focus)
| Button | What moves | Timing |
|---|---|---|
| Fill expand | Small accent tile stretches to cover the button, chevrons run across | 250 ms in, 200 ms out |
| Gooey detach | Arrow circle pulls from the pill, neck snaps, arrow rotates (blur plus `feColorMatrix` `18 -7`) | ~300 ms; back 250 ms |
| Side swap | Circle and pill change sides, pill may tilt ~4 deg | 250 to 300 ms |
| Pixel dissolve | Random square pixels fill; label inverts; drains on leave | 350 ms stepped |
| Arrow reveal | Circle buds from the pill end; pill shifts to stay centred | 250 to 300 ms in, 150 ms out |
| Arrow shift, rollover | Arrow leaves one side as a copy enters the other; label rolls vertically | ~200 ms |
| Viewfinder | Four corner brackets move outward; light sweep | ~200 ms ease-out |
| Dock | Separate arrow circle slides into the pill as it widens | 350 to 400 ms ease-in-out |

## Small ambient and type effects
| Effect | What moves | Timing |
|---|---|---|
| Flashlight | Soft circle ~45% of window width follows cursor on near-black | Small lag |
| Photo trail | Tilted photos spawn on the cursor path | One per ~100 ms |
| Pointer warps | Refracting rings, stretching blob lens, cloth drag, shatter | Ring 30 to 70% width in ~600 ms; shatter 800 ms or more |
| 3D follow type, page curl | Chunky letters tilt to cursor; pages curl on drag | Page turn ~300 ms |
| Split-flap, scramble | Tiles flip or symbols lock left to right | Flap ~900 ms (80 ms per tile), ~1.1 s per word change; scramble ~1.4 s, ~150 ms per letter |
| Word by word, typewriter | Words darken and rise; characters type with a cursor | ~250 ms per word, ~220 ms apart; ~90 ms per character |
| Number counter | See number-change-motion | ~1.3 s strong ease-out |
| Carousel edge mask | `mask: linear-gradient(90deg,#0000,#000 15% 85%,#0000)` | Static |
| Scrim for text on photos | `linear-gradient(180deg, rgba(10,20,15,.85), transparent)` | Static |

## Footers (one large element; follow scroll unless noted)
| Footer | What moves |
|---|---|
| Frosted glass overlay | Blurred panel slides up over hero (~1.2 s) after the CTA pill shrinks (~400 ms) |
| Background reveal | Photo fades in behind (~1 s), headline turns white, footer sheet and huge wordmark rise |
| Stretching letters | Giant word's letters grow downward by different amounts, up to 2 to 2.5x |
| Parallax | Photo moves slower as a matched flat colour rises; words ~150 ms apart |
| Staircase edge | Stepped `clip-path` closes in from both sides |
| Hover image wordmark | Hovered letter swaps to a photo crop, ~200 ms (pointer) |

A half-hidden blurred giant logo footer barely moves; no timing.

## 3D hero in steps (one build)
Wordmark grows edge to edge (~700 ms ease-in-out); letters rebuild as 19 rows of bars (~2.2 s);
fill drops to 1 px outlines (~600 ms); gradient slides down (~1.1 s); zoom into icon which becomes
a particle flower (~900 ms); flower grows behind the word (~600 ms); on mouse move it scatters
(~800 ms) and reforms (~1.4 s slow ease-out).

## Detail for the core patterns
| Pattern | Extra detail |
|---|---|
| Zoom-through hero | The inner scene's tint fades to true colour; end headline fades in after the zoom |
| Masked rising lines | Plays on page load, ease-out, no overshoot |
| Circle reveal | The edge can be organic and liquid: use an SVG mask or `path()` (not measured) |
| Hover preview, image swap | New image goes from `translateY(100%)` to none |
| Hover preview, fixed beside a word list | New image wipes up over the old one; caption follows ~150 ms behind |
| Film grain | `feTurbulence` as an SVG data URI, or a small canvas noise tile; light leak travels left to right |
| Fan menu | Click or hover; small fan logo scales up; most travel in the middle 200 ms; slight trailing rotation as blades settle |

## Detail for signature moves and effects
| Effect | Extra detail |
|---|---|
| Circle wipe plus squash letters | Circle is the next scene's colour and speeds up; letters are springy; a scene wipe, much quicker than the circle reveal |
| 3D corridor gallery | Glide is continuous, title follows the nearest frame; on click the picture moves to the left half; zoom has a fast start and long settle; back is ease-in-out |
| Cursor-follow gaze | Shoulders barely move; can be pre-rendered angles |
| Letter hover lift | Quick rise, softer return |
| Section wave divider | Fast then slowing |
| Page slide-over | Fast middle, soft end |
| Pointer warps | Ring growth is ease-out |
| Liquid level and sky | Night sky brings in stars and lanterns |
| Split-flap, scramble | Triggered on hover or on load |

## Snippets: sticky stacking headers, time-based circle reveal
```css
/* headers are siblings in one container */
.stack h3 { position:sticky; top:calc(var(--n) * 55px); height:55px; margin:0; padding:0 20px;
            display:flex; align-items:center; border-radius:12px; color:#fff; background:var(--c); }
.stack p  { height:60vh; margin:0; }
/* circle reveal: in-view fallback first, scroll-linked override after it */
.window    { clip-path:circle(12.5vw at 50% 50%); }
.window.in { animation:open 1000ms cubic-bezier(.65,0,.35,1) both; }
@keyframes open { from { clip-path:circle(12.5vw at 50% 50%); } to { clip-path:circle(75% at 50% 50%); } }
@supports (animation-timeline: view()) {
  .window, .window.in { animation:open cubic-bezier(.65,0,.35,1) both;
                        animation-timeline:view(); animation-range:entry 25% entry 100%; }
}
@media (prefers-reduced-motion: reduce) { .window, .window.in { animation:none; clip-path:none; } }
```
```html
<div class="stack">
  <h3 style="--n:0; --c:#a8324a">Tides</h3><p>Two low waters a day.</p>
  <h3 style="--n:1; --c:#5b3a78">Birds</h3><p>Waders arrive with the ebb.</p>
</div>
```
