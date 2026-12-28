---
name: state-swap-transitions
description: "Use when one piece of UI is replaced by another in place, or a small surface enters and leaves - a button label or status line that changes, an icon that swaps, a skeleton that turns into content, a heading that reveals, shimmer text while waiting, a menu or popover opening from its button, toasts, clearing a search field, an input error shake, or confetti or a burst on success. Use it when the user says \"the text just snaps\", \"blur transition\", \"Copy to Copied\", \"swap the icon\", \"menu should grow from the button\", \"popover transform origin\", \"animate the toast\", \"shake on wrong input\", \"staggered text reveal\", \"shimmer text\" or \"add confetti\". Also for accordions, bottom sheets, floating labels, stacking banners, and menus that should close faster than they open. For skeletons and the waiting side use loader-motion; when items move rather than swap use layout-continuity-motion; for icon-level confirmations use icon-state-motion; for errors in forms use form-feedback-motion."
license: MIT
---

# state-swap-transitions

When something changes in place, a hard cut makes the user look twice. Give the old state a short
exit and the new one a short entrance in the same spot. A little blur hides the overlap, a few px
of travel shows direction, and a surface that grows from its trigger shows where it came from.

Source: frame study of screen-recorded reels (reel16,
reel05, reel19, and reels 74, 56, 50, 48, 47). Timings were measured from 10 to 60 fps frames and are estimates.
Blur radii were not measured in any of them; every px blur value here is a chosen default.
The working file is `example.html` in this folder (swap, menu, toast, shake, reveal).

## When to use
- A label, status line or icon changes while its container stays put.
- A menu, popover or action panel opens from a specific button.
- A short confirmation arrives and leaves by itself (toast).
- Loaded content replaces a placeholder, or a screen greets the user with a heading and sub-line.
- One result needs attention: wrong input, finished task, big success.

## When to avoid
- Values that update many times a second (live prices, timers): swap with no blur, or see number-change-motion.
- Long paragraphs or large areas under `filter: blur`: costly and hard to read. Fade only.
- Menus opened by keyboard many times a day: keep under 150 ms or show at once.
- Confetti for routine actions, or shake for a warning the user did not cause.
- Items that change place or list order. That is layout-continuity-motion.

## Patterns and measured values (estimates)

