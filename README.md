# lacivita.ia

Genera y publica carruseles, historias y reels en Instagram con la API oficial.

    contenido/*.json  →  npm run verificar  →  npm run generar  →  npm run aprobar  →  GitHub publica

| Comando | Qué hace |
|---|---|
| `npm run verificar` | Ejecuta el código de cada lámina y lo compara con la salida que muestra |
| `npm run generar` | Crea imágenes y videos en `salida/` (`-- 005` para una sola pieza) |
| `npm run ver` | Abre una vista previa del perfil en http://localhost:4173 |
| `npm run aprobar -- 001 007` | Aprueba piezas y les asigna fecha (`-- todo` para todas, sin nada para listar) |
| `npm run publicar -- --prueba` | Muestra qué saldría ahora, sin publicar |
| `npm run token` | Comprueba el token de `.env` y cuándo vence. Con `-- --github` también lo guarda como secreto del repositorio |

## Quiz diario

Las piezas `contenido/quiz-*.json` no llevan fecha. Una vez aprobadas (`npm run aprobar -- quiz`), GitHub publica una por día en historias desde las 12. Primero salen las nuevas; cuando se terminan, vuelve la que hace más tiempo que no sale, con al menos 20 días entre repeticiones. Para sacar una de la rotación, poné su `estado` en `borrador`.

## Aprobación

Cada día sale un reel a las 10, un quiz a las 12 y un post a las 19.

Solo se publica lo que está en estado `aprobado`. Después de aprobar hay que subir los cambios a GitHub.

## Puesta en marcha (una sola vez)

1. **Cuenta profesional.** En la app de Instagram: Configuración → Tipo de cuenta → Cambiar a cuenta profesional.
2. **App de Meta.** En https://developers.facebook.com/apps, la app necesita el caso de uso "Administrar mensajes y contenido en Instagram", los permisos `instagram_basic` e `instagram_content_publish` y un portfolio comercial conectado. En "API setup with Unified login" creá la configuración (ahí se elige cuándo vence el token), agregá lacivita.ia como evaluador y generá el token.
3. **Token.** Copiá `.env.example` como `.env` y pegá el token en `IG_TOKEN`. No lo compartas ni lo pegues en un chat.
4. **GitHub.** `gh auth login`, crear un repositorio **público** (Instagram descarga las imágenes desde ahí) y subir esta carpeta. `.env` queda afuera.
5. **Secreto.** `npm run token -- --github`.

Los problemas que ya pasaron y cómo evitarlos están en `ERRORES.md`.

Si una pieza queda en `publicando`, algo se cortó a mitad de camino: fijate en Instagram si salió y cambiá el estado a mano.
