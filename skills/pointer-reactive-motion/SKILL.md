---
name: pointer-reactive-motion
description: "Use when an element should respond continuously to the pointer or finger - magnetic buttons or letters, cursor spotlight or reveal window, 3D tilt, drag tilt, before and after wipe, rubber-band pull, avatar wave, card fan, custom cursors and trails, or \"follow the cursor\", \"tilt the card\". For press and toggle feedback use control-feedback-motion; for scroll effects use web-scroll-effects."
license: MIT
---

# pointer-reactive-motion

The pointer is a live input. Map it to a few properties (translate, rotate, a light position),
cap the result, smooth the follow and give a clean way back.

Read reference.md when building cursor effects (rings, trails, fields, water ripple) or surface
reveals (liquid blob, brush-through, particle scatter), a spotlight, an avatar wave, or fine-tuning a pattern.

## When to use
- One or a few hero controls or cards on a desktop page.
- A card grid where a soft light shows which is under the cursor.
- A dragged object that should feel weighted, or a list that hit its end.
- Overlapping avatars or stacked photos where hover picks one out.

## When to avoid
- Hover effects on touch screens: gate with fine-pointer queries.
- Dense tools, tables, forms and text being read.
- Small or destructive buttons (a magnetic "Delete" is a mis-click risk).
- More than one effect per surface.

## Steps
1. Split hit area from moving part: the wrapper catches the pointer and never transforms.
2. Gate with `@media (hover:hover) and (pointer:fine)` and the same `matchMedia` in JS; ignore
   `pointerType === 'touch'` for hover follow.
3. One `pointermove` handler; write once per `requestAnimationFrame`.
4. Normalise to -1..1 from the centre, multiply by the limit, clamp.
5. Write CSS custom properties; let CSS render.
6. Short transition (120 ms) for follow, longer for release, switched by an `.on` class.
7. Release on leave, window blur and scroll.
8. Keyboard focus gets a static highlight.
9. Drags use `pointerdown` and `setPointerCapture`, work on touch, set `touch-action`, and have a
   non-drag alternative.

## Timing and easing values
Estimates. Follow lag 120 ms and release 300 ms, both `cubic-bezier(.2,.8,.3,1)` (defaults).

| Pattern | Mapping and limit | Motion |
|---|---|---|
| Magnetic button | Offset from centre to `translate`, max 10 px | Soft lag; returns in 300 ms, no overshoot |
| Magnetic letters | Letters near the pointer are pushed away, rotate and tint | Spring back 300 to 500 ms |
| Chevron nudge | Hover: `translateX(13px) scale(.85,1.2)` | 200 ms ease-out both ways |
| Spotlight, glare | Soft radial light, radius ~quarter card width, white low opacity | Fades in ~300 ms, tracks with no lag |
| Reveal window | Circle ~a fifth of the width shows a second layer; click grows it to full | Click grow ~450 ms ease-in |
| 3D tilt | x to `rotateY`, y to `rotateX`, 10deg (range 8 to 12) | First tilt 100 to 150 ms, then continuous |
| Drag tilt | `angle = clamp(vx*16, -24, 24)` deg, `vx` px/ms; pivot near the grab point | `translate` no transition, `rotate` 120 ms; 0 deg in 300 ms after ~80 ms still or release |
| Before/after wipe | Drag a divider; `clip-path: inset(0 0 0 X%)` on the top layer, both layouts aligned | Follows finger; provide a range input |
| Rubber band (list) | `y = 80*.55d / (80 + .55d)` (200 px drag gives ~46 px) | Release 450 ms `linear(0, .7 25%, 1.21 50%, 1.05 72%, .98 86%, 1)` |
| Rubber band (carousel) | `over = max(0, pull-12)`; `offset = 64*over/(over+150)` | Spring back to 0 |
| Flick release | Sheet or card let go | Spring, `duration .5 s, bounce 0`, initial velocity = drag velocity |
| Avatar wave | Hovered lifts 7 px, scale 1.08; neighbours 3 px | 150 ms each way |
| Card fan | Sides `translateX(±45px) rotate(±10deg)`, front `translateY(-4px)` | 420 ms `linear(0, .6 20%, 1.03 35%, 1.17 52%, 1.09 68%, 1.01 85%, 1)`; close 250 ms |
| Spotlight and glare fade | | 300 ms `ease-out` |

## Small working example
Magnet and tilt. `example.html` adds spotlight, avatar wave and reveal window.

```html
<!doctype html>
<meta charset="utf-8">
<style>
  .zone { display:inline-grid; place-items:center; width:220px; height:140px; perspective:700px; }
  .move { padding:24px; border:0; border-radius:14px; background:#1f3a36; color:#fff;
          transform:translate(var(--tx,0px), var(--ty,0px)) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));
          transition:transform 300ms cubic-bezier(.2,.8,.3,1); }
  .on .move { transition-duration:120ms; }
  .move:focus-visible { outline:3px solid #c2553a; outline-offset:3px; }
  @media (prefers-reduced-motion: reduce) { .move { transform:none; transition:none; } .move:hover { outline:3px solid #c2553a; } }
</style>
<div class="zone" data-fx="magnet"><button class="move">Start a draft</button></div>
<div class="zone" data-fx="tilt"><button class="move">Sample card</button></div>
<script>
  const fine = matchMedia('(hover: hover) and (pointer: fine)'), reduce = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.zone').forEach(zone => {
    let frame = 0, ev;
    const release = () => { cancelAnimationFrame(frame); frame = 0; zone.classList.remove('on'); zone.removeAttribute('style'); };
    zone.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch' || !fine.matches || reduce.matches) return;
      ev = e;
      frame ||= requestAnimationFrame(() => {
        frame = 0; zone.classList.add('on');
        const r = zone.getBoundingClientRect();
        const x = (ev.clientX - r.left) / r.width * 2 - 1, y = (ev.clientY - r.top) / r.height * 2 - 1;
        const k = 10 / Math.max(1, Math.hypot(x, y));
        const vars = zone.dataset.fx === 'magnet' ? { '--tx': x * k + 'px', '--ty': y * k + 'px' }
                                                  : { '--ry': x * 10 + 'deg', '--rx': -y * 10 + 'deg' };
        for (const n in vars) zone.style.setProperty(n, vars[n]);
      });
    });
    zone.addEventListener('pointerleave', release);
    addEventListener('blur', release);
    addEventListener('scroll', release, { passive: true });
  });
</script>
```

## Reduced motion
No follow, tilt, lift, fan spread or overshoot. Hover and focus give a static ring, brighter
border or centred light. Drags keep the object under the finger without tilt; rubber band returns
in ~150 ms without bounce or stops at the limit. Content revealed on hover still appears.

## Common mistakes
- Transforming the element that catches the pointer: it flickers and its rect changes.
- One listener per card without frame batching, or a style write per `pointermove`.
- No cap: travel above ~10 px or a large tilt makes the target hard to hit.
- No release on blur or scroll, leaving a card stuck at an angle.
- One long transition for both follow and release.
- Animating `background-position`, `left` or `top` for the light: translate a gradient layer.
- Overshoot on magnet or tilt release; spring belongs to fan, rubber band and flicks.
- Linear resistance past a limit, or a dead stop.
- Release that restarts from zero speed (`easeInOut`) after a flick.
- Information only on hover: touch and keyboard users never see it.

Sources: frame studies of reels 2, 5, 16, 35, 53, 88, 93, 96.
