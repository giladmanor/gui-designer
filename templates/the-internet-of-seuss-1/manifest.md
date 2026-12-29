# The Internet of Seuss: manifest

Crooked boards and pointing signs, drawn with an ink pen: outlines that press harder and softer and run past the corners,
thick sides full of hatching, flat bright colours with a fine print dot, and capitals that look cut from paper. Around them
are shingled roofs, bent braces and tufted trees on banded trunks. Fields and running text stay straight.

## Files

| File | Purpose |
|---|---|
| `the-internet-of-seuss.css` | The theme: tokens, colours and every component. |
| `the-internet-of-seuss-parts.css` | Small pictures as data URIs: icons, check marks, knobs, rules. Generated: do not edit it by hand. Load it before `the-internet-of-seuss.css`. |
| `the-internet-of-seuss-pen.js` | The pen. Draws the boards, signs, trees and roofs as SVG behind the content, at the real size of each element, so no two are the same. No dependencies. |
| `the-internet-of-seuss.js` | Behaviour that CSS cannot do: tabs, menu, suggestions, tags, sorting and so on. No dependencies. |
| `the-internet-of-seuss-letters.ttf` | The display font "Crooked Cut", made for this theme: A to Z, digits and common punctuation. Small letters are smaller capitals. Also Hebrew: the 22 letters, the 5 final forms, maqaf, geresh, gershayim and the shekel sign; no niqqud. Neighbours alternate between two cuts of a letter, in both scripts. |
| `the-internet-of-seuss.html` | Compact component reference: colours, signs, building parts, trees, buttons, fields, icons. |
| `hebrew.html` | The Hebrew letters and the components in right-to-left text. Copy right-to-left markup from here. |
| `demo.html` | The components in use on a user profile page. Copy markup from here. |
| `manifest.md` | This file. |
| `instructions.md` | Prompt for an agent that uses the theme. |

The `<style>` blocks in the two HTML files only lay out those pages. They are not part of the theme.

## Component reference

Selectors are in `the-internet-of-seuss.css`. "Example" is a `data-demo` value in `demo.html`, or an id in `the-internet-of-seuss.html` if it starts
with `#`. Interactive components have hover, press (`:active`) and keyboard focus states. Only further states are listed.

COLOUR is one of the classes `ds-paper`, `ds-yellow`, `ds-orange`, `ds-salmon`, `ds-pink`, `ds-lilac`, `ds-sky`, `ds-lime`,
`ds-ochre`, `ds-mauve`. It sets `--c`, the face, and `--side`, the darker thickness. For another colour set both on the element.

### Page and boards

| Component | Selector | Variants and parts | Example |
|---|---|---|---|
| Page root | `.ds` on `<body>` | none | both pages |
| Page column | `.ds-page` | max width `--ds-page` | both pages |
| Board | `.ds-board` | COLOUR; `.ds-board--thin`; `.ds-dots`: print dots on the face | `#boards` |
| Sign | `.ds-sign` | points forwards: to the right, and to the left in right-to-left text; `.ds-sign--left`: points back, `.ds-sign--flat`; COLOUR; `--tilt`. As first child of a board it hangs over the corner | `#signs` |
| Board with a roof | `.ds-house` around `.ds-roof` and `.ds-board` | COLOUR on each | `#signs` |
| Platform, brace | `.ds-plank`, `.ds-strut` | `.ds-strut--left`; COLOUR | `#building` |
| Stack, row, columns | `.ds-stack`, `.ds-row`, `.ds-grid` | `--ds-min` on the grid: the narrowest column, 420px | `alerts` |
| Lettering | `.ds-display`, `.ds-title`, `.ds-legend` | `.ds-letters-2`: the second colour, for one word | `heading` |
| Quiet text, link, rule | `.ds-soft`, `.ds-link`, `.ds-rule` | none | `footer`, `menu` |
| For screen readers only | `.ds-hidden` | none | `file` |

### Things that grow

