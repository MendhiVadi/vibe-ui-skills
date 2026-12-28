---
name: surface-textures
description: "Use when a UI looks flat, plain or generic and a surface needs a background or material - grain, noise, gradients, frosted or fluted glass, paper, print, halftone, grids, patterns, foil or contour lines, built in CSS and inline SVG. Use it when the user says \"it looks flat\", \"add some texture\", \"the background is boring\", \"grainy gradient\", \"glassmorphism\", \"paper feel\", \"blueprint background\", \"dot pattern\", \"riso look\", \"holographic card\", \"noise overlay\" or \"give this section a background\". For choosing the colours use colour-palettes; for a rule-by-rule pass use ui-craft-checklist; for film grain and motion on landing pages use web-scroll-effects."
license: MIT
---

# surface-textures

A flat fill says nothing about the product. A texture makes the surface a material: paper,
cloth, glass, ink, a drawing sheet. Put the material behind big type or opaque cards, never
bare behind small body text. That was the pattern across the reel samples.

Source: reels 80, 75, 67, 70, 76, 60, 41, 52, 53 and 36, and `references/textures.md`. Reel colours
were measured from frames and are approximate. Reel build recipes are the note taker's
suggestions, not shown code. Research recipes are untested descriptions, except the ten
textures rebuilt and rendered in `example.html` (marked * below).

## When to use
- A page, hero, card, empty state or footer looks like an untouched template.
- The product has a material world: print, craft, maps, engineering, fashion, water, night.
- A gradient bands or looks plastic. A little grain fixes both.

## When to avoid
- Dense work surfaces: tables, code editors, dashboards read all day. Keep them flat.
- Behind paragraphs, form fields or small labels without an opaque or strong scrim.
- When a photo or illustration already carries the screen.
- When you cannot say why this material suits this product.

## Texture families
Grouped by how they are built. Reel names come first. Members are separated by semicolons.

