# Furry Fun: manifest

Soft toys as an interface: plush pads with a fuzzy outline, dyed long fur, stitched felt and embroidery, in pastel
dyes on a sky-to-pink wall. One soft light from the upper left.

## Files

| File | Purpose |
|---|---|
| `furry-fun.css` | The theme: tokens, dyes and every component. |
| `furry-fun-parts.css` | Pictures that have to be inside a style sheet: the fuzzy outlines (masks), the embroidered icons and the stuffed shapes. Generated: do not edit it by hand. Load it before `furry-fun.css`. |
| `furry-fun.js` | Behaviour that CSS cannot do: tabs, menu, suggestions, tags, sorting and so on. No dependencies. |
| `pile.webp` | Texture: short soft pile in small tufts. Gray, tinted by CSS. Seamless, 520px. |
| `fur.webp` | Texture: long fur in overlapping locks. Gray, tinted by CSS. Seamless, 900 x 640px. |
| `fur-dyed.webp` | Texture: long cream fur with large soft areas of pink, lilac, mint, sky and butter. The colours are part of the picture. Seamless, 1280 x 860px. |
| `felt.webp` | Texture: crinkled felt. Gray, tinted by CSS. Seamless, 260px. |
| `slab-light.svg` | Tufts that curl over the rim of `.ff-slab`, and the light on them. Gray |
| `shag-light.svg` | The same for `.ff-shag` |
| `key-light.svg` | The same for `.ff-btn` |
| `disc-light.svg` | The same for `.ff-disc` |
| `ball-light.svg` | The same for the ball of `.ff-switch` |
| `furry-fun.html` | Compact component reference: materials, dyes, shapes, icons and the main components. |
| `demo.html` | The components in use on a user profile page. Copy markup from here. |
| `manifest.md` | This file. |
| `instructions.md` | Prompt for an agent that uses the theme. |

The `<style>` blocks in the two HTML files only lay out those pages. They are not part of the theme.

## Component reference

Selectors are in `furry-fun.css`. "Example" is a `data-demo` value in `demo.html`, or an id in `furry-fun.html` if it
starts with `#`. Interactive components have hover, press (`:active`) and keyboard focus states. Only further states
are listed.

DYE is one of the classes `ff-cream`, `ff-white`, `ff-pink`, `ff-coral`, `ff-apricot`, `ff-butter`, `ff-green`,
`ff-mint`, `ff-sky`, `ff-lilac`, `ff-grape`, `ff-berry`. It sets `--c`, the colour of the material, and light text
(`--ink`) on the two dark ones. For any other colour set `--c` on the element.

### Page and materials

| Component | Selector | Variants and parts | Example |
|---|---|---|---|
| Page root | `.ff` on `<body>` | none | both pages |
| Page column | `.ff-page` | max width 1180px | both pages |
| Pile pad | `.ff-slab` | DYE; `.ff-slab--strip`: less padding, for one row | `#materials` |
| Long fur | `.ff-shag` | cream, dyed in large areas; `.ff-shag--plain`: one colour, DYE; `.ff-shag--rug`: across the page, with a fringe below | `#materials` |
| Felt patch | `.ff-felt` | DYE; `.ff-sewn`: white stitches inside the edge, only on patches at least 80px high | `accordion` |
| Padded felt panel | `.ff-panel` | DYE; `.ff-sewn` | `#shapes` |
| Quilt | `svg.ff-quilt` as first child of `.ff-panel` | `.ff-quilt__patch` (DYE), `.ff-quilt__fold` (shadow in a seam), `.ff-quilt__seam` (stitches) | `empty-state` |
| Felt label | `.ff-note` | DYE | `breadcrumb` |
| Stack, row, columns | `.ff-stack`, `.ff-row`, `.ff-grid` | `--ff-min` on the grid: the narrowest column, 420px | `alerts` |
| Lettering | `.ff-display`, `.ff-title`, `.ff-legend` | `.ff-satin` with `.ff-display`: satin stitch | `heading` |
| Quiet text, link, divider | `.ff-soft`, `.ff-link`, `.ff-divider` | none | `footer`, `menu` |
| For screen readers only | `.ff-hidden` | none | `file` |

