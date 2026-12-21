## Served with the site but not in git: the guest image and the BIOS

Built by `image/build.sh` (Buildroot 2026.08.2) and fetched by `image/fetch-bios.sh`. Versions from Buildroot's `legal-info/manifest.csv` for image `5bb82f7e…`. Their complete corresponding source must be published next to the image before the site is public (see `docs/gpl-notes.md`).

| Component | Version | License | Text |
|---|---|---|---|
| Linux kernel (`bzImage`) | 7.1.13 | GPL-2.0-only (with Linux-syscall-note) | [licenses/image/linux-COPYING.txt](licenses/image/linux-COPYING.txt), [GPL-2.0](licenses/image/linux-GPL-2.0.txt), [syscall note](licenses/image/linux-Linux-syscall-note.txt) |
| BusyBox | 1.38.0 | GPL-2.0-only (bzip2 parts: bzip2-1.0.6) | [licenses/image/busybox-LICENSE.txt](licenses/image/busybox-LICENSE.txt), [bzip2](licenses/image/busybox-bzip2-LICENSE.txt) |
| musl libc | 1.2.6 | MIT | [licenses/image/musl-COPYRIGHT.txt](licenses/image/musl-COPYRIGHT.txt) |
| GCC runtime libraries (`libgcc_s.so.1`, `libatomic.so.1`; from `gcc-final`) | 15.3.0 | GPL-3.0-or-later with the GCC Runtime Library Exception 3.1 | [licenses/image/gcc-COPYING.RUNTIME.txt](licenses/image/gcc-COPYING.RUNTIME.txt), [licenses/image/GPL-3.0.txt](licenses/image/GPL-3.0.txt) |
| Buildroot skeleton and init scripts | 2026.08.2 | GPL-2.0-or-later | see Buildroot's `COPYING` in its tarball |
| SeaBIOS rel-1.16.2 + SeaVGABIOS (`seabios.bin`, `vgabios.bin`) | from `copy/v86` commit `678e287a` | LGPL-3.0 | [licenses/image/SeaBIOS-LGPL-3.0.txt](licenses/image/SeaBIOS-LGPL-3.0.txt), [GPL-3.0](licenses/image/GPL-3.0.txt) |

Copied from `node_modules` at build time and served: `v86` (BSD-2-Clause) and `@xterm/xterm` + `@xterm/addon-fit` (MIT), listed above with the npm dependencies.
