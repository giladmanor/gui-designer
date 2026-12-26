# Using the Maternal UI theme (HTML)

You are building a user interface with the Maternal UI theme in this folder. Its look is soft pastel
clay: thick rounded slabs that turn gradually from light to shade and throw wide, soft shadows, areas of colour that flow into each other in slow curves,
white round knobs, and pill-shaped controls. Dark plum ink sits on every pastel. Its controls answer quietly.

## Set up
1. Copy `maternal-ui.css` and `maternal-ui.js` into the project. Both work without a build step or a network.
2. Add this to the page:
   ```html
   <link rel="stylesheet" href="maternal-ui.css">
   <script src="maternal-ui.js" defer></script>
   <body class="mu">
     <svg class="mu-defs" aria-hidden="true" focusable="false">...</svg>
     <div class="mu-page">...</div>
   </body>
   ```
   Copy the whole `.mu-defs` block from `demo.html`, once for each page and unchanged. It draws the depth of the waves,
   the large avatar and the dial. It takes no room. Do not hide it with `display: none`: then the waves can disappear.
3. Leave the script out if you use none of the behaviour listed in `manifest.md`. In a framework, call
   `MaternalUI.init(element)` once for each piece of markup you add after the page has loaded, or write
   the behaviour yourself and set the same ARIA attributes. Do not call it twice on the same element.

## Find and combine components
- `manifest.md` lists every component with its selector, variants and states. Copy the markup from
  `demo.html`, where each example has a `data-demo` attribute, or from `maternal-ui.html`. Leave the
  `data-demo` attributes and the `<style>` blocks of those pages behind.
- Content goes in a `.mu-slab`. Give neighbouring slabs different pastels, and let cream be the most common.
- Flowing colour: put an inline SVG with the class `mu-waves` first in a slab. Each path is one colour area. It fills
  the slab and stretches with it, so keep paths simple, and draw them about 80 units past the edges of the
  `viewBox`: each layer has a rounded lip and a shadow, which must not show along the edge of the slab. Put the lowest layer first.
- Tabs: the `.mu-tabs` row and its `.mu-panel` slabs go in one parent without a gap. The chosen tab
  only joins its panel if both are cream, so give the panel no colour, and start it with cream waves or none.
- Table: `.mu-table` on a coloured slab, since its rows are white. `.mu-plate` around the slab adds a second layer behind it.
- Form: `.mu-form` holds `.mu-field`, each with a `.mu-label`, a control, and a `.mu-help` or `.mu-error`.
  Use `.mu-input` for a plain control, `.mu-box` when buttons, tags or an icon share the frame.
- States come from HTML and ARIA, not from classes: `disabled`, `checked`, `aria-invalid`,
  `aria-selected`, `aria-current`, `aria-expanded`, `aria-busy`. Set those and the look follows.
  `.is-hover`, `.is-focus` and `.is-active` are for documentation pages.

## Re-theme
- Change the custom properties at the top of `maternal-ui.css`, or override them in a `:root` rule after it.
- Pastels carry dark text, deep tones carry white text. After a change, `--mu-ink`, `--mu-ink-soft` and
  `--mu-link` need 4.5:1 on every pastel they are used on, measured at its shaded lower left, and white needs 4.5:1 on `--mu-blue*`,
  `--mu-clay*` and `--mu-iris`. Never put white text on a pastel.
- `--mu-line` must keep 3:1 against a slab, because it is what shows the edge of a field.
- Colours that a control changes to come in sets: rest, `-hover`, `-press`. Keep the steps small. White
  parts cannot get lighter, so they turn warm: `--mu-white-hover`, `--mu-white-press`.
- Depth follows the colour. Each surface sets `--c`, and `--shade`, a deeper tone of it, is made from that. For a new surface
  set `--c`, then `background: var(--mu-slope) var(--c)` for a slab, `var(--mu-sheen)` for a pill or `var(--mu-dome)` for something
  round, and `box-shadow: var(--mu-lift-l)`, `-m` or `-s` by its size. `--mu-dent` is pressed, `--mu-hollow` is sunken.
- On a deep tone with white text also set `--light` and `--shade` as the rule for `.mu-btn--danger` does, or the light washes out the text.
- `--mu-cast-*` are the shadows that fall on what lies below. For less depth, lower their alpha and the percentages in `--mu-round-*`.
- The colour in the shadows, `#6a474b`, is a warm brown. If you change the wall to a cool colour, change it in the CSS and in `.mu-defs`.
- `--mu-fast`, `--mu-slow`, `--mu-rise`, `--mu-squash` and `--mu-nudge` set the motion of the whole theme.

## Keep
- The interaction pattern: hover warms or lightens and rises 1 px, press dents the clay and squeezes it
  a little, chosen things turn blue or become a white key. New controls follow it.
- Peach means "do this" and "you are here". Blue means chosen or filled. Clay red only destroys.
- White knobs hold icons. The knob at the end of a button is for the main action of a page or a slab.
- One light, from the upper right: that side of every piece is lighter, the lower left turns gradually into a deeper tone
  of the same colour, and the shadow falls down and to the left. Never turn, mirror or recolour a shadow on one piece.
- Depth has an order: slabs are thickest, then controls, then small pieces. Fields, tracks and trays are sunken.
- Soft means wide blurs and gradual shading. No black shadows, hard edges or gloss.
- The focus ring. It is the one strong signal in the theme, on purpose. Never remove it.

## Avoid
- More than one primary button in a group.
- More than three or four pastels in one slab, sharp corners, thin outlines around slabs, and straight
  borders between colour areas.
- Small text across the edge of a wave, unless every colour under it keeps the contrast.
- Slabs inside slabs. White pieces (alerts, menus, rows) may lie on a slab.
- Many slabs with waves in one long page: their filters cost the most to draw.
- Larger movement or bounces. Entrance animations start only after the first click or key press.
- Colour alone for meaning: alerts keep their icon and heading, errors keep their message.

## Fonts and sizes
- `--mu-font` uses fonts of the reader's system: Avenir Next on Apple devices, Segoe UI on Windows, so
  widths differ a little. For the same look everywhere, bundle an open geometric font such as Nunito Sans
  with your project and put it first.
- Text is 13, 15, 20 and 34 px. Controls are 44 px high, and 48 px on touch screens.
- Layout changes at 900 px (halves stack, tabs scroll) and 560 px (forms in one column, navigation as icons).

## Accessibility
- Give every icon-only button an `aria-label`, and every field a label. Waves get `aria-hidden="true"`.
- `.mu-tooltip` adds a hint; it does not replace the name of the control.
- Put wide tables in `.mu-table-wrap` with `tabindex="0"`, `role="region"` and a name, so they scroll by keyboard.
- `.mu-tubes` is only a picture: use `role="img"` and an `aria-label` with the values.
- Set `aria-busy="true"` on a busy button, and also ignore its clicks in your code: the style does not block them.
- Reduced motion is respected: nothing slides, squeezes or lifts, colours change at once, and the spinner fades slowly instead of turning.
