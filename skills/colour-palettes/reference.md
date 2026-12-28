# colour-palettes reference

Hex codes are as printed on shared palette posts, without `#`, in printed order (ramps run dark to light).
Mint Fresh, Vintage Paper and Golden Hour have one code each measured rather than printed (4th).
Violet ramp, the pastel 'ramp' names and Lilac Silver to Peach Cocoa are descriptive names; the posts printed none.
The last column is a computed WCAG 2.x text/background pair that passes 4.5:1 unless the ratio says otherwise.

## Pairing patterns
| Pattern | Examples and values |
|---|---|
| Accent placement | one accent per page, on the primary button, the logo mark and the icons |
| Accent in the imagery | a sunset sky, a rim light on a water drop, a neon roof edge, so picture and UI read as one design |
| Across the wheel | deep sea blue + foam white take sunset orange; rose marble + oxblood take jade; lemon yellow + charcoal, already loud, take electric lavender |
| A theme or object names the colours | aquarium, coloured glass, lemonade can: accent the hero object first, then its reflected light, the headline, the button |
| Strong pair plus a mood third | black + hot pink + cyan; pastel lavender + pink + butter yellow; teal + crimson + cocoa brown |
| Layers, judged one at a time | ground, then type and surfaces, then accent: warm beige, mocha line art, burgundy on one word, the leaves and the button |
| Two quiet, one loud | sky blue + cloudy white + amber red; sapphire + ocean blue + neon jade; "quiet" may be saturated if the third is clearly louder; loud one on a button or a few words |
| Keep the pair, swap the third | soft black + butter cream with brass, pink or lime (hotel, bakery, gym); same slots each time: brand dot, second headline line, primary button, photo light, badge; check the pair alone first |

## Roles, shares and tints
| Role | Covers | Contrast to meet |
|---|---|---|
| `--bg` | page ground, large fields, most of the screen | carries every text pair |
| `--surface` | cards, sheets, inputs | text on it 4.5:1 |
| `--text` | headline, body, secondary button | 4.5:1 on bg and surface |
| `--primary` | main button, key mark, active state | label 4.5:1; fill 3:1 against bg |
| `--accent` | tags, underlines, image light, one detail | 3:1 if it conveys meaning |

- With a single accent, set `--primary` and `--accent` to the same value.
- Share rule of thumb: 60% base, 30% secondary, 10% accent.
- Measured saturated accent share (estimates): about 1.1 to 4.6% of a hero; 8 to 24% when the accent colours the product itself; a loud third colour from under 1% to about 11%; one card at about 50% base, 30% cream, 17% photo, under 5% accent.
- Tint steps (suggested): 7% surface, 16% border, 70% muted text.
- Measured dark ladder (approximate): page #000000, card #1B1A1D, sheet #39383B, button on the sheet #474649, in roughly equal lightness steps.

Derived tokens from three values:

```css
:root {
  --bg:#141B2D; --text:#F4F1EA; --primary:#FF5A4E; --accent:#FF5A4E;
  --surface: color-mix(in oklab, var(--text) 7%, var(--bg));
  --line: color-mix(in oklab, var(--text) 16%, var(--bg));
  --on-primary: var(--bg);
}
```

## Dark jewel

