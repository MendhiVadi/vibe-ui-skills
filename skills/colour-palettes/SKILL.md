---
name: colour-palettes
description: "Use when choosing or applying colour for a site, app or landing page - building a small palette, turning a tint ramp into roles, gradients, design tokens, dark mode colour or contrast checks. Triggers include \"pick a palette\", \"what colours should this be\", \"it looks like every AI site\", \"stop the purple gradient\", \"add an accent\", \"give me something bold\". For the textures colours sit on use surface-textures."
license: MIT
---

# colour-palettes

Pick a few colours on purpose, give each one a job, and apply them by role: a base, a neutral and
one accent, so the accent always means "look here". `example.html` shows palette switch, swap,
contrast table and copy tokens.

## When to use
- Starting a page or app with no brand colours, or replacing a generic look.
- A two-colour design that reads flat and needs one thing to stand out.
- Turning loose hex values or a tint ramp into role tokens, or adding a second theme.

Read `reference.md` for named palettes by mood (dark jewel, pastel and chrome, warm earthy, bright, neutral, plus historical sets) with hexes, use and a checked text pair; also for pairing patterns, role contrast targets and tint steps.

## When to avoid
- A brand system exists: use its tokens and only check contrast.
- Data charts need a categorical or sequential scale (see `dataviz`).
- Status colours (error, success, warning) stay separate from the accent.

## Steps
1. **Base** from the content or a reference (product, place, photo, object).
2. **Neutral:** an off-white or grey tinted toward the base hue. The layout must work in these two.
3. **One accent**, usually from across the wheel (deep blue + sunset orange; rose marble and oxblood + jade). Test it on the button, then repeat it in the imagery.
4. **Bold look:** a strong pair plus a third that sets the mood (black + hot pink + cyan), or two quiet colours and one clearly louder. To re-theme, keep the pair and swap only the third.
5. **Tokens:** components use role variables only, never raw hex.
6. **Contrast:** check every text/background pair, hover and disabled included.
7. **Dark mode:** remap roles and check again. Do not invert.

### From a ramp of six tints (step 1 darkest, 6 lightest)
| Role | Dark theme | Light theme |
|---|---|---|
| `--bg` | 1 | 6 |
| `--surface` | 2 | white |
| `--line` (decorative) | 3 | 5 |
| `--text` / muted | 6 / 5 | 1 / 2 |
| `--primary` | 4, or 3 if 4 has no passing label | 3, or 2 if 3 fails |
| `--accent` | borrow one from outside the ramp, or 5 | same |

Computed over 26 dark-to-light ramps: 6 on 1 is at least 8.7:1 and 5 on 1 at least 5.7:1; 6 on 2 is at least 4.4 (check it). Steps 3 and 4 vary widely (white on step 4: 1.7 to 6.9), so always test the button label in white and in step 1. Pastel ramps (every step pale) take near-black text only. With a 4 or 5 colour set: darkest and lightest are bg/text, the most saturated is primary.

