// Segunda tanda de animaciones. Mismo contrato que escenas.js.
const orbita = (m, t, o) => Object.assign(m.cam, { x: 0, y: 1.5, z: 0, giro: -.4 + .16 * Math.sin(t * .35), alto: .42, dist: 25, cy: 1060 }, o);
// Nombre de variable con una flecha hasta el objeto al que apunta
const apunta = (m, txt, a, b, o = {}) => {
  const k = o.alfa ?? 1; if (k <= 0) return;
  m.linea(a, b, o.color || TINTA, 7, { orden: -8, alfa: k });
  m.bola(...b, .17, o.color || TINTA, { sombra: false, orden: -9, alfa: k });
  m.cartel(txt, ...a, { px: 54, fondo: o.color || TINTA, alfa: k, escala: o.escala });
};

// vector de C++: al llenarse se muda a un lugar del doble de tamaño (capacidades de GCC).
ANIMACIONES.mudanza = T => {
  const ini = T.S(1) + .2, fin = T.S(3) - .7, altas = []; let cap = 0, t = 0;
  for (let i = 0; i < 17; i++) { const muda = i === cap, antes = cap; if (muda) cap = cap ? cap * 2 : 1; altas.push({ t, muda: muda && antes > 0, antes, cap }); t += muda && antes ? 1.15 : .3; }
  const esc = (fin - ini) / t; altas.forEach(a => a.t = ini + a.t * esc);
  const lugar = (i, c) => { const col = Math.min(c, 8), fil = Math.ceil(c / 8); return [(i % 8 - (col - 1) / 2) * 1.4, (Math.floor(i / 8) - (fil - 1) / 2) * -1.4]; };
  const bandeja = (m, c, y, alfa) => { const col = Math.min(c, 8), fil = Math.ceil(c / 8); m.caja(0, y - .3, 0, col * 1.4 + .3, .3, fil * 1.4 + .3, BLANCO, { alfa, orden: 6 }); };
  return {
    sonidos: altas.flatMap((a, i) => a.muda ? [{ t: a.t, tipo: 'golpe' }, { t: a.t + .8 * esc, tipo: 'nota', f: 262 * 2 ** (Math.log2(a.cap) / 5) }] : [{ t: a.t, tipo: 'toc', f: 420 + i * 25 }]),
    cuadro(m, t) {
      orbita(m, t, { alto: .62, dist: 24, y: .5 });
      let k = altas.findLastIndex(a => t >= a.t); const previo = k < 0; if (previo) k = 0;
      const a = altas[k], u = previo ? 1 : lim((t - a.t) / (.85 * esc)), mu = a.muda ? suave(u) : 1, sol = !previo && a.muda ? lim((t - a.t - .85 * esc) / .2) : previo ? 1 : lim((t - a.t) / .22);
      if (a.muda && mu < 1) bandeja(m, a.antes, .3 - mu * 2, 1 - mu);
      bandeja(m, a.cap, .3 + (1 - mu) * 3.5, lim(mu * 2));
      for (let i = 0; i <= k; i++) {
        const [x1, z1] = lugar(i, a.cap), [x0, z0] = a.muda ? lugar(i, a.antes) : [x1, z1];
        if (i === k) { if (sol > 0) m.caja(x1, .3 + (1 - sol) * 4, z1, 1, 1, 1, ROJO, { arriba: i + 1, tam: .6, tinta: BLANCO, alfa: sol }); continue; }
        m.caja(mezcla(x0, x1, mu), .3 + Math.sin(mu * Math.PI) * 2.6, mezcla(z0, z1, mu), 1, 1, 1, TINTA, { arriba: i + 1, tam: .6 });
      }
      const al = T.escena(t) ? 1 - T.P(3, 0, .3) : 0, mov = altas.slice(0, previo ? 0 : k + 1).filter(x => x.muda).length;
      m.numero(String(previo ? 0 : k + 1), 'numbers', 1475, { px: 130, alfa: al }); m.numero(String(a.cap), 'spaces', 1475, { x: 420, px: 130, alfa: al }); m.numero(String(mov), mov === 1 ? 'move' : 'moves', 1475, { x: 780, px: 130, alfa: al });
    },
  };
};

