# Colour palettes: research notes

Compiled 28 Dec 2026 from web research (search plus page reads) in one session.

How to read this file:
- Every CSS/SVG recipe is written from scratch for this file; none is pasted from a site. Parameter values are starting points to tune by eye, they were not rendered or tested here.
- Source tags: **[read]** = page opened and read this session; **[search]** = seen only as a search-result summary; **[ref]** = a pointer for further reading that was NOT opened this session (treat the description as general knowledge).
- Palette tags: **verified** = hex values copied from the cited source this session; **approximate** = no canonical hex exists (a place, a film stock, a craft), values are my own estimate from descriptions and are not measured.
- Hex values for historical colour books (Werner, Wada, Le Corbusier, Japanese and Chinese traditional colours) come from modern digitisations by third parties, not from the original books, which predate hex. They are "verified against the cited digitisation", nothing stronger.
- Shorthand: `fT` = `feTurbulence`, `bF` = `baseFrequency`, `oct` = `numOctaves`, `r-l-g` / `r-r-g` / `r-c-g` = `repeating-linear/radial/conic-gradient`.

---

# Part B: Colour palettes (55)

Format: hex values in order with a role hint. bg = page background, surf = card/surface, text, pri = primary, acc = accent, mut = muted/border.

## B1. Colour books, pigments and historical systems (23)

**1. Werner: blues** (verified against the Rougeux digitisation)
`#f1e9cd` bg (Snow White) · `#7994b5` surf (Berlin Blue) · `#657abb` pri (Ultramarine Blue) · `#6fb5a8` acc (Verditter Blue) · `#383867` mut (China Blue) · `#281f3f` text (Scotch Blue) · `#1c1949` deep (Prussian Blue)
Origin: Werner's Nomenclature of Colours, Patrick Syme's 1814/1821 manual of 108 natural colours after mineralogist A. G. Werner; Darwin carried the 1821 edition on the Beagle.
Use: editorial or science product. Light theme; swap bg and text for a dark one.
Source: https://docs.google.com/spreadsheets/d/10w7UebIDqN6ChEpBwLDQmAgVZZhLtKvnrLeNnBjJmsc/edit [read]; book: https://en.wikipedia.org/wiki/Werner%27s_Nomenclature_of_Colours [read]

**2. Werner: greys and blacks** (verified, same source)
`#f1e9cd` bg (Snow White) · `#cbc8b7` surf (Ash Grey) · `#b7b5ac` mut (Pearl Grey) · `#9c9d9a` mut (Bluish Grey) · `#5b5c61` text-2 (Blackish Grey) · `#252024` text (Ink Black)
Origin: as above; all his "whites" are warm paper tones, none is #fff.
Use: a neutral ramp with character, replacing default greys. Light.
Source: as entry 1.

**3. Werner: bloods and earths** (verified, same source)
`#e9c49d` bg (Flesh Red) · `#c76b4a` pri (Tile Red) · `#b5493a` acc (Vermilion Red) · `#711518` deep (Arterial Blood Red) · `#4d3635` surf-dark (Chocolate Red) · `#3f3033` text (Veinous Blood Red)
Origin: as above. Use: food, craft, editorial. Light or dark.
Source: as entry 1.

**4. Werner: greens and yellows** (verified, same source)
`#c2c190` bg (Asparagus Green) · `#c8c76f` surf (Siskin Green) · `#61ac86` pri (Verdigris Green) · `#7d8c55` mut (Grass Green) · `#e6d058` acc (Gamboge Yellow) · `#dfa837` acc-2 (Dutch Orange) · `#33431e` text (Duck Green)
Origin: as above. Use: outdoors, botany, calm dashboards. Light.
Source: as entry 1.

**5. Sanzo Wada combination 123** (verified)
`#f58e84` pri (Coral Red) · `#f8ed43` acc (Lemon Yellow) · `#7a4456` text/deep (Taupe Brown)
Origin: A Dictionary of Color Combinations, from Wada's 1930s six-volume work; combinations are 2-4 colours by design. Hex from the open JSON digitisation.
Use: a loud brand trio on a neutral bg you supply. Light.
Source: https://raw.githubusercontent.com/mattdesl/dictionary-of-colour-combinations/master/colors.json [read]

