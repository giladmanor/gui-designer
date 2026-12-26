# Cozy Gray: manifest

Soft slabs of frosted glass on a gray-blue plaster wall, a navy rail, raised teal and pale buttons.

## Files

| File | Purpose |
|---|---|
| `cozy-gray.css` | The theme: tokens, textures, icons and every component. Needs no other file. |
| `cozy-gray.js` | Behaviour that CSS cannot do: tabs, menu, suggestions, tags, sorting and so on. No dependencies. |
| `cozy-gray.html` | Compact component reference: the main components, each named with its class. |
| `demo.html` | The components in use on a user profile page. Copy markup from here. |
| `manifest.md` | This file. |
| `instructions.md` | Prompt for an agent that uses the theme. |

The `<style>` blocks in the two HTML files only lay out those pages. They are not part of the theme.

## Component reference

All selectors are in `cozy-gray.css`. "Example" is the `data-demo` value in `demo.html`, or `ref` for
`cozy-gray.html`. Interactive components have hover, press (`:active`) and keyboard focus states;
only further states are listed.

### Page and surfaces

| Component | Selector | Variants and states | What can be changed | Example |
|---|---|---|---|---|
| Page | `.cg` on `<body>` | | `--cg-wall`, `--cg-wall-low`, `--cg-plaster` | both files |
| App layout | `.cg-shell` with `.cg-rail` and `.cg-main` | one column at 860 px and less | column width, `--cg-gap` | whole demo |
| Rail | `.cg-rail`, `.cg-brand`, `.cg-nav` | current link: `aria-current="page"`; becomes a top bar at 860 px | `--cg-navy`, `--cg-navy-low` | `app-bar`, `nav` |
| Slab | `.cg-slab`, heading `.cg-title`, small text `.cg-soft` | `--mint`, `--ice`, `--violet` | `--cg-slab`, `--cg-pad`, `--cg-radius-l` | everywhere |
| Slab columns | `.cg-columns` | one column when narrow | minimum width | demo |
| Row | `.cg-row` | wraps | gap | demo |
| Hero panel | `.cg-hero`, `.cg-hero__title`, `.cg-hero__sub` | | `--cg-wood`, `--cg-wood-low`, `--cg-shelf`, `--cg-grain` | around `heading` |
| Number card | `.cg-slab.cg-stat` with a tile, `<b>`, `<strong>`, `.cg-soft` | the slab tints | contents | ref |

### Small pieces

| Component | Selector | Variants and states | What can be changed | Example |
|---|---|---|---|---|
| Icon | `.cg-icon.cg-icon--NAME` | `.cg-icon--silver` (raised metal); size follows the font size. Names are shown in `cozy-gray.html` | add a `--cg-i-NAME` mask and a class | ref |
| Icon tile | `.cg-tile` | `--teal`, `--violet`, `--small` | `--cg-tile` | `file` |
| Avatar | `.cg-avatar` | `--large` | contents, size | `avatar` |
| Badge | `.cg-badge` | `--mint`, `--violet`, `--sand`, `--teal` | background | `badges` |
| Progress | `.cg-progress`, `.cg-progress__track`, `.cg-progress__fill` | | `--cg-value` on the fill, `--cg-aqua`; made for dark surfaces | `progress` |
| Link | `.cg-link` | | `--cg-link` | `footer` |
| Breadcrumb | `.cg-breadcrumb` | `aria-current="page"` | separator | `breadcrumb` |
| Footer | `.cg-footer` | | contents | `footer` |

### Buttons

| Component | Selector | Variants and states | What can be changed | Example |
|---|---|---|---|---|
| Button | `.cg-btn` (secondary look) | `--primary`, `--danger`, `--text`, `--icon`, `--small`; `disabled`, `aria-busy="true"` with `.cg-spinner` | `--bg`, `--bg-hover`, `--bg-press` on the button | `button-*` |
| Button in a field | `.cg-inset` | | colour | `password` |

### Fields

