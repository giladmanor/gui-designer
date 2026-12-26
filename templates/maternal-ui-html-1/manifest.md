# Maternal UI (HTML): manifest

Soft pastel clay: thick rounded slabs with wide soft shadows, flowing colour areas, white knobs, pill-shaped controls.

## Files

| File | Purpose |
|---|---|
| `maternal-ui.css` | The theme: tokens, icons and every component. Needs no other file. |
| `maternal-ui.js` | Behaviour that CSS cannot do: tabs, menu, suggestions, tags, sorting and so on. No dependencies. |
| `maternal-ui.html` | Compact component reference: the components, named with their classes. |
| `demo.html` | The components in use on a user profile page. Copy markup from here. |
| `manifest.md` | This file. |
| `instructions.md` | Prompt for an agent that uses the theme. |

The `<style>` blocks in the two HTML files only lay out those pages. They are not part of the theme.

## Component reference

All selectors are in `maternal-ui.css`. "Example" is a `data-demo` value in `demo.html`, or an id in
`maternal-ui.html` if it starts with `#`. Interactive components have hover, press (`:active`) and
keyboard focus states; only further states are listed.

COLOUR is one of `peach`, `blush`, `butter`, `sage`, `mint`, `sky`, `mist`, `lavender`.

### Depth

| Name | What it does |
|---|---|
| `--c` | The colour of a surface. Every component sets it; the shading below is made from it |
| `--shade`, `--light` | The deeper tone of `--c`, and the light on it. Dimmed on surfaces with white text |
| `--mu-cast-l`, `-m`, `-up`, `-s` | Cast shadow of a slab, a control, a control under the mouse, a small piece |
| `--mu-round-l`, `-m`, `-s` | The rounded edge, inside the shape |
| `--mu-lift-l`, `-m`, `-up`, `-s` | Both together: what a raised component uses |
| `--mu-dent`, `--mu-hollow` | Pressed in; the inside of a field, a track or a tray |
| `--mu-slope`, `--mu-sheen`, `--mu-dome` | Light across a slab, a pill, a ball |
| `svg.mu-defs` | Once in each page. Holds `#mu-swell` and `#mu-swell-s` (the lip and shadow of a wave), `#mu-tube`, `#mu-slope` and `#mu-ball` (large avatar and dial) |

### Page and surfaces

| Component | Selector | Variants and states | What can be changed | Example |
|---|---|---|---|---|
| Page | `.mu` on `<body>`, `.mu-page` around the content | less padding at 900 px and less | `--mu-wall`, `--mu-wall-low`, width of `.mu-page` | both files |
| Slab | `.mu-slab`, heading `.mu-title` | `.mu-slab--COLOUR`; cream without one | `--mu-pad`, `--mu-r-slab` | `#ref-buttons`, `#ref-tubes` |
| Plate | `.mu-plate` around a slab | | its colour, `--mu-butter` in the rule | `#ref-table` |
| Waves | `svg.mu-waves` as the first child of a slab, paths `.mu-wave` | `.mu-wave--COLOUR`, also `--cream` and `--dusty` | the paths, from the lowest layer up; the `viewBox` stretches to the slab | `#ref-waves`, `#ref-empty`, `footer` |
| Backdrop | `svg.mu-waves.mu-backdrop` as the first child of `<body>` | | paths, opacity | both files |
| Two halves | `.mu-split` on a slab, with waves and two children | one column at 900 px and less, the waves then hidden | gap | `#panel-profile` in the demo |
| Columns, row | `.mu-columns`, `.mu-row` | wrap when narrow | gap | demo |
| Text | `.mu-display`, `.mu-title`, `.mu-soft` | | `--mu-size*`, `--mu-ink*` | `heading` |

### Small pieces

