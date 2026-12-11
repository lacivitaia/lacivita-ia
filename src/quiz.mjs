// Daily quiz: cada día, desde las 12 de Argentina, sale un quiz aprobado.
// Primero los que nunca salieron; cuando se terminan, vuelve el que hace más tiempo que no sale.
const DIA = 864e5, MINIMO = 20; // días que tienen que pasar para repetir un quiz
const local = t => new Date(t - 3 * 36e5); // Argentina: UTC-3 todo el año
const dia = t => local(t).toISOString().slice(0, 10);

export function quizDeHoy(todas, ahora = Date.now()) {
  if (local(ahora).getUTCHours() < 12) return null;
  const quizzes = todas.filter(p => p.serie === 'quiz');
  // "publicando" también cuenta: si algo quedó a medias, hoy no se manda otro.
  if (quizzes.some(p => p.publicado && dia(Date.parse(p.publicado)) === dia(ahora))) return null;
  const listos = quizzes.filter(p => p.estado === 'aprobado' && (!p.publicado || ahora - Date.parse(p.publicado) > MINIMO * DIA));
  return listos.sort((a, b) => (a.publicado || '').localeCompare(b.publicado || '') || a.id.localeCompare(b.id))[0] || null;
}
