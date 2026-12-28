# layout-continuity-motion: extra detail and the undo toast code

## Detail
| Item | Value |
|---|---|
| Directional step | The progress dot updates at once, not after the slide |
| Reduced motion, CSS-driven versions | `transition: opacity 120ms linear` and drop the transform transitions |

## Snippet: delete with undo and countdown toast
Uses `list` and `flip(change, duration, easing)` from SKILL.md; this replaces its `list.onclick`.
The toast is `<div id="toast" hidden role="status"><p>Deleted</p><button id="undo">Undo</button></div>`.

```js
const OUT = 'cubic-bezier(.2,.8,.3,1)';
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let removed = null, timer = 0;
list.onclick = async e => {
  const row = e.target.closest('button')?.closest('li'); if (!row) return;
  const next = row.nextElementSibling;
  await row.animate([{ opacity:1 }, { opacity:0, transform: reduce.matches ? 'none' : 'translateX(-24px)' }],
    { duration:120, easing:'ease-in', fill:'forwards' }).finished;   // 1. row leaves
  flip(() => row.remove(), 250, OUT);                               // 2. gap closes
  removed = { row, next };
  toast.hidden = false;                                             // 3. toast rises
  toast.animate([{ opacity:0, transform: reduce.matches ? 'none' : 'translateY(12px)' },
    { opacity:1, transform:'none' }], { duration:150, easing:OUT });
  clearTimeout(timer); timer = setTimeout(() => { toast.hidden = true; removed = null; }, 5000);
};
document.getElementById('undo').onclick = () => {
  if (!removed) return;
  const { row, next } = removed; removed = null;
  flip(() => {                                                      // rows part
    list.insertBefore(row, next && next.isConnected ? next : null);
    row.getAnimations().forEach(a => a.cancel());   // cancel the exit only once the row is back in the DOM
  }, 170, OUT);
  row.animate([{ opacity:0 }, { opacity:1 }], { duration:170, easing:OUT });   // row returns
  clearTimeout(timer); toast.hidden = true;
};
```
