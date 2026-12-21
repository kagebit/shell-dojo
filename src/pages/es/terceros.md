---
layout: ../../layouts/Legal.astro
title: Avisos de terceros
description: El emulador, la terminal, la imagen Linux, la BIOS y las fuentes que sirve shell-dojo, con sus licencias, y el estado del código fuente de la imagen.
lang: es
page: third-party
---

Esta página resume `THIRD_PARTY_NOTICES.md` del repositorio, que, junto con los textos de licencia de su carpeta `licenses/`, es la lista que vale.

## Lo que descarga tu navegador

- [v86](https://github.com/copy/v86) (BSD-2-Clause): el emulador x86 que corre en tu navegador.
- [xterm.js](https://github.com/xtermjs/xterm.js) y su complemento fit (MIT): la terminal.
- Hanken Grotesk y JetBrains Mono (SIL Open Font License 1.1): las tipografías de la marca kagebit.

## Dentro de la imagen Linux y la BIOS

- [Linux](https://www.kernel.org) 7.1.13 (GPL-2.0-only, con la nota de llamadas al sistema de Linux): el kernel.
- [BusyBox](https://busybox.net) 1.38.0 (GPL-2.0-only; sus partes de bzip2, con la licencia de bzip2 1.0.6): la shell y las herramientas.
- [musl](https://musl.libc.org) 1.2.6 (MIT): la biblioteca C.
- Bibliotecas de runtime de GCC 15.3.0, `libgcc_s` y `libatomic` (GPL-3.0 con la excepción de la biblioteca de runtime de GCC).
- Esqueleto y scripts de arranque de [Buildroot](https://buildroot.org) 2026.08.2 (GPL-2.0-or-later); Buildroot también construye la imagen.
- [SeaBIOS](https://www.seabios.org) rel-1.16.2 y SeaVGABIOS (LGPL-3.0): la BIOS con la que arranca el emulador.

La web se construye con Astro (MIT) y lee los archivos de los retos con [yaml](https://github.com/eemeli/yaml) (ISC); ninguno de los dos se sirve.

## Código fuente de la imagen

La imagen incluye software GPL y LGPL. Cada componente conserva el copyright de sus autores y se ofrece sin ninguna garantía, según los términos de su licencia. Su código fuente completo correspondiente (paquetes, parches, configuración y scripts de construcción) **se publicará junto a la imagen antes de abrir la web al público**. Hasta entonces la web no es pública. Aún se está decidiendo cómo y dónde se publicará.

La licencia del propio shell-dojo está en [Términos y licencia](/es/terminos/).

<!-- licence-texts -->
Textos de licencia servidos con esta web: [Hanken Grotesk](/licenses/hanken-grotesk-OFL.txt) · [JetBrains Mono](/licenses/jetbrains-mono-OFL.txt) · [@xterm/addon-fit](/licenses/xterm-addon-fit.txt) · [@xterm/xterm](/licenses/xterm-xterm.txt) · [astro](/licenses/astro.txt) · [v86](/licenses/v86.txt) · [yaml](/licenses/yaml.txt) · [SeaBIOS-LGPL-3.0](/licenses/image/SeaBIOS-LGPL-3.0.txt) · [busybox-LICENSE](/licenses/image/busybox-LICENSE.txt) · [gcc-COPYING.RUNTIME](/licenses/image/gcc-COPYING.RUNTIME.txt) · [linux-COPYING](/licenses/image/linux-COPYING.txt) · [musl-COPYRIGHT](/licenses/image/musl-COPYRIGHT.txt) · [GPL-3.0](/licenses/image/GPL-3.0.txt) · [linux-GPL-2.0](/licenses/image/linux-GPL-2.0.txt) · [linux-Linux-syscall-note](/licenses/image/linux-Linux-syscall-note.txt) · [busybox-bzip2-LICENSE](/licenses/image/busybox-bzip2-LICENSE.txt).