// LLM: puntúa candidatos, elige uno, lo suma al texto y vuelve a empezar (números de ejemplo).
ANIMACIONES.tokens = T => {
  const rondas = [[['cat', .5], ['dog', .3], ['sky', .2]], [['sat', .6], ['ran', .25], ['is', .15]], [['down', .55], ['on', .3], ['there', .15]]];
  const d1 = T.D(1), d2 = T.D(2) / 2, ini = [T.S(1) + .2, T.S(2) + .1, T.S(2) + d2 + .1], dur = [d1 - .2, d2 - .1, d2 - .2];
  return {
    sonidos: ini.flatMap((t, i) => [0, 1, 2].map(j => ({ t: t + .15 + j * .12, tipo: 'toc', f: 420 + j * 90 })).concat({ t: t + dur[i] * .55, tipo: 'nota', f: 392 + i * 90 }, { t: t + dur[i] * .85, tipo: 'golpe' })),
    cuadro(m, t) {
      orbita(m, t, { giro: -.22 + .16 * Math.sin(t * .4), alto: .34, y: 2.4, dist: 24, cy: 1090 });
      const r = ini.findLastIndex(x => t >= x), q = r < 0 ? 0 : lim((t - ini[r]) / dur[r]), texto = ['The', ...rondas.slice(0, Math.max(0, r)).map(x => x[0][0])];
      const lug = i => (i - 1.5) * 2.75;
      for (let i = 0; i < 4; i++) m.caja(lug(i), 0, -2.6, 2.5, .12, 1.5, i < texto.length ? BLANCO : m.fondo, { sombra: false, orden: 5 });
      texto.forEach((w, i) => m.caja(lug(i), .12, -2.6, 2.4, 1.2, 1.3, TINTA, { frente: w, tam: .72 }));
      const cs = rondas[Math.max(0, r)], vuela = suave(lim((q - .6) / .26)), sube = r < 0 ? 1 : sale(lim(q / .22)), gana = q > .5 && r >= 0;
      cs.forEach(([w, p], i) => {
        const x = (i - 1) * 3.4, h = .5 + p * 8 * sube;
        if (i === 0 && vuela > 0) { const e = texto.length; m.caja(x, 0, 2.2, 2.4, h * (1 - vuela), 1.6, ROJO, {}); m.caja(mezcla(x, lug(e), vuela), mezcla(h, .12, vuela) + 1.2 * Math.sin(vuela * Math.PI), mezcla(2.2, -2.6, vuela), 2.4, 1.2, 1.3, ROJO, { frente: w, tam: .72, tinta: BLANCO, orden: -5 }); return; }
        const baja = i ? 1 - vuela : 1;
        m.caja(x, 0, 2.2, 2.4, h * baja, 1.6, i === 0 && gana ? ROJO : BLANCO, {});
        m.cartel(`${w}  ${Math.round(p * 100)}%`, x, h * baja + .9, 2.2, { px: 46, alfa: sube * baja, fondo: i === 0 && gana ? ROJO : TINTA });
      });
      m.numero(String(texto.length + (q > .86 ? 1 : 0)), 'tokens so far', 1475, { px: 130, alfa: T.escena(t) ? 1 - T.P(3, 0, .3) : 0 });
    },
  };
};

