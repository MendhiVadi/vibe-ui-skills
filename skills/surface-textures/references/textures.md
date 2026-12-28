# Niche UI textures: research notes

Compiled 28 Dec 2026 from web research (search plus page reads) in one session.

How to read this file:
- Every CSS/SVG recipe is written from scratch for this file; none is pasted from a site. Parameter values are starting points to tune by eye, they were not rendered or tested here.
- Source tags: **[read]** = page opened and read this session; **[search]** = seen only as a search-result summary; **[ref]** = a pointer for further reading that was NOT opened this session (treat the description as general knowledge).
- Palette tags: **verified** = hex values copied from the cited source this session; **approximate** = no canonical hex exists (a place, a film stock, a craft), values are my own estimate from descriptions and are not measured.
- Hex values for historical colour books (Werner, Wada, Le Corbusier, Japanese and Chinese traditional colours) come from modern digitisations by third parties, not from the original books, which predate hex. They are "verified against the cited digitisation", nothing stronger.
- Shorthand: `fT` = `feTurbulence`, `bF` = `baseFrequency`, `oct` = `numOctaves`, `r-l-g` / `r-r-g` / `r-c-g` = `repeating-linear/radial/conic-gradient`.

---

# Part A: Textures and surface treatments (55)

## A1. Print and paper (10)

**1. Risograph grain with misregistration**
Soy-ink stencil duplicator look: flat spot colours, speckled ink coverage, layers a pixel or two out of register. Riso Kagaku, Japan, 1980.
Use for: hero blocks, poster-style cards, illustration backgrounds.
CSS recipe: two flat colour layers as pseudo-elements with `mix-blend-mode: multiply`, the second offset `translate(2px,-1px)`. Grain: inline SVG `fT type=fractalNoise bF=0.9 oct=2` → `feColorMatrix` to alpha → `feComponentTransfer` discrete table `0 0 1 1` so ink has pinholes; use it as a `mask` on each colour layer at different `seed`s. Paper `#f4efe1`.
Source: https://en.wikipedia.org/wiki/Risograph [read]

**2. Halftone dot screen**
Tone made from dots that grow and shrink on a fixed grid; idea from Talbot (1852), first printed photo halftone 1869.
Use for: image overlays, section dividers, shadows that are dots instead of blur.
CSS recipe: `radial-gradient(circle, #000 0 35%, transparent 36%)` at `background-size: 8px 8px`, rotated 15-45deg on a pseudo-element. For variable dot size, put a soft `linear-gradient` under it and apply `filter: contrast(20)` to the stack (blurred dots threshold into size-varying dots); wrap in `isolation: isolate`.
Source: https://en.wikipedia.org/wiki/Halftone [read]

**3. Duotone halftone (two-ink)**
Two dot screens at different angles in two inks, overlapping into a third colour.
Use for: hero imagery, avatar treatment, feature cards.
CSS recipe: two layers of recipe 2, one in ink A at 15deg and one in ink B at 75deg, both `mix-blend-mode: multiply` on paper colour. Keep the grids different sizes (7px and 9px) to avoid a hard moire. Good pairs come from the riso inks in Part B.
Source: https://en.wikipedia.org/wiki/Halftone [read]

**4. Letterpress deboss**
Relief printing where the type bites into soft paper; the visible impression is what the modern revival prizes.
Use for: headings on paper-like cards, stamps, buttons in a light theme.
CSS recipe: text colour slightly darker than surface, `text-shadow: 0 1px 0 rgba(255,255,255,.7), 0 -1px 0 rgba(0,0,0,.18)`. For shapes: `box-shadow: inset 0 1px 2px rgba(0,0,0,.25), 0 1px 0 rgba(255,255,255,.8)`. Add paper tooth: `fT fractalNoise bF=0.8 oct=3` → `feDiffuseLighting surfaceScale=1.5` with `feDistantLight azimuth=45 elevation=60`, layer at 30% with `multiply`.
Source: https://en.wikipedia.org/wiki/Letterpress_printing [read]

**5. Carbon copy**
Smudgy blue-violet duplicate from pigment-coated transfer paper (Turri 1801, Wedgwood patent 1806): soft edges, doubled strokes, uneven pressure.
Use for: receipts, "copy" states, secondary text blocks, archive views.
CSS recipe: text `#3b3f8f` with `text-shadow: 0.5px 0.5px 0 rgba(59,63,143,.5), 0 0 1.5px rgba(59,63,143,.6)`. SVG filter on the text: `fT fractalNoise bF=0.04 oct=2` → `feDisplacementMap scale=2` for wobble, then a second `fT bF=1.2` as alpha mask at 0.75 to drop ink. Background `#eef0f4` with faint smears from two large `radial-gradient`s at 4% opacity.
Source: https://en.wikipedia.org/wiki/Carbon_paper [read]

