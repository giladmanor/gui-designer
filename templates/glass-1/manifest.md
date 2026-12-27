# Glass: manifest

Thick, clear, polished glass that floats over a wall with beams of light and shade, which you see through every piece.
Edges are hard thin lines; only the shadows on the wall are soft. Coloured pieces throw their own light on the wall.
One light from the upper left; it leaves the glass at the lower right, where every rim is brightest.

## Files

| File | Purpose |
|---|---|
| `glass.css` | The theme: tokens, tints, icons and every component. |
| `glass.js` | Behaviour that CSS cannot do: tabs, menu, suggestions, tags, sorting and so on. Also the bending of the wall at the rim, in Chromium browsers. No dependencies. |
| `rim-pane.png`, `rim-pane-b.png`, `rim-card.png`, `rim-card-iris.png`, `rim-pill.png`, `rim-pill-b.png`, `rim-bar.png`, `rim-disc.png`, `rim-orb.png` | The rims: bright line, dark refraction line, second line of the thickness, and crescents of light that follow the curve. 9-slice pictures for `border-image`, at four times the size. `rim-bar.png` is the pill for long pieces: its lines fade in the middle. The two with `-b` catch the light in another place; every second pane, button, badge, item and tag gets them. |
| `cast-pane.png`, `cast-card.png`, `cast-pill.png`, `cast-disc.png` | What clear glass does to the wall behind it: a soft ring of shadow, open in the middle, and a small patch of light. Also 9-slice. |
| `folder.svg` | Picture: a folder of three layers of glass. |
| `glass.html` | Compact component reference: buttons, items, cards, tints, icons. |
| `demo.html` | The components in use on a user profile page. Copy markup from here. |
| `manifest.md` | This file. |
| `instructions.md` | Prompt for an agent that uses the theme. |

The `<style>` blocks in the two HTML files only lay out those pages. They are not part of the theme.

## Component reference

Selectors are in `glass.css`. "Example" is a `data-demo` value in `demo.html`, or an id in `glass.html` if it starts
with `#`. Interactive components have hover, press (`:active`) and keyboard focus states. Only further states are listed.

TINT is one of the classes `gl-violet`, `gl-rose` (both dark, with white text), `gl-aqua`, `gl-sky`, `gl-pink`,
`gl-peach`, `gl-lilac`, `gl-milk`. It sets the colour of the glass and of its light on the wall. Without one, the glass is clear.

### Page and glass

| Component | Selector | Variants and parts | Example |
|---|---|---|---|
| Page root, the wall | `.gl` on `<body>` | none | both pages |
| Page column | `.gl-page` | max width 1180px | both pages |
| Big pane that holds the rest | `.gl-pane` | none | `#overview` |
| Card | `.gl-card` | TINT; `.gl-iris`: iridescent, warm; `.gl-iris.gl-iris--cool`: iridescent, aqua and blue | `#clear-card`, `#iris`, `#iris-cool` |
| Clear tube for a line of text | `.gl-tube` | none | `breadcrumb` |
| Stack, row, columns | `.gl-stack`, `.gl-row`, `.gl-grid` | `--gl-min` on the grid: the narrowest column, 340px | `alerts` |
| Headings | `.gl-display`, `.gl-title`, `.gl-legend` | none | `heading` |
| Quiet text, link, divider | `.gl-soft`, `.gl-link`, `.gl-divider` | none | `footer`, `menu` |
| For screen readers only | `.gl-hidden` | none | `file` |
| Icon | `.gl-icon` with `.gl-icon--home` and so on | size `--gl-icon`, 22px; colour: the text colour | `#icons` |

### Actions

| Component | Selector | Variants, parts and states | Example |
|---|---|---|---|
| Button | `.gl-btn` | TINT: `gl-violet` main, `gl-aqua` second, `gl-rose` danger; `.gl-btn--text`, `.gl-btn--small`; `disabled`; `aria-busy="true"` with `.gl-spinner`; `aria-pressed="true"` with `data-gl-toggle` | `button-primary`, `#tints`, `#toggles` |
| Round button | `.gl-btn.gl-btn--icon` | TINT; `.gl-btn--ring`: iridescent ring; needs `aria-label` | `button-icon`, `#overview` |
| Place: nav link, tab, page number | `.gl-place` in `.gl-places` | current: `aria-current` or `aria-selected="true"`; `disabled` or `aria-disabled="true"`; `.gl-places--pages`: wider numbers | `nav`, `tabs`, `pagination` |
| Breadcrumb | `.gl-breadcrumb.gl-tube` | current: `aria-current="page"` | `breadcrumb` |

### Fields

| Component | Selector | Variants, parts and states | Example |
|---|---|---|---|
| Field | `.gl-field` in `.gl-form` | `.gl-field--wide`: both columns | `text` |
| Label and notes | `.gl-label`, `.gl-required`, `.gl-count`, `.gl-help`, `.gl-error` | none | `email`, `url` |
| Tube around an input, select or text area | `.gl-box` | `.gl-box--area` for a text area; on the input: `aria-invalid="true"`, `readonly`, `disabled` | `url`, `textarea`, `select` |
| Icon inside the plate | `.gl-mark` | `.gl-mark--start`: at the start | `date`, `search` |
| Round button beside the plate | `.gl-end` | `.gl-end--violet` | `password`, `number`, `search` |
| Text field with suggestions | `.gl-box` with `role="combobox"` and `.gl-listbox` | `hidden` on the list | `combobox` |
| Tags | `.gl-box.gl-tags` around `.gl-plate` | `.gl-tag` with a `button.gl-end` | `multiselect` |
| Slider | `input.gl-range` | `--gl-value` is set by the script | `range` |
| Colour well | `input.gl-swatch` in `.gl-box` | none | `color` |
| File drop area | `label.gl-drop` | `.is-dragover` | `file` |

