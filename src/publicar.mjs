// Publica lo que esté "aprobado" y cuya fecha "publicar" ya pasó.
//   npm run publicar -- --prueba     muestra qué haría, sin llamar a Instagram
//   npm run publicar -- --archivos   lista los archivos que hacen falta ahora
//   PROBAR=048                       comprueba que esa pieza se pueda descargar y que Instagram la acepte; no publica
// Variables: IG_TOKEN, MEDIA_URL (base pública donde están los archivos de salida/)
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { leerPiezas, archivos } from './piezas.mjs';
import { quizDeHoy } from './quiz.mjs';

if (existsSync('.env')) process.loadEnvFile('.env');
const prueba = process.argv.includes('--prueba');
const API = process.env.IG_API || 'https://graph.facebook.com/v27.0', TOKEN = process.env.IG_TOKEN, BASE = process.env.MEDIA_URL?.replace(/\/$/, '');
const CUENTA = 'lacivita.ia';
const PAUSA = Number(process.env.IG_PAUSA_MS || 15000), MAX_POR_VEZ = Number(process.env.IG_MAX || 2);
const dormir = ms => new Promise(r => setTimeout(r, ms));

const todas = leerPiezas();
// Si una pieza lleva más de 2 horas atrasada (Instagram caído, acceso bloqueado), esa y las siguientes del mismo formato
// se corren los días que hagan falta. Así no sale todo junto cuando vuelve, y cada una mantiene su horario.
const DIA = 864e5, TOLERANCIA = 2 * 36e5;
if (!prueba && !process.env.PROBAR) for (const formato of ['post', 'reel']) {
  const cola = todas.filter(p => p.serie !== 'quiz' && p.formato === formato && p.estado === 'aprobado' && !Number.isNaN(Date.parse(p.publicar)))
    .sort((a, b) => Date.parse(a.publicar) - Date.parse(b.publicar));
  const atraso = cola.length ? Date.now() - TOLERANCIA - Date.parse(cola[0].publicar) : 0;
  if (atraso <= 0) continue;
  const dias = Math.ceil(atraso / DIA);
  for (const p of cola) {
    p.publicar = new Date(Date.parse(p.publicar) + dias * DIA).toISOString();
    const f = `contenido/${p.id}.json`;
    writeFileSync(f, JSON.stringify({ ...JSON.parse(readFileSync(f, 'utf8')), publicar: p.publicar }, null, 2) + '\n');
  }
  console.log(`Atraso: ${cola.length} piezas (${formato}) corridas ${dias} día(s). La próxima sale el ${cola[0].publicar}`);
}
for (const p of todas) if (p.estado === 'publicando') console.error(`REVISAR ${p.id}: quedó a medias. Mirá en Instagram si salió y poné "publicado" o "aprobado".`);
for (const p of todas) if (p.serie !== 'quiz' && p.estado === 'aprobado' && Number.isNaN(Date.parse(p.publicar))) console.error(`REVISAR ${p.id}: aprobada pero sin fecha válida en "publicar".`);
const probar = process.env.PROBAR;
const listas = probar ? todas.filter(p => p.id.startsWith(probar)) : todas.filter(p => p.serie !== 'quiz' && p.estado === 'aprobado' && Date.parse(p.publicar) <= Date.now())
  .sort((a, b) => Date.parse(a.publicar) - Date.parse(b.publicar)).slice(0, MAX_POR_VEZ);
const quiz = quizDeHoy(todas);
if (quiz && !probar) listas.unshift(quiz);
if (process.argv.includes('--archivos')) { for (const p of listas) for (const a of archivos(p)) console.log(a); process.exit(0); }
if (!listas.length) { console.log('Nada para publicar.'); process.exit(0); }
if (prueba) { for (const p of listas) console.log('Publicaría', p.id, archivos(p)); process.exit(0); }
if (probar) {
  let mal = 0;
  for (const a of listas.flatMap(archivos)) { const r = await fetch(`${BASE}/${a}`); console.log(r.status, r.headers.get('content-type'), (await r.arrayBuffer()).byteLength, a); if (!r.ok) mal = 1; }
  if (mal || !TOKEN) process.exit(mal);
}
if (!TOKEN || !BASE) { console.error('Faltan IG_TOKEN o MEDIA_URL'); process.exit(1); }

async function api(metodo, ruta, datos = {}) {
  const q = new URLSearchParams(datos), get = metodo === 'GET';
  const r = await fetch(`${API}/${ruta}${get && q.size ? '?' + q : ''}`, { method: metodo, headers: { Authorization: `Bearer ${TOKEN}` }, body: get ? undefined : q });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error(`Instagram ${r.status}: ${j.error?.message || 'sin detalle'}`);
  return j;
}
async function esperar(id) {
  for (let i = 0; i < 40; i++) {
    const { status_code } = await api('GET', id, { fields: 'status_code' });
    if (status_code === 'FINISHED') return id;
    if (status_code === 'ERROR' || status_code === 'EXPIRED') throw new Error(`Instagram rechazó el archivo (${status_code})`);
    await dormir(PAUSA);
  }
  throw new Error('Instagram tardó demasiado en procesar el archivo');
}
const guardar = (p, cambios) => {
  const f = `contenido/${p.id}.json`;
  writeFileSync(f, JSON.stringify({ ...JSON.parse(readFileSync(f, 'utf8')), ...cambios }, null, 2) + '\n');
};

let fallas = 0;
const yo = (await api('GET', 'me/assigned_instagram_accounts', { fields: 'id,username' })).data?.find(c => c.username === CUENTA);
if (!yo) throw new Error(`El token no tiene acceso a @${CUENTA}`);
for (const p of listas) {
  let enviado = 0;
  try {
    const urls = archivos(p).map(a => `${BASE}/${a}`), crear = async d => esperar((await api('POST', `${yo.id}/media`, d)).id);
    for (const u of urls) { const r = await fetch(u, { method: 'HEAD' }); if (!r.ok) throw new Error(`No se puede abrir ${u} (${r.status})`); }
    const caption = p.texto || '';
    const contenedores = [];
    if (p.formato === 'reel') contenedores.push(await crear({ media_type: 'REELS', video_url: urls[0], caption, share_to_feed: 'true' }));
    else if (p.formato === 'historia') for (const image_url of urls) contenedores.push(await crear({ media_type: 'STORIES', image_url }));
    else if (urls.length === 1) contenedores.push(await crear({ image_url: urls[0], caption }));
    else {
      const hijos = []; for (const image_url of urls) hijos.push(await crear({ image_url, is_carousel_item: 'true' }));
      contenedores.push(await crear({ media_type: 'CAROUSEL', children: hijos.join(','), caption }));
    }
    if (probar) { console.log('Instagram aceptó', p.id, '(no se publicó)'); continue; }
    // Se marca antes de publicar: si se corta acá, no se vuelve a publicar solo.
    guardar(p, { estado: 'publicando', publicado: new Date().toISOString() });
    const ids = [];
    for (const creation_id of contenedores) { enviado++; ids.push((await api('POST', `${yo.id}/media_publish`, { creation_id })).id); }
    guardar(p, { estado: p.serie === 'quiz' ? 'aprobado' : 'publicado', publicado: new Date().toISOString(), ids });
    console.log('Publicado', p.id);
  } catch (e) { fallas++; console.error('FALLÓ', p.id, enviado ? '(puede haber salido, revisalo)' : '', e.message); }
}
process.exitCode = fallas ? 1 : 0;