// 100 tareas pasan por 20 pasos; en cada uno queda el 95 % (valor esperado).
ANIMACIONES.filtros = T => {
  const az = azarCon(77), orden = Array.from({ length: 100 }, (_, i) => [az(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]), cae = Array(100).fill(99);
  let v = 100, o = 0; for (let k = 1; k <= 20; k++) { const n = Math.round(100 * .95 ** k); for (; v > n; v--) cae[orden[o++]] = k; }
  const ini = T.S(1) + .5, fin = T.S(3) - .8, G = 3.2, en = k => ini + (fin - ini) * ((k / 20) ** .8);
  return {
    sonidos: Array.from({ length: 20 }, (_, i) => ({ t: en(i + 1), tipo: i % 2 ? 'toc' : 'nota', f: 620 - i * 20 })).concat({ t: fin + .1, tipo: 'golpe' }),
    cuadro(m, t) {
      const av = t < ini ? 0 : t > fin ? 20 : 20 * ((t - ini) / (fin - ini)) ** 1.25, Z = av * G;
      orbita(m, t, { z: Z + 1, giro: -.62 + .12 * Math.sin(t * .3), alto: .5, y: 1, dist: 26, cy: 1090 });
      for (let k = Math.max(1, Math.floor(av) - 3); k <= Math.min(20, av + 5); k++) {
        const z = k * G + 1.4, a = k < av ? lim(1.25 - (av - k) / 1.4) : lim(1.3 - (k - av) / 4.5), c = av >= k ? ROJO : TINTA;
        for (const x of [-4.6, 4.6]) m.caja(x, 0, z, .3, 3.4, .3, c, { alfa: a });
        m.caja(0, 3.4, z, 9.5, .9, .3, c, { alfa: a, frente: `step ${k}`, tam: .6, tinta: BLANCO, sombra: false });
      }
      let vivas = 0;
      for (let i = 0; i < 100; i++) {
        const x = (i % 10 - 4.5) * .82, z0 = -(Math.floor(i / 10)) * .42, f = cae[i], u = av - f;
        if (u < 0) { vivas++; m.bola(x, .34 + .08 * Math.abs(Math.sin(t * 7 + i)), Z + z0 + 1.2, .33, BLANCO); }
        else if (u < 2.5) m.bola(x, .34, f * G + z0 + 1.2 + lim(u * 2) * .4, .33, ROJO, { alfa: 1 - lim((u - 1.2) / 1.3) });
      }
      m.numero(String(vivas), 'tasks still right', 1475, { alfa: T.escena(t) ? 1 - T.P(3, 0, .3) : 0 });
      m.numero(String(Math.min(20, Math.floor(av))), 'steps', 1475, { x: 780, alfa: T.escena(t) ? 1 - T.P(3, 0, .3) : 0 });
    },
  };
};

// Monty Hall: una partida explicada y 300 simuladas con semilla fija.
ANIMACIONES.puertas = T => {
  const az = azarCon(4242), N = 300, juegos = Array.from({ length: N }, () => Math.floor(az() * 3) === Math.floor(az() * 3)); // true = gana quien se queda
  const ini = T.S(2) + .5, fin = T.S(3) - 1, en = i => ini + (fin - ini) * (i / N) ** .75;
  const ABRE = T.S(1) + 2, son = [{ t: T.S(1) + .7, tipo: 'nota', f: 440 }, { t: ABRE, tipo: 'golpe' }];
  juegos.forEach((g, i) => { if (i % 4 === 0) son.push({ t: en(i) + .4, tipo: 'toc', f: g ? 420 : 660 }); });
  return {
    sonidos: son,
    cuadro(m, t) {
      const e = T.escena(t), sale2 = entraF(T.P(2, 0, .45));
      orbita(m, t, { giro: -.3 + .18 * Math.sin(t * .4), alto: .3, y: 2.8, dist: 24, cy: 1070 });
      if (sale2 < 1) for (let i = 0; i < 3; i++) {
        const x = (i - 1) * 3.9, ab = i === 2 ? suave(lim((t - ABRE) / .6)) : 0, y = -sale2 * 7;
        m.caja(x, y, .9, 3.1, 5.4, .3, '#4A4A4A', { orden: 3 });
        m.caja(x, y + ab * 5.2, 0, 3, 5.2 * (1 - ab), .4, TINTA, { frente: ab ? null : i + 1, tam: 2 });
        if (ab > .5 && sale2 === 0) m.cartel('empty', x, 2.6, 0, { px: 54, fondo: BLANCO, escala: rebote(lim((t - ABRE - .4) / .4)) });
      }
      const pone = e ? rebote(lim((t - T.S(1) - .5) / .5)) : 0;
      if (pone && sale2 < 1) { m.bola(-3.9, 6.2 - sale2 * 7, 0, .5 * pone, ROJO, { sombra: false }); if (!sale2) m.cartel('your pick', -3.9, 7.5, 0, { px: 46, fondo: ROJO, escala: pone }); }
      let s = 0, c = 0;
      if (e >= 2) {
        for (const [x, w] of [[-3.2, 'STAY'], [3.2, 'SWITCH']]) m.caja(x, 0, 0, 4.2, .5 * lim(T.P(2, .2, .5)), 4.2, TINTA, { frente: w, tam: .42 });
        juegos.forEach((g, i) => {
          const u = lim((t - en(i)) / .45); if (u <= 0) return;
          const n = g ? s++ : c++, x = (g ? -3.2 : 3.2) + (n % 5 - 2) * .74, z = (Math.floor(n / 5) % 5 - 2) * .74, y = .85 + Math.floor(n / 25) * .68;
          m.bola(x, y + (1 - entraF(u)) * 4, z, .35, g ? BLANCO : ROJO, { sombra: false });
        });
      }
      const al = e >= 2 ? T.P(2, .4, .7) * (1 - T.P(3, 0, .3)) : 0;
      m.numero(String(s), 'wins if you stay', 1475, { px: 130, alfa: al }); m.numero(String(c), 'wins if you switch', 1475, { x: 620, px: 130, alfa: al });
    },
  };
};

// Cumpleaños: gente al azar sobre 365 días hasta que dos caen en el mismo.
ANIMACIONES.cumples = T => {
  let dias; for (let s = 11; ; s++) { const az = azarCon(s * 7919); az(); dias = []; let d; while (!dias.includes(d = Math.floor(az() * 365))) dias.push(d); dias.push(d); if (dias.length === 23) break; }
  const ini = T.S(1) + .3, fin = T.S(2) + .6, en = i => ini + (fin - ini) * (i / 22) ** .85, pos = d => [(d % 25 - 12) * .5, (7 - Math.floor(d / 25)) * -.5 * 1.25], rep = dias.at(-1);
  return {
    sonidos: dias.map((_, i) => ({ t: en(i) + .35, tipo: 'toc', f: 400 + i * 22 })).concat({ t: en(22) + .4, tipo: 'logro' }),
    cuadro(m, t) {
      orbita(m, t, { giro: -.45 + .2 * Math.sin(t * .35), alto: .72, y: 0, dist: 31, cy: 1000 });
      m.paso = 3;
      const hay = t >= en(22) + .35, pulso = hay ? Math.abs(Math.sin((t - en(22)) * 5)) : 0;
      for (let d = 0; d < 365; d++) { const [x, z] = pos(d), es = hay && d === rep; m.caja(x, 0, z, .42, es ? .5 + pulso * .3 : .16, .54, es ? ROJO : TINTA, { linea: 1, sombra: false }); }
      let n = 0;
      dias.forEach((d, i) => {
        const u = lim((t - en(i)) / .35); if (t < en(i)) return; n++;
        const [x, z] = pos(d), par = i === 22 || (d === rep && hay);
        m.bola(x + (i === 22 ? .18 : d === rep && hay ? -.18 : 0), (par && hay ? .95 + pulso * .3 : .42) + (1 - entraF(u)) * 6, z, .27, par && hay ? ROJO : BLANCO, { orden: -1 });
      });
      if (hay) m.cartel('same day', pos(rep)[0], 2.9, pos(rep)[1], { px: 50, fondo: ROJO, escala: rebote(lim((t - en(22) - .35) / .5)) });
      if (!T.escena(t)) for (let i = 0; i < 5; i++) m.bola((i - 2) * 1.6, 3 + .3 * Math.sin(t * 4 + i), 0, .4, BLANCO);
      const al = T.escena(t) ? 1 - T.P(3, 0, .3) : 0;
      m.numero(String(n), n === 1 ? 'person' : 'people', 1475, { alfa: al }); m.numero(String(n * (n - 1) / 2), 'pairs to compare', 1475, { x: 600, alfa: al });
    },
  };
};

// Dos nombres, una lista
ANIMACIONES.alias = T => {
  const CAE = T.S(2) + .7;
  return {
    sonidos: [{ t: T.S(1) + .6, tipo: 'nota', f: 440 }, { t: T.S(1) + 1.7, tipo: 'nota', f: 554 }, { t: CAE + .4, tipo: 'golpe' }, { t: T.S(4) + .7, tipo: 'logro' }],
    cuadro(m, t) {
      const e = T.escena(t), copia = e >= 4 ? suave(T.P(4, .4, 1)) : 0, sep = copia * 3.2, u = entraF(lim((t - CAE) / .4));
      orbita(m, t, { y: 2.6, dist: 23, cy: 1080, alto: .34 });
      const lista = (x, ns, caeN) => { m.caja(x, 0, 0, 4.2, .3, 3, BLANCO); ns.forEach((n, i) => m.caja(x, .3 + i * 1.15 + (i === 2 ? caeN : 0), 0, 3.2, 1.1, 2.2, i === 2 ? ROJO : TINTA, { frente: n, tam: .8, tinta: BLANCO })); };
      const tres = e === 0 || (e >= 2 && t >= CAE);
      if (copia) { lista(-sep, [1, 2], 0); lista(sep, [1, 2, 3], 0); } else lista(0, tres ? [1, 2, 3] : [1, 2], e === 0 ? 0 : (1 - u) * 5);
      const pb = e === 1 ? rebote(T.P(1, 1.5, 2)) : 1, pa = e === 1 ? rebote(T.P(1, .4, .9)) : 1;
      if (pa > 0) apunta(m, 'a', [-4.6 - copia * .3, 5.4, 0], [-1.7 - sep, 1.4, -1], { escala: pa });
      if (pb > 0) apunta(m, 'b', [4.6 + copia * .3, 5.4, 0], [1.7 + sep, 1.4, -1], { escala: pb, color: ROJO });
    },
  };
};

// k-means real sobre 90 puntos, con centros mal puestos a propósito.
ANIMACIONES.grupos = T => {
  const az = azarCon(31337), g = () => Math.sqrt(-2 * Math.log(az() + 1e-9)) * Math.cos(6.2832 * az()), pts = [];
  for (const [cx, cy, cz] of [[-3.3, 1.8, -1.5], [3.2, 2.2, -2], [.3, 5.2, 2.6]]) for (let i = 0; i < 30; i++) pts.push([cx + g() * .95, Math.max(.3, cy + g() * .75), cz + g() * .95]);
  const D = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]), hist = [];
  let cs = [[-1.2, .9, -4], [0, .9, -4], [1.2, .9, -4]];
  for (let k = 0; k < 12; k++) {
    const a = pts.map(p => [0, 1, 2].reduce((m, c) => D(p, cs[c]) < D(p, cs[m]) ? c : m, 0)), n = cs.map((c, i) => { const s = pts.filter((_, j) => a[j] === i); return s.length ? [0, 1, 2].map(d => s.reduce((x, p) => x + p[d], 0) / s.length) : c; });
    hist.push({ cs, a, n }); if (cs.every((c, i) => D(c, n[i]) < 1e-9)) break; cs = n;
  }
  const ini = T.S(1) + .4, uno = T.S(2) - ini, resto = (T.S(3) - T.S(2) - .6) / Math.max(1, hist.length - 1), cuando = k => k ? T.S(2) + (k - 1) * resto : ini, COL = [ROJO, TINTA, BLANCO];
  return {
    sonidos: hist.flatMap((_, k) => [{ t: cuando(k) + .1, tipo: 'nota', f: 330 + k * 45 }, { t: cuando(k) + (k ? resto : uno) * .5, tipo: 'golpe' }]),
    cuadro(m, t) {
      orbita(m, t, { giro: -.5 + t * .05, alto: .32, y: 2.9, dist: 23, cy: 1060 });
      let k = hist.findLastIndex((_, i) => t >= cuando(i)); const pre = k < 0; if (pre) k = 0;
      const h = hist[k], u = pre ? 0 : lim((t - cuando(k)) / (k ? resto : uno)), mueve = suave(lim((u - .5) / .4));
      pts.forEach((p, j) => {
        const pinta = !pre && u > .05 + (j % 30) / 30 * .3, c = pinta ? COL[h.a[j]] : k ? COL[hist[k - 1].a[j]] : '#8A8A8A';
        m.bola(...p, .24, c);
        if (pinta && u < .95) m.linea(p, h.cs[h.a[j]].map((v, d) => mezcla(v, h.n[h.a[j]][d], mueve)), TINTA, 1.5, { alfa: .25, orden: 1 });
      });
      h.cs.forEach((c, i) => { const p = c.map((v, d) => mezcla(v, h.n[i][d], mueve)); m.caja(p[0], p[1] - .45, p[2], .9, .9, .9, COL[i], { orden: -2, linea: 5, borde: i === 1 ? BLANCO : TINTA }); });
      const al = T.escena(t) ? 1 - T.P(3, 0, .3) : 0;
      m.numero(String(pre ? 0 : k + 1), !pre && k === 0 ? 'round' : 'rounds', 1475, { alfa: al });
    },
  };
};

