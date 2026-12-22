#!/usr/bin/env bash
# Builds the shell-dojo guest (bzImage with an embedded initramfs) with Buildroot.
# Usage: image/build.sh            build into image/out/
#        image/build.sh legal      also run `make legal-info` (needed before publishing)
set -euo pipefail

BR_VERSION="2026.08.2"
# From buildroot-2026.08.2.tar.xz.sign on buildroot.org (checked 2026-11-21).
BR_SHA256="bc9497c8e3a734c277e541e2f7fcf9a6275dc92f75bd2f753b05981c54be8705"
BR_URL="https://buildroot.org/downloads/buildroot-${BR_VERSION}.tar.xz"

# Buildroot refuses a PATH with spaces; WSL appends the Windows PATH, so keep only Linux dirs.
export PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin

# The kernel banner records who built it: fixed names, so no personal user@host ships in the image.
export KBUILD_BUILD_USER=shell-dojo KBUILD_BUILD_HOST=shell-dojo

HERE="$(cd "$(dirname "$0")" && pwd)"
WORK="${SHELLDOJO_WORK:-$HOME/.cache/shell-dojo-image}"   # outside the repo: GBs of build output
OUT="$HERE/out"
TARBALL="$WORK/buildroot-${BR_VERSION}.tar.xz"
SRC="$WORK/buildroot-${BR_VERSION}"
BUILD="$WORK/build"

# Refuse to start without room: the toolchain + kernel need ~6 GB of disk.
free_gb=$(df -Pk "$HOME" | awk 'NR==2 {print int($4/1048576)}')
avail_mb=$(awk '/MemAvailable/ {print int($2/1024)}' /proc/meminfo)
echo "disk free: ${free_gb} GB · RAM available: ${avail_mb} MB"
[ "$free_gb" -ge 10 ] || { echo "need at least 10 GB free" >&2; exit 1; }
[ "$avail_mb" -ge 2048 ] || { echo "need at least 2 GB of RAM available" >&2; exit 1; }
if pgrep -x make >/dev/null; then echo "another make is running: one heavy build at a time" >&2; exit 1; fi

mkdir -p "$WORK" "$OUT"
if [ ! -f "$TARBALL" ]; then
  wget -q -O "$TARBALL.part" "$BR_URL"
  mv "$TARBALL.part" "$TARBALL"
fi
echo "$BR_SHA256  $TARBALL" | sha256sum -c - || { rm -f "$TARBALL"; echo "Buildroot tarball hash mismatch: stopping" >&2; exit 1; }
if [ ! -d "$SRC" ]; then  # extract aside, then move: an interrupted tar never leaves a half tree
  rm -rf "$SRC.tmp" && mkdir -p "$SRC.tmp" && tar -C "$SRC.tmp" -xf "$TARBALL" && mv "$SRC.tmp/buildroot-${BR_VERSION}" "$SRC" && rmdir "$SRC.tmp"
fi

export BR2_DL_DIR="$WORK/dl"
make -C "$SRC" O="$BUILD" BR2_EXTERNAL="$HERE/br2-external" shelldojo_defconfig
make -C "$SRC" O="$BUILD"
if [ "${1:-}" = "legal" ]; then
  make -C "$SRC" O="$BUILD" legal-info
  echo "legal-info written to $BUILD/legal-info"
fi

cp "$BUILD/images/bzImage" "$OUT/bzImage"
( cd "$OUT" && sha256sum bzImage > bzImage.sha256 && cat bzImage.sha256 )
ls -l "$OUT/bzImage"
