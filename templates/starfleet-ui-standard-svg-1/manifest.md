# Starfleet UI Standard (SVG): manifest

Flat colour blocks on a black screen, held together by big swept elbows. Bars are cut into pieces by thin black gaps, ends are half round, and capitals are tall and narrow.

## Files

| File | Purpose |
|---|---|
| `starfleet-ui-standard.svg` | The theme and its component page. Its `<style>` (with the display font in it) and `<defs>` are the theme; the page under them shows the components, named with their classes. |
| `demo.svg` | The components in use on a user profile page. It has the same `<style>` and `<defs>`, so it stands alone. |
| `manifest.md` | This file. |
| `instructions.md` | Prompt for an agent that uses the theme. |

## How a component is built

```svg
<g class="con-btn con-btn--primary" transform="translate(228 899)" role="button" tabindex="0">
  <path class="con-face" d="M0 0h110a22 22 0 0 1 22 22v0a22 22 0 0 1 -22 22h-110v-44z"/>
  <text x="36" y="32">Primary</text>
  <rect class="con-after" x="105" y="-1" width="5" height="46"/>
  <path class="con-ring" d="..."/>
</g>
```

- The group has the class of the component and its place. What is in it is measured from its own corner.
- `.con-face` is the painted shape. It takes its colour from `--c`, which the class of the group or a colour class sets.
- `.con-before` and `.con-after` are further parts: the cap of a field, the black cut in a button.
- `.con-ring` is the focus ring, 3.5 px outside the face. It shows only with keyboard focus or `.is-focus`.
- `<text>` and icons take the text colour of the group.
- An elbow is one path, with its inside cut out.

## Tokens, modes and colour classes

| Name | What it does |
|---|---|
| `--con-1` to `--con-7` | Block colours. In the warm mode: orange, peach, salmon, lilac, violet, pale blue, red orange. Black text goes on all of them |
| `--con-on` | Chosen, current: the lightest block |
| `--con-title`, `--con-text`, `--con-soft` | Titles, text, second text, all on black |
| `--con-dim`, `--con-line`, `--con-well` | Unlit block, edge of a field, inside of a field |
| `--con-good`, `--con-warn`, `--con-bad` | Success, warning, error and destructive |
| `--con-space`, `--con-ink`, `--con-focus` | The screen and the cuts, text on blocks, the focus ring |
| `--con-shade` | Dimming of the page behind an open dialog |
| `--con-motion`, `--con-press`, `--con-quick`, `--con-move`, `--con-slow`, `--con-beat`, `--con-ease` | Motion: the speed of all of it (0 is off), four durations, the delay between blocks, the easing |
| `--con-display`, `--con-body`, `--con-size` and `--con-size-label`, `-button`, `-code`, `-title`, `-hero` | Fonts and type sizes |
| `data-mode="warm"`, `"blue"`, `"gray"`, `"amber"`, `"red"` | On the root `<svg>` or any group: changes all colours in it. Warm is used without it |
| `.con-c1` to `.con-c7`, `.con-c0`, `.con-good`, `.con-warn`, `.con-bad` | Colour of a block, segment, cap, elbow, badge, button, tab, bracket or gauge. `.con-c0` is unlit |
| `.con-t1` to `.con-t7`, `.con-soft` | Colour of text on black |
| `.con-s0` to `.con-s7`, `.con-f0` to `.con-f7` | Stroke and fill in a drawing |

The shape tokens, such as `--con-gap`, `--con-rail` and `--con-r-out`, name the sizes the shapes were drawn with. Changing them does not move a shape.

## In `<defs>`

| Id | What it is |
|---|---|
| `#con-icon-NAME` | Icons on a 20 by 20 grid, shown with their names in `#ref-icons` |
| `#con-dot`, `#con-tooltip-after` | Diamond bullet, 9 by 11; diamond at the end of a leader line, 10 by 12 |
| `#con-check-on`, `#con-check-off`, `#con-check-mixed`, `#con-check-disabled` | Checkbox, 26 by 26 |
| `#con-radio-on`, `#con-radio-off`, `#con-radio-disabled` | Radio button, 26 by 26 |
| `#con-switch-on`, `#con-switch-off`, `#con-switch-disabled` | Switch, 58 by 26 |
| `#con-range-thumb` | Handle of the slider with a black cut on each side, 22 by 22, drawn 7 px higher and lower |

## Component reference

"Example" is an id in `starfleet-ui-standard.svg` if it starts with "#ref", and otherwise an id in `demo.svg` (which is also its
`data-demo` value). Interactive components have hover, press and focus styles; only further states are listed.