// Condición de carrera: los dos hilos leen 0 y los dos escriben 1.
ANIMACIONES.carrera = T => {
  const L = T.S(1) + .6, E = T.S(2) + .4;
  return {
    sonidos: [{ t: L, tipo: 'nota', f: 440 }, { t: L + .5, tipo: 'nota', f: 494 }, { t: L + 2, tipo: 'toc', f: 700 }, { t: L + 2.4, tipo: 'toc', f: 760 }, { t: E + .9, tipo: 'golpe' }, { t: E + 2.4, tipo: 'golpe' }],
    cuadro(m, t) {
      const e = T.escena(t);
      orbita(m, t, { y: 2, dist: 24, cy: 1050, alto: .42, giro: .2 * Math.sin(t * .4) - .15 });
      const escritos = (t >= E + .9) + (t >= E + 2.4), golpe = [E + .9, E + 2.4].some(x => t >= x && t < x + .15) ? .25 : 0;
      m.caja(0, 0, 1.5, 3.4, 3.2 - golpe, 2.6, BLANCO, { frente: e === 0 ? 1 : escritos ? 1 : 0, tam: 2.1 });
      m.cartel('count', 0, 4.1, 1.5, { px: 50 });
      [[-4.3, 'A', L, E], [4.3, 'B', L + .5, E + 1.5]].forEach(([x, n, tl, te]) => {
        m.caja(x, 0, -1.6, 2.8, 2.4, 2.2, TINTA, { frente: n, tam: 1.5 });
        if (e === 0) { m.cartel('+1', x, 3.5, -1.6, { px: 64, fondo: ROJO }); return; }
        const l = suave(lim((t - tl) / .9)), w = suave(lim((t - te) / .9)), suma = t > tl + 1.5;
        if (l > 0 && w < 1) { const k = l * (1 - w); m.caja(mezcla(0, x, k), mezcla(2.4, 2.5, k) + 1.6 * Math.sin((w > 0 ? w : l) * Math.PI), mezcla(1.5, -1.6, k), 1.3, 1.3, 1.3, suma ? ROJO : BLANCO, { frente: suma ? 1 : 0, tam: .95, tinta: suma ? BLANCO : TINTA, orden: -6 }); }
        if (suma && w === 0) m.cartel('0 + 1', x, 5, -1.6, { px: 46, escala: rebote(lim((t - tl - 1.5) / .4)) });
      });
    },
  };
};

