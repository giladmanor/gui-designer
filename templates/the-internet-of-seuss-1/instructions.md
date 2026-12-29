# Use The Internet of Seuss theme

You are adding The Internet of Seuss theme to a web page or app. It looks like a picture book drawn in ink: crooked thick boards and
pointing signs with hatched sides, flat bright colour, capitals cut from paper, tufted trees. Follow these instructions.

## Set up

1. Copy `the-internet-of-seuss.css`, `the-internet-of-seuss-parts.css`, `the-internet-of-seuss-pen.js`, `the-internet-of-seuss.js` and `the-internet-of-seuss-letters.ttf` into one folder.
   Nothing is loaded from the network.
2. Load them in this order, and put the class `ds` on `<body>`:

   ```html
   <link rel="stylesheet" href="the-internet-of-seuss-parts.css">
   <link rel="stylesheet" href="the-internet-of-seuss.css">
   <script src="the-internet-of-seuss-pen.js" defer></script>
   <script src="the-internet-of-seuss.js" defer></script>
   <body class="ds">
   ```
3. Find the component in `manifest.md`, and copy its markup from `demo.html` or `the-internet-of-seuss.html`. Keep the `role`, `aria-*` and
   `data-ds-*` attributes: the styles and the scripts use them.
4. The pen draws elements that you add later by itself. For behaviour (tabs, menus and so on) in markup added later, call
   `InternetOfSeuss.init(element)` once.

In a framework, keep `the-internet-of-seuss-pen.js`. It appends one `<svg class="ds-ink">` to each element that it draws, and puts it back if
it is removed. You can leave out `the-internet-of-seuss.js` and set the same attributes yourself. Then also set `--ds-value` on `.ds-range`, as
`calc(21px + PART * (100% - 42px))`, where PART goes from 0 to 1. If the server renders the page, the drawings appear when the
script runs; until then boards have a plain outline.

## Build a page

- Put content on boards, on the paper. Give neighbours different colours, and leave some boards white, above all behind tables.
- Start a board with a `.ds-sign` for its heading. Change its direction and colour from board to board.
- Use one or two roofs, one platform on braces and one group of trees on a page. They are decoration: `aria-hidden="true"`.
- Points mean something: use `.ds-place--right` for the current place or Next, and `.ds-place--left` for Previous.
- One `.ds-btn--primary` in a group. `.ds-btn--danger` only for what cannot be undone.
- Tilt signs, buttons and big words, by up to about 4 degrees. Never tilt fields, tables or paragraphs.
- Leave room for the thickness and the crooked corners: 30px or more between boards, 14px between buttons.
- Do not use `overflow: hidden` on a drawn element: its side lies outside its box. For something that scrolls, put a scrolling
  element inside a board, as `.ds-table-wrap` does.
- Every drawn element is its own layer (`isolation: isolate`). A popup inside a board needs a `z-index` on that board while open.

## Lettering

- The display font is for signs, buttons, tabs, titles and names: a few words, 15px or larger. It has only capitals, A to Z,
  Hebrew, digits and common punctuation. Accented letters fall back to another font: for such languages put your own font first in
  `--ds-font`.
- Write text in normal case. The font turns small letters into smaller capitals, and screen readers read it normally.
- Do not add `letter-spacing` to it: browsers then stop alternating the two cuts, and double letters become twins.
- Paragraphs, labels, fields and tables use `--ds-font-text`.

## Hebrew and right to left

- Put `lang="he" dir="rtl"` on `<html>`, or on the part that is in Hebrew. The same classes work; see `hebrew.html`.
- The display font has the 22 letters, the final forms ך ם ן ף ץ, maqaf ־, geresh ׳, gershayim ״ and ₪. It has no niqqud: leave
  vowel points out of signs, buttons and titles. Use it from 16px, better 18px, up.
- Hebrew body text comes from a system font, because `--ds-font-text` names Latin fonts first. For the same look
  everywhere, add a plain Hebrew web font to that token.
- `.ds-sign` and `.ds-place--right` point forwards, so to the left in right-to-left text, and `.ds-sign--left` and
  `.ds-place--left` point back. Keep the same class for Next and Previous in both directions. `.ds-strut` does not swap, and the
  thick side of a board may be on either side.
- In your own CSS use logical properties, such as `margin-inline-start`.
- In `the-internet-of-seuss.js` the Left and Right keys on tabs follow the order of the tabs in the markup, not the screen: Right goes to the
  next tab, which in right-to-left text is on the left. Swap the two keys if you use tabs there.

## Recolour

- **One element:** add a colour class, such as `ds-lime`, or set `--c` and `--side`.
- **The whole theme:** change the tokens in `:root` at the top of `the-internet-of-seuss.css`. Keep faces light and strong, with a contrast of
  5:1 or more against `--ds-ink`; make each side a darker, more saturated tone of its face, but light enough that ink hatching
  still shows on it. `--ds-blue` and `--ds-red` carry white text, so there the side is the lighter one.
- Icons and knobs take their colours from CSS. Their ink is fixed black, in `the-internet-of-seuss-parts.css`.
- **The drawing:** `--ds-line` and the depth tokens for all, `--slack` for how crooked. These are read when an element is drawn:
  on its first appearance, and when its size or class changes. Colours can change at any time.
- If you dislike one outline, set `data-ds-seed` to any number on that element.

## Accessibility: keep this

- Text is `--ds-ink`, on dark faces `--ds-on-dark`. No text on hatched sides.
- The focus ring is 4.5px of `--ds-focus` with a gap, because ink lines lie around everything. Do not make it thinner.
- Each meaning has an icon and a word as well as a colour. Keep both, also in badges and alerts.
- Icon-only buttons need an `aria-label`.
- Motion stops when the user asks for reduced motion. Keep that for anything you add.

## Avoid

- Soft shadows, gradients, blur and evenly rounded corners. Depth is always a drawn side with hatching.
- Muted or gray boards, except for what is disabled.
- Animating the width or height of a drawn element: it is drawn again for every frame. Animate `translate`, `rotate` or colour.
- Characters, phrases or titles from existing picture books. The theme is a way of drawing; write your own words.

## Weight and browsers

About 0.15 MB of files. Drawing a full page takes a few hundredths of a second. The theme uses `:has()`, `color-mix()`, CSS masks and individual transforms: current versions of Chrome, Edge,
Safari and Firefox have them. It was tested in Chrome only.
