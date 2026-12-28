---
name: visual-styles
description: "Use when a site, app screen, poster or animation should have a deliberate named look instead of the default one - \"make it Swiss\", \"neo-brutalist\", \"art deco\", \"risograph\", \"wabi-sabi\", \"synthwave\", \"glassmorphism\", \"blueprint\", \"clay 3D\", \"editorial\", \"luxury\", \"retro\", \"give it a style\", \"what styles could this be\", \"it looks like every other AI site\". Gives each style a palette, texture, type character, layout habit and motion trait. For choosing colours use colour-palettes; for building the texture use surface-textures; for naming movement use motion-vocabulary."
license: MIT
---

# visual-styles

A named style is a ready set of decisions: a few colours, one texture, a type voice, a frame
shape and a way of moving. Ask for it by name, apply those parts together, and keep the rest
plain. A style reaches the buttons, cards and tables too, not only the hero picture.

Source: frame study of five screen-recorded style showcases, cited as reels 70, 76,
63, 62 and 49. Hex values and timings are estimates measured from frames. The reels show no code,
so CSS is a rebuild suggestion. The working file is `example.html` in this folder (8 styles).

## When to use
- A landing page, launch page, event page, portfolio, poster or social animation needs a look.
- The user names a style, or asks for options to choose between.
- One scene or layout must be shown in several looks: keep the composition, swap only the rendering.

## When to avoid
- Mixing styles. Two textures or two type voices read as a mistake.
- Style over legibility: thin text on busy texture, warped lettering for body copy, low contrast.
- Heavy styles (maximalism, grunge, psychedelic) on dense tools, tables, forms and dashboards.
  There, take the palette and type only.
- A product that already has a design system. Extend that instead.

## Style index
Hex values are measured, approximate. "-" means the reel showed none. The "type" and "motion"
cells record only what was seen. The reel 49 palettes come from sample artworks
(not a UI system), shown as still images.

