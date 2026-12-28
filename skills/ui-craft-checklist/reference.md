# ui-craft-checklist: full rule list

Cite failures as section.rule (for example 6.5). Sizes and colours are estimates. "Suggested:" marks optional CSS.

## 1. Spacing and alignment
1. Use one spacing scale on a 4 or 8 pt grid. 13, 19, 27 px -> only `4 8 12 16 24 32` (4, 12 for tight gaps).
2. Use at most three spacing sizes per screen. 4, 8, 12, 24, 32 -> 8, 16, 32.
3. Group what belongs together. Equal gaps everywhere -> small inside a group, large between; a form label sits tight to its own field.
4. Give the same space under and above every section header. Gaps of 9, 58, 17 -> equal.
5. Put more space above a heading than below. `margin: 24px 0` -> `48px 0 8px`.
6. Give big text more room. Tight around a large heading or number -> gap about the small label's text height (`margin-top: 17px`).
7. Line everything up. Five left edges -> two.
8. Keep a side margin. Text touching the screen edge -> one consistent gutter.
9. Spread a photo screen out. Title, text and button stacked in the middle -> title at the top, button at the bottom, photo clear between.
10. Centre icons by eye. Play triangle at the exact middle -> nudged right, about 5% of the circle's diameter (estimate).
11. Align a ghost button by its label. Box edge on the heading, so the label sits indented -> label on the column edge, box hanging left (negative margin equal to its padding).
## 2. Type
1. Left-align long text. `text-align: center` -> `left`.
2. Keep body text regular and dark. `font-weight: 600` -> `400`; no thin pale grey either.
3. Tighten headlines. `line-height: 1.5` -> `1.1`.
4. Open up body text. Tight lines -> `line-height: 1.5` to `1.6`.
5. Cap line length. 91 characters -> about 65; `max-width: 65ch`.
6. Use fixed-width digits where numbers change or stack. Jiggling -> still. `font-variant-numeric: tabular-nums`.
7. Slash zeros in codes and IDs. "O or 0?" -> clear. Suggested: `font-variant-numeric: slashed-zero`.
8. Leave no word alone on the last line. Suggested: `text-wrap: balance` (headings), `pretty` (body).
9. Hang opening quotes outside the edge so letters line up. Suggested: `hanging-punctuation: first` (Safari only).
10. Use three text sizes, four at most. Many sizes and weights -> three (about 40, 19, 16 and 13 px; estimate), meta text all grey.
11. Set body text at 16 px or larger. Tiny body text -> `font-size: 16px` or more.
12. Make the number that matters big. A badge count as the hero -> today's result large, the count as a small line.
13. Swap the default font. Bold system sans headline -> a serif with one italic word.
## 3. Colour and surfaces
1. Design in black and white first, add colour last. Purple gradients early -> grey layout, then accent.
2. Keep one grey family, slightly tinted. Five different greys, or pure `#f4f4f4` -> `#e8eef9` style blue grey.
3. Reuse the brand colours. Nine new shades -> the three you have.
4. Vary lightness within one hue. Blues drifting cyan to violet -> `hsl(222 …)` steps. Exceptions are fine if deliberate.
5. Tint text on coloured blocks. `#000000` on yellow -> `#92400e`.
6. Keep contrast readable. Faint text on yellow, blue, navy or green -> clearly dark or white.
7. Mute colours in dark mode. `#0000ff` -> `#8ab4f8`.
8. Layer soft shadows in the background's own hue. One big grey shadow -> several small tinted ones. Use one light from above: shadows falling different ways -> all straight down, `box-shadow: 0 8px 12px -2px rgb(0 0 0/.22)`.
9. Smooth gradients, or drop them. Stripes, or text on a gradient card -> photo with text on a plain area.
10. Use one flat brand colour and solid headings. Purple to pink to blue gradients, gradient headline -> one flat accent, near-black headline.
11. Remove coloured glows. Purple halo under cards and buttons -> none.
12. Keep the accent for things people can tap. Accent on stats and decoration -> black stats, accent buttons and links.
13. Blur only the tab bar. Glass on cards -> flat cards, `backdrop-filter: blur(20px)` on the bar.
14. Check contrast in every state. Placeholder 1.6:1, hover 1.8:1, disabled 1.3:1 -> 4.8:1, 12:1, 6.1:1.
15. Soften dark mode. `#000000` with `#FFFFFF` -> `#131315` with softer grey text.
16. In dark mode, what is in front is lighter; do not just flip light mode. Ladder: page `#000000`, card `#1B1A1D`, sheet `#39383B`, button on the sheet `#474649` (approximate). Dim the page behind a sheet (about `rgb(0 0 0/.5)`, estimate).
## 4. Buttons and hierarchy
1. One filled button per screen. Three loud ones -> filled, outlined, text link.
2. Say what the button does. "Submit" -> "Pay $48.00"; "Get Started" -> "Book a class".
3. Label about half the button height, sides padded more than top. `padding: 24px 22px` -> `10px 20px`; toast `12px` -> `12px 24px`.
4. Keep labels on one line. Wrapped "Start free trial" -> wider button.
5. Keep destructive actions far from Save. Delete beside Save -> alone on the far left (`margin-right: auto`), plain red text.
6. Keep the main action in one spot, pinned. Jumps per step or scrolls away -> `position: sticky; bottom: 16px; width: 100%`.
7. Make the landing page CTA big. `font-size: 20px` -> `34px`.
8. Make controls look and feel clickable. Bare "Continue" text, no press state -> pill, `cursor: pointer`, pressed and hover states.
9. Make the recommended option stand out. Identical plan rows -> one highlighted "Most popular".
10. Use one radius on every card and button. Mixed corners -> one value. Nested corners: rule 13.1.
11. One badge per screen at most. AI, NEW, BETA, PRO pills -> one.
12. Name both actions in a dialog. "Are you sure?" Cancel / OK -> "Cancel your subscription?" with "Cancel subscription" and "Keep subscription", plus what will happen.
## 5. Forms
1. Label above every field. Placeholder that vanishes -> `<label for="email">`.
2. Validate each field on leaving it. Wall of red at submit -> `blur` + `input.checkValidity()`.
3. Say how to fix the error. Red border only -> "Enter a valid email, like name@example.com", linked with `aria-describedby`.
4. Explain disabled buttons. Grey "Continue" -> "Accept the terms to continue" under it.
5. Mark selection without relying on colour. Faint fill -> `border: 3px solid` plus a tick.
6. Pre-fill the obvious. Empty country, quantity 0 -> common values, recommended plan checked.
7. Autofill addresses. Four typed fields -> pick the street; `autocomplete="street-address"`, `address-level2`, `postal-code`.
8. Preview edits live. "Save & preview" -> update on every `input` event.
9. Show password rules before typing and tick them live. "Doesn't meet requirements" -> "8+ characters, 1 number, 1 symbol".
10. Mark optional fields. All look required -> "(optional)" in grey after Company and Phone.
11. Show the format up front. "Invalid date." -> "Format: DD/MM/YYYY" above the field, then repeat the date back in words.
## 6. Layout stability and states
1. Reserve space for late content. Banner or image pushes the button -> fixed-size slot.
2. Load with a skeleton in the final layout. Blank page and spinner -> grey blocks.
3. Show progress in flows. No count -> "Step 2 of 3" with `<progress value="2" max="3">`.
4. Name what is happening in long waits. "Searching" -> the step being checked.
5. Offer undo, not "Are you sure?". Dialog nobody reads -> act at once, toast with Undo.
6. Teach in empty states. "No projects yet" -> reason, suggestions and a "New project" button.
7. Restore scroll position on back. Top of list -> same place (`sessionStorage`).
8. End flows well. Plain "Ready" -> a clear, satisfying success moment.
9. Show text before assets. Spinner until all loads -> names and prices at once, images keep their space (`width`, `height`, `loading="lazy"`).
10. Keep the launch screen short. 2.5 s splash with spinner and percentage -> 0.4 s logo fade.
11. Ease text in on first open. Everything at once -> headline, subline, price, button fade up in turn, about 0.1 s apart, each about 0.3 s, about 10 px rise, ease-out (estimates).
## 7. Mobile and iOS
1. Never scroll sideways. Page slides under the thumb -> stays put.
2. Keep inputs and buttons above the keyboard. Hidden "Send" -> docked above it.
3. Stay clear of notch, home bar and corners. Button on the home bar -> raised. Suggested: `env(safe-area-inset-bottom)`.
4. Match the status bar to the screen. Mismatched strip -> same colour.
5. Test larger system text sizes. Clipped labels -> layout grows.
6. Test new screen sizes. Squashed photos and gaps -> flexible layout.
7. After an OS update, retest permissions, login links, privacy prompts and swipe smoothness.
8. Do not rely on instant notifications (they can be bundled), fixed Settings paths or an old build.
9. Keep the tab bar simple. White bar, five coloured icons and a raised plus -> four thin white icons, a dot under the active one. Labelled tabs are also fine (9.4).
## 8. Lists, tables and media
1. Right-align numbers in tables. Left-aligned amounts -> digits line up (`text-align: right`).
2. Align mixed sizes on the baseline. "$24 / month" centred -> `align-items: baseline`.
3. Use one card style. Grey, outlined and edge-bar rows -> one.
4. Use fewer dividers. Lines between everything -> space separates.
5. Crop photos to one shape. Circles, squares, arches or three heights -> one ratio and one baseline.
6. Let long names wrap. Running under the button -> two lines, no overlap.
7. Group long settings. One list -> labelled groups.
8. Make cards readable in one glance. Arrows, AI insight and cheer text -> a label and one number.
9. In comparisons, offer "Differences only". Full table -> only rows that differ, tinted, values bold.
10. Turn tables into labelled cards on phones. Sideways scroll -> `tr, td { display: block }` under 600px, labels from `data-label`.
11. Let the best photo fill the screen. Photo in a card on a purple gradient -> full bleed with a scrim: `linear-gradient(rgb(0 0 0/.45), transparent 30%, transparent 65%, rgb(0 0 0/.65))` (estimate).
12. Give failed avatars a fallback. Broken-image icon -> tinted circle with initials.
## 9. Copy
1. Sentence case, no all-caps sentences. "Save Changes", "PLACE YOUR BID" -> "Save changes".
2. One-line titles. Three-line slogan -> a title that fits.
3. One or two word labels on tiles and tabs.
4. Label every icon. Bare tab bar -> "Home", "Saved", "Cart".
5. Write dates like people. Raw timestamp -> "Just now", "Yesterday", "Tuesday".
6. Show the full price early. Subtotal only -> shipping, tax and total in the cart.
7. Say what the product does. "Reach new heights" -> "Log each workout and watch your pace improve."
8. Sell the outcome on a paywall. Long feature checklist -> the goal the buyer gets, one line about how, a free trial button.
9. Cut text that does not say what the app does. Generic paragraph, rating line, "Learn More", stat tiles -> one title, one line, one button.
10. Drop the label above the title. Small "AI-powered" pill over the headline -> nothing.
## 10. Not AI-made
1. One icon set. Mixed coloured icons -> one thin line set.
2. Real names and photos. Placeholder people and blobs -> real content.
3. A real app icon. Letter in a gradient square -> a drawn mark.
4. Motion smooth, or none. Stuttering (~7 fps) -> smooth.
5. Fade groups as one. Each layer faded -> `opacity` on the parent.
6. Small reactions on hover and click. Dead cards -> subtle response.
7. Finish the link preview. "localhost:3000" and "?" -> image, title, one line (`og:` tags).
8. Forgive typos in search. "sneekers" gives nothing -> fuzzy match (`Fuse`, `threshold: 0.4`); offer "Recently viewed".
9. No emojis as decoration. Sparkle, rocket, fire in headings and buttons -> none, or a plain icon.
10. Show real screens, not 3D shapes. Orb, ring and cube -> a real map or product screen.
11. Give the brand a human mark. Polished, look-alike logo -> a hand-drawn character or sketch on flat colour, plain small print around it.