**6. Cyanotype / blueprint**
Prussian-blue photographic print (Herschel, 1842); the dominant way to copy technical drawings until the 1940s. White line on deep blue, with uneven wash at the edges.
Use for: dark-mode base, technical or spec pages, diagrams.
CSS recipe: base `#003153`. Grid: two `r-l-g` layers (0deg and 90deg) `rgba(255,255,255,.08) 0 1px, transparent 1px 24px`, plus a major grid every 120px at .16. Wash: `radial-gradient(ellipse at 30% 20%, rgba(255,255,255,.07), transparent 60%)` and a `fT bF=0.01 oct=4` layer at 10% `soft-light` for blotchy exposure.
Source: https://en.wikipedia.org/wiki/Cyanotype [read]

**7. Thermal receipt**
Heat-darkened coated paper: slightly grey-violet black, dot-row banding, fades with light and heat.
Use for: order summaries, logs, tickets, toasts.
CSS recipe: paper `#f7f5f0`; monospace text `#2b2a33` at 85% opacity. Banding: `r-l-g(0deg, rgba(0,0,0,.035) 0 1px, transparent 1px 3px)`. Fade: `mask-image: linear-gradient(180deg, #000 70%, rgba(0,0,0,.55))` on the text layer. Torn edge: `clip-path: polygon()` zigzag or a `conic-gradient` sawtooth mask of 8px teeth at the bottom.
Source: https://en.wikipedia.org/wiki/Thermal_paper [read]

**8. Ledger and graph paper**
Accounting paper with pale green/blue rules, a red margin line and heavier fifth lines.
Use for: tables, forms, empty states, note surfaces.
CSS recipe: paper `#f3f1df`; minor rules `r-l-g(0deg, rgba(60,130,120,.22) 0 1px, transparent 1px 20px)`; every fifth rule a second layer at 100px period and .4; margin `linear-gradient(90deg, transparent 63px, rgba(200,60,60,.5) 63px 64px, transparent 64px)`. Align text with `line-height: 20px`.
Source: https://en.wikipedia.org/wiki/Graph_paper [ref]

**9. Suminagashi (floating-ink marbling)**
Japanese marbling: ink floated on plain water and stirred, giving concentric, wandering ring lines; earliest examples are 12th century. Turkish ebru is the combed, thicker cousin.
Use for: hero background, cover art, empty state, section break.
CSS recipe: `r-r-g(circle at 40% 45%, #20242c 0 1px, transparent 1px 9px)` on paper `#efe9dc`, then distort the whole layer with an SVG filter: `fT fractalNoise bF=0.006 oct=2 seed=4` → `feDisplacementMap scale=120`. Stack a second ring set from another centre at 50% opacity. Canvas gives true fluid behaviour; this is the static approximation.
Source: https://en.wikipedia.org/wiki/Paper_marbling [read]

**10. Washi**
Handmade Japanese paper from kozo, mitsumata or gampi bark; long visible fibres, soft ivory tone, closer to cloth than to office paper.
Use for: card surface, modal sheet, light theme base.
CSS recipe: base `#f2ecdf`. Fibres: `fT type=turbulence bF="0.015 0.4" oct=2` (strongly anisotropic) → `feColorMatrix` to low-alpha white and brown specks, at 25% opacity; add a second copy rotated 70deg. Fine tooth: `fT fractalNoise bF=1.1` at 8% `multiply`.
Source: https://en.wikipedia.org/wiki/Washi [read]

## A2. Fabric and craft (6)

**11. Twill: denim and herringbone**
Twill weave makes parallel diagonal ribs; denim is a warp-faced twill, herringbone reverses the diagonal in columns.
Use for: card surface, sidebar, dark base (indigo), footer.
CSS recipe: denim: base `#27405e`, `r-l-g(45deg, rgba(255,255,255,.10) 0 1px, transparent 1px 4px)` plus `r-l-g(-45deg, rgba(0,0,0,.12) 0 1px, transparent 1px 6px)`, and `fT bF=0.7` at 12% for slub. Herringbone: two `r-l-g` layers at +45 and -45deg, each clipped to alternating 24px columns with a `mask: r-l-g(90deg, #000 0 24px, transparent 24px 48px)`.
Source: https://en.wikipedia.org/wiki/Twill [read]

**12. Sashiko stitch**
Edo-period Japanese reinforcement stitching: white cotton running stitch on indigo cloth in geometric repeats (waves, bamboo, kagome).
Use for: borders, dividers, focus rings, dark cards.
CSS recipe: `border: 2px dashed #f3efe4` with indigo `#1f2f4f` fill is the cheap version. Better: an inline SVG `<pattern>` with `stroke-dasharray="7 4" stroke-linecap="round" stroke-width="1.6"` paths drawn as the repeat (crossed diagonals or arcs), used as `background-image`. Add twill from recipe 11 underneath at low contrast.
Source: https://en.wikipedia.org/wiki/Sashiko [read]

**13. Boro patchwork**
Mended and re-mended Japanese work cloth: overlapping indigo patches of different ages held by rows of stitches. From "boroboro", tattered.
Use for: bento grids, dashboards, empty states, 404 pages.
CSS recipe: a CSS grid of irregular cells in 5-6 indigo values (`#16243b` to `#5f7895`), each with `rotate(-1deg..1deg)`, a `fT bF=0.6` noise mask at different seeds, and `outline: 1.5px dashed rgba(243,239,228,.8); outline-offset: -5px` for the stitch line. Let cells overlap by 4-6px with `box-shadow: 0 1px 0 rgba(0,0,0,.4)`.
Source: https://en.wikipedia.org/wiki/Boro_(textile) [read]

