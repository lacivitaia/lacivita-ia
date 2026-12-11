// Pista de sonido sintetizada a partir de los eventos de la animación.
const HZ = 44100;

const VOCES = { // [duración en s, volumen, onda(t, f, azar)]
  nota: [.7, .2, (t, f) => Math.exp(-t * 7) * (Math.sin(6.2832 * f * t) + .25 * Math.sin(6.2832 * f * 3.9 * t) * Math.exp(-t * 22))],
  toc: [.12, .13, (t, f) => Math.exp(-t * 45) * Math.sin(6.2832 * f * t)],
  tecla: [.03, .11, (t, f, azar) => Math.exp(-t * 200) * ((azar() * 2 - 1) * .6 + Math.sin(6.2832 * 1800 * t) * .4)],
  mal: [.22, .15, t => Math.exp(-t * 14) * Math.sign(Math.sin(6.2832 * (150 - 180 * t) * t)) * .6],
  golpe: [.45, .5, t => Math.exp(-t * 11) * Math.sin(6.2832 * (95 * t - 60 * t * t))],
};

export function pista(sonidos, dur) {
  const n = Math.ceil(dur * HZ), x = new Float32Array(n);
  let semilla = 7; const azar = () => (semilla = semilla * 16807 % 2147483647) / 2147483647;
  const eventos = sonidos.flatMap(s => s.tipo === 'logro' ? [523.25, 659.25, 783.99, 1046.5].map((f, i) => ({ t: s.t + i * .08, tipo: 'nota', f })) : [s]);
  for (const s of eventos) {
    const [largo, vol, onda] = VOCES[s.tipo], ini = Math.round(s.t * HZ);
    for (let k = 0; k < largo * HZ; k++) if (ini + k >= 0 && ini + k < n) x[ini + k] += vol * Math.min(1, k / 60, (largo * HZ - k) / 200) * onda(k / HZ, s.f, azar);
  }
  // Un eco corto le da aire a la mezcla
  for (const [seg, g] of [[.11, .22], [.19, .12]]) for (let i = n - 1, d = Math.round(seg * HZ); i >= d; i--) x[i] += x[i - d] * g;
  let pico = 0; for (const v of x) pico = Math.max(pico, Math.abs(v));
  const gan = pico ? .7 / pico : 1, b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(HZ, 24); b.writeUInt32LE(HZ * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  x.forEach((v, i) => b.writeInt16LE(Math.round(v * gan * 32767), 44 + i * 2));
  return b;
}
