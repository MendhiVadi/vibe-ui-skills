---
name: motion-vocabulary
description: "Use when a motion request is vague or existing motion needs naming - \"make it bouncy\", \"make it smooth\", \"make it snappy\", \"it should feel alive\", \"add some life\", \"this animation feels off\", \"what is this effect called\", \"review this animation\", or when writing a prompt or spec for animation. Turns the wish into named motion with numbers before any code. Once the motion is named, use the matching pattern skill: icon-state-motion, control-feedback-motion, state-swap-transitions, layout-continuity-motion, loader-motion, number-change-motion, pointer-reactive-motion, mobile-nav-motion, web-scroll-effects or form-feedback-motion."
license: MIT
---

# motion-vocabulary

"Make it bouncy" can mean four different animations. A named term plus its numbers means one.
Before writing motion code, say which of these 20 words applies and set its parameters. When
reviewing motion, check it against the same words and report which one is missing or overdone.

Source: frame study of one screen-recorded reel that shows 20 words, each with a small demo
(reel31), with ranges and more principles from
reels 69, 66 and 48, and practical rules from reel 40. Values are estimates measured from frames;
px are recording px on a card about 420 x 280. The working file is `example.html` in this folder.

## When to use
- A request names a feeling ("playful", "premium", "alive") and not a motion.
- Writing an animation spec, a prompt for another model, or a review of existing motion.

## When to avoid
- The motion is already specified with distances, durations and curves: just build it.
- Do not apply all 20. One or two per interaction is enough, and often the answer is none.

## Vocabulary table (values are estimates)

| Word | Plain meaning | Specify | Measured in the demo |
|---|---|---|---|
| Anticipation | A small move backwards before the real one | back distance, lean, hold, travel | back ~50 px then ~245 px forward; wind-up 0.2 to 0.3 s, hold 0.1 s, move 0.15 to 0.3 s, strong ease-out (later demos launch with ease-in) |
| Squash and stretch | The shape deforms like something soft | width:height in air and at contact, drop | 22:28 at apex, 31:19 at contact, up to 1.3x wide by 0.65x tall; fall ~0.13 to 0.38 s, recover ~0.3 s, drop ~125 px. A segmented pill stretches from old to new segment in ~0.25 to 0.3 s |
| Staging | One thing gets the attention | focus scale, how the rest recede | focus card ~1.2x to 1.5x, others fade (some blur), ~0.25 to 0.3 s ease-out |
| Moving in arcs | The path curves | width and height of the arc, duration | ~270 x 130 px arc, ~0.3 to 0.6 s ease-in-out; several items ~0.05 s apart |
| Follow through | Loose parts stop after the body | what lags, lag time, settle time | head ~0.25 s; tail swings 0.5 s or more longer; card contents ~0.1 to 0.2 s behind the shell |
| Slow in, slow out | Gentle start and gentle stop | distance, duration, curve | ~270 px, ~0.4 to 1.1 s, symmetric ease-in-out |
| Timing | How long it takes | duration in ms | 150 to 160 ms against 500 to 890+ ms, same start; on-screen rule: under 300 ms |
| Secondary action | A small extra that supports the main one | what the extra is, when it starts | press pop ~10% over (~0.07 s up, ~0.15 s back); dot or sparkle burst or ring ~0.3 to 0.6 s |
| Exaggeration | Bigger than real life | start scale, peak, rest, rotation | 0.55x to peak 1.65x, dip 1.2x, rest 1.35x; ~0.65 s with a 0.1 s hold first. On errors: red state in ~0.1 s plus a small sideways shake (distance not measured), glow fades within ~0.5 s |
| Pose to pose | Set the key poses, then what is between | the poses, time on each | 3 poses, ~0.27 s each, instant switches; or eased along an arc, ~0.9 s on screen (labelled 500 ms), ghost trail |
| Solid drawing | It reads as having weight and depth | faces and shading, turn speed | 3-tone cube ~95 degrees per second, linear; card flip `perspective: 700px`, half turn ~0.5 to 0.6 s; cover tilts to the cursor with a glare |
| Appeal | Pleasant to look at | the character detail that moves | mouth to smile ~0.1 s, pause 0.2 s, blink ~0.1 s; button to ring to "Done" pill (~0.2, ~0.5, ~0.15 s) |
| Fitts's law | Big, close targets are faster | target size, distance | ~175 x 65 px button (against ~30 x 20); cursor ~0.25 to 0.38 s, instant colour swap |
| Hick's law | Fewer choices, faster decision | how many options remain | 12 to 2, 12 to 3, or 16 to 4; fade ~0.2 s after 0.25 s |
| Miller's law | Small groups are easier to hold | group sizes | digits split 2, 2, 3, 3 (card in fours, phone 3, 3, 4) in ~0.15 to 0.25 s |
| Jakob's law | Put things where people expect them | the expected position | icon moves bottom left to top right, ~0.3 s ease-in-out; cart top right with a ~0.15 s badge pop |
| Postel's law | Accept input however it is typed | accepted formats, confirmation | 3 formats valid; ~0.1 to 0.15 s fades, ~0.15 s apart; raw date rewritten in full with a tick |
| Doherty threshold | Answer in under 400 ms | response budget, progress shown | bar fills linearly ~0.4 s, turns green, holds ~0.6 s; "Saved" in 0.1 s against a 2 s spinner; results fade in ~0.1 s apart |
| Bigger tap areas | The hit area exceeds the icon | hit size | ~40 px circle to ~125 px square, ~0.25 s ease-in-out; on-screen labels 24 x 24 (missed) to 44 x 44 (hit) |
| Seen often, move less | Repeated motion should calm down | amplitude by number of views | ~0.6 s hop: ~60 px, then 24 px, then 5 px; keyboard highlight and archived row change instantly (0 ms) |

