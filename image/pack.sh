#!/usr/bin/env bash
# shell-dojo: packs the finished guest image build into one .tar.gz to carry to another machine.
# Usage:  bash image/pack.sh        (folder: ~/kagebit, override with KAGEBIT_DIR=/path)
# Output: ~/kagebit/shell-dojo-image-<date>.tar.gz and its .sha256
set -euo pipefail

K="${KAGEBIT_DIR:-$HOME/kagebit}"
REPO="$K/shell-dojo"
WORK="${SHELLDOJO_WORK:-$K/_build/shell-dojo-image}"   # same default the Arch build script exports
OUT="$REPO/image/out"
[ -f "$OUT/bzImage" ] || { echo "No $OUT/bzImage yet: the build has not finished." >&2; exit 1; }
( cd "$OUT" && sha256sum -c bzImage.sha256 ) || { echo "bzImage does not match its .sha256: not packing." >&2; exit 1; }

STAMP=$(date +%Y%m%d-%H%M)
STAGE="$K/_build/pack-$STAMP"
mkdir -p "$STAGE"
cp "$OUT/bzImage" "$OUT/bzImage.sha256" "$STAGE/"
[ -f "$K/_build/build.log" ] && cp "$K/_build/build.log" "$STAGE/"
[ -f "$WORK/build/.config" ] && cp "$WORK/build/.config" "$STAGE/buildroot.config"
[ -d "$WORK/build/legal-info" ] || { echo "No legal-info in $WORK/build: run image/build.sh legal first (needed to publish)." >&2; exit 1; }
cp -r "$WORK/build/legal-info" "$STAGE/"
# The exact kernel and BusyBox configs of this build go with its sources.
cp "$WORK"/build/build/linux-[0-9]*/.config "$STAGE/linux.config"
cp "$WORK"/build/build/busybox-[0-9]*/.config "$STAGE/busybox.config"
uname -a > "$STAGE/built-on.txt"

TAR="$K/shell-dojo-image-$STAMP.tar.gz"
tar -C "$STAGE" -czf "$TAR" .
( cd "$K" && sha256sum "$(basename "$TAR")" > "$(basename "$TAR").sha256" )
rm -rf "$STAGE"
ls -lh "$TAR"
cat "$TAR.sha256"
# One file to carry: the .tar.gz and its .sha256 together (no second compression).
BUNDLE="$HOME/shell-dojo-image-$STAMP.tar"
tar -C "$K" -cf "$BUNDLE" "$(basename "$TAR")" "$(basename "$TAR").sha256"
echo "Carry this file to the other machine: $BUNDLE"