## 11. Footers
1. Build around one large element. Blank link footer -> one illustration, photo, huge wordmark, logo or shape; link columns stay small and quiet.
2. Keep links in the calm part of the picture. Art in the lower 45 to 60%, no box, fading into the page colour.
3. Use a simple top layout. Logo and two-line blurb left (~40%), three headed link columns right, social row, hairline, credit and copyright.
4. Stick to one hue plus paper or black. A second colour only in one spot, to pull the eye.
5. Keep text readable over photos. White links over detail -> flat sky or a top fade behind them.
6. Match the footer colour to the picture above. Unrelated band -> a colour taken from the photo (lime trailer, lime footer).
7. Let the footer arrive with the scroll. Hard cut to links -> one of: a frosted panel sliding over the hero (`rgb(20 30 28/.55)`, `blur(18px)`, estimates; or keep glass to the tab bar, 3.13); a photo fading in behind, headline turning white; parallax, the footer rising while the photo moves slower; stepped section edges (`clip-path`).
8. Or give the big word or logo a trick. Static wordmark -> letters stretching down by different amounts on scroll; a huge logo half behind the footer, covered half blurred; a hovered letter swapping to a photo in about 0.2 s (estimate).

## 12. Layout density
1. Pick density by the job. Dashboards and data tables -> compact (scan, compare). Landing pages and onboarding -> spacious (read, decide). Comfortable is the default middle.
2. Change density with spacing and row height, not smaller type. Row heights: 56, 48, 40 px.
3. Keep the tap area at 48 px even in 40 px rows.
4. Let people choose where you can. One fixed density -> a "Density" segmented control as a user setting.

