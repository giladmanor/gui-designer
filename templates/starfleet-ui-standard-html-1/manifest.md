# Starfleet UI Standard (HTML): manifest

Flat colour blocks on a black screen, held together by big swept elbows. Bars are cut into pieces by thin black gaps, ends are half round, and capitals are tall and narrow.

## Files

| File | Purpose |
|---|---|
| `starfleet-ui-standard.css` | The theme: tokens, colour modes, the display font, icons and every component. Needs no other file. |
| `starfleet-ui-standard.js` | Behaviour that CSS cannot do: tabs, menu, suggestions, tags, sorting, colour mode and so on. No dependencies. |
| `starfleet-ui-standard.html` | Component page: the components, named with their classes, and a switch for the colour modes. |
| `demo.html` | The components in use on a user profile page. Copy markup from here. |
| `manifest.md` | This file. |
| `instructions.md` | Prompt for an agent that uses the theme. |

The `<style>` blocks in the two HTML files only lay out those pages. They are not part of the theme.

## Tokens

| Name | What it does |
|---|---|
| `--con-1` to `--con-7` | Block colours. In the warm mode: orange, peach, salmon, lilac, violet, pale blue, red orange. Black text goes on all of them |
| `--con-on` | Chosen, current: the lightest block |
| `--con-title`, `--con-text`, `--con-soft` | Titles, text, second text, all on black |
| `--con-dim`, `--con-line`, `--con-well` | Unlit block, edge of a field, inside of a field |
| `--con-good`, `--con-warn`, `--con-bad` | Success, warning, error and destructive |
| `--con-space`, `--con-ink`, `--con-focus` | The screen and the cuts, text on blocks, the focus ring |
| `--con-gap` | Width of the cuts between blocks |
| `--con-beam`, `--con-rail`, `--con-arm`, `--con-elbow` | Thickness of a level bar, width of an upright bar, how far an elbow reaches past its rail, height of an elbow |
| `--con-r-out`, `--con-r-in` | Outer and inner curve of an elbow |
| `--con-pad`, `--con-tall` | From a frame to its contents, height of controls |
| `--con-display`, `--con-body` | The narrow capitals, the reading face |
| `--con-size`, `--con-size-label`, `--con-size-button`, `--con-size-code`, `--con-size-title`, `--con-size-hero` | Type sizes |
| `--con-shade` | Dimming of the page behind an open dialog |
| `--con-motion` | Speed of all motion: 1 is normal, 2 takes twice as long, 0 turns it off. Set it on `:root` |
| `--con-press`, `--con-quick`, `--con-move`, `--con-slow` | Durations: 60, 140, 240 and 340 ms |
| `--con-beat`, `--con-ease` | Delay from one block to the next (20 ms), the easing |
| `--c` | The colour of one block. Every component sets it, and a colour class changes it |

## Colour modes and colour classes

| Name | What it does |
|---|---|
| `data-mode="warm"`, `"blue"`, `"gray"`, `"amber"`, `"red"` | On `<html>` or any element: changes all colours in it. Warm is used without it |
| `.con-c1` to `.con-c7`, `.con-c0`, `.con-good`, `.con-warn`, `.con-bad` | Colour of a block, segment, cap, elbow, badge, button, tab, bracket or gauge. `.con-c0` is unlit |
| `.con-t1` to `.con-t7`, `.con-soft` | Colour of text on black |
| `.con-s0` to `.con-s7`, `.con-f0` to `.con-f7` | Stroke and fill in a drawing |

## Component reference

All selectors are in `starfleet-ui-standard.css`. "Example" is a `data-demo` value in `demo.html`, or an id in
`starfleet-ui-standard.html` if it starts with `#`. Interactive components have hover, press (`:active`) and
keyboard focus states; only further states are listed.

### Frames

