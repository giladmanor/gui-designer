#!/usr/bin/env python3
"""Check that SVG files are self-contained and well built.
Usage: tools/check-svg.py FILE.svg [FILE.svg ...]

Each file: well-formed, has a viewBox and a <title>, unique ids, every reference (href, url(#...), aria-labelledby)
points to an id in it, every var(--x) without a fallback is defined, no <foreignObject>, bitmap, script or address
outside the file. A font may be embedded as a data URI. If more than one file is given, their <style> and <defs> must be the same."""
import re
import sys
import xml.etree.ElementTree as ET

SVG = "{http://www.w3.org/2000/svg}"
HREFS = ("href", "{http://www.w3.org/1999/xlink}href")


def check(path):
    text = open(path, encoding="utf-8").read()
    try:
        root = ET.fromstring(text)
    except ET.ParseError as e:
        return [f"not well-formed: {e}"], None
    bad = []
    if root.tag != SVG + "svg":
        return ["the root is not <svg>"], None
    if not re.fullmatch(r"\s*[-\d.]+([\s,]+[-\d.]+){3}\s*", root.get("viewBox", "")):
        bad.append("no viewBox")
    if root.find(SVG + "title") is None:
        bad.append("no <title>")
    ids, refs = set(), set(re.findall(r"url\([\"']?#([^)\"']+)", text))
    for e in root.iter():
        name = e.tag.removeprefix(SVG) if hasattr(str, "removeprefix") else e.tag.replace(SVG, "")
        if name in ("foreignObject", "image", "script"):
            bad.append(f"<{name}> is not allowed")
        if e.get("id"):
            if e.get("id") in ids:
                bad.append(f"id used twice: {e.get('id')}")
            ids.add(e.get("id"))
        refs.update((e.get("aria-labelledby") or "").split())
        for h in filter(None, map(e.get, HREFS)):
            if h.startswith("#"):
                if len(h) > 1:
                    refs.add(h[1:])
                elif name != "a":
                    bad.append(f"<{name}> has an empty href")
            elif name != "a":
                bad.append(f"reference outside the file: {h}")
    bad += [f"no such id: #{r}" for r in sorted(refs - ids)]
    bad += [f"address outside the file: {u[:80]}" for u in re.findall(r"@import[^;]+|url\((?![\"']?(?:#|data:font/))[^)]+\)", text)]
    defined = set(re.findall(r"(--[\w-]+)\s*:", text))
    bad += [f"not defined: {v}" for v in sorted(set(re.findall(r"var\((--[\w-]+)\s*\)", text)) - defined)]
    shared = "".join(re.findall(r"<style>.*?</style>|<defs.*?</defs>", text, re.S))
    return bad, shared


if len(sys.argv) < 2:
    sys.exit("usage: check-svg.py FILE.svg [FILE.svg ...]")
failed, first = 0, None
for path in sys.argv[1:]:
    try:
        bad, shared = check(path)
    except OSError as e:
        sys.exit(f"check-svg: {e}")
    if first is None:
        first = shared
    elif shared != first:
        bad.append(f"its <style> or <defs> differ from those of {sys.argv[1]}")
    for b in bad:
        print(f"FAIL {path}: {b}", file=sys.stderr)
    failed += len(bad)
    if not bad:
        print(f"{path}: no problems")
sys.exit(1 if failed else 0)