**6. Sanzo Wada combination 125** (verified)
`#d1b0a7` bg/surf (Fawn) · `#0093a5` pri (Cerulian Blue, source spelling) · `#40456a` text (Violet Blue)
Origin and source: as entry 5. Use: calm product UI; fawn as surface, cerulean for actions. Light.

**7. Sanzo Wada combination 126** (verified)
`#ebd3a2` bg (Ivory Buff) · `#e2b540` acc (Yellow Ocher) · `#1c4286` pri/text (Deep Lyons Blue)
Origin and source: as entry 5. Use: finance or editorial with warmth. Light.

**8. Sanzo Wada combination 127** (verified)
`#fdc57e` bg/acc (Cinnamon Buff) · `#648f7b` pri (Pistachio Green) · `#66629c` text/deep (Dark Soft Violet)
Origin and source: as entry 5. Use: wellness, kids, playful tools. Light.

**9. Wada pinks and slates** (hex verified; the grouping is mine, not one of Wada's combinations)
`#f9c1ce` bg (Hermosa Pink) · `#f8b6ba` surf (Corinthian Pink) · `#d46d7a` pri (Old Rose) · `#e2625e` acc (Eugenia Red A) · `#34454c` text (Slate Color) · `#1e0e3f` deep (Dull Violet Black)
Origin and source: as entry 5. Use: beauty, editorial, dark theme with deep violet as bg.

**10. Dento-iro: indigo ladder** (verified against Wikipedia's table)
`#C6C2B6` bg (kamenozoki) · `#48929B` acc (asagi-iro) · `#044F67` pri (hanada) · `#264348` surf-dark (ai-iro) · `#192236` bg-dark (kon) · `#181B26` text (kachi-iro)
Origin: named shades of aizome indigo dyeing, from the palest dip (kamenozoki) to near-black kachi; dip counts per shade vary by workshop.
Use: a full blue ramp for a dark theme, or kamenozoki as a light bg.
Source: https://en.wikipedia.org/wiki/Traditional_colors_of_Japan [read]; shade order: https://www.nippon.com/en/articles/-/12552 [search]

**11. Dento-iro: cinnabar and blossom** (verified, same table)
`#FFDDCA` bg (shironeri, unbleached silk) · `#FCC9B9` surf (sakura-iro) · `#FFA400` acc (yamabuki-iro) · `#FF3500` pri (shu-iro, cinnabar) · `#9D2933` deep (enji-iro) · `#9D2B22` mut (benikaba) · `#27221F` text (sumi-iro)
Origin: traditional Japanese colour names from dyes, pigments and plants.
Use: warm brand palette, festival or food. Light.
Source: https://en.wikipedia.org/wiki/Traditional_colors_of_Japan [read]

**12. Dento-iro: bamboo and wisteria** (verified, same table)
`#6B9362` pri (wakatake-iro) · `#5B8930` acc (moegi) · `#407A52` deep (rokusho, patina) · `#645530` mut (uguisu-iro) · `#89729E` acc-2 (fuji-iro) · `#5D3F6A` surf-dark (kikyo-iro) · `#4F284B` text (murasaki)
Origin and source: as entry 11. Use: green primary with purple secondary, an uncommon pairing. Either theme.

**13. Chinese traditional: sky and porcelain** (verified against a modern 742-colour open list; names are traditional, hex assignments are modern)
`#EEF7F2` bg (月白 moon white) · `#AED9D4` surf (天水碧) · `#6C9BCA` acc (天青) · `#2775B6` pri (景泰蓝 cloisonne blue) · `#1E5A8F` deep (霁蓝) · `#2A3C5C` surf-dark (黛蓝) · `#2B3A4F` text (玄青)
Origin: Chinese traditional colour names from glazes, dyes and poetry.
Use: cool, quiet product UI. Either theme.
Source: https://raw.githubusercontent.com/nevertoday/zhongguo-traditional-colors/main/docs/chinese-color-master-list.md [read]

**14. Chinese traditional: mineral and plant pigments** (verified, same list)
`#FFD111` acc (藤黄 gamboge) · `#FF9900` acc-2 (雄黄 realgar) · `#F43E06` pri (银朱 vermilion) · `#862617` deep (赭石 ochre) · `#2E5D8C` pri-2 (石青 azurite) · `#57C3C2` acc-3 (石绿 malachite) · `#1D1B1C` text (墨色 ink)
Origin and source: as entry 13. Use: data-viz categorical set, or ink-on-paper theme with sparse accents.

**15. Le Corbusier 1931: sky and wall** (verified against a third-party JSON of the 63 colours)
`#fff1ce` bg (blanc) · `#e2e7dc` surf (outremer gris) · `#b3c8cd` mut (outremer clair) · `#96b4c9` acc (outremer moyen) · `#4e6498` pri (bleu outremer 31) · `#585d5e` text (gris fonce 31)
Origin: Polychromie Architecturale, 43 colours for Salubra wallpaper in 1931, arranged as "keyboards" so any adjacent picks harmonise.
Use: architectural, calm light theme.
Source: https://gist.github.com/oelna/743be12076895e2c2d662c631f34ec97 [read]; system: https://www.lescouleurs.ch/en/the-colours/colour-system [search]

**16. Le Corbusier 1931: earths** (verified, same source)
`#f8d5b0` bg (ocre) · `#e8c29e` surf (terre sienne claire 31) · `#d28b7a` acc (l'ocre rouge moyen) · `#a86a5d` pri (terre sienne brique) · `#884333` deep (l'ocre rouge) · `#47332c` text (terre d'ombre brulee 31)
Origin and source: as entry 15. Use: hospitality, interiors, portfolios. Light.

**17. Le Corbusier 1959: the strong twenty** (verified, same source)
`#fffceb` bg (blanc ivoire) · `#f4bd48` acc (le jaune vif) · `#d15c32` acc-2 (orange vif) · `#a33a29` pri (rouge vermillon 59) · `#395a8e` pri-2 (bleu outremer 59) · `#559778` acc-3 (vert 59) · `#080f15` text (noir d'ivoire)
Origin: the 1959 second collection of 20 bolder colours. Use: confident brand set on ivory. Either theme.
Source: as entry 15.

**18. Indian miniature pigments** (hex are Wikipedia colour-list values for the pigment names, not measured from paintings; malachite's web value is far more vivid than the mineral, tone it down)
`#26619C` pri (lapis lazuli) · `#E3A857` acc (Indian yellow) · `#E34234` acc-2 (vermilion / hinglu) · `#0BDA51` acc-3 (malachite, web value) · `#100C08` text (lamp black / kajal, as smoky black)
Origin: Mughal and Rajput workshops ground lapis and malachite, used mercury-sulphide red, lampblack, and the cow-urine-derived Indian yellow until the early 20th century.
Use: jewel accents on a cream bg you supply. Light.
Source: https://news.harvard.edu/gazette/story/2025/03/uncovering-the-palette-of-the-past/ [search]; hex: https://en.wikipedia.org/wiki/List_of_colors:_G%E2%80%93M [read]

**19. Old-master earths** (hex verified against Wikipedia colour lists; grouping mine)
`#FADA5E` acc (Naples yellow) · `#D68A59` surf (raw sienna) · `#E97451` pri (burnt sienna) · `#C80815` acc-2 (Venetian red) · `#8A3324` deep (burnt umber) · `#826644` mut (raw umber) · `#3D2B1F` text (bistre)
Origin: the standard earth pigments of European painting, named for places and for roasting ("burnt").
Use: warm dark theme with bistre as bg, or accents on parchment.
Source: https://en.wikipedia.org/wiki/List_of_colors:_N%E2%80%93Z [read]; https://en.wikipedia.org/wiki/List_of_colors:_A%E2%80%93F [read]

**20. Lost, toxic and newly found pigments** (hex verified, grouping mine)
`#66023C` deep (Tyrian purple) · `#73C2FB` acc (Maya blue) · `#2E5090` pri (YInMn Blue) · `#0014A8` pri-2 (zaffre) · `#43B3AE` acc-2 (verdigris) · `#50C878` acc-3 (Paris green) · `#CB410B` acc-4 (sinopia)
Origin: a mollusc dye, a Mesoamerican clay-indigo pigment, an accidental 21st-century lab blue, a cobalt glass colourant, copper corrosion, an arsenic green and a Renaissance underdrawing red.
Use: categorical data-viz set with a story per swatch. Either theme.
Source: https://en.wikipedia.org/wiki/List_of_colors:_N%E2%80%93Z [read]; https://en.wikipedia.org/wiki/List_of_colors:_G%E2%80%93M [read]

**21. Colours with odd biographies** (hex verified, grouping mine)
`#FFF8E7` bg (cosmic latte) · `#F4F0EC` surf (isabelline) · `#997A8D` mut (Mountbatten pink) · `#FF91AF` acc (Baker-Miller pink) · `#738678` pri (xanadu) · `#536878` pri-2 (Payne's grey) · `#100C08` text (smoky black)
Origin: curiosities from colour-name lists; cosmic latte is the name given to the averaged colour of the universe, Mountbatten pink was a naval camouflage, Baker-Miller pink was tried in holding cells.
Use: soft light theme with a strange, specific pink. Light.
Source: https://en.wikipedia.org/wiki/List_of_colors:_A%E2%80%93F [read]; https://en.wikipedia.org/wiki/List_of_colors:_G%E2%80%93M [read]; https://en.wikipedia.org/wiki/List_of_colors:_N%E2%80%93Z [read]

**22. De Stijl / Bauhaus primaries** (approximate, derived from descriptions; no canonical hex was found)
`#f2efe6` bg · `#d9d6cc` grey · `#d4281c` red · `#f2c300` yellow · `#1f4aa8` blue · `#111111` black
Origin: De Stijl (1917-1931: van Doesburg, Mondrian and others) restricted itself to red, yellow, blue plus black, white and grey. At the Bauhaus Kandinsky paired yellow with the triangle, red with the square, blue with the circle.
Use: strict grid layouts, one primary per section. Light.
Source: https://en.wikipedia.org/wiki/De_Stijl [read]; https://bauhauskooperation.de/en/knowledge/the-bauhaus/training/curriculum/classes-by-wassily-kandinsky [search]

**23. Heritage-paint family, generic** (hex verified as Wikipedia colour-list values; the set is a generic stand-in and is not any paint maker's range)
`#EFDFBB` bg (Dutch white) · `#F0EAD6` surf (eggshell) · `#E3DAC9` mut (bone) · `#98817B` mut-2 (cinereous) · `#49796B` pri (Hooker's green) · `#4A0000` acc (oxblood) · `#536878` text-2 (Payne's grey)
Origin: the off-white, drab, deep green and oxblood family that heritage paint charts share.
Use: quiet premium light theme with two deep accents.
Source: https://en.wikipedia.org/wiki/List_of_colors:_A%E2%80%93F [read]; https://en.wikipedia.org/wiki/List_of_colors:_G%E2%80%93M [read]

## B2. Printing, hardware and editor palettes (16)

**24. Risograph: the zine set** (verified against an open riso-colors JSON)
`#ff48b0` pri (Fluorescent Pink) · `#0078bf` pri-2 (Blue) · `#ffe800` acc (Yellow) · `#00838a` acc-2 (Teal) · `#f15060` acc-3 (Bright Red) · `#000000` text (Black)
Origin: standard Riso drum inks; they are translucent and overprint into third colours, so use `multiply`.
Use: poster-like marketing pages on an off-white paper bg. Light.
Source: https://raw.githubusercontent.com/mattdesl/riso-colors/master/riso-colors.json [read]

**25. Risograph: the quiet drums** (verified, same source)
`#d5e4c0` bg (Mist) · `#f984ca` acc (Bubble Gum) · `#bd6439` pri (Copper) · `#bb8b41` acc-2 (Flat Gold) · `#68724d` mut (Moss) · `#2f6165` deep (Lagoon) · `#435060` text (Midnight)
Origin and source: as entry 24, the less-used custom inks. Use: editorial, slow brands. Light.

**26. CGA palette 1, high intensity** (verified)
`#000000` bg · `#55FFFF` pri · `#FF55FF` acc · `#FFFFFF` text
Origin: IBM Color Graphics Adapter 320x200 mode 4, the cyan-magenta-white look of 1980s PC games. Palette 0 low is `#00AA00` green, `#AA0000` red, `#AA5500` brown on a chosen background.
Use: retro dark theme, game or dev tool splash. Dark.
Source: https://en.wikipedia.org/wiki/Color_Graphics_Adapter [read]

**27. Commodore 64** (verified against Lospec; other measurements of the C64 palette differ)
`#50459b` bg (the boot-screen blue) · `#887ecb` text (light blue) · `#6abfc6` acc (cyan) · `#9f4e44` acc-2 (red) · `#c9d487` acc-3 (yellow) · `#5cab5e` acc-4 (green) · `#000000` deep
Origin: the 16 fixed colours of the 1982 home computer; muted because of how the video chip generated chroma.
Use: nostalgic dark theme that is not neon. Dark.
Source: https://lospec.com/palette-list/commodore64 [read]

**28. Game Boy DMG (BGB emulator default)** (verified; the real LCD had no canonical hex)
`#081820` text/bg-dark · `#346856` mut · `#88c070` surf · `#e0f8d0` bg
Origin: the four "shades of green" of the 1989 reflective LCD, as rendered by the bgb emulator.
Use: 4-tone UI, loaders, empty states. Either direction.
Source: https://lospec.com/palette-list/nintendo-gameboy-bgb [read]

**29. PICO-8 (7 of 16)** (verified)
`#1D2B53` bg (dark blue) · `#7E2553` surf (dark purple) · `#008751` acc (dark green) · `#FF004D` pri (red) · `#FFA300` acc-2 (orange) · `#FFEC27` acc-3 (yellow) · `#FFF1E8` text (white)
Origin: the fixed palette of Lexaloffle's fantasy console; full set has 16.
Use: playful dark theme, game-adjacent products. Dark.
Source: https://lospec.com/palette-list/pico-8 [read]

**30. ZX Spectrum, non-bright row** (verified; 7 of 15, green `#00D800` left out)
`#000000` bg · `#0000D8` pri · `#D80000` acc · `#D800D8` acc-2 · `#00D8D8` acc-3 · `#D8D800` acc-4 · `#D8D8D8` text
Origin: 1982 Sinclair machine; normal colours at 85% voltage (D8), bright at 100% (FF).
Use: hard-edged dark theme, attribute-clash style blocks. Dark.
Source: https://lospec.com/palette-list/zx-spectrum [read]

**31. Virtual Boy** (verified)
`#000000` bg · `#550000` surf · `#a40000` mut · `#ef0000` text/pri
Origin: Nintendo's 1995 red-LED headset, four reds on black.
Use: single-hue dark theme, night-vision mode, alarms. Dark.
Source: https://lospec.com/palette-list/virtual-boy [read]

**32. Apple II (7 of 15)** (verified against Lospec)
`#000000` bg · `#843d52` surf · `#514888` pri · `#ea7d27` acc · `#00c82c` acc-2 · `#00a6f0` acc-3 · `#ffffff` text
Origin: NTSC artefact colours of the 1977 machine.
Use: retro dark theme with odd, slightly dirty hues. Dark.
Source: https://lospec.com/palette-list/apple-ii [read]

**33. Solarized (7 of 16)** (verified)
`#002b36` bg-dark (base03) · `#073642` surf-dark (base02) · `#586e75` mut (base01) · `#93a1a1` text-dark-theme (base1) · `#fdf6e3` bg-light (base3) · `#268bd2` pri (blue) · `#cb4b16` acc (orange)
Origin: Ethan Schoonover's editor scheme, built so one set of accents works on both a dark and a light base.
Use: docs, dev tools. Both themes.
Source: https://ethanschoonover.com/solarized/ [read]

**34. Gruvbox dark (7)** (verified from the theme source file)
`#282828` bg (dark0) · `#3c3836` surf (dark1) · `#ebdbb2` text (light1) · `#fb4934` acc (bright red) · `#b8bb26` acc-2 (bright green) · `#fabd2f` acc-3 (bright yellow) · `#83a598` pri (bright blue)
Origin: Pavel Pertsev's retro-groove Vim scheme. Use: warm dark theme. Dark (light bg is `#fbf1c7`).
Source: https://raw.githubusercontent.com/morhetz/gruvbox/master/colors/gruvbox.vim [read]

**35. Nord (7 of 16)** (verified)
`#2e3440` bg (nord0) · `#3b4252` surf (nord1) · `#d8dee9` text (nord4) · `#88c0d0` pri (nord8) · `#5e81ac` pri-2 (nord10) · `#bf616a` acc (nord11) · `#a3be8c` acc-2 (nord14)
Origin: arctic-themed scheme in four groups: Polar Night, Snow Storm, Frost, Aurora. Use: cool dark theme. Dark.
Source: https://www.nordtheme.com/docs/colors-and-palettes [read]

**36. Oil 6** (verified)
`#fbf5ef` bg · `#f2d3ab` surf · `#c69fa5` mut · `#8b6d9c` acc · `#494d7e` pri · `#272744` text
Origin: GrafxKid's six-step pixel-art monoramp that hue-shifts from cream through mauve to navy.
Use: one-ramp UI where depth is the hue shift. Both themes.
Source: https://lospec.com/palette-list/oil-6 [read]

**37. SLSO8** (verified)
`#0d2b45` bg · `#203c56` surf · `#544e68` mut · `#8d697a` mut-2 · `#d08159` pri · `#ffaa5e` acc · `#ffecd6` text (also `#ffd4a3`)
Origin: Luis Miguel Maldonado's 8-colour dusk ramp, navy to peach.
Use: sunset dark theme. Dark.
Source: https://lospec.com/palette-list/slso8 [read]

**38. Nyx8** (verified)
`#08141e` bg · `#0f2a3f` surf · `#20394f` mut · `#4e495f` mut-2 · `#816271` acc-2 · `#997577` acc · `#f6d6bd` text (also `#c3a38a`)
Origin: Javier Guerrero's 8-colour night palette: cold navy with dusty rose and skin tones.
Use: moody dark theme with warm text. Dark.
Source: https://lospec.com/palette-list/nyx8 [read]

**39. Ice Cream GB** (verified)
`#7c3f58` text · `#eb6b6f` pri · `#f9a875` acc · `#fff6d3` bg
Origin: Kerrie Lake's 4-colour Game Boy-style palette in plum, coral, peach and cream.
Use: tiny warm UI, loaders, illustrations. Light.
Source: https://lospec.com/palette-list/ice-cream-gb [read]

## B3. Natural and scientific (6)

**40. Oxidised copper** (hex verified as Wikipedia colour-list values; grouping mine)
`#B87333` pri (copper) · `#B7410E` acc (rust) · `#43B3AE` acc-2 (verdigris) · `#39A78E` acc-3 (zomp) · `#40826D` mut (viridian) · `#004953` surf-dark (midnight green) · `#3D2B1F` text/bg-dark (bistre)
Origin: bare metal through to the copper-acetate patina. Use: dark theme with metal primary and patina secondary.
Source: https://en.wikipedia.org/wiki/Verdigris [read]; https://en.wikipedia.org/wiki/List_of_colors:_N%E2%80%93Z [read]

**41. Cyanotype** (`#003153` Prussian blue verified; the rest approximate, derived from descriptions)
`#003153` bg · `#0b4a78` surf · `#3f7fb0` mut · `#a9cbe3` acc · `#eef3f1` text (unexposed paper)
Origin: Herschel's 1842 iron-salt process; the image is Prussian blue (ferric ferrocyanide).
Use: single-hue dark theme, technical documents. Dark.
Source: https://en.wikipedia.org/wiki/Cyanotype [read]

**42. Aurora emission lines** (approximate; my screen renderings of the emission wavelengths, real spectral colours fall outside sRGB)
`#050b14` bg (night) · `#5dff9a` pri (oxygen 557.7nm green) · `#ff3b3b` acc (oxygen 630nm red) · `#6a4dff` acc-2 (nitrogen ~428nm blue-violet) · `#ff8fc7` acc-3 (pink, red+green mix at the lower edge) · `#dfe9f5` text
Origin: green and red from excited atomic oxygen, blue-purple from nitrogen.
Use: dark hero, status colours on near-black. Dark.
Source: https://en.wikipedia.org/wiki/Aurora [read]

**43. Martian surface** (approximate, derived from descriptions of rover imagery)
`#d9a066` bg (butterscotch sky) · `#b5763f` surf (dust) · `#8a4b2a` pri (iron-oxide soil) · `#5a3a2e` mut (basalt in shade) · `#2b1d19` text · `#7aa7c7` acc (white-balanced "Earth light" sky)
Origin: NASA/JPL captions describe the daytime sky as butterscotch to the human eye; blue-sky Mars images are white-balanced renderings.
Use: warm earthy theme with one cold accent. Either theme.
Source: https://www.jpl.nasa.gov/images/pia16768-mount-sharp-panorama-in-white-balanced-colors [search]

**44. Autochrome** (approximate, derived from descriptions)
`#e8dcc0` bg (plate haze) · `#d9703a` pri (red-orange grain) · `#5f8f4e` acc (green grain) · `#5a4b9a` acc-2 (blue-violet grain) · `#8c7a5b` mut · `#2c2620` text
Origin: Lumiere additive colour plates (patented 1903, sold from 1907) using potato starch grains dyed red-orange, green and blue-violet; soft, pointillist result.
Use: nostalgic editorial, photography sites. Light.
Source: https://en.wikipedia.org/wiki/Autochrome_Lumi%C3%A8re [read]

**45. Kodachrome and three-strip Technicolor** (approximate, derived from descriptions; film looks have no hex)
`#f4ecd8` bg · `#c8102e` pri (Technicolor red) · `#f2b705` acc (yellow) · `#0a6fb5` acc-2 (sky blue) · `#1f7a4d` acc-3 (green) · `#2a1f1a` text (warm shadow)
Origin: Kodachrome reversal film 1935-2009; three-strip Technicolor 1932-1955 with dye-transfer prints known for highly saturated colour.
Use: bold retro marketing, travel. Light.
Source: https://en.wikipedia.org/wiki/Kodachrome [read]; https://en.wikipedia.org/wiki/Technicolor [read]

## B4. Places and craft (6)

**46. Jaipur, the Pink City** (approximate, derived from descriptions/photos)
`#f6e3d3` bg · `#e3a08a` surf · `#c9705a` pri (terracotta pink wash) · `#8f3f33` deep · `#fbf7ef` acc (white lime tracery) · `#2f6f73` acc-2 (teal doors) · `#3a2420` text
Origin: Sawai Ram Singh II had the old city painted pink in 1876 for the Prince of Wales' visit.
Use: hospitality, travel, craft commerce. Light.
Source: https://en.wikipedia.org/wiki/Jaipur [read]

**47. Chefchaouen blues** (approximate, derived from descriptions/photos)
`#f3f7fb` bg (limewash white) · `#bcd8f0` surf · `#7fb2e5` mut · `#3f7fd0` pri · `#1f4f9e` deep · `#c96a3a` acc (terracotta pots) · `#17263f` text
Origin: only the medina is blue; accounts disagree on why and when (Jewish quarter tradition, 1930s refugees, 1920s onwards).
Use: calm single-hue light theme with one warm accent.
Source: https://www.afar.com/magazine/why-is-chefchaouen-blue [search]; https://en.wikipedia.org/wiki/Chefchaouen [ref]

**48. Falu red farmstead** (`#801818` verified; companions approximate)
`#801818` pri (Falu red) · `#f4f1ea` bg (white trim) · `#2e2a27` text (tarred black) · `#d9b44a` acc (ochre door) · `#5e7a5a` acc-2 (pine) · `#b9c4c9` mut (winter sky)
Origin: iron-oxide pigment from the Falun copper mine's waste, cooked into flour paint; used since the 17th century to imitate brick.
Use: Nordic, rustic, editorial. Light.
Source: https://en.wikipedia.org/wiki/Falu_red [read]

**49. Moroccan zellige** (approximate, derived from the colour history in the source)
`#f2ecdd` bg (white ground) · `#1f8a78` pri (green) · `#2a5fa8` pri-2 (blue) · `#36b3b3` acc (turquoise) · `#e0b23c` acc-2 (yellow) · `#6b4a2f` mut (brown) · `#16130f` text (black)
Origin: early zellige used white, green, black, brown and yellow with blue and turquoise; reds, bright yellow and dark blue arrived in the 19th-20th centuries.
Use: tile-like cards, categorical colours. Light.
Source: https://en.wikipedia.org/wiki/Zellij [read]

**50. Azulejo blue and white** (approximate, derived from descriptions)
`#f4f1e8` bg (tin glaze) · `#d6e0ef` surf · `#7f9fd0` mut · `#2f5fb3` pri (cobalt) · `#16357a` deep · `#e2b94a` acc (earlier polychrome yellow) · `#101a33` text
Origin: Portuguese tin-glazed tiles; blue-on-white dominant from the late 17th century.
Use: light theme with one ink, illustration-heavy pages.
Source: https://en.wikipedia.org/wiki/Azulejo [read]

**51. Ajrakh** (`#00416A` indigo dye and `#960018` carmine are Wikipedia colour-list values; the rest approximate)
`#00416A` bg/pri (indigo) · `#960018` acc (crimson, madder-type red) · `#f1e6d0` text (resist white) · `#15120f` deep (iron black) · `#c9a14a` acc-2 (turmeric yellow, occasional)
Origin: Sindh and Kutch block print in deep indigo and crimson with white and black, all natural dyes.
Use: rich dark theme, festive commerce. Dark.
Source: https://en.wikipedia.org/wiki/Ajrak [read]; hex: https://en.wikipedia.org/wiki/List_of_colors:_G%E2%80%93M [read]

## B5. Design eras (4)

**52. 1970s appliances** (`#DA9100` harvest gold is Wikipedia's value, a trade article gives `#D9A06A`; the rest approximate)
`#DA9100` pri (harvest gold) · `#6b7a2a` pri-2 (avocado, more olive than avocado) · `#8a5a3c` acc (coppertone brown) · `#c5622a` acc-2 (sunflower/burnt orange) · `#efe3c8` bg (almond) · `#3a2a1c` text
Origin: GE's Coppertone (1964), Avocado (1966) and Harvest (1968) appliance colours, copied across the industry.
Use: retro brands, food, music. Light.
Source: https://retrorenovation.com/2020/12/26/when-was-avocado-introduced-as-a-color-on-kitchen-appliances/ [search]; https://en.wikipedia.org/wiki/List_of_colors:_G%E2%80%93M [read]

**53. Memphis Milano** (approximate, derived from descriptions)
`#fdf6e7` bg · `#ff5aa5` pri (laminate pink) · `#18b5b0` acc (turquoise) · `#ffd23f` acc-2 (yellow) · `#3b4cc0` acc-3 (blue) · `#ff6b3d` acc-4 (orange-red) · `#111111` text (black squiggle)
Origin: Ettore Sottsass's Milan collective, 1980-1987: plastic laminate, terrazzo, asymmetry, loud abstract pattern.
Use: playful landing pages; pair with terrazzo (A21). Light.
Source: https://en.wikipedia.org/wiki/Memphis_Group [read]

**54. Soviet constructivist poster** (approximate, derived from descriptions)
`#ece3cf` bg (newsprint) · `#d21f1b` pri (red) · `#111111` text (black) · `#8c8576` mut (photo-montage grey) · `#e9b616` acc (occasional yellow)
Origin: Rodchenko, Lissitzky, Klutsis and the Stenberg brothers, 1915-1934: geometric shapes, bold lettering, bright limited colour.
Use: two-ink editorial, campaign pages, diagonal layouts. Light.
Source: https://en.wikipedia.org/wiki/Constructivism_(art) [read]

**55. Vaporwave** (approximate, derived from descriptions)
`#1a1033` bg · `#2d1b69` surf · `#ff71ce` pri (pink) · `#01cdfe` acc (cyan) · `#b967ff` acc-2 (violet) · `#fffb96` acc-3 (pale yellow) · `#f5f0ff` text
Origin: early-2010s internet genre recycling 1980s-2001 imagery: 90s web design, glitch, classical busts, Memphis shapes, VHS decay.
Use: dark hero with gradient pink-to-cyan; pair with A31 and A30. Dark.
Source: https://en.wikipedia.org/wiki/Vaporwave [read]

---

## Not verified or left out

- Munsell-based school crayons, Fuji Velvia, lichen, deep-sea, Burano, Bo-Kaap, Oaxacan and Kutch textiles, Swiss international style, 90s rave flyers, Y2K chrome, brutalist web, NES, Teletext and EGA were researched only partly or not at all, and are left out instead of being filled with guessed values. Burano (repaint colours are set per lot by the authorities) and Bo-Kaap (the bright colours appear to date only from the late 20th century) were read but have no hex here.
- c82.net/werner (the best-known Werner digitisation) refused automated access (HTTP 403); Werner values come from the public spreadsheet named in entry 1, which a search result attributes to the same compilation. Not cross-checked against c82.net.
- The Le Corbusier gist has two data faults that the reader should know: ID 32024 is used twice, and "gris 31" and "gris moyen" share one hex. Les Couleurs Suisse is the official custodian; its values were not checked.
- Wikipedia's Japanese colour table lacks several famous names (akane, nadeshiko, tokiwa, sabi-iro), so they are not listed.
- Wagara pattern pages on Wikipedia returned 404; seigaiha, asanoha and shippo rely on search-result summaries, and the asanoha geometry is from general knowledge.
- No recipe in Part A was rendered or browser-tested in this session.
