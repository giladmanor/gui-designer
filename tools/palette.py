#!/usr/bin/env python3
"""Read colours from a picture.
Usage: tools/palette.py FILE [X,Y ...]
Without points: the most common colours, with their share of the picture.
With points: the mean colour of the 7x7 pixels around each one."""
import collections, os, struct, subprocess, sys, tempfile


def die(msg):
    sys.exit(f"palette: {msg}")


def load(path):
    """Decode through sips (part of macOS) to an uncompressed BMP, so no image library is needed."""
    with tempfile.TemporaryDirectory() as tmp:
        bmp = os.path.join(tmp, "p.bmp")
        run = subprocess.run(["sips", "-s", "format", "bmp", path, "--out", bmp], capture_output=True, text=True)
        if run.returncode or not os.path.exists(bmp):
            die(f"cannot read {path}: {run.stderr.strip()}")
        with open(bmp, "rb") as f:
            data = f.read()
    start, = struct.unpack_from("<I", data, 10)
    w, h = struct.unpack_from("<ii", data, 18)
    size = struct.unpack_from("<H", data, 28)[0] // 8
    if size not in (3, 4):
        die(f"unexpected BMP depth: {size * 8} bits")
    stride = (w * size + 3) // 4 * 4

    def pixel(x, y):
        o = start + (y if h < 0 else h - 1 - y) * stride + x * size
        return data[o + 2], data[o + 1], data[o]
    return w, abs(h), pixel


def mean(pixels):
    return "#%02x%02x%02x" % tuple(round(sum(c) / len(pixels)) for c in zip(*pixels))


def main():
    if len(sys.argv) < 2:
        die("usage: palette.py FILE [X,Y ...]")
    if not os.path.isfile(sys.argv[1]):
        die(f"no such file: {sys.argv[1]}")
    w, h, pixel = load(sys.argv[1])
    if len(sys.argv) > 2:
        for arg in sys.argv[2:]:
            try:
                x, y = map(int, arg.split(","))
            except ValueError:
                die(f"bad point: {arg} (want X,Y)")
            if not (0 <= x < w and 0 <= y < h):
                die(f"point outside the {w}x{h} picture: {arg}")
            print(arg, mean([pixel(i, j) for i in range(max(0, x - 3), min(w, x + 4))
                             for j in range(max(0, y - 3), min(h, y + 4))]))
        return
    step = max(1, int((w * h / 200000) ** 0.5))
    bins = collections.defaultdict(list)
    for y in range(0, h, step):
        for x in range(0, w, step):
            p = pixel(x, y)
            bins[tuple(c // 24 for c in p)].append(p)
    total = sum(map(len, bins.values()))
    for group in sorted(bins.values(), key=len, reverse=True)[:16]:
        print(mean(group), f"{100 * len(group) / total:.1f}%")


main()
