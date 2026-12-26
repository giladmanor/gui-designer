# Using the Maternal UI theme (SVG)

You are making user interface pictures, mock-ups or graphics with the Maternal UI theme in this folder.
Its look is soft pastel clay: thick rounded slabs that turn gradually from light to shade and throw wide, soft
shadows, areas of colour that flow into each other in slow curves, white round knobs, and pill-shaped controls. Dark plum ink sits on every pastel.

## Set up
1. Start a new file from this frame, and copy the `<style>` and the `<defs>` of `maternal-ui.svg` into it unchanged:
   ```svg
   <svg xmlns="http://www.w3.org/2000/svg" class="mu" width="1280" height="800" viewBox="0 0 1280 800" role="group" aria-labelledby="title">
     <title id="title">What this shows</title>
     <!-- <style> and <defs> here -->
     <rect class="mu-wall" width="1280" height="800"/>
     <!-- components here -->
   </svg>
   ```
2. The class `mu` on the root sets the font and the text colour. Keep both `viewBox` and a `<title>`.
3. Do not point `<use>` at another file, as in `maternal-ui.svg#mu-check-on`: the colours, gradients and
   filters do not come along. Every file carries its own copy.

## Find and combine components
- `manifest.md` lists every component with its class, variants, states and the id of an example. Copy the
  whole group with that id from `maternal-ui.svg` or `demo.svg`, and change its `transform` to place it. Give the copy its own id.
- Small fixed parts are symbols: `<use href="#mu-check-on" width="24" height="24" x="0" y="0"/>`. Always
  give `width` and `height`. Icons work the same way, at any size.
- To change the width of a component, change the `width` of its `.mu-face`, make the `.mu-ring` 7 px wider
  than the face, and move what is centred or on the right. Do not scale a group: corners, lines and shadows would change with it.
- SVG text does not wrap. Break lines yourself with one `<text>` for each, 22 px apart. Leave about
  10% spare width, because another font may be wider.
- Waves lie in a nested `<svg>` inside a group with a `clip-path` that has the shape of the slab. When you change the size
  of the slab, change that clip and the nested `<svg>` too, and the `.mu-after` rect, which draws the rounded edge of the slab over the waves.
  Clip ids must be unique in the file.
- Draw a wave about 80 units past the edges of the nested `viewBox`, lowest layer first. Each layer has a rounded lip and a shadow,
  which must not show along the edge of the slab.
- To show a state, set its class (`is-disabled`, `is-invalid`, `is-selected`, `is-current`, `is-hover`,
  `is-focus`, `is-active`) or, for a checkbox, radio button or switch, use the symbol of that state. Change the ARIA attribute with it.
- To show another tab panel in `demo.svg`, move `display="none"` to the other panel, and move `is-selected`
  and the two feet to the other tab.

## What works, and where
- Opened by itself, in an `<object>` or `<iframe>`, or inline in a page: hover, press, keyboard focus, the turning
  spinner and links work. The controls only look alive. Typing, choosing and opening need your own script and an inline SVG.
- Through `<img>` or as a CSS background: it is a still picture. Hover, press, focus and links stop working, a page cannot
  change its colours or read its parts, and its text cannot be selected. The look, the system fonts and
  the spinner stay. Give the `<img>` an `alt` text, since what is inside is not announced.
- Inline in a page, the `<style>` applies to the whole page and ids are shared with it. Its classes all start with
  `mu` or `is-`, and only the custom properties are set outside of them, on `:root`. Put one copy of `<defs>` in the page, not one for each picture.
- It needs a current browser engine: it uses CSS custom properties, `color-mix()`, `:has()` and filters.
  Drawing programs and simple converters often ignore these. For those, export a picture from a browser.
- For a picture nobody operates, take `tabindex` and `role` off the controls, and use `role="img"` on the root.

## Re-theme
- Change the custom properties at the top of the `<style>`. Do it in every file, so they stay the same.
- Pastels carry dark text, deep tones carry white text. After a change, `--mu-ink`, `--mu-ink-soft` and
  `--mu-link` need 4.5:1 on every pastel they are used on, measured at its shaded lower left, and white needs 4.5:1 on `--mu-blue*`,
  `--mu-clay*` and `--mu-iris`. Never put white text on a pastel.
- `--mu-line` must keep 3:1 against a slab, because it is what shows the edge of a field.
- Depth has two parts, both in `<defs>`: a gradient that lights the surface (`#mu-s-peach` slab, `#mu-g-peach` pill, `#mu-d-peach` knob, each made from
  the custom property of its colour) and a filter that adds the rounded edge and the shadow (`#mu-clay-l`, `-m`, `-s` and others). The filters have a
  fixed size in px, so use the one made for the size of the piece, and take `#mu-clay-deep` for dark colours.
- The shadows are a warm brown, `#6a474b`. If you change the wall to a cool colour, change it in the filters too.

## Keep
- Peach means "do this" and "you are here". Blue means chosen or filled. Clay red only destroys.
- One light, from the upper right: that side of every piece is lighter, the lower left turns gradually into a deeper tone
  of the same colour, and the shadow falls down and to the left. Never turn, mirror or recolour a shadow on one piece.
- Depth has an order: slabs are thickest, then controls, then small pieces. Fields, tracks and trays are sunken.
- Soft means wide blurs and gradual shading. No black shadows, hard edges or gloss.
- Raised means it can be pressed or is chosen; hollow means it can be filled or is a track.
- White knobs hold icons. The `.mu-ring` stays in every control.

## Avoid
- More than one primary button in a group, or more than three or four pastels in one slab.
- Sharp corners, thin outlines around slabs, and straight borders between colour areas.
- Small text across the edge of a wave, unless every colour under it keeps the contrast.
- Filters on groups with text in them: the text gets the shadow too. Put them on the `.mu-face`.
- Text as paths, bitmaps and `foreignObject`.

## Fonts and sizes
- `--mu-font` uses fonts of the reader's system: Avenir Next on Apple devices, Segoe UI on Windows. Centred
  text stays centred in both. For the same look everywhere, put a geometric font such as Nunito Sans first
  and embed it in the `<style>`.
- Text is 13, 15, 20 and 34 px. Controls are 44 px high, slabs have corners of 32 px and 30 px of space inside.
