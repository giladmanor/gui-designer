# Using the Starfleet UI Standard theme (SVG)

You are making user interface pictures, mock-ups or graphics with the theme in this folder. Its look is a control screen:
flat, strong colour blocks on pure black. Thick upright bars sweep through big elbows into thin level ones. Thin black gaps cut
the bars into pieces of very different lengths, ends are half round, and tall narrow capitals sit in the gaps.

## Set up
1. Start a new file from this frame, and copy the `<style>` and the `<defs>` of `starfleet-ui-standard.svg` into it unchanged:
   ```svg
   <svg xmlns="http://www.w3.org/2000/svg" class="con" width="1280" height="800" viewBox="0 0 1280 800" role="group" aria-labelledby="title">
     <title id="title">What this shows</title>
     <!-- <style> and <defs> here -->
     <rect class="con-wall" width="1280" height="800"/>
     <!-- components here -->
   </svg>
   ```
2. The class `con` on the root sets the font and the text colour. Keep both `viewBox` and a `<title>`.
3. Do not point `<use>` at another file: colours and fonts do not come along. Every file carries its own copy. The display font is in the `<style>`, about 11 KB.

## Find and combine components
- `manifest.md` lists every component with its class, variants, states and the id of an example. Copy the
  whole group with that id, and change its `transform` to place it. Give the copy its own id.
- Small fixed parts are symbols: `<use href="#con-icon-search" width="20" height="20" x="0" y="0"/>`. Always give `width` and `height`.
- To change the size of a component, change its `.con-face`, move the `.con-before` or `.con-after` on its edge, and give the `.con-ring` the
  same shape, 3.5 px larger on each side. Do not scale a group: cuts, corners and lines would change with it.
- SVG text does not wrap. Break lines yourself, 24 px apart. Leave about 10% spare width for body text, because another font may be wider.
- To show a state, set its class (`is-disabled`, `is-invalid`, `is-selected`, `is-current`, `is-hover`, `is-focus`, `is-active`) or, for
  a checkbox, radio button or switch, use the symbol of that state and its class. Change the ARIA attribute with it.
- To show another tab panel in `demo.svg`, move `display="none"` to the other panel, move `is-selected` to the other tab, and make that tab 16 px longer.

## Draw a frame
An elbow with its corner at the upper left, a rail of 176, a beam of 28, 308 wide and 146 high:
```svg
<g class="con-elbow con-elbow--tl con-c3">
  <path class="con-face" d="M0 146V88A88 88 0 0 1 88 0H308V28H210A34 34 0 0 0 176 62V146z"/>
</g>
<g class="con-seg con-c5" transform="translate(314 0)"><rect class="con-face" width="400" height="28"/></g>
<g class="con-block con-c1" transform="translate(0 152)"><rect class="con-face" width="176" height="60"/></g>
```
- The gap between two parts is always 6 px. Place blocks on whole pixels, so that the gaps stay sharp.
- Make segments and blocks of very different lengths, and change the colour from one to the next.
- Put two frames back to back, one with its beam at the bottom and one with its beam at the top, to divide a page.
- A title in a beam has capitals as high as the beam: its font size is the thickness of the beam divided by 0.72, and its baseline is on the lower edge of the beam.

## What works, and where
- Opened by itself, in an `<object>` or `<iframe>`, or inline in a page: hover, press, keyboard focus, the spinner
  and links work. The controls only look alive. Typing, choosing and opening need your own script and an inline SVG.
- Through `<img>` or as a CSS background: it is a still picture. Hover, focus and links stop working and its text cannot be selected.
  Give the `<img>` an `alt` text.
- Inline in a page, the `<style>` applies to the whole page and ids are shared with it. Its classes all start with
  `con` or `is-`. Put one copy of `<defs>` in the page, not one for each picture.
- It needs a current browser engine: it uses CSS custom properties, `color-mix()` and `:has()`. Drawing programs and simple converters
  often ignore these. For those, export a picture from a browser.
- For a picture nobody operates, take `tabindex` and `role` off the controls, and use `role="img"` on the root.

## Colour modes and re-theming
- `data-mode` on the root changes the whole screen: `warm` (also without it), `blue`, `gray`, `amber` or `red`. On a group it changes that group only.
- For colours of your own, change the custom properties at the top of the `<style>`. Do it in every file, so they stay the same.
- Black text must keep 4.5:1 on `--con-1` to `--con-7`, `--con-on` and the three status colours. `--con-title`, `--con-text`, `--con-soft` and
  the block colours used as text need 4.5:1 on black, and `--con-soft` also on `--con-dim`. `--con-line` needs 3:1 on black.

## Motion
- Hover, press, focus, changed colours and a short start are in the `<style>`, and work wherever the SVG is a document or inline. In an `<img>` only the start and the spinner play.
- When your script changes a state, set the class: the colours fade by themselves. A switch, check mark, tab or gauge has a different shape in each state. Swap the shape at once; if you want
  it to move, animate `translate`, `scale`, `opacity` or `clip-path` of the group's parts with the tokens `--con-move` and `--con-ease`. Do not put `translate` or `scale` on a group that has a `transform` attribute: put it on a group inside.
- `--con-motion: 0` turns the motion off, and so does `prefers-reduced-motion`.

## Dialog over a page
- `.con-dialog` has no fill. In `demo.svg` it lies on black. Over a picture of a page, put the shade between them, as large as the screen:
  ```svg
  <g id="page">...</g>
  <rect class="con-shade" width="1280" height="800"/>
  <g class="con-dialog con-frame" transform="translate(400 280)">...</g>
  ```
- `--con-shade` is black at 90%. It carries the readability of the text, also over the lightest block, so do not make it lighter than 85%.
- If a web page shows this dialog over itself, the page has to dim: put `background: rgb(0 0 0 / .9)` on a layer that covers the window, under the SVG, and fade both in together over 240 ms.
  The page must also keep the focus inside, close it with Escape and give the focus back.

## Keep
- Black behind everything: the cuts in buttons and brackets are painted black.
- Flat blocks, the label low and at the right, and half-round ends only where a bar ends.
- `--con-on` for what is chosen or current, and only for that, together with its change of shape.
- One primary button in a group. `--con-bad` only for errors and what destroys something.
- The `.con-ring` in every control.

## Avoid
- Gradients, glows, bevels, shadows and thin outlines around panels.
- Blocks of the same length in a tidy row.
- Narrow capitals for running text, field values or anything under 16 px.
- Numbers in `.con-data` or `.con-code` that look like real data, unless they are.
- Text as paths, bitmaps and `foreignObject`.

## Fonts and sizes
- The display font, Console Narrow, is part of this theme. It has A to Z, 0 to 9 and common punctuation, and small letters show the capitals.
  Accents and other scripts fall back to the next font in `--con-display`.
- `--con-body` uses condensed fonts of the reader's system: Avenir Next Condensed on Apple devices, Bahnschrift on Windows.
- Text is 17 px, labels 20, buttons 23, codes 16, titles 39 and the hero 92. Controls are 44 px high.
