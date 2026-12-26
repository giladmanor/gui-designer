#!/usr/bin/env python3
"""Check that what a template's manifest.md and instructions.md name exists in the folder.
Usage: tools/check-docs.py FOLDER

Looks at the text in `backquotes` and in code blocks: file names, .classes and #ids, --custom-properties and
data-attributes. `--word` without the theme's prefix is taken as a variant and searched for as "--word".
A name with capitals in it (NAME, ID) is a pattern, and what stands before the capitals must exist.
Also: every file in the folder is in the manifest."""
import re
import sys
from pathlib import Path

if len(sys.argv) != 2 or not Path(sys.argv[1]).is_dir():
    sys.exit("usage: check-docs.py FOLDER")
folder = Path(sys.argv[1])
docs = [folder / "manifest.md", folder / "instructions.md"]
for d in docs:
    if not d.is_file():
        sys.exit(f"check-docs: no such file: {d}")
files = [f for f in folder.rglob("*") if f.is_file() and not f.name.startswith(".")]
theme = "\n".join(f.read_text(encoding="utf-8") for f in files if f.suffix in (".html", ".css", ".js", ".svg"))
classes = set(re.findall(r"\.(-?[a-zA-Z_][\w-]*)", theme)) | {c for m in re.findall(r'class="([^"]*)"', theme) for c in m.split()}
ids = set(re.findall(r'\bid="([^"]+)"', theme))
bad, count = [], 0
for d in docs:
    text = d.read_text(encoding="utf-8")
    code = re.findall(r"```\w*\n(.*?)```", text, re.S) + re.findall(r"`([^`\n]+)`", re.sub(r"```.*?```", "", text, flags=re.S))
    for c in code:
        names = [("file", n, (folder / n).is_file()) for n in re.findall(r"(?<![\w./-])[\w-]+\.(?:html|css|js|svg|md)\b", c)]
        bare = re.sub(r"[\w-]+\.(?:html|css|js|svg|md)\b|https?://\S+", " ", c)
        start = lambda n: re.split(r"[A-Z]{2}", n)[0]
        for n in re.findall(r"(?<![\w)])\.(-?[a-zA-Z_][\w-]*)", bare) + [k for m in re.findall(r'class="([^"]*)"', bare) for k in m.split()]:
            names.append(("class", "." + n, n in classes or (n != start(n) and any(k.startswith(start(n)) for k in classes))))
        for n in re.findall(r"(?<!\w)#([a-zA-Z][\w-]*)", bare):
            if not re.fullmatch(r"[0-9a-fA-F]{3,8}", n):
                names.append(("id", "#" + n, n in ids or (n != start(n) and any(k.startswith(start(n)) for k in ids))))
        for n in re.findall(r"(?<![\w-])(--[a-z][\w-]*)", bare):
            names.append(("property or variant", n, start(n).rstrip("*") in theme))
        for n in re.findall(r"\bdata-[a-z][\w-]*", bare):
            names.append(("attribute", n, n in theme))
        count += len(names)
        bad += [f"{d.name}: no such {kind}: {n}" for kind, n, ok in names if not ok]
listed = docs[0].read_text(encoding="utf-8")
bad += [f"manifest.md does not list {f.name}" for f in files if f"`{f.relative_to(folder)}`" not in listed]
for b in sorted(set(bad)):
    print(f"FAIL {b}", file=sys.stderr)
if bad:
    sys.exit(1)
print(f"{count} names checked, all exist")