### Choices

| Component | Selector | Variants, parts and states | Example |
|---|---|---|---|
| Label of a choice | `label.gl-choice` in `.gl-choices` | none | `radio` |
| Checkbox, radio, switch | `.gl-check`, `.gl-radio`, `.gl-switch` | checked, `disabled`; partly checked with `data-gl-mixed` | `checkbox`, `radio`, `switch` |
| Choice as a piece of glass | `label.gl-item` | a name in `<b>` and a `.gl-soft` line; the control first or last; `.gl-chip`; checked; `.gl-item--slim`: lower, for one line | `#items`, `radio` |
| Segmented control | `.gl-segmented` | each part is a `label.gl-segment` with an `input.gl-hidden` | `segmented` |

### Data and messages

| Component | Selector | Variants, parts and states | Example |
|---|---|---|---|
| Brand, small avatar | `.gl-brand`, `.gl-avatar` | none | `app-bar` |
| Round picture with an iridescent rim | `.gl-orb` around `.gl-orb__core` | size `--gl-d`, 176px | `avatar`, `#toggles` |
| Badge | `.gl-badge` | TINT | `badges` |
| Chip | `.gl-chip` | `.gl-chip--small`, TINT | `menu` |
| Progress | `.gl-progress`, `.gl-progress__text` | bar `.gl-meter` with `--gl-value`; ring `svg.gl-ring` with `--gl-part` (0 to 100), and its circles `.gl-ring__track`, `.gl-ring__edge`, `.gl-ring__value` | `progress` |
| Table | `.gl-table` in `.gl-table-wrap` | `.gl-sort`, `aria-sort` (its arrow points up for ascending, down for descending); a row with a checked `.gl-check` is lilac with a violet edge | `table` |
| Message | `.gl-alert` with a `.gl-chip` | `gl-sky` info, `gl-aqua` success, `gl-peach` warning, `gl-pink` error | `alerts` |
| Tooltip | `.gl-tooltip` in `.gl-tip` | `.is-open` keeps it open | `tooltip` |
| Menu | `.gl-menu` | `.gl-menu__danger` | `menu` |
| Dialog | `.gl-card.gl-dialog` | `.gl-iris`; on a `<dialog>` it is modal | `dialog` |
| Accordion | `.gl-accordion`, `.gl-accordion__item` | `summary.gl-btn.gl-accordion__head` with a `.gl-ringlet`, `.gl-accordion__body`; `open` | `accordion` |
| Empty state | `.gl-empty` | `.gl-empty--wide`: picture beside the text | `empty-state` |
| Footer | `.gl-card.gl-footer` | none | `footer` |

`.is-hover`, `.is-focus` and `.is-active` show a state of `.gl-btn` and `.gl-box` in a still sample.

## What can be changed

The tokens at the top of `glass.css`:

| Tokens | What they set |
|---|---|
| `--gl-violet`, `--gl-aqua`, `--gl-sky`, `--gl-pink`, `--gl-peach`, `--gl-lilac`, `--gl-rose`, `--gl-milk` | The tints |
| `--gl-wall-light`, `--gl-wall-middle`, `--gl-wall-dark`, `--gl-wall-deep`, `--gl-wall-span` | The wall: the beam of light, its edge, the shade, the deepest shade at the sides of the page, and the distance from one beam to the next |
| `--gl-ink`, `--gl-ink-soft`, `--gl-on-dark`, `--gl-error-text` | Text |
| `--gl-line`, `--gl-focus` | Edge of controls, focus ring |
| `--gl-shade` | Shadow colour, as "r g b" |
| `--gl-font`, `--gl-size`, `--gl-size-small`, `--gl-size-title`, `--gl-size-display` | Type |
| `--gl-control`, `--gl-gap`, `--gl-pad`, `--gl-speed` | Sizes, space, motion |

On one piece of glass:

| Property | What it sets |
|---|---|
| `--gl-c`, `--gl-dense` | Colour of the glass, and how much of it there is (0 clear, 1 solid; clear pieces .05, light tints about .5, dark tints .86) |
| `--gl-glow` | Colour of the light that a tinted piece throws on the wall |
| `--gl-shine` | How bright the light inside is, 0 to 1 |
| `--gl-lift` | Height above the wall, in px: moves the shadow and the glow |
| `--gl-gleam` | Strength of the light, 1 at rest |
| `--gl-bend` | The filter that bends the wall at the rim; set by the script |
| `--gl-k` | Scale of the rim on pills: `calc(20 / 27)` gives corners of 20px |

## Script hooks

| Attribute | Effect |
|---|---|
| `data-gl-reveal` | Shows and hides the password in the same `.gl-box` |
| `data-gl-step` | Step button for a number field: `-1` or `1` |
| `data-gl-value-of`, `data-gl-unit` | An `<output>` that shows a control's value, with a unit |
| `data-gl-count-of` | Counts the characters of a field with `maxlength` |
| `data-gl-validate` | Turns the error state on and off |
| `data-gl-mixed`, `data-gl-all` | Partly checked at the start; checks every row of the table |
| `data-gl-toggle` | A button that stays down: switches `aria-pressed` |
| `data-gl-flat` | No bending at the rim, for the piece it is on and all pieces in it |
| `data-gl-file` | Shows the name of the chosen file |
| `data-gl-open` | Opens the `<dialog>` with this id |
| `data-gl-keep-open` | A menu that stays open, for a sample in the page |
| `data-gl-pages`, `data-gl-move` | Pagination; its Previous (`-1`) and Next (`1`) buttons. Sends the event `gl-page` |

Tabs, menus and suggestions work from their `role` and `aria-controls`.
