# Cumplimiento GPL/LGPL de la imagen invitada (borrador)

**Estado: ABIERTO.** Borrador técnico del 2026-12-19 (actualizado el 21), no es asesoramiento legal. No se ha publicado nada.

- Imagen: `bzImage` de 8.962.560 bytes, SHA-256 `5bb82f7ed878c7d5321b975bd7b56251112fcb1799b1d76ba97266d6970a909f` (la de `image/bzImage.sha256`).
- Supuesto de este borrador: **se mantiene la imagen tal cual** y se publican las fuentes, incluidas las de GCC. Si se reconstruye, ver §5.
- Inventario basado en `legal-info` de Buildroot (`sha256sum -c legal-info.sha256` correcto el 2026-12-19). `legal-info` vive en `image/out/`, que git ignora.

## 1. Qué distribuimos

| Componente | Versión | Licencia | Dónde va | Obliga a dar fuente |
|---|---|---|---|---|
| Linux | 7.1.13 | GPL-2.0-only con Linux-syscall-note | `bzImage` | Sí |
| BusyBox | 1.38.0 | GPL-2.0-only; partes bzip2 bajo bzip2-1.0.6 | initramfs | Sí |
| `libgcc_s.so.1`, `libatomic.so.1.2.0` | GCC 15.3.0 | GPL-3.0-or-later con GCC Runtime Library Exception 3.1 | initramfs, como ficheros sueltos | Sí (§2) |
| Esqueleto y scripts de arranque de Buildroot | 2026.08.2 | GPL-2.0-or-later | initramfs | Sí (van en el tarball de Buildroot) |
| SeaBIOS y SeaVGABIOS (`seabios.bin`, `vgabios.bin`) | rel-1.16.2 | LGPL-3.0 | ficheros aparte que carga v86 | Sí |
| musl | 1.2.6 | MIT | initramfs y enlazada en los binarios | No; solo el aviso |
| `dojod`, `dojo-cmd`, `inittab` (nuestros) | | MIT | initramfs | No |

- `seabios.bin` se identifica como `rel-1.16.2-0-gea1b7a0`, o sea, compilado justo en esa etiqueta. `vgabios.bin` no lleva cadena de versión.
- Las herramientas de compilación (GCC como compilador, binutils, gmp, etc.) **no se distribuyen**: `host-sources/` no se publica.
- `manifest.csv` puede estar incompleto (aviso del propio manual de Buildroot): no hay revisión fichero a fichero del initramfs más allá de la lista anterior.
- Fuera de este documento: v86 (BSD-2-Clause), xterm.js (MIT) y las tipografías (OFL). No se ha revisado si `v86.wasm` incluye código de terceros con avisos propios.

## 2. Qué piden las licencias