### Actions

| Component | Selector | Variants, parts and states | Example |
|---|---|---|---|
| Button | `.ff-btn` | `.ff-btn--primary`, `.ff-btn--danger`, `.ff-btn--text`, `.ff-btn--small` (felt), DYE; `disabled`, `aria-busy="true"` with `.ff-spinner` | `button-primary`, `#buttons` |
| Icon button | `.ff-btn.ff-btn--icon` | DYE; needs `aria-label` | `button-icon` |
| Tile | `.ff-btn.ff-btn--tile` | DYE; `aria-pressed="true"` with `data-ff-toggle`; `.ff-tile-name` for the name below | `#tiles` |
| Cushion | `.ff-disc` | DYE; a `<button>`, or a `<span>` for a picture; `.ff-splash` behind the icon | `avatar`, `#cushions` |
| Place: nav link, tab, page number | `.ff-place` in `.ff-places` | current: `aria-current` or `aria-selected="true"`, its colour is `--place`; `disabled` or `aria-disabled="true"`; `.ff-places--line` stays on one line on phones | `nav`, `tabs`, `pagination` |
| Breadcrumb | `.ff-breadcrumb.ff-note` | current: `aria-current="page"` | `breadcrumb` |

### Fields

| Component | Selector | Variants, parts and states | Example |
|---|---|---|---|
| Field | `.ff-field` in `.ff-form` | `.ff-field--wide`: both columns | `text` |
| Label and notes | `.ff-label`, `.ff-required`, `.ff-count`, `.ff-help`, `.ff-error` | none | `email`, `url` |
| Text field, text area | `.ff-input` | `aria-invalid="true"`, `readonly`, `disabled` | `url`, `textarea` |
| Field with ends | `.ff-box` around a bare `<input>` | `.ff-end` (DYE): a `<button>`, or a `<span>` that only shows an icon | `password`, `number`, `date` |
| Search | `.ff-box.ff-search` | none | `search` |
| Drop-down list | `.ff-select` around `select.ff-input` and `span.ff-end` | none | `select` |
| Text field with suggestions | `.ff-box` with `role="combobox"` and `.ff-listbox` | `hidden` on the list | `combobox` |
| Tags | `.ff-box.ff-tags` | `.ff-tag` with a `button.ff-end` | `multiselect` |
| Slider | `input.ff-range` | `--ff-value` is set by the script | `range` |
| Colour well | `input.ff-swatch` in `.ff-box` | none | `color` |
| File drop area | `label.ff-drop` | `.is-dragover` | `file` |

### Choices

| Component | Selector | Variants, parts and states | Example |
|---|---|---|---|
| Label of a choice | `label.ff-choice` in `.ff-choices` | none | `radio` |
| Checkbox, radio, switch | `.ff-check`, `.ff-radio`, `.ff-switch` | checked, `disabled`; partly checked with `data-ff-mixed` | `checkbox`, `radio`, `switch` |
| Segmented control | `.ff-segmented` | each part is a `label.ff-btn` with an `input.ff-hidden` | `segmented` |

### Data and messages

| Component | Selector | Variants, parts and states | Example |
|---|---|---|---|
| Brand, small avatar | `.ff-brand`, `.ff-avatar` | DYE | `app-bar` |
| Badge | `.ff-badge` | DYE | `badges`, `#dyes` |
| Chip | `.ff-chip` | `.ff-chip--small`, DYE | `menu` |
| Progress | `.ff-progress`, `.ff-progress__track` | `--ff-value` | `progress` |
| Table | `.ff-table` in `.ff-table-wrap` (DYE) | `.ff-sort`, `aria-sort` (its arrow points up for ascending, down for descending); a row with a checked `.ff-check` is butter yellow with a grape bar | `table` |
| Alert | `.ff-alert` (info) with a `.ff-chip` | `.ff-alert--success`, `.ff-alert--warning`, `.ff-alert--error` | `alerts` |
| Tooltip | `.ff-tooltip` in `.ff-tip` | `.is-open` keeps it open | `tooltip` |
| Menu | `.ff-menu` | `.ff-menu__danger` | `menu` |
| Dialog | `.ff-dialog.ff-shag` around `.ff-dialog__main.ff-felt` | on a `<dialog>` it is modal | `dialog` |
| Accordion | `.ff-accordion`, `.ff-accordion__item` | `summary.ff-btn.ff-accordion__head`, `.ff-felt.ff-accordion__body`; `open` | `accordion` |
| Empty state, footer | `.ff-empty`, `.ff-footer` | none | `empty-state`, `footer` |