| Style (reel) | Look | Palette | Texture or surface | Type | Motion |
|---|---|---|---|---|---|
| **Poster and grid** | | | | | |
| Swiss design (reel 70) | Strict grid, giant figures, rings bleeding off the edge | #FFFFFF #000000 #D80413 | Flat white, hard edges | Giant black grotesk | - |
| Constructivism (reel 70) | Tilted paper strips, sun wedges, photo cut-outs | #0F0C0A #DA1909 #F2DFC4 #C2A997 | Sunburst, halftone photo | Heavy condensed caps at -10deg | - |
| Brutalist graphic design (reel 76) | Grid boxes, black plus one hot gradient | #0E0A08 #E6E5E3 #F5560E #85240F | Grain, hot blur bloom, barcode | Heavy condensed caps, mono small print | - |
| Bauhaus (reel 62) | Square tiles of quarter circles, triangles, dots | #1A49AF #E9B922 #EBE3CD #13244A | Flat print on cream | - | Tiles rotate or swap in steps |
| Comic Halftone / Comic book / Halftone (reel 63, reel 62) | Dot screen, keylines, bursts, speech bubbles | #FBAA3E #531514 #E3D3B3 #527A83 | 4 to 6 px dots, multiply | - | Bubble pops with overshoot |
| Duotone anime poster (reel 76) | Two inks, giant cropped title | #E42829 #3F1F1F, or #D9D1D9 #420D4A #81238A | Grainy screen print | Giant condensed title | - |
| Torn paper poster (reel 76) | Ripped edges reveal a second image or flat colour | #E1E2DD #3B3B3C #41C36B #DDE30A | Jagged tear, creased paper | - | - |
| Grunge (reel 70) | Photocopy zine, tape, scratches, one red | #170D0A #ECE2D2 #6C534B #C61B17 | Toner noise, torn strips | Distressed condensed caps, typewriter body | - |
| NASA poster (reel 76) | Archive space photos, data rows, stamp frames | #101116 #EBE3D7 #53332E #B8362F | Grain, perforated stamp paper | Mono data rows, vertical giant title | - |
| Circular cut-out collage (reel 49) | Cut-out objects in a ring round a central message | #242328 #E6DECF #FFFFFF | Charcoal or off-white, items rotated round a radius | - | - |
| Flat vector packaging (reel 49) | Solid bottle and label silhouettes, no shading | #6373AE #BCD3FC #583D42 #6A6B49 #778759 #F8F0E6 | Flat SVG shapes, organic blob pattern | Simple type | - |
| **Printmaking** | | | | | |
| Risograph / Riso eco poster (reel 63, reel 49) | Saturated spot inks, sprayed gradients; or halftone eco poster | #0B5891 #0064A9 #F1C9A2 #DA8672; or #B3D182 #E78345 #498457 #94AAB6 #EBEEE3 | Grain, 1 to 2 px misregistration, 6 px dot screen | - | - |
| Screen Print (reel 63) | 4 to 5 flat opaque inks, big sun disc | #1C2F45 #437878 #E3D2B4 #D08745 | Speckle 6%, tan board border | - | - |
| Letterpress (reel 63) | Brick red and warm grey-black on cream | #ABA297 #67584E #EEE0D2 #B1806F | Fine line screen, inset plate edge | - | - |
| Linocut (reel 63) | Carved white slivers on near-black | #E2DACB #395460 #071013 #536266 | Gouge strokes, rough edges | - | - |
| Woodblock Print (reel 63) | Soft sky gradient, lined navy waves | #D8C39B #1C2845 #7F7A77 #D1B48E | Fine grain, thin outlines | - | - |
| Cyanotype (reel 63) | One Prussian blue, bleached glow | #153971 #38609A #A8BED7 #C2D2E0 | Brush streaks, ragged painted edge | - | - |
| Postage Stamp (reel 63) | Perforated stamp, wavy border, postmark | #201E20 #435B8D #DDD7D0 #D8BEB3 | Perforation, diagonal line screen | - | Tilted about 3deg |
| Banknote Engraving (reel 63) | Single ink, parallel lines, rosettes | #EFEAE0 #778278 #AFB7AC #4D5E54 | Line engraving, triple rule | - | - |
| **Editorial and luxury** | | | | | |
| Luxury typography (reel 70) | Huge serif over a dusk photo, thin-ruled tables | #080503 #FBEEDE #3A2A22 #5B493E | Cinematic dark photo | High-contrast Didone, small italic | - |
| Magazine covers (reel 76) | Masthead around subject, cut-out strips, barcode | #F1E8E4 #1C0055 #EA3A56 #CE437F | Halftone portrait, colour blocks | Outlined masthead, small serif cover lines | - |
| Art deco (reel 62) | Gold sunburst and concentric arches on black | #120A03 #060401 #817457 | Gold hairlines | - | Lines draw on |
| Victorian (reel 70) | Gilt corners, parchment panels, wax seals | #F3E0BB #FAEDD2 #571619 #33120D | Filigree, aged paper | Shaded 3D lettering, drop cap | - |
| Ethereal / Ethereal poster (reel 70, reel 76) | Haze and glow, sparse tiny text | light #F2DDE9 #ECC7CC #FDF2F7; dark #031023 #0E6387 | Soft radial haze, grain on dark | Thin geometric sans | - |
| Annotated specimen (reel 49) | Museum plate with leader lines, Latin names, measurements | #020003 #F9EFEA #1D2A20 #4F5B4B | Flat paper colour, grain, 0.5 px leader lines | Small serif italic labels | - |
| **Hand-made and illustrated** | | | | | |
| Wabi-sabi (reel 70) | Quiet clay tones, gold crack repair, shard tiles | #BAA48E #997F65 #412E1F #B2873A | Linen noise, kintsugi seam | Soft serif, vertical Japanese | - |
| Bohemian (reel 70) | Terracotta room, woven menu banner | #A56035 #F0DBBB #C28356 #5A3113 | Kilim borders, fringe | Warm serif | - |
| Surrealism (reel 70) | Impossible room, giant object in the headline | #567EA4 #839CB0 #9F643A #A4BB31 | Painted sky, plank floor | Italic handwritten headline | - |
| Maximalism (reel 70) | Prints layered edge to edge, gold frames | #4A3923 #B37247 #8D262D #F79DBA | Leopard, florals, stripes, scallops | Chunky cream display, dark outline | - |
| Psychedelic (reel 70) | Melting liquid stripes, warped lettering | #480061 #FEDF09 #E37A21 #C5165D | Displaced concentric bands | Bulbous 70s display | - |
| Cross stitch type (reel 49) | Letters built from X stitches, lace borders | #3B5377 #678AB2 #416820 #D7D9C5 | X pattern fill over cyanotype or grass photo | Stitched lettering | - |
| Childlike watercolour (reel 49) | Loose wobbly paint and crayon shapes on pale paper | #F8ECE7 #BFD1C4 #C3B8A4 #FBF2ED | Turbulence .03 plus displacement 12, multiply, paper grain | Typewriter or thin serif | - |
| **Retro digital and technical** | | | | | |
| Synthwave / Retro VHS (reel 70, reel 62) | Striped sun, neon grid floor, palms or mountains | #190130 #57044B #C61373 #E5AB35 | Scanlines, tracking bands, glow | Chrome italic caps, script neon | Grid scrolls, jitter, REC blinks |
| Cybercore (reel 70) | Pale iridescent chrome and glass controls | #F5F4FC #CCD0E9 #7B79C7 #1F2398 | Blurred conic sheen, glass rims | Extended outline italic | - |
| Acid graphics (reel 70) | Lime slab over black liquid chrome | #89FC00 #010002 #576C41 #8CB160 | Liquid chrome, wireframe sphere | Ultra wide condensed | - |
| Blueprint (reel 63, reel 62) | White line drawing, title boxes, dimensions | #234D85 #436FA6 #104C8B #4178AA | Fine and coarse grid | - | Outlines draw, then labels |
| Wireframe 3D (reel 62) | Violet mesh shape on paper | #F2EDE9 #9086C1 #CCC4E7 | Square and floor grid | - | Steady linear rotation |
| ASCII art (reel 62) | Shape shaded with green characters | #031B0A #11441B #327241 #5FAB72 | Vignetted near-black | Monospace glyphs | Rotating torus |
| Pixel art (reel 62) | Running sprite, coins, striped sun | #6C236B #451751 (2 measured) | Dithered edge, pixelated | - | Stepped frames, no easing |
| Split-flap (reel 62) | Departure board tiles | #212121 #0D0D0D (2 measured; white and amber letters) | Centre seam per tile | - | Letters flip, lock left to right |
| Technical X-ray (reel 49) | Translucent x-ray or point-cloud subject, HUD boxes | #0C0A0C #5E5B5F #D7DAD9 | Inverted greys, screen layers, 1 px leader lines, grain | Tiny mono captions | - |
| **Material, light and 3D** | | | | | |
| Glassmorphism (reel 62) | Frosted cards over colour blobs | #536EF0 #E561BE #52E9C9 #D5E2EA | 16 px blur, saturate 1.4, 1 px white edge | - | Blobs drift, toggle slides |
| Holographic (reel 62) | Rippling rainbow ring | #F3E5F2 #A66BB8 #8CEE78 | Warped conic bands | - | Rotates, bands slide |
| Liquid morph (reel 62) | Pearl blobs that join and split | #E8DCE5 #DBE1E6 #A79FA5 | Goo filter, iridescence | - | Slow, continuous |
| Gradient mesh / Aura gradient (reel 62, reel 49) | Large soft colour patches, liquid swirls | #694AE8 #C152A0 #1BBBC7 #8647D7; or aura #EB5845 #96B05B #DA5B7C #E5864F #F7DED3 | Blurred radial gradients (60 px blur), 6% grain | Small thin serif or spaced caps (reel 49) | Flow without pause |
| Neon glow (reel 62) | Lit sign, receding rounded frames | #4D4966 #AC5DA8 #575E7B #EDD7F0 | Stacked glow shadows | Heavy white sans, magenta glow | Switches on, tunnel loop |
| Particles (reel 62) | Dot cloud that forms a figure | #0F0A23 #1E1133 #845679 #B785A8 | Deep violet, soft centre glow | - | Scatter, gather, hold |
| Isometric (reel 62) | Cube grid forming a stepped pyramid | #FDC3C1 #5270C5 (2 measured) | Three flat shades per cube | - | Sine wave rise and fall |
| Clay 3D (reel 62) | Matte toy shapes, soft floor shadows | #F9E5D4 #85B7E2 #E8BAAA #887081 | Matte shading, blurred shadow | - | Gravity bounce, squash |
| Spectral glow (reel 49) | Inverted or thermal portrait, white-hot shape with a blue or orange halo | #1E1519 #414573 #8695BC #545134 (halo blue not measured) | Gradient map, 18 px blurred screen copy | - | - |
| **Playful and loud** | | | | | |
| Memphis (reel 70) | Black-outlined cards, confetti shapes | #FEF5E5 #0B0A0B #DE8CA3 #FCE487 #71CAB9 | Squiggles, dots, checker | - | - |
| Neo-brutalism (reel 62) | Tilted blocks, thick borders, hard shadows | #FEFDFC #CAB27B (mix; yellow looks near #F8E05A) #181513 #9FE0C3 | Fine dot grid, 3 px border, 6px 6px 0 #000 | - | Pop in one by one, wobble |
| Kinetic type (reel 62) | One huge word per beat | #11110E #F04D33 #F2E9E2 | Flat solids, ghost outline words | Huge single words | Cuts, wipes, snap settle |
| Sticker bomb (reel 49) | Product covered in overlapping die-cut labels | #CC5146 #A1D1A3 #F6F1EF #F04809 #D0AC68 | Labels turned -12 to 12deg, `drop-shadow 0 1px 2px` | - | - |