## 13. Finer points
1. Concentric radius: same radius inside and out -> inner = outer minus the gap, `calc(48px - 18px)`.
2. Alpha borders: solid `#e4e4e7` -> `rgb(0 0 0/.12)`, which blends into any surface.
3. Even lightness across hues: `hsl()` steps -> `oklch(76% var(--c) var(--h))`.
4. Gradient with a grey middle: `linear-gradient(90deg,#2563eb,#f59e0b)` -> `linear-gradient(90deg in oklch,#2563eb,#f59e0b)`.
5. Match icon stroke to the text stem: 1.5px icon beside 3.9px text -> `stroke-width: 2.6` (3.9px).
6. Carousel cards sliced at the edge -> `mask: linear-gradient(90deg,#0000,#000 15% 85%,#0000)`.
7. White product photo boxes on a tinted tray -> `img { mix-blend-mode: multiply }`.
8. Hero button under the mobile browser toolbar: `100vh` -> `100dvh`.
9. Dark depth in lightness: page 15%, card 22%, menu 30% (`#141417` menu -> `#2d2d33`).
10. Logo wall: size by visual weight, not equal height (wordmarks smaller, compact marks larger).
11. Testimonials: a row of three star cards -> each quote paired with a result number, product image, service or real photo.
12. Visual quantity pickers: show the count and limit in words; when selling by case, keep the piece conversion visible.

