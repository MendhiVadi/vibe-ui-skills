# mobile-nav-motion: pattern detail and menu stagger code

All values are estimates.

## Detail for the pattern table in SKILL.md
| Pattern | Detail |
|---|---|
| Shrink on scroll | width closes toward one side; the other icons fade as it closes |
| Floating pill | inset from the screen edges; icon and label colour change with the capsule |
| Grow into menu | panel starts fast and settles softly; rows fade and rise (8 px) |
| Push-over drawer | menu rows underneath slide in from the left |

## Menu row stagger and page dim
Rows carry `style="--n:0"`, `1`, `2`. The hidden-state selector must be more specific than any
`all: unset` reset. Rows leave in 120 ms with no stagger and enter 80 ms apart.

```css
.page { transition:filter 300ms cubic-bezier(.2,.8,.3,1), opacity 300ms cubic-bezier(.2,.8,.3,1) }
.phone.menu .page { filter:blur(6px); opacity:.55 }
.bar .rows button { opacity:0; transform:translateY(8px); transition:opacity 120ms linear, transform 120ms linear }
.phone.menu .bar .rows button { opacity:1; transform:none;
  transition:opacity 260ms cubic-bezier(.2,.8,.3,1), transform 260ms cubic-bezier(.2,.8,.3,1);
  transition-delay:calc(100ms + var(--n) * 80ms) }
.phone:not(.menu) .rows { pointer-events:none }
@media (prefers-reduced-motion:reduce) {
  .bar .rows button, .phone.menu .bar .rows button { transform:none; transition:opacity 120ms linear; transition-delay:0ms } }
```
