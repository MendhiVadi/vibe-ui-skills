---
name: ui-craft-checklist
description: "Use when building or reviewing any screen and you want a fast rule-by-rule craft pass on spacing, type, colour, buttons, forms, layout shift, mobile details, lists, tables and copy. Triggers include \"check the design\", \"design tips\", \"why does this look cheap\", \"the spacing feels off\", \"does this look AI-made\", \"give it a once-over\". For visual direction and anti-slop restyling use a visual polish guide instead."
license: MIT
---

# ui-craft-checklist

Most cheap-looking screens break a few small, checkable rules. Below are the highest-value ones.
Read `reference.md` for the full numbered list (finer points, footers, density, UX laws as rules,
libraries to name in a prompt, feature menu, design terms). Demo: `example.html`.

## When to use
- Before calling a screen done, or when asked for a design review.
- A UI looks off, cheap or generated and nobody can say why.
- Forms, checkout, settings, pricing, lists and mobile screens.

## When to avoid
- Choosing a direction, palette or typeface from scratch: `colour-palettes`, `visual-styles`.
- Where it conflicts with an established design system, the system wins.
- Motion: the motion skills, starting with `motion-vocabulary`. Empty, error and worst-case states in depth, and conversion work, are out of scope here.

## Steps
1. Screenshot at phone and desktop width.
2. Work through the groups below in order, fixing each before the next.
3. Report each failure as "where, before -> after".
4. Re-check at 320 px wide with long names, big numbers, empty data and large system text.
5. Tab through it and turn on reduced motion.

### Spacing and layout
- One scale: `4 8 12 16 24 32`, at most three sizes per screen. Small inside a group, large between.
- More space above a heading than below (`margin: 48px 0 8px`). Line edges up; keep one side gutter.
- Concentric corners: inner radius = outer radius minus the gap. Centre icons by eye (play triangle nudged right ~5% of the circle).
- Reserve space for late content; skeletons in the final layout.

### Type
- Long text left-aligned, regular weight, dark. At most about 65ch.
- Line height: headline 1.1, body 1.5 to 1.6. Body 16 px or more. Three text sizes, four at most.
- `tabular-nums` for changing or stacked numbers; `text-wrap: balance` on headings, `pretty` on body.

### Colour and surfaces
- Black and white first. One tinted grey family, one accent kept for things people can tap.
- Text on coloured blocks is a dark or light tint of that colour; check contrast in every state (placeholder, hover, disabled).
- No coloured glows or purple gradients; layered soft shadows in the background's hue, one light from above.
- Dark mode: ground `#131315`, not black on white text; nearer surfaces lighter; mute saturated colours (`#0000ff` -> `#8ab4f8`).

### Buttons and forms
- One filled button per screen, labelled with the action ("Pay $48.00", not "Submit"). Pin the main action.
- Destructive action far from Save. Dialogs name both actions. Offer undo over "Are you sure?".
- One radius family; one badge per screen at most.
- Label above each field; validate on blur; the error says how to fix it (`aria-describedby`).
- Explain disabled buttons, mark optional fields, show formats and password rules up front, set `autocomplete`.

### Mobile, lists, copy
- No sideways scroll. Keep inputs above the keyboard; respect `env(safe-area-inset-bottom)`; use `100dvh`, not `100vh`.
- Right-align table numbers; under 600 px turn tables into labelled cards. Let long names wrap; give failed avatars initials.
- Sentence case. Label icons. Human dates. Show the full price early. Cut text that does not say what the product does.

### Not AI-made
- One thin icon set, stroke matched to the text weight. No emoji as decoration.
- Real screens, names and photos, not orbs and placeholder people. A drawn app icon and a real link preview (`og:` tags).
- Balance logos by visual weight. Testimonials carry a number, photo or product, not a row of star cards.

## Timing and easing values
| Thing | Value |
|---|---|
| Launch screen | ~0.4 s logo fade, no spinner splash |
| First-open text | rise ~10 px, ~0.3 s ease-out, ~0.1 s apart (estimates) |
| First response to a tap | within 0.4 s |
| Button | `padding: 10px 20px`; label about half the height. Toast `12px 24px` |
| Touch target | at least 44 x 44 px (48 px in dense tables) |
| Row height | 56 spacious, 48 comfortable, 40 compact |
| Dark elevation | `#000000`, `#1B1A1D`, `#39383B`, `#474649` |
| Selected / focus | 3px border plus tick; `:focus-visible` 3px outline, 2px offset |

## Small working example
```html
<!doctype html>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
  body { font:400 16px/1.5 system-ui; background:#e9eef6; color:#18202e; padding:16px; }
  form { max-width:340px; margin:auto; padding:24px; border-radius:16px; background:#fff; }
  label { display:block; font-weight:600; margin-bottom:4px; }
  input { box-sizing:border-box; width:100%; font:inherit; padding:8px 12px; border:1px solid #8793a8; border-radius:8px; }
  input[aria-invalid="true"] { border:2px solid #b42318; }
  p { margin:4px 0 16px; min-height:1.5em; color:#b42318; }
  .total { display:flex; justify-content:space-between; margin:0 0 16px; font-variant-numeric:tabular-nums; }
  button { width:100%; font:600 16px system-ui; padding:12px 20px; border:0; border-radius:8px; background:#14615c; color:#fff; }
  :focus-visible { outline:3px solid #2456f5; outline-offset:2px; }
</style>
<form novalidate>
  <label for="email">Email</label>
  <input id="email" type="email" required autocomplete="email" aria-describedby="msg">
  <p id="msg" role="status"></p>
  <div class="total"><b>Total with tax</b><b>$33.48</b></div>
  <button>Start plan · $33.48</button>
</form>
<script>
  const input = document.getElementById('email'), msg = document.getElementById('msg');
  function check() {
    const ok = input.checkValidity();
    input.setAttribute('aria-invalid', String(!ok));
    msg.textContent = ok ? '' : 'Enter a full email, like name@example.com';
  }
  input.onblur = check;
  input.oninput = () => { if (input.getAttribute('aria-invalid') === 'true') check(); };
  document.querySelector('form').onsubmit = e => { e.preventDefault(); check(); };
</script>
```

## Accessibility
- Body text contrast 4.5:1 or better. Never remove the focus ring.
- Tap area larger than a small icon such as a close "x".
- Visible labels; errors and disabled reasons tied by `aria-describedby`.
- Never signal state by colour alone: add a tick, border or words.

## Common mistakes
- Fixing colour first; spacing and hierarchy errors survive any palette.
- Adding a new spacing value or grey to solve one spot.
- Making every action loud so the important one shows.
- Checking only with short names, small numbers and fast data.
- A disabled button or red border as the whole explanation.

Sources: frame studies of reels 3, 9, 12, 14, 15, 17-20, 22, 33, 36, 38, 39, 42, 44, 46, 54, 61, 67, 68, 72, 73, 82, 83, 86, 91, 94, 95.