// Reintentos: todos a la vez contra espera al azar dentro de la misma ventana.
ANIMACIONES.reintentos = T => {
  const az = azarCon(909), N = 60, env = [], VIAJE = .6, RIT = 1.15;
  for (const [e, azar] of [[1, false], [2, true]]) for (let i = 0; i < N; i++) { let t = T.S(e) + .15; for (let n = 0; n < 3; n++) { const v = 2 ** n * .5 * RIT, sal = t + (azar ? az() * v : v); env.push({ i, e, t: sal }); t = sal; } }
  for (let i = 0; i < N; i++) env.push({ i, e: 0, t: .5 });
  const llegan = (a, b) => env.filter(x => x.t + VIAJE >= a && x.t + VIAJE < b).length, son = [];
  for (const n of [0, 1, 2]) son.push({ t: T.S(1) + .15 + [.5, 1.5, 3.5][n] * RIT + VIAJE, tipo: 'golpe' }, { t: T.S(1) + .2 + [.5, 1.5, 3.5][n] * RIT + VIAJE, tipo: 'mal' });
  env.filter((x, j) => x.e === 2 && j % 3 === 0).forEach(x => son.push({ t: x.t + VIAJE, tipo: 'toc', f: 500 + x.i * 5 }));
  return {
    sonidos: son,
    cuadro(m, t) {
      orbita(m, t, { giro: -.55 + .12 * Math.sin(t * .35), alto: .55, y: 1, dist: 25, cy: 1030 });
      const e = T.escena(t), carga = llegan(t - .2, t + .001), mal = carga > 30, desde = T.S(Math.min(e, 2));
      const cli = i => [-5.2 + (i % 5) * .85, (Math.floor(i / 5) - 5.5) * .85];
      for (let i = 0; i < N; i++) { const [x, z] = cli(i); m.caja(x, 0, z, .6, .5, .6, BLANCO, { linea: 2 }); }
      const tiem = mal ? .15 * Math.sin(t * 80) : 0;
      m.caja(4.4 + tiem, 0, 0, 3, 4 + Math.min(.5, carga * .02), 3.4, mal ? ROJO : TINTA, { frente: mal ? 'OVERLOAD' : 'SERVER', tam: .9, tinta: BLANCO });
      for (const v of env) { const u = (t - v.t) / VIAJE; if (u < 0 || u >= 1) continue; const [x, z] = cli(v.i); m.bola(mezcla(x, 3, u), .7 + 2.6 * Math.sin(u * Math.PI) + u, mezcla(z, z * .22, u), .24, ROJO); }
      let pico = 0; for (let x = desde; x <= t; x += .1) pico = Math.max(pico, llegan(x - .2, x + .001));
      const al = e ? 1 - T.P(3, 0, .3) : 0; m.numero(String(pico), 'requests at once, worst moment', 1475, { alfa: al });
    },
  };
};

