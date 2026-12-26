# Using the Cozy Gray theme

You are building a user interface with the Cozy Gray theme in this folder. Its look is soft and
three-dimensional: frosted glass slabs on a gray-blue plaster wall, light from the top left, a navy
rail, and raised teal buttons. Its controls answer the user quietly.

## Set up
1. Copy `cozy-gray.css` and `cozy-gray.js` into the project. Both work without a build step or a network.
2. Add this to the page:
   ```html
   <link rel="stylesheet" href="cozy-gray.css">
   <script src="cozy-gray.js" defer></script>
   <body class="cg">
   ```
3. Leave the script out if you use none of the behaviour listed in `manifest.md`. In a framework, call
   `CozyGray.init(element)` once for each piece of markup you add after the page has loaded, or write
   the behaviour yourself and set the same ARIA attributes. Do not call it twice on the same element.

## Find and combine components
- `manifest.md` lists every component with its selector, variants and states. Copy the markup from
  `demo.html`, where each example has a `data-demo` attribute, or from `cozy-gray.html`. Leave the
  `data-demo` attributes and the `<style>` blocks of those pages behind.
- Page: `.cg-shell` holds `.cg-rail` and `.cg-main`. Content goes in `.cg-slab`; two or more side by
  side go in `.cg-columns`.
- Form: `.cg-form` holds `.cg-field`, each with a `.cg-label`, a control, and a `.cg-help` or `.cg-error`.
- Use `.cg-input` for a plain control. Use `.cg-box` when the field also has buttons or tags in it.
- States come from HTML and ARIA, not from classes: `disabled`, `checked`, `aria-invalid`,
  `aria-selected`, `aria-current`, `aria-expanded`, `aria-busy`. Set those and the look follows.
  `.is-hover`, `.is-focus` and `.is-active` are for documentation pages.

## Re-theme
- Change the custom properties at the top of `cozy-gray.css`, or override them in a `:root` rule after it.
- Change colours in sets: a control has a rest, a hover and a press colour, such as `--cg-teal`,
  `--cg-teal-hover`, `--cg-teal-press`. Keep the steps small: hover a little lighter, press a little darker.
- Light text on `--cg-teal*` and `--cg-danger*`, and dark text on everything pale, must keep 4.5:1.
  `--cg-field-line` must keep 3:1 against a slab, because it is what shows the edge of a field.
- A new component with a shadow must start its `box-shadow` with `var(--cg-ring, 0 0 #0000)`, or it
  loses the inner band of the focus ring.
- `--cg-slow`, `--cg-fast`, `--cg-lift` and `--cg-sink` set the motion of the whole theme.

## Keep
- The interaction pattern: hover lightens and lifts by 1 px, press darkens and sinks by 1 px, checked
  and selected turn teal or become a raised pale pillow. New controls follow it.
- The two-band focus ring. It is the one strong signal in the theme, on purpose. Never remove it.
- One light direction: a bright top edge, a dark lower edge, shadow below.
- Raised means it can be pressed or is selected; sunken means it can be filled or is a track.

## Avoid
- More than one primary button in a group. Teal marks the main action and what is selected.
- White text on the wall or on a slab: the gray is too light for it. Use `--cg-ink` and `--cg-ink-soft`.
- Slabs inside slabs. Use a divider, an accordion or a sunken area instead.
- Larger movement, bounces or glows. Entrance animations start only after the first click or key press.
- Colour alone for meaning: alerts keep their icon and heading, errors keep their message.

## Fonts and sizes
- `--cg-font` uses fonts of the reader's system, in a warm humanist style. It is Seravek on macOS and
  Calibri or Segoe UI on Windows, so widths differ a little. For the same look everywhere, bundle an open
  humanist font such as Cabin with your project and put it first.
- Text is 14, 16, 19 and 32 px. Controls are 42 px high, and 46 px on touch screens.
- Layout changes at 860 px (the rail becomes a top bar) and 480 px (forms in one column).

## Accessibility
- Give every icon-only button an `aria-label`, and every field a label.
- `.cg-tooltip` adds a hint; it does not replace the name of the control.
- Put wide tables in `.cg-table-wrap` with `tabindex="0"`, `role="region"` and a name, so they scroll by keyboard.
- Set `aria-busy="true"` on a busy button, and also ignore its clicks in your code: the style does not block them.
- Reduced motion is respected: nothing slides or lifts, colours change at once, and the spinner fades slowly instead of turning.
