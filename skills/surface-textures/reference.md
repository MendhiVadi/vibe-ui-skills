# surface-textures reference

CSS here marked (estimate) is a rebuild from stills; no source showed code.

## Fluted (reeded) glass (estimate)
Ribs about 3.5% of the width (about 28 across a poster). Each rib shows a squeezed, offset slice with a bright edge and a soft dark edge. Filter the image layer only; type sits above, untouched. Reveal as a ~0.9 s ease-in-out left-to-right wipe behind a 2 px white line.

| Level | Build |
|---|---|
| Real refraction | WebGL or canvas: `uv.x += (fract(uv.x*28.)-.5) * 0.06`, then `smoothstep` highlight and shade per rib |
| SVG | `feImage` of a horizontal gradient tile into `feDisplacementMap xChannelSelector="R" scale="30"` |
| Look only (no refraction) | overlay `repeating-linear-gradient(90deg,#0003 0 2px,#fff2 3px,#0000 8px 11px)`, `mix-blend-mode:overlay` |

On lettering: `repeating-linear-gradient(90deg, rgb(255 255 255/.6) 0 2px, transparent 2px 6px)`.
Backdrop that suits it: `radial-gradient(120% 90% at 70% 30%, #006A7E, #004F63)`, subject `filter:drop-shadow(-8px 16px 14px #0006)`.

## Chrome and iridescent pastel (estimate)
Pale tints, a silver neutral, one mid accent and one near-black (palettes in colour-palettes).

| Treatment | CSS |
|---|---|
| Iridescent pearl | `border-radius:50%; background:radial-gradient(circle at 38% 32%,#fff 0 4%,#fff0 18%), radial-gradient(circle at 70% 75%,#ffd9b8aa,#0000 45%), conic-gradient(from 200deg,#cfe3ff,#e9d5ff,#fad2e1,#ffe6cc,#cfe3ff); box-shadow:inset -20px -24px 50px #7c6aa855, inset 10px 12px 30px #fff` |
| Polished chrome band | `linear-gradient(105deg,#f8fafc 0%,#9aa4b2 18%,#fff 27%,#475066 41%,#dfe6ef 55%,#fff 63%,#8b93a5 78%,#eef2f7)`; ring: mask it, add `filter:drop-shadow(0 18px 24px #5b4b7a33)` |
| Holographic chrome text | `background:linear-gradient(100deg,#232a45 0 45%,#b08a9e 58%,#9d8cc4 72%,#6f9fd0); -webkit-background-clip:text; background-clip:text; color:transparent` |
| Iridescent glass block | `background:linear-gradient(135deg,#bde0fe66,#fad2e166); backdrop-filter:blur(14px) saturate(160%); border:1px solid #ffffffb0; box-shadow:inset 0 0 40px #ffffff80` |
| Brushed metal | `repeating-linear-gradient(0deg,#fff2 0 1px,#0001 1px 2px), linear-gradient(90deg,#6b7280,#f3f4f6 45%,#9ca3af 70%,#4b5563)` |
| Liquid satin floor | `linear-gradient(#f4e8f4,#c7b3d8)` plus a `repeating-linear-gradient(90deg,#0000 0 40px,#fff8 55px,#0000 75px)` layer, `blur(10px)`, `screen` |

## Soft 3D pill and glossy swatch (estimate)
- Pastel pill: `border-radius:999px; background:linear-gradient(180deg, color-mix(in srgb,var(--c),#fff 12%), var(--c) 55%, color-mix(in srgb,var(--c),#000 10%)); box-shadow:inset 0 2px 2px #ffffffb3, 0 18px 40px color-mix(in srgb,var(--c) 55%,transparent)`
- Dark glossy pill: `box-shadow:inset 0 1px 0 rgb(200 185 255/.35), 0 -6px 24px rgb(0 0 0/.45)`
- Light streaks: SVG quadratic path, stroke gradient transparent, #C9B8E8, transparent, plus a `blur(8px)` copy.

## Gradient recipes (poster)
Three colours: one very dark or pale field, one saturated mid, one light. Grain ~.25 `overlay` (estimate), one focal point. Hex printed, stop positions rebuilt. Feel-based three-stop sets are in colour-palettes.