### Contrast and OKLCH
- WCAG 2.x: 4.5:1 body; 3:1 large text (24 px, or 18.66 px bold) and UI parts.
- `oklch(76% c h)` keeps lightness level across hues; `hsl` at 50% does not.
- Derive: `oklch(from var(--primary) calc(l + .08) c h)`; `color-mix(in oklab, var(--text) 7%, var(--bg))`.
- `linear-gradient(90deg in oklch, #2563eb, #f59e0b)` avoids the grey middle of sRGB (midpoint #df57a9, not #8d807b).
- Borders in alpha, `rgb(0 0 0 / .12)`, blend into any surface.
- Dark elevation: higher is lighter. OKLCH L about 15% page, 22% card, 30% menu (menu #2d2d33, not #141417).

## Standout palettes
| Name | Hexes (dark to light, or as printed) | Text pair, ratio |
|---|---|---|
| Midnight Slate | #111522 #1E263B #303D59 #536684 #98A9C4 #DCE3EF | #DCE3EF on #111522, 14.1 |
| Warm Mocha | #211B1A #382A28 #60433D #916B60 #C1A094 #E8D8CE | #E8D8CE on #211B1A, 12.2 |
| Cherry Cola | #2B010B #540012 #8F001A #D4193C #FF6B7A #FFE7EA | #FFE7EA on #2B010B, 16.1; white on #D4193C, 5.2 |
| Forest & Olive | #17251F #344B3A #65745A #A6A078 #D6C99A #F1EBDD | #F1EBDD on #17251F, 13.4; #17251F on #A6A078, 6.0 |
| Chrome Storm | #101316 #282D32 #505961 #858F99 #C1CAD2 #F1F4F6 | #F1F4F6 on #101316, 16.9 |
| Midnight Gold | #0B132B #1C2541 #C9A227 #F5F0E1 | #F5F0E1 on #0B132B, 16.1 |
| Baby Chrome | #BDE0FE #D4D4D8 #FAD2E1 #FFFFFF #334155 | #334155 on #FFFFFF, 10.4 |
| Neon Night | #0D0D0D #00F5D4 #F15BB5 #FEE440 | #FEE440 on #0D0D0D, 15.2 |

## Gradients
Linear two-stop for cards, radial for one glow, mesh (layered radials) for hero art. Three stops: light, mid, deep or saturated; arrange card and page from the same set. Geometry is estimated.

| Name, feel | Stops | Build |
|---|---|---|
| Warm | #FFC6A8 #FF7B6B #C13B1E | `radial-gradient(130% 75% at 50% -8%, #C13B1E 0 12%, #FF7B6B 34%, #FFC6A8 60%, #FBF1E6 92%)` |
| Trustworthy | #36D9C6 #0D7F7B #062A4A | `radial-gradient(75% 70% at 15% 55%, #36D9C6, transparent 70%), linear-gradient(225deg, #062A4A 8%, #0D7F7B 55%, #062A4A)` |
| Expensive | #E6D8C8 #A89A8C #3A3732 | `radial-gradient(95% 80% at 65% 0%, #FAF1E4 0 8%, #E6D8C8 28%, #A89A8C 55%, #3A3732 90%)` |
| Futuristic | #6FC8FF #C9A6FF #2861FF | `radial-gradient(70% 45% at 15% 10%, #E5F7FC 30%, transparent 75%), radial-gradient(60% 55% at 100% 0%, #C9A6FF 35%, transparent 75%), radial-gradient(90% 40% at 0% 55%, #6FC8FF, transparent 75%), #2861FF` |

Two-stop `linear-gradient(90deg, A, B)`: #391118 #990E17 (white text, min 8.6); #9CB9E8 #FCC2C8 (#111 text, min 9.5); #4AC783 #E7D555 (#111, min 8.8); #133E57 #B8D1C5 and #D5D1CE #A44F66 (no single text colour passes across: scrim or keep text to one end).
On the three-stop sets no one text colour passes on every stop: place type over one zone (dark on peach or cream, white on navy or charcoal) and measure there.

## Timing and easing values
- Theme or palette crossfade ~150 ms ease (estimate).
- Larger accent reveal (greyscale to accent) ~350 ms ease-in-out (estimate).

## Small working example
```html
<!doctype html>
<meta charset="utf-8">
<style>
  :root {
    --bg:#111522; --surface:#1E263B; --line:#303D59;
    --text:#DCE3EF; --primary:#536684; --on-primary:#fff;
  }
  [data-theme="light"] {
    --bg:#DCE3EF; --surface:#fff; --line:#98A9C4;
    --text:#111522; --primary:#303D59;
  }
  body { margin:0; padding:32px; background:var(--bg); color:var(--text); font:16px/1.5 system-ui,sans-serif; }
  body, main, button { transition:background-color 150ms ease, color 150ms ease; }
  main { max-width:360px; padding:24px; border-radius:14px; background:var(--surface); border:1px solid var(--line); }
  button { font:inherit; padding:10px 18px; border:1px solid transparent; border-radius:10px; background:var(--primary); color:var(--on-primary); }
  button:focus-visible { outline:3px solid var(--text); outline-offset:3px; }
  @media (prefers-reduced-motion: reduce) { body, main, button { transition:none; } }
</style>
<main>
  <h1>One ramp, two themes.</h1>
  <button type="button" aria-pressed="false">Light theme</button>
</main>
<script>
  const b = document.querySelector('button');
  b.onclick = () => {
    const light = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', light);
    document.documentElement.dataset.theme = light ? 'light' : '';
  };
</script>
```

## Accessibility
- Check ratios with numbers, not by eye; many printed palettes fail for small text.
- Never rely on colour alone: add text, an icon or a shape.
- `forced-colors: active`: keep real borders on buttons and cards.
- Turn off the crossfade under reduced motion.

## Common mistakes
- The default purple-to-blue gradient chosen because nothing else was.
- Two or three accents competing.
- Pure black on pure white: use tinted near-black and off-white.
- Accent used for body text.
- A cold grey on a warm base (or the reverse) that looks dirty.
- White label on a light or mid-tint button without checking.
- Dark mode made by inverting.
- Accent on the button only, with photography in an unrelated colour.

Sources: frame studies of reels 36, 43, 52, 58, 64, 71, 77, 78, 86, 100, 103, posts 97-99, 101, 102, 104.
