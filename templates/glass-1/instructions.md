# Use the Glass theme

You are adding the Glass theme to a web page or app. It looks like thick, polished glass that floats over a softly lit
wall, and lets you see the wall through it: hard thin rims, a soft shadow to the lower right, and coloured light behind tinted pieces. Follow these instructions.

## Set up

1. Copy the whole folder except the two HTML pages and the two Markdown files. The style sheet loads the pictures from
   its own folder, so keep the files together. Nothing is loaded from the network.
2. Load the files and put the class `gl` on `<body>`:

   ```html
   <link rel="stylesheet" href="glass.css">
   <script src="glass.js" defer></script>
   <body class="gl">
   ```
3. Find the component in `manifest.md`, and copy its markup from `demo.html`, or from `glass.html` for items, cards and
   tints. Keep the `role`, `aria-*` and `data-gl-*` attributes: the styles and the script use them.
4. After you add markup with a script, call `GlassTheme.init(element)` once for the new element.

In a framework, you can leave out `glass.js` and set the same attributes yourself. Then also set `--gl-value` on
`.gl-range`, as `calc(17px + PART * (100% - 34px))`, where PART goes from 0 to 1.

## Build a page

- The wall (`.gl`) is part of the look: without beams of light and shade behind it, clear glass is invisible. Do not cover it with a flat
  colour. Its light repeats down the page, so every pane has an edge of light behind it.
- Put content on a few big `.gl-pane` pieces, and controls and cards on those. Do not go deeper than wall, pane, card, control.
- Most pieces are clear. Use `gl-violet` once in a group, for the main action, and `gl-aqua` for the second. `gl-rose`
  is only for what cannot be undone.
- Iridescent cards (`.gl-iris`) are for one or two things that matter on a page: a summary, a dialog.
- Leave room for the shadows, which fall to the lower right: 48px between panes, 26px or more between cards, 20px between buttons.
- Everything people type in is a milk-white plate in a clear tube: always put the input in a `.gl-box`.

## Re-theme

- **Tints:** change them in `:root` at the top of `glass.css`. The light on the wall is `--gl-glow` in the class of
  each tint: a brighter, more saturated version. Change both.
- **Keep the text readable:** `--gl-ink` is for light tints and `--gl-on-dark` for violet and rose. A tint in the middle
  suits neither: for 4.5:1 choose light or dark. White text on `gl-aqua` is too weak.
- **The wall:** `--gl-wall-light`, `--gl-wall-middle` and `--gl-wall-dark`. Text lies directly over them, because panes are clear. `--gl-wall-dark` is as
  dark as `--gl-ink-soft` allows (4.5:1): do not go darker. `--gl-wall-deep` is only at the sides, where no text is. For a quiet, neutral look, take
  three grays that are close to each other.
- **One piece:** set `--gl-c` and `--gl-dense` on it, and `--gl-lift` for its height.
- **Shape:** the rims are pictures with fixed corners: 42px on `.gl-pane`, 28px on `.gl-card`. For a pill with other
  corners, set `--gl-k`; do not set `border-radius`. A pill should be at least twice as high as its corner.
- The gradients of `.gl-iris`, the violet of the switch, slider, checkbox and progress, and the shadow in the `cast-*`
  pictures are fixed. Check those after a big change: for a wall that is not cool gray, tone the shadow with `filter` on `::before`.

## How the glass is drawn

- `::before` is the shadow and the coloured light, and `::after` is the body and the rim. Do not use them for something else.
- Each piece is its own stacking context. A popup inside one stays inside it; `.gl-listbox` lifts its parents while it is open.
- Do not use `overflow: hidden` on glass: it cuts off the shadow. `.gl-table-wrap` scrolls, and has padding for it.
- The middle of a piece is clear. Do not fill it with white to make text readable: use dark text, or put the text on a light plate.
- In Chromium browsers `glass.js` bends the wall at the rims of cards, tubes and buttons (not of the big panes, which would cost too much): it makes one SVG filter for each size and puts it
  in `--gl-bend`. In other browsers, or without the script, the drawn lines carry the look. If a page has very many pieces or they
  change size all the time, put `data-gl-flat` on their container.
- The pieces do not blur what is behind them. Only the backdrop of a modal dialog does. If you add a bar that stays over moving
  content, give it `backdrop-filter: blur(16px)` with the `-webkit-` prefix, a denser body, and `data-gl-flat`.

## Accessibility: keep this

- Text is `--gl-ink`, or `--gl-ink-soft` for quiet text. Do not use pale gray or white on clear glass.
- Fields, checkboxes, radios, switches and sliders have a dark hairline next to a white one: it makes them visible at 3:1 on light and shade. Keep it.
- The focus ring is 3px of `--gl-focus`, on buttons with a white ring inside it. Do not remove it.
- Current, chosen and wrong are never shown by colour alone: there is also an underline, a check mark, a position, or an icon with words.
- Icon-only buttons need an `aria-label`. `folder.svg` is decoration: `alt=""`.
- With `prefers-reduced-transparency` the glass becomes solid and the wall plain. With `prefers-contrast: more` pieces get a dark
  outline. With `prefers-reduced-motion` nothing moves. Keep these for anything you add.

## Avoid

- A white box with a blur and an even 1px border, milky fills, and soft wide bevels. That is frosted plastic, not this glass.
- Hard black shadows, shadows straight down, and light from another side.
- Long text on iridescent or tinted glass. Put it on a pane or a clear card.

## Browser support

Current versions of Chrome, Edge, Safari and Firefox: the theme uses `:has()`, `color-mix()`, relative colours
(`rgb(from ...)`), CSS nesting and `@property`. It was tested in Chrome only. The font is the one of the system. For the same
look everywhere, add a clean sans serif web font and put it first in `--gl-font`.