Families, and when each fits:
- **Poster and grid:** events, launches, campaigns. Swiss also suits serious product pages.
- **Printmaking:** food, craft, culture, illustration. Warm and tactile.
- **Editorial and luxury:** travel, fashion, hospitality, premium goods. Needs space and good images.
- **Hand-made and illustrated:** small makers, venues, galleries. Strong personality.
- **Retro digital and technical:** developer tools, music, games, engineering.
- **Material, light and 3D:** app heroes, AI and fintech visuals, short loops.
- **Playful and loud:** youth brands, workshops, portfolios, social clips.

## From a style name to a build
1. Pick one style, by audience and by how dense the screen is.
2. Put its palette into role tokens: `--bg`, `--text`, `--primary` or `--accent`, `--surface`,
   `--line`, `--on-primary` (see `colour-palettes`). Check contrast; darken or lighten a role, not the style.
3. Add its one signature texture, on the background or one surface (see `surface-textures`).
4. Choose type that matches the Type cell. Where it shows "-", choose your own and say so.
5. Choose one motion trait (see `motion-vocabulary`). Use it once, not on everything.
6. Keep everything else plain. Redraw buttons and cards in the frame shape, then stop.

Ready prompt lines:
- "Build a rail timetable page in the Swiss design style: palette #FFFFFF #000000 #D80413, texture flat white with concentric quarter rings, type giant black grotesk, motion hard cuts."
- "Build a repair-studio page in the Wabi-sabi style: palette #BAA48E #997F65 #412E1F #B2873A, texture linen noise and one gold seam, type soft serif, motion none."
- "Build a festival page in the Synthwave style: palette #190130 #57044B #C61373 #E5AB35, texture neon perspective grid, type chrome italic caps, motion a slow grid scroll."
- "Build a print-shop page in the Risograph style: palette #0B5891 #F1C9A2 #DA8672, texture grain with 1 px misregistration, type your choice, motion a 140 ms scan-line wipe."
- "Build a launch card in the Neo-brutalism style: palette #FEFDFC #F8E05A #181513 #9FE0C3, texture dot grid with 3 px borders and 6px 6px 0 shadows, type heavy sans (my choice), motion blocks pop 100 to 200 ms apart."