| Family | Members | Core mechanism and values | UI job |
|---|---|---|---|
| 1. Noise and grain | Speckled graphite; Grass texture; Stippled gradients; Film grain*; Linen and plaster; Stippling | `feTurbulence` `fractalNoise`, `baseFrequency` .8 to .9, `numOctaves` 3, `saturate 0`, blended. Specks: 1.2 then `discrete` `0 0 0 0 0 0 1`. Grass: `.6 .9`. Stipple: .5 to 1.1, then threshold. | Take the plastic look off fills and gradients; dark base |
| 2. Dots, halftone, dither | Halftone* (reel also "Halftone dots"); Dithered images; Square-dot grids | `radial-gradient(circle, ink 35%, transparent 36%)` at 4 to 8 px, rotated 15 to 45 deg, masked to fade. Dither: 4x4 Bayer on a canvas, `image-rendering: pixelated`. Squares: SVG `<pattern>` 9 px with 3 px squares. | Image treatment, shadows made of dots, status strips |
| 3. Lines, grids, ledger, blueprint | Blueprint grids* (cyanotype); Cutting mat; Op-art rings; Ledger and graph paper; Twill; Moire; Column hairlines; Barcode and grid rules; Neon floor grid; Sunburst wedges | `repeating-linear-gradient` or sized `linear-gradient`. Blueprint `#1A3A7E`, white .07 every 12 px, .16 every 60 px. Mat `#076252`, 10 px at 8%, 50 px at 18%. Rings: `repeating-radial-gradient` 10 on, 12 off, warped. | Technical pages, tables, forms, empty states |
| 4. Glass | Fluted glass; Frosted glass*; Liquid glass | Colour behind, then `backdrop-filter: blur(6px)` to `blur(20px)` with a 25 to 55% tint. Flutes: ribs about 14 px, `feDisplacementMap` scale 20 to 40. Liquid: displacement map via `backdrop-filter: url()` (Chromium only). | Sticky headers, sheets, hero panels over colour |
| 5. Gradients | Thermal gradients; Grainy gradient*; Aurora curtain; Hot blur bloom; Deep water glow; Pastel haze; Cold haze; Long exposure rings | 3 to 4 big `radial-gradient` blobs (or `blur(60px)`), then grain .12 to .35 `overlay`. Thermal rings: `#FDF6D8 0 6%, #DBA5BA 12%, #CE4964 18%, #F4531E 22%` on violet. | Hero, onboarding, album or event art |
| 6. Print | Risograph misregistration*; Duotone; Duotone halftone; Letterpress; Carbon copy; Thermal receipt; Photocopy grain; Flat colour blocks over a photo | Ink layers with `mix-blend-mode: multiply`, second one offset 2 to 9 px, pinholes from a noise `mask`. Duotone: grayscale then `screen` for dark ink, `multiply` for light. Letterpress: `text-shadow 0 1px 0` white, `0 -1px 0` dark. | Posters, editorial, receipts, tickets |
| 7. Material relief | Felt texture; Paper texture; Crumpled paper; Plaster relief; Washi; Paper fibre*; Brushed metal; Anodised aluminium; Hammered copper; Verdigris; Encaustic wax; E-ink; Torn edge; Perforated stamp paper; Gilt and parchment | Noise into `feDiffuseLighting` or `feSpecularLighting` (crease: freq .012, `surfaceScale` 4, azimuth 45, elevation 55). Fibres: `turbulence` `.015 .4`. Brushed: `.002 .9`. Felt: grain .35 `soft-light` plus .015 mottling. | Cards, sheets, reading mode, premium controls |
| 8. Optical | Lens distortion; Iridescent shapes; Holographic foil*; Thin film; Chromatic aberration; CRT scanlines; VHS noise; Pixel sorting; Datamosh; Liquid chrome | Rainbow `repeating-linear-gradient` with `color-dodge` or `screen` plus sparkle dots. Aberration: offsets under 3 px on text. Scanlines: 2 px period, 25% black. Lens: channels scaled 1.000, 1.006, 1.012. | Premium cards, badges, hover and error states |
| 9. Generative | Contour lines*; Water ripples (caustics); Cloud sky; Black smoke; Suminagashi; Reaction-diffusion; Voronoi; Flow field; Truchet; Guilloche; Penrose; Liquid swirl stripes | Inline SVG paths, or `feTurbulence` + `feComponentTransfer`. Contours: 1 px pale lines at 25 to 45%. Caustics: `turbulence` `.012 .018`, gamma about 4, `screen`. Smoke and cloud: noise to alpha. | Map, travel, water, certificate and hero art |
| 10. Cultural repeats | Sashiko*; Boro; Kantha; Ikat; Adinkra; Terrazzo; Seigaiha; Asanoha; Shippo; Kintsugi; Zellige; Girih; Ajrakh; Kente; Azulejo and toile; Memphis confetti; Woven textile banner; Print-on-print | SVG `<pattern>` or stacked gradients. Sashiko: dashed circles on indigo, `stroke-dasharray 6 5`. Kintsugi: jagged path with a gold gradient stroke. Check what a traditional motif means before using it. | Borders, dividers, footers, card backs |
| 11. Illustration and photo | Single-hue landscapes; Pixel mosaics; Blurred photos; Impressionist paintings; ASCII and pixels; Silk ribbon; Dappled sunlight; Blurred grain; Rainy neon; Ink sketch; Night vision; Airplane window; Renaissance paintings; Line and wash; Pen and ink; Engraving; Blue hour | Art plus a treatment: `mix-blend-mode: color` for one hue; one-ink art `multiply` on cream; `blur(24px)` with `scale(1.1)`; leaf shadows `blur(8px)` multiply .35; cards over paintings `#F3EEE4` 95%. No image files: draw it in SVG or CSS, or use a licensed photo. | Hero and footer art |

Water reflection (optical, a canvas ripple on a flipped copy of the scene): only the mirror
bends, rings fade over ~1.5 to 2 s (estimate); keep the real headline as still DOM text.

### Niche material recipes
Seen as still art (reel 60). Builds are the note taker's suggestions; hex is measured, approximate.

| Material | Build | Sample hex |
|---|---|---|
| Wasp nest | hex or voronoi shapes, `grayscale(1) contrast(1.2)`, `multiply` on cream | #B2A99B #302A23; honey #AD834B |
| Velvet | one hue, SVG pattern, two offset inset shadows for emboss, faint grain | #4B1625 #3B0B19; #8E1C48 |
| Foam bubbles | irregular circles, blur plus alpha threshold to merge, stroke only | #235C6C #BBCACC; #2955A7 #9CBCFB |
| Grass | `feTurbulence` `.01 .4` into `feDisplacementMap`; 8 to 12 point stars over it | #567A2B #D5DC89 |
| Bread | crust or crumb photo, cream irregular ovals, noise mask, `multiply` | #E8BA8A #C3855A #914B24 #5D2712 |
| Reeded or pebbled glass | 8 px rib gradient over a blurred photo; pebbled: freq ~.08, scale ~12 | #888C5C #031826 #CAC3B2 |
| Metal foil | many-stop grey `conic-gradient`, turbulence `.005 .8`, specular lettering | #C7B9BC #827A7E #302C30 |
| Ripped cardboard | rib gradient, ragged `clip-path` edge, shadow `0 2px 4px` per layer | #B0805B #996D4B #4D3527 |
| Skin | photo, debossed mark (inner dark shadow plus light lower edge) | #A0786A #6F473A |