**14. Kantha running stitch**
Bengali quilting of old cloth layers with dense parallel running stitches, which puckers the surface into a fine ripple.
Use for: list rows, card surfaces, soft light themes.
CSS recipe: rows of stitches: `r-l-g(90deg, #b5493a 0 6px, transparent 6px 10px)` masked by `r-l-g(0deg, #000 0 1.5px, transparent 1.5px 9px)`; offset alternate rows with a second layer shifted `5px 4.5px`. Pucker: `fT bF="0.02 0.25"` → `feDiffuseLighting surfaceScale=2`, 20% `soft-light` over cotton `#efe6d6`.
Source: https://en.wikipedia.org/wiki/Kantha [read]

**15. Ikat blur**
Resist-dyed yarn woven after dyeing, so motif edges feather along the warp because the threads never line up exactly.
Use for: hero bands, accent strips, section headers.
CSS recipe: build the motif from hard-stop `linear-gradient` diamonds or chevrons, then run an SVG filter: `fT bF="0.9 0.004" oct=1` (noise that varies fast across, slow along the threads) → `feDisplacementMap scale=22 xChannelSelector=A yChannelSelector=R` so only the vertical axis smears. Overlay `r-l-g(90deg, rgba(0,0,0,.06) 0 1px, transparent 1px 2px)` as threads.
Source: https://en.wikipedia.org/wiki/Ikat [read]

**16. Adinkra stamped cloth**
Akan (Ghana) cloth stamped with carved calabash symbols in bark dye, laid out in squares separated by comb-drawn parallel lines; grounds are undyed, red, dark brown or black.
Use for: section backgrounds, accent panels, pattern tiles.
CSS recipe: inline SVG `<pattern>` 96px with one geometric stamp glyph of your own drawing (do not reuse a symbol without checking its meaning), `fill:#1b1410` on `#b5653a`. Comb lines: `r-l-g(0deg, #1b1410 0 1.5px, transparent 1.5px 5px)` clipped to a 14px band every 96px with a mask. Uneven stamping: `fT bF=0.5` alpha mask at 0.8.
Source: https://en.wikipedia.org/wiki/Adinkra_symbols [read]

## A3. Material (8)

**17. Brushed metal**
Satin metal with a one-direction grain from abrasive belts; partial shine, fine parallel lines.
Use for: toolbars, hardware-style controls, dark cards.
CSS recipe: `fT fractalNoise bF="0.002 0.9" oct=3` (stretches noise into streaks) desaturated, over `linear-gradient(90deg, #8d9197, #c9ccd1 30%, #7f8389 55%, #b8bcc2)`. Blend `overlay` at 45%. For circular brushing use `r-c-g(from 0deg, #9a9da2 0 1deg, #c8cacd 1deg 2deg)` with a soft `conic-gradient` highlight on top.
Source: https://en.wikipedia.org/wiki/Brushed_metal [read]

**18. Anodised aluminium (dyed)**
Electrolytically grown oxide layer whose pores take dye, then get sealed: saturated colour with a soft bead-blasted sheen, no visible grain.
Use for: product cards, buttons, device mock surfaces.
CSS recipe: dye colour as base, `linear-gradient(160deg, rgba(255,255,255,.22), transparent 35%, rgba(0,0,0,.18))` for sheen, and very fine `fT fractalNoise bF=1.6 oct=1` at 10% `overlay`. Edge chamfer: `box-shadow: inset 0 0 0 1px rgba(255,255,255,.35), inset 0 0 0 2px rgba(0,0,0,.15)`.
Source: https://en.wikipedia.org/wiki/Anodizing [read]

**19. Hammered copper**
Hand-planished sheet: overlapping shallow dimples that each catch a highlight.
Use for: feature cards, badges, premium accents on dark themes.
CSS recipe: SVG filter: `fT type=turbulence bF=0.035 oct=1` → `feGaussianBlur stdDeviation=2` → `feSpecularLighting surfaceScale=6 specularConstant=1.1 specularExponent=28 lighting-color=#ffd9b0` with `feDistantLight azimuth=225 elevation=50` (it reads the alpha channel as the bump map), then `feComposite operator=arithmetic k2=1 k3=1` over base `#b87333`. Darken valleys with a `multiply` copy of the noise at 30%.
Source: https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/feSpecularLighting [read]

**20. Verdigris patina**
Green to blue-green crust of copper salts on copper, bronze and brass; patchy, with brown metal showing through.
Use for: hero background, dark accent panels, status "aged/archived".
CSS recipe: base `#6b4a2b`. Patina layer `#43b3ae` masked by `fT fractalNoise bF=0.012 oct=5 seed=7` pushed through `feComponentTransfer` (alpha table `0 0 .2 .9 1`) so it forms islands. Second finer layer `#8fd3c4` with `bF=0.08` at 40%. Streaks: `linear-gradient(180deg, transparent, rgba(67,179,174,.35))` masked with `fT bF="0.2 0.004"`.
Source: https://en.wikipedia.org/wiki/Verdigris [read]