// 720 bloques = 720 horas de un mes de 30 días. En rojo, lo que permite cada SLA.
ANIMACIONES.uptime = T => {
  const N = 720, niveles = [['99%', 7.2, '432 min'], ['99.9%', .72, '43 min'], ['99.99%', .072, '4 min']], paso = T.D(2) / 3;
  return {
    sonidos: niveles.flatMap((_, i) => [{ t: T.S(2) + i * paso + .1, tipo: 'golpe' }, { t: T.S(2) + i * paso + .5, tipo: 'nota', f: 392 * 2 ** (i / 4) }]),
    cuadro(m, t) {
      const e = T.escena(t), k = e < 2 ? (e ? -1 : 1) : Math.min(2, Math.floor((t - T.S(2)) / paso)), q = e < 2 ? 1 : rebote(lim((t - T.S(2) - Math.min(2, Math.floor((t - T.S(2)) / paso)) * paso) / .5));
      orbita(m, t, { giro: -.5 + .18 * Math.sin(t * .35), alto: .74, y: 0, dist: 33, cy: 1000 }); m.paso = 3;
      const horas = k < 0 ? 0 : niveles[k][1], ola = e === 1 ? T.P(1, 0, 1.6) : 1;
      for (let i = 0; i < N; i++) {
        const c = i % 30, f = Math.floor(i / 30), x = (c - 14.5) * .44, z = (f - 11.5) * .44, rojo = lim(horas - (N - 1 - i)), sal = e === 1 ? Math.sin(lim(ola * 2 - (c + f) / 54) * Math.PI) * .5 : 0;
        m.caja(x, Math.max(0, sal), z, .36, .22, .36, TINTA, { linea: 1, sombra: false });
        if (rojo > 0) { const l = Math.max(.24, .36 * Math.cbrt(rojo)); m.caja(x, .22, z, l, (.5 + rojo * 1.1) * q, l, ROJO, { linea: 2, sombra: false, orden: -1 }); }
      }
      if (e === 1) m.numero('720', 'hours in 30 days', 1475); if (e === 0) m.cartel('43 min', 14.5 * .44, 2.6, 11.5 * .44, { px: 50, fondo: ROJO });
      if (e === 2) { m.numero(niveles[k][0], 'uptime', 1475, { px: 130 }); m.numero(niveles[k][2], 'down', 1475, { x: 560, px: 130, color: ROJO }); }
    },
  };
};