### Thread and shapes

| Component | Selector | Variants | Example |
|---|---|---|---|
| Embroidered icon | `.ff-icon` with `.ff-icon--home` and so on | size `--ff-icon`, 24px; colour: the text colour | `#icons` |
| Stuffed shape | `.ff-applique` with `.ff-applique--heart`, `.ff-applique--star`, `.ff-applique--cloud`, `.ff-applique--flower`, `.ff-applique--gear`, `.ff-applique--squiggle`, `.ff-applique--bead` | size `--d`, 48px; DYE | `#shapes` |
| Splash of stitched colours | `.ff-splash` | rotate it for variety | `#cushions` |

`.is-hover`, `.is-focus` and `.is-active` show a state of `.ff-btn` and `.ff-input` in a still sample.

## What can be changed

The tokens at the top of `furry-fun.css`:

| Tokens | What they set |
|---|---|
| `--ff-cream`, `--ff-pink`, `--ff-coral`, `--ff-apricot`, `--ff-butter`, `--ff-green`, `--ff-mint`, `--ff-sky`, `--ff-lilac`, `--ff-white` | The pastel dyes |
| `--ff-grape`, `--ff-berry` | Main action and chosen; danger |
| `--ff-wall-top`, `--ff-wall-middle`, `--ff-wall-bottom` | The wall |
| `--ff-ink`, `--ff-ink-soft`, `--ff-on-dark`, `--ff-error-text` | Text |
| `--ff-line`, `--ff-focus` | Sewn edge of fields, focus ring |
| `--ff-font`, `--ff-font-text`, `--ff-size`, `--ff-size-small`, `--ff-size-title`, `--ff-size-display` | Type |
| `--ff-control`, `--ff-felt-radius`, `--ff-gap`, `--ff-pad`, `--ff-speed` | Sizes, space, motion |
| `--ff-shade` | Shadow colour, as "r g b" |
| `--ff-cast-slab`, `--ff-cast`, `--ff-cast-down`, `--ff-cast-felt`, `--ff-dent` | Shadows of pads, of buttons at rest and pressed, of felt; a pressed-in field |
| `--ff-pile`, `--ff-pile-short`, `--ff-fur`, `--ff-felt`, `--ff-satin`, `--ff-stitch`, `--ff-stitch-wide` | The materials |

On one element: `--c` (dye), `--veil` (0 to 1, how much the strands are calmed), `--crown` (0 to 1, light on the middle, .24), `--roll` (how round the rim looks).

## Script hooks

| Attribute | Effect |
|---|---|
| `data-ff-reveal` | Shows and hides the password in the same `.ff-box` |
| `data-ff-step` | Step button for a number field: `-1` or `1` |
| `data-ff-value-of`, `data-ff-unit` | An `<output>` that shows a control's value, with a unit |
| `data-ff-count-of` | Counts the characters of a field with `maxlength` |
| `data-ff-validate` | Turns the error state on and off |
| `data-ff-mixed`, `data-ff-all` | Partly checked at the start; checks every row of the table |
| `data-ff-toggle` | A button that stays down: switches `aria-pressed` |
| `data-ff-file` | Shows the name of the chosen file |
| `data-ff-open` | Opens the `<dialog>` with this id |
| `data-ff-keep-open` | A menu that stays open, for a sample in the page |
| `data-ff-pages`, `data-ff-move` | Pagination; its Previous (`-1`) and Next (`1`) buttons. Sends the event `ff-page` |

Tabs, menus and suggestions work from their `role` and `aria-controls`.
