# shell-dojo: revisión de README (BORRADOR)

Base revisada: rama `main` en la etiqueta `v0.3.0`. Fecha: 2026-12-04. Los README no se han modificado. No se han ejecutado tests ni comandos del proyecto: se ha contrastado texto contra ficheros, git y documentos del repo. Enlaces externos: no comprobados (sin red).

## Comprobado
- 15 retos en `challenges/`: coincide.
- Imagen de 8,6 MB y Linux 7.1.x: coincide con CHANGELOG e `image/README.md`.
- Enlaces relativos: ninguno roto. EN y ES equivalentes.

## Problemas y cambios propuestos
1. **GRAVE: afirmación de seguridad falsa.** «Writing a challenge» dice que `setup` «runs as root». Desde 0.2.0 se ejecuta como `dojo`.
   - EN: `and a setup shell script that runs as the unprivileged user dojo in the guest and only touches /home/dojo/tatami.`
   - ES: `y un script setup que se ejecuta en el invitado como el usuario sin privilegios dojo y solo toca /home/dojo/tatami.`
2. **Tests infradescritos:** el e2e ya no resuelve solo el reto 1; también resuelve todos y prueba el endurecimiento.
   - EN: `npx playwright test (boots the real image, solves the challenges, checks hardening, axe and the production CSP).`
   - ES: `npx playwright test (arranca la imagen real, resuelve los retos, comprueba el endurecimiento, axe y la CSP de producción).`
3. **Falta línea de estado.** EN: `Status: v0.3.0. Not publicly deployed.` ES: `Estado: v0.3.0. Sin despliegue público.`
4. **GPL:** «source is published next to the image when the site goes public» es una promesa pendiente, no un hecho. No publicar sin cumplirla.
5. **`image/build.sh legal`** tarda «1-2 h»: cifra no verificada en esta revisión.