| Name | Hexes | Best use | Item | Text on background, ratio |
|---|---|---|---|---|
| Smoky Lavender | 17151C 292531 45404F 716879 AAA2B3 E2DDE7 | creative, modern product | 99 | #E2DDE7 on #17151C, 13.6 |
| Violet ramp | 0D0B14 1E1829 352E46 6B5F84 B8AFCC F4F2FA | dark creative UI | 99 | #F4F2FA on #0D0B14, 17.6 |
| Burgundy Rose | 1D1015 421B29 702B40 A64C61 D28B96 F1DDE0 | fashion, romantic | 99 | #F1DDE0 on #1D1015, 14.2 |
| Cherry Cola | 2B010B 540012 8F001A D4193C FF6B7A FFE7EA | dark mode, red brand | 97 | #FFE7EA on #2B010B, 16.1 |
| Ruby Red | 5B0A14 8F0417 E11D3A FF4757 FFA3AE FFE8EB | bold CTA brand | 97 | #FFE8EB on #5B0A14, 12.0 |
| Midnight Emerald | 071D16 0E3B2E 174D38 2E7D5B 5EBE97 D6F7E8 | finance, wellness dark | 104 | #D6F7E8 on #071D16, 15.3 |
| Blood Moon | 240A12 4A1020 7A1F3D B52D50 E87991 F9D5DE | dark red brand | 104 | #F9D5DE on #240A12, 13.8 |
| Cyber Abyss | 080F24 102B55 164B9A 2879D0 72B9F5 D9EEFF | tech, dashboards | 104 | #D9EEFF on #080F24, 16.0 |
| Void Purple | 160D24 30164D 54258A 8246C6 B88BE8 EBDDFA | AI, creator tools | 104 | #EBDDFA on #160D24, 14.6 |
| Neon Requiem | 21091D 50113E 8D1E68 D63B9B F18BCB FBE0F1 | music, fashion dark | 104 | #FBE0F1 on #21091D, 15.2 |
| Crimson Eclipse | 1C080D 400D18 70152B A92743 D9687D F2C5CD | events, editorial dark | 104 | #F2C5CD on #1C080D, 12.5 |
| Abyssal Teal | 061B20 0A3540 116071 168D9D 65C6CE D5F4F2 | data, health dark | 104 | #D5F4F2 on #061B20, 15.2 |
| Midnight Gold | 0B132B 1C2541 C9A227 F5F0E1 | luxury brands | 98 | #F5F0E1 on #0B132B, 16.1 |
| Royal Purple | 3C096C 7B2CBF C77DFF E0AAFF | premium tech | 98 | #E0AAFF on #3C096C, 7.8 |
| Cherry Noir | 0B090A A4161A E5383B F5F3F4 | bold editorial | 98 | #F5F3F4 on #0B090A, 18.0 |
| Berry Sorbet | 641220 85182A BD1F36 F7CAD9 | fashion, beauty | 98 | #F7CAD9 on #641220, 8.7 |
| Rose Blush | 590D22 C9184A FF8FA3 FFF0F3 | beauty, wedding | 98 | #FFF0F3 on #590D22, 12.6 |
| Forest Calm | 1B4332 2D6A4F 95D5B2 D8F3DC | eco, wellness | 98 | #D8F3DC on #1B4332, 9.4 |

## Pastel and chrome