// sort() ordena en el lugar y devuelve None: el nombre termina apuntando a la nada.
ANIMACIONES.ordenar = T => {
  const vals = [5, 2, 4, 1, 3], pasos = [vals.slice()]; { const a = vals.slice(); for (let i = 0; i < 5; i++) for (let j = 0; j < 4 - i; j++) if (a[j] > a[j + 1]) { [a[j], a[j + 1]] = [a[j + 1], a[j]]; pasos.push(a.slice()); } }
  const ini = T.S(1) + .5, d = (T.D(1) - 1) / (pasos.length - 1);
  return {
    sonidos: pasos.slice(1).map((_, i) => ({ t: ini + i * d + d * .5, tipo: 'nota', f: 330 + i * 45 })).concat({ t: T.S(2) + 1.4, tipo: 'golpe' }),
    cuadro(m, t) {
      const e = T.escena(t), va = e < 1 ? 0 : lim((t - ini) / d, 0, pasos.length - 1), k = Math.min(pasos.length - 2, Math.floor(va)), u = suave(va - k), fin = e >= 2;
      orbita(m, t, { y: 2, dist: 24.5, cy: 1060, alto: .4 });
      const arr = fin ? pasos.at(-1) : null;
      m.caja(0, 0, 1.6, 10.4, .3, 2.6, BLANCO, { orden: 3 });
      vals.forEach(v => { const a = fin ? arr.indexOf(v) : pasos[k].indexOf(v), b = fin ? a : pasos[k + 1].indexOf(v), x = (mezcla(a, b, u) - 2) * 2; m.caja(x, .3, 1.6 - (a !== b ? (a < b ? 1 : -1) * Math.sin(u * Math.PI) * 1.5 : 0), 1.6, .6 + v * .75, 1.6, a !== b && u > 0 ? ROJO : TINTA, { frente: v, tam: .75, tinta: BLANCO }); });
      const p = e === 0 ? 1 : e >= 4 ? 1 - suave(T.P(4, .2, .8)) : suave(T.P(2, .7, 1.4)), n = e === 0 ? 1 : lim(T.P(2, 0, .5));
      if (e === 0 || e >= 2) m.caja(0, 0, -3.4, 3.4, 1.3 * n, 1.8, '#8C8C8C', { frente: 'None', tam: .8, tinta: BLANCO });
      apunta(m, 'nums', [mezcla(-5.4, -4.6, p), mezcla(6.6, 3.6, p), mezcla(1.6, -3.4, p)], [mezcla(-5.15, -1.6, p), mezcla(.2, .9, p), mezcla(.6, -3.8, p)], { color: ROJO });
    },
  };
};

