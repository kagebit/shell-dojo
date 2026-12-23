# Cumplimiento GPL/LGPL de la imagen invitada (borrador)

- **Estado: verificado en local, listo para publicar Release `image-b94a03ac`.** Revisión técnica (2026-12-23), no es asesoramiento legal.

- Imagen: `bzImage` de 8.860.160 bytes, SHA-256 `b94a03acc8d57843dffc6fc67196644a6b012613dde92277883c39b554eb147d` (instalada en `image/out/bzImage` y sincronizada en `public/v86/`).
- Sustituye a `5bb82f7e…` (compilada en otra máquina). Se reconstruyó desde cero en Debian 13 (WSL2) para quitar `libgcc_s` y `libatomic`, quitar usuario@equipo del banner del kernel y conservar los `.config`.
- Probada: arranca (`npm run v86` y `boot-check`), 260 pruebas de vitest y 47 de Playwright en verde.
- **Auditoría de `manifest.csv` y `SHA256SUMS` (2026-12-23):** los 17 ficheros listados en `fuentes/SHA256SUMS` pasan `sha256sum -c` (OK). Las 5 filas de destino de `manifest.csv` son: `linux 7.1.13` (GPL-2.0, fuente + `.config` incluidos), `linux-headers 7.1.13` (cubierto por `linux-7.1.13.tar.xz`), `busybox 1.38.0` (GPL-2.0 / bzip2-1.0.6, fuente + parches + `.config` incluidos), `musl 1.2.6` (MIT, fuente + parches incluidos) y `gcc-final 15.3.0` (`GPL-3.0-with-GCC-exception`, sin runtime en la imagen). Buildroot `2026.08.2` cubre los esqueletos `skeleton-init-*` y `musl-compat-headers`; SeaBIOS `rel-1.16.2` (`LGPL-3.0-only`) lleva tarball, `.config` y script.

## 1. Qué distribuimos

| Componente | Versión | Licencia | Dónde va | Obliga a dar fuente |
|---|---|---|---|---|
| Linux | 7.1.13 | GPL-2.0-only con Linux-syscall-note | `bzImage` | Sí |
| BusyBox | 1.38.0 | GPL-2.0-only; partes bzip2 bajo bzip2-1.0.6 | initramfs | Sí |
| Esqueleto y scripts de arranque de Buildroot | 2026.08.2 | GPL-2.0-or-later | initramfs | Sí (van en el tarball de Buildroot) |
| SeaBIOS y SeaVGABIOS (`seabios.bin`, `vgabios.bin`) | rel-1.16.2 | LGPL-3.0-only | ficheros aparte que carga v86 | Sí |
| musl | 1.2.6 | MIT | initramfs y enlazada en los binarios | No; solo el aviso (la fuente va igual) |
| `dojod`, `dojo-cmd`, `inittab` (nuestros) | | MIT | initramfs | No |

