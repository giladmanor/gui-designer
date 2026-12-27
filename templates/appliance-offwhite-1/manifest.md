# Appliance Offwhite (HTML): manifest

The front of a kitchen appliance: one moulded shell of warm off-white plastic, parts raised from it or pressed
into it, one soft light from the upper left, ink blue for what matters and a yellow lamp for where you are.

## Files

| File | Purpose |
|---|---|
| `appliance-offwhite.css` | The theme: tokens, icons and every component. Needs no other file. |
| `appliance-offwhite.js` | Behaviour that CSS cannot do: tabs, menu, suggestions, tags, sorting and so on. No dependencies. |
| `appliance-offwhite.html` | Component reference, with the pieces that the demo does not use: readout, days, countdown, counter, icon keys, clock, levels, player, small switch, icons. |
| `demo.html` | The components in use on a user profile page. Copy markup from here. |
| `manifest.md` | This file. |
| `instructions.md` | Prompt for an agent that uses the theme. |

The `<style>` blocks in the two HTML files only lay out those pages. They are not part of the theme.

## Component reference

All selectors are in `appliance-offwhite.css`. "Example" is a `data-demo` value in `demo.html`, or an id in
`appliance-offwhite.html` if it starts with `#`. Interactive components have hover, press (`:active`) and
keyboard focus states; only further states are listed.

### Depth

| Name | What it does |
|---|---|
| `--ao-raise-card`, `--ao-raise-key`, `--ao-raise-cap` | Raised: a card, a key, a small piece. Each holds the rolled edge, the glow, the contact shadow and the soft shadow |
| `--ao-raise-key-up`, `--ao-press` | A key under the mouse, and pressed into the shell. The order of the layers matches `--ao-raise-key`, so the change is smooth |
| `--ao-well-tray`, `--ao-well`, `--ao-well-deep` | Pressed in: a tray, a field or dimple, a field while it is pressed |
| `--ao-cast-key`, `--ao-cast-key-up`, `--ao-cast-key-in` | Outer shadows only, for keys that are not off-white |
| `--ao-glow`, `--ao-cast` | The colours of light and shadow, as `r g b` |
| `--ao-slope` | The slight change of light across a face; put it in `background` above the colour |

### Surfaces and text

| Component | Selector | Variants and states | What can be changed | Example |
|---|---|---|---|---|
| Page | `.ao` on `<body>`, `.ao-shell` around the content | less padding at 980 px and 560 px | `--ao-shell`, width of `.ao-shell`, `--ao-gap` | both files |
| Card | `.ao-card`, heading `.ao-title` | | `--ao-r-card`, `--ao-pad` | `#ref-buttons` |
| Tray | `.ao-tray` | | radius, padding | `#ref-days`, `#ref-player` |
| Plate | `.ao-plate`, a raised part inside a tray | | padding | `#ref-days`, `heading` |
| Columns, row | `.ao-columns`, `.ao-row` | stack or wrap when narrow | gap | `#panel-profile` |
| Groove | `hr.ao-groove` | | | `menu` |
| Text | `.ao-display`, `.ao-title`, `.ao-soft`, `.ao-digits` | | `--ao-text-*`, `--ao-digits`, `--ao-wide` | `heading`, `#ref-readout` |
| Link | `.ao-link` | | `--ao-blue` | `footer` |

### Small pieces

