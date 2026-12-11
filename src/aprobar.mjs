// npm run aprobar -- 001 007   (o "todo", o "quiz"). Posts y reels: uno por día a las 19. Historias: una por día a las 12.
// Los quizzes no llevan fecha: entran en la rotación diaria de src/quiz.mjs.
import { readFileSync, writeFileSync } from 'node:fs';
import { leerPiezas } from './piezas.mjs';
const ids = process.argv.slice(2), todas = leerPiezas(), clase = p => p.formato === 'historia' ? 'historia' : 'feed';
if (!ids.length) { console.log('Borradores:', todas.filter(p => p.estado === 'borrador').map(p => p.id).join(', ') || 'ninguno'); process.exit(0); }
const ocupados = new Set(todas.filter(p => p.publicar).map(p => clase(p) + Date.parse(p.publicar)));
for (const p of todas.filter(p => p.estado === 'borrador' && (ids[0] === 'todo' || ids.some(i => p.id.startsWith(i))))) {
  const f = `contenido/${p.id}.json`;
  if (p.serie === 'quiz') {
    writeFileSync(f, JSON.stringify({ ...JSON.parse(readFileSync(f, 'utf8')), estado: 'aprobado' }, null, 2) + '\n');
    console.log(p.id, '→ rotación diaria'); continue;
  }
  const d = new Date(); d.setHours(clase(p) === 'historia' ? 12 : 19, 0, 0, 0);
  while (d <= new Date() || ocupados.has(clase(p) + d.getTime())) d.setDate(d.getDate() + 1);
  ocupados.add(clase(p) + d.getTime());
  writeFileSync(f, JSON.stringify({ ...JSON.parse(readFileSync(f, 'utf8')), estado: 'aprobado', publicar: d.toISOString() }, null, 2) + '\n');
  console.log(p.id, '→', d.toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short', hour12: false }));
}