| Recipe | Hex | CSS |
|---|---|---|
| Space age horizon glow | #8CEAEF #2E4AD1 #090D16 | `radial-gradient(160% 60% at 50% 110%, transparent 62%, #8CEAEF 64%, #2E4AD1 68%, transparent 80%)` on #090D16 |
| Neo-Swiss diagonal sweep | #CFF367 #D72F92 #04321E | `linear-gradient(160deg, #04321E 0 35%, #D72F92 62%, #F7C6DA 80%, #CFF367 92%)` |
| Ethereal mist | #CBEAFB #703DC6 #16112B | `linear-gradient(#16112B 30%, #703DC6 60%, #16112B)`; duotone photo tinted #CBEAFB, `screen` |
| Offset aura | #F7D37B #CF386D #3D1C4F | `radial-gradient(ellipse 90% 80% at 85% 62%, #3D1C4F 0 25%, #CF386D 45%, #F07040 55%, #F7D37B 63%, transparent 72%)` on #DADAD8 |
| Light ribbon mesh (estimate) | #36D9C6 #0D7F7B #062A4A | `radial-gradient(60% 14% at 34% 66%, #C4F4F2, transparent 70%), radial-gradient(75% 70% at 15% 55%, #36D9C6, transparent 70%), linear-gradient(225deg, #062A4A 8%, #0D7F7B 55%, #062A4A)` with grain .35 |

## Text textures
| Effect | Build |
|---|---|
| Halftone letters | `radial-gradient(circle,#000 40%,transparent 42%) 0 0/4px 4px`, `background-clip:text`, vertical mask |
| Stripes | `repeating-linear-gradient` with `background-clip:text` |
| Chalk / fuzzy | `feTurbulence` + `feDisplacementMap` on the text (high frequency for fuzz) |
| Stamp | double red border and text, noise-threshold mask |
| Emboss | `text-shadow:-1px -1px 0 #fff, 2px 2px 3px rgb(0 0 0/.35)` |
| Misprint / overprint | two copies offset 2 to 3 px, `mix-blend-mode:multiply` |
| Contour | layered SVG `<text>` strokes of falling width, alternating colours |
| Chrome | hard-stop grey and white gradient clipped to text |

## Scrim, glass and edge values
- Scrim over a photo: `linear-gradient(180deg, rgb(10 20 15/.85), transparent)`.
- Frosted pill: `background:rgb(255 255 255/.2); backdrop-filter:blur(8px); border:1px solid rgb(255 255 255/.35); border-radius:14px`.
- Border that suits any surface: `rgb(0 0 0/.12)`.
- Fade carousel edges: `mask:linear-gradient(90deg,#0000,#000 15% 85%,#0000)`.
- White product photo on a tinted surface: `mix-blend-mode:multiply`.

## Niche materials
Builds are suggestions; hex is measured, approximate.

| Material | Build | Sample hex |
|---|---|---|
| Wasp nest | hex or voronoi shapes, `grayscale(1) contrast(1.2)`, `multiply` on cream | #B2A99B #302A23; honey #AD834B |
| Velvet | one hue, SVG pattern, two offset inset shadows, faint grain | #4B1625 #3B0B19 #8E1C48 |
| Foam bubbles | irregular circles, blur plus alpha threshold, stroke only | #235C6C #BBCACC; #2955A7 #9CBCFB |
| Grass | `feTurbulence` `.01 .4` into `feDisplacementMap`; 8 to 12 point stars over it | #567A2B #D5DC89 |
| Bread | crust or crumb photo, cream ovals, noise mask, `multiply` | #E8BA8A #C3855A #914B24 #5D2712 |
| Reeded or pebbled glass | 8 px rib gradient over a blurred photo; pebbled: freq ~.08, scale ~12 | #888C5C #031826 #CAC3B2 |
| Metal foil | many-stop grey `conic-gradient`, turbulence `.005 .8`, specular lettering | #C7B9BC #827A7E #302C30 |
| Ripped cardboard | rib gradient, ragged `clip-path`, `0 2px 4px` shadow per layer | #B0805B #996D4B #4D3527 |
| Skin | photo, debossed mark (inner dark shadow, light lower edge) | #A0786A #6F473A |
| Stone wall | #857970 plus `feTurbulence` `.004 .08` at low opacity | |

## Animated backgrounds
Build ideas are suggestions; motion was judged from few frames.

| Mechanism | Names |
|---|---|
| Shader or noise fields | Iridescence; Lightning; Holo Mosaic; Topography; Orb |
| Animated CSS gradients, blurred shapes, masks | Gradient Blinds; Soft Aurora; Radar (sweep ~60 deg/s); Grainient; Prism; Light Rays |
| Canvas or 3D particles and lines | Hyperspeed; Antigravity; Ballpit; Lightfall; Pixel Snow; Particles |
| DOM cell or glyph grids | Grid Motion; Letter Glitch (~5% of cells every 50 to 100 ms); Magnet Lines |

- Quieter behind a title: Gradient Blinds, Antigravity, Radar, Grainient, Light Rays, Topography, Particles, Orb. Scrim the rest.
- Run only while on screen and the tab is visible (`IntersectionObserver`, `visibilitychange`). Under reduced motion draw one still frame.
- Water reflection: canvas ripple on a flipped copy; only the mirror bends, rings fade over ~1.5 to 2 s (estimate); keep the headline as DOM text.

## Source notes
Family and recipe research: `references/textures.md` (untested except the textures in `example.html`).