| Component | Selector | Variants and states | What can be changed | Example |
|---|---|---|---|---|
| Icon | `.ao-icon.ao-icon--NAME` | `--large`; `--raised` (moulded), `--cut` (pressed in), `--yellow` with `--raised` | add an `--ao-i-NAME` mask and a class | `#ref-icons` |
| Lamp | `.ao-lamp`, with text in `.ao-status` | `--on`, `--red`, dark without one | | `#ref-choices`, `table` |
| Cap | `.ao-cap` around an icon, not a control | `--large` | | `file`, `empty-state` |
| Dimple | `.ao-dimple` around an icon, not a control | | | `alerts` |
| Avatar | `.ao-avatar` | `--large` | initials | `avatar`, `app-bar` |
| Badge | `.ao-badge` | `--blue`, `--yellow`; may hold a lamp | text | `badges` |
| Countdown | `.ao-count` with each number in `<b>` | wraps | numbers, units | `#ref-count` |
| Dial | `.ao-dial` with `.ao-dial__disc`, `.ao-dial__well` and an inline SVG; `.ao-readout` puts a caption under it | with `.ao-dial__value`, or with hands: `.ao-dial__hand`, `--thin`, `--yellow`, and `.ao-dial__pin` | `--ao-value` from 0 to 100 without a unit moves ring and bead; `--ao-turn` in deg on each hand; `width` | `progress`, `#ref-dial` |
| Bar | `.ao-bar`, `.ao-bar__fill` | | `--ao-value` in % on the fill | `#ref-readout` |
| Levels | `.ao-levels`, `.ao-level`, `.ao-level__channel` | `.ao-level--yellow` | `--ao-value` in % on the channel | `#ref-levels` |
| Waveform | `.ao-wave` with an `<i>` for each bar | `.is-played` is blue, the rest yellow | `--ao-value` in % on each bar | `#ref-player` |

### Navigation

| Component | Selector | Variants and states | What can be changed | Example |
|---|---|---|---|---|
| Header | `.ao-card.ao-header`, `.ao-brand` | wraps | contents | `app-bar` |
| Navigation | `.ao-nav` | current: `aria-current="page"`, a raised key with a lit lamp; icons above the text at 560 px and less | icons, up to 4 or 5 links | `nav` |
| Breadcrumb | `.ao-breadcrumb` | `aria-current="page"` | | `breadcrumb` |
| Tabs | `.ao-tabs`, `.ao-tab` | `aria-selected`, `aria-disabled` | up to 4 or 5 tabs | `tabs` |
| Pagination | `.ao-pagination`, `.ao-page` | `aria-current="page"`: yellow in a blue ring; `disabled` | | `pagination` |
| Days | `.ao-days` around labels with radio inputs | the checked one is yellow in a blue ring | any short text | `#ref-days` |
| Footer | `.ao-card.ao-footer` | | contents | `footer` |

### Keys

| Component | Selector | Variants and states | What can be changed | Example |
|---|---|---|---|---|
| Button | `.ao-btn` (off-white, secondary) | `--primary`, `--danger`, `--text`, `--icon`, `--small`; `disabled`; `aria-busy="true"` with `.ao-spinner`; `aria-expanded="true"` turns its chevron | `--ao-control`, `--ao-r-key` | `button-primary`, `button-loading` |
| Icon key | `.ao-key` with a large raised icon | `--round`; `aria-pressed="true"` stays pressed in | size | `#ref-keys`, `#ref-player` |
| Button in a field | `.ao-inset` | | | `password` |

### Fields

| Component | Selector | Variants and states | What can be changed | Example |
|---|---|---|---|---|
| Form grid | `.ao-form`, `.ao-field` | `.ao-field--wide`; one column at 560 px and less | columns | `#panel-profile` |
| Label, help, error | `.ao-label`, `.ao-legend`, `.ao-required`, `.ao-note`, `.ao-help`, `.ao-error` | | | `text`, `email`, `url` |
| Field | `.ao-input` on an input, select or textarea | `aria-invalid="true"`, `readonly` (dashed, not sunken), `disabled` | `--ao-floor`, `--ao-seam`, `--ao-r-field` | `text`, `date`, `textarea` |
| Framed field | `.ao-box` around an input with buttons or an icon | error when its input has `aria-invalid="true"` | contents | `password` |
| Search | `.ao-box.ao-search` | | width | `search` |
| Drop-down | `.ao-select` around `select.ao-input` and a chevron | open; its list is themed where `appearance: base-select` works, native elsewhere | options | `select` |
| Suggestions | `.ao-box` with `[role="combobox"]` and `.ao-listbox` | open, active option, filtered | options | `combobox` |
| Tags | `.ao-box.ao-tags`, `.ao-tag` | add, remove | | `multiselect` |
| Number | `.ao-box` with two `.ao-inset` | | `min`, `max`, `step` | `number` |
| Slider | `.ao-range` | | `min`, `max`, `value` | `range` |
| Colour | `.ao-input.ao-color` | | `value` | `color` |
| File picker | `.ao-drop` around an `.ao-hidden` input | `.is-dragover` | texts | `file` |
| Counter | `.ao-counter`, `.ao-counter__cup`, `.ao-counter__value` | | the drawing in the SVG, `min`, `max` | `#ref-counter` |

