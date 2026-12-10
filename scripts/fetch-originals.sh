#!/usr/bin/env bash
# Downloads the original photographs listed in scripts/unsplash-originals.tsv
# (Unsplash photo id <TAB> images.unsplash.com file id) at 3200px into <dir>/orig/.
# Then: put owner-supplied photos in <dir>/user/ and run
#   node scripts/prepare-images.mjs <dir>
set -euo pipefail
dir="${1:?Pass a working directory}"
mkdir -p "$dir/orig"
while IFS=$'\t' read -r id file; do
  [ -s "$dir/orig/$id.jpg" ] || curl -fsS -o "$dir/orig/$id.jpg" "https://images.unsplash.com/$file?w=3200&q=92&fm=jpg"
done < "$(dirname "$0")/unsplash-originals.tsv"
echo "Fetched $(ls "$dir/orig" | wc -l) originals into $dir/orig"
