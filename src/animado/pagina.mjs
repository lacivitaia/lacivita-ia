// Página de un reel animado: canvas 3D de fondo y textos HTML encima. window.cuadro(t) dibuja un instante.
import { readFileSync } from 'node:fs';
import { FORMATOS, TEMAS, USUARIO } from '../marca.mjs';
import { css, cuerpo } from '../plantillas.mjs';

const leer = f => readFileSync(new URL(f, import.meta.url), 'utf8');
const palabras = h => h.replace(/<code>.*?<\/code>\S*|<br>|[^\s<]+/g, m => m === '<br>' ? m : `<s>${m}</s>`);

export function paginaAnimada(p) {
  const escenas = p.escenas.map(s => {
    const html = cuerpo({ ...s, px: s.px || (s.tipo === 'portada' ? 112 : 84) }, p.lenguaje);
    return `<div class="escena${s.codigo ? ' conCodigo' : ''}"><div class="marco"><div class="tira"><span>${TEMAS[p.tema].nombre}</span><span></span></div><div class="centro">${
      html.replace(/(<h1[^>]*>)(.*?)(<\/h1>)/s, (_, a, b, c) => a + palabras(b) + c)}</div></div></div>`;
  }).join('');
  return `<!doctype html><meta charset="utf-8"><style>${css(p.tema, FORMATOS.reel, 'reel')}
canvas{position:absolute;inset:0}.centro{justify-content:flex-start;padding-top:44px;gap:24px}
h1 s{text-decoration:none;display:inline-block}h1{line-height:1}p{font-size:44px;font-weight:600}
.conCodigo .centro{gap:40px}.usuario{position:absolute;left:90px;bottom:280px;font-size:34px;font-weight:600}
</style><canvas id="c" width="1080" height="1920"></canvas>${escenas}<div class="usuario">${USUARIO}</div>
<script>${leer('motor.js')}
${leer('escenas.js')}
${leer('escenas2.js')}
const DUR = ${JSON.stringify(p.escenas.map(s => s.segundos))}, INI = DUR.map((_, i) => DUR.slice(0, i).reduce((a, b) => a + b, 0)), TOTAL = DUR.reduce((a, b) => a + b);
let ahora = 0;
const T = { S: i => INI[i] ?? TOTAL, D: i => DUR[i] ?? 0, total: TOTAL, escena: t => Math.max(0, INI.findLastIndex(x => t >= x - 1e-6)) };
T.P = (i, a, b) => lim((ahora - T.S(i) - a) / (b - a));
const anim = ANIMACIONES[${JSON.stringify(p.animacion)}](T), motor = crearMotor(document.getElementById('c').getContext('2d'), ${JSON.stringify(TEMAS[p.tema].color)});
const els = [...document.querySelectorAll('.escena')], tecleo = (n, k) => Math.min(n / 45, DUR[k] * .4);
window.datos = { sonidos: anim.sonidos, total: TOTAL };
window.cuadro = t => {
  ahora = t; const e = T.escena(t);
  motor.baja = els[e].querySelector('.codigo') ? suave(lim((t - INI[e]) / .5)) : 0; // con código en pantalla, la escena se achica y baja
  motor.empezar(); anim.cuadro(motor, t); motor.terminar();
  els.forEach((el, k) => {
    el.style.visibility = k === e ? 'visible' : 'hidden'; if (k !== e) return;
    const u = t - INI[k] + (k ? 0 : 1), ws = el.querySelectorAll('h1 s'), p = el.querySelector('p'), c = el.querySelector('.codigo'); // la portada ya arranca escrita
    el.querySelector('.centro').style.opacity = k < els.length - 1 ? lim((INI[k] + DUR[k] - t) / .15) : 1;
    ws.forEach((w, i) => { const q = sale(lim((u - i * .05) / .3)); w.style.transform = 'translateY(' + (1 - q) * 46 + 'px)'; w.style.opacity = q; });
    if (p) p.style.opacity = lim((u - ws.length * .05 - .25) / .3);
    if (c) {
      const q = sale(lim(u / .45)), cs = c.querySelectorAll('.src i'), tip = tecleo(cs.length, k), vis = Math.floor(lim((u - .35) / tip) * cs.length), s = c.querySelector('.salida');
      c.style.transform = 'translateY(' + (1 - q) * 500 + 'px)'; c.style.opacity = lim(q * 2);
      cs.forEach((x, n) => x.style.opacity = n < vis ? 1 : 0);
      if (s) s.style.opacity = lim((u - tip - .6) / .2);
      if (p) p.style.opacity = lim((u - tip - .95) / .3);
    }
  });
};
els.forEach((el, k) => { const n = el.querySelectorAll('.src i').length; for (let i = 0; i < n; i += 2) window.datos.sonidos.push({ t: INI[k] + .35 + i / n * tecleo(n, k), tipo: 'tecla' }); });
</script>`;
}
