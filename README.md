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
4. A subagent renders it and you see the result. Give feedback until you say it is done.

Nothing is generated until you ask.

## Folders

| | |
|---|---|
| `source/` | your sketches, not in git |
| `templates/<name>-<#>/` | one folder for each theme, numbered from 1: `night-panel-1`, then `night-panel-2` |
| `tools/` | scripts for the steps that can be automated |
| `renders/` | pictures of the templates, for checking, not in git |

## What is in a template folder

| | |
|---|---|
| `<name>.html`, `.svg`, `.css`, ... | the template files |
| `manifest.md` | the list of files, and a reference of the components in them |
| `instructions.md` | a prompt for the agent that will use the theme: how to reference the components, and special instructions |

## Tools

| Tool | What it does |
|---|---|
| `tools/new-template.sh NAME` | Creates `templates/<name>-<#>/` with the next free number and prints its path. |
| `tools/render.sh FILE [WIDTHxHEIGHT] [OUT.png]` | Takes a picture of an HTML or SVG file with headless Chrome. Default 1280x800, into `renders/`. |

Needs macOS and Google Chrome. Set `CHROME` to use another Chromium browser.