// Un generador entrega cada valor una sola vez.
ANIMACIONES.generador = T => {
  const vs = [0, 1, 4, 9], ini = T.S(1) + .4, d = (T.D(1) - 1.4) / 4;
  return {
    sonidos: vs.map((_, i) => ({ t: ini + i * d + .7, tipo: 'nota', f: 330 * 2 ** (i / 4) })).concat({ t: T.S(2) + .8, tipo: 'mal' }, { t: T.S(2) + 1.6, tipo: 'mal' }),
    cuadro(m, t) {
      const e = T.escena(t), busca = e === 2 && ((t - T.S(2)) % .8) < .25 && t < T.S(2) + 2.4 ? .12 * Math.sin(t * 70) : 0;
      orbita(m, t, { y: 2, dist: 24, cy: 1050, giro: -.3 + .16 * Math.sin(t * .4) });
      m.caja(-3.9 + busca, 0, 0, 4, 4.2, 3.4, TINTA, { frente: e >= 4 ? 'LIST' : e >= 2 ? 'EMPTY' : 'GENERATOR', tam: .8 });
      m.caja(3.8, 0, 0, 4.2, .4, 3.4, BLANCO, { frente: 'sum', tam: .34 });
      let suma = 0, ult = 0;
      vs.forEach((v, i) => {
        const a = ini + i * d, u = e === 0 ? (i < 2 ? 1 : i === 2 ? .5 : 0) : lim((t - a) / .7); if (u <= 0 || e >= 2 && T.P(2, 0, .4) >= 1) return;
        if (u >= 1) { suma += v; } ult = i;
        const q = suave(u), y = .4 + i * 1.02; m.caja(mezcla(-2.5, 3.8, q), mezcla(1.6, y, q) + 2.4 * Math.sin(q * Math.PI), 0, 2, 1, 1.8, ROJO, { frente: v, tam: .75, tinta: BLANCO, alfa: e >= 2 ? 1 - T.P(2, 0, .4) : lim(u * 5), orden: -3 });
      });
      if (e === 1 || e === 2) { m.numero(String(e === 2 ? 0 : suma), e === 2 ? 'second sum' : 'first sum', 1475); m.numero(String(e === 2 ? 0 : t < ini ? 4 : 4 - vs.filter((_, i) => t >= ini + i * d).length), 'values left', 1475, { x: 640 }); }
    },
  };
};

// Integer de Java: 127 sale de la caché, 128 crea dos objetos.
ANIMACIONES.enteros = T => ({
  sonidos: [{ t: T.S(1) + .6, tipo: 'nota', f: 440 }, { t: T.S(1) + 1.2, tipo: 'nota', f: 554 }, { t: T.S(1) + 2, tipo: 'logro' }, { t: T.S(2) + .7, tipo: 'golpe' }, { t: T.S(2) + 1.2, tipo: 'golpe' }, { t: T.S(2) + 2.1, tipo: 'mal' }],
  cuadro(m, t) {
    const e = T.escena(t), dos = e === 0 || e >= 2;
    orbita(m, t, { y: 2.6, dist: 23.5, cy: 1080, alto: .34, giro: -.3 + .16 * Math.sin(t * .4) });
    if (!dos) {
      for (let i = -4; i <= 4; i++) if (i) m.caja(i * 1.5 - 1.3, 0, 3.6, 1.3, 1.3, 1.3, '#FFFFFF', { frente: 127 + i > 127 ? null : 127 + i, tam: .5, alfa: i > 0 ? 0 : .9 });
      m.caja(0, 0, 0, 3.4, 2.6, 2.6, TINTA, { frente: 127, tam: 1.5 });
      const a = rebote(T.P(1, .4, .9)), b = rebote(T.P(1, 1, 1.5));
      if (a > 0) apunta(m, 'a', [-4.2, 5.8, 0], [-1.2, 2.6, -.6], { escala: a }); if (b > 0) apunta(m, 'b', [4.2, 5.8, 0], [1.2, 2.6, -.6], { escala: b });
      if (t > T.S(1) + 2) m.cartel('a == b  true', 0, 7.2, 0, { px: 56, fondo: BLANCO, escala: rebote(T.P(1, 2, 2.4)) });
    } else {
      const c = e ? rebote(T.P(2, .4, .9)) : 1, d = e ? rebote(T.P(2, .9, 1.4)) : 1;
      [[-2.9, c, 'c'], [2.9, d, 'd']].forEach(([x, k, n]) => { if (k <= 0) return; m.caja(x, 0, 0, 3.4, 2.6 * k, 2.6, ROJO, { frente: 128, tam: 1.5, tinta: BLANCO }); apunta(m, n, [x * 1.4, 5.8, 0], [x, 2.6, -.6], { escala: k }); });
      if (e === 0 || e === 2 && t > T.S(2) + 2.1) m.cartel('c == d  false', 0, 7.2, 0, { px: 56, fondo: BLANCO, escala: e ? rebote(T.P(2, 2.1, 2.5)) : 1 });
    }
  },
});
