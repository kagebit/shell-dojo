# shell-dojo

**Aprende Linux haciendo. Aquí mismo.** Retos de Linux con una terminal de verdad en tu navegador y un sensei, Kage, que da pistas. Sin cuentas, sin instalar nada y sin que nada salga de la página.

[English](README.md)

**Estado:** v1.0 en preparación (20 retos, 4 niveles, modo profesor). Última versión etiquetada: v0.4.0. En línea en [kagebit-dojo.pages.dev](https://kagebit-dojo.pages.dev/es/).

[![Vídeo: Kage salta por el tatami hasta el reto 9, se escribe un comando en la terminal y la flag se acepta](docs/media/demo-es.webp)](docs/media/demo-es.mp4)

<sub>12 s. Haz clic para abrir el vídeo con sonido.</sub>

## Qué es

- Un Linux de 32 bits de verdad (kernel 7.1 + BusyBox, ~9 MB (8,4 MiB)) que corre en tu navegador con [v86](https://github.com/copy/v86). Arranca en unos segundos y no tiene red.
- Retos en español e inglés. Cada uno tiene una historia, un objetivo, una flag que encontrar y tres pistas que van de un empujón a la respuesta.
- Dentro de la terminal: `pista` / `hint` para la siguiente pista, `explica <comando>` / `explain <comando>` para desmontar un comando y `flag DOJO{...}` para enviar la flag.
- El progreso se queda en tu navegador (localStorage) y se puede exportar en JSON.
- Pensado para ordenador: en el móvil puedes leer el reto y la página te explica por qué la terminal necesita teclado.

Hay 20 retos: niveles 1–2 (archivos, archivos ocultos, buscar, grep, permisos, tuberías, archivos comprimidos, nombres que parecen opciones, columnas con cut y tr), nivel 3 (procesos, cron, señales y puertos) y nivel 4 (logs, encontrar al intruso, tráfico y conexiones), todo dentro del invitado, cuya única red es 127.0.0.1. La portada (`/es/`) muestra los cuatro cinturones con tu progreso, el dojo está en `/es/dojo/` (los enlaces antiguos `/es/#reto` se redirigen) y los profes crean un enlace de clase en `/es/profes/` (`?set=1,4,16`, sin cuentas). Las cifras de retos de la portada salen de `challenges/`, y `challenges/plan.json` dice cuántos debe tener cada nivel; un test falla si la portada no coincide.

![Página de shell-dojo: el tatami con una estera por reto y una línea de comandos abajo](docs/media/readme-hero-es.png)

## Ejecutarlo en local

Necesitas Node 22 y, para la imagen, Debian o Arch (ver [image/README.md](image/README.md)).

```bash
npm ci
image/build.sh legal       # construye la imagen Linux con Buildroot (1–2 h la primera vez; o copia una ya hecha en image/out/)
image/fetch-bios.sh        # SeaBIOS para v86, fijada y con hash comprobado
npm run v86                # copia el runtime, la BIOS y la imagen a public/v86/
npm run build && npm run preview
```

Tests: `npm test` (unitarios: esquema de retos, cada flag, protocolo, explica y progreso) y `npx playwright test` (arranca la imagen real, resuelve los retos, comprueba el endurecimiento, axe y la CSP de producción).

## Cómo funciona

La terminal es el primer puerto serie del Linux invitado, conectado a [xterm.js](https://xtermjs.org). Un segundo puerto serie hace de canal de control: la página manda el script de preparación de cada reto, y los comandos `pista`, `flag` y `explica` del invitado le piden la respuesta a la página. Las flags se comprueban por SHA-256 en el navegador. Detalles en [image/README.md](image/README.md) y [docs/threat-model.md](docs/threat-model.md).

## Escribir un reto

Un archivo por reto en `challenges/<nn>-<slug>.yaml`, validado por [challenges/schema.json](challenges/schema.json): título, historia, objetivo y concepto (EN y ES), tres pistas, `flag_sha256` y un script `setup` que se ejecuta en el invitado como el usuario sin privilegios `dojo` y solo toca `/home/dojo/tatami`. Los tests comprueban que la flag que escribe el setup coincide con el hash.

Es un dojo, no un examen: las flags están en el código de la página para quien quiera mirar. Nada se califica.

## Licencias

- Código: [MIT](LICENSE). Enunciados, pistas y explicaciones: [CC BY 4.0](LICENSE-CONTENT).
- La imagen se construye con software GPL-2.0 (Linux, BusyBox) y LGPL-3.0 (SeaBIOS). Su código fuente completo se publica con la web, en [source/image-b94a03ac](https://kagebit-dojo.pages.dev/source/image-b94a03ac/); ver [docs/gpl-notes.md](docs/gpl-notes.md).
- v86 es BSD-2-Clause, xterm.js es MIT y las tipografías son OFL-1.1.

Seguridad: [SECURITY.md](SECURITY.md).

---

shell-dojo by kagebit · Kage es la mascota de kagebit.
