#!/usr/bin/env bash
# Fetches the BIOS that v86 needs (SeaBIOS rel-1.16.2 + SeaVGABIOS, LGPL-3.0) from the v86 repo,
# pinned to one commit, and checks each file's SHA-256. Output: image/out/bios/ (git-ignored).
# The npm package does not ship the BIOS; v86's docs point to github.com/copy/v86/tree/master/bios.
set -euo pipefail

COMMIT="678e287a696e6b71b051e0a230020b77522dcafa"   # copy/v86 master on 2026-11-21
BASE="https://raw.githubusercontent.com/copy/v86/${COMMIT}/bios"
OUT="$(cd "$(dirname "$0")" && pwd)/out/bios"
mkdir -p "$OUT"

# name  sha256 (recorded on first fetch, 2026-11-21)
while read -r name sum; do
  [ -f "$OUT/$name" ] || wget -q -O "$OUT/$name" "$BASE/$name"
  if [ "$sum" = "-" ]; then
    sha256sum "$OUT/$name"
  else
    echo "$sum  $OUT/$name" | sha256sum -c - || { rm -f "$OUT/$name"; echo "hash mismatch: $name" >&2; exit 1; }
  fi
done <<'EOF'
seabios.bin 73e3f359102e3a9982c35fce98eb7cd08f18303ac7f1ba6ebfbe6cdc1c244d98
vgabios.bin a4bc0d80cc3ca028c73dafa8fee396b8d054ce87ebd8abfbd31b06b437607880
seabios.config 7d1337b30591277356ca1b1bf1a192c2c1f17e15ec9e5740befcc57bb000339d
fetch-and-build-seabios.sh 057856a817ae3dc85b18dc00f19274f6e877e6f28a36dce1afc5be751739e24a
COPYING.LESSER a853c2ffec17057872340eee242ae4d96cbf2b520ae27d903e1b2fef1a5f9d1c
EOF
