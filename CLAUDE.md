# Contenido para @lacivita.ia

Leé `README.md` y dos o tres archivos de `contenido/` antes de crear piezas nuevas.

- Antes de tocar la publicación, el workflow o el peso de los archivos, leé `ERRORES.md`. Anotá ahí los errores nuevos.
- Una pieza = un JSON `contenido/NNN-tema-idea.json`, con número correlativo, `"estado": "borrador"` y `"publicar": null`.
- Nunca apruebes ni publiques: eso lo decide la persona.
- `formato`: `post` (carrusel, hasta 20 láminas; mejor 4 a 6), `historia` o `reel` (usa `escenas` con `segundos`; 15 a 30 s en total).
- `tema`: python, java, cpp, ml, llm, ia, data, cloud. `lenguaje`: python, java, cpp, sql.
- Campos de lámina: `tipo: "portada"`, `titulo`, `texto`, `codigo`, `salida`, `previo` (código oculto que corre antes), `filas` (barras, `valor` de 0 a 1), `opciones`, `pasos` (lista numerada de `titulo` y `detalle`; `desde` para seguir la numeración), `tabla` (la primera fila es el encabezado).
- Quiz diario: `contenido/quiz-NN-tema-idea.json`, `"formato": "historia"`, `"serie": "quiz"` y dos láminas: pregunta con `opciones` y respuesta con título `B. ...`. La opción correcta tiene que ser igual a la `salida`; repartí las correctas entre A, B y C.
- Código de hasta 48 caracteres por línea. Java y C++ corren dentro de `main`.
- Todo `codigo` lleva su `salida` real. `npm run verificar` tiene que pasar, y después `npm run generar`.
- Mirá las imágenes generadas antes de dar algo por terminado.
- Todo lo público va en inglés: láminas, reels, textos, hashtags y nombres de variables. Inglés simple, una idea por pieza, título que plantee algo concreto. Sin emojis, sin exageraciones, sin "did you know?".
- No inventes datos, noticias, benchmarks ni fuentes. Si una afirmación no se puede ejecutar o comprobar en documentación oficial, no va. Los ejemplos con números inventados se aclaran como ejemplo.
- No menciones en las piezas ni en los textos que el contenido se hace con IA. Tampoco afirmes lo contrario.
- Temas: Java, Python, C/C++, SQL; LLMs, machine learning, agentes de IA, RAG, prompts; data science, data engineering, analytics, estadística y visualización; cloud (AWS, Azure) y roadmaps de estudio. Los agentes usan el tema `ia`; RAG y prompts, `llm`; SQL y todo lo de datos, `data`.
- No repitas ideas ya publicadas.