**21. Terrazzo**
Marble, quartz, granite or glass chips in a cement or resin binder, ground flat; descends from 18th-century Venetian floors. Also a Memphis favourite.
Use for: page background, empty states, playful cards.
CSS recipe: inline SVG `<pattern>` 220px with 14-18 irregular 4-6 point `<polygon>` chips, 6-26px, in 4 colours, each given a random `rotate()`. Stack two patterns at different sizes (220px and 340px) so the repeat hides. Binder `#ece6da` with `fT bF=0.9` at 6%. A `fT`-only version: threshold `bF=0.035` noise with a discrete `feComponentTransfer` table to get blobs.
Source: https://en.wikipedia.org/wiki/Terrazzo [read]

**22. Encaustic wax**
Pigmented hot wax fused in layers, as in the Fayum mummy portraits (c. 100-300 CE): translucent depth, soft ridges, a slight bloom.
Use for: card surface, modal, illustration backdrop.
CSS recipe: 3-4 translucent `radial-gradient` colour pools at 50-70% alpha, then `fT fractalNoise bF=0.02 oct=3` → `feDiffuseLighting surfaceScale=4 diffuseConstant=1.1` with `fePointLight` above the top-left, blended `soft-light` at 60%. Finish with `linear-gradient(rgba(255,255,255,.12), transparent 40%)` for bloom.
Source: https://en.wikipedia.org/wiki/Encaustic_painting [read]

**23. Frosted glass, done properly**
Not the generic blur card: glass that also blurs content just outside its own edge and has a visible thickness.
Use for: sticky headers, sheets, floating toolbars.
CSS recipe: put the `backdrop-filter: blur(16px) brightness(1.1) saturate(1.4)` on a child that is twice the height of the bar, and trim it with `mask-image: linear-gradient(#000 50%, transparent 50%)` and `pointer-events: none`, so nearby content bleeds in. Add a 1-2px bottom edge element with its own smaller blur (`blur(6px) brightness(1.3)`) for thickness, plus `fT bF=1.2` grain at 6%. Wrap in `@supports`.
Source: https://www.joshwcomeau.com/css/backdrop-filter/ [read]

**24. Fluted (reeded) glass**
Vertical ribs that slice whatever is behind into repeating, horizontally squeezed strips.
Use for: image reveals, hero panels over photography or gradients, privacy blur.
CSS recipe: SVG filter with a hand-made displacement map: `feImage` of a tiny SVG that is a horizontal `linearGradient` from red 0 to red 255 repeated every 16px (neutral is 128), fed as `in2` to `feDisplacementMap scale=30 xChannelSelector=R`; apply as `backdrop-filter: url(#flute)` (Chromium only) or as `filter` on the content itself. Add rib shading `r-l-g(90deg, rgba(255,255,255,.18) 0 2px, transparent 2px 9px, rgba(0,0,0,.12) 14px 16px)`.
Source: https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/feDisplacementMap [read]

## A4. Light and optical (9)

**25. Holographic foil**
Diffraction foil as on trading cards: rainbow bands that slide with viewing angle, over a sparkle pattern.
Use for: premium cards, badges, hover states.
CSS recipe: layer 1 `r-l-g(115deg, #ff5fa2, #ffe66b, #6bffb0, #6bc7ff, #b98bff, #ff5fa2 22%)` at `background-size: 300% 300%`, `mix-blend-mode: color-dodge`, with `background-position` bound to pointer via two custom properties. Layer 2 sparkle: `r-c-g` or 3px `radial-gradient` dots masked by `fT bF=0.8`, `overlay`. Finish with `filter: brightness(.9) contrast(1.4) saturate(1.3)`. The source confirms the approach (gradients, blend modes, filters, transforms); the values here are mine.
Source: https://github.com/simeydotme/pokemon-cards-css [read]

**26. Thin-film interference (oil slick, soap film)**
Light reflecting off the top and bottom of a film reinforces some wavelengths, giving contour-like bands of magenta, gold, green and cyan.
Use for: dark hero backgrounds, loading art, borders.
CSS recipe: on `#0b0b10`, a `r-r-g(ellipse at 30% 40%, #ff3fa4, #ffd23f 8%, #3fff9b 16%, #3fd0ff 24%, #a45bff 32%, #ff3fa4 40%)` warped by `fT bF=0.004 oct=2` → `feDisplacementMap scale=180`, opacity 55%, `mix-blend-mode: screen`. For a border only, use `conic-gradient` with the same stops and a `mask` ring.
Source: https://en.wikipedia.org/wiki/Thin-film_interference [read]

**27. Caustics**
Bright, cusped light network cast through rippling water or a drinking glass.
Use for: hero background, cards for water/wellness themes, light empty states.
CSS recipe: `fT type=turbulence bF=0.012 oct=2` → `feColorMatrix` to greyscale → `feComponentTransfer` gamma `exponent=6 amplitude=4` so only ridge lines survive as thin bright veins; tint `#dffcff`, blend `screen` on `#0f6f8f`. Animate `seed` or `bF` with SMIL `<animate dur=12s>`, or translate two copies against each other. True caustics need WebGL ray maths.
Source: https://en.wikipedia.org/wiki/Caustic_(optics) [read]

