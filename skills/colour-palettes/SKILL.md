---
name: colour-palettes
description: "Use when choosing or applying colour for a site, app or landing page - building a small palette, picking a base, neutral and one accent, pulling colours from a reference object or photo, bold or unusual palettes, historical or cultural palettes, design tokens, dark mode colour, or contrast checks. Use it when the user says \"pick a palette\", \"what colours should this be\", \"it looks like every AI site\", \"stop the purple gradient\", \"add an accent\", \"make the colours pop\", \"give me something bold\" or \"something less generic\". For the textures the colours sit on use surface-textures; for a rule-by-rule pass use ui-craft-checklist."
license: MIT
---

# colour-palettes

Pick a few colours on purpose, give each one a job, and apply them by role. A base, a neutral
and one accent beats a default blue-purple gradient: the page gets a recognisable identity and
the accent always means "look here".

Source: reels 78, 77, 71, 64, 70, 76, 63, 62, 49, 58, 43, 36 and 52, and `references/palettes.md`. Reel hex
values are the ones PRINTED on the swatch cards (the aquarium card was read at small size, so a
digit could be off). Shares and other values measured from video frames are approximate.
Research palettes keep their own "verified" (copied from the cited source, for historical colour
books a modern digitisation) or "approximate" label. The working file is `example.html` in this
folder (palette switch, swap, contrast table, copy tokens).

## When to use
- Starting a page or app with no brand colours, or with a generic look to replace.
- A two-colour design that reads flat, grey or "ghostly" and needs one thing to stand out.
- Turning a loose set of hex values into role tokens, or adding a second theme.

## When to avoid
- A brand system already exists: use its tokens. Only check contrast.
- Data charts: they need a categorical or sequential scale, not this method (see `dataviz`).
- Status colours (error, success, warning): keep them separate from the accent.

## The method (as taught in the reels)
1. **Start with a base and a neutral.** Dusk garden: emerald + white. Night water: ink navy +
   pearl white. Storm roof: jet black + smoke grey. The layout should already work in these two.
2. **Add one accent.** Tangerine, electric coral and cherry red each go on the primary button,
   the logo mark and the icons. One accent per page.
3. **Repeat the accent in the imagery.** A sunset sky, a rim light on a water drop, a neon roof
   edge. The picture and the UI then look like one design.
4. **To make something stand out, take the accent from across the colour wheel.** Deep sea blue
   and foam white get sunset orange. Rose marble and oxblood get jade. Lemon yellow and
   charcoal, already loud, get electric lavender.
5. **Let a theme or object name the colours.** An aquarium, coloured glass, a lemonade can. The
   accent colours the hero object first, then its reflected light, the headline and the button.
6. **For a bold look, use a strong pair plus a third that sets the mood.** Black + hot pink +
   cyan; pastel lavender + pink + butter yellow; teal + crimson + cocoa brown.
7. **Build in layers and judge each one.** Ground first, then type and surfaces, then accent:
   warm beige, then mocha line art, then burgundy on one word, the leaves and the button.
8. **Two quiet colours, one loud one.** The quiet pair is background and type or image block;
   the loud one goes on a button or a few words. Sky blue + cloudy white + amber red; sapphire +
   ocean blue + neon jade. "Quiet" can still be saturated, as long as the third is clearly louder.
9. **Keep the base pair and swap only the third.** Soft black + butter cream with brass, pink or
   lime reads as hotel, bakery or gym. Put it in the same few slots: brand dot, second headline
   line, primary button, photo light, badge. Check the page in the base pair alone first.

## Roles
| Role | Covers | Share of screen | Contrast |
|---|---|---|---|
| `--bg` (base) | page ground, large fields | most of it (not stated as a number in the reels) | carries every text pair |
| `--surface` | cards, sheets, inputs | not stated in the reels | text on it 4.5:1 |
| `--text` (neutral) | headline, body, secondary button | not stated in the reels | 4.5:1 on bg and surface |
| `--primary` | main button, key mark, active state | small: see note | label 4.5:1; fill 3:1 against bg |
| `--accent` | tags, underlines, image light, one detail | small: see note | 3:1 if it conveys meaning |

Note: the reels give no 60/30/10 rule; a common rule of thumb is 60% base, 30% secondary, 10%
accent. Saturated accent share measured in one reel's heroes was about 1.1 to 4.6% (estimate).
In the object-led heroes, where the accent colours the product, it ran about 8 to 24% (estimate).
Later reels widen this: loud third colour from under 1% to about 11%, and one card at about 50%
base, 30% cream, 17% photo, under 5% accent (all by eye).
With a single accent, set `--primary` and `--accent` to the same value.