| Component | Selector | Variants and states | What can be changed | Example |
|---|---|---|---|---|
| Page | `.con` on `<body>`, `.con-page` around the content | narrower rails at 1000 px, thin ones at 700 px | width of `.con-page` | both files |
| Frame | `.con-frame` with `.con-beam`, `.con-rail` and `.con-main`; in the page in this order | rail right: `.con-frame--right`, with the rail after the main part; a second, thin rail: `.con-frame--arch`; rail that keeps its labels when narrow: `.con-frame--nav` | the shape tokens, on the frame | `#ref-frame`, `table` |
| Elbow | `.con-elbow` first or last in a beam | `.con-elbow--tl`, `--tr`, `--bl`, `--br`; `--thin` for the second rail of an arch | the shape tokens, colour | `#ref-elbows` |
| Beam | `.con-beam` of `.con-seg` and `.con-cap` | `.con-beam--bottom`, `.con-beam--tabs` (thick, for tabs) | `--grow` on a segment, its share of the length | `#ref-frame`, `tabs` |
| Title in a beam | `.con-beam__title` | its capitals are as high as the beam | text | `#h-sessions` in the demo |
| Cap | `.con-cap` | `.con-cap--left` | colour | `#ref-bars` |
| Rail | `.con-rail` of `.con-block`, with a `.con-code` in it | | `--grow` (share of the height), `--min` (least height) | `#ref-frame` |
| Bar | `.con-bar`: a beam on its own | `.con-bar--app` for the top of a page | title, segments | `app-bar`, `#ref-bars` |
| Footer | `.con-beam.con-beam--bottom.con-footer`, texts in `.con-beam__text` | | contents | `footer` |
| Bracket | `.con-bracket` | cut open at the top and bottom | colour, padding | `#ref-bracket`, `empty-state` |
| Layout | `.con-stack`, `.con-columns`, `.con-row` | columns become one at 1000 px | gap | demo |

### Text and small pieces

| Component | Selector | Variants and states | What can be changed | Example |
|---|---|---|---|---|
| Text | `.con-hero`, `.con-title`, `.con-code`, `.con-soft` | | sizes | `#ref-type`, `heading` |
| Icon | `.con-icon.con-icon--NAME` | names are shown in `#ref-icons`; takes the text colour | add a `--con-i-NAME` mask and a class | `#ref-icons` |
| Avatar | `.con-avatar` | `--large`: initials in a ring of segments, an inline SVG | initials; the segments, each a circle with a `stroke-dasharray` | `avatar`, `app-bar` |
| Badge | `.con-badge` | a colour class | text | `badges` |
| Gauge | `.con-gauge` of ten `.con-gauge__cell`, `.con-gauge__label` | `.is-on` on a lit cell | `aria-valuenow`: the script lights the cells | `progress`, `#ref-gauge` |
| Scale | `.con-scale` of spans | | numbers | `progress`, `range` |
| Numbers | `.con-data` of `<pre>` columns with a text colour | texture only, with `aria-hidden` | columns | `#ref-bars` |
| Plot | `svg.con-plot` | | the drawing | `#ref-bracket` |
| Dot, link | `.con-dot`, `.con-link` | | | `breadcrumb` |

### Navigation

| Component | Selector | Variants and states | What can be changed | Example |
|---|---|---|---|---|
| Navigation | `.con-block.con-nav__link` in a `.con-rail` | current: `aria-current="page"`, light with a cap beside it | `--grow`, `--min`, colour | `nav` |
| Breadcrumb | `.con-breadcrumb` with `.con-dot` | `aria-current="page"` | | `breadcrumb` |
| Tabs in a rail | `.con-tabs.con-tabs--rail` with `.con-tab`, first in the `.con-rail` of a `.con-frame--nav`, with `aria-orientation="vertical"` | `aria-selected` (light with a cap beside it), `aria-disabled` | `--tall` (height, 64px or more with a code), colours; the label is at the top right, a `.con-code` after it at the bottom right | `tabs` |
| Tabs in a beam | `.con-tabs` with `.con-tab`, in a `.con-beam--tabs` | `aria-selected` (light and longer), `aria-disabled` | colours | in `instructions.md` |
| Pagination | `.con-pagination`, `.con-page-btn` | `aria-current="page"` (light and wider), `disabled` | | `pagination` |

