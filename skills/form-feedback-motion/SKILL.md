---
name: form-feedback-motion
description: "Use when a form has to show what is wrong and what happened - submit buttons, inline validation errors, checkout, sign-up or booking forms, field success ticks and loading-then-success buttons. Triggers include \"greyed out submit\", \"nothing happens when I click submit\", \"scroll to the first error\", \"shake on wrong password\", \"the form gives no feedback\". For drawing the tick itself use icon-state-motion."
license: MIT
---

# form-feedback-motion

A disabled submit button gives no reason. Keep it enabled. On press, scroll to the first invalid
field, focus it and say how to fix it ("2 digits missing", not "Invalid phone"). Tick each field as
it is fixed, then turn the button into loading and then success. Working file: `example.html`.
Read reference.md when coding the field success tick or a timed scroll to the first error.

## When to use
- Any form where submit can fail: checkout, sign-up, booking, settings, log-in.
- A submit button disabled until the form is valid.
- Forms taller than the screen, where the bad field can be out of view.
- Fields with a known shape (phone, card, code) where you can count what is missing.

## When to avoid
- One-field forms such as search: the error is in view, so skip the scroll and badge.
- Truly unavailable actions (no permission, sold out): say why in text beside the control.
- Errors on every keystroke before the first submit or blur.
- A focus ring that visibly travels between controls; real focus jumps.
- General validation rules and empty or error states are out of scope here.

## Steps
1. Remove any `disabled` tied to validity (Tab skips a disabled button). If it must fade from grey
   to on, crossfade fill and label in ~200 ms, linear.
2. Put `novalidate` on the form and validate on submit. Each message says what to do, with the
   count or an example.
3. On failure: show every error, set `aria-invalid`, link messages with `aria-describedby`, then
   scroll to the first bad field and focus it with `preventScroll:true`.
4. After the first submit, re-check on `input` so messages update and the tick lands at once.
5. On success: busy flag plus `aria-disabled` (not `disabled`), spinner for as long as the real
   request runs, then "Done". Ignore repeat presses.
6. Announce the error count and the result in a `role="status"` region.
7. On server errors, return the button to idle and use the same scroll and focus path.
8. Long forms: split into steps with a segmented progress bar; keep the bottom button in place
   and relabel it "Next" (step slides: layout-continuity-motion).

## Timing and easing values
Estimates.

| Pattern | What moves | Timing and easing |
|---|---|---|
| Scroll to first error | A "1 field to fix" pill appears; form scrolls until the field sits mid-card; then ring and caret. | ~450 ms ease-in-out; ring ~100 ms after arrival. |
| Focus ring | 3 px accent outline, rounded, on `:focus-visible`; never removed. | Instant jump. |
| Inline error that rewrites | Specific message fades in, brighter and bolder; the generic one dims or is struck through. | ~200 ms ease-out. |
| Shake on wrong value | Field moves x `0, -10, 10, -6, 6, -3, 0` px; red border, pale pink fill (`#FEF5F0`), soft red ring. | 360 ms. Pair with a message; never the only signal. |
| Missing-digit slots | Empty digit boxes grow in after the typed digits. | ~200 ms `cubic-bezier(.2,.8,.3,1)`, delay ~200 ms. |
| Field success | Green check in the field, outline turns green, hint fades, layout closes up. | ~200 ms; check first, ring and hint ~100 ms later (default). 3 px ring thins after ~500 ms. |
| Button to loading to done | Spinner and "Placing..", then green with check and "Done"; a compact centred button narrows slightly. | Label and colour ~150 ms with short blur. Loading was ~300 ms in the demo. |
| Tap ripple | Thin ring grows from the tap point and fades. | To ~90 px, ~350 ms `cubic-bezier(.2,.8,.3,1)`, fast then slow. |
| Field badges ("?", dot) | Pop in. | ~150 ms each, no overshoot. |

Siblings shift up when a message closes: 200 ms (default).

## Small working example
Scroll to error, rewrite, shake, tick, loading and done. Save as `.html`.

```html
<!doctype html>
<meta charset="utf-8">
<style>
  body { font:500 14px system-ui; display:grid; place-items:center; min-height:100vh; margin:0 }
  form { position:relative; width:300px; height:200px; overflow-y:auto; padding:16px; border:1px solid #ccc; border-radius:14px }
  input { width:100%; box-sizing:border-box; height:42px; margin-top:4px; padding:0 10px; border:1px solid #bbb; border-radius:9px }
  :focus-visible { outline:3px solid #0d6b6b; outline-offset:1px }
  [aria-invalid="true"] { border-color:#a8341f; background:#fef5f0 }
  p { margin:5px 0 0; min-height:1.3em; color:#a8341f; font-weight:700 }
  button { display:block; width:200px; height:50px; margin:90px auto 0; border:0; border-radius:12px; background:#0d6b6b; color:#fff; font:700 15px system-ui; transition:background-color 150ms linear }
  button.done { background:#2f7a32 }
</style>
<form novalidate>
  <div style="height:90px">Your order: 1 herb box</div>
  <label for="tel">Phone (10 digits)</label>
  <input id="tel" inputmode="numeric" aria-describedby="msg"><p id="msg" role="status"></p>
  <button>Send order</button>
</form>
<script>
  const form = document.querySelector('form'), btn = form.querySelector('button');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let tried = false, busy = false;
  function check() {
    const n = tel.value.replace(/\D/g, '').length, d = Math.abs(10 - n);
    msg.textContent = !d ? (tried ? '\u2713 Looks good' : '') : tried ? `${d} digit${d > 1 ? 's' : ''} ${n < 10 ? 'missing' : 'too many'}` : '';
    msg.style.color = d ? '' : '#2f7a32';
    tel.setAttribute('aria-invalid', tried && d > 0);
    return !d;
  }
  tel.oninput = check;
  form.onsubmit = async e => {
    e.preventDefault();
    if (busy) return;
    tried = true;
    if (!check()) {
      tel.scrollIntoView({ block:'center', behavior: calm ? 'auto' : 'smooth' });
      tel.focus({ preventScroll:true });
      if (!calm) tel.animate({ translate:['0', '-10px', '10px', '-6px', '6px', '-3px', '0'] }, 360);
      return;
    }
    busy = true; btn.setAttribute('aria-disabled', 'true'); tel.readOnly = true; btn.textContent = 'Sending..';
    await new Promise(r => setTimeout(r, 300));          // stand-in for the request; add try/catch
    btn.textContent = '\u2713 Done'; btn.className = 'done';
  };
</script>
```

The browser sets the scroll speed here; `example.html` has the timed 450 ms version.

## Reduced motion
Jump to the field instantly and still focus it. No shake, ripple, slot growth, check drawing, label
blur, width change or sibling glide. Stop the spinner but keep "Sending..". Short opacity and colour
fades (~120 ms) are fine.

## Common mistakes
- Disabling submit until valid; the user cannot ask what is wrong.
- "Invalid phone" or a red border alone. Say what to change.
- Scrolling without moving focus, or `focus()` first so the browser jumps before the scroll.
- Focusing before the message is in the DOM, so it is not read.
- `disabled` during loading drops focus to the page.
- A faked long spinner; loading lasts as long as the request.
- Animating button `width`; clip the background layer with `clip-path` so the focus ring survives.
- Colour as the only signal; pair it with message, check and label.

Sources: frame studies of reels 2, 8, 9, 91, 96.
