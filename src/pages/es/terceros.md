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
- Geist, Geist Mono y Space Grotesk (SIL Open Font License 1.1, a través de [Fontsource](https://fontsource.org)): las tipografías.

## Dentro de la imagen Linux y la BIOS

- [Linux](https://www.kernel.org) 7.1.13 (GPL-2.0-only, con la nota de llamadas al sistema de Linux): el kernel.
- [BusyBox](https://busybox.net) 1.38.0 (GPL-2.0-only; sus partes de bzip2, con la licencia de bzip2 1.0.6): la shell y las herramientas.
- [musl](https://musl.libc.org) 1.2.6 (MIT): la biblioteca C.
- Runtime de GCC 15.3.0 (GPL-3.0 con la excepción de la biblioteca de runtime de GCC).
- Esqueleto y scripts de arranque de [Buildroot](https://buildroot.org) 2026.08.2 (GPL-2.0-or-later); Buildroot también construye la imagen.
- [SeaBIOS](https://www.seabios.org) rel-1.16.2 y SeaVGABIOS (LGPL-3.0): la BIOS con la que arranca el emulador.

La web se construye con Astro (MIT) y lee los archivos de los retos con [yaml](https://github.com/eemeli/yaml) (ISC); ninguno de los dos se sirve.

## Código fuente de la imagen

La imagen incluye software GPL y LGPL. Su código fuente completo correspondiente (paquetes, parches, configuración y scripts de construcción) **se publicará junto a la imagen antes de abrir la web al público**. Hasta entonces la web no es pública. Aún se está decidiendo cómo y dónde se publicará.

La licencia del propio shell-dojo está en [Términos y licencia](/es/terminos/).
