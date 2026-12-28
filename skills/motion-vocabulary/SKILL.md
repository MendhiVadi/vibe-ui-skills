---
name: motion-vocabulary
description: "Use when a motion request is vague or existing motion needs naming - \"make it bouncy\", \"smooth\", \"snappy\", \"alive\", \"this animation feels off\", \"what is this effect called\", \"review this animation\", or when writing an animation prompt or spec. Turns the wish into named motion with numbers. For timing rules and tokens use a general UI animation guide; once named, build with the matching pattern skill."
license: MIT
---

# motion-vocabulary

"Make it bouncy" can mean four different animations. A named term plus its numbers means one.
Read `reference.md` when the word below does not fit: origin awareness, stagger, rubber banding,
overshoot, masked reveal, parallax, directional slide, velocity spring, shake, text effect names,
usability laws (Fitts, Hick, Miller, Jakob, Postel, Doherty, tap areas), or for staging code.
Demo: `example.html`.

## When to use
- A request names a feeling ("playful", "premium", "alive") and not a motion.
- Writing an animation spec, a prompt for another model, or a review of existing motion.

## When to avoid
- Distances, durations and curves are already specified: just build it.
- Do not apply many words. One or two per interaction, and often the answer is none.
- Pattern skills own the builds: icon-state-motion, control-feedback-motion, state-swap-transitions,
  layout-continuity-motion, loader-motion, number-change-motion, pointer-reactive-motion,
  mobile-nav-motion, web-scroll-effects, form-feedback-motion.

## Vocabulary (estimates; px are on a ~420 x 280 card, so scale to your element)
| Word | Plain meaning | Specify | Values |
|---|---|---|---|
| Anticipation | Small move back before the real one | back distance, lean, hold, travel | back ~50 px, then ~245 px forward; wind-up 0.2 to 0.3 s, hold 0.1 s, move 0.15 to 0.3 s strong ease-out (or ease-in launch) |
| Squash and stretch | Deforms like something soft | width:height in air and at contact, drop | 22:28 at apex, 31:19 at contact, up to 1.3x wide by 0.65x tall; fall 0.13 to 0.38 s, recover ~0.3 s, drop ~125 px; segmented pill stretches ~0.25 to 0.3 s |
| Staging | One thing gets attention | focus scale, how the rest recede | focus 1.2x to 1.5x, others fade or blur, 0.25 to 0.3 s ease-out |
| Moving in arcs | The path curves | arc width, height, duration | ~270 x 130 px, 0.3 to 0.6 s ease-in-out; items ~0.05 s apart |
| Follow through | Loose parts stop after the body | what lags, lag, settle | head ~0.25 s; tail swings 0.5 s+ longer; card contents 0.1 to 0.2 s behind shell |
| Slow in, slow out | Gentle start and stop | distance, duration, curve | ~270 px, 0.4 to 1.1 s symmetric ease-in-out |
| Timing | How long it takes | ms | 150 to 160 ms reads far quicker than 500 to 890 ms; keep under 300 ms |
| Secondary action | Small extra supporting the main one | the extra, its start | press pop ~10% (0.07 s up, 0.15 s back); burst or ring 0.3 to 0.6 s |
| Exaggeration | Bigger than life | start, peak, rest, rotation | 0.55x, peak 1.65x, dip 1.2x, rest 1.35x; ~0.65 s after 0.1 s hold. Errors: red in ~0.1 s plus small shake, glow gone by 0.5 s |
| Pose to pose | Key poses, then in-betweens | poses, time each | 3 poses ~0.27 s each, instant; or eased along an arc ~0.9 s with ghost trail |
| Solid drawing | Has weight and depth | faces, shading, turn speed | 3-tone cube ~95 deg/s linear; card flip `perspective:700px`, half turn 0.5 to 0.6 s; cover tilts to the cursor with a glare |
| Appeal | Pleasant character detail | what moves | mouth to smile ~0.1 s, pause 0.2 s, blink 0.1 s; button to ring to "Done" (0.2, 0.5, 0.15 s) |
| Seen often, move less | Repeated motion calms down | amplitude by view count | 0.6 s hop: 60 px, then 24, then 5; keyboard highlight and archived row 0 ms |