| Component | Selector | Variants and states | What can be changed | Example |
|---|---|---|---|---|
| Form grid | `.cg-form`, `.cg-field` | `.cg-field--wide` spans both columns | columns | both forms |
| Label, help, error | `.cg-label`, `.cg-required`, `.cg-help`, `.cg-error` | | | `text`, `email`, `url` |
| Field | `.cg-input` on an input, select or textarea | `aria-invalid="true"`, `readonly`, `disabled` | `--cg-field*` | `text` to `textarea` |
| Framed field | `.cg-box` around an input and `.cg-inset` buttons | error when its input has `aria-invalid="true"` | contents | `password`, `number` |
| Search | `.cg-box.cg-search` | | width | `search` |
| Drop-down | `.cg-select` around `select.cg-input` and a chevron | open; list is themed where `appearance: base-select` works, native elsewhere | `--cg-float` | `select` |
| Suggestions | `.cg-box` with `[role="combobox"]` and `.cg-listbox` | open, active option, filtered | options | `combobox` |
| Tags | `.cg-box.cg-tags`, `.cg-tag` | add, remove | tag background | `multiselect` |
| Slider | `.cg-range` | | `min`, `max`, `value` | `range` |
| Colour | `.cg-input.cg-color` | | | `color` |
| File picker | `.cg-drop` around a `.cg-hidden` input | `.is-dragover` | texts | `file` |

### Choices

| Component | Selector | Variants and states | What can be changed | Example |
|---|---|---|---|---|
| Choice row | `.cg-choice` around the input; group `.cg-choices` | disabled | | `radio` |
| Checkbox | `.cg-check` | checked, partly checked, disabled | `--cg-teal*` | `checkbox` |
| Radio | `.cg-radio` | checked, disabled | `--cg-teal*` | `radio` |
| Switch | `.cg-switch` with `role="switch"` | on, off, disabled | `--cg-teal*` | `switch` |
| Segmented | `.cg-segmented` | the thumb slides to the checked option | `--n`: 2 to 5 options | `segmented` |

### Navigation, table, messages, overlays

| Component | Selector | Variants and states | What can be changed | Example |
|---|---|---|---|---|
| Tabs | `.cg-tabs`, `.cg-tab`, `.cg-panel` | `aria-selected`, `aria-disabled` | | `tabs` |
| Pagination | `.cg-pagination`, `.cg-page` | `aria-current="page"`, `disabled` | | `pagination` |
| Table | `.cg-table` in `.cg-table-wrap`, `.cg-sort` | row hover, selected row (its `.cg-check` is checked), `aria-sort` | row padding | `table` |
| Alert | `.cg-alert` | `--info`, `--success`, `--warning`, `--error` | background, `--cg-tile` | `alerts` |
| Tooltip | `.cg-tooltip` in `.cg-tip` | shows on hover and focus; `.is-open` keeps it open | text | `tooltip` |
| Menu | `.cg-menu`, `.cg-divider`, `.cg-menu__danger` | open, closed (`hidden`) | width | `menu` |
| Dialog | `.cg-dialog` | modal `<dialog>`, `--inline` in the page | width | `dialog` |
| Accordion | `.cg-accordion` around `<details>` | open, closed | | `accordion` |
| Empty state | `.cg-empty` | | contents | `empty-state` |

### Forced states

`.is-hover`, `.is-focus` and `.is-active` show a state without interaction, for documentation only.
Hover and active work on `.cg-btn` and `.cg-input`; focus works on any component with a surface.

## Behaviour in `cozy-gray.js`

| Attribute or role | Effect |
|---|---|
| `role="tablist"` | Tabs with click and arrow keys; `aria-controls` names the panel |
| `data-cg-reveal` | Shows and hides the password in the same `.cg-box` |
| `data-cg-step="-1"`, `"1"` | Steps the number in the same `.cg-box` |
| `data-cg-value-of="ID"`, `data-cg-unit` | Shows the value of a control in an `<output>` |
| `data-cg-count-of="ID"` | Shows characters used, out of `maxlength` |
| `data-cg-validate` | Sets `aria-invalid` from the browser's own validation, and shows the `aria-errormessage` element |
| `role="combobox"` | Filters and picks suggestions |
| `aria-haspopup="menu"` | Opens the menu named by `aria-controls`; `data-cg-keep-open` leaves it open after a choice |
| `data-cg-open="ID"` | Opens a modal `<dialog>` |
| `data-cg-all`, `data-cg-mixed` | Checkbox for all rows of a table; checkbox that starts partly checked |
| `data-cg-file` | Shows the name of the chosen file |
| `data-cg-move="-1"`, `"1"` | Previous and Next in `.cg-pagination`, which sends a `cg-page` event |
| `.cg-tags`, `.cg-range`, `.cg-drop`, `.cg-table` | Need no attribute |