### Buttons and fields

| Component | Selector | Variants and states | What can be changed | Example |
|---|---|---|---|---|
| Button | `.con-btn` (a pill, secondary) | `--primary` (cap right), `--danger` (cap left), `--text`, `--icon`, `--small`; `disabled` (hollow), `aria-busy="true"` with `.con-spinner`, or `--wait` (set by the script: the light runs along the block), `aria-expanded="true"` turns its chevron | colour class, text | `#ref-buttons`, `button-*` |
| Form grid | `.con-form`, `.con-field` | `.con-field--wide`; one column at 480 px | | demo |
| Label, help, error | `.con-label`, `.con-legend`, `.con-required`, `.con-note`, `.con-help`, `.con-error` | | | `text`, `email`, `url` |
| Field | `.con-box` around a `.con-input`: input, select or textarea | `aria-invalid="true"`, `readonly` (hollow cap), `disabled` on the input | contents, `--con-line` | `text` to `textarea` |
| Block in a field | `.con-inset` with an icon | | | `password`, `number` |
| Drop-down | `.con-box.con-select` with a `.con-inset` span | open; its list is themed where `appearance: base-select` works, native elsewhere | options | `select` |
| Suggestions | `.con-box` with `[role="combobox"]` and `.con-listbox` | open, active option, filtered | options | `combobox` |
| Tags | `.con-box.con-tags`, `.con-tag` | add, remove | | `multiselect` |
| Slider | `.con-range`, a `.con-scale` under it | | `min`, `max`, `value` | `range` |
| Colour | `.con-box` with `input.con-swatch` and an `<output>` | | `value` | `color` |
| File picker | `.con-bracket.con-drop` around a `.con-hidden` input | `.is-dragover` | texts | `file` |
| Choice row | `.con-choice` around the input; group `.con-choices` | disabled | | `radio` |
| Checkbox, radio, switch | `.con-check`, `.con-radio`, `.con-switch` with `role="switch"` | checked, partly checked, disabled | `--con-1`, `--con-line` | `#ref-choices` |
| Segmented | `.con-segmented` around labels with a `.con-hidden` radio input | the chosen part is light and has a cut | any number of parts | `segmented`, `#ref-modes` |

### Table, messages, overlays

| Component | Selector | Variants and states | What can be changed | Example |
|---|---|---|---|---|
| Table | `.con-table` in `.con-table-wrap`; `.con-line-row` on each row of the body; heads are a `.con-sort` button or a `.con-cell` | row hover; selected when its `.con-check` is checked; `aria-sort` | colour class of a head, text colour of a cell | `table` |
| Alert | `.con-alert`, `.con-alert__cap`, `.con-alert__title`, `.con-alert__end` | `--info`, `--success`, `--warning`, `--error` | icon, texts | `alerts` |
| Tooltip | `.con-tooltip` in `.con-tip`, on a leader line | shows on hover and focus; `.is-open` keeps it open | text | `tooltip` |
| Menu | `.con-menu`, `.con-divider`, `.con-menu__danger` | open, closed (`hidden`) | width | `menu` |
| Dialog | `.con-dialog.con-frame`, a small frame | on a `<dialog>` it is modal and dims the page with `--con-shade`, on a `<div>` it is in the page. The card has no fill: what is behind shows between its parts | title, icon, colours | `dialog` |
| Accordion | `.con-accordion`, `.con-accordion__item` on `<details>`, `.con-accordion__head`, `.con-accordion__body` | open, closed | | `accordion` |
| Empty state | `.con-bracket.con-empty` | | plot, texts | `empty-state` |

### Forced states

`.is-hover`, `.is-focus` and `.is-active` show a state without interaction, for documentation only.
They work on `.con-btn` and `.con-input`; focus works on any component.

## Motion

