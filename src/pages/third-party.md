---
layout: ../layouts/Legal.astro
title: Third-party notices
description: The emulator, the terminal, the Linux image, the BIOS and the fonts that shell-dojo serves, with their licences, and the status of the image's source code.
lang: en
page: third-party
---

This page summarises `THIRD_PARTY_NOTICES.md` in the repository, which, with the licence texts in its `licenses/` folder, is the authoritative list.

## What your browser downloads

- [v86](https://github.com/copy/v86) (BSD-2-Clause): the x86 emulator running in your browser.
- [xterm.js](https://github.com/xtermjs/xterm.js) and its fit add-on (MIT): the terminal.
- Hanken Grotesk and JetBrains Mono (SIL Open Font License 1.1): the kagebit brand typefaces.

## Inside the Linux image and the BIOS

- [Linux](https://www.kernel.org) 7.1.13 (GPL-2.0-only, with the Linux syscall note): the kernel.
- [BusyBox](https://busybox.net) 1.38.0 (GPL-2.0-only; its bzip2 parts under the bzip2 1.0.6 licence): the shell and the tools.
- [musl](https://musl.libc.org) 1.2.6 (MIT): the C library.
- GCC 15.3.0 runtime libraries, `libgcc_s` and `libatomic` (GPL-3.0 with the GCC Runtime Library Exception).
- [Buildroot](https://buildroot.org) 2026.08.2 skeleton and init scripts (GPL-2.0-or-later); Buildroot also builds the image.
- [SeaBIOS](https://www.seabios.org) rel-1.16.2 and SeaVGABIOS (LGPL-3.0): the BIOS the emulator boots.

The site is built with Astro (MIT) and reads the challenge files with [yaml](https://github.com/eemeli/yaml) (ISC); neither is served.

## Source code of the image

The image includes GPL and LGPL software. Each component remains copyright of its authors and comes with no warranty, as set out in its licence. Its complete corresponding source code (packages, patches, configuration and build scripts) **will be published together with the image before the site opens to the public**. Until then the site is not public. How and where it will be published is still being decided.

The licence of shell-dojo itself is in [Terms and license](/terms/).

<!-- licence-texts -->
Licence texts served with this site: [Hanken Grotesk](/licenses/hanken-grotesk-OFL.txt) · [JetBrains Mono](/licenses/jetbrains-mono-OFL.txt) · [@xterm/addon-fit](/licenses/xterm-addon-fit.txt) · [@xterm/xterm](/licenses/xterm-xterm.txt) · [astro](/licenses/astro.txt) · [v86](/licenses/v86.txt) · [yaml](/licenses/yaml.txt) · [SeaBIOS-LGPL-3.0](/licenses/image/SeaBIOS-LGPL-3.0.txt) · [busybox-LICENSE](/licenses/image/busybox-LICENSE.txt) · [gcc-COPYING.RUNTIME](/licenses/image/gcc-COPYING.RUNTIME.txt) · [linux-COPYING](/licenses/image/linux-COPYING.txt) · [musl-COPYRIGHT](/licenses/image/musl-COPYRIGHT.txt) · [GPL-3.0](/licenses/image/GPL-3.0.txt) · [linux-GPL-2.0](/licenses/image/linux-GPL-2.0.txt) · [linux-Linux-syscall-note](/licenses/image/linux-Linux-syscall-note.txt) · [busybox-bzip2-LICENSE](/licenses/image/busybox-bzip2-LICENSE.txt).