- **GPL-2.0 §3:** fuente completa correspondiente, incluidos los scripts que controlan compilación e instalación, con acceso equivalente al del binario. La [FAQ de la GPLv2](https://www.gnu.org/licenses/old-licenses/gpl-2.0-faq.en.html) admite máquinas distintas si la fuente es igual de fácil de obtener y **junto al binario** se dice dónde está.
- **GPL-3.0 §6d:** igual; la fuente puede estar en otro servidor, con indicaciones claras junto al binario y disponible mientras haga falta.
- **Excepción de GCC:** su [FAQ](https://www.gnu.org/licenses/gcc-exception-3.1-faq.html) dice que distribuir libstdc++ como biblioteca independiente obliga a cumplir la GPL (fuente según §6). Aplico lo mismo a `libgcc_s` y `libatomic` sueltas: **hay que ofrecer la fuente de GCC**.
- **LGPL-3.0 (BIOS):** la BIOS es la propia biblioteca, no una obra combinada, así que entiendo que rige GPL-3.0 §6 y hay que dar los textos de LGPL-3.0 **y** GPL-3.0. Esto matiza `gpl-notes.md`, que cita LGPL §4.

`gpl-notes.md` decía que las FAQ no se habían leído; las dos enlazadas arriba se leyeron el 2026-12-19.

## 3. Paquete de fuentes a publicar

Propuesta: una Release de GitHub por imagen (etiqueta `image-5bb82f7e`). GitHub documenta [menos de 2 GiB por archivo y sin límite de tamaño total ni de ancho de banda](https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases). **El repo es privado:** la Release no la ve un visitante hasta que el repo (u otro alojamiento) sea público.

| # | Contenido | Bytes | Origen | Estado |
|---|---|---|---|---|
| 1 | `linux-7.1.13.tar.xz` (vale también para `linux-headers`) | 158.441.368 | `legal-info/sources/linux-7.1.13/` | listo |
| 2 | `busybox-1.38.0.tar.bz2`, 12 parches y `series` | 2.695.723 + parches | `legal-info/sources/busybox-1.38.0/` | listo |
| 3 | `gcc-15.3.0.tar.xz`, 4 parches y `series` | 101.253.696 + parches | tarball en `sources/`, **parches en `host-sources/gcc-final-15.3.0/`** | listo |
| 4 | `musl-1.2.6.tar.gz` y 7 parches (MIT, opcional) | 1.082.499 + parches | `legal-info/sources/musl-1.2.6/` | listo |
| 5 | `buildroot-2026.08.2.tar.xz` (SHA-256 `bc9497c8…8705`, comprobado) | 6.149.976 | `~/.cache/shell-dojo-image/` (`legal-info` no lo guarda) | listo |
| 6 | Carpeta `image/` de este repo (defconfig, fragmentos, overlay, `build.sh`) | pequeño | `git archive` del commit publicado | listo |
| 7 | `buildroot.config` | ~137 KB | `legal-info/` | **editar**: tiene 3 rutas con el usuario; sustituirlas y decir que se editó |
| 8 | `manifest.csv`, `host-manifest.csv` | pequeño | `legal-info/` | listo |
| 9 | Textos: `licenses/` de `legal-info` y GPL-3.0 (`COPYING3`, 35.147 bytes) | pequeño | `licenses/` y `host-licenses/gcc-final-15.3.0/` | listo |
| 10 | BIOS: `COPYING.LESSER`, `seabios.config`, `fetch-and-build-seabios.sh` | pequeño | `image/out/bios/` | listo |
| 11 | BIOS: `seabios-1.16.2.tar.gz` (tarball oficial, 16-mar-2023), URL `https://www.seabios.org/downloads/seabios-1.16.2.tar.gz` | 635.918 | `image/out/bios/src/` (no está en git) | listo: descargado el 2026-12-21, SHA-256 `efa8d529442ad168056f94ac6666b1b3543c62ff7af6d9e020561f4d0e32f959` |
| 12 | `.config` de kernel y BusyBox de esta imagen | | árbol que la compiló | **falta** (§5) |
| 13 | `RECOMPILAR.md` (§6) y `SHA256SUMS` de todo el conjunto | pequeño | al montar el paquete | **falta** |

Total aproximado: 270 MB sin SeaBIOS. No publicar `legal-info` entero (671 MB).

Fuente exacta de SeaBIOS (comprobado el 2026-12-21): `git ls-remote` sobre `https://git.seabios.org/seabios.git` da `refs/tags/rel-1.16.2` = `ea1b7a0733906b8425d948ae94fba63c32b1d425`, y `seabios.bin` lleva `rel-1.16.2-0-gea1b7a0`: coinciden. El tarball oficial no trae `.git`: trae `.version` con `1.16.2`, así que `make` no repetirá la cadena de git; no he comparado el tarball con la etiqueta fichero a fichero. La página web de `git.seabios.org` ahora redirige a un 404 de coreboot, pero el acceso por `git` funciona. Dónde está `vgabios.bin` en esa fuente: lo genera la misma compilación (`CONFIG_BUILD_VGABIOS=y` en `seabios.config`, `out/vgabios.bin` en el script). Que los binarios del repo de v86 salgan de esa fuente y de ese `.config` sigue sin comprobarse bit a bit.

`seabios-debug.config` no hace falta: solo sirve para los binarios de depuración, que no distribuimos. `RECOMPILAR.md` debe decir que se pare tras la primera compilación de SeaBIOS.

## 4. Avisos en la web

Ya está (rama `feat/marca-b`): `/third-party/` y `/es/terceros/` listan los componentes y enlazan textos en `/licenses/image/`; el pie enlaza esas páginas.

Falta:

- [x] Textos añadidos en `licenses/image/` (copias exactas de los de `legal-info`): `linux-GPL-2.0.txt` y `linux-Linux-syscall-note.txt` (el `linux-COPYING.txt` solo remite a ellos y no se servían), `GPL-3.0.txt` (el `COPYING3` de GCC; lo piden libgcc, libatomic y la BIOS) y `busybox-bzip2-LICENSE.txt`.
- [ ] Servirlos: desde la raíz del repo, `node ../_hq/scripts/site-licenses.mjs --image=licenses/image` copia la carpeta a `public/licenses/image/`, amplía la lista de `test/licenses.test.ts` y añade los enlaces a las páginas de terceros. **No ejecutado**: toca `src/` y `test/`, donde trabaja otro hilo.
- [ ] Aviso de copyright y de ausencia de garantía.
- [ ] Regenerar `THIRD_PARTY_NOTICES.md` (`scripts/third-party-licenses.sh`) con `docs/third-party-image.md`, que ya nombra `libgcc_s` y `libatomic`.
- [ ] Sección de código fuente en presente y con el enlace real, a la vista desde donde se descarga la imagen.

Texto propuesto (sustituir `URL` al publicar):

> **Código fuente.** La imagen Linux y la BIOS incluyen software libre bajo GPL y LGPL. Cada componente conserva el copyright de sus autores y se ofrece sin ninguna garantía, según los términos de su licencia. Puedes descargar el código fuente correspondiente a la imagen `5bb82f7e` (paquetes, parches, configuración y scripts de compilación), sin coste, en: URL

> **Source code.** The Linux image and the BIOS include free software under the GPL and LGPL. Each component remains copyright of its authors and comes with no warranty, as set out in its licence. The source code corresponding to image `5bb82f7e` (packages, patches, configuration and build scripts) can be downloaded at no charge from: URL

## 5. Decisiones y bloqueos

1. **`.config` que faltan.** Según `build.log`, el árbol estaba en `~/kagebit/_build/shell-dojo-image/` de la máquina de compilación. Si sigue, basta copiar `build/build/linux-7.1.13/.config` y `build/build/busybox-1.38.0/.config` de ahí, sin recompilar. Si no, quedan las entradas que los generan (Buildroot, defconfig y fragmentos): creo que cubren los «scripts que controlan la compilación», pero no está probado que regeneren exactamente los mismos.
2. **Mantener o reconstruir.** Reconstruir sin `libgcc_s` ni `libatomic` quita la fuente de GCC (101 MB), genera los `.config` y permite quitar usuario@equipo del banner del kernel. A cambio: hash nuevo, repetir pruebas y rehacer §3. Mantener publica la imagen con ese banner. Los cambios para reconstruir están en la rama `chore/image-rebuild`, sin ejecutar. Una compilación desde cero en otra máquina cumple igual, siempre que se publiquen las fuentes y configuraciones de esa misma compilación.
3. **SeaBIOS:** fuente descargada (fila 11). Sigue sin aclarar si es LGPL-3.0 `only` u `or-later`.
4. **Alojamiento:** hacer público el repo (o usar otro sitio) a la vez que la web.
5. **Revisión final** del propietario antes de dar esto por cerrado.

## 6. Recompilar desde el paquete (borrador, sin probar)

1. Debian 13 con `build-essential bc rsync file cpio unzip wget gpg perl python3`, 10 GB de disco y 2 GB de RAM libres. (La imagen publicada se compiló en Arch Linux; no se ha comprobado que la compilación sea reproducible bit a bit.)
2. Descomprimir `image/` y colocar `buildroot-2026.08.2.tar.xz` en la carpeta de trabajo (`SHELLDOJO_WORK`, por defecto `~/.cache/shell-dojo-image/`).
3. Colocar los tarballs en `dl/linux/`, `dl/busybox/`, `dl/gcc/` y `dl/musl/` de esa carpeta.
4. `image/build.sh legal`. Las herramientas de compilación se descargan de `sources.buildroot.net`.
5. BIOS: descomprimir `seabios-1.16.2.tar.gz` como `seabios/`, copiar `seabios.config` a `seabios/.config` y ejecutar `make -C seabios`.

## 7. Orden al publicar

1. Montar el paquete (§3) y generar `SHA256SUMS`.
2. Crear la Release y comprobar la descarga sin sesión iniciada.
3. Cambiar textos y enlaces (§4) y publicar la web a la vez.
4. Mantener la Release mientras se sirva la imagen. Cada imagen nueva lleva su propio paquete.
