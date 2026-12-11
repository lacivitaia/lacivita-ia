# Errores que ya pasaron

Leer antes de tocar `src/publicar.mjs`, el workflow de GitHub o el peso de los archivos. Anotar acá los nuevos.

## jsDelivr rechaza versiones de más de 50 MB (11/12/2026)

- **Qué pasó:** al sumar los reels en 3D el repositorio llegó a 104 MB. jsDelivr, de donde Instagram descarga los archivos, respondió 403 "Package size exceeded the configured limit of 50 MB". Se detectó antes de publicar, pero el post de ese día y el quiz del siguiente habrían fallado.
- **Por qué no se vio antes:** se tomó como límite 150 MB, que es el de npm; para GitHub es 50 MB en total y 20 MB por archivo. Además falla de a ratos: unos archivos dan 200 y otros 403, así que probar tres o cuatro no alcanza.
- **Cómo quedó:** el workflow arma en cada corrida una versión solo con lo que sale en ese momento (rama `media`) y publica desde ahí. El tamaño total del repositorio ya no importa.
- **Para que no se repita:**
  - No volver a apuntar `MEDIA_URL` a `main`.
  - `npm run verificar` falla si un archivo pesa más de 15 MB (salen hasta dos piezas y un quiz por corrida).
  - Después de cambiar cómo se publica o el peso de los videos, probar en GitHub sin publicar: `gh workflow run publicar.yml -f probar=048`. Comprueba todos los archivos de esa pieza.

## GitHub se saltea corridas programadas (11/12/2026)

- **Qué pasó:** con un intento por hora, la tarea corría cada dos horas y las piezas podían salir muy tarde.
- **Cómo quedó:** tres intentos por hora (`7,27,47`). Si no hay nada pendiente, no hace nada. Puede seguir habiendo algo de demora.
