# Using the Starfleet UI Standard theme (HTML)

You are building a user interface with the theme in this folder. Its look is a control screen: flat, strong colour
blocks on pure black. The frame is the ornament: thick upright bars sweep through big elbows into thin level ones. Thin
black gaps cut the bars into pieces of very different lengths, ends are half round, and tall narrow capitals sit in the gaps.

## Set up
1. Copy `starfleet-ui-standard.css` and `starfleet-ui-standard.js` into the project. Both work without a build step or a
   network connection; the display font is inside the CSS.
2. Load them, and put the class `con` on `<body>`:
   ```html
   <link rel="stylesheet" href="starfleet-ui-standard.css">
   <script src="starfleet-ui-standard.js" defer></script>
   <body class="con"><div class="con-page">...</div></body>
   ```
3. The script starts the markup that is in the page at load. For markup added later, call `ConsoleTheme.init(element)` once for it.
4. In a framework, copy the markup of a component into your own component, and keep the class names and ARIA attributes.

## Build a page
Start from a frame. This one has its rail on the left and a title in its top beam:
```html
<section class="con-frame">
  <div class="con-beam">
    <span class="con-elbow con-elbow--tl con-c3"></span>
    <h2 class="con-beam__title">Title</h2>
    <span class="con-seg con-c5" style="--grow:4"></span>
    <span class="con-seg con-c1" style="--grow:.5"></span>
    <span class="con-cap con-c4"></span>
  </div>
  <div class="con-rail" aria-hidden="true">
    <span class="con-block con-c1" style="--grow:1"><span class="con-code">04-217</span></span>
    <span class="con-block con-c4" style="--grow:3"></span>
  </div>
  <div class="con-main">Contents</div>
</section>
```
- The beam, rail and main part go in this order. With `.con-frame--right` the rail comes after the main part and the elbow is last in the beam.
- For a second beam below, add a `.con-beam.con-beam--bottom` with a `.con-elbow--bl` or `--br` at the end of the frame. The rail leaves room for both elbows.
- Put frames under each other without other content between them: one with a beam at the bottom, the next with a beam at the top. The two elbows, back to back, divide the page. Change sides now and then.
- `--grow` sets the length of a segment or the height of a block. Use uneven numbers, such as 5, .5 and 2.
- The rail can work: put the main navigation in it as `a.con-block.con-nav__link`, in a `.con-frame--nav`.
- Tabs are the blocks of a rail too. Put this first in the rail of a `.con-frame--nav`, and decorative blocks, each with `aria-hidden="true"`, below it:
  ```html
  <div class="con-tabs con-tabs--rail" role="tablist" aria-orientation="vertical" aria-label="Account">
    <button class="con-tab con-c3" type="button" role="tab" id="tab-a" aria-controls="panel-a" aria-selected="true" style="--tall:88px">Profile<span class="con-code" aria-hidden="true">04-907</span></button>
    <button class="con-tab con-c5" type="button" role="tab" id="tab-b" aria-controls="panel-b" aria-selected="false" tabindex="-1" style="--tall:64px">Security<span class="con-code" aria-hidden="true">04-233</span></button>
  </div>
  ```
  For tabs from side to side, put a `.con-tabs` without `--rail`, `aria-orientation`, `--tall` and codes in a `.con-beam.con-beam--tabs`, between two elbows.
- Small groups inside a frame get a `.con-bar` with a title. Do not put a frame in a frame, except a dialog.
- `manifest.md` lists every component, its variants and an example. Copy the markup from `demo.html`.

## Colour modes and re-theming
- `data-mode` on `<html>` changes the whole screen: `warm` (also without it), `blue`, `gray`, `amber` or `red`. On a smaller element it changes that part only.
- A mode can carry a meaning, such as red for an alarm. Then say so in words too, because a colour alone is not a message.
- For a colour scheme of your own, copy a `[data-mode]` rule in the CSS and give it a new name and all its properties.
- Black text must keep 4.5:1 on `--con-1` to `--con-7`, `--con-on` and the three status colours. `--con-title`, `--con-text`, `--con-soft` and
  the block colours used as text need 4.5:1 on black, and `--con-soft` also on `--con-dim`. `--con-line` needs 3:1 on black.
