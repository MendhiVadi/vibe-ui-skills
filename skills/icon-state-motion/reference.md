# icon-state-motion: icon detail, variants and code

All values are estimates.

## Detail for the icon table in SKILL.md
| Icon | Detail |
|---|---|
| Play/pause, flip variant | instead of the path morph, the icon flips and swaps colour as it changes shape |
| Open mail | the slide speeds up, then stops |
| Charging | fill grows from a thin bar to nearly full; the bolt stays on top |
| Error | disc carries a cross; shakes right, left, right |

Secondary bits (particles, speed lines, sparkles) start 50 to 170 ms after the main move and finish
after it.

## Like burst particles
Six dots inside the `.like` button (`position:relative`), one `<i style="--a:20deg"></i>` every
60 degrees. `forwards`, not `both`, so they stay hidden during the delay.

```css
.like i { position:absolute; left:50%; top:50%; width:4px; height:4px; margin:-2px; border-radius:50%;
          background:#2f6bff; opacity:0; transform:rotate(var(--a)) translateY(-14px) }
.like.ran[aria-pressed="true"] i { animation:burst 320ms 170ms cubic-bezier(.2,.7,.3,1) forwards }
@keyframes burst {
  from { opacity:1; transform:rotate(var(--a)) translateY(-14px) scale(1) }
  to   { opacity:0; transform:rotate(var(--a)) translateY(-27px) scale(.3) } }
@media (prefers-reduced-motion:reduce) { .like i { display:none } }
```

## Ring then tick, undo tick then ring
SVG `viewBox="0 0 24 24"`: a faint `.track` circle, a `.ring` circle (`r=10`) and the `.tick` path.

```css
.done .track { stroke:#b9bec8; opacity:.5 }
.done .ring { stroke-dasharray:63; stroke-dashoffset:63; transform:rotate(-90deg); transform-origin:12px 12px }
.done .tick { stroke-dasharray:14; stroke-dashoffset:14 }
.done[aria-pressed="true"] :is(.ring,.tick) { stroke-dashoffset:0 }
.done.ran .ring { transition:stroke-dashoffset 300ms cubic-bezier(.2,.7,.3,1) 130ms }
.done.ran .tick { transition:stroke-dashoffset 130ms ease-out }
.done.ran[aria-pressed="true"] .ring { transition-delay:0ms }
.done.ran[aria-pressed="true"] .tick { transition-delay:300ms }
```
