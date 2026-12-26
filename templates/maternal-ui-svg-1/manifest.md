# Maternal UI (SVG): manifest

Soft pastel clay: thick rounded slabs with wide soft shadows, flowing colour areas, white knobs, pill-shaped controls.

## Files

| File | Purpose |
|---|---|
| `maternal-ui.svg` | The theme and its component reference. Its `<style>` and `<defs>` are the theme; the page under them shows the components, named with their classes. |
| `demo.svg` | The components in use on a user profile page. It has the same `<style>` and `<defs>`, so it stands alone. |
| `manifest.md` | This file. |
| `instructions.md` | Prompt for an agent that uses the theme. |

## How a component is built

```svg
<g class="mu-btn mu-btn--primary" transform="translate(70 501)" role="button" tabindex="0">
  <rect class="mu-face" width="100" height="44" rx="22"/>
  <text x="50" y="27" text-anchor="middle">Primary</text>
  <rect class="mu-ring" x="-3.5" y="-3.5" width="107" height="51" rx="25.5"/>
</g>
```

- The group has the class of the component and its place. What is in it is measured from its own corner.
- `.mu-face` is the painted shape: colour and depth come from the class of the group. `.mu-before` is a second one, behind it.
- `.mu-after` in a slab with waves draws the rounded edge over them. It has the same size as the face.
- `.mu-ring` is the focus ring, 3.5 px outside the face. It shows only with keyboard focus or `.is-focus`.
- `<text>` and icons take the colour of the group.

## In `<defs>`

| Id | What it is |
|---|---|
| `#mu-s-COLOUR` | Slope: light across a slab. COLOUR is `peach`, `blush`, `butter`, `sage`, `mint`, `sky`, `mist`, `lavender`, `cream` or `white`; `#mu-s-panel` for a tab panel |
| `#mu-g-COLOUR` | Sheen: light on a pill. The same colours without `cream`, and `blue`, `clay`, `iris`, `error`. With `-hover` and `-press`: `peach`, `white`, `blue`, `clay`. `#mu-g-wall` is the wall, `#mu-g-tail` the tail of the current link, `#mu-g-tab` the chosen tab |
| `#mu-d-COLOUR` | Dome: light on a knob or ball. The same colours without `cream` |
| `#mu-clay-l`, `#mu-clay-m`, `#mu-clay-s` | Raised, with a rounded edge and a cast shadow: slabs, controls, small pieces. `#mu-clay-wide` for long pills, `#mu-clay-panel` for tab panels, `#mu-clay-up` is hover, `#mu-clay-deep` and `#mu-clay-s-deep` for dark colours |
| `#mu-cast-l`, `#mu-edge-l`, `#mu-edge-panel` | A slab with waves in it: only the shadow under them, and only the rounded edge over them |
| `#mu-dent`, `#mu-hollow`, `#mu-hollow-press`, `#mu-hollow-deep` | Pressed in; the inside of a field, the same while pressed, and a filled track |
| `#mu-cap`, `#mu-tube-clay` | The coloured end of an alert, a tube |
| `#mu-swell`, `#mu-swell-s` | Lip and shadow of a wave; `-s` for low slabs such as the footer |
| `#mu-tube`, `#mu-slope`, `#mu-ball` | Shading of the large avatar and the dial |
| `#mu-icon-NAME` | Icons on a 20 by 20 grid, shown with their names in `#ref-icons` |
| `#mu-check-on`, `#mu-check-off`, `#mu-check-mixed`, `#mu-check-disabled` | Checkbox, 24 by 24 |
| `#mu-radio-on`, `#mu-radio-off`, `#mu-radio-disabled` | Radio button, 24 by 24 |
| `#mu-switch-on`, `#mu-switch-off`, `#mu-switch-disabled` | Switch, 54 by 32 |
| `#mu-range-thumb`, `#mu-spinner` | Handle of the slider, 30 by 30; spinner, 20 by 20 |
| `#mu-nav__link-after`, `#mu-tab-before`, `#mu-tab-after`, `#mu-tooltip-after` | Joining pieces: the tail of the current link, the feet of the chosen tab, the tip of the tooltip |

## Component reference

"Example" is an id in `maternal-ui.svg` if it starts with "#ref", and otherwise an id in `demo.svg` (which is also its
`data-demo` value). Interactive components have hover, press and focus styles; only further states are listed.
COLOUR is one of the first eight above, `peach` to `lavender`.

