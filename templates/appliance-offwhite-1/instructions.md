# Using the Appliance Offwhite theme (HTML)

You are building a user interface with the Appliance Offwhite theme in this folder. It looks like the front of a
well-made kitchen appliance: one moulded shell of warm off-white plastic. Every part is the same material, either raised
from the shell or pressed into it, and only light tells them apart. Ink blue marks actions and chosen things, and a
small yellow lamp in a blue ring shows where you are.

## Set up
1. Copy `appliance-offwhite.css` and `appliance-offwhite.js` into the project. Both work without a build step or a network.
2. Add this to the page:
   ```html
   <link rel="stylesheet" href="appliance-offwhite.css">
   <script src="appliance-offwhite.js" defer></script>
   <body class="ao">
     <div class="ao-shell">...</div>
   </body>
   ```
3. Leave the script out if you use none of the behaviour listed in `manifest.md`. In a framework, call
   `ApplianceOffwhite.init(element)` once for each piece of markup you add after the page has loaded, or write
   the behaviour yourself and set the same ARIA attributes. Do not call it twice on the same element.

## Find and combine components
- `manifest.md` lists every component with its selector, variants and states. Copy the markup from
  `demo.html`, where each example has a `data-demo` attribute, or from `appliance-offwhite.html`. Leave the
  `data-demo` attributes and the `<style>` blocks of those pages behind.
- Alternate raised and sunken: shell, then `.ao-tray` (sunken), then `.ao-plate` (raised), then dimples or keys. Or
  shell, `.ao-card` (raised), then fields (sunken). Never put a raised card directly on a raised card, and stop at four levels.
- `.ao-card` holds content and forms. `.ao-tray` holds things to choose from or a plate with a row of small pieces under it.
- A dial stands on the shell itself, without a card.
- Form: `.ao-form` holds `.ao-field`, each with an `.ao-label`, a control, and an `.ao-help` or `.ao-error`.
  Use `.ao-input` for a plain control, `.ao-box` when buttons, tags or an icon share the frame.
- Use `.ao-toggle` for one or two important settings, and `.ao-switch` in lists of settings.
- States come from HTML and ARIA, not from classes: `disabled`, `checked`, `aria-invalid`, `aria-selected`,
  `aria-current`, `aria-pressed`, `aria-expanded`, `aria-busy`. Set those and the look follows.
  `.is-hover`, `.is-focus` and `.is-active` are for documentation pages.

## Re-theme
- Change the custom properties at the top of `appliance-offwhite.css`, or override them in a `:root` rule after it.
- For another plastic, change `--ao-shell`, `--ao-shell-lit`, `--ao-shell-low`, `--ao-floor` and `--ao-floor-lit` together, and
  make `--ao-cast` a dark tone of the same hue. The shell must stay clearly darker than white, or the light on the edges
  disappears, and clearly lighter than mid-gray, or it looks dirty. A dark shell needs a new `--ao-glow` and all text colours.
- `--ao-seam` must keep 3:1 against the shell, because it is what shows the edge of a field or an empty box.
- `--ao-ink-soft`, `--ao-blue` and `--ao-red` need 4.5:1 on the shell, and `--ao-on-blue` needs 4.5:1 on all three blues.
- A new raised part: `background: var(--ao-slope) var(--ao-shell); box-shadow: var(--ao-raise-key)`. A new sunken part:
  `background: var(--ao-shell); box-shadow: var(--ao-well)`. Do not write shadows by hand.
- Changing the shadow lists: keep the same number of layers, in the same order, in `--ao-raise-key`, `--ao-raise-key-up`
  and `--ao-press`. Otherwise keys jump instead of sinking.
- `--ao-fast`, `--ao-slow`, `--ao-sink` and `--ao-squeeze` set the motion of the whole theme.

## Keep
- One light, from the upper left. Raised parts glow at the upper left and throw a warm shadow to the lower right;
  sunken parts are the reverse. Never turn a shadow on one piece.
- The interaction pattern: hover lifts a key and lightens it a little, press sinks it into the shell. In a field, hover
  lightens the floor and turns the seam blue. New controls follow it.
- Blue is for the main action, icons, filled channels and checked boxes. Yellow is the lamp, the chosen day or page, and the
  second series in a chart. Red is only for errors and actions that destroy, as text, thin rings and small icons.
- Yellow is too close to the shell to be seen by everyone. Where it means something, give it a blue ring, a text or both,
  as the lamp, `.ao-radio` and `.ao-days` do. Never use it for text.
- Room around raised parts. The glow and the shadow need about 28 to 34 px between cards and 18 px between keys, also
  inside anything with `overflow: hidden`.
- The focus ring, a blue line outside the control. Never remove it.

## Avoid
- More than one primary button in a group.
- Black shadows, pure white faces, thin outlines around cards, small corner radii, and gradients that you can see as such.
- Fields without the seam, or a key without text or an icon: a faint shadow alone does not say "press me".
- Other accent colours. For a chart with more than two series, use patterns or tints of blue.
- Colour alone for meaning: alerts keep their icon and heading, errors keep their message, lamps keep their text.

## Fonts and sizes
- `--ao-font` and `--ao-font-digits` use fonts of the reader's system: Kohinoor Devanagari on Apple devices, Segoe UI and
  Bahnschrift on Windows, so widths differ a little. For the same look everywhere, bundle an open, slightly squared sans with
  a light weight, such as Noto Sans or Barlow, with your project and put it first in both.
- Large numbers are light and widely spaced: `.ao-digits`. Use weight 300 only at 28 px and more.
- Text is 14, 16, 20 and 36 px. Controls are 48 px high, 50 px on touch screens.
- Layout changes at 980 px (columns stack) and 560 px (forms in one column, navigation icons above the text). Four tabs with
  short labels fit in 390 px; labels never wrap, so use fewer or shorter ones if you need more.

## Accessibility
- Give every icon-only button an `aria-label`, and every field a label.
- `.ao-dial` needs `role="progressbar"` with its values, or `role="img"` with an `aria-label`. `.ao-levels` needs `role="img"` and
  the values in its label. `.ao-wave` is decoration: `aria-hidden="true"`.
- `.ao-tooltip` adds a hint; it does not replace the name of the control.
- Put wide tables in `.ao-table-wrap` with `tabindex="0"`, `role="region"` and a name, so they scroll by keyboard.
- Set `aria-busy="true"` on a busy button, and also ignore its clicks in your code: the style does not block them.
- Reduced motion is respected: keys change without moving and the spinner fades instead of turning. With increased
  contrast, keys and cards get an outline.
