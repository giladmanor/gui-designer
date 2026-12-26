#!/bin/bash
# Create the folder for a new template, with the next free number, and print its path.
# Usage: tools/new-template.sh NAME      "Night Panel" -> templates/night-panel-1
set -euo pipefail

die() { echo "new-template: $*" >&2; exit 1; }

[ $# -eq 1 ] || die "usage: new-template.sh NAME"
name=$(printf '%s' "$1" | LC_ALL=C tr 'A-Z' 'a-z' | LC_ALL=C sed -E 's/[^a-z0-9]+/-/g; s/^-+//; s/-+$//')
[ -n "$name" ] || die "the name needs at least one letter a-z or digit: $1"

root=$(cd "$(dirname "$0")/.." && pwd)/templates
mkdir -p "$root"
last=0
for dir in "$root/$name"-*; do
  n=${dir##*/"$name"-}
  if [[ $n =~ ^[1-9][0-9]*$ ]] && [ "$n" -gt "$last" ]; then last=$n; fi
done
dir=$root/$name-$((last + 1))
mkdir "$dir"
echo "$dir"
