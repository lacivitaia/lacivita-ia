import { readFileSync } from 'node:fs';
import { TINTA, BLANCO, TEMAS, USUARIO, FORMATOS } from './marca.mjs';

export const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// `código` en línea y saltos de línea dentro de los textos
const rico = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\n/g, '<br>');

const CLAVES = {
  python: 'def return if elif else for while in is not and or import from as class with try except lambda None True False print yield pass',
  java: 'public private static final class void int long boolean new return if else for while import String Integer var true false null',
  cpp: 'int double float long unsigned signed char bool const auto void return if else for while include using namespace struct class template sizeof true false nullptr size_t',
  sql: 'SELECT FROM WHERE NOT IN IS NULL AND OR JOIN LEFT ON GROUP BY ORDER INSERT INTO VALUES CREATE TABLE EXISTS AS COUNT SUM CONFLICT DO UPDATE SET PRIMARY KEY CASE WHEN THEN ELSE END UNION INT',
};

function tokens(codigo, lenguaje) {
  const com = lenguaje === 'python' ? '#[^\\n]*' : lenguaje === 'sql' ? '--[^\\n]*' : '//[^\\n]*';
  const claves = new Set((CLAVES[lenguaje] || '').split(' '));
  const re = new RegExp(`(${com})|("[^"\\n]*"|'[^'\\n]*')|(\\b\\d[\\d._]*\\b)|([A-Za-z_]\\w*)|([\\s\\S])`, 'g');
  return [...codigo.matchAll(re)].map(m => [m[0], m[1] ? 'com' : m[2] ? 'str' : m[3] ? 'num' : m[4] && claves.has(m[4]) ? 'kw' : '']);
}
// Cada carácter va en su propio <i>: el reel los muestra de a uno sin mover el texto.
const resaltar = (c, l) => tokens(c, l).map(([t, k]) => `<b class="${k}">${[...t].map(x => x === '\n' ? '<i>\n</i>' : `<i>${esc(x)}</i>`).join('')}</b>`).join('');

function bloqueCodigo(s, lenguaje) {
  const largo = Math.max(...s.codigo.split('\n').map(x => x.length), ...(s.salida || '').split('\n').map(x => x.length + 2));
  const px = Math.min(46, Math.floor(816 / (largo * 0.6)));
  if (px < 28) throw new Error(`Código demasiado ancho (${largo} caracteres, máximo 48): ${s.codigo.slice(0, 60)}`);
  return `<div class="codigo" style="font-size:${px}px"><pre class="src">${resaltar(s.codigo, s.lenguaje || lenguaje)}</pre>${
    s.salida ? `<pre class="salida">${esc(s.salida)}</pre>` : ''}</div>`;
}

function barras(s) {
  const max = 1; // siempre de 0 a 100%, para poder comparar entre láminas
  return `<div class="barras">${s.filas.map(f => `<div class="fila"><span>${esc(f.nombre)}</span><div class="pista"><div style="width:${f.valor / max * 100}%"></div></div><span class="val">${esc(f.texto)}</span></div>`).join('')}</div>`;
}

// Lista numerada (roadmaps) y tabla de equivalencias
const pasos = s => `<div class="pasos">${s.pasos.map((x, i) => `<div><b>${(s.desde || 1) + i}</b><span><strong>${rico(x.titulo)}</strong>${x.detalle ? `<em>${rico(x.detalle)}</em>` : ''}</span></div>`).join('')}</div>`;
const tabla = s => `<table>${s.tabla.map((f, i) => `<tr>${f.map(c => i ? `<td>${rico(c)}</td>` : `<th>${rico(c)}</th>`).join('')}</tr>`).join('')}</table>`;

export function cuerpo(s, lenguaje) {
  const t = s.titulo || '';
  const px = s.px || (s.tipo === 'portada' ? (t.length < 28 ? 168 : t.length < 48 ? 138 : 112) : t.length < 34 ? 92 : 74);
  return `${t ? `<h1 style="font-size:${px}px">${rico(t)}</h1>` : ''}${s.codigo ? bloqueCodigo(s, lenguaje) : ''}${s.filas ? barras(s) : ''}${s.pasos ? pasos(s) : ''}${s.tabla ? tabla(s) : ''}${
    s.texto ? `<p>${rico(s.texto)}</p>` : ''}${s.opciones ? `<ol>${s.opciones.map(o => `<li>${rico(o)}</li>`).join('')}</ol>` : ''}`;
}