**28. Chromatic aberration edge**
Colour fringes where red and blue separate at contrast edges, as on cheap lenses and CRTs.
Use for: headings, hover or error states, glitch transitions.
CSS recipe: text: `text-shadow: -1.5px 0 rgba(255,0,60,.5), 1.5px 0 rgba(0,170,255,.5)`. Any element: SVG filter splitting channels with three `feColorMatrix` (R only, G only, B only), `feOffset dx=-2` on R and `dx=2` on B, recombined with `feBlend mode=screen`. Keep offsets under 3px for UI text.
Source: https://aleclownes.com/2017/02/01/crt-display.html [read]

**29. Moire**
Broad beat bands that appear when two fine ruled patterns overlap slightly rotated or scaled.
Use for: hero background, loaders, interactive hover areas.
CSS recipe: two identical layers of `r-l-g(0deg, #111 0 1px, transparent 1px 4px)`; rotate one by 3-6deg (animate between 2deg and 8deg over 20s for a slow swim). Ring version: two `r-r-g(circle, #111 0 1px, transparent 1px 5px)` with centres 40px apart, which also reads as wave interference from two sources.
Source: https://en.wikipedia.org/wiki/Moir%C3%A9_pattern [read]

**30. CRT scanlines with phosphor mask**
Horizontal scan structure plus the RGB triad mask of a shadow-mask tube, with faint flicker.
Use for: terminal views, retro dark themes, code blocks.
CSS recipe: `::before` with two gradients: scanlines `linear-gradient(rgba(0,0,0,0) 50%, rgba(0,0,0,.25) 50%)` at `background-size: 100% 2px`, and columns `linear-gradient(90deg, rgba(255,0,0,.06), rgba(0,255,0,.02), rgba(0,0,255,.06))` at `3px 100%`. `::after` grey layer at 10% with an opacity keyframe every 0.15s for flicker (respect `prefers-reduced-motion`). Curvature: `radial-gradient` vignette.
Source: https://aleclownes.com/2017/02/01/crt-display.html [read]; mask types: https://en.wikipedia.org/wiki/Shadow_mask [read]

**31. VHS tracking noise**
Tape degradation: horizontal tear bands, colour bleed to the right, snow at the bottom edge.
Use for: hero video overlays, loading and error states, nostalgia themes.
CSS recipe: snow: `fT fractalNoise bF="0.02 1.4" oct=1` at 12% `screen`, with `seed` stepped by `steps()` animation. Tear band: a 14px-high pseudo-element with `backdrop-filter: blur(1px) hue-rotate(40deg)` and `transform: skewX(20deg)`, moved top to bottom over 6s. Bleed: recipe 28 with `dx=4` on red only.
Source: https://en.wikipedia.org/wiki/Vaporwave [read] (VHS degradation as an aesthetic element)

**32. Ordered dither: Bayer and blue noise**
Fixed threshold maps that fake tone with two colours. Bayer 2x2 is `[0 2; 3 1]/4`, 4x4 is `[0 8 2 10; 12 4 14 6; 3 11 1 9; 15 7 13 5]/16`; void-and-cluster swaps the matrix for blue noise with far less visible patterning.
Use for: gradients in 1-bit or 2-colour themes, shadows, image placeholders.
CSS recipe: Bayer: build a 4x4px inline SVG whose 16 pixels are greys at the matrix values (n/16), tile it with `image-rendering: pixelated`, put it over a `linear-gradient` with `mix-blend-mode: hard-light`... then `filter: contrast(50)` on the wrapper to threshold. Blue-noise stand-in: `fT fractalNoise bF=1.8 oct=1` in place of the tile (it is white-ish noise, not true blue noise; a real blue-noise tile needs a precomputed image).
Source: https://en.wikipedia.org/wiki/Ordered_dithering [read]

**33. E-ink**
Reflective electrophoretic display: warm grey "paper", charcoal ink, 16 grey steps, faint ghost of the previous page.
Use for: reading mode, low-distraction dashboards, light theme base.
CSS recipe: bg `#e4e2da`, ink `#2a2a28`, no pure black or white, no shadows. Grain `fT bF=1.4` at 5% `multiply`. Ghosting: keep the outgoing view as an absolutely positioned copy at 4% opacity for 600ms. Page change: a 120ms full-surface `invert(1)` flash (skip under reduced motion).
Source: https://en.wikipedia.org/wiki/Electronic_paper [read]

## A5. Generative and mathematical (8)

**34. Reaction-diffusion (Turing patterns)**
Chemical model whose solutions self-organise into stripes, hexagon spots and mazes (Gray-Scott is the usual simulation).
Use for: hero background, section art, organic dividers.
CSS recipe: needs canvas/WebGL for the real thing. Static stand-in: `fT fractalNoise bF=0.02 oct=1` → `feGaussianBlur stdDeviation=3` → `feComponentTransfer` discrete alpha table `0 1 0 1 0` (bands of noise become closed loops and labyrinths) → `feGaussianBlur 0.6` to soften. Two colours only.
Source: https://en.wikipedia.org/wiki/Reaction%E2%80%93diffusion_system [read]