## More principles seen in later reels

Same rules as above. Timings are estimates from frames of side by side before and after demos.

| Term (as on screen) | Plain meaning | Specify | Measured in the demo |
|---|---|---|---|
| Origin awareness | Things grow out of what you tapped | trigger corner, `transform-origin` | menu scales from the plus button (`bottom left`), duration not visible; a popover grows from its `top left` trigger corner, in ~0.3 s, out ~0.15 s |
| Staggering | Items arrive one after another | gap per item, total time | 5 cards fade from blur and rise slightly, ~60 to 80 ms apart, all done by ~0.4 s |
| Rubber banding | Pulling past the end stretches, then springs back | resistance, return time | photo grid dragged past its top springs back in ~0.5 s |
| Interruptible motion | A new input redirects a motion already running | what reverses it, from where | second tap sends a rising sheet straight back down; duration not measured |
| Von Restorff effect | The one that looks different gets noticed | which single item differs, how | middle plan fills green with a "Most popular" chip, others dim |
| Peak-end rule | People remember the best part and the ending | the success moment at the end | button collapses to a tick circle in ~0.2 s, confetti ~0.6 s |
| Close faster than you open | You watch it arrive, but just want it gone | open ms, close ms, a curve for each | 250 ms open, 150 ms close (as stated; same-speed close seen ~0.25 to 0.3 s); ease-out to appear, ease-in to leave |

## Practical rules heard in later reels

Only rules the tables and common mistakes do not already give. Values are as labelled on screen or estimates.

- Press: scale the button to 0.97 on `:active`, down in ~0.07 s, back within ~0.1 s.
- Never enter from `scale(0)`: start at `scale(.95)` with opacity 0 (~0.2 s in, ~0.1 s out).
- Tooltips: delay and animate only the first in a group; the next one appears at once.
- Hover the parent, move the child, so a moving element does not slip from the pointer and flicker.
- Gate hover effects behind `@media (hover: hover)`; fingers cannot hover.
- Ease-out for both enter and exit: at the same 300 ms it feels faster than ease-in. Ease-in for leaving also seen (table above).
- Try a custom cubic ease-in-out curve instead of the built-in `ease-in-out`; it feels more energetic.
- Icon swap: cross-fade with `filter: blur(2px)` over ~0.25 s so you do not see two icons.
- Swapped elements stay in one spot: take the outgoing one out of layout (`popLayout`, not `sync`) so nothing jumps.
- Item flying to a new home (to cart): scale 1, 1.3, 1 with shadow while in the air.
- Changing numbers roll vertically like an odometer, ~0.2 s, instead of swapping.
- A 1 px jump as a movement ends: set `will-change: transform` on the moving element.

## From vague request to named motion
Numbers come from the demos above. Scale distances to your element.
- "Bouncy": Squash and stretch (31:19 at contact, ~0.7 s a bounce) or Exaggeration (peak 1.65x, rest 1.35x).
- "Smooth": Slow in, slow out: ease-in-out, never linear, for travel between two resting points.
- "Snappy": Timing: ~150 ms, ease-out. Keep responses inside the Doherty threshold (400 ms).
- "Alive" or "playful": Follow through on a loose part, or a Secondary action such as the dot burst.
- "Punchy": Anticipation: ~20% of the distance backwards, 0.2 s, then a 0.3 s strong ease-out.
- "Natural" or "not robotic": Moving in arcs with Slow in, slow out.
- "Draw the eye": Staging: scale the one thing 1.2x to 1.5x and fade or blur the rest.
- "It pops in from nowhere": Origin awareness. "All at once": Staggering. "It ignores me": Interruptible motion.
- "Less annoying": Seen often, move less: cut the travel to 40%, then under 10%.