| Component | Selector | Variants and parts | Example |
|---|---|---|---|
| Tree | `.ds-tree` | COLOUR (the head), `--post` (the trunk); set width and height | `#growing` |
| Tuft, for a picture placeholder | `.ds-tuft` | `.ds-tuft--big`; COLOUR | `avatar`, `app-bar` |
| Trunk | `.ds-trunk` | `.ds-trunk--up`; `--post` | `empty-state`, `progress` |
| Hill | `.ds-hill` | `.ds-hill--slab`: a slice of ground with a side; COLOUR | `footer`, `empty-state` |

### Actions

| Component | Selector | Variants, parts and states | Example |
|---|---|---|---|
| Button | `.ds-btn` | `.ds-btn--primary`, `.ds-btn--danger`, `.ds-btn--text`, `.ds-btn--small`, COLOUR; `disabled`, `aria-busy="true"` with `.ds-spinner`; `aria-pressed="true"` with `data-ds-toggle` | `button-primary`, `#buttons` |
| Icon button | `.ds-btn.ds-btn--icon` | COLOUR; needs `aria-label` | `button-icon` |
| Place: nav link, tab, page number | `.ds-place` in `.ds-places` | `.ds-place--right`, `.ds-place--left`: points forwards and back, so they swap in right-to-left text; current: `aria-current` or `aria-selected="true"`, in `--place`, `--place-side` and `--place-ink`; `disabled` or `aria-disabled="true"`; `.ds-places--line` stays on one line on phones | `nav`, `tabs`, `pagination` |
| Breadcrumb | `.ds-breadcrumb` | current: `aria-current="page"` | `breadcrumb` |

### Fields

| Component | Selector | Variants, parts and states | Example |
|---|---|---|---|
| Field | `.ds-field` in `.ds-form` | `.ds-field--wide`: both columns | `text` |
| Label and notes | `.ds-label`, `.ds-required`, `.ds-count`, `.ds-help`, `.ds-error` | none | `email`, `url` |
| Opening for a control | `.ds-box` around one bare `<input>`, `<select>` or `<textarea>` | on the control: `aria-invalid="true"`, `readonly`, `disabled` | `url`, `select`, `textarea` |
| End of a field | `.ds-end` in `.ds-box` | a `<button>`, or a `<span>` that only shows an icon; COLOUR | `password`, `number`, `date` |
| Text field with suggestions | `.ds-box` with `role="combobox"` and `.ds-listbox` | `hidden` on the list | `combobox` |
| Tags | `.ds-box.ds-tags` | `.ds-tag` with a `button.ds-end` | `multiselect` |
| Slider | `input.ds-range` | `--ds-value` is set by the script | `range` |
| Colour well | `input.ds-swatch` in `.ds-box` | none | `color` |
| File drop area | `label.ds-drop` | `.is-dragover` | `file` |

### Choices

| Component | Selector | Variants, parts and states | Example |
|---|---|---|---|
| Label of a choice | `label.ds-choice` in `.ds-choices` | none | `radio` |
| Checkbox, radio, switch | `.ds-check`, `.ds-radio`, `.ds-switch` | checked, `disabled`; partly checked with `data-ds-mixed` | `checkbox`, `radio`, `switch` |
| Segmented control | `.ds-segmented` | each part is a `label.ds-btn` with an `input.ds-hidden` | `segmented` |

### Data and messages

