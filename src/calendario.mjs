// Página /calendario de la vista previa: lo que falta publicar, día por día, para revisarlo y aprobarlo.
import { existsSync } from 'node:fs';
import { leerPiezas, archivos } from './piezas.mjs';
import { esc } from './plantillas.mjs';

const ZONA = 'America/Argentina/Buenos_Aires';
const fecha = (d, o) => new Intl.DateTimeFormat('es-AR', { timeZone: ZONA, ...o }).format(d);
const ESTADO = { aprobado: 'Aprobado', borrador: 'Falta aprobar' };

export function calendario() {
  const todas = leerPiezas().map(p => ({ ...p, archivos: archivos(p) }));
  const pend = todas.filter(p => p.publicar && ESTADO[p.estado] && p.serie !== 'quiz').sort((a, b) => Date.parse(a.publicar) - Date.parse(b.publicar));
  const dias = Map.groupBy(pend, p => fecha(new Date(p.publicar), { weekday: 'long', day: 'numeric', month: 'long' }));
  const quiz = todas.filter(p => p.serie === 'quiz'), faltan = pend.filter(p => p.estado === 'borrador').length;
  const medio = p => p.formato === 'reel'
    ? existsSync(p.archivos[0]) ? `<video src="/${p.archivos[0]}#t=1.5" controls preload="metadata" playsinline></video>` : '<p class="falta">Video en preparación</p>'
    : `<div class="tira" tabindex="0" aria-label="Láminas de ${esc(p.id)}">${p.archivos.map((a, i) => `<img src="/${a}" loading="lazy" alt="Lámina ${i + 1}">`).join('')}</div>`;
  const ficha = p => `<article class="${p.formato}"><h3><b>${p.id.slice(0, 3)}</b> ${p.formato === 'reel' ? 'Reel' : `Post de ${p.archivos.length} láminas`} a las ${fecha(new Date(p.publicar), { hour: '2-digit', minute: '2-digit', hour12: false })}<span class="${p.estado}">${ESTADO[p.estado]}</span></h3>${medio(p)}<details><summary>Texto de la publicación</summary><pre>${esc(p.texto || '')}</pre></details></article>`;
  return `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Calendario de @lacivita.ia</title><style>
*{box-sizing:border-box}body{margin:0;background:#f4f4f2;color:#121212;font:16px/1.45 Bahnschrift,"Segoe UI",sans-serif}main{max-width:1080px;margin:auto;padding:32px 20px 80px}
h1{font-size:34px;line-height:1.1;margin:0 0 8px}h2{font-size:22px;margin:44px 0 14px;padding-top:14px;border-top:3px solid #121212}h2::first-letter{text-transform:uppercase}h3{font-size:16px;font-weight:400;margin:0 0 10px;display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.dia{display:grid;grid-template-columns:270px minmax(0,1fr);gap:28px;align-items:start}article{min-width:0}video{width:100%;aspect-ratio:9/16;display:block;border-radius:10px;background:#121212}
.tira{display:flex;gap:8px;overflow-x:auto;scroll-snap-type:x proximity;padding-bottom:10px}.tira img{height:430px;aspect-ratio:4/5;border-radius:8px;scroll-snap-align:start;flex:none}
h3 span{font-size:13px;padding:2px 9px;border-radius:6px;margin-left:auto}.borrador{background:#FFD02E}.aprobado{background:#d9eadf}
details{margin-top:10px}summary{cursor:pointer}pre{white-space:pre-wrap;font:inherit;margin:8px 0 0}.falta{aspect-ratio:9/16;display:grid;place-items:center;background:#ddd;border-radius:10px;margin:0}
.quiz{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:18px}.quiz div{display:flex;gap:4px}.quiz img{width:calc(50% - 2px);aspect-ratio:9/16;border-radius:6px}.quiz p{margin:4px 0 0;font-size:14px}
@media(max-width:720px){.dia{grid-template-columns:1fr}video{max-width:270px}.tira img{height:340px}}
</style><main><h1>Lo que falta publicar</h1><p>${pend.length} publicaciones, de las que ${faltan} esperan tu aprobación. Para pedir un cambio, decime el número.</p>
${[...dias].map(([d, ps]) => `<h2>${d}</h2><section class="dia">${ps.map(ficha).join('')}</section>`).join('')}
<h2>Quiz diario en historias</h2><p>Estos ${quiz.length} ya estaban aprobados, pero 20 tienen título nuevo. Sale uno por día desde las 12.</p><section class="quiz">${quiz.map(p => `<article><div>${p.archivos.map((a, i) => `<img src="/${a}" loading="lazy" alt="${i ? 'Respuesta' : 'Pregunta'}">`).join('')}</div><p>${esc(p.id)}</p></article>`).join('')}</section></main>
<script>const V=[...document.querySelectorAll('video')];V.forEach(v=>v.onplay=()=>V.forEach(o=>o!==v&&o.pause()))</script></html>`;
}