**35. Voronoi cells**
Plane split into convex polygons, one per seed point; reads as cells, cracked mud, giraffe hide, foam.
Use for: card mosaics, map-like backgrounds, data-art.
CSS recipe: pure CSS trick: many `radial-gradient(circle at X Y, colour 0, transparent 100%)` layers do not give hard cells. Instead place N absolutely positioned elements each with a huge `conic`-free `radial-gradient` and use `mix-blend-mode: darken` on distance-coded greys, then threshold; this is fiddly past 12 seeds. Practical route: precompute the cell polygons once and inline them as SVG `<path>`s. Quick fake: SVG `fT type=turbulence bF=0.03` → `feMorphology dilate 2` → discrete table.
Source: https://en.wikipedia.org/wiki/Voronoi_diagram [read]

**36. Perlin / simplex flow field**
Gradient noise (Perlin 1983; simplex 2001 has fewer grid artefacts) read as a direction field, drawn as thousands of short strokes that comb together.
Use for: hero background, loading art, dark base.
CSS recipe: true flow lines need canvas. Approximation: `r-l-g(90deg, rgba(255,255,255,.5) 0 1px, transparent 1px 7px)` displaced by `fT fractalNoise bF=0.004 oct=2` → `feDisplacementMap scale=160`, which bends straight lines into coherent streams. Mask with a `radial-gradient` so they fade at edges.
Source: https://en.wikipedia.org/wiki/Perlin_noise [read]

**37. Truchet tiles**
Square tiles placed at random orientations. Truchet 1704: a diagonal split into two triangles (4 orientations). Smith 1987: two quarter-circles joining edge midpoints (2 orientations), giving endless meandering loops.
Use for: page background, card pattern, playful empty state.
CSS recipe: Smith tile in CSS: `radial-gradient(circle at 0 0, transparent 46%, #111 46% 54%, transparent 54%), radial-gradient(circle at 100% 100%, same stops)` on a 40px cell. Randomness needs per-cell rotation: render a grid of elements and set `rotate: 0|90deg` per cell server-side, or bake an 8x8 tile block as one SVG `<pattern>` with `<use>` rotations.
Source: https://en.wikipedia.org/wiki/Truchet_tiles [read]

**38. Guilloche**
Engine-turned interlaced line rosettes from rose-engine lathes; on watch dials, Faberge eggs, banknotes and passports. The curve is a hypotrochoid (spirograph).
Use for: certificates, pricing or payment cards, security-feel headers, borders.
CSS recipe: inline SVG: one `<path>` of a hypotrochoid (points computed once; R=5, r=3, d=5 gives a 5-lobe rosette), `stroke-width=0.4 fill=none`, repeated with `<use>` rotated in 4-6deg steps and two stroke colours. For a band: sum-of-sines `<path>`s phase-shifted 12 times. CSS-only hint of it: stacked `r-r-g` rings from offset centres at 15% opacity.
Source: https://en.wikipedia.org/wiki/Guilloch%C3%A9 [read]

**39. Topographic contours**
Nested lines of equal elevation; closer lines mean steeper ground.
Use for: hero background, map or travel products, section art.
CSS recipe: `fT fractalNoise bF=0.006 oct=3 seed=11` → `feComponentTransfer` discrete alpha table with ~20 alternating entries `0 1 0 0 0 1 0 0 0 ...` to slice the height field into thin isolines → `feColorMatrix` to line colour. Make every fifth entry band wider for index lines. Animate `seed` never; animate a slow `translate` instead.
Source: https://en.wikipedia.org/wiki/Topographic_map [read]

**40. Penrose / quasicrystal**
Aperiodic tiling (Penrose, 1974) with fivefold symmetry and no translational repeat; P3 uses thin rhombs (36/144deg) and thick rhombs (72/108deg).
Use for: hero art, large feature panels, pattern behind stats.
CSS recipe: the tiling itself must be generated (deflation algorithm) and inlined as SVG paths. CSS-only quasicrystal look: five `r-l-g` line sets at 0, 36, 72, 108, 144deg, each `rgba(0,0,0,.18) 0 1px, transparent 1px 22px`; where they cross you get the tenfold star rosettes.
Source: https://en.wikipedia.org/wiki/Penrose_tiling [read]

**41. Stippling**
Tone built only from single-colour dots; denser dots read darker.
Use for: illustrations, shadows, editorial headers, avatars.
CSS recipe: `fT fractalNoise bF=1.1 oct=1` thresholded with a discrete alpha table (`0 0 0 1`) gives random dots; use a `linear-gradient` or image luminance as a `mask` so dot density follows tone (stack three dot layers with tables `0 0 0 1`, `0 0 1 1`, `0 1 1 1`, each masked to a darker band). Dot colour one ink only.
Source: https://en.wikipedia.org/wiki/Stippling [read]

## A6. Cultural pattern traditions (9)

