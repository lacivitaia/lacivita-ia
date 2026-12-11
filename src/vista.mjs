// Vista previa local del perfil, con todas las piezas. Solo escucha en esta computadora.
import http from 'node:http';
import { createReadStream, readFileSync, statSync } from 'node:fs';
import { leerPiezas, archivos } from './piezas.mjs';
import { esc } from './plantillas.mjs';
import { calendario } from './calendario.mjs';

function pagina() {
  const todas = leerPiezas().map(p => ({ id: p.id, formato: p.formato, estado: p.estado, texto: p.texto || '', archivos: archivos(p) }));
  const bio = readFileSync('perfil/perfil.md', 'utf8').replace(/\r/g, '').split('**Biografía**')[1].split('\n').filter(l => l.startsWith('    ')).map(l => l.trim());
  const nombre = readFileSync('perfil/perfil.md', 'utf8').match(/^ {4}(.+)$/m)[1];
  const feed = todas.filter(p => p.formato !== 'historia').reverse().sort((a, b) => (b.id.includes('presentacion')) - (a.id.includes('presentacion')));
  const historias = todas.filter(p => p.formato === 'historia');
  const mini = p => p.formato === 'reel' ? `<video src="/${p.archivos[0]}#t=1" muted preload="metadata"></video><span class="marca">▶ Reel</span>` : `<img src="/${p.archivos[0]}" alt="" loading="lazy"><span class="marca">${p.archivos.length} láminas</span>`;
  return `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Vista previa de @lacivita.ia</title><style>
*{box-sizing:border-box}body{margin:0;background:#0c1014;color:#f5f5f5;font:15px/1.45 "Segoe UI",sans-serif}
main{max-width:760px;margin:auto;padding:28px 16px 60px}header{display:flex;gap:28px;align-items:center}header img{width:120px;height:120px;border-radius:50%}
h1{font-size:21px;margin:0}header p{margin:4px 0 0}button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}button:focus-visible{outline:3px solid #ffd02e;outline-offset:2px}
.historias{display:flex;gap:18px;margin:30px 0;overflow-x:auto;padding:4px}.historias button{width:86px;flex:none;font-size:12px}.historias img{width:76px;height:76px;border-radius:50%;object-fit:cover;border:3px solid #0c1014;outline:2px solid #ffd02e;display:block;margin:2px auto 8px}
.feed{display:grid;grid-template-columns:repeat(3,1fr);gap:3px}.feed button{position:relative;aspect-ratio:3/4;overflow:hidden}.feed img,.feed video{width:100%;height:100%;object-fit:cover;display:block}
.marca{position:absolute;top:7px;right:7px;background:#000b;border-radius:5px;padding:2px 7px;font-size:12px}
dialog{border:0;padding:0;background:#15191e;color:inherit;border-radius:12px;width:min(900px,94vw);max-height:94vh;overflow:auto}dialog::backdrop{background:#000c}
.visor{display:flex;flex-wrap:wrap}.medio{flex:1 1 320px;background:#000;display:grid;place-items:center}.medio img,.medio video{max-width:100%;max-height:72vh;display:block}
.lado{flex:1 1 260px;padding:20px}.lado pre{white-space:pre-wrap;font:inherit;margin:14px 0 0}.id{color:#a8adb3;font-size:13px}
.barra{display:flex;gap:10px;align-items:center;margin-bottom:14px}.barra button{background:#2b3138;border-radius:8px;padding:8px 14px}.barra button:disabled{opacity:.35;cursor:default}.barra .x{margin-left:auto}
</style><main><header><img src="/perfil/foto.jpg" alt="Foto de perfil"><div><h1>lacivita.ia</h1><p>${esc(nombre)}</p><p>${bio.map(esc).join('<br>')}</p></div></header>
<div class="historias">${historias.map(p => `<button data-id="${p.id}"><img src="/${p.archivos[0]}" alt="">${esc(p.id.replace(/^\d+-(historia-)?/, ''))}</button>`).join('')}</div>
<div class="feed">${feed.map(p => `<button data-id="${p.id}" aria-label="${esc(p.id)}">${mini(p)}</button>`).join('')}</div></main>
<dialog><div class="visor"><div class="medio"></div><div class="lado"><div class="barra"><button class="ant">Anterior</button><span class="n"></span><button class="sig">Siguiente</button><button class="x">Cerrar</button></div><div class="id"></div><pre></pre></div></div></dialog>
<script>const P=${JSON.stringify(todas).replace(/</g, '\\u003c')},D=document.querySelector('dialog'),$=s=>D.querySelector(s);let p,i;
function ver(){const v=p.formato==='reel',m=document.createElement(v?'video':'img');m.src='/'+p.archivos[i];if(v){m.controls=true;m.autoplay=true}else m.alt=p.id+' '+(i+1);$('.medio').replaceChildren(m);$('.n').textContent=(i+1)+'/'+p.archivos.length;$('.ant').disabled=!i;$('.sig').disabled=i===p.archivos.length-1;$('.id').textContent=p.id+' · '+p.estado;$('pre').textContent=p.texto||'(las historias no llevan texto)'}
document.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{p=P.find(x=>x.id===b.dataset.id);i=0;ver();D.showModal()});
const mover=d=>{if(p.archivos[i+d]){i+=d;ver()}};$('.ant').onclick=()=>mover(-1);$('.sig').onclick=()=>mover(1);$('.x').onclick=()=>D.close();D.onclose=()=>D.open||$('.medio').replaceChildren();
D.onkeydown=e=>{if(e.target.tagName==='VIDEO')return;if(e.key==='ArrowRight')mover(1);if(e.key==='ArrowLeft')mover(-1)}</script></html>`;
}

http.createServer((q, r) => {
  const ruta = decodeURIComponent(new URL(q.url, 'http://x').pathname).slice(1);
  try {
    if (!ruta || ruta === 'calendario') { r.setHeader('Content-Type', 'text/html; charset=utf-8'); return r.end(ruta ? calendario() : pagina()); }
    if (!/^(salida|perfil)\/[\w/-]+\.(jpg|mp4)$/.test(ruta)) throw 0;
    const { size } = statSync(ruta), rango = q.headers.range?.match(/bytes=(\d+)-(\d*)/);
    const ini = rango ? +rango[1] : 0, fin = rango && rango[2] ? Math.min(+rango[2], size - 1) : size - 1;
    r.writeHead(rango ? 206 : 200, { 'Content-Type': ruta.endsWith('mp4') ? 'video/mp4' : 'image/jpeg', 'Content-Length': fin - ini + 1, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache', ...(rango && { 'Content-Range': `bytes ${ini}-${fin}/${size}` }) });
    createReadStream(ruta, { start: ini, end: fin }).pipe(r);
  } catch { r.writeHead(404); r.end('No encontrado'); }
}).listen(4173, '127.0.0.1', () => console.log('http://localhost:4173'));
