# number-change-motion: delta badge code

## Late delta badge

The pill arrives after the figure lands: 200 ms after a 650 ms delay, scale .6, 1.07, 1. The arrow
and sign carry the direction, so colour is not the only signal.

```html
<span id="badge" aria-hidden="true">0%</span>
<style>
  #badge { font-size:14px; padding:3px 9px; border-radius:99px; background:#e2e8f0 }
</style>
<script>
  function showBadge(up) {
    const badge = document.getElementById('badge');
    badge.textContent = up ? '\u25B2 +27%' : '\u25BC \u221221%';
    badge.getAnimations().forEach(a => a.cancel());
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) badge.animate(
      [{ opacity:0, transform:'scale(.6)' }, { opacity:1, transform:'scale(1.07)', offset:.7 }, { transform:'none' }],
      { duration:200, delay:650, fill:'backwards' });
  }
</script>
```

Include the change in the single `role="status"` announcement, not from the badge itself.