| Name | Hexes | Best use | Item | Text on background, ratio |
|---|---|---|---|---|
| Baby Chrome | BDE0FE D4D4D8 FAD2E1 FFFFFF 334155 | soft launch pages | 101 | #FFFFFF on #334155, 10.4 |
| Lilac Silver | FFFFFF D8B4FE C9D0D6 A78BFA 2E1065 | beauty, wellness | 101 | #FFFFFF on #2E1065, 15.2 |
| Mint Glass | CCFBF1 94A3B8 67E8F9 F8FAFC 0F4C5C | clean tech | 101 | #F8FAFC on #0F4C5C, 9.1 |
| Candy Gloss | FFAFCC 8ECAE6 FFF275 C084FC 09090B | youth, pop | 101 | #FFF275 on #09090B, 17.3 |
| Frost Rose | FBCFE8 F8FBFF A8ADB2 9F2D55 242424 | fashion, cosmetics | 101 | #F8FBFF on #242424, 15.0 |
| Titanium Navy | CBD5E1 DBEAFE F8F1E8 3B82F6 0F172A | SaaS with one blue action | 101 | #F8F1E8 on #0F172A, 15.9 |
| Lavender Chrome | E9D5FF BAE6FD F0ABFC FFFFFF 1E1B4B | creator tools, night events | 101 | #FFFFFF on #1E1B4B, 16.0 |
| Peach Cocoa | FED7AA E9A8B7 D1D5DB FFF7ED 3A2A2A | warm beauty, lifestyle | 101 | #FFF7ED on #3A2A2A, 12.8 |
| Mint ramp | 0D6E5D 14A085 2EC7A4 6DE7C1 B5F5DB E8FFF5 | card tints, health | 102 | #111111 on #0D6E5D, 3.1 |
| Lavender ramp | B79AFF C9AEFF D9C5FF E6D9FF F2ECFF FAF7FF | light surfaces | 102 | #111111 on #B79AFF, 8.2 |
| Sky ramp | 78C6FF 9DD7FF BCE7FF D6F0FF EAF7FF F5FBFF | light surfaces | 102 | #111111 on #78C6FF, 10.2 |
| Apricot ramp | FFB347 FFC76B FFD895 FFE4B3 FFF2D9 FFF9ED | light surfaces | 102 | #111111 on #FFB347, 10.6 |
| Pink ramp | FF5CA8 FF7DB9 FFA6D0 FFC7E4 FFE3F1 FFF5FA | light surfaces | 102 | #111111 on #FF5CA8, 6.6 |
| Lavender | 4B2E83 6C44D9 9671F6 BCA6FF DDD0FF F5F2FF | soft productivity | 97 | #F5F2FF on #4B2E83, 9.4 |
| Peach Sorbet | 7A2E1E C24D33 FF7A59 FFA98A FFD6C2 FFF4EF | beauty, food | 97 | #FFF4EF on #7A2E1E, 8.7 |
| Pastel Dream | FFC8DD BDE0FE A2D2FF CDB4DB | kids, soft ui | 98 | #CDB4DB on #BDE0FE, 1.4 |
| Lavender Fields | 5A189A 9D4EDD E0AAFF F3E8FF | wellness, spa | 98 | #F3E8FF on #5A189A, 8.8 |

## Warm earthy

| Name | Hexes | Best use | Item | Text on background, ratio |
|---|---|---|---|---|
| Warm Mocha | 211B1A 382A28 60433D 916B60 C1A094 E8D8CE | luxury, hospitality | 99 | #E8D8CE on #211B1A, 12.2 |
| Forest & Olive | 17251F 344B3A 65745A A6A078 D6C99A F1EBDD | organic, refined | 99 | #F1EBDD on #17251F, 13.4 |
| Olive Luxe | 2B3A0A 4D6B17 7A9F2A B4D658 D9EC9A F5FAE6 | food, farm, outdoors | 97 | #F5FAE6 on #2B3A0A, 11.5 |
| Desert Sand | 3E2A1F 6B4426 A0673A D9A870 F4D9B6 FFF6E8 | interiors, travel | 97 | #FFF6E8 on #3E2A1F, 12.6 |
| Solar Flare | 241000 542300 914000 D16A08 FFB13B FFE7AE | energy, sport | 104 | #FFE7AE on #241000, 15.0 |
| Sunset Glow | 370617 9D0208 F48C06 FFBA08 | travel, food | 98 | #FFBA08 on #370617, 10.2 |
| Coffee House | 3E2723 6F4E37 C8A165 F3E5D8 | cafe branding | 98 | #F3E5D8 on #3E2723, 11.2 |
| Earthy Terracotta | 7F4F24 BC6C25 DDA15E FEFAE0 | home, decor | 98 | #FEFAE0 on #7F4F24, 6.6 |
| Vintage Paper | 606C38 283618 DDA15E FCF8DB | retro design | 98 | #FCF8DB on #283618, 12.0 |
| Golden Hour | 582F0E 7F4F24 E9C46A FAF3D2 | photography | 98 | #FAF3D2 on #582F0E, 10.3 |

## Bright, neon and fresh