### Gradient recipes
Three colours each: one very dark or very pale field, one saturated mid, one light. Hex below is
printed on screen (reel 52); the CSS stop positions are a rebuild. Add grain at ~.25
`overlay` (estimate) and keep one clear focal point.

| Recipe | Printed hex | CSS |
|---|---|---|
| Space age horizon glow | #8CEAEF #2E4AD1 #090D16 | `radial-gradient(160% 60% at 50% 110%, transparent 62%, #8CEAEF 64%, #2E4AD1 68%, transparent 80%)` on #090D16 |
| Neo-Swiss diagonal sweep | #CFF367 #D72F92 #04321E | `linear-gradient(160deg, #04321E 0 35%, #D72F92 62%, #F7C6DA 80%, #CFF367 92%)` |
| Ethereal mist | #CBEAFB #703DC6 #16112B | `linear-gradient(#16112B 30%, #703DC6 60%, #16112B)`; duotone photo tinted #CBEAFB, `screen` |
| Offset aura | #F7D37B #CF386D #3D1C4F | `radial-gradient(ellipse 90% 80% at 85% 62%, #3D1C4F 0 25%, #CF386D 45%, #F07040 55%, #F7D37B 63%, transparent 72%)` on #DADAD8 |

(The blend pink #F7C6DA, orange #F07040 and paper #DADAD8 are not printed swatches.)

## Animated backgrounds
Twenty moving backdrops seen in a catalogue reel (reel 41). Motion was judged from a few
frames and the build ideas are suggestions, not the library's code.

| Mechanism | Names |
|---|---|
| Shader or noise fields | Iridescence; Lightning; Holo Mosaic; Topography; Orb |
| Animated CSS gradients, blurred shapes, masks | Gradient Blinds; Soft Aurora; Radar (sweep ~60 deg/s); Grainient; Prism; Light Rays |
| Canvas or 3D particles and lines | Hyperspeed; Antigravity; Ballpit; Lightfall; Pixel Snow; Particles |
| Grids of DOM cells or glyphs | Grid Motion; Letter Glitch (~5% of cells every 50 to 100 ms); Magnet Lines |

- Quieter behind a title (a suggestion): Gradient Blinds, Antigravity, Radar, Grainient, Light Rays,
  Topography, Particles, Orb. Scrim Iridescence, Grid Motion, Lightning, Letter Glitch, Holo Mosaic.
- Run the loop only while the element is on screen and the tab is visible (`IntersectionObserver`,
  `visibilitychange`). Under reduced motion, draw one still frame and hold it.

## Picking a texture
By surface:
- Page background: fine grain, paper fibre or a faint grid. Quietest choice.
- Hero: grainy gradient, contours, halftone or risograph art. This is where it can be loud.
- Card: flat or near flat. Foil or a material only on the one card that matters.
- Button: letterpress or a sheen. No patterns on small buttons.
- Empty state: ledger lines, sashiko border, a one-ink drawing.
- Footer: one-ink line art, seigaiha-style bands, a horizon illustration.
- Dark mode base: flat near-black with grain at low strength, or speckled graphite.

By mood: craft and food = felt, riso, paper; engineering and maps = blueprint, contours;
editorial = halftone, letterpress, duotone; calm and wellness = grainy gradient, water,
washi; premium = foil, brushed metal, kintsugi; night and music = thermal, aurora, neon.

Dark surfaces get LIGHTER as they rise; do not just flip the light theme. Measured ladder
(reel 36, approximate): page #000000, card #1B1A1D, sheet #39383B, button on the sheet
#474649. A 1 px light top edge plus a soft drop shadow helps a raised layer read.

Rule: one texture family per screen, plus at most one accent texture on one element.

## Steps
1. Layer in this order: flat base colour, texture layer, scrim or card, content. Give the
   wrapper `isolation: isolate` so blend modes do not leak into the page.
2. Put the texture in its own `aria-hidden` element or pseudo-element with
   `pointer-events: none`, and drive one `opacity` variable for strength.
3. Keep the base colour set, so the screen still works if the SVG or blend fails.
4. Keep text contrast at 4.5:1 (3:1 for large text), measured over the busiest area, not the
   base: the darkest ink on light themes, the brightest on dark. Screenshot and sample it.
5. If it fails, lower strength, mask the texture away from the text, or add a scrim
   (the example uses the base colour at 82 to 90%).
6. Make noise a fixed-size tile (200 to 240 px, `stitchTiles="stitch"`) used as a
   background image. Do not run a live filter over a full page.
7. Add the contrast, forced-colors and motion fallbacks, then check on a real phone.

## Reference values
| What | Range |
|---|---|
| Grain `baseFrequency` | fine .8 to 1.4; medium .5 to .7; mottling .01 to .02; warps .004 to .008 |
| Dot pitch | 4 to 8 px; duotone 7 px and 9 px |
| Line pitch | scanlines 2 to 4 px; minor grid 10 to 24 px; major grid 50 to 120 px; ledger 20 to 24 px |
| Glass blur | strips 6 px; widgets 12 px; panels 16 to 20 px; colour blobs 60 px; photos 24 px |
| Opacity under text (a default, confirm by measuring) | grain .06 to .15; grid lines .07 to .16 |
| Opacity with no small text on it | grain .25 to .35; contour lines .25 to .45 |
| Crossfade between textures | not from the reels (they hard cut); 150 ms is a sensible default |

## Small working example
Grain over a blueprint grid, with a scrim card. Save as `.html`.

```html
<!doctype html>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  body { margin:0; font:15px/1.5 system-ui, sans-serif; }
  .surface {
    --base:#183a7e; --s:.6;
    position:relative; isolation:isolate; min-height:100vh;
    display:grid; place-items:center; background:var(--base); color:#f2f6ff;
  }
  .ink {
    position:absolute; inset:0; z-index:-1; opacity:var(--s); pointer-events:none;
    background:
      linear-gradient(rgb(255 255 255/.3) 1px, transparent 1px) 0 0 / 60px 60px,
      linear-gradient(90deg, rgb(255 255 255/.3) 1px, transparent 1px) 0 0 / 60px 60px,
      linear-gradient(rgb(255 255 255/.14) 1px, transparent 1px) 0 0 / 12px 12px,
      linear-gradient(90deg, rgb(255 255 255/.14) 1px, transparent 1px) 0 0 / 12px 12px;
  }
  .ink::after {                      /* grain: one 240px tile, repeated */
    content:""; position:absolute; inset:0; mix-blend-mode:overlay; opacity:.35;
    background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  }
  .card {
    width:min(360px, 90%); box-sizing:border-box; padding:24px; border-radius:14px;
    background:color-mix(in srgb, var(--base) 82%, transparent);
    border:1px solid rgb(255 255 255/.25);
  }
  h1 { margin:0 0 8px; font-size:24px; }
  button {
    font:inherit; padding:8px 14px; border-radius:8px; cursor:pointer;
    border:1px solid #f2f6ff; background:#f2f6ff; color:var(--base);
  }
  button:focus-visible, input:focus-visible { outline:3px solid #ffd45c; outline-offset:2px; }
  label { display:block; margin-top:14px; }
  label input { vertical-align:middle; }
  @media (prefers-contrast: more), (forced-colors: active) {
    .ink { display:none; }
    .card { background:var(--base); }
  }
</style>
<main class="surface">
  <div class="ink" aria-hidden="true"></div>
  <section class="card">
    <h1>Site survey</h1>
    <p>Three drawings are ready for review before Friday.</p>
    <button type="button" aria-pressed="true">Texture on</button>
    <label>Strength <input type="range" min="0" max="100" value="60"></label>
  </section>
</main>
<script>
  const button = document.querySelector('button'), ink = document.querySelector('.ink');
  button.onclick = () => {
    const on = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', on);
    button.textContent = on ? 'Texture on' : 'Texture off';
    ink.hidden = !on;
  };
  document.querySelector('input').oninput = e =>
    document.querySelector('.surface').style.setProperty('--s', e.target.value / 100);
</script>
```

## Accessibility and performance
- `prefers-contrast: more` and `forced-colors: active`: remove the texture, make panels solid.
- `prefers-reduced-motion: reduce`: stop animated grain, flicker, drifting blobs and foil
  tracking. Change texture without a crossfade. Never flicker the whole surface.
- Do not animate `baseFrequency` or `seed` on large areas. To move grain, translate an
  oversized tile in `steps()`.
- `backdrop-filter` is costly when large or stacked. Use few, small glass areas, include
  `-webkit-backdrop-filter`, and give an opaque fallback with `@supports`.
- `feDisplacementMap` and lighting filters on big elements are slow to repaint. Keep them
  static, or bake the result into one tile.
- Test blend modes and `filter: contrast()` tricks in Safari as well as Chromium.

## Common mistakes
- Measuring contrast against the base colour only. Grid crossings and dot clusters are darker
  or brighter than any single ink value.
- Grain so strong it reads as a dirty screen or a compression fault.
- Three textures on one screen (grain, glass and foil) with no idea behind any.
- Glass over a flat colour. There is nothing to refract, so it is just a pale box.
- A tile with visible seams: missing `stitchTiles`, or a shape cut at the tile edge.
- Leaving `#` and `%` unencoded in an SVG data URI, which silently drops the texture.
- `mix-blend-mode` without `isolation: isolate`, so the texture blends with things behind it.
- Using a traditional or cultural motif as wallpaper without knowing what it means.
- Copying a reel screen's brand, artwork or photo. Copy the technique only.