The state changes at once, and the motion follows it. "CSS" needs no script; "script" needs the markup below, and `starfleet-ui-standard.js`.

| Action | What moves | Made by |
|---|---|---|
| Hover | the light eases up; on a field, primary or danger button the cap moves off a little, a beat later | CSS |
| Press, click | a small dip; after a click the light runs once along a button, a block in a field, a menu item or an accordion head | CSS; script |
| Focus | the ring is there at once and closes in from 7 to 2 px | CSS |
| Tab, navigation, page, segmented control, sorted column | the light goes from the old block to the new one. Tabs in a beam also go down and up, the cap or cut of the new block follows | script |
| Tab, navigation, page | one soft pass of light over the bars of the `.con-frame` around it | script |
| Tab panel | bars, fields and groups come in one after another | script |
| Checkbox, radio, switch | the mark wipes in, the dot grows, the knob slides | CSS |
| Slider, gauge | the lit part eases; cells light one after another | CSS; script |
| Number steps, password, suggestion picked, file chosen | the value rolls up or down, or is written from the left; the file bracket lights once | script |
| Tag added or removed | it is written in or wiped out, and the others glide | script |
| Sorting | rows glide to their new places | script |
| Row chosen | the light goes along its cells | CSS |
| Validation error | the cap turns red with one pulse, the message is written in | script |
| Menu, suggestions, drop-down | unfold down and fold up | CSS |
| Tooltip | unfolds from its leader line | CSS |
| Accordion | the height eases and the contents fade | CSS |
| Dialog | unfolds from its upper elbow while the page dims; the same in reverse | CSS |
| Colour mode | all colours fade to the new ones | CSS |
| Page load, new frame | bars light up once, in under 0.7 s. Labels and contents do not wait | CSS |
| Alert added to the page | unfolds from its cap | CSS |
| Busy button | the light runs along it until the work is done: the only motion that repeats, with `.con-spinner` | script |

The script puts `data-con-fx` on elements while an effect runs, `data-con-live` on `<html>` after the page has loaded, and
`data-con-fading` there while a colour mode fades. Do not write them yourself. `.con-tag-copy` is a removed tag on its way out.

## Behaviour in `starfleet-ui-standard.js`

| Attribute or role | Effect |
|---|---|
| `data-con-mode="blue"` and the other modes | On a radio input or button: sets `data-mode` on `<html>` |
| `role="tablist"` | Tabs with click and arrow keys (up and down with `aria-orientation="vertical"`, else left and right); `aria-controls` names the panel |
| `data-con-reveal` | Shows and hides the password in the same `.con-box` |
| `data-con-step="-1"`, `"1"` | Steps the number in the same `.con-box` |
| `data-con-value-of="ID"`, `data-con-unit` | Shows the value of a control in an `<output>` |
| `data-con-count-of="ID"` | Shows characters used, out of `maxlength` |
| `data-con-validate` | Sets `aria-invalid` from the browser's own validation, and shows the `aria-errormessage` element |
| `role="combobox"` | Filters and picks suggestions |
| `aria-haspopup="menu"` | Opens the menu named by `aria-controls`; `data-con-keep-open` leaves it open after a choice |
| `data-con-open="ID"` | Opens a modal `<dialog>` |
| `data-con-all`, `data-con-mixed` | Checkbox for all rows of a table; checkbox that starts partly checked |
| `data-con-file` | Shows the name of the chosen file |
| `data-con-move="-1"`, `"1"` | Previous and Next in `.con-pagination`, which sends a `con-page` event |
| `data-con-nav` | On a navigation of a page that changes without loading: a click makes that link the current one |
| `data-con-busy="Saving"`, `data-con-done="1600"` | A click makes the button busy, with that label. With `data-con-done` it ends after so many ms, as in the demo; without it, call `ConsoleTheme.busy(button, false)` |
| `data-con-gauge-of="ID"` | The gauge follows a slider or number field |
| `.con-tags`, `.con-range`, `.con-drop`, `.con-table` | Need no attribute |