## Motion character by family
All durations are estimates from frames. Loop periods not listed were not measured.

| Family | Character | Measured values |
|---|---|---|
| Poster and grid | Hard, stepped, no fades | Card swap 0 ms. Five-poster cascade ~350 ms, ~85 ms apart. Comic bubble ~250 ms, ~20% overshoot, next panel ~400 ms later |
| Printmaking | Quiet scene loop, wipe between looks | Scan-line wipe 130 to 150 ms ease-in-out. List row 70 to 100 ms |
| Editorial and luxury | Draw on, slow and exact | Art deco figure ~500 ms ease-out |
| Retro digital and technical | Linear or stepped | Blueprint outline ~350 ms. Split-flap board ~1.4 s. Coin count one step ~170 ms. Wireframe half turn ~1.2 s |
| Material, light and 3D | Physical, continuous | Clay bounce 750 to 900 ms. Toggle under 150 ms. Counter ~1.3 s linear bar. Particles ~400 then ~300 ms ease-out. Neon switch-on ~100 ms |
| Playful and loud | Snappy, one by one | Blocks ~100 to 200 ms apart. One word 400 to 500 ms, wipe and squash ~120 ms |
| Hand-made and illustrated | Still | No motion was shown. If needed, one slow draw or fade (default, not measured) |

## Small working example
Three styles on one card: tokens, one texture, one motion trait. Save as `.html`.