| Pattern | What moves | Timing and easing |
|---|---|---|
| Text swap (blur) | Old line blurs and fades while moving up a few px; new line rises from a few px below and sharpens. Almost no empty gap. | ~250 ms in total. Easing not resolvable. |
| Icon swap (blur) | Old icon shrinks, blurs, fades; new one arrives blurred and sharpens. They overlap. Button presses very slightly. | ~200 ms, ease-out. |
| Menu from the button | Card scales and fades from the trigger's edge, anchored at that corner. No overshoot. Items appear top to bottom. | Mostly grown by ~300 ms, settled by ~550 ms, strong ease-out. Items ~30 to 40 ms apart. |
| Menu morph | The round button itself stretches into a panel; rows sharpen from blur. | ~250 ms, fast start, soft finish. Rows ~50 ms apart. |
| Toast (asymmetric) | Pill fades in from blur and rises a few px; leaves by dropping a few px, blurring and fading. | In ~150 to 200 ms ease-out, out ~150 ms. The reel says out is faster; the frames cannot confirm the gap. |
| Skeleton crossfade | Grey blocks pulse softly, then content crossfades in out of blur. Card outline stays. Avatar and text together. | Reveal ~200 ms, smooth fade. |
| Skeleton handoff (wipe) | Diagonal light band over the blocks, then one vertical edge wipes left to right from blocks to content. | Wipe ~350 ms, about even with a soft finish. No layout shift. |
| Text reveal stagger | Heading and sub-line go from blurred and faint to sharp while rising ~12 px. | ~300 ms each, ease-out. Second line ~100 to 150 ms behind. |
| Shimmer text | A dark soft-edged band travels left to right through grey letters. | ~1.0 s per pass, linear, loops while waiting. |
| Gradient shimmer | Soft colour blobs drift across a grey tile, hugging its edges, top left to bottom right. | ~1.3 s per pass, steady drift. |
| Input clear dissolve | Typed words blur, break apart and drift; a soft smear drops below; X fades; placeholder returns. | Text gone ~150 ms, smear fades ~600 ms. |
| Error shake | Field shakes sideways, border turns red, message fades in. Message does not shake. | ~250 ms. Offsets ~+9, -9, +6, 0 px (each smaller at the end). |
| Success check | Circle goes from pale and very blurred to solid while rising ~30 px; tick draws on. | ~300 ms, ease-out. Tick starts ~50 to 100 ms after the circle. |
| Confetti (settle) | Small coloured rectangles fall and rotate; some rest as a pile on top of the button. | Arrive over the first ~300 ms, ~1.0 s until only the pile is left, gravity-like. |
| Disclosure (accordion, chevron) | Panel grows down, rows below slide, text fades in, chevron flips. | Seen ~100 to 150 ms ease-out; a CSS version states 450 ms, `cubic-bezier(.2,.8,.2,1)`. |
| Box resize | A card changes width and height, its content stretches with it. | ~250 ms, strong ease-out, `cubic-bezier(.16,1,.3,1)`. |
| Stacking banners | New banner drops in at the front; the old one moves up ~15 px, shrinks and fades behind, at the same time. | ~200 to 250 ms, ease-out. |
| Badge pop | Count badge scales from 0 with overshoot, or slides in diagonally while fading in. The icon stays almost still. | Diagonal ~250 ms, ease-out. Scale pop 500 ms, `cubic-bezier(.34,1.56,.64,1)`. |
| Spring bottom sheet | Page dims, sheet rises past rest by ~5% and settles, actions fade and rise one by one. | 600 ms, `linear(0, .55 15%, 1.05 40%, .99 65%, 1)`. Actions ~80 ms apart. |
| Floating label | Label moves from inside the field onto the top border and shrinks to ~.62; turns accent on focus. | 300 ms, `cubic-bezier(.2,.8,.2,1)`. |
| Dot field reveal | Dots twinkle at random while loading, then the picture fades in over them. | Fade ~200 ms, ease-out. |

## Steps
1. Keep the container still. Stack both states in one grid cell so the size fits the longer one.
2. Start the exit and the entrance together or with a small delay. Never leave an empty beat.
3. Exit goes up or shrinks, entrance comes from below. Use `fill: 'backwards'` on delayed parts.
4. For a menu, set `transform-origin` to the corner that touches the trigger, set `aria-expanded`,
   move focus in, and close on Escape, outside click and Tab. Return focus to the trigger.
5. For a toast, make the exit shorter than the entrance, pause the timer on hover and focus, and
   put it inside a `role="status"` region. It must not take focus.
6. For errors, set `aria-invalid`, link the message with `aria-describedby`, then shake the field only.
7. Cancel running animations before starting new ones, so fast clicks never queue.
8. Add the reduced-motion path, then test double click, reopen during close and keyboard only.

## Timing and easing values
- Text swap: 250 ms total. Out 120 ms `ease-in` to -6 px; in 170 ms after 80 ms from +6 px. Blur 4 px (default).
- Icon swap: 200 ms, both at once. Scale .6 and blur 6 px at the hidden end (defaults).
- Menu: 500 ms, `cubic-bezier(.16,1,.3,1)`, from scale .5 (default). Items 35 ms apart, first at 100 ms.
  Close 160 ms `ease-in` (close was not measured; this is a default).
- Menu morph: 250 ms, rows 50 ms apart.
- Toast: in 200 ms from 10 px below, out 140 ms dropping 6 px. Blur 6 px (default). Stays 3 s (default).
  reel19 shows an undo toast but its entry was not sampled, so it adds no timing.
