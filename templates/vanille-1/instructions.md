# Use the Vanille theme

You are adding the Vanille theme to a web page or app. It looks like thick matte cream slabs on a warm wall:
flat faces, few colours, crisp geometric glyphs, and depth only from edges and shadows. Follow these
instructions.

## Set up

1. Copy `vanille.css` and `vanille.js` into the project. They need no other files, fonts or network.
2. Load them, and put the class `va` on `<body>`:

   ```html
   <link rel="stylesheet" href="vanille.css">
   <script src="vanille.js" defer></script>
   <body class="va">
   ```
3. Find the component in `manifest.md`, and copy its markup from `demo.html`, or from `vanille.html` for the
   rating, the colour dots and the coloured buttons. Keep the `role`, `aria-*` and `data-va-*` attributes:
   both the styles and the script use them.
4. After you add markup with a script, call `Vanille.init(element)` once for the new element.

In a framework, you can leave out `vanille.js` and set the same attributes yourself. Then also set
`--va-value` on `.va-range`, as `calc(19px + PART * (100% - 38px))`, where PART goes from 0 to 1.

## Compose a page

- Everything sits on a slab, `.va-slab`. Lay slabs out as full-width strips and as halves, with `.va-page` and
  `.va-grid`. One slab holds one group of controls. Do not put a slab inside a slab; menus, lists and dialogs
  are the only things that lie on top of one.
- Alerts and dialogs have their own surface: put them straight on the wall.
- Three signs, each with one meaning:
  - **Chocolate outline:** where you are (current page, tab or number, selected row), or the text field in use.
  - **Coloured face:** something that is on, or that you can press.
  - **Two parts, coloured cap and cream body:** a glyph with its content, as in `.va-key`, `.va-alert`,
    `.va-end` and `.va-accordion`.
- One `.va-btn--primary` in a group. Cream `.va-btn` for the others. `.va-btn--danger` only for what cannot be undone.
- Keep colour scarce. On a slab, one or two coloured things next to cream ones is enough. Give neighbouring chips
  different colours and different shapes.
- Use the icons of the theme. If you need another, draw it in a 24 by 24 box, from circles, triangles, squares and
  straight lines, filled or with a line of 2.2, and add it like the others: `.va-icon--NAME { --i: url(...); }`.

## Change the theme

- Change tokens in `:root` at the top of `vanille.css`, not the components. The light hover and press tints of
  cream parts are written in the components: if you change `--va-cream` a lot, change those too.
- For other colours, keep the ladder from light to dark, with two faces dark enough for light text.
- If you change the wall, give `--va-shade` a darker, more saturated tone of it. A grey or black shadow looks dirty.
- The light comes from the upper left. Anything you add needs a bright rim there and its shadow down and to the
  right. Use the ready-made shadows: `--va-edge` with `--va-cast` for raised things, `--va-groove` and
  `--va-dent` for hollows.

## Accessibility: keep this

- Text is `--va-ink`, or `--va-ink-soft` on cream and the wall only. On `--va-cocoa`, `--va-chocolate` and
  `--va-error` it is `--va-on-dark`. Put no text on `--va-terracotta`: neither text colour is readable on it.
- Do not lighten `--va-line`. It is what makes a cream field visible on a cream slab, at 3:1.
- The focus ring is `--va-focus`, 3px with a gap. Text fields show the chocolate outline instead. Do not remove
  either.
- Each meaning has a colour and a shape: info is a square, success a circle, warning a triangle, error a hexagon.
  Always show the shape and a word too, also in badges.
- Icon-only buttons need an `aria-label`. Fields need a `<label>`.
- Controls are 46px high, and the smallest target is 26px. Do not go lower on touch screens.
- Motion stops when the user asks for reduced motion. Keep that for anything you add.

## Avoid

- Gradients, gloss or texture on faces: they are flat and matte.
- Pure white, pure black and cool greys.
- Thin line icons, sharp corners, and borders on slabs.

## Browser support

Current versions of Chrome, Edge, Safari and Firefox: the theme uses `:has()`, `color-mix()` and CSS masks.
The font is Avenir Next where the system has it, and otherwise a similar geometric font. To use a web font, change
`--va-font`.