## Steps
1. Write down the request in the user's words, then pick one main word and at most one helper.
2. Fill in its "Specify" column with numbers. State them to the user before coding.
3. Ask how often it will be seen. Apply Seen often, move less first; it overrides the others.
4. Check Timing: under 400 ms for anything the user waits on.
5. Check Staging: only one thing should move for attention at a time.
6. Consider Anticipation before a big move and Follow through after it. Skip both on utility UI.
7. Build with the matching pattern skill. Then review: name what you see, compare with the spec.
8. Add the reduced-motion path.

## Timing and easing values
Curves below are sensible defaults that match the described shape; the reel shows no curves.
- Strong ease-out (Anticipation move, 300 ms): `cubic-bezier(.16,1,.3,1)`.
- Ease-out (Staging 250 ms, Follow through head 250 ms, pop): `cubic-bezier(.2,.8,.3,1)`.
- Ease-in-out (Slow in, slow out 800 ms, arcs 600 ms): `cubic-bezier(.65,0,.35,1)`.
- Gravity: fall 380 ms `cubic-bezier(.55,0,1,.45)`, rise 330 ms `cubic-bezier(0,.55,.45,1)`.
- Linear: progress fill (400 ms) and steady rotation only.

## Small working example

Anticipation and staging from one button. Save as `.html`.

```html
<!doctype html>
<meta charset="utf-8">
<style>
  body {
    font:500 14px system-ui;
    display:grid;
    place-items:center;
    min-height:100vh;
    margin:0;
    background:#f3efe8;
  }
  main { width:340px; display:grid; gap:14px; }
  button {
    padding:10px;
    border:0;
    border-radius:8px;
    background:#23312c;
    color:#fff;
    cursor:pointer;
  }
  button:focus-visible {
    outline:3px solid #c4622d;
    outline-offset:2px;
  }
  .floor {
    height:52px;
    border-bottom:2px solid #b9b1a3;
    display:flex;
    align-items:flex-end;
  }
  .box {
    width:48px;
    height:48px;
    margin-left:50px;
    border-radius:8px;
    background:#0f766e;
    transform-origin:bottom;
  }
  .row {
    display:flex;
    justify-content:center;
    gap:22px;
    padding:14px 0;
  }
  .row i {
    width:64px;
    height:80px;
    border-radius:10px;
    background:#c4622d;
  }
</style>
<main>
  <div class="floor"><div class="box" id="box"></div></div>
  <div class="row" id="row"><i></i><i></i><i></i></div>
  <button id="play" aria-pressed="false">Play: move and focus</button>
</main>
<script>
  const box = document.getElementById('box'), cards = [...document.querySelectorAll('.row i')];
  const button = document.getElementById('play'), reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const OUT = 'cubic-bezier(.2,.8,.3,1)', LAUNCH = 'cubic-bezier(.16,1,.3,1)';
  let on = false;

  button.onclick = () => {
    on = !on;
    button.setAttribute('aria-pressed', on);
    const calm = reduce.matches;
    const end = on ? 'translateX(195px)' : 'none';
    box.getAnimations().forEach(a => a.cancel());
    box.style.transform = end;

    if (on && !calm) box.animate([            // Anticipation: 200 wind-up, 100 hold, 300 move
      { offset:0,     transform:'translateX(0) skewX(0deg)',       easing:OUT },
      { offset:0.333, transform:'translateX(-50px) skewX(14deg)' },
      { offset:0.5,   transform:'translateX(-50px) skewX(14deg)',  easing:LAUNCH },
      { offset:0.8,   transform:'translateX(185px) skewX(-10deg)', easing:OUT },
      { offset:1,     transform:'translateX(195px) skewX(0deg)' }
    ], { duration:600 });

    cards.forEach((card, i) => {              // Staging: 250 ms, middle 1.2x, sides recede
      card.style.transition = calm ? 'none' : `transform 250ms ${OUT}, opacity 250ms ${OUT}, filter 250ms ${OUT}`;
      card.style.transform = on && i === 1 && !calm ? 'scale(1.2)' : 'none';
      card.style.opacity = on && i !== 1 ? 0.35 : 1;
      card.style.filter = on && i !== 1 ? 'blur(3px)' : 'none';
    });
  };
</script>
```

## Reduced motion
Keep the meaning and drop the travel, overshoot, spin and loops. Show the end state at once, or
use a short opacity or colour change. In `example.html` each tile shows its start and end states
side by side as a still diagram and the Play buttons are removed. Fitts, Hick, Miller, Jakob,
Postel and bigger tap areas are layout ideas and hold with no motion at all.

## Common mistakes
- Coding from the adjective. "Bouncy" with no numbers gives a random overshoot.
- Stacking words: Anticipation plus Exaggeration plus a dot burst on one Save button.
- Anticipation on something that must feel instant. The wind-up reads as lag.
- Linear easing on travel between two resting points.
- Squash that does not restore the shape, or that scales from the centre and leaves the floor.
- Follow through that starts together with the body. Without the lag it is just rotation.
- Big motion on a daily action. The 100th time should be calm.
- Quoting the usability laws as animation rules. They are about layout, choice and response time.
