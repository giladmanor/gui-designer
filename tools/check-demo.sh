#!/bin/bash
# Check that a demo has every part listed in demo-structure.md, as data-demo="<id>".
# Usage: tools/check-demo.sh FILE [STRUCTURE.md]
set -euo pipefail

die() { echo "check-demo: $*" >&2; exit 1; }

[ $# -ge 1 ] && [ $# -le 2 ] || die "usage: check-demo.sh FILE [STRUCTURE.md]"
file=$1
structure=${2:-$(cd "$(dirname "$0")/.." && pwd)/demo-structure.md}
[ -f "$file" ] || die "no such file: $file"
[ -f "$structure" ] || die "no such file: $structure"

ids=$(sed -nE 's/^- `([a-z0-9-]+)`.*/\1/p' "$structure")
[ -n "$ids" ] || die "no parts found in $structure"

total=0
missing=()
for id in $ids; do
  total=$((total + 1))
  grep -qF "data-demo=\"$id\"" "$file" || missing+=("$id")
done
[ ${#missing[@]} -eq 0 ] || die "${#missing[@]} of $total parts missing: ${missing[*]}"
echo "all $total parts present"
