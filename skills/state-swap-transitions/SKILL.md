---
name: state-swap-transitions
description: "Use when UI is replaced in place or a small surface enters and leaves - \"Copy to Copied\", icon swap, menu or popover growing from its button, dialog, toast, tooltip, accordion, bottom sheet, skeleton to content, shimmer text, error shake, success check, confetti, theme switch, or \"the text just snaps\". For moving items use layout-continuity-motion; for waiting use loader-motion."
license: MIT
---

# state-swap-transitions

A hard cut makes the user look twice. Give the old state a short exit and the new one a short
entrance in the same spot: a little blur hides the overlap, a few px of travel shows direction,
and a surface that grows from its trigger shows where it came from.

Read reference.md when you need stacking banners, badge pop, spring sheet, floating label,
gradient or dot-field loading, confetti, input dissolve, box resize, tilted card swap, menu code or fine-tuning a pattern.

## When to use
- A label, status line or icon changes while its container stays put.
- A menu, popover, dialog or action panel opens from a button.
- A confirmation arrives and leaves by itself.
- Content replaces a placeholder, or a heading and sub-line greet the user.
- One result needs attention: wrong input, finished task.

## When to avoid
- Values updating many times a second: see number-change-motion.
- Long text or large areas under `filter: blur`: fade only.
- Keyboard-opened menus used many times a day: under 150 ms or instant.
- Confetti for routine actions; shake for a warning the user did not cause.
- Form validation flows (form-feedback-motion) and icon confirmations (icon-state-motion).

## Steps
1. Keep the container still. Stack both states in one grid cell so it fits the longer one.
2. Overlap exit and entrance; never leave an empty beat. Old goes up or shrinks, new comes from
   below, `fill:'backwards'` on delayed parts.
3. Menu: `transform-origin` at the trigger corner, `aria-expanded`, move focus in, close on Escape,
   outside click and Tab, return focus.
4. Toast: exit shorter than entrance, pause on hover and focus, `role="status"`, no focus steal.
5. Error: `aria-invalid`, `aria-describedby`, shake the field only.
6. Cancel running animations before starting new ones.
7. Add reduced motion; test double click, reopen during close, keyboard only.

## Timing and easing values
Estimates. Blur radii are chosen defaults. Entrance ease-out `cubic-bezier(.2,.8,.3,1)`.

| Pattern | Values |
|---|---|
| Text swap | 250 to 300 ms total. Out 120 ms `ease-in` to -6 px; in 170 ms after 80 ms from +6 px; blur 4 px |
| Icon swap | 200 to 250 ms, both at once; scale .6, blur 4 to 6 px at the hidden end; slight press |
| Menu from button | 500 ms `cubic-bezier(.16,1,.3,1)` from scale .5; items 30 to 40 ms apart, first at 100 ms; close 150 to 200 ms `ease-in`. Quick variant 200 to 250 ms |
| Menu morph (button stretches to panel) | 200 to 250 ms, fast start; rows ~50 ms apart, sharpen from blur |
| Dialog | From `scale .97` plus fade, 250 ms `cubic-bezier(.32,.72,0,1)`; exit instant or ~150 ms. Never from scale 0 |
| Toast | In 150 to 250 ms from 10 px below; out 140 to 200 ms dropping 6 px; blur 6 px; stays 3 s. Edge toast: 300 ms `translateX`, `cubic-bezier(.32,.72,0,1)` |
| Tooltip | First delay 600 ms; neighbours within a 300 ms skip window show at once |
| Skeleton to content | Crossfade 200 to 250 ms out of blur, card outline stays. Or diagonal light band then left-to-right wipe ~350 ms |
| Text reveal | 200 to 300 ms each, rise 12 px, blur 6 px, second line 50 to 150 ms behind |
| Shimmer text | Soft band left to right, 1.0 s linear, loops |
| Accordion, chevron | 250 ms `cubic-bezier(.77,0,.175,1)` (range 100 to 450 ms); chevron flips |
| Error shake | 250 to 360 ms; `0,-10,10,-6,6,-3,0` px (first swing 6 to 10); red border, message does not shake |
| Success check | 250 to 300 ms; pale blurred (12 px) circle rises 30 px to solid; tick starts 50 to 100 ms later |
| Theme switch | Instant: add a class that sets `transition:none !important`, switch, remove next frame |

Open slower than close (about 250 open, 150 close); ease-in only for things that leave.

```css
:root { interpolate-size: allow-keywords; }   /* lets height animate to auto */
.answer { height:0; overflow:clip; transition:height .25s cubic-bezier(.77,0,.175,1); }
.open .answer { height:auto; }
.dialog { animation:enter 250ms cubic-bezier(.32,.72,0,1); }
@keyframes enter { from { opacity:0; scale:.97; } }
```

## Small working example
Label swap and error shake. `example.html` has the menu, toast and reveal.

```html
<!doctype html>
<meta charset="utf-8">
<style>
  .swap { display:inline-grid; } .swap > span { grid-area:1 / 1; opacity:0; } .swap > .on { opacity:1; }
  input[aria-invalid="true"] { border-color:#a8361c; }
</style>
<button id="save"><span class="swap" aria-live="polite"><span class="on">Keep</span><span aria-hidden="true">Kept</span></span></button>
<form id="form" novalidate>
  <input id="mail" type="email" aria-label="Email" aria-describedby="err"> <button>Join</button><p id="err" role="alert"></p>
</form>
<script>
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const away = y => ({ opacity: 0, transform: `translateY(${y}px)`, filter: 'blur(4px)' });
  const rest = { opacity: 1, transform: 'none', filter: 'blur(0px)' };
  const play = (el, a, b, o) => el.animate(reduce.matches ? [{ opacity: a.opacity }, { opacity: b.opacity }] : [a, b], o);
  save.onclick = () => {
    const [a, b] = save.firstChild.children, old = a.classList.contains('on') ? a : b, next = old === a ? b : a;
    [old, next].forEach(el => el.getAnimations().forEach(a => a.cancel()));
    old.classList.remove('on'); old.setAttribute('aria-hidden', 'true');
    next.classList.add('on'); next.removeAttribute('aria-hidden');
    play(old, rest, away(-6), { duration: 120, easing: 'ease-in' });
    play(next, away(6), rest, { duration: 170, delay: 80, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' });
  };
  form.onsubmit = e => {
    e.preventDefault();
    const bad = !mail.value || !mail.validity.valid;
    mail.setAttribute('aria-invalid', bad);
    err.textContent = bad ? 'Enter an email like name@example.com.' : 'Joined.';
    if (bad && !reduce.matches)
      mail.animate([0, -10, 10, -6, 6, -3, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 360 });
  };
</script>
```

## Reduced motion
Every swap, surface and toast becomes a 120 ms opacity fade: no blur, scale, travel or stagger.
No shake (static outline plus message), no confetti, shimmer stops (static "Searching..."). Check
in JS too, because `element.animate` ignores the CSS media query.

## Common mistakes
- Fading the old state out fully before the new one starts: reads as flicker.
- Button width jumping between labels.
- Menu or popover scaling from its centre.
- Close as slow as open.
- Delayed rows flashing at full opacity first.
- Toast that leaves slowly, steals focus or vanishes while being read.
- Animating `left` for a toast: use `transform`.
- Colour and shake as the only error signal.
- Hidden label still read by screen readers.
- Theme switch where parts fade at different speeds.
- Large blur on big areas drops frames on phones.

Sources: frame studies of reels 5, 16, 19, 47, 48, 50, 56, 74, 83, 86, 95, 96.