### Choices

| Component | Selector | Variants and states | What can be changed | Example |
|---|---|---|---|---|
| Choice row | `.ao-choice` around the input; group `.ao-choices` with `.ao-legend` | disabled | | `radio` |
| Checkbox | `.ao-check` | checked, partly checked, disabled | | `checkbox` |
| Radio | `.ao-radio` | checked: a yellow bead in a blue ring; disabled | | `radio` |
| Large switch | `.ao-toggle` around an input with `role="switch"`, the text and an empty `.ao-knob`; several in `.ao-toggles` | on: blue track, knob right, smiling. Off: pale track, knob left, calm | text of one or two words; the masks `--ao-i-eyes`, `--ao-i-smile`, `--ao-i-calm` | `switch`, `#ref-toggles` |
| Small switch | `.ao-switch` with `role="switch"` in an `.ao-choice` | on, off, disabled | | `#ref-toggles` |
| Segmented | `.ao-segmented` around labels with radio inputs | the checked label is a raised key with a lit lamp | up to 4 short options | `segmented` |

### Table, messages, overlays

| Component | Selector | Variants and states | What can be changed | Example |
|---|---|---|---|---|
| Table | `.ao-table` in `.ao-table-wrap`, `.ao-sort` | row hover; a row is selected when its `.ao-check` is checked; `aria-sort` | | `table` |
| Alert | `.ao-alert` with an icon in `.ao-dimple` | `--info`, `--success`, `--warning`, `--error` | icon, text | `alerts` |
| Tooltip | `.ao-tooltip` in `.ao-tip` | shows on hover and focus; `.is-open` keeps it open | | `tooltip` |
| Menu | `.ao-menu`, `.ao-menu__danger`, `.ao-groove` | open, closed (`hidden`) | width | `menu` |
| Dialog | `.ao-dialog` | on a `<dialog>` it is modal, on a `<div>` with `.ao-dialog--inline` it is in the page | | `dialog`, `#modal` |
| Accordion | `.ao-accordion` around `<details>`, with an `.ao-dimple` in each `<summary>` | open, closed | | `accordion` |
| Empty state | `.ao-card.ao-empty` with `.ao-cap--large` | | contents | `empty-state` |

### Forced states

`.is-hover`, `.is-focus` and `.is-active` show a state without interaction, for documentation only.
Hover and active work on `.ao-btn` and `.ao-input`; focus works on any component. Example: `states`.

## Behaviour in `appliance-offwhite.js`

| Attribute or role | Effect |
|---|---|
| `role="tablist"` | Tabs with click and arrow keys; `aria-controls` names the panel |
| `data-ao-reveal` | Shows and hides the password in the same `.ao-box` |
| `data-ao-step="-1"`, `"1"` | Steps the number input in the same parent element |
| `data-ao-toggle` | A button that stays on: switches `aria-pressed` |
| `data-ao-value-of="ID"`, `data-ao-unit` | Shows the value of a control in an `<output>` |
| `data-ao-count-of="ID"` | Shows characters used, out of `maxlength` |
| `data-ao-validate` | Sets `aria-invalid` from the browser's own validation, and shows the `aria-errormessage` element |
| `role="combobox"` | Filters and picks suggestions |
| `aria-haspopup="menu"` | Opens the menu named by `aria-controls`; `data-ao-keep-open` leaves it open after a choice |
| `data-ao-open="ID"` | Opens a modal `<dialog>` |
| `data-ao-all`, `data-ao-mixed` | Checkbox for all rows of a table; checkbox that starts partly checked |
| `data-ao-file` | Shows the name of the chosen file |
| `data-ao-move="-1"`, `"1"` | Previous and Next in `.ao-pagination`, which sends an `ao-page` event |
| `.ao-tags`, `.ao-range`, `.ao-drop`, `.ao-table` | Need no attribute |