| Component | Class | Variants and states | What can be changed | Example |
|---|---|---|---|---|
| Wall | `.mu-wall` | | `--mu-wall`, `--mu-wall-low` | `#wall` |
| Slab | `.mu-slab` | `.mu-slab--COLOUR`; `.mu-panel` for under tabs, in cream | width, height, `rx` 32 | `#ref-buttons`, `#ref-tubes` |
| Plate | `.mu-plate` with a `.mu-before`, behind a slab | | size | `#ref-table` |
| Waves | `svg.mu-waves` in a clipped group, paths `.mu-wave` | `.mu-wave--COLOUR`, also `--cream` and `--dusty`; `.mu-backdrop` on the wall | the paths | `#ref-waves`, `#ref-empty`, `#footer` |
| Text | `.mu-display`, `.mu-title`, `.mu-soft` | | sizes | `#heading` |
| Icon | `<use class="mu-icon">` of a `#mu-icon-NAME` | | `width`, `height` | `#ref-icons` |
| Knob | `.mu-knob` | `.mu-knob--COLOUR`; 44, 32 or 30 px | icon | `#ref-colours`, `#ref-icons` |
| Avatar | `.mu-avatar` | `--large`, a ring of `.mu-ring-a` and `.mu-ring-b` around `.mu-egg`, shaded by `.mu-ring-tube`, `.mu-ring-slope` and `.mu-egg-dome` | initials | `#avatar`, `#app-bar` |
| Badge | `.mu-badge` | `.mu-badge--COLOUR` | text, width | `#badges` |
| Dial | `.mu-dial`, `.mu-dial__value` | | first number of `stroke-dasharray`, 0 to 100, and on `.mu-dial__light` 2 less | `#progress` |
| Tubes | `.mu-tubes`, `.mu-tube` | `.mu-tube--COLOUR` | `y` and `height` of each | `#ref-tubes` |
| Navigation | `.mu-nav`, `.mu-nav__link` | `.is-current`, with a tail | widths | `#nav` |
| Breadcrumb, link | `.mu-breadcrumb`, `.mu-link` | | `href` | `#breadcrumb`, `#footer` |
| Tabs | `.mu-tabs`, `.mu-tab` | `.is-selected` with two feet, `.is-disabled` | widths | `#tabs`, `#ref-tabs` |
| Tab panels | `.mu-panel` | hidden with `display="none"` | contents | `#panel-profile`, `#panel-security`, `#panel-notifications` |
| Pagination | `.mu-pagination`, `.mu-page-btn` | `.is-current`, `.is-disabled` | | `#pagination` |
| Button | `.mu-btn` (white) | `--primary`, `--danger`, `--text`, `--icon`, `--small`; `.is-disabled`, `.is-busy`, `.is-open` (turns its chevron) | width, text, a knob at the end | `#button-primary` to `#button-loading` |
| Button in a field | `.mu-inset` | | icon | `#password` |
| Label, help, error | `.mu-label`, `.mu-legend`, `.mu-help`, `.mu-error`, `.mu-note` | | text | `#email`, `#url` |
| Field | `.mu-input` | `.is-invalid`, `.is-readonly`, `.is-disabled`; empty: `.mu-placeholder` on the text | width, height | `#text` to `#textarea` |
| Framed field | `.mu-box` | `.mu-search`, `.mu-tags` with `.mu-tag`; `.is-invalid` | contents | `#password`, `#multiselect`, `#number` |
| Drop-down | `.mu-select` around `.mu-input` and a knob | | | `#select` |
| Slider | `.mu-range`, `.mu-range__track`, `.mu-range__fill` | | width of the fill, `x` of the handle | `#range` |
| Colour | `.mu-swatch__ball` in a `.mu-swatch` | | its `fill` | `#color` |
| File picker | `.mu-drop` | | texts | `#file` |
| Choice row | `.mu-choice` around `.mu-check`, `.mu-radio` or `.mu-switch` | `.is-disabled`; the state is the symbol in its `<use>` | text | `#checkbox`, `#radio`, `#switch` |
| Segmented | `.mu-segmented` | `.is-selected` on one part | widths | `#segmented` |
| Table | `.mu-table`, `.mu-table__head`, `.mu-line-row`, `.mu-sort` | row: `.is-selected`; head: `.is-sorted`, `.is-ascending` | | `#table` |
| Alert | `.mu-alert`, `.mu-alert__cap` | `--info`, `--success`, `--warning`, `--error` | texts, width | `#alerts` |
| Tooltip | `.mu-tooltip` | | width; keep the tip centred | `#tooltip` |
| Menu | `.mu-menu`, `.mu-divider`, `.mu-menu__danger` | | rows | `#menu` |
| Dialog | `.mu-dialog`, `.mu-dialog__side` | | texts, icon | `#dialog`, `#ref-dialog` |
| Accordion | `.mu-accordion__item`, `.mu-accordion__head` | head: `.is-open` | height of the item | `#accordion` |
| Empty state | `.mu-empty` | | contents | `#empty-state` |
| All states of a field and a button | `.is-hover`, `.is-focus`, `.is-active`, `.is-disabled` | hover and active work on `.mu-input` and `.mu-btn`, focus on anything with a `.mu-ring` | | `#states` |