- **GCC ya no se distribuye como biblioteca.** `post-build.sh` borra `libgcc_s` y `libatomic` (comprobado: 0 en el sistema de ficheros). Las partes de `libgcc` enlazadas dentro de los binarios las cubre la [excepción de la biblioteca de runtime de GCC](https://www.gnu.org/licenses/gcc-exception-3.1-faq.html), así que la fuente de GCC no entra en el paquete aunque `manifest.csv` siga listando `gcc-final`.
- Las herramientas de compilación (GCC, binutils, gmp, etc.) no se distribuyen.
- `manifest.csv` puede estar incompleto (aviso del manual de Buildroot): no hay revisión fichero a fichero del initramfs más allá de lo anterior.
- Fuera de este documento: v86 (BSD-2-Clause), xterm.js (MIT) y las tipografías (OFL). No se ha revisado si `v86.wasm` incluye código de terceros con avisos propios.

## 2. Qué piden las licencias

- **GPL-2.0 §3:** fuente completa correspondiente, incluidos los scripts que controlan compilación e instalación, con acceso equivalente al del binario. La [FAQ de la GPLv2](https://www.gnu.org/licenses/old-licenses/gpl-2.0-faq.en.html) admite máquinas distintas si la fuente es igual de fácil de obtener y **junto al binario** se dice dónde está.
- **LGPL-3.0 (BIOS):** la BIOS es la propia biblioteca, no una obra combinada, así que entiendo que rige GPL-3.0 §6 (fuente en otro servidor permitida, con indicaciones claras junto al binario) y hay que dar los textos de LGPL-3.0 **y** GPL-3.0. Esto matiza `gpl-notes.md`, que cita LGPL §4.

## 3. Paquete de fuentes

Montado en `~/kagebit/_release/shell-dojo-image-b94a03ac/fuentes/` (18 ficheros, unos 170 MB) con:

```sh
SHELLDOJO_WORK=… image/source-package.sh CARPETA    # tras image/build.sh legal
```

El script comprueba que la imagen compilada es la de `image/bzImage.sha256`, que `image/` está en un commit, las sumas de `legal-info` y del tarball de SeaBIOS, y genera `SHA256SUMS`.

| Contenido | Ficheros |
|---|---|
| Kernel | `linux-7.1.13.tar.xz`, `linux.config` |
| BusyBox | `busybox-1.38.0.tar.bz2`, `busybox-1.38.0-patches.tar.gz`, `busybox.config` |
| musl | `musl-1.2.6.tar.gz`, `musl-1.2.6-patches.tar.gz` |
| Buildroot | `buildroot-2026.08.2.tar.xz`, `buildroot.config` (sin rutas personales), `manifest.csv`, `host-manifest.csv` |
| Nuestros scripts | `shell-dojo-image-scripts.tar.gz` (`image/` y `LICENSE`) |
| BIOS | `seabios-1.16.2.tar.gz`, `seabios.config`, `fetch-and-build-seabios.sh` |
| Textos e instrucciones | `license-texts.tar.gz`, `REBUILD.md`, `SHA256SUMS` |

Propuesta de publicación: una Release de GitHub por imagen (etiqueta `image-b94a03ac`), con [menos de 2 GiB por archivo](https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases). **El repo es privado:** un visitante no ve la Release hasta que el repo (u otro alojamiento) sea público.

BIOS: `seabios.bin` se identifica como `rel-1.16.2-0-gea1b7a0`, que coincide con la etiqueta `rel-1.16.2` de `git.seabios.org`. El tarball oficial compila con `make PYTHON=python3` y da `bios.bin` y `vgabios.bin` del mismo tamaño que los servidos (comprobado el 2026-12-22); no son idénticos porque la versión incrusta fecha y equipo. Que los binarios del repo de v86 salgan exactamente de esa fuente no está comprobado bit a bit.

## 4. Avisos en la web

- [x] `/third-party/` y `/es/terceros/` listan los componentes y enlazan los textos de `/licenses/image/`; `test/licenses.test.ts` los cubre.
- [x] Aviso de copyright y de ausencia de garantía en las dos páginas.
- [x] `THIRD_PARTY_NOTICES.md` actualizado a mano: `scripts/third-party-licenses.sh` borra la sección de tipografías y la de textos servidos, así que no usar su salida tal cual.
- [ ] Sección de código fuente en presente y con el enlace real, a la vista desde donde se descarga la imagen.

Texto propuesto (sustituir `URL` al publicar):

> **Código fuente.** La imagen Linux y la BIOS incluyen software libre bajo GPL y LGPL. Cada componente conserva el copyright de sus autores y se ofrece sin ninguna garantía, según los términos de su licencia. Puedes descargar el código fuente correspondiente a la imagen `b94a03ac` (paquetes, parches, configuración y scripts de compilación), sin coste, en: URL

> **Source code.** The Linux image and the BIOS include free software under the GPL and LGPL. Each component remains copyright of its authors and comes with no warranty, as set out in its licence. The source code corresponding to image `b94a03ac` (packages, patches, configuration and build scripts) can be downloaded at no charge from: URL

## 5. Pendiente antes de publicar

1. **Alojamiento:** hacer público el repo (o usar otro sitio) a la vez que la web.
2. **Revisión final del propietario** antes de subir la Release y hacer público el repo.
3. ~~SeaBIOS: sin aclarar si es LGPL-3.0 `only` u `or-later`~~ — **Verificado el 2026-12-23** en `rel-1.16.2` (`COPYING.LESSER` + cabecera `src/post.c`: *GNU LGPLv3* sin cláusula *or any later version*) → **`LGPL-3.0-only`**.
4. ~~Revisar `manifest.csv` y `SHA256SUMS`~~ — **Verificado el 2026-12-23**: 17/17 ficheros OK en `SHA256SUMS`; las 5 filas de `manifest.csv` concuerdan con el paquete `fuentes/` (171 MiB totales, mayor archivo `151,1 MiB` < límite de 2 GiB de GitHub Releases).
5. La receta de `REBUILD.md` no se ha ejecutado de principio a fin desde el paquete.

## 6. Orden al publicar

1. [x] Fusionar `docs/gpl`, copiar `bzImage` (`b94a03ac`) a `image/out/` y sincronizar `public/v86/`.
2. [ ] Crear la Release `image-b94a03ac` con los ficheros de `fuentes/` y comprobar la descarga sin sesión iniciada.
3. [ ] Cambiar textos y enlaces (§4) y publicar la web en `dojo.kagebit.qzz.io` a la vez.
4. [ ] Mantener la Release mientras se sirva la imagen. Cada imagen nueva lleva su propio paquete.