## Palette library
Letters: bg, s surface, t text, p primary, a accent, n neutral/muted. Hex is copied from the
source; where a role is missing, derive it (step 4) and do not pretend it was in the source.

| Palette | Hex in role order | Theme | Best use | Source label |
|---|---|---|---|---|
| Dusk garden | bg #0F5C45, t #FFFFFF, a #F28C28 | dark | garden, outdoor services | reel printed |
| Night water | bg #141B2D, t #F4F1EA, a #FF5A4E | dark | plumbing, water, utilities | reel printed |
| Storm roof | bg #0B0B0C, n #8A8D93, a #C8102E | dark | trades, security, automotive | reel printed |
| Aquarium glow | bg #012438, t #DBF4FC, a #F16F1B | dark | museum, events, glowing hero art | reel printed (small text) |
| Glass studio | bg #DCA997, t #5C1310, a #23B781 | light | craft, homeware, beauty | reel printed |
| Citrus can | bg #FCDA25, t #2A272C, a #954BF6 | light | drinks, snacks, youth brands | reel printed |
| Neon engraving | bg #080808, p #F51A9B, a #00B9F1 | dark | art, music, drops | reel printed |
| Autumn heritage | bg #1686A8, p #D71927, a #8B5A3C | mid | fashion editorial (add an off-white text) | reel printed |
| Coffee house | bg #B7A89A, n #E8DCC6, a #722F37 | light | coffee, food, editorial | reel printed |
| Travel scrapbook | bg #B7D8F5, p #E10600, a #FFD700 | light | travel, kids, journals (add a dark text) | reel printed |
| Sky and one red | bg #0099FF, t #FDFDFE, a #E8250E | mid | product landing | printed on card |
| Red orange punk | bg #F42902, t #FDFDFF, a #CCFF00 | mid | clubs, events | printed on card |
| Sapphire and jade | bg #0042AC, n #00D3FB, a #83FD80 | dark | voice, tech product (add a light text) | printed on card |
| Black, cream, swap | bg #18181A, t #F3E7CC, a #B08A4E or #FF4F86 or #C8FF2E | dark + cream split | hotel, bakery, gym | printed on card |
| Space age glow | bg #090D16, p #2E4AD1, a #8CEAEF | dark | gradient hero | printed on card |
| Neo-Swiss sweep | bg #04321E, p #D72F92, a #CFF367 | dark | posters, launches | printed on card |
| Ethereal mist | bg #16112B, p #703DC6, a #CBEAFB | dark | music, wellness | printed on card |
| Butter aura | bg #F7D37B, p #CF386D, a #3D1C4F | light | editorial posters | printed on card |
| Werner blues | bg #f1e9cd, s #7994b5, t #281f3f, p #657abb, a #6fb5a8 | light | editorial, science | verified |
| Werner greys and blacks | bg #f1e9cd, s #cbc8b7, t #252024, t2 #5b5c61, n #b7b5ac | light | a neutral ramp with character | verified |
| Werner bloods and earths | bg #e9c49d, s-dark #4d3635, t #3f3033, p #c76b4a, a #b5493a | either | food, craft | verified |
| Wada 125 | bg #d1b0a7, t #40456a, p #0093a5 | light | calm product UI | verified |
| Wada 126 | bg #ebd3a2, t/p #1c4286, a #e2b540 | light | warm finance, editorial | verified |
| Le Corbusier earths | bg #f8d5b0, s #e8c29e, t #47332c, p #a86a5d, a #d28b7a | light | hospitality, interiors, portfolios | verified |
| Le Corbusier 1959 | bg #fffceb, t #080f15, p #a33a29, p2 #395a8e, a #f4bd48 | light | confident brand set | verified |
| Aizome indigo ladder | bg #192236, s #264348, t #C6C2B6, p #48929B, a #044F67 | dark (light: bg #C6C2B6, t #181B26) | one-hue apps, both themes | verified |
| Chinese sky and porcelain | bg #EEF7F2, s #AED9D4, t #2B3A4F, p #2775B6, a #6C9BCA | light | quiet product UI | verified |
| Risograph zine set | t #000000, p #ff48b0, p2 #0078bf, a #ffe800, a2 #00838a, a3 #f15060 | light (add a paper bg) | poster-like marketing | verified |
| Solarized | bg #002b36, s #073642, t #93a1a1, p #268bd2, a #cb4b16 | dark (light bg #fdf6e3) | docs, dev tools | verified |
| SLSO8 dusk | bg #0d2b45, s #203c56, t #ffecd6, p #d08159, a #ffaa5e | dark | evening, ambient apps | verified |

More (55 in all, some approximate) are in `references/palettes.md`.