export const css = (tema, [w, h], formato) => `
*{box-sizing:border-box;margin:0;padding:0}
body{width:${w}px;height:${h}px;background:${TEMAS[tema].color};color:${TINTA};font-family:Bahnschrift,sans-serif;overflow:hidden;position:relative}
.marco{position:absolute;inset:0;display:flex;flex-direction:column;padding:${formato === 'post' ? '84px 90px' : '250px 90px 350px'}}
.tira{display:flex;justify-content:space-between;font-size:34px;font-weight:600}
.centro{flex:1;display:flex;flex-direction:column;justify-content:center;gap:48px;min-height:0}
h1{font-weight:700;font-stretch:75%;line-height:.98;letter-spacing:-.015em;text-wrap:balance}
p{font-size:46px;line-height:1.32;text-wrap:pretty}
h1 code,p code,li code{font-family:'Cascadia Code',monospace;font-size:.84em;background:rgba(18,18,18,.12);padding:0 .18em;border-radius:8px;font-stretch:100%;letter-spacing:-.03em;white-space:nowrap}
.codigo{background:${TINTA};color:${BLANCO};border-radius:20px;padding:44px 42px;font-family:'Cascadia Code',monospace;line-height:1.5;font-variant-ligatures:none}
.codigo pre{font:inherit;white-space:pre}.codigo b,.codigo i{font-weight:400;font-style:normal}
.com{color:#9A9A9A}.kw{color:${TEMAS[tema].color}}.str{color:#B8F2A0}.num{color:#FFC48A}
.salida{margin-top:30px;padding-top:28px;border-top:2px solid #444;color:${BLANCO}}
ol{list-style:none;display:grid;gap:22px;counter-reset:o}
li{counter-increment:o;font-size:46px;border:5px solid ${TINTA};border-radius:20px;padding:26px 34px}
li::before{content:counter(o,upper-alpha);font-weight:700;margin-right:26px}
.barras{display:grid;gap:22px}.fila{display:grid;grid-template-columns:230px 1fr 130px;gap:24px;align-items:center;font-size:42px}
.pista{height:64px}.pista div{height:100%;min-width:5px;background:${TINTA};border-radius:0 10px 10px 0}.val{font-variant-numeric:tabular-nums;font-weight:600}
.pasos{display:grid;gap:34px}.pasos div{display:grid;grid-template-columns:84px 1fr;gap:30px;align-items:start}.pasos b{width:84px;height:84px;border-radius:50%;background:${TINTA};color:${TEMAS[tema].color};display:grid;place-items:center;font-size:46px}
.pasos strong{display:block;font-size:52px;line-height:1.15}.pasos em{display:block;font-style:normal;font-size:40px;line-height:1.3;margin-top:6px}
table{border-collapse:collapse;width:100%;font-size:40px;line-height:1.2}th{font-size:34px;text-align:left;padding:0 36px 18px 0}td{border-top:4px solid ${TINTA};padding:26px 36px 26px 0;vertical-align:top}td:first-child{font-weight:600}th:last-child,td:last-child{padding-right:0}
.escena{position:absolute;inset:0}`;

const tira = (tema, derecha) => `<div class="tira"><span>${TEMAS[tema].nombre}</span><span>${derecha}</span></div>`;
const pie = (izq, der = '') => `<div class="tira"><span>${izq}</span><span>${der}</span></div>`;

// Portada de post con escena 3D abajo (src/animado/portadas.js). El título usa el tamaño más grande que entre en su espacio.
const leer = f => readFileSync(new URL(f, import.meta.url), 'utf8');
function portadaDibujada(pieza, s, [w, h]) {
  return `<!doctype html><meta charset="utf-8"><style>${css(pieza.tema, [w, h], 'post')}
canvas{position:absolute;inset:0}.centro{justify-content:flex-start;padding-top:50px}h1{line-height:.94}</style><canvas width="${w}" height="${h}"></canvas><div class="marco">${
    tira(pieza.tema, `1/${pieza.laminas.length}`)}<div class="centro"><h1${s.titulo.includes('\n') ? ' style="white-space:nowrap"' : ''}>${rico(s.titulo)}</h1></div>${pie(USUARIO, 'Swipe')}</div><script>
${leer('animado/motor.js')}
${leer('animado/portadas.js')}
const ctx = document.querySelector('canvas').getContext('2d'), m = crearMotor(ctx, '${TEMAS[pieza.tema].color}'), h1 = document.querySelector('h1');
ctx.translate(0, -SUBE); m.empezar(); DIBUJOS['${s.dibujo}'](m); m.terminar();
for (let px = 190; px > 90; px -= 4) { h1.style.fontSize = px + 'px'; if (h1.offsetHeight <= 430 && h1.scrollWidth <= h1.clientWidth) break; }
window.listo = 1;
</script>`;
}

export function pagina(pieza, i) {
  const l = pieza.laminas, tam = FORMATOS[pieza.formato], s = l[i];
  if (pieza.serie === 'quiz') return paginaQuiz(pieza, i);
  if (s.dibujo) return portadaDibujada(pieza, s, tam);
  return `<!doctype html><meta charset="utf-8"><style>${css(pieza.tema, tam, pieza.formato)}</style><div class="marco">${
    tira(pieza.tema, l.length > 1 ? `${i + 1}/${l.length}` : '')}<div class="centro">${cuerpo(s, pieza.lenguaje)}</div>${
    pie(USUARIO, l.length > 1 && i < l.length - 1 ? (pieza.formato === 'historia' ? 'Tap for the answer' : 'Swipe') : '')}</div>`;
}