| Component | Selector | Variants and states | What can be changed | Example |
|---|---|---|---|---|
| Icon | `.mu-icon.mu-icon--NAME` | names are shown in `#ref-icons`; takes the text colour | add a `--mu-i-NAME` mask and a class | `#ref-icons` |
| Knob | `.mu-knob` around an icon | `.mu-knob--COLOUR`, `--small` | `--c` | `#ref-icons`, `#ref-colours` |
| Avatar | `.mu-avatar` | `--large`: an egg in a two-tone ring, with an inline SVG | initials; the colours of `.mu-ring-a`, `.mu-ring-b`, `.mu-egg`. `.mu-ring-tube`, `.mu-ring-slope` and `.mu-egg-dome` shade them | `avatar`, `app-bar` |
| Badge | `.mu-badge` | `.mu-badge--COLOUR`; mist without one | text | `badges` |
| Dial (progress) | `.mu-dial` with an inline SVG | | first number of `stroke-dasharray` on `.mu-dial__value`, the same less 2 on `.mu-dial__light`, and `aria-valuenow`, 0 to 100 | `progress` |
| Tubes (small bar chart) | `.mu-tubes`, `.mu-tube` | `.mu-tube--COLOUR` | `--mu-value` on each tube, in % | `#ref-tubes` |
| Link | `.mu-link` | | `--mu-link` | `footer` |

### Navigation

| Component | Selector | Variants and states | What can be changed | Example |
|---|---|---|---|---|
| App bar | `.mu-bar`, `.mu-brand` | wraps | contents | `app-bar` |
| Navigation | `.mu-nav`, `.mu-nav__link`, `.mu-nav__text` | current: `aria-current="page"`, a peach drop; at 560 px and less only the current link shows its text | icons, `--mu-sage`, `--mu-peach` | `nav` |
| Breadcrumb | `.mu-breadcrumb`, `.mu-breadcrumb__dot` | `aria-current="page"` | | `breadcrumb` |
| Tabs | `.mu-tabs`, `.mu-tab`, then `.mu-slab.mu-panel`, all in one element without a gap | `aria-selected`, `aria-disabled`; the row scrolls when narrow | `--mu-cream` joins tab and panel | `tabs`, `#ref-tabs` |
| Pagination | `.mu-pagination`, `.mu-page-btn` | `aria-current="page"`, `disabled` | | `pagination` |
| Footer | `.mu-slab.mu-footer` with waves | | contents | `footer` |

### Buttons

| Component | Selector | Variants and states | What can be changed | Example |
|---|---|---|---|---|
| Button | `.mu-btn` (white, secondary) | `--primary`, `--danger`, `--text`, `--icon`, `--small`; `disabled`, `aria-busy="true"` with `.mu-spinner`, `aria-expanded="true"` turns its chevron | `--c`, `--c-hover`, `--c-press` | `button-*` |
| Button with a knob | `.mu-btn` with a `.mu-knob` last | the knob moves 2 px on hover | icon, `--mu-nudge` | `button-primary` |
| Button in a field | `.mu-inset` | | | `password` |

### Fields

| Component | Selector | Variants and states | What can be changed | Example |
|---|---|---|---|---|
| Form grid | `.mu-form`, `.mu-field` | `.mu-field--wide`; one column at 560 px and less | columns | both halves |
| Label, help, error | `.mu-label`, `.mu-required`, `.mu-note`, `.mu-help`, `.mu-error` | | | `text`, `email`, `url` |
| Field | `.mu-input` on an input, select or textarea | `aria-invalid="true"`, `readonly`, `disabled` | `--mu-white`, `--mu-line`, `--mu-r-field` | `text` to `textarea` |
| Framed field | `.mu-box` around an input with buttons or an icon | error when its input has `aria-invalid="true"` | contents | `password`, `date`, `time` |
| Search | `.mu-box.mu-search` | | width | `search` |
| Drop-down | `.mu-select` around `select.mu-input` and a small knob | open; its list is themed where `appearance: base-select` works, native elsewhere | options | `select` |
| Suggestions | `.mu-box` with `[role="combobox"]` and `.mu-listbox` | open, active option, filtered | options | `combobox` |
| Tags | `.mu-box.mu-tags`, `.mu-tag` | add, remove | `--mu-lavender` | `multiselect` |
| Number | `.mu-box` with two `.mu-inset` | | `min`, `max`, `step` | `number` |
| Slider | `.mu-range` | | `min`, `max`, `value` | `range` |
| Colour | `.mu-box` with `input.mu-swatch` and an `<output>` | | `value` | `color` |
| File picker | `.mu-drop` around a `.mu-hidden` input | `.is-dragover` | texts | `file` |