## Steps
1. **Base:** take it from the content or a reference (the product, the place, a photo).
2. **Neutral:** use a warm or cool off-white or grey tinted toward the base hue, not a flat grey.
3. **Accent:** choose ONE, usually from the other side of the wheel. Test it on the button first.
4. **Tokens:** define five CSS custom properties. Components use tokens only, never raw hex.
5. **Tints:** derive the rest, for example `--surface: color-mix(in oklab, var(--text) 7%, var(--bg));`
   or step OKLCH lightness: `oklch(from var(--primary) calc(l + 0.08) c h)`.
6. **Contrast:** check every text/background pair, hover and disabled states included.
7. **Dark mode:** remap roles to dark values and check again. Do not invert.

## Reference values
- Contrast (WCAG 2.x): 4.5:1 body text; 3:1 large text (24 px, or 18.66 px bold) and UI parts.
- Count: 1 base, 1 neutral, 1 accent, plus derived tints. Status colours are extra.
- Tint steps (suggested default, not from the reels): 7% surface, 16% border, 70% muted text.
- Theme or palette crossfade: ~150 ms (the reel's accent reveal was ~150 ms, estimate).
- A later accent reveal (greyscale photo and cream parts turning to the accent together) took
  ~350 ms ease-in-out (estimate), so the seen range is ~150 to ~350 ms.
- Dark elevation: higher layers are lighter. Measured, approximate: page #000000, card #1B1A1D,
  sheet #39383B, button on sheet #474649, roughly equal lightness steps.

## Small working example
```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Five tokens</title>
<style>
  :root {
    --bg: #141B2D;
    --text: #F4F1EA;
    --primary: #FF5A4E;
    --accent: #FF5A4E;
    --surface: color-mix(in oklab, var(--text) 7%, var(--bg));
    --line: color-mix(in oklab, var(--text) 16%, var(--bg));
    --on-primary: var(--bg);
  }
  [data-theme="light"] {
    --bg: #EEF7F2;
    --text: #2B3A4F;
    --primary: #2775B6;
    --accent: #6C9BCA;
    --on-primary: #fff;
  }
  body {
    margin: 0;
    padding: 32px;
    background: var(--bg);
    color: var(--text);
    font: 16px/1.5 system-ui, sans-serif;
  }
  body, .card, button {
    transition: background-color 150ms ease, color 150ms ease, border-color 150ms ease;
  }
  .card {
    max-width: 360px;
    padding: 24px;
    background: var(--surface);
    border: 1px solid var(--line);
    border-radius: 14px;
  }
  .tag {
    display: inline-block;
    padding: 2px 10px;
    border: 1px solid var(--accent);
    border-radius: 99px;
    font-size: 13px;
  }
  button {
    font: inherit;
    padding: 10px 18px;
    border-radius: 10px;
    cursor: pointer;
  }
  button:focus-visible { outline: 3px solid var(--text); outline-offset: 3px; }
  .primary {
    background: var(--primary);
    color: var(--on-primary);
    border: 1px solid var(--primary);
  }
  .secondary {
    background: transparent;
    color: var(--text);
    border: 1px solid var(--text);
  }
  @media (prefers-reduced-motion: reduce) {
    body, .card, button { transition: none; }
  }
</style>
<body>
  <main class="card">
    <span class="tag">Same-day visits</span>
    <h1>Leaks fixed before lunch.</h1>
    <p>One base, one neutral, one accent.</p>
    <button class="primary">Book a visit</button>
    <button class="secondary" id="theme" aria-pressed="false">Light theme</button>
  </main>
  <script>
    const button = document.getElementById('theme');
    button.addEventListener('click', () => {
      const light = button.getAttribute('aria-pressed') !== 'true';
      button.setAttribute('aria-pressed', light);
      document.documentElement.dataset.theme = light ? 'light' : '';
    });
  </script>
</body>
</html>
```

## Accessibility
- Check ratios with the numbers, not by eye. A printed palette is not automatically accessible:
  several pairs above fail for small text and are only safe as fills or large type.
- Never rely on colour alone: add text, an icon or a shape to errors, selection and links.
- `forced-colors: active`: keep real borders on buttons and cards so shapes survive.
- The only motion is the ~150 ms colour crossfade; turn it off under reduced motion.

## Common mistakes
- The default purple-to-blue gradient chosen because nothing else was.
- Two or three accents competing. If everything pops, nothing does.
- Pure black on pure white, or the reverse: use a tinted near-black and off-white.
- The accent used for body text. It is for actions and small highlights.
- A cold grey on a warm base (or the reverse) that looks dirty. Tint the grey toward the base.
- A white label on a light accent button. Check it; a dark label is often the one that passes.
- Dark mode made by inverting, which wrecks the accent and the imagery.
- Adding the accent to the button only and leaving photography in an unrelated colour.