| Component | Selector | Variants, parts and states | Example |
|---|---|---|---|
| Brand | `.ds-brand` | with a `.ds-tuft` | `app-bar` |
| Badge | `.ds-badge` | COLOUR | `badges` |
| Chip behind an icon | `.ds-chip` | `.ds-chip--small`, COLOUR | `menu` |
| Progress | `.ds-progress`, `.ds-progress__track` with `data-ds-pen` | `--ds-value`; holds a `.ds-trunk` with a `.ds-tuft` at its end | `progress` |
| Table | `.ds-table` in `.ds-table-wrap` | `.ds-sort`, `aria-sort`; a row with a checked `.ds-check` is yellow | `table` |
| Alert | `.ds-board.ds-alert` (info) with a `.ds-chip` | `.ds-alert--success`, `.ds-alert--warning`, `.ds-alert--error` | `alerts` |
| Tooltip | `.ds-tooltip` in `.ds-tip` | `.is-open` keeps it open | `tooltip` |
| Menu | `.ds-board.ds-menu` | `.ds-menu__danger` | `menu` |
| Dialog | `.ds-dialog` around `.ds-roof` and `.ds-board` | on a `<dialog>` it is modal | `dialog` |
| Accordion | `.ds-accordion`, `.ds-accordion__item` | `summary.ds-btn.ds-accordion__head`, `.ds-accordion__body`; `open` | `accordion` |
| Empty state, footer | `.ds-empty`, `.ds-hill.ds-footer` | none | `empty-state`, `footer` |
| Icon | `.ds-icon` with `.ds-icon--home` and so on | size `--ds-icon`, 22px; colour: the text colour | `#icons` |

`.is-hover`, `.is-focus` and `.is-active` show a state of `.ds-btn` and `.ds-box` in a still sample.

## What can be changed

The tokens at the top of `the-internet-of-seuss.css`:

| Tokens | What they set |
|---|---|
| `--ds-paper`, `--ds-yellow`, `--ds-orange`, `--ds-salmon`, `--ds-pink`, `--ds-lilac`, `--ds-sky`, `--ds-lime`, `--ds-ochre`, `--ds-mauve` | Faces. Each has a side: `--ds-yellow-side` and so on |
| `--ds-blue`, `--ds-red` | Main action and chosen; danger and the current link. With `--ds-blue-side`, `--ds-red-side` |
| `--ds-ink`, `--ds-ink-soft`, `--ds-on-dark`, `--ds-error-text` | The pen and text |
| `--ds-letters`, `--ds-letters-2` | The big cut letters |
| `--ds-focus` | Focus ring |
| `--ds-font`, `--ds-font-text`, `--ds-size`, `--ds-size-small`, `--ds-size-sign`, `--ds-size-title`, `--ds-size-display` | Type |
| `--ds-control`, `--ds-gap`, `--ds-pad`, `--ds-page`, `--ds-speed` | Sizes, space, motion |
| `--ds-line`, `--ds-depth-board`, `--ds-depth-sign`, `--ds-depth-btn`, `--ds-depth-hole` | Width of the pen, thickness of the boards |

On one element: `--c`, `--side`, `--tilt` (signs, buttons, places), `--dots` (0 to 1), and for the pen `--pen`, `--depth`,
`--line`, `--slack` (how crooked the corners are), `--nicks` (1: flicks of shading at the edges). Values of `--pen`: `board`,
`arrow-right`, `arrow-left`, `hole`, `plank`, `tip`, `tuft`, `tree`, `trunk`, `trunk-up`, `roof`, `strut`, `strut-left`, `hill`,
`rule`, `none`.

## Script hooks

| Attribute | Effect |
|---|---|
| `data-ds-pen` | The pen draws this element too. Give it `--pen` and the colours |
| `data-ds-seed` | A number: another drawing of the same shape, the same on every load |
| `data-ds-reveal` | Shows and hides the password in the same `.ds-box` |
| `data-ds-step` | Step button for a number field: `-1` or `1` |
| `data-ds-value-of`, `data-ds-unit` | An `<output>` that shows a control's value, with a unit |
| `data-ds-count-of` | Counts the characters of a field with `maxlength` |
| `data-ds-validate` | Turns the error state on and off |
| `data-ds-mixed`, `data-ds-all` | Partly checked at the start; checks every row of the table |
| `data-ds-toggle` | A button that stays chosen: switches `aria-pressed` |
| `data-ds-file` | Shows the name of the chosen file |
| `data-ds-open` | Opens the `<dialog>` with this id |
| `data-ds-keep-open` | A menu that stays open, for a sample in the page |
| `data-ds-pages`, `data-ds-move` | Pagination; its Previous (`-1`) and Next (`1`) buttons. Sends the event `ds-page` |

Tabs, menus and suggestions work from their `role` and `aria-controls`.
