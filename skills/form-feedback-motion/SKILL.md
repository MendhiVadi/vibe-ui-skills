---
name: form-feedback-motion
description: "Use when a form has to tell the user what is wrong and what happened, with motion - submit buttons, inline validation errors, checkout, sign-up or booking forms, field success ticks, and button loading to success states. Use it when the user says \"the button is greyed out\", \"disabled submit button\", \"nothing happens when I click submit\", \"scroll to the first error\", \"focus the invalid field\", \"animate the error message\", \"show a green check on the field\", \"add a loading then success button\" or \"the form gives no feedback\". For drawing the tick use icon-state-motion."
license: MIT
---

# form-feedback-motion

A grey, disabled submit button gives no reason. Keep it enabled. On press, scroll to the first
invalid field, focus it, and rewrite its error so it says how to fix it ("2 digits missing", not
"Invalid phone"). Tick each field as it is fixed, then turn the button into loading and then
success. Each piece of motion answers one question: did it register, where is the problem, is it
fixed, is it done.

Source: frame study of screen-recorded reels (reel08,
plus the focus ring item of reel09 and the `:focus-visible` point of reel02). Values are
estimates measured from frames. The working file is `example.html` in this folder.

## When to use
- Any form where submit can fail: checkout, sign-up, booking, settings.
- A submit button that is disabled until the form is valid.
- Forms taller than the screen, where the bad field can be out of view.
- Fields with a known shape (phone, card number, code) where you can count what is missing.

## When to avoid
- One-field forms such as search: the error is already in view, so skip the scroll and badge.
- Actions that are truly unavailable (no permission, sold out): say why in text next to the control.
- Errors on every keystroke before the first submit or blur. It scolds people mid-typing.
- A focus ring that visibly travels between controls. The reel uses it to explain; real focus jumps.

## Patterns and measured values (estimates)

| Pattern | What moves | Timing and easing |
|---|---|---|
| Enabled submit, scroll to first error | Button stays pressable. A "1 field to fix" pill appears, the form scrolls until the bad field sits mid-card, then focus ring and caret. | Scroll ~450 ms, ease-in-out. Ring ~100 ms after. |
| Focus ring | A 3 px accent outline with rounded corners. Never remove it; style `:focus-visible` so keyboard users get the same response as pointer users. | Instant jump between controls. |
| Inline error that rewrites | Specific message fades in, brighter and bolder than the generic one. The old one dims (later struck through in the reel). | ~200 ms fade. |
| Missing-digit slots (format hint) | Empty digit-shaped boxes grow in after the typed digits, one per missing digit. | ~200 ms, ease-out, starting ~200 ms after the message. |
| Field success check | Small green check inside the field, outline turns green, hint fades and the layout below closes up. | ~200 ms. Check first, then ring and hint together. 3 px green ring returns to thin after ~500 ms. |
| Button loading to success | Label swaps to spinner plus "Placing..", then green with check and "Done". Compact centred button narrows slightly. | Label and colour ~150 ms, crossfade with a short blur. Loading was ~300 ms in the demo. |
| Tap ripple | Thin ring grows from the tap point and fades. | ~90 px across, ~350 ms, fast then slow. |

## Steps
1. Delete the `disabled` attribute tied to validity. A disabled button cannot take keyboard focus,
   so Tab skips it. When it turns from grey to on, crossfade fill and label in ~200 ms.
2. Put `novalidate` on the form and validate in the submit handler. Give each rule a message that
   says what to do, with the count or an example.
3. On failure: show every error, set `aria-invalid`, link each message with `aria-describedby`,
   then scroll to the first bad field and focus it with `preventScroll:true`.
4. After the first submit, re-check on `input` so the message updates and the tick lands at once.
5. On success: set a busy flag (and `aria-disabled`, not `disabled`, so focus stays), show the
   spinner for as long as the real request runs, then "Done". Ignore repeat presses while busy.
6. Announce the error count and the result in a `role="status"` region.
7. Handle server errors too: return the button to idle and use the same scroll and focus path.

## Timing and easing values
- Scroll to error: ~450 ms, ease-in-out. Ring fade in: ~100 ms after arrival.
- Error message in or rewrite: ~200 ms, `ease-out`.
- Digit slots: ~200 ms, `cubic-bezier(.2,.8,.3,1)`, delay ~200 ms.
- Success check and hint removal: ~200 ms. Ring and hint start after the check (~100 ms is a
  default; the gap was not measured). Green ring holds ~500 ms.
- Sibling shift when a message closes: 200 ms (default; duration not measured).
- Button label and colour: ~150 ms. Enabled colour fade: ~200 ms, linear.
- Ripple: ~350 ms, `cubic-bezier(.2,.8,.3,1)`, to ~90 px.
- "?" or status dot pop, if you flag fields: ~150 ms each, no overshoot.

