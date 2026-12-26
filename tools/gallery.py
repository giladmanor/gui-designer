#!/usr/bin/env python3
"""Make thumbnails of the templates and list them in the README's gallery.
Usage: tools/gallery.py [FOLDER ...]

Takes a new picture of the demo in each FOLDER, and in every template that has no thumbnail yet, and saves it as
docs/thumbnails/<name>-<#>.png. Then rewrites the README between the gallery markers, from the folders in templates/."""
import re
import subprocess
import sys
import tempfile
from pathlib import Path

root = Path(__file__).resolve().parent.parent
thumbs = root / "docs/thumbnails"
readme = root / "README.md"
START, END = "<!-- gallery:start -->", "<!-- gallery:end -->"
COLUMNS = 3

def die(message):
    sys.exit(f"gallery: {message}")

def demo_of(folder):
    return next((folder / f for f in ("demo.html", "demo.svg") if (folder / f).is_file()), None)

wanted = [Path(a).resolve() for a in sys.argv[1:]]
for folder in wanted:
    if folder.parent != root / "templates" or not demo_of(folder):
        die(f"not a template folder with a demo: {folder}")

text = readme.read_text()
if text.count(START) != 1 or text.count(END) != 1 or text.index(START) > text.index(END):
    die(f"README.md needs one {START} and, after it, one {END}")

def order(folder):
    name, _, number = folder.name.rpartition("-")
    return name, int(number) if number.isdigit() else 0

folders = sorted((f for f in (root / "templates").iterdir() if f.is_dir() and demo_of(f)), key=order)
if not folders:
    die("no templates with a demo")
thumbs.mkdir(parents=True, exist_ok=True)

cells = []
for folder in folders:
    out = thumbs / f"{folder.name}.png"
    if folder in wanted or not out.is_file():
        with tempfile.TemporaryDirectory() as tmp:
            shot = Path(tmp) / "shot.png"
            for command in ([root / "tools/render.sh", demo_of(folder), "1280x800", shot],
                            ["sips", "--resampleWidth", "640", shot, "--out", out]):
                done = subprocess.run(command, capture_output=True, text=True)
                if done.returncode:
                    die(f"{folder.name}: {done.stderr.strip() or 'failed'}")
        print(out)
    manifest = folder / "manifest.md"
    title = re.search(r"^# (.+?)(?:: manifest)?$", manifest.read_text() if manifest.is_file() else "", re.M)
    title = title[1] if title else folder.name
    kind = demo_of(folder).suffix[1:].upper()
    label = title if re.search(rf"\b{kind}\b", title) else f"{title} ({kind})"
    cells.append(f'<td width="{100 // COLUMNS}%" valign="top"><a href="templates/{folder.name}/">'
                 f'<img src="docs/thumbnails/{folder.name}.png" alt="Demo page of {label}"></a><br>'
                 f'<b>{label}</b><br><code>{folder.name}</code></td>')

rows = ["<tr>\n" + "\n".join(cells[i:i + COLUMNS]) + "\n</tr>" for i in range(0, len(cells), COLUMNS)]
table = "<table>\n" + "\n".join(rows) + "\n</table>"
readme.write_text(text[:text.index(START)] + f"{START}\n{table}\n" + text[text.index(END):])
print(f"README gallery: {len(cells)} templates")