## 14. UX laws as rules
| Law | Rule |
|---|---|
| Hick | One main button per screen |
| Fitts | Big main button near the thumb, not a tiny top-right link |
| Jakob | Use the familiar tab bar, not an invented menu |
| Miller | Break long forms into steps with progress |
| Peak-end | End onboarding on a success moment, not "Setup complete" |
| Doherty | Show something within 0.4 s of the tap (skeleton, first result) |
| Tesler | The app pre-fills what it can; the user confirms |
| Aesthetic-usability | A good-looking page is judged easier; style the working one |
| Von Restorff | One accent, only on the main button |
| Goal-gradient | Show the remaining steps of a setup checklist |

## Pass order and line length
- Pass in this order and fix before moving on: structure and spacing (1, 8, 12), type (2), colour (3), components (4, 5), states and mobile (6, 7), copy (9), finish (10, 11).
- Line length: about 65ch, acceptable range 45 to 75.

## Example: price breakdown and button hierarchy
Right-aligned tabular rows before the pay button, a pressed state, and the second action as a text link.

```html
<style>
  dl { display:grid; grid-template-columns:1fr auto; gap:8px; margin:0 0 24px; font-variant-numeric:tabular-nums; }
  dt, dd { margin:0; }  dd { text-align:right; }
  .primary:active { transform:translateY(1px); }
  .link { display:block; margin:8px auto 0; padding:12px; border:0; background:none; font:inherit; text-decoration:underline; cursor:pointer; }
  @media (prefers-reduced-motion:reduce) { .primary:active { transform:none; } }
</style>
<dl>
  <dt>Plan</dt><dd>$27.00</dd>
  <dt>Pickup</dt><dd>$4.00</dd>
  <dt>Tax</dt><dd>$2.48</dd>
  <dt><b>Total</b></dt><dd><b>$33.48</b></dd>
</dl>
<button class="primary">Start plan · $33.48</button>
<button class="link" type="reset">Clear form</button>
```

