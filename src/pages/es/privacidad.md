---
layout: ../../layouts/Legal.astro
title: Privacidad
description: shell-dojo ejecuta en tu navegador una máquina virtual Linux sin red y guarda tu progreso solo en este navegador. Borrador pendiente de revisión.
lang: es
page: privacy
---

Los datos de contacto de la persona u organización responsable se añadirán antes de la publicación.

## Todo se ejecuta en tu navegador

shell-dojo emula un pequeño ordenador Linux **dentro de tu navegador**, con v86. Los comandos que escribes, los archivos que creas y las respuestas a los retos se quedan dentro de ese ordenador emulado, en la memoria de la página. Nada de lo que escribes se envía a un servidor.

## La máquina virtual no tiene red

El ordenador emulado **no tiene conexión de red**: el emulador se arranca sin ningún backend de red y la imagen Linux no tiene red configurada. Los comandos que ejecutas dentro no pueden llegar a internet, a tu red local ni a esta web. La página habla con la máquina virtual solo a través de dos puertos serie emulados (la terminal y un canal de control para los retos), los dos dentro de tu navegador.

## Qué descarga la página

La portada y la página de profes no descargan el emulador. Un enlace de clase solo lleva en su dirección los números de los retos (`?set=1,4`), que el alojamiento ve como cualquier otra dirección pedida. Cuando arranca el dojo, la página descarga el emulador, la BIOS y la imagen Linux (unos 11,5 MB en total) **de este mismo sitio**; la política de seguridad que publica el sitio (su archivo `_headers`, que aplica el alojamiento) no permite ningún otro origen. En una pantalla estrecha (menos de 900 px de ancho) muestra «Mejor en ordenador» y no descarga nada de eso salvo que pulses «Empezar igualmente».

## Tu progreso se queda en este navegador

Tu progreso (qué retos has resuelto y cuándo, y cuántas pistas has usado en cada uno) se guarda en el `localStorage` de este navegador, con la clave `shell-dojo:progress`. La portada lo lee para mostrarte tus cinturones, sin escribir nada. Nunca se envía a ningún sitio, no hay cuenta, y otro navegador u otro dispositivo no lo ven. «Exportar progreso» guarda una copia en un archivo JSON en tu dispositivo. Para borrarlo, borra los datos de este sitio en tu navegador. Mira [Cookies y almacenamiento](/es/cookies/).

## Lo que la web no hace

Ni cookies, ni analítica, ni seguimiento, ni scripts de terceros. Las fuentes las sirve el propio sitio.

## Alojamiento

**El alojamiento aún no está decidido.** Quien aloje el sitio puede conservar registros de acceso estándar (por ejemplo, la dirección IP, los archivos pedidos y el navegador). Esos registros pueden mostrar que alguien descargó la imagen Linux, pero nunca lo que escribió en ella. Esta sección se completará cuando se elija el proveedor.

- **Filtro contra copias automáticas:** el alojamiento ejecuta un filtro pequeño que rechaza los rastreadores de IA conocidos y algunas herramientas automáticas. Si un programa sigue un enlace oculto puesto para detectar robots, su dirección IP, su identificador de navegador y la hora quedan en el registro del alojamiento, y esa dirección se rechaza durante una hora.

## Alcance

Esta página cubre la web de shell-dojo. Los demás proyectos de kagebit tienen sus propias políticas.
