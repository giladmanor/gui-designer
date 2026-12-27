# Use the Furry Fun theme

You are adding the Furry Fun theme to a web page or app. It looks like soft toys: plush pads with a fuzzy outline,
dyed long fur, stitched felt and embroidery, lit from the upper left. Follow these instructions.

## Set up

1. Copy the whole folder except the two HTML pages and the two Markdown files. The style sheet loads the pictures from
   its own folder, so keep the files together. Nothing is loaded from the network.
2. Load the files in this order, and put the class `ff` on `<body>`:

   ```html
   <link rel="stylesheet" href="furry-fun-parts.css">
   <link rel="stylesheet" href="furry-fun.css">
   <script src="furry-fun.js" defer></script>
   <body class="ff">
   ```
3. Find the component in `manifest.md`, and copy its markup from `demo.html`, or from `furry-fun.html` for tiles,
   cushions and materials. Keep the `role`, `aria-*` and `data-ff-*` attributes: the styles and the script use them.
4. After you add markup with a script, call `FurryFun.init(element)` once for the new element.

In a framework, you can leave out `furry-fun.js` and set the same attributes yourself. Then also set `--ff-value` on
`.ff-range`, as `calc(13px + PART * (100% - 26px))`, where PART goes from 0 to 1.

## Which material for what

| Material | Use it for | Not for |
|---|---|---|
| Pile: `.ff-slab`, `.ff-btn`, `.ff-disc` | Groups of content, buttons, big touch targets. Short text in the heavy rounded font is fine on it | Long text. Things under 50px high: the fuzz needs that much room |
| Long fur: `.ff-shag` | Decoration: one rug at the top, the frame of a dialog, a picture placeholder | Text directly on it. Put a pad or a `.ff-note` between |
| Felt: `.ff-felt`, `.ff-panel`, `.ff-alert`, `.ff-badge`, `.ff-btn--small` | Paragraphs, tables, messages, menus, small controls | |
| Smooth white felt: `.ff-input`, `.ff-box` | Everything people type in | |
| Thread: `.ff-icon`, `.ff-satin`, `.ff-range`, stitches | Icons, a few large words, sliders and progress, edges | Lettering under 30px |

- Build a page from pads on the wall, with one `.ff-shag--rug` at the top. Use at most two or three pieces of long fur.
- Do not put a pad on a pad of the same size. Buttons, felt and shapes lie on pads.
- Most big pads are cream. Give small ones a dye, and give neighbours different dyes.
- One `.ff-btn--primary` in a group. `.ff-btn--danger` only for what cannot be undone.
- Text on the wall itself is `--ff-ink`. Keep it short, or put it on a `.ff-note`.

## Recolour

- **One element:** add a dye class, such as `ff-mint`, or set `--c: #e8c0f0`. The strands, the rim and the shade follow.
- **The whole theme:** change the dyes in `:root` at the top of `furry-fun.css`. Keep the pastels light enough for
  `--ff-ink` (contrast 5.5:1 or more on the flat colour: the strands take some of it), and `--ff-grape` and
  `--ff-berry` dark enough for `--ff-on-dark` in the same way. The dye lies over gray pictures: shade gets more
  saturated, light gets paler. A dye that is nearly white shows no strands: stay below about 95% lightness for pads.
- **Dyed long fur** has its colours in `fur-dyed.webp`. To change them, put a `hue-rotate()` filter on a child-free
  `.ff-shag`, use `.ff-shag--plain` with a dye, or replace the picture with another seamless one of 1280 x 860px.
- **A calmer or livelier pile:** `--veil` on the element, from 0 (all strands) to 1 (none), such as `--veil: .5`.
  Text on `.ff-slab` also has a soft glow of the dye around it, which lays the strands flat there. Keep it: it is a
  `text-shadow`, and it follows `--c`.
- **Shadows:** `--ff-shade` is a violet, because the wall is. For another wall take a dark, saturated tone of it. Black
  and gray look dirty.
- Slider, progress, table lines and the rim of a tooltip have a few fixed tints in their rules. Check those after a
  big change.

## Rules of the fuzzy outline

- The fuzz is a mask on `::before`, which is a few pixels larger than the box. So do not use `overflow: hidden` on a
  pad, and do not use its `::before` for something else.
- Corners have a fixed size: 46px on `.ff-slab`, 50px on `.ff-shag`, 25px on `.ff-btn`, and `.ff-disc` is 120px round.
  Do not change `border-radius` or the 50px height of buttons. A pad needs to be at least 92px high and wide.
- The loose fibres reach 10px outside a pad, 6px outside a button and 22px outside long fur. Leave 22px or more
  between pads, 14px between buttons and 30px beside long fur.

## What it costs

- About 0.9 MB of files, before the server compresses them: 0.33 MB for the four textures, 0.23 MB for `furry-fun-parts.css`
  and 0.25 MB for the five light pictures. The text files compress somewhat, so turn on gzip or brotli.
- Each picture is loaded once, however often it is used. Long pages scroll smoothly, because the fur is drawn once and
  then moved. Do not animate the size, colour or `--c` of a big pad: it has to be drawn again for every frame.
  Animate `translate`, `scale` or `opacity`.
- If a page uses no long fur, you can leave out `fur.webp`, `fur-dyed.webp` and `shag-light.svg`.

## Accessibility: keep this

- Text is `--ff-ink`, or `--ff-ink-soft` on cream, white and the wall. On grape and berry it is `--ff-on-dark`.
- The focus ring is 3.5px of `--ff-focus` with a gap. Do not remove it.
- Each meaning has a shape as well as a colour: info is an i in a circle, success a check in a circle, warning a
  triangle, error a cross in an octagon. Always show the icon and a word too, also in badges.
- Icon-only buttons, tiles and cushions need an `aria-label`. Shapes and quilts are decoration: `aria-hidden="true"`.
- Keep the dark sewn edge of fields (`--ff-line`): it is what makes them visible at 3:1.
- Motion stops when the user asks for reduced motion. Keep that for anything you add.

## Avoid

- Glass, gloss, neon, hard black lines, and flat boxes with no material.
- Texture under anything people type in.
- Another direction of light: anything you add is brighter at the upper left and casts its shadow down and to the right.

## Browser support

Current versions of Chrome, Edge, Safari and Firefox: the theme uses `:has()`, `color-mix()`, relative colours
(`rgb(from ...)`), CSS masks and blend modes. It was tested in Chrome only. The heavy font is Arial Rounded where the
system has it. For the same look everywhere, add a rounded web font, such as Varela Round or Nunito, and put it first
in `--ff-font`.
