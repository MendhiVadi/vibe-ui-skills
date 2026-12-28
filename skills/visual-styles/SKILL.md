---
name: visual-styles
description: "Use when a site, app screen, poster or animation should have a deliberate named look instead of the default one - \"make it Swiss\", \"neo-brutalist\", \"art deco\", \"risograph\", \"wabi-sabi\", \"synthwave\", \"glassmorphism\", \"editorial\", \"retro\", \"give it a style\", \"it looks like every other AI site\". Gives palette, texture, type, frame and motion per style. For choosing colours use colour-palettes instead."
license: MIT
---

# visual-styles

A named style is a ready set of decisions: a few colours, one texture, a type voice, a frame shape
and a way of moving. Apply them together and keep the rest plain. A style reaches buttons, cards and
tables too, not only the hero picture. Read `reference.md` once a style is picked (or to list
options): hex palette, texture, type, motion for every style below. Demo: `example.html` (8 styles).

## When to use
- A landing, launch or event page, portfolio, poster or social animation needs a look.
- The user names a style, or asks for options.
- One composition must be shown in several looks: keep the layout, swap only the rendering.

## When to avoid
- Mixing styles: two textures or two type voices read as a mistake.
- Thin text on busy texture, warped body lettering, low contrast.
- Heavy styles (maximalism, grunge, psychedelic) on dense tools, tables, forms and dashboards: take palette and type only.
- A product with a design system: extend that instead.
- Texture builds: `surface-textures`. Naming movement: `motion-vocabulary`.

## Steps
1. Pick one style by audience and screen density, from the family table.
2. Read its row in `reference.md`; put the palette into role tokens `--bg`, `--text`, `--accent`, `--surface`, `--line`, `--on-primary`.
3. Check contrast; adjust a role, not the style.
4. Add its one signature texture to the background or one surface.
5. Match the type cell; where it is "-", choose and say so.
6. Use one motion trait once, not on everything.
7. Redraw buttons and cards in the frame shape, then stop.

| Family | Styles | Fits |
|---|---|---|
| Poster and grid | Swiss, Constructivism, Brutalist graphic, Bauhaus, Comic halftone, Duotone anime, Torn paper, Grunge, NASA poster, Circular cut-out, Fluted editorial, Two-ink specimen, Flat vector packaging | events, launches, campaigns; Swiss for serious product pages |
| Printmaking | Risograph, Screen print, Letterpress, Linocut, Woodblock, Cyanotype, Postage stamp, Banknote engraving | food, craft, culture; warm and tactile |
| Editorial and luxury | Luxury typography, Magazine cover, Art deco, Victorian, Ethereal, Annotated specimen | travel, fashion, hospitality; needs space and good images |
| Hand-made and illustrated | Wabi-sabi, Bohemian, Surrealism, Maximalism, Psychedelic, Cross stitch, Childlike watercolour | small makers, venues, galleries |
| Retro digital and technical | Synthwave / VHS, Cybercore, Acid graphics, Blueprint, Wireframe 3D, ASCII, Pixel art, Split-flap, Technical X-ray | developer tools, music, games, engineering |
| Material, light and 3D | Glassmorphism, Holographic, Liquid morph, Gradient mesh / Aura, Neon glow, Particles, Isometric, Clay 3D, Spectral glow | app heroes, AI and fintech visuals, short loops |
| Playful and loud | Memphis, Neo-brutalism, Kinetic type, Sticker bomb | youth brands, workshops, portfolios, social clips |

Ready prompt lines:
- "Rail timetable page in Swiss style: #FFFFFF #000000 #D80413, flat white with concentric quarter rings, giant black grotesk, hard cuts."
- "Repair-studio page in Wabi-sabi: #BAA48E #997F65 #412E1F #B2873A, linen noise and one gold seam, soft serif, no motion."
- "Festival page in Synthwave: #190130 #57044B #C61373 #E5AB35, neon perspective grid, chrome italic caps, slow grid scroll."
- "Launch card in Neo-brutalism: #FEFDFC #F8E05A #181513 #9FE0C3, dot grid, 3 px borders, 6px 6px 0 shadows, heavy sans, blocks pop 100 to 200 ms apart."
- "Editorial fruit poster: deep teal #004F63, red subject cropped off-edge, big thin serif caps, tiny tracked labels, fluted glass on the photo only."

## Timing and easing values
Estimates. Per-style traits are in `reference.md`.

| Family | Character | Values |
|---|---|---|
| Poster and grid | Hard, stepped, no fades | card swap 0 ms; five-poster cascade ~350 ms, ~85 ms apart; comic bubble ~250 ms, ~20% overshoot |
| Printmaking | Quiet loop, wipe between looks | scan-line wipe 130 to 150 ms ease-in-out; list row 70 to 100 ms |
| Editorial and luxury | Draw on, slow and exact | art deco figure ~500 ms ease-out |
| Retro and technical | Linear or stepped | blueprint outline ~350 ms; split-flap board ~1.4 s |
| Material and 3D | Physical, continuous | clay bounce 750 to 900 ms; toggle under 150 ms; neon switch-on ~100 ms |
| Playful and loud | Snappy, one by one | blocks 100 to 200 ms apart; one word 400 to 500 ms; wipe and squash ~120 ms |
| Hand-made | Still | at most one slow draw or fade |

## Small working example
Role tokens plus one texture per style.

```html
<!doctype html>
<meta charset="utf-8">
<style>
  body { font-family:system-ui; padding:24px; background:#e9e9ec; }
  .card { width:300px; padding:28px; margin-top:12px; background-color:var(--bg); color:var(--text);
    border:var(--bw) solid #000; box-shadow:var(--shadow); font-family:var(--font); }
  .card span { display:inline-block; padding:10px 16px; background:var(--accent); color:var(--on); font-weight:700; }
  [data-style="swiss"] { --bg:#fff; --text:#000; --accent:#d80413; --on:#fff; --bw:2px; --shadow:none; --font:Arial,sans-serif; }
  [data-style="neo"] { --bg:#f8e05a; --text:#181513; --accent:#9fe0c3; --on:#181513; --bw:3px; --shadow:6px 6px 0 #000;
    --font:"Arial Black",sans-serif; background-image:radial-gradient(rgba(0,0,0,.2) 1px,transparent 1.5px); background-size:12px 12px; }
</style>
<button id="swap">Switch style</button>
<div class="card" id="card" data-style="swiss">
  <h1>Open studio</h1>
  <p>Saturday, ten until four.</p>
  <span>Drop in</span>
</div>
<script>
  const card = document.getElementById('card');
  document.getElementById('swap').onclick = () => {
    card.dataset.style = card.dataset.style === 'swiss' ? 'neo' : 'swiss';
  };
</script>
```

## Reduced motion
The style lives in colour, texture and type. Under `prefers-reduced-motion: reduce` swap instantly:
no pop, wipe, bounce, draw, scrolling grid, blink or drifting blob. Show the finished drawing and
final word or number.

## Common mistakes
- Changing only colours; a style needs type, texture and frame shape too.
- Default buttons and tables inside a styled page.
- Texture on top of text. Keep it behind, or at low opacity.
- Treating palette hex as tested text colours.
- Animating every element because the style has a motion trait.
- Copying a reference's brand name, artwork or words.
- Asking for "retro" or "premium" instead of a named style.

Sources: frame studies of reels 49, 62, 63, 70, 76, 87, 90.
