#!/usr/bin/env bash
# Assembles the source package that must be published next to the guest image (docs/gpl-compliance.md §3).
# Usage: image/source-package.sh OUTDIR    after `image/build.sh legal`, with the same SHELLDOJO_WORK.
set -euo pipefail
export LC_ALL=C

HERE="$(cd "$(dirname "$0")" && pwd)"
REPO="$(dirname "$HERE")"
WORK="${SHELLDOJO_WORK:-$HOME/.cache/shell-dojo-image}"
BIOS="${SHELLDOJO_BIOS:-$HERE/out/bios}"
B="$WORK/build"
L="$B/legal-info"
OUT="${1:?usage: image/source-package.sh OUTDIR}"
SEABIOS_SHA256="efa8d529442ad168056f94ac6666b1b3543c62ff7af6d9e020561f4d0e32f959"

[ ! -e "$OUT" ] || { echo "$OUT already exists" >&2; exit 1; }
# The package must match the image the repo pins, and the scripts must be the committed ones.
[ "$(sha256sum < "$B/images/bzImage" | cut -d' ' -f1)" = "$(cut -d' ' -f1 "$HERE/bzImage.sha256")" ] ||
  { echo "the image in $B is not the one in image/bzImage.sha256" >&2; exit 1; }
[ -z "$(git -C "$REPO" status --porcelain -- image LICENSE)" ] || { echo "commit image/ first" >&2; exit 1; }
( cd "$L" && sha256sum --quiet -c legal-info.sha256 )
echo "$SEABIOS_SHA256  $BIOS/src/seabios-1.16.2.tar.gz" | sha256sum --quiet -c -

mkdir -p "$OUT"
OUT="$(cd "$OUT" && pwd)"
# Only what ships in the image: GCC is the compiler here (its runtime libs are removed by post-build.sh).
for pkg in linux busybox musl; do
  dir=("$L/sources/$pkg"-[0-9]*)
  cp "${dir[0]}"/*.tar.* "$OUT/"
  if [ -f "${dir[0]}/series" ]; then
    tar -C "${dir[0]}" --exclude="*.tar.*" -czf "$OUT/$(basename "${dir[0]}")-patches.tar.gz" .
  fi
done
cp "$B"/build/linux-[0-9]*/.config "$OUT/linux.config"
cp "$B"/build/busybox-[0-9]*/.config "$OUT/busybox.config"
cp "$WORK"/buildroot-*.tar.xz "$L/buildroot.config" "$L/manifest.csv" "$L/host-manifest.csv" "$OUT/"
tar -czf "$OUT/license-texts.tar.gz" -C "$L" licenses -C "$REPO" licenses/image
git -C "$REPO" archive --format=tar.gz -o "$OUT/shell-dojo-image-scripts.tar.gz" HEAD image LICENSE
cp "$BIOS/src/seabios-1.16.2.tar.gz" "$BIOS/seabios.config" "$BIOS/fetch-and-build-seabios.sh" "$HERE/REBUILD.md" "$OUT/"

if grep -qF "$HOME" "$OUT/buildroot.config"; then echo "buildroot.config has a home path: do not publish" >&2; exit 1; fi
( cd "$OUT" && sha256sum -- * > SHA256SUMS && sha256sum --quiet -c SHA256SUMS )
du -sh "$OUT"
