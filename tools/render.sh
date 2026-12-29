#!/bin/bash
# Take a picture of an HTML or SVG file with headless Chrome, with reduced motion, so that no animation is caught halfway.
# Usage: tools/render.sh FILE [WIDTHxHEIGHT] [OUT.png]
set -euo pipefail

die() { echo "render: $*" >&2; exit 1; }

[ $# -ge 1 ] && [ $# -le 3 ] || die "usage: render.sh FILE [WIDTHxHEIGHT] [OUT.png]"
file=$1
size=${2:-1280x800}
[ -f "$file" ] || die "no such file: $file"
[[ $size =~ ^[1-9][0-9]*x[1-9][0-9]*$ ]] || die "bad size: $size (want e.g. 1280x800)"

root=$(cd "$(dirname "$0")/.." && pwd)
name=$(basename "$file")
out=${3:-$root/renders/${name%.*}-${name##*.}-$size.png}
mkdir -p "$(dirname "$out")"
out=$(cd "$(dirname "$out")" && pwd)/$(basename "$out")

chrome=${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}
[ -x "$chrome" ] || die "Chrome not found: $chrome (set CHROME)"

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

# The page goes in a frame of the exact size: Chrome does not make windows under 500 px wide,
# so a narrow window alone would give a cropped wide layout.
url=$(python3 -c 'import pathlib, sys; print(pathlib.Path(sys.argv[1]).resolve().as_uri())' "$file")
cat > "$tmp/frame.html" <<HTML
<!doctype html><style>html,body{margin:0;overflow:hidden}iframe{display:block;border:0;width:${size%x*}px;height:${size#*x}px}</style>
<iframe src="$url"></iframe>
HTML

"$chrome" --headless --disable-gpu --hide-scrollbars --no-first-run --force-prefers-reduced-motion \
  --user-data-dir="$tmp/profile" --window-size="${size/x/,}" --virtual-time-budget=2000 \
  --screenshot="$tmp/shot.png" "file://$tmp/frame.html" 2> "$tmp/log" ||
  { cat "$tmp/log" >&2; die "Chrome failed"; }
[ -s "$tmp/shot.png" ] || { cat "$tmp/log" >&2; die "no picture was made"; }

mv "$tmp/shot.png" "$out"
echo "$out"
