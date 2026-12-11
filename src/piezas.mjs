import { readdirSync, readFileSync } from 'node:fs';
export function leerPiezas(filtro) {
  return readdirSync('contenido').filter(f => f.endsWith('.json')).sort()
    .map(f => ({ id: f.slice(0, -5), ...JSON.parse(readFileSync(`contenido/${f}`, 'utf8')) }))
    .filter(p => !filtro || p.id.includes(filtro));
}
export const archivos = p => p.formato === 'reel' ? [`salida/${p.id}/reel.mp4`] : p.laminas.map((_, i) => `salida/${p.id}/${i + 1}.jpg`);