```html
<!doctype html>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Three styles</title>
<style>
  /* Each style: role tokens plus at most one texture. */
  body { margin:0; min-height:100vh; display:grid; place-items:center; gap:14px; align-content:center; background:#e9e9ec; font-family:system-ui; }
  nav button { padding:8px 14px; cursor:pointer; }
  nav { display:flex; gap:6px; }
  button:focus-visible { outline:3px solid #2457d6; outline-offset:3px; }
  button[aria-pressed="true"] { background:#1b1c20; color:#fff; }
  #legend { margin:0; font:13px Consolas,monospace; color:#1b1c20; }
  .card { width:320px; padding:28px; background-color:var(--bg); color:var(--text); border:var(--bw) solid var(--line);
    box-shadow:var(--shadow); font-family:var(--font); }
  h1 { margin:0 0 8px; font-size:34px; line-height:1.05; }
  .card span { display:inline-block; padding:10px 16px; background:var(--accent); color:var(--on); font-weight:700; }
  [data-style="swiss"] { --bg:#fff; --text:#000; --accent:#d80413; --on:#fff; --line:#000; --bw:2px; --shadow:none;
    --font:"Helvetica Neue",Arial,sans-serif; }
  [data-style="neo"] { --bg:#f8e05a; --text:#181513; --accent:#9fe0c3; --on:#181513; --line:#000; --bw:3px; --shadow:6px 6px 0 #000;
    --font:"Arial Black",Arial,sans-serif; background-image:radial-gradient(rgba(0,0,0,.2) 1px,transparent 1.5px); background-size:12px 12px; }
  [data-style="blueprint"] { --bg:#234d85; --text:#f0f5ff; --accent:#dce8ff; --on:#104c8b; --line:#dce8ff; --bw:1px; --shadow:none;
    --font:Consolas,monospace; background-image:linear-gradient(rgba(220,232,255,.18) 1px,transparent 1px),
    linear-gradient(90deg,rgba(220,232,255,.18) 1px,transparent 1px); background-size:12px 12px; }
</style>
<nav aria-label="Style">
  <button type="button" data-s="swiss" aria-pressed="true">Swiss design</button>
  <button type="button" data-s="neo" aria-pressed="false">Neo-brutalism</button>
  <button type="button" data-s="blueprint" aria-pressed="false">Blueprint</button>
</nav>
<div class="card" id="card" data-style="swiss">
  <h1>Open studio</h1>
  <p>Saturday, ten until four.</p>
  <span>Drop in</span>
</div>
<p id="legend" aria-live="polite">#FFFFFF #000000 #D80413 | flat white</p>
<script>
  const card = document.getElementById('card');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const legend = {                                             // palette | texture
    swiss: '#FFFFFF #000000 #D80413 | flat white',
    neo: '#FEFDFC #F8E05A #181513 #9FE0C3 | fine dot grid',
    blueprint: '#234D85 #436FA6 #104C8B #4178AA | drawing grid'
  };
  const motion = {
    swiss() {},                                                  // hard cut
    neo() { [...card.children].forEach((el, i) => el.animate(    // pop one by one
      [{ opacity:0, scale:.6 }, { opacity:1, scale:1.06, offset:.7 }, { opacity:1, scale:1 }],
      { duration:220, delay:i * 150, easing:'ease-out', fill:'backwards' })); },
    blueprint() { card.animate([{ clipPath:'inset(0 100% 0 0)' }, { clipPath:'inset(0)' }],
      { duration:350, easing:'ease-out' }); }                    // draw on
  };
  document.querySelector('nav').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    document.getAnimations().forEach(a => a.cancel());
    card.dataset.style = b.dataset.s;
    document.getElementById('legend').textContent = legend[b.dataset.s];
    document.querySelectorAll('nav button').forEach(x => x.setAttribute('aria-pressed', x === b));
    if (!reduce.matches) motion[b.dataset.s]();
  };
</script>
```

## Reduced motion
The style lives in colour, texture and type, so nothing is lost without motion. Under
`prefers-reduced-motion: reduce`, swap instantly: no pop, wipe, bounce, draw or loop. Show the
finished drawing and the final word or number. Stop scrolling grids, blinking dots and drifting blobs.

## Common mistakes
- Changing only the colours. A style needs type, texture and frame shape too.
- Leaving default buttons and tables inside a styled page.
- Texture on top of text. Keep it behind, or at low opacity.
- Treating measured hex as tested text colours. Check contrast and adjust the text role.
- Animating every element because the style has a motion trait.
- Copying a reference's brand name, artwork or words. Take the style, make your own content.
- Asking for "retro" or "premium". Ask for a name from the index.
