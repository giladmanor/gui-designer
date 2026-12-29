# gui-designer

Generates UI templates in SVG and HTML (other formats later) from sketches of UI themes.

## Templates

<!-- gallery:start -->
<table>
<tr>
<td width="33%" valign="top"><a href="templates/appliance-offwhite-1/"><img src="docs/thumbnails/appliance-offwhite-1.png" alt="Demo page of Appliance Offwhite (HTML)"></a><br><b>Appliance Offwhite (HTML)</b><br><code>appliance-offwhite-1</code></td>
<td width="33%" valign="top"><a href="templates/cozy-gray-1/"><img src="docs/thumbnails/cozy-gray-1.png" alt="Demo page of Cozy Gray (HTML)"></a><br><b>Cozy Gray (HTML)</b><br><code>cozy-gray-1</code></td>
<td width="33%" valign="top"><a href="templates/furry-fun-1/"><img src="docs/thumbnails/furry-fun-1.png" alt="Demo page of Furry Fun (HTML)"></a><br><b>Furry Fun (HTML)</b><br><code>furry-fun-1</code></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="templates/glass-1/"><img src="docs/thumbnails/glass-1.png" alt="Demo page of Glass (HTML)"></a><br><b>Glass (HTML)</b><br><code>glass-1</code></td>
<td width="33%" valign="top"><a href="templates/maternal-ui-html-1/"><img src="docs/thumbnails/maternal-ui-html-1.png" alt="Demo page of Maternal UI (HTML)"></a><br><b>Maternal UI (HTML)</b><br><code>maternal-ui-html-1</code></td>
<td width="33%" valign="top"><a href="templates/maternal-ui-svg-1/"><img src="docs/thumbnails/maternal-ui-svg-1.png" alt="Demo page of Maternal UI (SVG)"></a><br><b>Maternal UI (SVG)</b><br><code>maternal-ui-svg-1</code></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="templates/starfleet-ui-standard-html-1/"><img src="docs/thumbnails/starfleet-ui-standard-html-1.png" alt="Demo page of Starfleet UI Standard (HTML)"></a><br><b>Starfleet UI Standard (HTML)</b><br><code>starfleet-ui-standard-html-1</code></td>
<td width="33%" valign="top"><a href="templates/starfleet-ui-standard-svg-1/"><img src="docs/thumbnails/starfleet-ui-standard-svg-1.png" alt="Demo page of Starfleet UI Standard (SVG)"></a><br><b>Starfleet UI Standard (SVG)</b><br><code>starfleet-ui-standard-svg-1</code></td>
<td width="33%" valign="top"><a href="templates/the-internet-of-seuss-1/"><img src="docs/thumbnails/the-internet-of-seuss-1.png" alt="Demo page of The Internet of Seuss (HTML)"></a><br><b>The Internet of Seuss (HTML)</b><br><code>the-internet-of-seuss-1</code></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="templates/vanille-1/"><img src="docs/thumbnails/vanille-1.png" alt="Demo page of Vanille (HTML)"></a><br><b>Vanille (HTML)</b><br><code>vanille-1</code></td>
</tr>
</table>
<!-- gallery:end -->

Every theme is shown on the same demo page. To try one, clone the repo and open its `demo.html` or
`demo.svg` in a browser.

## Installation

