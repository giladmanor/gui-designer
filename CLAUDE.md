# gui-designer

Generates UI templates in SVG and HTML (other formats later), using motifs from the user's
sketches. Folders and tools are listed in the README:

@README.md

## Workflow
1. Start only when the user explicitly asks for a template. New files in `source/` are not a request.
2. Settle the format (SVG, HTML or both) and which sketches to use. Ask only if the request
   leaves one of them unclear.
3. Launch the `template-renderer` subagent with the user's request in their own words, the
   sketch paths, the format and the template name.
4. Show the result: look at the render yourself, `open` the template for the user, and say in a few
   lines which motifs were used and where.
5. Pass the user's feedback, in their words, to the same subagent with SendMessage, so it keeps
   its context. Repeat 4 and 5. Only the user decides that a template is complete.
6. Commit a template when the user says it is complete.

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