- To change the frame, set the shape tokens on one `.con-frame` or for the page. Keep `--con-r-in` well under `--con-r-out`, and
  `--con-elbow` larger than both `--con-r-out` and `--con-beam` plus `--con-r-in`.

## Motion
- It is on by default: short, soft, and never in the way. The state, the focus and the ARIA attributes change at once, and fast clicks do not queue up.
  `manifest.md` lists what moves on each action, and which of it needs the script.
- Change state through the attributes that the components use (`aria-selected`, `hidden`, `checked`, `aria-valuenow`, `open`), and never wait for a motion to end.
  A menu that gets `hidden` is closed at once for the keyboard, mouse and screen reader, and is drawn for 240 ms more.
- The light that goes from one block to another is started by the script on a click or key. If your framework sets `aria-selected` itself, the state is right but the change is a plain fade.
- For work that takes time, call `ConsoleTheme.busy(button, "Saving")` and, when it is done, `ConsoleTheme.busy(button, false)`. The button must contain plain text.
- To change the speed, set `--con-motion` on `:root`; 0 turns all motion off. Single durations and the easing are next to it.
- With `prefers-reduced-motion` nothing moves, and states change at once. Keep that if you add motion of your own: use the duration tokens, which are then 0.
- For motion of your own, move only `translate`, `scale`, `opacity`, `clip-path` and colours, for 120 to 350 ms, with flat shapes and no bounce. At most one pulse; nothing that repeats, except while busy.
- Closing motions, the accordion's height and the fade of the colour mode need a recent browser. In an older one these change at once and work the same.

## Dialogs
- The card of `.con-dialog` has no background. The page shows through it, and `--con-shade` makes the text readable: with black at 90% the title keeps 5.7:1
  even over the lightest block. Do not make the shade lighter than black at 85%, and do not give the card or its text a box.
- A `.con-dialog` in the page has no shade: put it on black only.
- Open it with `showModal()` or `data-con-open`, so that the browser keeps the focus inside, closes it with Escape and gives the focus back.

## Keep
- Black behind everything. The cuts and the inside of an elbow are painted black, so a frame does not work on another colour or a picture,
  unless you change `--con-space` with it.
- Flat blocks. Hover and press are steps in brightness.
- The label low and at the right of a block.
- `--con-on` for what is chosen or current, and only for that. The shape changes with it: a cap beside it, a longer block or an extra cut.
- One `.con-btn--primary` in a group. `--con-bad` only for errors and what destroys something.
- The focus ring. It is white, 3 px, and fits in a cut, so leave `--con-gap` at 6 px or more.

## Avoid
- Gradients, glows, bevels, shadows and thin outlines around panels.
- Blocks of the same length in a tidy row, or two neighbours of the same colour more than now and then.
- Narrow capitals for running text, field values or anything under 16 px. Those use `--con-body`, in mixed case.
- Codes and `.con-data` numbers that look like real data. They are ornament: keep `aria-hidden="true"` on them, or put real values in.
- Bars without a gap, or rounded corners on the side of a cut.

## Fonts and sizes
- The display font, Console Narrow, is part of this theme. It has A to Z, 0 to 9 and common punctuation, and small letters show the capitals.
  Accents and other scripts fall back to the next font in `--con-display`: for such a language, put a condensed font of your own first.
- `--con-body` uses condensed fonts of the reader's system: Avenir Next Condensed on Apple devices, Bahnschrift on Windows. It falls back to
  the system font, which is wider, so leave spare room.
- A title in a beam gets its size from `--con-beam`. Do not set it by hand.

## Accessibility
- Keep the ARIA attributes of the demo; the styles use them. State is shown by shape or a sign as well as colour.
- Decorative rails get `aria-hidden="true"`. A rail with links in it is a `<nav>`, without it. In a rail with tabs, only the decorative blocks get it.
- With reduced motion the spinner stands still, so keep a word beside it.
- At 700 px and less the rails are thin and their codes hidden, except in `.con-frame--nav`. Labels of tabs, navigation and pages do not wrap: keep them short.
