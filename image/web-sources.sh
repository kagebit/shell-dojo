#!/bin/sh
# Puts the image's source package into the built site (GPL-2.0 §3: same place as the binary).
# Pages serves at most 25 MiB per file, so bigger files are split. Without the package nothing is
# added and _hq/scripts/deploy.sh refuses to publish. Usage: image/web-sources.sh DIST
set -eu
here=$(cd "$(dirname "$0")" && pwd)
id=$(cut -c1-8 "$here/bzImage.sha256")
src=${SHELLDOJO_SOURCES:-$HOME/kagebit/_release/shell-dojo-image-$id/fuentes}
out=$1/source/image-$id
if [ ! -f "$src/SHA256SUMS" ]; then echo "web-sources: no source package in $src" >&2; exit 0; fi
(cd "$src" && sha256sum --quiet -c SHA256SUMS)
rm -rf "$out"; mkdir -p "$out"
rows=""
for f in "$src"/*; do
  n=$(basename "$f")
  [ "$n" != SHA256SUMS ] || continue
  if [ "$(wc -c < "$f")" -le 24000000 ]; then
    cp "$f" "$out/$n"
    rows="$rows<li><a href=\"$n\" download>$n</a></li>"
  else
    split -b 24000000 --numeric-suffixes=1 -a 1 "$f" "$out/$n.part"
    [ "$(cat "$out/$n".part? | sha256sum)" = "$(sha256sum < "$f")" ] || { echo "web-sources: bad split of $n" >&2; exit 1; }
    parts=""
    for p in "$out/$n".part?; do b=$(basename "$p"); parts="$parts <a href=\"$b\" download>${b##*.}</a>"; done
    rows="$rows<li>$n, in parts:$parts<br>Join them with <code>cat $n.part? &gt; $n</code></li>"
  fi
done
cp "$src/SHA256SUMS" "$out/SHA256SUMS.txt"
cat > "$out/index.html" <<EOF
<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>shell-dojo: source code of image $id</title></head>
<body><h1>Source code of the Linux image and BIOS ($id)</h1>
<p>Free software under the GPL, the LGPL and other licences, without any warranty. REBUILD.md explains how to build it.
Check the files with <code>sha256sum -c SHA256SUMS.txt</code> once the parts are joined.</p>
<p lang="es">Código fuente de la imagen Linux y la BIOS que sirve shell-dojo, sin coste.</p>
<ul>$rows<li><a href="SHA256SUMS.txt">SHA256SUMS.txt</a></li></ul></body></html>
EOF
echo "web-sources: $(du -sh "$out" | cut -f1) in $out"