| Name | Hexes | Best use | Item | Text on background, ratio |
|---|---|---|---|---|
| Coral Reef | FF6B6B FFA07A FFE66D 2EC4B6 | summer posters | 98 | #FFE66D on #FF6B6B, 2.2 |
| Neon Night | 0D0D0D 00F5D4 F15BB5 FEE440 | gaming, music | 98 | #FEE440 on #0D0D0D, 15.2 |
| Tropical Punch | FF006E FB5607 FFBE0B 8338EC | events, fun | 98 | #FFBE0B on #8338EC, 3.4 |
| Mint Fresh | 004B23 38B000 70E000 CAFD33 | health, apps | 98 | #CAFD33 on #004B23, 8.7 |
| Electric Cyan | 001F2E 003E5C 007EA7 00C2FF 7BEFFF E6FCFF | tech launch | 97 | #E6FCFF on #001F2E, 16.0 |
| Tropical Aqua | 004D4D 007E7A 00B3A6 34DCC7 A6F4EA E8FFFB | travel, health | 97 | #E8FFFB on #004D4D, 9.3 |
| Pistachio | 1B3B1A 2E5D2C 5B8F43 8FCF6A C7E9A5 F3FBE6 | wellness, food | 97 | #F3FBE6 on #1B3B1A, 11.7 |
| Glacier Blue | 0A1F44 0D3E7C 1579E6 5BAFF9 B9DEFF EAF6FF | fresh product, finance | 97 | #EAF6FF on #0A1F44, 14.8 |
| Ocean Breeze | 03045E 0077B6 00B4D8 CAF0F8 | travel, spa | 98 | #CAF0F8 on #03045E, 14.7 |
| Ice Blue | 023E8A 0096C7 90E0EF E0FBFC | finance, trust | 98 | #E0FBFC on #023E8A, 9.4 |
| Toxic Fallout | 0F1F17 263D20 4B681F 83A82D C5E66B F1FFD5 | gaming, bold lime | 104 | #F1FFD5 on #0F1F17, 16.3 |

## Neutral

| Name | Hexes | Best use | Item | Text on background, ratio |
|---|---|---|---|---|
| Midnight Slate | 111522 1E263B 303D59 536684 98A9C4 DCE3EF | professional SaaS | 99 | #DCE3EF on #111522, 14.1 |
| Chrome Storm | 101316 282D32 505961 858F99 C1CAD2 F1F4F6 | hardware, monochrome | 104 | #F1F4F6 on #101316, 16.9 |
| Slate Minimal | 212529 495057 ADB5BD F8F9FA | corporate, saas | 98 | #F8F9FA on #212529, 14.6 |
## Earlier library (role-ordered)
bg page, s surface, t text, p primary, a accent, n muted. Dark/light/mid is the theme. Where a role is missing, derive it; do not present it as part of the source.
"reel" = printed on a swatch card (small card text for Aquarium glow, a digit could be off); "verified" = copied from a cited source (historical colour books: a modern digitisation).

