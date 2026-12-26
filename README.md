# gui-designer

Generates UI templates in SVG and HTML (other formats later) from sketches of UI themes.

## How it works

1. Drop sketches into `source/`. The folder is ignored by git, so sketches stay on your machine.
   After a fresh clone, create it with `mkdir source`.
2. In Claude Code, ask for a template: say what it is, the format (SVG, HTML or both) and which
   sketch or sketches to take motifs from. For example:

   > Make a settings panel in HTML and SVG, using the borders from `source/panel.png` and the
   > colours from `source/night.jpg`

3. A subagent renders it and you see the result. Give feedback until you say it is done.

Nothing is generated until you ask.

## Folders

| | |
|---|---|
| `source/` | your sketches, not in git |
| `templates/<name>/` | the templates: `<name>.html`, `<name>.svg` |
| `tools/` | scripts for the steps that can be automated |
| `renders/` | pictures of the templates, for checking, not in git |

## Tools

| Tool | What it does |
|---|---|
| `tools/render.sh FILE [WIDTHxHEIGHT] [OUT.png]` | Takes a picture of an HTML or SVG file with headless Chrome. Default 1280x800, into `renders/`. |

Needs macOS and Google Chrome. Set `CHROME` to use another Chromium browser.
