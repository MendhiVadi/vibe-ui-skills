# motion-vocabulary: further terms

## More terms

Timings are estimates.

| Term | Plain meaning | Specify | Values |
|---|---|---|---|
| Origin awareness | Things grow out of what you tapped | trigger corner, `transform-origin` | menu scales from the plus button (`bottom left`), duration not visible; a popover grows from its `top left` trigger corner, in ~0.3 s, out ~0.15 s |
| Staggering | Items arrive one after another | gap per item, total time | 5 cards fade from blur and rise slightly, ~60 to 80 ms apart, all done by ~0.4 s |
| Rubber banding | Pulling past the end stretches, then springs back | resistance, return time | photo grid dragged past its top springs back in ~0.5 s |
| Interruptible motion | A new input redirects a motion already running | what reverses it, from where | second tap sends a rising sheet straight back down; duration not set |
| Von Restorff effect | The one that looks different gets noticed | which single item differs, how | middle plan fills green with a "Most popular" chip, others dim |
| Peak-end rule | People remember the best part and the ending | the success moment at the end | button collapses to a tick circle in ~0.2 s, confetti ~0.6 s |
| Close faster than you open | You watch it arrive, but just want it gone | open ms, close ms, a curve for each | 250 ms open, 150 ms close (a same-speed close would be ~0.25 to 0.3 s); ease-out to appear, ease-in to leave |
| Overshoot | Passes the target, then comes back | percent past, duration | back-out, ~15 to 20% of travel, ~0.7 s |
| Masked reveal | Text rises from behind a clip line | line delay | 0.25 to 0.3 s per line ease-out, lines ~0.2 s apart |
| Parallax | Layers move at different speeds | speed per layer | foreground clearly faster than background |
| Kinetic typography | The letters themselves move | order, per-letter time | hop left to right, ~0.3 to 0.4 s |
| Directional slide | New step enters from the side you are heading | direction, curve | 350 ms `cubic-bezier(.77,0,.175,1)`; Back reverses; dots and buttons stay |
| Velocity spring | A released drag keeps its speed | spring duration, bounce | `{type:'spring', duration:.5, bounce:0, velocity}` instead of a 0.3 s ease-in-out that restarts from zero |
| Shake | "That was wrong" | amplitudes, duration | x 0, -10, 10, -6, 6, -3, 0 over 0.36 s |

## Practical rules

- Press: scale the button to 0.97 on `:active`, down in ~0.07 s, back within ~0.1 s.
- Never enter from `scale(0)`: start at `scale(.95)` with opacity 0 (~0.2 s in, ~0.1 s out).
- Tooltips: delay and animate only the first in a group; the next one appears at once.
- Hover the parent, move the child, so a moving element does not slip from the pointer and flicker.
- Gate hover effects behind `@media (hover: hover)`; fingers cannot hover.
- Ease-out for both enter and exit: at the same 300 ms it feels faster than ease-in. Ease-in for leaving also works (table above).
- Try a custom cubic ease-in-out curve instead of the built-in `ease-in-out`; it feels more energetic.
- Icon swap: cross-fade with `filter: blur(2px)` over ~0.25 s so you do not see two icons.
- Swapped elements stay in one spot: take the outgoing one out of layout (`popLayout`, not `sync`) so nothing jumps.
- Item flying to a new home (to cart): scale 1, 1.3, 1 with shadow while in the air.
- Changing numbers roll vertically like an odometer, ~0.2 s, instead of swapping.
- A 1 px jump as a movement ends: set `will-change: transform` on the moving element.
- Dialog enter: from `scale: .97` and opacity 0, 250 ms `cubic-bezier(.32,.72,0,1)`; exit instant.
- Tooltip delays: 600 ms first, then skipped within a 300 ms window.
- Rubber band: `over = max(0, pull-12); offset = 64 * over/(over+150)`, spring to 0 on release.
- Turn transitions off (`transition: none !important`) while switching theme, or parts change at different speeds.
- Height to `auto`: `interpolate-size: allow-keywords`, 250 ms.


## Text effect names (for headline treatments; timings are estimates)
| Name | What moves | Time |
|---|---|---|
| Sticker peel | A corner peels back a third of the word and lays flat | ~1.1 s ease-in-out |
| Write-on (script) | The word draws left to right | ~0.5 s near linear |
| Chalk draw | Broken strokes build the letters | ~0.6 s |
| Liquid fill | Colour rises inside outlined letters | ~1 s |
| Ransom | Cut-paper letter tiles pop in one at a time, no tween | a step every 0.15 to 0.3 s |
| Label tape | A strip extends and spaced letters appear | ~1 s stepped |
| LED fill | Dot-matrix letters light one by one | ~0.8 s |
| Isometric tilt | Flat word tilts into a stacked block | ~0.3 s per change |

Static looks (halftone, misprint, chrome, reeded glass, long shadow) are textures: see `surface-textures`.

## Usability laws with demo values
Layout and response rules, not animation rules.

| Word | Plain meaning | Specify | Demo values |
|---|---|---|---|
| Fitts's law | Big, close targets are faster | target size, distance | ~175 x 65 px button (against ~30 x 20); cursor ~0.25 to 0.38 s, instant colour swap |
| Hick's law | Fewer choices, faster decision | how many options remain | 12 to 2, 12 to 3, or 16 to 4; fade ~0.2 s after 0.25 s |
| Miller's law | Small groups are easier to hold | group sizes | digits split 2, 2, 3, 3 (card in fours, phone 3, 3, 4) in ~0.15 to 0.25 s |
| Jakob's law | Put things where people expect them | the expected position | icon moves bottom left to top right, ~0.3 s ease-in-out; cart top right with a ~0.15 s badge pop |
| Postel's law | Accept input however it is typed | accepted formats, confirmation | 3 formats valid; ~0.1 to 0.15 s fades, ~0.15 s apart; raw date rewritten in full with a tick |
| Doherty threshold | Answer in under 400 ms | response budget, progress shown | bar fills linearly ~0.4 s, turns green, holds ~0.6 s; "Saved" in 0.1 s against a 2 s spinner; results fade in ~0.1 s apart |
| Bigger tap areas | The hit area exceeds the icon | hit size | ~40 px circle to ~125 px square, ~0.25 s ease-in-out; on-screen labels 24 x 24 (missed) to 44 x 44 (hit) |

## Staging code

250 ms: the middle card grows to 1.2x, the others fade to 0.35 and blur 3 px.

```js
const OUT = 'cubic-bezier(.2,.8,.3,1)';
function stage(cards, focus, on) {            // focus = index of the card that matters
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  cards.forEach((card, i) => {
    card.style.transition = calm ? 'none' : `transform 250ms ${OUT}, opacity 250ms ${OUT}, filter 250ms ${OUT}`;
    card.style.transform = on && i === focus && !calm ? 'scale(1.2)' : 'none';
    card.style.opacity = on && i !== focus ? 0.35 : 1;
    card.style.filter = on && i !== focus ? 'blur(3px)' : 'none';
  });
}
```

## Reduced motion in a demo or spec

To still explain a motion, show its start and end states side by side as a still diagram and remove
the Play button.