| Name | Hex by role | Theme | Best use | Source | bg/text ratio |
|---|---|---|---|---|---|
| Dusk garden | bg #0F5C45, t #FFFFFF, a #F28C28 | dark | garden, outdoor services | reel | 8.0 |
| Night water | bg #141B2D, t #F4F1EA, a #FF5A4E | dark | plumbing, water, utilities | reel | 15.2 |
| Storm roof | bg #0B0B0C, n #8A8D93, a #C8102E | dark | trades, security, automotive | reel | 5.9 (n) |
| Aquarium glow | bg #012438, t #DBF4FC, a #F16F1B | dark | museum, events, glowing hero art | reel | 14.0 |
| Glass studio | bg #DCA997, t #5C1310, a #23B781 | light | craft, homeware, beauty | reel | 6.5 |
| Citrus can | bg #FCDA25, t #2A272C, a #954BF6 | light | drinks, snacks, youth brands | reel | 10.7 |
| Neon engraving | bg #080808, p #F51A9B, a #00B9F1 | dark | art, music, drops | reel | add a light text |
| Autumn heritage | bg #1686A8, p #D71927, a #8B5A3C | mid | fashion editorial | reel | add an off-white text |
| Coffee house | bg #B7A89A, n #E8DCC6, a #722F37 | light | coffee, food, editorial | reel | 4.2 (a): large text only |
| Travel scrapbook | bg #B7D8F5, p #E10600, a #FFD700 | light | travel, kids, journals | reel | add a dark text |
| Sky and one red | bg #0099FF, t #FDFDFE, a #E8250E | mid | product landing | reel | 3.0: large text only |
| Red orange punk | bg #F42902, t #FDFDFF, a #CCFF00 | mid | clubs, events | reel | 4.0: large text only |
| Sapphire and jade | bg #0042AC, n #00D3FB, a #83FD80 | dark | voice, tech product | reel | add a light text |
| Black, cream, swap | bg #18181A, t #F3E7CC, a #B08A4E / #FF4F86 / #C8FF2E | dark + cream split | hotel, bakery, gym | reel | 14.4 |
| Space age glow | bg #090D16, p #2E4AD1, a #8CEAEF | dark | gradient hero | reel | add a light text |
| Neo-Swiss sweep | bg #04321E, p #D72F92, a #CFF367 | dark | posters, launches | reel | add a light text |
| Ethereal mist | bg #16112B, p #703DC6, a #CBEAFB | dark | music, wellness | reel | add a light text |
| Butter aura | bg #F7D37B, p #CF386D, a #3D1C4F | light | editorial posters | reel | add a dark text |
| Werner blues | bg #f1e9cd, s #7994b5, t #281f3f, p #657abb, a #6fb5a8 | light | editorial, science | verified | 12.7 |
| Werner greys and blacks | bg #f1e9cd, s #cbc8b7, t #252024, t2 #5b5c61, n #b7b5ac | light | neutral ramp with character | verified | 13.2 |
| Werner bloods and earths | bg #e9c49d, s-dark #4d3635, t #3f3033, p #c76b4a, a #b5493a | either | food, craft | verified | 7.6 |
| Wada 125 | bg #d1b0a7, t #40456a, p #0093a5 | light | calm product UI | verified | 4.6 |
| Wada 126 | bg #ebd3a2, t/p #1c4286, a #e2b540 | light | warm finance, editorial | verified | 6.6 |
| Le Corbusier earths | bg #f8d5b0, s #e8c29e, t #47332c, p #a86a5d, a #d28b7a | light | hospitality, interiors, portfolios | verified | 8.5 |
| Le Corbusier 1959 | bg #fffceb, t #080f15, p #a33a29, p2 #395a8e, a #f4bd48 | light | confident brand set | verified | 18.7 |
| Aizome indigo ladder | bg #192236, s #264348, t #C6C2B6, p #48929B, a #044F67 | dark (light: bg #C6C2B6, t #181B26) | one-hue apps, both themes | verified | 8.9 |
| Chinese sky and porcelain | bg #EEF7F2, s #AED9D4, t #2B3A4F, p #2775B6, a #6C9BCA | light | quiet product UI | verified | 10.6 |
| Risograph zine set | t #000000, p #ff48b0, p2 #0078bf, a #ffe800, a2 #00838a, a3 #f15060 | light | poster-like marketing | verified | add a paper bg |
| Solarized | bg #002b36, s #073642, t #93a1a1, p #268bd2, a #cb4b16 | dark (light bg #fdf6e3) | docs, dev tools | verified | 5.6 |
| SLSO8 dusk | bg #0d2b45, s #203c56, t #ffecd6, p #d08159, a #ffaa5e | dark | evening, ambient apps | verified | 12.6 |

More (55 in all, some approximate): `references/palettes.md`.
