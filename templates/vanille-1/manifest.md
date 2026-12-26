# Vanille: manifest

Thick matte cream slabs on a warm wall. Few flat colours, crisp geometric glyphs. One soft light from the
upper left gives every part its rim, edge and shadow.

## Files

| File | Purpose |
|---|---|
| `vanille.css` | The theme: tokens, icons and every component. Needs no other file. |
| `vanille.js` | Behaviour that CSS cannot do: tabs, menu, suggestions, tags, sorting and so on. No dependencies. |
| `vanille.html` | Compact component reference: the components, named with their classes. |
| `demo.html` | The components in use on a user profile page. Copy markup from here. |
| `manifest.md` | This file. |
| `instructions.md` | Prompt for an agent that uses the theme. |

The `<style>` blocks in the two HTML files only lay out those pages. They are not part of the theme.

## Component reference

All selectors are in `vanille.css`. "Example" is a `data-demo` value in `demo.html`, or an id in
`vanille.html` if it starts with `#`. Interactive components have hover, press (`:active`) and keyboard
focus states. Only further states are listed.

COLOUR is one of the classes `va-sand`, `va-apricot`, `va-rose`, `va-terracotta`, `va-cocoa`, `va-chocolate`.
It sets the face (`--c`), and light text (`--ink`) on the two dark ones.

### Page and layout

| Component | Selector | Variants and parts | Example |
|---|---|---|---|
| Page root | `.va` on `<body>` | none | both pages |
| Page column | `.va-page` | max width 1200px | both pages |
| Slab | `.va-slab` | `.va-slab--strip`: less padding, for one row of controls | `#buttons` |
| Halves and thirds | `.va-grid` | `--va-min` on the element: the narrowest column before it wraps, 440px | `alerts` |
| Stack, row, bar | `.va-stack`, `.va-row`, `.va-bar` | none | `app-bar` |
| Headings | `.va-display`, `.va-title` | none | `heading` |
| Quiet text, link | `.va-soft`, `.va-link` | none | `footer` |
| Divider | `.va-divider` | none | `menu` |
| Placeholder line | `.va-skeleton` | set `width` | `#chips` |
| For screen readers only | `.va-hidden` | none | `file` |

### Actions

| Component | Selector | Variants, parts and states | Example |
|---|---|---|---|
| Button (pill) | `.va-btn` | `.va-btn--primary`, `.va-btn--danger`, `.va-btn--text`, `.va-btn--small`, COLOUR; `disabled`, `aria-busy="true"` with `.va-spinner` | `button-primary`, `#buttons` |
| Icon tile | `.va-btn.va-btn--icon` | COLOUR; needs `aria-label` | `button-icon` |
| Two-part key | `.va-key` | `.va-key__cap` (COLOUR, holds the glyph), `.va-key__body` | `#keys` |
| Place: nav link, tab, page number | `.va-place` in `.va-places` | current: `aria-current` or `aria-selected="true"`; `disabled` or `aria-disabled="true"` | `nav`, `tabs`, `pagination` |
| Breadcrumb | `.va-breadcrumb` | current: `aria-current="page"` | `breadcrumb` |

### Fields

| Component | Selector | Variants, parts and states | Example |
|---|---|---|---|
| Field | `.va-field` in `.va-form` | `.va-field--wide`: both columns | `text` |
| Label, notes | `.va-label`, `.va-required`, `.va-note`, `.va-help`, `.va-error` | none | `email`, `url` |
| Text field, text area | `.va-input` | `aria-invalid="true"`, `readonly`, `disabled` | `url`, `textarea` |
| Field with coloured ends | `.va-box` around a bare `<input>` | `.va-end`: a `<button>`, or a `<span>` that only shows an icon; first child, last child or both | `password`, `number`, `date` |
| Search | `.va-box.va-search` | none | `search` |
| Drop-down list | `.va-select` around `select.va-input` and `span.va-end` | none | `select` |
| Text field with suggestions | `.va-box` with `role="combobox"` and `.va-listbox` | `hidden` on the list | `combobox` |
| Tags | `.va-box.va-tags` | `.va-tag` with a `button.va-end` | `multiselect` |
| Slider | `input.va-range` | `--va-value` is set by the script | `range` |
| Colour well | `input.va-swatch` in `.va-box` | none | `color` |
| File drop area | `label.va-drop` | `.is-dragover` | `file` |

### Choices