**42. Seigaiha ("blue ocean waves")**
Rows of overlapping concentric semicircles like fish scales; name tied to a gagaku court dance costume; read as unbroken good fortune.
Use for: footer bands, card backs, accent strips.
CSS recipe: cell 40x20px: `radial-gradient(circle at 50% 100%, transparent 0 5px, #1f3a5f 5px 6px, transparent 6px 11px, #1f3a5f 11px 12px, transparent 12px 17px, #1f3a5f 17px 18px, #f3efe4 18px 20px, transparent 20px)`; a second copy offset `20px 10px` with a solid paper-coloured disc under its arcs so rows overlap instead of intersecting.
Source: https://japanesetaste.com/blogs/japanese-taste-blog/japanese-patterns-wagara-history-meanings-traditional-designs [search]

**43. Asanoha (hemp leaf)**
Six-pointed star lattice built from triangles; hemp grows fast and straight, so it was used on children's clothes.
Use for: card pattern, table header, subtle light-theme background.
CSS recipe: easiest as inline SVG `<pattern>` on a 60deg rhombus grid: draw the rhombus, its two diagonals, and lines from each vertex to the centroid of each half-triangle; `stroke-width=0.8`. CSS-only skeleton: three `r-l-g` at 0, 60, 120deg (period 24px) gives the triangle grid, missing the inner spokes. (Geometry from general knowledge; the source only gave the meaning.)
Source: https://www.tokyoweekender.com/art_and_culture/japanese-culture/wagara-japanese-patterns-and-what-they-mean/ [search]

**44. Shippo ("seven treasures")**
Equal circles each shifted by a quarter so they interlock into petal shapes and four-point stars; Buddhist seven-treasures association, common filler on kimono and lacquer from Muromachi to Edo.
Use for: backgrounds for forms, pricing cards, dividers.
CSS recipe: two layers of `radial-gradient(circle, transparent 0 18px, #b08d57 18px 19px, transparent 19px)` at `background-size: 38px 38px`, the second offset `19px 19px`. Fill petals by adding a third layer with `mix-blend-mode: multiply` discs at 12%.
Source: https://japanesetaste.com/blogs/japanese-taste-blog/japanese-patterns-wagara-history-meanings-traditional-designs [search]

**45. Kintsugi cracks**
Broken ceramic rejoined with lacquer dusted in gold, so the repair is a bright seam; the break is kept as part of the object's story (wabi-sabi).
Use for: error-recovered states, hero dividers, dark cards, "restored" badges.
CSS recipe: crack lines as inline SVG polyline `<path>`s (jittered, branching) with `stroke: url(#gold)` where gold is `linearGradient #8a6a1f, #f6d77a, #b8892b`; `stroke-width` 1.5-3, `stroke-linejoin=round`. Glow: `filter: drop-shadow(0 0 1px #f6d77a)`. Ceramic: `#e9e4d8` with `fT bF=0.9` speckle at 5%. Displace the paths by `fT bF=0.05 scale=3` for a hand-laid edge.
Source: https://en.wikipedia.org/wiki/Kintsugi [read]

**46. Zellige**
Moroccan mosaic of hand-chiselled glazed pieces (cut from ~10cm tiles) fitted into star geometry; each piece slightly different in tone and gloss. Fez is the main centre.
Use for: feature walls behind hero text, card grids, footers.
CSS recipe: simple square version: CSS grid of 40px tiles, each `background: hsl(168 45% calc(32% + var(--v)*1%))` with `--v` varied -6..6 per tile, 1px grout `#e8e1d1`, and a per-tile glaze `linear-gradient(135deg, rgba(255,255,255,.25), transparent 40%)`. Star version: inline SVG `<pattern>` with an 8-point star (two squares rotated 45deg) and cross-shaped fillers.
Source: https://en.wikipedia.org/wiki/Zellij [read]

**47. Girih strapwork**
Persian "knot" patterns of interlaced angled straps, constructible from five tile shapes; they subdivide into Penrose kites and darts, though there is no evidence medieval artisans did so.
Use for: hero panels, headers, large cards, borders.
CSS recipe: generate or draw the strap lines once in SVG (decagon, pentagon, bow tie, rhombus, elongated hexagon with their midline decorations) and use as `<pattern>`; draw each strap twice (5px dark, 3px light on top) for the over-under look. CSS-only hint: recipe 40's five line sets at thicker 3px strokes.
Source: https://en.wikipedia.org/wiki/Girih [read]

**48. Ajrakh block print**
Sindhi and Kutchi resist-printed cloth in deep indigo and crimson with white and black outlines; geometric motifs built from overlapping circles and dots between ruled lines.
Use for: accent panels, card headers, festive themes.
CSS recipe: indigo `#1d2e5c` ground; star-medallion grid from recipe 44's circle layers in `#f1e6d0` at 1px, crimson `#9b1c2c` fill discs at alternate nodes (`radial-gradient` at double period), dotted borders via `radial-gradient(circle, #f1e6d0 1.2px, transparent 1.6px)` at 8px. Print unevenness: `fT bF=0.6` alpha mask 0.85.
Source: https://en.wikipedia.org/wiki/Ajrak [read]