## From vague request to named motion
- "Bouncy": Squash and stretch (31:19 contact, ~0.7 s a bounce) or Exaggeration.
- "Smooth": Slow in, slow out; never linear between two resting points.
- "Snappy": Timing, ~150 ms ease-out; respond within 400 ms.
- "Alive" / "playful": Follow through on a loose part, or a Secondary action.
- "Punchy": Anticipation, ~20% of distance backwards 0.2 s, then 0.3 s strong ease-out.
- "Natural": Moving in arcs with Slow in, slow out.
- "Draw the eye": Staging.
- "Pops in from nowhere": Origin awareness. "All at once": Stagger. "It ignores me": Interruptible motion.
- "Less annoying": Seen often, move less: cut travel to 40%, then under 10%.

## Steps
1. Write the request in the user's words; pick one main word and at most one helper.
2. Fill in its "Specify" column with numbers and state them before coding.
3. Ask how often it is seen. "Seen often, move less" overrides the others.
4. Anything the user waits on: under 400 ms. Only one thing moves for attention at a time.
5. Anticipation and Follow through suit big moves; skip both on utility UI.
6. Build with the matching pattern skill, compare what you see with the spec, add the reduced-motion path.
7. Reviewing existing motion: name which word is missing or overdone.

## Timing and easing values
Curves are sensible defaults matching the described shapes (not measured).

| Use | Value |
|---|---|
| Strong ease-out (Anticipation move, 300 ms) | `cubic-bezier(.16,1,.3,1)` |
| Ease-out (staging, follow through head, pop; 250 ms) | `cubic-bezier(.2,.8,.3,1)` |
| Ease-in-out (slow in/out 800 ms, arcs 600 ms) | `cubic-bezier(.65,0,.35,1)` |
| Gravity | fall 380 ms `cubic-bezier(.55,0,1,.45)`, rise 330 ms `cubic-bezier(0,.55,.45,1)` |
| Linear | progress fill (400 ms) and steady rotation only |
| Close faster than open | 250 ms in, 150 ms out |

## Small working example
Anticipation: 200 ms wind-up, 100 ms hold, 300 ms move.

```html
<!doctype html>
<meta charset="utf-8">
<style>
  body { font:500 14px system-ui; padding:32px; background:#f3efe8; }
  #box { width:48px; height:48px; margin:0 0 24px 50px; border-radius:8px; background:#0f766e; }
  button:focus-visible { outline:3px solid #c4622d; outline-offset:2px; }
</style>
<div id="box"></div>
<button id="play" aria-pressed="false">Move</button>
<script>
  const box = document.getElementById('box'), button = document.getElementById('play');
  const OUT = 'cubic-bezier(.2,.8,.3,1)', LAUNCH = 'cubic-bezier(.16,1,.3,1)';
  let on = false;
  button.onclick = () => {
    on = !on;
    button.setAttribute('aria-pressed', on);
    box.getAnimations().forEach(a => a.cancel());
    box.style.transform = on ? 'translateX(195px)' : 'none';
    if (!on || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    box.animate([
      { offset:0,     transform:'translateX(0) skewX(0deg)', easing:OUT },
      { offset:0.333, transform:'translateX(-50px) skewX(14deg)' },
      { offset:0.5,   transform:'translateX(-50px) skewX(14deg)', easing:LAUNCH },
      { offset:0.8,   transform:'translateX(185px) skewX(-10deg)', easing:OUT },
      { offset:1,     transform:'translateX(195px) skewX(0deg)' }
    ], { duration:600 });
  };
</script>
```

## Reduced motion
Keep the meaning; drop travel, overshoot, spin and loops. Show the end state at once or use a short
opacity or colour change. Layout laws and tap areas hold with no motion at all.

## Common mistakes
- Coding from the adjective: "bouncy" with no numbers gives a random overshoot.
- Stacking words: Anticipation plus Exaggeration plus a dot burst on one Save button.
- Anticipation on something that must feel instant; the wind-up reads as lag.
- Linear easing on travel between two resting points.
- Squash that does not restore, or scales from the centre and leaves the floor.
- Follow through that starts with the body: without lag it is just rotation.
- Big motion on a daily action.

Sources: frame studies of reels 31, 40, 48, 66, 69, 85, 87, 96.
