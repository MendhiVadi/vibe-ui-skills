# state-swap-transitions: less common variants

All values are estimates.

| Variant | What moves | Timing and easing |
|---|---|---|
| Stacking banners | New banner drops in front; old moves up ~15 px, shrinks and fades behind at the same time | ~200 to 250 ms ease-out |
| Badge pop | Scales from 0 with overshoot, or slides in diagonally with a fade; icon stays still | Diagonal ~250 ms ease-out; scale 500 ms `cubic-bezier(.34,1.56,.64,1)` |
| Spring bottom sheet | Page dims, sheet rises ~5% past rest and settles, actions rise one by one | 600 ms `linear(0, .55 15%, 1.05 40%, .99 65%, 1)`, actions ~80 ms apart |
| Floating label | Moves from inside the field to the top border, scale ~.62, accent on focus | 300 ms `cubic-bezier(.2,.8,.2,1)` |
| Box resize | Card changes width and height, content stretches with it | ~250 ms `cubic-bezier(.16,1,.3,1)` |
| Gradient shimmer | Soft colour blobs drift over a grey tile along its edges, top left to bottom right | 1.2 to 1.3 s per pass, steady |
| Dot field reveal | Dots twinkle while loading, then the picture fades in | Fade ~200 ms ease-out |
| Input clear dissolve | Words blur and drift apart, a soft smear drops, X fades, placeholder returns | Text 150 to 300 ms, smear ~600 ms |
| Confetti (settle) | Small rectangles fall and rotate; some rest in a pile on the button | Delays 0 to 300 ms, `ease-in` fall, ~1.0 s until only the pile is left |
| Tilted card swap (logo switcher) | Two overlapping tilted cards: old fades, new rotates to a slightly different angle, quote lines follow | ~350 ms ease-out |
| Filtered tiles | `document.startViewTransition(...)` around the change | See layout-continuity-motion |

```css
.badge { animation:pop .5s cubic-bezier(.34,1.56,.64,1) both; }
@keyframes pop { from { transform:scale(0); } }
input:not(:placeholder-shown) + label { transform:translateY(-41px) scale(.62); }  /* tune to field height */
```

```js
sheet.animate([{ translate: '0 100%' }, { translate: '0 0' }],
  { duration: 600, easing: 'linear(0, .55 15%, 1.05 40%, .99 65%, 1)' });
```

Under reduced motion all of these become a short fade or an instant change; no confetti.

## Detail for the core patterns
| Pattern | Extra detail |
|---|---|
| Menu from button | No overshoot, strong ease-out; mostly grown by ~300 ms, settled by ~550 ms; items appear top to bottom |
| Skeleton to content | Grey blocks pulse softly; avatar and text arrive together; no layout shift |
| Shimmer text | A dark band through grey letters |
| Error shake | Measured offsets ~+9, -9, +6, 0 px in ~250 ms `ease-in-out`; last swing 3 to 6 px; message fades in |
| Success check | ease-out; the tick draws on |
| Accordion, chevron | Panel grows down, rows below slide, text fades in. Seen at ~100 to 150 ms ease-out; a slower CSS version is 450 ms `cubic-bezier(.2,.8,.2,1)` |

## Snippet: menu from its button
Needs `transform-origin:top left` on the menu and `aria-expanded`, `aria-controls` on the trigger.
Arrow keys are not included; `example.html` has them.

```js
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const REST = { opacity:1, transform:'none', filter:'blur(0px)' };
const away = (blur, s = 1) => ({ opacity:0, transform:`scale(${s})`, filter:`blur(${blur}px)` });
const play = (el, from, to, o) => reduce.matches
  ? el.animate([{ opacity:from.opacity }, { opacity:to.opacity }], { duration:120, fill:o.fill })
  : el.animate([from, to], o);
const stop = el => el.getAnimations().forEach(a => a.cancel());
const open = () => trigger.getAttribute('aria-expanded') === 'true';
function setMenu(show) {
  if (show === open()) return;
  const refocus = !show && [document.body, ...menu.children].includes(document.activeElement);
  trigger.setAttribute('aria-expanded', show); stop(menu); menu.inert = !show;
  if (show) {
    menu.hidden = false;
    play(menu, away(0, .5), REST, { duration:500, easing:'cubic-bezier(.16,1,.3,1)' });
    [...menu.children].forEach((el, i) =>
      play(el, away(4), REST, { duration:180, delay:100 + i * 35, fill:'backwards' }));
    menu.firstElementChild.focus();
  } else {
    if (refocus) trigger.focus();
    play(menu, REST, away(0, .5), { duration:160, easing:'ease-in', fill:'forwards' })
      .finished.then(() => { menu.hidden = true; stop(menu); }, () => {});
  }
}
trigger.onclick = () => setMenu(!open());
menu.onclick = () => setMenu(false);
addEventListener('keydown', e => {
  if (e.key === 'Escape' || (e.key === 'Tab' && menu.contains(e.target))) setMenu(false);
});
addEventListener('click', e => { if (!e.target.closest('.anchor')) setMenu(false); });
```