## Small working example

Scroll to error, rewrite, tick, loading and success. Save as `.html`.

```html
<!doctype html>
<meta charset="utf-8">
<style>
  body { font:500 14px system-ui; display:grid; place-items:center; min-height:100vh; margin:0; }
  form { position:relative; width:300px; height:200px; overflow-y:auto; padding:16px; border:1px solid #ccc; border-radius:14px; }
  input { width:100%; box-sizing:border-box; height:42px; margin-top:4px; padding:0 10px; border:1px solid #bbb; border-radius:9px; }
  :focus-visible { outline:3px solid #0d6b6b; outline-offset:1px; }
  .bad input { border-color:#a8341f; }
  .ok input { border-color:#2f7a32; transition:border-color 200ms linear 100ms; }
  p { margin:5px 0 0; color:#a8341f; font-weight:700; }
  .tick { color:#2f7a32; opacity:0; transition:opacity 200ms linear; }
  .ok .tick { opacity:1; }
  button { display:block; width:200px; height:50px; margin:90px auto 0; border:0; border-radius:12px; background:#0d6b6b;
           color:#fff; font:700 15px system-ui; transition:background-color 150ms linear; }
  button.done { background:#2f7a32; }
  @media (prefers-reduced-motion: reduce) { * { transition-duration:120ms !important; } }
</style>
<form novalidate>
  <div style="height:90px">Your order: 1 herb box</div>
  <label for="tel">Phone (10 digits) <span class="tick">&#10003;</span></label>
  <div id="field"><input id="tel" inputmode="numeric" aria-describedby="msg"><p id="msg" role="status"></p></div>
  <button id="btn">Send order</button>
</form>
<script>
  const form = document.querySelector('form'), tel = document.getElementById('tel'), btn = document.getElementById('btn');
  const field = document.getElementById('field'), msg = document.getElementById('msg'), tick = document.querySelector('.tick');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let tried = false, busy = false;

  function check() {
    const n = tel.value.replace(/\D/g, '').length, d = Math.abs(10 - n), good = d === 0;
    const text = good || !tried ? '' : !n ? 'Type your 10 digit number' : d + (d > 1 ? ' digits ' : ' digit ') + (n < 10 ? 'missing' : 'too many');
    if (text && text !== msg.textContent) msg.animate([{ opacity:0 }, { opacity:1 }], { duration:200, easing:'ease-out' });
    msg.textContent = text;
    field.className = good ? 'ok' : tried ? 'bad' : '';
    tick.parentElement.className = good ? 'ok' : '';
    tel.setAttribute('aria-invalid', String(!good && tried));
    return good;
  }

  function goTo(el) {                                  // about 450 ms ease-in-out, then focus
    const from = form.scrollTop, t0 = performance.now();
    const to = Math.max(0, Math.min(field.offsetTop - form.clientHeight / 2 + 30, form.scrollHeight - form.clientHeight));
    const arrive = () => el.focus({ preventScroll:true });
    if (reduce) { form.scrollTop = to; return arrive(); }
    requestAnimationFrame(function step(now) {
      const p = Math.min(1, Math.max(0, (now - t0) / 450));
      form.scrollTop = from + (to - from) * (p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
      p < 1 ? requestAnimationFrame(step) : arrive();
    });
  }

  tel.oninput = check;
  form.onsubmit = async e => {
    e.preventDefault();
    if (busy) return;
    tried = true;
    if (!check()) return goTo(tel);
    busy = true; btn.setAttribute('aria-disabled', 'true'); tel.readOnly = true;
    btn.textContent = 'Sending..';
    await document.body.animate([], 300).finished;     // fake request
    btn.textContent = '\u2713 Done'; btn.className = 'done';
  };
</script>
```

## Reduced motion
Under `prefers-reduced-motion: reduce` jump to the field instantly and still focus it. Drop the
ripple, slot growth, check drawing, label blur, width change and sibling glide. Stop the spinner
rotation but keep the "Sending.." label. Keep short opacity and colour fades (about 120 ms).

## Common mistakes
- Disabling submit until valid. The user cannot ask what is wrong, and Tab skips the button.
- "Invalid phone" or a red border alone. Say what to change.
- Scrolling without moving focus, or calling `focus()` first so the browser jumps before the scroll.
- Focusing before the message is in the DOM, so screen readers do not read it.
- Using `disabled` during loading. Focus drops to the page. Use `aria-disabled` and a busy flag.
- Removing the focus outline for looks.
- Faking a long spinner. Loading lasts as long as the request.
- Animating `width` on the button. Clip the background layer with `clip-path`, so the focus ring
  is not cut off.
- Colour as the only signal. Pair it with the message, the check and the label text.
