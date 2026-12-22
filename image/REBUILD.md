# Rebuilding the shell-dojo guest image and BIOS

This folder is the source that corresponds to the `bzImage` and the two BIOS files served by shell-dojo.
Check it first: `sha256sum -c SHA256SUMS`. Every component keeps its own licence; the texts are in
`license-texts.tar.gz`.

| File | What it is |
|---|---|
| `shell-dojo-image-scripts.tar.gz` | `image/`: build script, Buildroot external tree, overlay |
| `buildroot-*.tar.xz` | Buildroot, with its patches and init skeleton |
| `linux-*.tar.xz`, `linux.config` | kernel source and the configuration used |
| `busybox-*`, `busybox.config` | BusyBox source, patches and the configuration used |
| `musl-*` | C library source and patches (MIT) |
| `seabios-1.16.2.tar.gz`, `seabios.config`, `fetch-and-build-seabios.sh` | BIOS source, configuration and the v86 project's build script |
| `buildroot.config`, `manifest.csv`, `host-manifest.csv` | full Buildroot configuration and package lists |

## Image

Needs 10 GB of free disk, 2 GB of free RAM and, on Debian 13,
`build-essential bc rsync file cpio unzip wget perl python3`. Run from this folder:

```sh
export SHELLDOJO_WORK="$PWD/work"
mkdir -p work/dl/linux work/dl/busybox work/dl/musl tree
cp buildroot-*.tar.xz work/
cp linux-*.tar.xz work/dl/linux/
cp busybox-*.tar.bz2 work/dl/busybox/
cp musl-*.tar.gz work/dl/musl/
tar -C tree -xzf shell-dojo-image-scripts.tar.gz
tree/image/build.sh legal     # result in tree/image/out/bzImage
```

The build tools (compiler, binutils and so on) are downloaded by Buildroot; they are not part of the image.
The kernel and BusyBox `.config` files are regenerated from the defconfig and fragments in `image/`;
the two shipped here are the ones of the published build. The result is not bit for bit identical
(build dates). This recipe has not been run end to end from this folder.

## BIOS

```sh
tar -xzf seabios-1.16.2.tar.gz
cp seabios.config seabios-1.16.2/.config
make -C seabios-1.16.2 PYTHON=python3     # out/bios.bin and out/vgabios.bin
```

`fetch-and-build-seabios.sh` also builds debug variants that are not distributed. The published BIOS files
come from the [v86](https://github.com/copy/v86) repository and carry the version `rel-1.16.2-0-gea1b7a0`;
a build from the tarball reports a different version string.