| Component | Class | Variants and states | What can be changed | Example |
|---|---|---|---|---|
| Screen | `.con-wall` | | `--con-space` | `#wall` |
| Frame | `.con-frame` around `.con-beam`, `.con-rail` and `.con-main` | `--right`, `--arch`, `--nav` name the kind | lengths of all parts | `#ref-frame`, `#sessions` |
| Elbow | `.con-elbow` | `--tl`, `--tr`, `--bl`, `--br` | the path: outer curve 88, inner 34 | `#ref-elbows` |
| Beam | `.con-beam` of `.con-seg` and `.con-cap`, `.con-beam__title` | `.con-beam--bottom`, `.con-beam--tabs` | `x` and `width` of the parts | `#ref-frame` |
| Rail | `.con-rail` of `.con-block`, with a `.con-code` | | `y` and `height` | `#ref-frame` |
| Bar | `.con-bar` | `.con-bar--app` | | `#ref-bars`, `#app-bar` |
| Footer | `.con-footer`, `.con-beam__text` | | texts | `#footer` |
| Bracket | `.con-bracket`: a stroked face, and a black `.con-before` that cuts it open | | size | `#ref-bracket` |
| Text | `.con-hero`, `.con-title`, `.con-code`, `.con-soft` | | sizes | `#ref-type` |
| Icon | `<use class="con-icon">` of a `#con-icon-NAME` | | `width`, `height` | `#ref-icons` |
| Avatar | `.con-avatar` | `--large`, a ring of segments | initials; each segment is a circle with a `stroke-dasharray` | `#avatar`, `#app-bar` |
| Badge | `.con-badge` | a colour class | text, width | `#badges` |
| Gauge, scale | `.con-gauge`, `.con-gauge__cell`, `.con-gauge__label`, `.con-scale` | `.is-on` on a lit cell | number of lit cells | `#progress`, `#ref-gauge` |
| Numbers | `.con-data` | texture only | | `#ref-bars` |
| Plot | `svg.con-plot` | | the drawing | `#ref-bracket` |
| Navigation | `.con-block.con-nav__link` | `.is-current`, with a cap (`.con-after`) | heights | `#nav` |
| Breadcrumb, link | `.con-breadcrumb`, `.con-dot`, `.con-link` | | `href` | `#breadcrumb` |
| Tabs | `.con-tabs`, `.con-tab` | `.is-selected`, 16 px longer; `.is-disabled` | widths | `#tabs` |
| Tab panels | `role="tabpanel"` | hidden with `display="none"` | contents | `#panel-profile`, `#panel-security`, `#panel-notifications` |
| Pagination | `.con-pagination`, `.con-page-btn` | `.is-current`, `.is-disabled` | | `#pagination` |
| Button | `.con-btn` | `--primary`, `--danger`, `--text`, `--icon`, `--small`; `.is-disabled`, `.is-busy` with `.con-spinner`, `.is-open` (turns its chevron) | width, text | `#ref-buttons`, `#button-primary` to `#button-loading` |
| Label, help, error | `.con-label`, `.con-legend`, `.con-required`, `.con-note`, `.con-help`, `.con-error` | | text | `#email`, `#url` |
| Field | `.con-box` with a `.con-before` (its cap) around a `.con-input` | `.is-invalid` on the box; `.is-readonly` or `.is-disabled` on the input; empty: `.con-placeholder` on the text | width, height | `#ref-fields`, `#text` to `#textarea` |
| Block in a field | `.con-inset` | | icon | `#password`, `#number` |
| Drop-down, tags | `.con-box.con-select`, `.con-box.con-tags` with `.con-tag` | | | `#select`, `#multiselect` |
| Slider | `.con-range`, `.con-range__track`, `.con-range__fill` | | width of the fill, `x` of the handle | `#range` |
| Colour | `.con-swatch__ball` in a `.con-swatch` | | its `fill` | `#color` |
| File picker | `.con-bracket.con-drop` | | texts | `#file` |
| Choice row | `.con-choice` around `.con-check`, `.con-radio` or `.con-switch` | state: the symbol in its `<use>` and `.is-on`, `.is-off` or `.is-mixed`; `.is-disabled` on the row | text | `#ref-choices`, `#checkbox` |
| Segmented | `.con-segmented` | `.is-selected` on one part, with a cut (`.con-before`) | widths | `#segmented`, `#ref-modes` |
| Table | `.con-table`, `.con-table__head`, `.con-sort`, `.con-cell`, `.con-line-row` | row: `.is-selected`; head: `.is-sorted`, `.is-ascending` | | `#table` |
| Alert | `.con-alert`, `.con-alert__cap`, `.con-alert__title`, `.con-alert__end` | `--info`, `--success`, `--warning`, `--error` | texts, width | `#alerts` |
| Tooltip | `.con-tooltip`, on a leader line | | width | `#tooltip` |
| Menu | `.con-menu`, `.con-divider`, `.con-menu__danger` | | rows | `#menu` |
| Dialog | `.con-dialog`, a small frame without a fill; over a page, `.con-shade` lies under it | | texts, icon | `#dialog` |
| Accordion | `.con-accordion__head`, `.con-accordion__body` | head: `.is-open` | height of the body | `#accordion` |
| Empty state | `.con-bracket.con-empty` | | contents | `#empty-state` |
| All states of a field and a button | `.is-hover`, `.is-focus`, `.is-active`, `.is-disabled` | hover and active work on `.con-input` and `.con-btn` | | `#states` |

## Motion

There is no script in the files. These motions are in the `<style>`:

| When | What moves |
|---|---|
| Hover | the light eases up; on a field, primary or danger button the cap moves off a little, a beat later |
| Press | the block lights up and dips a little, and settles slowly |
| Keyboard focus | the ring closes in |
| An `is-*` class or `data-mode` changes | the colours fade |
| The picture is shown | bars light up once, in under 0.7 s |
| `.is-busy` with a `.con-spinner` | the three bars step |

All other motion needs the script of the page that holds the SVG: the light that goes from tab to tab, sliding switches, opening and closing, rows that change places.