- Skeleton: crossfade 200 ms; wipe 350 ms. Text reveal: 300 ms, 12 px, 120 ms gap, blur 6 px (default).
- Shimmer text: 1000 ms linear, infinite. Gradient shimmer: 1300 ms. Dissolve: 150 ms text, 600 ms smear.
- Shake: 250 ms `ease-in-out`. Success check: 300 ms, 30 px rise, heavy blur (12 px default).
- Confetti: 1000 ms, pieces delayed 0 to 300 ms, `ease-in` fall.
- Default ease-out for entrances: `cubic-bezier(.2,.8,.3,1)`.
- Open slower than close. A design reel states 250 ms to open and 150 ms to close, ease-out in,
  ease-in out (its "same speed" close ran ~250 to 300 ms, the fast one ~150 to 200 ms). So menu
  open is a range: 250 ms (stated) to ~550 ms settled (measured); close ~150 to 200 ms.
- Later sets widen some values: text swap 250 to 300 ms; icon swap 200 to 250 ms; menu morph 200
  to 250 ms; toast in 150 to 250 ms, out 140 to 200 ms (one set clearly showed ~250 in, ~150 out);
  skeleton reveal 200 to 250 ms; reveal lines 200 to 300 ms, gap 50 to 150 ms; shimmer pass 1.0 s;
  gradient shimmer 1.2 to 1.3 s; dissolve text 150 to 300 ms; shake 250 to 300 ms with a first
  swing of 6 to 9 px and a last one of 3 to 6 px; success check 250 to 300 ms.

Key lines shown on screen for some of these:

```css
:root { interpolate-size: allow-keywords; }   /* accordion: height can animate to auto */
.answer { height:0; overflow:hidden; transition:height .45s cubic-bezier(.2,.8,.2,1); }
.badge { animation:pop .5s cubic-bezier(.34,1.56,.64,1) both; }
@keyframes pop { from { transform:scale(0); } }
input:not(:placeholder-shown) + label { transform:translateY(-82px) scale(.62); }  /* 2x video px */
```

```js
sheet.animate([{ translate:'0 100%' }, { translate:'0 0' }],
  { duration:600, easing:'linear(0, .55 15%, 1.05 40%, .99 65%, 1)' });
document.startViewTransition(() => showOnly('lamps'));  // filtered tiles glide, see layout-continuity-motion
```

## Small working example

Label swap, menu from its button and error shake. Save as `.html`.

