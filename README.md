# gui-designer

Generates UI templates in SVG and HTML (other formats later) from sketches of UI themes.

## How it works

1. Drop sketches into `source/`. The folder is ignored by git, so sketches stay on your machine.
   After a fresh clone, create it with `mkdir source`.
2. In Claude Code, ask for a template: say what it is, the format (SVG, HTML or both) and which
   sketch or sketches to take motifs from. For example:

   > Make a settings panel in HTML and SVG, using the borders from `source/panel.png` and the
   > colours from `source/night.jpg`

3. Give the theme a name when asked.
4. A subagent renders it, and you see the theme on a demo: a user profile page with all types of
   fields, buttons, tabs, a table and so on. Give feedback until you say it is done.

The demo page is the same for every theme. To change what is on it, edit `demo-structure.md` or ask.

Nothing is generated until you ask.

## Files and folders

| | |
|---|---|
| `source/` | your sketches, not in git |
| `templates/<name>-<#>/` | one folder for each theme, numbered from 1: `night-panel-1`, then `night-panel-2` |
| `tools/` | scripts for the steps that can be automated |
| `demo-structure.md` | what the demo page contains, for every theme |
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
| `tools/check-ui.mjs FILE [WIDTHxHEIGHT] [--verbose]` | For HTML and SVG. Uses a page with a real mouse and Tab key in headless Chrome, and fails if a control does not show hover, press, focus or its changed state, if text contrast is too low, if the page scrolls sideways, loads something from outside its folder, or ignores reduced motion. For SVG it does not try clicks. Needs Node 22 or later. |
| `tools/check-svg.py FILE.svg ...` | Checks that SVG files are well-formed and self-contained: `viewBox`, title, unique ids, every reference found, no bitmaps or `foreignObject`. Several files of one theme must share the same styles and definitions. |
| `tools/check-docs.py FOLDER` | Checks that the files, classes, ids and properties named in `manifest.md` and `instructions.md` exist in the folder. |
| `tools/html-to-svg.mjs PAGE.html THEME.svg OUT.svg [WIDTH]` | Lays out a themed HTML page and writes it as real SVG (groups, shapes, text, symbols), with the `<style>` and `<defs>` of THEME.svg. For themes made in both formats. |
| `tools/palette.py FILE [X,Y ...]` | Lists the most common colours of a picture, or the colours at the given points. |

Needs macOS and Google Chrome. Set `CHROME` to use another Chromium browser.