## Libraries to name in a prompt
Naming one library steers an agent better than "make it look good". Price and counts change: check the site, and confirm before installing.
| Library | Use for | Price |
|---|---|---|
| beUI (beui.dev) | animated React / React Native components | free |
| Liquid Glass UI (liquidglass.onemorethink.dev) | refracting glass | free |
| Transitions.dev | menu, modal and dropdown transitions for agents | free to start |
| EvilCharts (evilcharts.com) | animated charts (Recharts, shadcn registry) | free |
| BoardUI (boardui.com) | finance and dashboard kit | free to start |
| Bencho (bencho.dev) | tunable UI blocks | free to start |
| Arc UI (uiarc.dev) | React components with an MCP server for agents | free to start |
| Kobra (kobra.systems) | components with sound | free to start |
| HorizonX (horizonx.so) | kits and shaders | paid |

## Features and patterns worth having
A menu to pick from, not rules.

Website features:
- Find and move: site search; sticky headers (stay on scroll); mobile menus; back to top; skip to content (keyboard jump).
- Feedback: loading animations; hover states; progress bars (also a scroll progress bar); error state; success state; confirm modals (before irreversible actions; prefer undo where you can, 6.5).
- Small helpers: password toggle (show or hide); copy buttons; contact button (can float); dark mode toggle; background picker (a bottom sheet of photo thumbnails).
- Content and upkeep: expandable FAQ sections; updated dates; print stylesheet; cookie banner; UTM tracking (records campaign source).

SaaS patterns:
- Optimistic UI Updates (show the result at once, then "Saved"); Autosave Functions ("Saving..." to "Saved"); Graceful Error Recovery (banner says work is safe, offers Retry).
- Skeleton Loaders (placeholder rows); Loading and Empty States (reason plus a create button).
- Command Palette (⌘K search and run); Keyboard Shortcuts (shown as keycaps); Persistent Sidebar Navigation (only content changes).
- Debouncing (one call after typing stops); Throttling (cap calls during a stream of events); Smart Form Validation (error while typing, then "Looks good").
- Reusable Data Table (same columns, any data); Advanced Data Filtering (removable chips, live count); Bulk Actions On List (floating bar for selected rows).
- Tier-Based UI Indicators (plan badge and usage limit); Onboarding Data Capture (one question per screen with progress); Referral and Affiliate Pages (link, copy, earnings).
- Custom 404 Page (way back home); Mobile-Optimized SaaS Layouts (columns restack); Destructive Action Protection (type DELETE to confirm).

## Design terms
- **Kerning:** space between one pair of letters. **Tracking:** even spacing across all letters.
- **Leading:** space between lines. **x-height:** height of lowercase letters.
- **Widow:** one word alone on the last line. **Line length:** characters per line, about 65 is best.
- **Optical centre:** centred by eye, not by math. **Tabular numbers:** every digit the same width.
- **OKLCH:** colour space where equal lightness looks equal.
- **Layout shift:** content jumping as things load. **Safe area:** screen clear of notch and home bar.
- **Touch target:** the tappable area, not just the icon. **Affordance:** a visual cue for how to use something.
- **Combobox:** a text field that filters a list. **Progressive disclosure:** show more only when needed.
- **Optimistic update:** show the result before the server confirms.
- **Stagger:** items animate one after another. **Origin-aware:** animates out of what you clicked.
- **Interruptible:** can change course mid-animation. **Shared element:** one element grows into the next view.