```html
<!doctype html>
<meta charset="utf-8">
<style>
  body { font:500 14px system-ui; padding:32px; display:grid; gap:24px; justify-items:start; }
  button, input { font:inherit; padding:9px 14px; border-radius:10px; border:1px solid #bbb; background:#fff; }
  :focus-visible { outline:3px solid #6b3f8f; outline-offset:2px; }
  .swap { display:inline-grid; } .swap > span { grid-area:1 / 1; opacity:0; } .swap > .on { opacity:1; }
  .anchor { position:relative; }
  #menu { position:absolute; top:calc(100% + 6px); left:0; width:150px; padding:6px; background:#fff;
          border-radius:12px; box-shadow:0 10px 28px #0003; transform-origin:top left; z-index:1; }
  #menu[hidden] { display:none; } #menu button { display:block; width:100%; border:0; text-align:left; }
  input[aria-invalid="true"] { border-color:#a8361c; }
</style>
<button id="save"><span class="swap" aria-live="polite"><span class="on">Keep</span><span aria-hidden="true">Kept</span></span></button>
<div class="anchor">
  <button id="trigger" aria-expanded="false" aria-controls="menu">Options</button>
  <div id="menu" role="menu" hidden><button role="menuitem">Rename</button><button role="menuitem">Archive</button></div>
</div>
<form id="form" novalidate>
  <input id="mail" type="email" aria-label="Email" placeholder="you@example.com"> <button>Join</button>
  <p id="err" role="alert"></p>
</form>
<script>
  const $ = id => document.getElementById(id), reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const OUT = 'cubic-bezier(.2,.8,.3,1)', REST = { opacity:1, transform:'none', filter:'blur(0px)' };
  const away = (y, blur, s = 1) => ({ opacity:0, transform:`translateY(${y}px) scale(${s})`, filter:`blur(${blur}px)` });
  const play = (el, from, to, o) => reduce.matches
    ? el.animate([{ opacity:from.opacity }, { opacity:to.opacity }], { duration:120, fill:o.fill })
    : el.animate([from, to], o);
  const stop = el => el.getAnimations().forEach(a => a.cancel());

  $('save').onclick = () => {
    const [a, b] = $('save').firstChild.children, old = a.classList.contains('on') ? a : b, next = old === a ? b : a;
    stop(a); stop(b);
    old.classList.remove('on'); old.setAttribute('aria-hidden', 'true');
    next.classList.add('on'); next.removeAttribute('aria-hidden');
    play(old, REST, away(-6, 4), { duration:120, easing:'ease-in' });
    play(next, away(6, 4), REST, { duration:170, delay:80, easing:OUT, fill:'backwards' });
  };

  const trigger = $('trigger'), menu = $('menu');
  const open = () => trigger.getAttribute('aria-expanded') === 'true';
  function setMenu(show) {
    if (show === open()) return;
    const refocus = !show && [document.body, ...menu.children].includes(document.activeElement);
    trigger.setAttribute('aria-expanded', show); stop(menu); menu.inert = !show;
    if (show) {
      menu.hidden = false;
      play(menu, away(0, 0, .5), REST, { duration:500, easing:'cubic-bezier(.16,1,.3,1)' });
      [...menu.children].forEach((el, i) => play(el, away(0, 4), REST, { duration:180, delay:100 + i * 35, fill:'backwards' }));
      menu.firstElementChild.focus();
    } else {
      if (refocus) trigger.focus();
      play(menu, REST, away(0, 0, .5), { duration:160, easing:'ease-in', fill:'forwards' })
        .finished.then(() => { menu.hidden = true; stop(menu); }, () => {});
    }
  }
  trigger.onclick = () => setMenu(!open());
  menu.onclick = () => setMenu(false);
  addEventListener('keydown', e => { if (e.key === 'Escape' || (e.key === 'Tab' && menu.contains(e.target))) setMenu(false); });
  addEventListener('click', e => { if (!e.target.closest('.anchor')) setMenu(false); });

  $('form').onsubmit = e => {
    e.preventDefault();
    const mail = $('mail'), bad = !mail.value || !mail.validity.valid;
    mail.setAttribute('aria-invalid', bad); mail.setAttribute('aria-describedby', 'err');
    $('err').textContent = bad ? 'Enter an email like name@example.com.' : 'Joined.';
    if (bad && !reduce.matches)
      mail.animate(['0', '9px', '-9px', '6px', '0'].map(x => ({ transform:`translateX(${x})` })), { duration:250 });
  };
</script>
```

This short version skips arrow keys in the menu; `example.html` has them.

## Reduced motion
Under `prefers-reduced-motion: reduce`: every swap, surface and toast becomes a plain 120 ms
opacity fade. No blur, scale or travel. No shake: show a static error outline and the message. No
stagger: items and lines appear together. No confetti, and shimmer stops (show static grey text
such as "Searching..."). Check it in JS too, because `element.animate` ignores the CSS media query.

## Common mistakes
- Fading the old state out fully before starting the new one. The empty beat reads as a flicker.
- Button width jumping between labels. Stack both in one grid cell.
- Menu scaling from its centre. Set `transform-origin` at the trigger.
- Menu that closes at the same speed as it opens. It drags. Close faster (about 150 vs 250 ms)
  and use ease-in only for things that leave.
- Delayed rows flashing at full opacity first. Use `fill: 'backwards'`.
- Toast that leaves as slowly as it came, steals focus, or vanishes while being read.
- Shaking the whole form or the message. Shake the field only, and keep the text readable.
- Colour and shake as the only error signal. Always write the message.
- Leaving the hidden label readable to screen readers, so both "Keep" and "Kept" are announced.
- Large blur on big areas: it drops frames on phones.
