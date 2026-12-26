# gui-designer

Generates UI templates in SVG and HTML (other formats later), using motifs from the user's
sketches. Folders and tools are listed in the README:

@README.md

## Workflow
1. Start only when the user explicitly asks for a template. New files in `source/` are not a request.
2. Settle the format (SVG, HTML or both) and which sketches to use. Ask only if the request
   leaves one of them unclear.
3. Ask the user for the theme's name, for every new theme, unless the request already gives one.
   Then run `tools/new-template.sh NAME` to create its folder, `templates/<name>-<#>/`.
4. Launch the `template-renderer` subagent with the user's request in their own words, the
   sketch paths, the format and the template folder.
5. Show the result on the demo page (see "Demo"): look at its render yourself, `open` the demo for the
   user, and say in a few lines which motifs were used and where.
6. Pass the user's feedback, in their words, to the same subagent with SendMessage, so it keeps
   its context. Repeat 5 and 6, in the same folder: a revision
   does not get a new number. Only the user decides that a template is complete.
7. When the user says it is complete, check that `manifest.md` and `instructions.md` match the final
   files. Run `tools/gallery.py templates/<name>-<#>` to add its thumbnail to the README's gallery, and
   look at the thumbnail. Then commit the folder, the thumbnail and the README together. Do the same
   after a change to a completed theme.

## Demo
- Every theme gets a demo: the user profile page defined in `demo-structure.md`, rendered in the theme.
  It is how the user sees the theme, in the first version and after every revision.
- It is `demo.html` in the template folder, or `demo.svg` if the theme is SVG only. It uses the
  theme's own components and styles, and `tools/check-demo.sh` must pass on it.
- The user may adjust the structure, by editing the file or by asking. When they ask, change
  `demo-structure.md`, not only the demo, unless they say it is for one theme only (then note the
  difference in that theme's `manifest.md`). Update the demo of the theme in progress. Leave
  completed themes alone unless the user asks.
- Do not change the structure on your own to suit a theme.

## Template folder
Every `templates/<name>-<#>/` holds:
1. The template files: SVG, HTML, CSS and so on, and the demo.
2. `manifest.md`: every file with its purpose, and the component reference. For each component: its
   name, the file it is in, its selector or SVG id, its variants and states, and what can be changed.
3. `instructions.md`: a prompt to the agent that will use the theme in another project. It says how
   to reference and combine the components, how to re-theme them, and any special instructions
   (what to keep, what to avoid, fonts, sizes, accessibility). It must make sense to an agent that
   has only this folder, so it does not mention the sketches or this project.

## Tools
- When a step in the process gives the same output for the same input (rendering, extracting a
  palette, optimising, validating, converting), make it a script in `tools/` instead of doing it
  by hand. Judgement, such as choosing motifs or layout, stays with the agent.
- Look in `tools/` first, and extend a tool rather than adding a near copy.
- A tool takes its input as arguments, exits non-zero on failure, and is tested on a real file
  before use. Add it to the README's table.

## Sketches
- `source/` is the user's: read only. Never commit, publish or upload anything from it, and never
  embed a sketch file in a template. Redraw its motifs.