### Choices

| Component | Selector | Variants and states | What can be changed | Example |
|---|---|---|---|---|
| Choice row | `.mu-choice` around the input; group `.mu-choices` with `.mu-legend` | disabled | | `radio` |
| Checkbox | `.mu-check` | checked, partly checked, disabled | `--mu-blue*` | `checkbox` |
| Radio | `.mu-radio` | checked (a small dial), disabled | `--mu-blue*` | `radio` |
| Switch | `.mu-switch` with `role="switch"` | on, off, disabled | `--mu-blue*` | `switch` |
| Segmented | `.mu-segmented` around labels with radio inputs | the checked label is a white key | any number of options | `segmented` |

### Table, messages, overlays

| Component | Selector | Variants and states | What can be changed | Example |
|---|---|---|---|---|
| Table | `.mu-table` in `.mu-table-wrap`; `.mu-table__head` on `<thead>`, `.mu-line-row` on each row of the body, `.mu-sort` | row hover; selected when its `.mu-check` is checked; `aria-sort` | | `table` |
| Alert | `.mu-alert`, `.mu-alert__cap` with a knob | `--info`, `--success`, `--warning`, `--error` | `--c` on the cap | `alerts` |
| Tooltip | `.mu-tooltip` in `.mu-tip` | shows on hover and focus; `.is-open` keeps it open | `--mu-iris` | `tooltip` |
| Menu | `.mu-menu`, `.mu-divider`, `.mu-menu__danger` | open, closed (`hidden`) | knob colours, width | `menu` |
| Dialog | `.mu-dialog`, `.mu-dialog__side`, `.mu-dialog__main` | on a `<dialog>` it is modal, on a `<div>` it is in the page | icon, side colour | `dialog` |
| Accordion | `.mu-accordion`, `.mu-accordion__item` on `<details>`, `.mu-accordion__head` on `<summary>` | open, closed | | `accordion` |
| Empty state | `.mu-slab.mu-empty` with waves | | contents, waves | `empty-state` |

### Forced states

`.is-hover`, `.is-focus` and `.is-active` show a state without interaction, for documentation only.
Hover and active work on `.mu-btn` and `.mu-input`; focus works on any component.

## Behaviour in `maternal-ui.js`

| Attribute or role | Effect |
|---|---|
| `role="tablist"` | Tabs with click and arrow keys; `aria-controls` names the panel |
| `data-mu-reveal` | Shows and hides the password in the same `.mu-box` |
| `data-mu-step="-1"`, `"1"` | Steps the number in the same `.mu-box` |
| `data-mu-value-of="ID"`, `data-mu-unit` | Shows the value of a control in an `<output>` |
| `data-mu-count-of="ID"` | Shows characters used, out of `maxlength` |
| `data-mu-validate` | Sets `aria-invalid` from the browser's own validation, and shows the `aria-errormessage` element |
| `role="combobox"` | Filters and picks suggestions |
| `aria-haspopup="menu"` | Opens the menu named by `aria-controls`; `data-mu-keep-open` leaves it open after a choice |
| `data-mu-open="ID"` | Opens a modal `<dialog>` |
| `data-mu-all`, `data-mu-mixed` | Checkbox for all rows of a table; checkbox that starts partly checked |
| `data-mu-file` | Shows the name of the chosen file |
| `data-mu-move="-1"`, `"1"` | Previous and Next in `.mu-pagination`, which sends a `mu-page` event |
| `.mu-tags`, `.mu-range`, `.mu-drop`, `.mu-table` | Need no attribute |
