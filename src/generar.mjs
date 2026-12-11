// npm run generar [-- texto-del-id]
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import ffmpeg from '@ffmpeg-installer/ffmpeg';
import { FORMATOS } from './marca.mjs';
import { pagina, paginaReel } from './plantillas.mjs';
import { abrir, cargar } from './navegador.mjs';
import { leerPiezas } from './piezas.mjs';
import { paginaAnimada } from './animado/pagina.mjs';
import { pista } from './animado/sonido.mjs';

const FPS = 30, HZ = 44100;

function pistaTeclas(tiempos, dur) {
  const n = Math.ceil(dur * HZ), pcm = Buffer.alloc(44 + n * 2), x = new Float32Array(n);
  let semilla = 7; const azar = () => (semilla = semilla * 16807 % 2147483647) / 2147483647;
  for (const t of tiempos) {
    const ini = Math.floor(t * HZ), tono = 1400 + azar() * 900, vol = .10 + azar() * .06;
    for (let k = 0; k < HZ * .03 && ini + k < n; k++)
      x[ini + k] += vol * Math.exp(-k / (HZ * .005)) * ((azar() * 2 - 1) * .6 + Math.sin(2 * Math.PI * tono * k / HZ) * .4);
  }
  pcm.write('RIFF', 0); pcm.writeUInt32LE(36 + n * 2, 4); pcm.write('WAVEfmt ', 8); pcm.writeUInt32LE(16, 16);
  pcm.writeUInt16LE(1, 20); pcm.writeUInt16LE(1, 22); pcm.writeUInt32LE(HZ, 24); pcm.writeUInt32LE(HZ * 2, 28);
  pcm.writeUInt16LE(2, 32); pcm.writeUInt16LE(16, 34); pcm.write('data', 36); pcm.writeUInt32LE(n * 2, 40);
  x.forEach((v, i) => pcm.writeInt16LE(Math.max(-1, Math.min(1, v)) * 32767 | 0, 44 + i * 2));
  return pcm;
}

// crf 24: jsDelivr no sirve repositorios de más de 150 MB, y los videos quedan en el repositorio.
// Video a partir de los cuadros que llegan por stdin y la pista de sonido
function codificar(dir, dur) {
  return spawn(ffmpeg.path, ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', FPS, '-i', '-', '-i', `${dir}/teclas.wav`,
    '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-crf', '24', '-preset', 'slow', '-g', '60', '-flags', '+cgop',
    '-c:a', 'aac', '-b:a', '128k', '-ar', '44100', '-movflags', '+faststart', '-use_editlist', '0', '-t', dur, `${dir}/reel.mp4`].map(String), { stdio: ['pipe', 'inherit', 'inherit'] });
}

// Reel animado: la página sabe dibujarse en cualquier instante
async function reelAnimado(nav, p, dir) {
  const pag = await cargar(nav, paginaAnimada(p), FORMATOS.reel);
  await pag.evaluate(() => document.fonts.ready);
  const { sonidos, total } = await pag.evaluate(() => window.datos);
  writeFileSync(`${dir}/teclas.wav`, pista(sonidos, total));
  const ff = codificar(dir, total), fin = once(ff, 'close');
  for (let f = 0; f < Math.round(total * FPS); f++) {
    await pag.evaluate(t => window.cuadro(t), f / FPS);
    if (!ff.stdin.write(await pag.screenshot({ type: 'jpeg', quality: 95 }))) await once(ff.stdin, 'drain');
  }
  ff.stdin.end();
  const [cod] = await fin; if (cod) throw new Error('ffmpeg falló: ' + cod);
  await pag.close();
}

async function reel(nav, p, dir) {
  const pag = await cargar(nav, paginaReel(p), FORMATOS.reel);
  const largos = await pag.evaluate(() => [...document.querySelectorAll('.escena')].map(e => e.querySelectorAll('.src i').length));
  let t0 = 0; const clicks = [];
  const esc = p.escenas.map((s, i) => {
    const e = { ini: t0, fin: t0 + s.segundos, n: largos[i], tipeo: largos[i] && !s.sinTipeo ? Math.min(largos[i] / 28, s.segundos * .6) : 0 };
    if (e.tipeo) for (let k = 0; k < e.n; k += 2) clicks.push(e.ini + k / e.n * e.tipeo);
    t0 = e.fin; return e;
  });
  writeFileSync(`${dir}/teclas.wav`, pistaTeclas(clicks, t0));
  const ff = codificar(dir, t0);
  const fin = once(ff, 'close');
  let previo = '', img;
  for (let f = 0; f < Math.round(t0 * FPS); f++) {
    const t = f / FPS, i = esc.findIndex(e => t < e.fin), e = esc[i], u = t - e.ini;
    const vis = e.tipeo ? Math.min(e.n, Math.floor(u / e.tipeo * e.n)) : e.n;
    const salida = !e.tipeo || u > e.tipeo + .5, entra = Math.min(1, u / .25), clave = [i, vis, salida, entra.toFixed(3)].join();
    if (clave !== previo) {
      await pag.evaluate((i, vis, salida, entra) => document.querySelectorAll('.escena').forEach((el, k) => {
        el.style.visibility = k === i ? 'visible' : 'hidden';
        if (k !== i) return;
        const q = 1 - (1 - entra) ** 3;
        el.querySelector('.centro').style.transform = `translateX(${(1 - q) * (i ? 90 : 0)}px)`;
        el.querySelectorAll('.src i').forEach((c, n) => c.style.opacity = n < vis ? 1 : 0);
        el.querySelectorAll('.salida,p').forEach(s => s.style.opacity = salida ? 1 : 0);
      }), i, vis, salida, entra);
      img = await pag.screenshot({ type: 'jpeg', quality: 95 });
      previo = clave;
    }
    if (!ff.stdin.write(img)) await once(ff.stdin, 'drain');
  }
  ff.stdin.end();
  const [cod] = await fin; if (cod) throw new Error('ffmpeg falló: ' + cod);
  await pag.close();
}

const nav = await abrir();
let errores = 0;
for (const p of leerPiezas(process.argv[2])) try {
  const dir = `salida/${p.id}`; mkdirSync(dir, { recursive: true });
  if (p.formato === 'reel') { await (p.animacion ? reelAnimado : reel)(nav, p, dir); rmSync(`${dir}/teclas.wav`); }
  else for (let i = 0; i < p.laminas.length; i++) {
    const pag = await cargar(nav, pagina(p, i), FORMATOS[p.formato]);
    if (await pag.$('canvas')) await pag.waitForFunction('window.listo', { timeout: 10000 });
    await pag.screenshot({ path: `${dir}/${i + 1}.jpg`, type: 'jpeg', quality: 93 });
    await pag.close();
  }
  console.log('ok  ', p.id);
} catch (e) { errores++; console.error('MAL ', p.id, e.message); }
await nav.close();
process.exit(errores ? 1 : 0);