You need:
- macOS, with [Google Chrome](https://www.google.com/chrome/) for the renders and checks
- [Claude Code](https://code.claude.com/docs/en/setup), signed in to your account
- Python 3, and [Node.js](https://nodejs.org/) 22 or later, for the tools in `tools/`

Then:

```sh
git clone https://github.com/giladmanor/gui-designer.git
cd gui-designer
mkdir source      # your sketches go here; git ignores it
claude            # starts the agent in this repo
```

There is nothing to build and no packages to install. Claude Code reads its instructions for this repo
from `CLAUDE.md` when it starts.

Only want to use a finished theme? Then you need none of this: see
[Use a theme in your project](#use-a-theme-in-your-project).

## Work with the agent

1. **Add sketches.** Put pictures of the look you want into `source/`: screenshots, mood boards or
   drawings. Git ignores the folder, so they are never committed. Claude does read the ones you name.
2. **Ask for a template.** Nothing is generated until you ask. Say which sketches to use, the format
   (HTML, SVG or both) and a name. For example:

   > Create a template named night-panel in HTML, inspired by source/night.jpg

   You can also be specific: "use the borders from `source/panel.png` and the colours from
   `source/night.jpg`". The agent asks if the name or something else is missing.
3. **Look at the demo.** A subagent makes the theme, which can take half an hour. Then the demo opens in
   your browser: a user profile page with all types of fields, buttons, tabs, a table and so on. Try
   the controls with the mouse and the Tab key.
4. **Give feedback** in your own words, as often as you like. For example:

   > It looks flatter and not as soft as the sketch

5. **Say it is complete.** The agent checks the theme's documents, adds its thumbnail to this page and
   commits it. Ask it to push when you want the theme on GitHub.

Other things you can ask for:
- **A different demo page:** "add a date range field to the demo structure". The demo page is defined in
  `demo-structure.md` and is the same for every theme. You can also edit the file yourself.
- **A change to a finished theme:** name its folder, such as `cozy-gray-1`.

## Use a theme in your project

Each folder in `templates/` stands alone. Copy the one you want into your project, then tell your coding
agent there:

> Read instructions.md in the cozy-gray-1 folder and use that theme for the settings page

Working by hand? Open `demo.html` or `demo.svg` to copy markup, and look up the components in
`manifest.md`.

## Files and folders

| | |
|---|---|
| `source/` | your sketches, not in git |
| `templates/<name>-<#>/` | one folder for each theme, numbered from 1: `night-panel-1`, then `night-panel-2` |
| `tools/` | scripts for the steps that can be automated |
| `demo-structure.md` | what the demo page contains, for every theme |
| `docs/` | the thumbnails on this page, and the social share image with its HTML source |
| `renders/` | pictures of the templates, for checking, not in git |

## What is in a template folder

| | |
|---|---|
| `<name>.html`, `.svg`, `.css`, ... | the template files |
| `demo.html` or `demo.svg` | the demo page in this theme |
| `manifest.md` | the list of files, and a reference of the components in them |
| `instructions.md` | a prompt for the agent that will use the theme: how to reference the components, and special instructions |

## Tools

| Tool | What it does |
|---|---|
| `tools/new-template.sh NAME` | Creates `templates/<name>-<#>/` with the next free number and prints its path. |
| `tools/render.sh FILE [WIDTHxHEIGHT] [OUT.png]` | Takes a picture of an HTML or SVG file with headless Chrome. Default 1280x800, into `renders/`. |
| `tools/check-demo.sh FILE [STRUCTURE.md]` | Checks that a demo has every part listed in `demo-structure.md`. |
| `tools/check-ui.mjs FILE [WIDTHxHEIGHT] [--verbose] [--deep]` | For HTML and SVG. Uses a page with a real mouse and Tab key in headless Chrome, and fails if a control does not show hover, press, focus or its changed state, if text contrast is too low, if the page scrolls sideways, loads something from outside its folder, or ignores reduced motion. `--deep` also checks text contrast on hover, while pressed, in dialogs and in lists, and the 3:1 edges of controls (HTML only). For SVG it does not try clicks. Needs Node 22 or later. |
| `tools/check-scroll.mjs FILE.html [WIDTHxHEIGHT] [--cpu]` | Scrolls a page to the end and back in headless Chrome and times the frames; fails if over 5% come late. Also prints the size of the files the page loads. |
| `tools/check-svg.py FILE.svg ...` | Checks that SVG files are well-formed and self-contained: `viewBox`, title, unique ids, every reference found, no bitmaps or `foreignObject`. Several files of one theme must share the same styles and definitions. |
| `tools/check-docs.py FOLDER` | Checks that the files, classes, ids and properties named in `manifest.md` and `instructions.md` exist in the folder. |
| `tools/motion-sheet.mjs FILE OUT.png "JS" [--area=...] [--before="JS"] [--every=40] [--count=12]` | Makes a contact sheet of a transition or animation, frame by frame, to look for jumps and flicker. "JS" starts it, such as a click; the comment at the top lists the options. |
| `tools/html-to-svg.mjs PAGE.html THEME.svg OUT.svg [WIDTH]` | Lays out a themed HTML page and writes it as real SVG (groups, shapes, text, symbols), with the `<style>` and `<defs>` of THEME.svg. For themes made in both formats. |
| `tools/narrow-font.mjs SPEC.json OUT.ttf [--css FILE ...]` | Makes a tall, very condensed display font from upright strokes with rounded corners, from a spec in `tools/specs/`. `--css` puts it as a data URI in a CSS file, or an SVG with a `<style>`, that has a `/* font */ /* end font */` mark. For Starfleet UI Standard: `tools/narrow-font.mjs tools/specs/starfleet-ui-standard-font.json renders/console-narrow.ttf --css templates/starfleet-ui-standard-html-1/starfleet-ui-standard.css templates/starfleet-ui-standard-svg-1/starfleet-ui-standard.svg templates/starfleet-ui-standard-svg-1/demo.svg`. |
| `tools/gallery.py [FOLDER ...]` | Makes the thumbnail of each given template, and of any without one, then rewrites the gallery in this README. |
| `tools/textile.mjs SPEC.json OUT_FOLDER [NAME ...]` | Draws textile textures fibre by fibre (pile, long or dyed fur in overlapping locks, and felt), the fuzzy outline and rim of pads, stitched icons and stuffed shapes, from a spec in `tools/specs/`. For Furry Fun: `tools/textile.mjs tools/specs/furry-fun.json templates/furry-fun-1`. |
| `tools/cut-font.mjs SPEC.json OUT.ttf` | Makes a font of wedge-cut paper letters from strokes in `tools/specs/`, with two alternating cuts of each small letter and each Hebrew letter. For The Internet of Seuss: `tools/cut-font.mjs tools/specs/the-internet-of-seuss-font.json templates/the-internet-of-seuss-1/the-internet-of-seuss-letters.ttf`. |
| `tools/pen-parts.mjs SPEC.json PEN.js OUT.css` | Draws icons, check marks and knobs with the pen script of a theme, as data URIs in a CSS file. For The Internet of Seuss: `tools/pen-parts.mjs tools/specs/the-internet-of-seuss-parts.json templates/the-internet-of-seuss-1/the-internet-of-seuss-pen.js templates/the-internet-of-seuss-1/the-internet-of-seuss-parts.css`. |
| `tools/glass-rim.mjs SPEC.json OUT_FOLDER [NAME ...]` | Draws the hard thin rims of polished glass pieces, and the shadow and light they cast, as 9-slice PNG pictures for `border-image`, from a spec in `tools/specs/`. For Glass: `tools/glass-rim.mjs tools/specs/glass-rims.json templates/glass-1`. |
| `tools/palette.py FILE [X,Y ...]` | Lists the most common colours of a picture, or the colours at the given points. |

Needs macOS and Google Chrome. Set `CHROME` to use another Chromium browser.

## License

[MIT](LICENSE)
