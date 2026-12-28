# form-feedback-motion: success tick and timed scroll code

## Field success tick

Tick fades in over 200 ms; the green border follows 100 ms later (the gap is a default). Toggle
`ok` on the wrapper.

```html
<div id="field" class="ok">
  <label for="tel">Phone (10 digits) <span class="tick" aria-hidden="true">&#10003;</span></label>
  <input id="tel" inputmode="numeric">
</div>
<style>
  .ok input { border-color:#2f7a32; transition:border-color 200ms linear 100ms }
  .tick { color:#2f7a32; opacity:0; transition:opacity 200ms linear }
  .ok .tick { opacity:1 }
  @media (prefers-reduced-motion:reduce) { .ok input, .tick { transition-duration:120ms } }
</style>
```

## Timed scroll to the first error

`behavior:'smooth'` leaves the speed to the browser. This takes 450 ms, ease-in-out, lands the field
mid-card, then focuses it. `box` is the scrolling element and must be positioned.

```js
function goTo(box, field, input) {
  const from = box.scrollTop, t0 = performance.now();
  const to = Math.max(0, Math.min(field.offsetTop - box.clientHeight / 2 + 30, box.scrollHeight - box.clientHeight));
  const arrive = () => input.focus({ preventScroll:true });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { box.scrollTop = to; return arrive(); }
  requestAnimationFrame(function step(now) {
    const p = Math.min(1, Math.max(0, (now - t0) / 450));
    box.scrollTop = from + (to - from) * (p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
    p < 1 ? requestAnimationFrame(step) : arrive();
  });
}
```