**49. Kente strip weave**
Ghanaian cloth woven in narrow strips then sewn edge to edge, alternating warp-stripe blocks with dense weft-faced geometric blocks; colours carry meaning (gold wealth, blue harmony, black maturity).
Use for: accent strips, progress bars, section dividers, celebratory headers.
CSS recipe: columns 48px wide; in each, alternate 64px blocks of `r-l-g(90deg, gold 0 6px, green 6px 10px, red 10px 16px, black 16px 18px)` with blocks of `r-l-g(0deg, ...)` zigzag or checker (`conic-gradient` checker at 8px). Offset odd columns by 32px. Thread texture: `r-l-g(0deg, rgba(0,0,0,.12) 0 1px, transparent 1px 2px)`.
Source: https://en.wikipedia.org/wiki/Kente_cloth [read]

**50. Azulejo and toile (single-ink narrative surfaces)**
Azulejo: Iberian tin-glazed tiles, blue-on-white dominant from the late 17th century. Toile de Jouy: one-colour pastoral scenes on a pale ground, late 18th-century France.
Use for: hero wall behind text, card backs, light theme with one ink.
CSS recipe: tile grid: 80px cells with 1px `#d9d4c6` joints and a symmetric SVG motif mirrored in each quadrant (`<use transform="scale(-1,1)">`) in `#1f4fa0` on `#f4f1e8`; glaze variation with `fT bF=0.03` at 6% and a faint craze of thin lines from recipe 39 at very low alpha. Toile: same single-ink rule, motif as line art with hatch shading, no fills.
Source: https://en.wikipedia.org/wiki/Azulejo [read]; https://en.wikipedia.org/wiki/Toile [read]

## A7. Digital-native (5)

**51. Grainy gradient**
A smooth gradient with photographic grain baked in, so banding disappears and it reads printed.
Use for: hero background, cards, buttons at large sizes.
CSS recipe: SVG `fT type=fractalNoise bF=0.65 oct=3 stitchTiles=stitch` on a `<rect>` as the lower background layer; over it a `linear-gradient(to right, colour, transparent)` so noise shows through the fade; then `filter: contrast(170%) brightness(1000%)` on the element. Tame coloured speckle with a flat tint layer in `mix-blend-mode: multiply` inside an `isolation: isolate` wrapper. Chromium and WebKit blend differently, so check both.
Source: https://css-tricks.com/grainy-gradients/ [read]

**52. Aurora curtain**
Vertical light curtains: oxygen green at 557.7nm low down, oxygen red at 630nm on top, nitrogen blue-violet near 428nm at the lower fringe.
Use for: dark hero, onboarding, ambient header.
CSS recipe: on `#050b14`, three blurred blobs (`radial-gradient` green `#5dff9a`, violet `#7a5cff`, rose `#ff5c8a`, `filter: blur(60px)`) stretched `scaleY(2.5)`; curtain rays from `r-l-g(90deg, rgba(255,255,255,.07) 0 2px, transparent 2px 11px)` with `mask-image: linear-gradient(transparent, #000 30%, transparent 85%)`, displaced by `fT bF="0.01 0.0005" scale=60`. Animate blob `translateX` over 18-30s.
Source: https://en.wikipedia.org/wiki/Aurora [read]

**53. Liquid glass refraction**
Glass with real lensing at the rim: the backdrop bends according to a convex surface profile, plus a rim highlight.
Use for: floating controls, tab bars, media overlays.
CSS recipe: compute a displacement map for the shape (Snell's law over the bevel profile), store X in red and Y in green with 128 neutral, load it with `feImage`, feed `feDisplacementMap` and set `scale` to the maximum pixel shift (animate `scale` to fade the effect). Add a rim-light layer with `feBlend`. Apply as `backdrop-filter: url(#lg)`: Chromium only; other browsers need a plain blur fallback. Map must be rebuilt when the shape changes.
Source: https://kube.io/blog/liquid-glass-css-svg/ [read]

**54. Pixel sorting**
Glitch method (Kim Asendorf's Processing script, 2010): rows or columns of pixels are sorted by brightness or hue between threshold points, producing falling streaks out of an image.
Use for: hero image treatment, transitions, error or loading art.
CSS recipe: real sorting needs canvas. Fake: duplicate the image, `clip-path` it to the region to "melt", and set `transform: scaleY(40); transform-origin: top` on a 1-3px-high slice (`object-position` picks the row) so one pixel row smears into streaks; mask the top edge with a jagged `r-l-g(90deg, #000 0 3px, transparent 3px 5px)` at varied heights. Repeat for 3-4 slices.
Source: https://www.sessions.edu/notes-on-design/all-about-glitch-pixelsorting/ [search]

**55. Datamosh smear**
Compressed video with keyframes removed, so motion vectors drag old pixels around: blocky smears and colour blooms.
Use for: transitions, hover on media, 404 or error states.
CSS recipe: needs video tooling for the real artefact. CSS/SVG stand-in: `fT type=turbulence bF="0.008 0.03" oct=1` → `feComponentTransfer` discrete on R and G with 6 steps (quantises the field into blocks) → `feDisplacementMap scale=70` on the element; add `feMorphology operator=dilate radius="6 1"` for macroblock streaks. Animate `scale` 0 → 70 → 0 in `steps(6)`.
Source: https://en.wikipedia.org/wiki/Glitch_art [read]