| Component | Selector | Variants, parts and states | Example |
|---|---|---|---|
| Label of a choice | `label.va-choice` in `.va-choices` | `.va-legend` for the group's name | `radio` |
| Checkbox, radio, switch | `.va-check`, `.va-radio`, `.va-switch` | checked, `disabled`; partly checked with `data-va-mixed` | `checkbox`, `radio`, `switch` |
| Segmented control | `.va-segmented` | chosen part is rose, and its ring has a dot | `segmented` |
| Rating | `.va-rating` | five radios, 1 to 5; each star is the same `<path>` twice | `#places` |
| Colour dots | `.va-dots` | COLOUR on each label | `#dots` |

### Data and messages

| Component | Selector | Variants, parts and states | Example |
|---|---|---|---|
| Brand, avatar | `.va-brand`, `.va-avatar` | `.va-avatar--large`, or `--d` for any size | `avatar` |
| Chip | `.va-chip` | `.va-chip--small`, COLOUR | `empty-state` |
| Badge | `.va-badge` | `.va-badge--success`, `.va-badge--quiet`, COLOUR | `badges` |
| Progress | `.va-progress`, `.va-progress__track` | `--va-value` | `progress` |
| Table | `.va-table` in `.va-table-wrap` | `.va-sort`, `aria-sort`; a row with a checked `.va-check` gets the outline | `table` |
| Alert | `.va-alert` (info), `.va-alert__cap` | `.va-alert--success`, `.va-alert--warning`, `.va-alert--error` | `alerts` |
| Tooltip | `.va-tooltip` in `.va-tip` | `.is-open` keeps it open | `tooltip` |
| Menu | `.va-menu` | `.va-menu__danger` | `menu` |
| Dialog | `.va-dialog`, `.va-dialog__main` | on a `<dialog>` it is modal, with a dimmed page | `dialog` |
| Accordion | `.va-accordion`, `.va-accordion__item` | `.va-accordion__head`, `.va-accordion__body`; `open` | `accordion` |
| Empty state | `.va-empty` | none | `empty-state` |
| Footer | `.va-footer` | none | `footer` |
| Icon | `.va-icon` with `.va-icon--home` and so on | size: `--va-icon`; colour: the text colour | `#icons` |

`.is-hover`, `.is-focus` and `.is-active` show a state of `.va-btn` and `.va-input` in a still sample.

## What can be changed

The tokens at the top of `vanille.css`:

| Tokens | What they set |
|---|---|
| `--va-wall`, `--va-wall-far`, `--va-cream`, `--va-lip`, `--va-bar` | Wall, slabs, lit rims, flat bars |
| `--va-sand`, `--va-apricot`, `--va-rose`, `--va-terracotta`, `--va-cocoa`, `--va-chocolate` | The colours |
| `--va-info`, `--va-success`, `--va-warning`, `--va-error` | Meaning |
| `--va-ink`, `--va-ink-soft`, `--va-on-dark`, `--va-line`, `--va-focus` | Text, field edges, focus ring |
| `--va-font`, `--va-size`, `--va-size-small`, `--va-size-title`, `--va-size-display` | Type |
| `--va-control`, `--va-radius-slab`, `--va-radius-key`, `--va-radius-pill`, `--va-gap`, `--va-pad`, `--va-ring`, `--va-speed` | Sizes, corners, space, motion |
| `--va-shade`, `--va-shade-near` | Shadow colours, as "r g b" |
| `--va-edge-slab`, `--va-cast-slab` | Edge and shadow of a slab |
| `--va-edge`, `--va-edge-dark`, `--va-cast`, `--va-cast-up`, `--va-cast-down`, `--va-edge-down` | Edge and shadow of a control: at rest, on dark faces, under the mouse, pressed |
| `--va-groove`, `--va-dent`, `--va-inlay` | A slot, a pressed field, the inlaid outline |

## Script hooks

| Attribute | Effect |
|---|---|
| `data-va-reveal` | Shows and hides the password in the same `.va-box` |
| `data-va-step` | Step button for a number field: `-1` or `1` |
| `data-va-value-of`, `data-va-unit` | An `<output>` that shows a control's value, with a unit |
| `data-va-count-of` | Counts the characters of a field with `maxlength` |
| `data-va-validate` | Turns the error state on and off |
| `data-va-mixed`, `data-va-all` | Partly checked at the start; checks every row of the table |
| `data-va-file` | Shows the name of the chosen file |
| `data-va-open` | Opens the `<dialog>` with this id |
| `data-va-keep-open` | A menu that stays open, for a sample in the page |
| `data-va-pages`, `data-va-move` | Pagination; its Previous (`-1`) and Next (`1`) buttons. Sends the event `va-page` |

Tabs, menus and suggestions work from their `role` and `aria-controls`.