// Quiz en 3D: las opciones son bloques. En la respuesta, el correcto se adelanta con la bola encima y los otros quedan vacíos.
export function paginaQuiz(pieza, i) {
  const [q, r] = pieza.laminas, s = i ? r : q, buena = 'ABCD'.indexOf(r.titulo[0]), tam = FORMATOS.historia;
  const opciones = `<ol class="bloques">${q.opciones.map((o, k) => `<li class="${!i ? '' : k === buena ? 'buena' : 'mala'}"><span>${rico(o)}</span></li>`).join('')}</ol>`;
  const titulo = i ? r.titulo.replace(/^[A-D]\. /, '') : q.titulo, px = titulo.length < 26 ? 124 : titulo.length < 34 ? 108 : 94;
  // La respuesta no repite el código de la pregunta: la salida ya está en el bloque correcto.
  const bloque = s.codigo && !(i && s.codigo === q.codigo) ? bloqueCodigo(s, pieza.lenguaje) : '', texto = s.texto ? `<p>${rico(s.texto)}</p>` : '';
  return `<!doctype html><meta charset="utf-8"><style>${css(pieza.tema, tam, 'historia')}
canvas{position:absolute;inset:0}.centro{gap:40px}.codigo{padding:36px 40px}p{font-size:${i ? 52 : 44}px}.bloques{gap:40px;margin:${i ? 110 : 40}px 34px 0 0}
.bloques li{border:0;border-radius:0;padding:24px 34px;color:${BLANCO};font-weight:600}.buena{transform:translateX(34px)}.bloques .buena{color:${TINTA}}.bloques .mala{color:${TINTA}}
</style><canvas width="1080" height="1920"></canvas><div class="marco">${pie('Daily quiz', TEMAS[pieza.tema].nombre)}<div class="centro"><h1 style="font-size:${px}px">${rico(titulo)}</h1>${bloque + texto + opciones}</div>${pie(USUARIO, i ? 'Got it right? Reply' : 'Tap for the answer')}</div><script>
${leer('animado/motor.js')}
document.fonts.ready.then(() => {
  const ctx = document.querySelector('canvas').getContext('2d'), m = crearMotor(ctx, '${TEMAS[pieza.tema].color}');
  Object.assign(m.cam, { giro: .5, alto: .42, dist: 22, cy: 1250 }); m.empezar(); m.terminar();
  const cara = (pts, c, raya) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.closePath(); if (c) { ctx.fillStyle = c; ctx.fill(); } ctx.setLineDash(raya || []); ctx.strokeStyle = '${TINTA}'; ctx.lineWidth = raya ? 4 : 3; ctx.lineJoin = 'round'; ctx.stroke(); ctx.setLineDash([]); };
  const bola = (x, y, R) => { const g = ctx.createRadialGradient(x - R * .35, y - R * .4, R * .1, x, y, R * 1.05); g.addColorStop(0, '#F6C6C4'); g.addColorStop(.45, ROJO); g.addColorStop(1, '#98261F'); ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = TINTA; ctx.lineWidth = 3; ctx.stroke(); };
  const lis = [...document.querySelectorAll('.bloques li')], E = 34; // E: profundidad del bloque
  lis.toReversed().forEach(li => {
    const b = li.getBoundingClientRect(), x = b.left, y = b.top, X = b.right, Y = b.bottom, mala = li.className === 'mala', buena = li.className === 'buena';
    if (!mala) { ctx.save(); ctx.filter = 'blur(12px)'; ctx.globalAlpha = .25; ctx.fillStyle = TINTA; ctx.fillRect(x + 26, y + 16, X - x + 20, Y - y + 8); ctx.restore(); }
    const frente = [[x, y], [X, y], [X, Y], [x, Y]], arriba = [[x, y], [x + E, y - E], [X + E, y - E], [X, y]], lado = [[X, y], [X + E, y - E], [X + E, Y - E], [X, Y]];
    if (mala) { cara(arriba, null, [12, 12]); cara(lado, null, [12, 12]); cara(frente, null, [12, 12]); }
    else { cara(arriba, buena ? '#FFFFFF' : '#3A3A3A'); cara(lado, buena ? '#BDBDBD' : '#060606'); cara(frente, buena ? '#FFFFFF' : '#1B1B1B'); }
  });
  const en = document.querySelector('.buena')?.getBoundingClientRect();
  if (en) bola(en.right - 90, en.top - E / 2 - 44, 46); // en la pregunta no hay bola: parecería marcar una opción
  window.listo = 1;
});
</script>`;
}

export function paginaReel(pieza) {
  return `<!doctype html><meta charset="utf-8"><style>${css(pieza.tema, FORMATOS.reel, 'reel')}</style>${pieza.escenas.map(s =>
    `<div class="escena"><div class="marco">${tira(pieza.tema, '')}<div class="centro">${cuerpo(s, pieza.lenguaje)}</div>${pie(USUARIO)}</div></div>`).join('')}`;
}
