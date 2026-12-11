// Cada animación: crear(T) devuelve { sonidos, cuadro(m, t) }.
// T.S(i): inicio de la escena i. T.D(i): duración. T.P(i, a, b): de 0 a 1 entre los segundos a y b de la escena i.
const ANIMACIONES = {};

// Búsqueda binaria: en cada mirada se descarta la mitad y lo que queda se vuelve a abrir.
ANIMACIONES.mitades = T => {
  const restos = []; for (let r = 1e6; r >= 1; r = Math.floor(r / 2)) restos.push(r); // 20 miradas
  const ini = T.S(1) + .5, fin = T.S(2) + T.D(2) - .9, peso = restos.map((_, i) => i < 3 ? 2.1 : i > 16 ? 1.3 : .72), tot = peso.reduce((a, b) => a + b);
  const marcas = [ini]; peso.forEach(p => marcas.push(marcas.at(-1) + p / tot * (fin - ini)));
  const cant = r => Math.min(15, r), derecha = i => i % 3 !== 1, sep = n => 12.6 / Math.max(n, 5), alto = i => 2.1 + .5 * Math.sin(i * 2.4);
  return {
    sonidos: marcas.slice(0, 20).map((t, i) => ({ t: t + .05, tipo: 'nota', f: 262 * 2 ** ([0, 2, 4, 7, 9][i % 5] / 12 + Math.floor(i / 5) * .5) })).concat({ t: fin - .3, tipo: 'logro' }),
    cuadro(m, t) {
      const k = t < ini ? 0 : Math.min(19, marcas.findLastIndex(x => t >= x)), q = t < ini ? 0 : lim((t - marcas[k]) / (marcas[k + 1] - marcas[k]));
      Object.assign(m.cam, { x: 0, y: 1, z: 0, giro: .42 + .22 * Math.sin(t * .22), alto: .52, dist: 27 - 1.8 * T.P(0, 0, 2), cy: 1060 });
      const r = restos[k], n = cant(r), medio = (n - 1) / 2, s = sep(n), ultimo = k === 19, listo = ultimo && q > .3;
      const mir = lim(q / .35), cae = entraF(lim((q - .35) / .3)), abre = suave(lim((q - .62) / .38));
      const r2 = ultimo ? 1 : restos[k + 1], n2 = cant(r2), s2 = sep(n2), divide = n === 15 && r2 >= 15;
      const queda = i => derecha(k) ? i > medio : i < medio;
      let j = 0;
      for (let i = 0; i < n; i++) {
        const x = (i - medio) * s, sube = t < 1 ? rebote(lim((t + .6 - i * .035) / .7)) : 1;
        if (ultimo) {
          const g = 1 + .5 * rebote(lim((q - .3) / .4));
          m.caja(0, 0, 0, s * .78 * g, 2.1 * g, 2.2 * g, listo ? BLANCO : TINTA, { frente: listo ? 'FOUND' : null });
        } else if (queda(i)) {
          const a = j++, x2 = ((divide ? a * 2 + 1 : a) - (n2 - 1) / 2) * s2;
          m.caja(mezcla(x, x2, abre), 0, 0, mezcla(s, s2, abre) * .78, mezcla(alto(i), alto(divide ? a * 2 + 1 : a), abre) * sube, 2.2, TINTA);
        } else m.caja(x, -cae * 4.5, 0, s * .78, alto(i) * sube, 2.2, i === medio && q > 0 ? BLANCO : TINTA, { alfa: 1 - lim(cae * 1.3 - .2) });
      }
      if (divide) for (let i = 0; i < 15; i += 2) m.caja((i - 7) * s2, 0, 0, s2 * .78, alto(i) * abre, 2.2, TINTA, { alfa: lim(abre * 2) });
      if (t >= ini && !ultimo) { const y = 4.4 - 1.4 * sale(mir) + 2.5 * abre; m.cara([[-.7, y + 1.1, 0], [.7, y + 1.1, 0], [0, y, 0]], BLANCO, { borde: TINTA, ancho: 4, orden: -9, alfa: 1 - abre }); }
      const fuera = 1 - T.P(3, 0, .35);
      m.numero(miles(q > .5 ? r2 : r), ultimo ? 'left' : 'left to check', 1475, { alfa: fuera });
      if (t >= ini) m.numero(`${k + 1}`, k ? 'looks' : 'look', 1475, { x: 800, alfa: fuera });
    },
  };
};

// Descenso por gradiente sobre y = x²: las bolas siguen los pasos reales del algoritmo.
ANIMACIONES.valle = T => {
  const camino = (lr, x = 4) => { const a = [x]; for (let i = 0; i < 40; i++) a.push(a.at(-1) - lr * 2 * a.at(-1)); return a; };
  const y = x => x * x * .34, RIT = .34;
  const bolas = [[1.1, 1.8], [.1, 4], [.01, 4], [1.1, 1.8]].map(([lr, x], e) => ({ lr, e, xs: camino(lr, x), ini: T.S(e) + (e ? .9 : .1) }));
  const son = [];
  for (const b of bolas) for (let i = 1; b.ini + i * RIT < T.S(b.e) + T.D(b.e) - .1; i++) { const x = Math.abs(b.xs[i]); if (x < 5.4) son.push({ t: b.ini + i * RIT, tipo: 'nota', f: 220 * 2 ** (x / 3.2) }); }
  return {
    sonidos: son,
    cuadro(m, t) {
      const e = T.escena(t), N = 44, Zd = 2.2, pz = i => -5.2 + 10.4 * i / N;
      Object.assign(m.cam, { x: 0, y: 3 + 2.6 * m.baja, z: 0, giro: .38 + .2 * Math.sin(t * .3), alto: .3, dist: 27.5, cy: 1080 });
      for (let i = 0; i < N; i++) {
        const a = pz(i), b = pz(i + 1);
        m.cara([[a, y(a), -Zd], [b, y(b), -Zd], [b, y(b), Zd], [a, y(a), Zd]], tono('#FFFFFF', m.fondo, lim(.15 + Math.abs(a) / 9)), { orden: 4 });
        m.cara([[a, 0, -Zd], [b, 0, -Zd], [b, y(b) + .02, -Zd], [a, y(a) + .02, -Zd]], TINTA, { orden: 1, borde: TINTA, ancho: 1 });
        m.linea([a, y(a), -Zd], [b, y(b), -Zd], BLANCO, 5);
      }
      m.cara([[-5.2, 0, -Zd], [-5.2, y(5.2), -Zd], [-5.2, y(5.2), Zd], [-5.2, 0, Zd]], '#2B2B2B', { orden: 3 });
      if (e > 3) return;
      const b = bolas[e], u = Math.max(0, (t - b.ini) / RIT), i = Math.min(39, Math.floor(u)), f = u - i, pos = k => [b.xs[k], y(b.xs[k])];
      const [x0, y0] = pos(i), [x1, y1] = pos(i + 1), salto = Math.min(1.8, Math.abs(x1 - x0) * .28), aparece = e ? rebote(T.P(e, .2, .8)) : 1;
      for (let j = Math.max(0, i - 9); j <= i; j++) { const [a, c] = pos(j); if (Math.abs(a) < 5.3) m.bola(a, c + .12, 0, .12, TINTA, { sombra: false, orden: -3 }); }
      m.bola(mezcla(x0, x1, f), mezcla(y0, y1, f) + 4 * salto * f * (1 - f) + .62, 0, .6 * aparece, b.lr > 1 ? ROJO : TINTA, { sombra: false, orden: -6 });
      if (e) { m.numero(String(i), i === 1 ? 'step' : 'steps', 1475, { px: 130 }); m.numero(String(b.lr), 'learning rate', 1475, { x: 690, px: 130 }); }
    },
  };
};

// Lista contra set: 100 casilleros, el buscado está al final.
ANIMACIONES.casilleros = T => {
  const N = 100, pos = i => [(i % 10 - 4.5) * 1.25, (Math.floor(i / 10) - 4.5) * 1.25];
  const ini = T.S(1) + .4, fin = T.S(1) + T.D(1) - .9, en = i => ini + (fin - ini) * (i / N) ** .62, iniS = T.S(2) + 1.3, son = [];
  for (let i = 0; i < N; i += i < 12 ? 1 : 3) son.push({ t: en(i), tipo: 'toc', f: 500 + i * 6 });
  son.push({ t: en(N), tipo: 'logro' }, { t: iniS + .75, tipo: 'logro' });
  return {
    sonidos: son,
    cuadro(m, t) {
      const e = T.escena(t), set = e >= 2, [fx, fz] = pos(N - 1);
      Object.assign(m.cam, { x: 0, y: .3, z: 0, giro: .62 + .16 * Math.sin(t * .3), alto: .74, dist: 33, cy: 1010 });
      m.paso = 1.25;
      let v = 0; if (!set) while (v < N && en(v) <= t) v++;
      const hall = !set && t >= en(N), tira = T.P(2, 0, .7), u = set ? lim((t - iniS) / .75) : 0, ok = u >= 1, fin2 = hall || ok;
      for (let i = 0; i < N; i++) {
        const [x, z] = pos(i), nace = rebote(lim((t + .75 - (i % 10 + Math.floor(i / 10)) * .035) / .5)), es = i === N - 1 && fin2, visto = i < v;
        const ola = set ? Math.sin(lim(tira * 1.8 - (i % 10) * .08) * Math.PI) * .9 : 0;
        m.caja(x, Math.max(0, ola), z, 1, (es ? 1.5 : visto ? .35 : .85) * nace, 1, es ? ROJO : visto ? BLANCO : TINTA, { linea: 2 });
        if (!hall && i === v - 1) m.bola(x, 1 + .5 * Math.abs(Math.sin(t * 26)), z, .5, ROJO);
      }
      if (t < ini) m.bola(pos(0)[0], 2.6 + .25 * Math.sin(t * 4), pos(0)[1], .5, ROJO);
      if (set && !ok) m.bola(mezcla(-7, fx, suave(u)), mezcla(4.2, 2, u) + 3 * Math.sin(u * Math.PI), mezcla(-5, fz, suave(u)), .5, ROJO);
      if (fin2) { m.bola(fx, 2, fz, .5, ROJO); m.cartel('here it is', fx, 4, fz, { escala: rebote(ok ? lim((t - iniS - .75) / .5) : lim((t - en(N)) / .5)) }); }
      m.numero(set ? (ok ? '1' : '0') : String(v), `${set ? ok : v === 1 ? 'look' : 'looks'}`.replace('true', 'look').replace('false', 'looks') + (set ? ', using a set' : ', using a list'), 1475, { alfa: e === 0 ? 0 : 1 - T.P(3, 0, .3) });
    },
  };
};

// Chat sin memoria: en cada turno viaja la conversación entera.
ANIMACIONES.chat = T => {
  const turnos = [[1, .3, 3.2], [2, .2, 2.5], [2, 2.7, 2.4], [2, 5.1, 2.4]].map(([e, a, d], i) => ({ k: i + 1, d, ini: T.S(e) + a }));
  const son = []; for (const x of turnos) { for (let i = 0; i < 2 * x.k - 1; i++) son.push({ t: x.ini + x.d * .26 + i * .07, tipo: 'toc', f: 380 + i * 60 }); son.push({ t: x.ini + x.d * .72, tipo: 'nota', f: 523 + x.k * 60 }); }
  return {
    sonidos: son,
    cuadro(m, t) {
      const e = T.escena(t), h = .78;
      Object.assign(m.cam, { x: .2, y: 2.4, z: 0, giro: -.5 + .12 * Math.sin(t * .35), alto: .36, dist: 24, cy: 1030 });
      const act = turnos.findLast(x => t >= x.ini) || { ...turnos[0], ini: 1e9 }, q = lim((t - act.ini) / act.d), piensa = q > .5 && q < .72;
      const temblor = piensa ? .06 * Math.sin(t * 60) : 0, colu = 2 * act.k - 1, quien = i => i % 2 ? 'model' : 'you';
      m.caja(3.6 + temblor, 0, 0, 4, 5, 4, TINTA, { frente: 'MODEL', tam: 1.05 });
      m.caja(3.6 + temblor, 5, 0, 1.2, .5, 1.2, piensa ? BLANCO : '#777777', { orden: -3 });
      for (let i = 0; i < colu; i++) { // historial que guarda la app
        const nace = t < act.ini ? 1 : i === colu - 1 && q < .2 ? rebote(lim(q / .16)) : 1;
        m.caja(-3.6, i * h + (1 - nace) * 2.2, 0, 3.4, h * .9, 2.2, i % 2 ? TINTA : BLANCO, { frente: quien(i), tam: .46, alfa: lim(nace * 2), orden: -i * .01 });
      }
      for (let i = 0; i < colu; i++) { // copia que viaja al modelo
        const v = suave(lim((q - .24 - i * .012) / .26)), c = Math.sin(v * Math.PI);
        if (v > 0 && v < 1) m.caja(mezcla(-3.6, 2.6, v), i * h * (1 - v * .45) + .5 * c + v * .6, -2.6 * c - v, 3.4 * (1 - .5 * v), h * .9, 2.2 * (1 - .4 * v), i % 2 ? TINTA : BLANCO, { frente: quien(i), tam: .46, orden: -4 - i * .01, alfa: 1 - lim((v - .8) / .2) });
      }
      const r = suave(lim((q - .7) / .24));
      if (r > 0) m.caja(mezcla(2.6, -3.6, r), mezcla(2, colu * h, r) + 1.6 * Math.sin(r * Math.PI), -2.4 * Math.sin(r * Math.PI), 3.4, h * .9, 2.2, TINTA, { frente: 'model', tam: .46, orden: -5, alfa: lim(r * 4) });
      if (e > 0) { const a = 1 - T.P(3, 0, .4); m.numero(String(q > .24 ? colu : 0), `${q > .24 && colu === 1 ? 'message' : 'messages'} sent this turn`, 1475, { alfa: a }); m.numero(String(act.k), 'turn', 1475, { x: 800, alfa: a }); }
    },
  };
};

// Balanceador: reparte por turno; el servidor 2 se cae y recién sale de la rotación tras dos chequeos fallidos.
ANIMACIONES.balanceador = T => {
  const CAE = T.S(1) + .5, CH1 = T.S(2) + 1.4, CH2 = T.S(2) + 4.2, FIN = T.total, zs = [-4.2, 0, 4.2], ped = [];
  let s = 0; for (let t = -1.4; t < FIN; t += .3) { if (t > CH2 && s === 1) s = 2; ped.push({ t, s, mal: s === 1 && t + .95 > CAE }); s = (s + 1) % 3; }
  const son = ped.filter(p => p.t > -.9 && p.t + .95 < T.S(4)).map(p => ({ t: p.t + .95, tipo: p.mal ? 'mal' : 'toc', f: 520 + p.s * 130 })).concat({ t: CAE, tipo: 'golpe' }, { t: CH1, tipo: 'golpe' }, { t: CH2, tipo: 'golpe' });
  return {
    sonidos: son,
    cuadro(m, t) {
      const e = T.escena(t), cay = lim((t - CAE) / .35), afuera = t >= CH2;
      Object.assign(m.cam, { x: .5, y: 1.2, z: 0, giro: -.72 + .1 * Math.sin(t * .4), alto: .62, dist: 27.5, cy: 1000 });
      m.caja(-1.6, 0, 0, 1.8, 2.2, 3.4, BLANCO, { lado: 'LOAD\nBALANCER', tam: .62 });
      zs.forEach((z, i) => {
        const roto = i === 1 && cay > 0, golpe = ped.some(p => p.s === i && !p.mal && t >= p.t + .95 && t < p.t + 1.08) ? .12 : 0, tiembla = roto && cay < 1 ? .2 * Math.sin(t * 70) : 0;
        m.caja(5 + tiembla, 0, z, 2.2, (3.2 - (roto ? 1.1 * rebote(cay) : 0)) * (1 - golpe), 2.4, roto ? (afuera ? '#8C8C8C' : ROJO) : TINTA, { lado: roto ? 'DOWN' : String(i + 1), tam: roto ? .72 : 1.1, tinta: BLANCO });
        m.linea([-.7, .05, z * .2], [3.9, .05, z], TINTA, 4, { alfa: i === 1 && afuera ? .15 : .45, rayas: i === 1 && afuera ? [10, 14] : [], orden: 6 });
      });
      for (const p of ped) {
        const u = (t - p.t) / .95; if (u < 0) continue;
        if (u < 1) { const a = lim(u / .42), b = lim((u - .42) / .58); m.bola(b ? mezcla(-.8, 4, b) : mezcla(-8.5, -2.4, a), .45 + .9 * Math.sin(b * Math.PI), b ? mezcla(zs[p.s] * .2, zs[p.s], b) : 0, .36, BLANCO); }
        else if (p.mal && u < 1.9) { const r = (u - 1) / .9; m.bola(4 - 3.2 * r, .45 + 3 * Math.sin(r * 2.6), -1.5 * r, .36, ROJO, { alfa: 1 - entraF(r) }); }
      }
      for (const [c, n] of [[CH1, 1], [CH2, 2]]) if (t >= c && t < c + 2.2) m.cartel(`health check failed ${n}/2`, 5, 6.6, 0, { px: 46, escala: rebote(lim((t - c) / .4)), fondo: ROJO, alfa: 1 - lim((t - c - 1.8) / .4) });
      const mal = ped.filter(p => p.mal && t >= p.t + .95).length;
      m.numero(String(mal), `failed ${mal === 1 ? 'request' : 'requests'} in this demo`, 1475, { alfa: e === 0 ? 0 : 1 - T.P(4, 0, .3) });
    },
  };
};

// Cuarteto de Anscombe (1973): los puntos se mueven y los números no.
const ANSCOMBE = (() => { const x = [10, 8, 13, 9, 11, 14, 6, 4, 12, 7, 5]; return [
  [x, [8.04, 6.95, 7.58, 8.81, 8.33, 9.96, 7.24, 4.26, 10.84, 4.82, 5.68]],
  [x, [9.14, 8.14, 8.74, 8.77, 9.26, 8.1, 6.13, 3.1, 9.13, 7.26, 4.74]],
  [x, [7.46, 6.77, 12.74, 7.11, 7.81, 8.84, 6.08, 5.39, 8.15, 6.42, 5.73]],
  [[8, 8, 8, 8, 8, 8, 8, 19, 8, 8, 8], [6.58, 5.76, 7.71, 8.84, 8.47, 7.04, 5.25, 12.5, 5.56, 7.91, 6.89]]]; })();
ANIMACIONES.anscombe = T => {
  const cambios = [[T.S(1) + 2.2, 0, 1], [T.S(2) + .2, 1, 2], [T.S(2) + 2.9, 2, 3]], media = a => a.reduce((s, v) => s + v) / a.length, son = [];
  for (const [t] of cambios) for (let i = 0; i < 11; i++) son.push({ t: t + .5 + i * .04, tipo: 'nota', f: 330 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24][i] / 12) });
  return {
    sonidos: son,
    cuadro(m, t) {
      const e = T.escena(t), X = x => (x - 11.5) * .62, Y = y => (y - 2) * .62, r = x => 3 + .5 * x;
      Object.assign(m.cam, { x: 0, y: 3.3, z: 0, giro: -.3 + .24 * Math.sin(t * .42), alto: .24, dist: 24, cy: 1060 });
      let a = 0, b = 0, t0 = 0; for (const c of cambios) if (t >= c[0]) [t0, a, b] = c;
      m.caja(0, 0, 1, 12.2, 7.6, .4, BLANCO, { orden: 9 });
      for (let g = 4; g <= 12; g += 2) m.linea([-6, Y(g), .78], [6, Y(g), .78], '#C9C9C9', 2, { orden: 7 });
      m.linea([X(3.4), Y(r(3.4)), .7], [X(19.6), Y(r(19.6)), .7], TINTA, 7, { orden: 5 });
      ANSCOMBE[0][0].forEach((_, i) => {
        const u = suave(lim((t - t0 - i * .035) / .8)), x = X(mezcla(ANSCOMBE[a][0][i], ANSCOMBE[b][0][i], u)), y = Y(mezcla(ANSCOMBE[a][1][i], ANSCOMBE[b][1][i], u)), n = rebote(lim((t + .6 - i * .05) / .5));
        m.bola(x, y, .45 - Math.sin(u * Math.PI) * 2.2, .34 * n, ROJO, { sombra: false, orden: -2 });
      });
      const alfa = e === 0 ? 0 : 1 - T.P(3, 0, .3);
      m.numero(media(ANSCOMBE[b][1]).toFixed(1), 'average', 1475, { px: 130, alfa });
      m.numero('0.82', 'correlation', 1475, { x: 400, px: 130, alfa });
      m.numero(`${b + 1}/4`, 'dataset', 1475, { x: 800, px: 130, alfa });
    },
  };
};

// Tablero de Galton: 8 rebotes al azar por bola (semilla fija), 300 bolas.
ANIMACIONES.galton = T => {
  const az = azarCon(20261), FIL = 8, N = 300, ini = -1.2, fin = T.S(3) - 2.4, DUR = 2, bolas = [], pila = Array(9).fill(0);
  for (let i = 0; i < N; i++) { const dirs = Array.from({ length: FIL }, () => az() < .5 ? 0 : 1), c = dirs.reduce((a, b) => a + b); bolas.push({ t: ini + (fin - ini) * (i / N) ** .8, dirs, c, n: pila[c]++ }); }
  return {
    sonidos: bolas.filter((b, i) => b.t + DUR > 0 && i % 3 === 0).map(b => ({ t: b.t + DUR, tipo: 'toc', f: 320 + b.c * 90 })),
    cuadro(m, t) {
      const e = T.escena(t), A = 1.25, TOP = 10.6, PASO = .62, BASE = TOP - FIL * PASO, R = .19;
      Object.assign(m.cam, { x: 0, y: 5.1, z: 0, giro: .34 * Math.sin(t * .32 + .6), alto: .2, dist: 29, cy: 1030 });
      m.caja(0, 0, 1.3, 11.9, 11.6, .4, BLANCO, { orden: 9 });
      for (let f = 0; f < FIL; f++) for (let k = 0; k <= f; k++) m.bola((k - f / 2) * A, TOP - f * PASO - .25, .55, .13, TINTA, { sombra: false, orden: 2 });
      for (let k = 0; k <= 9; k++) m.caja((k - 4.5) * A, 0, .2, .08, 4.9, 1.6, TINTA, { sombra: false, linea: 1, orden: 1 });
      let caidas = 0;
      for (const b of bolas) {
        const u = t - b.t; if (u < 0) continue;
        const xf = (b.c - 4) * A + (b.n % 3 - 1) * .385, yf = R + Math.floor(b.n / 9) * .37, zf = .2 + (Math.floor(b.n / 3) % 3 - 1) * .39;
        if (u >= DUR) { caidas++; m.bola(xf, yf, zf, R, m.fondo, { sombra: false }); continue; }
        const p = u / 1.5 * FIL, f = Math.floor(p), r = p - f;
        if (f < FIL) {
          const x0 = b.dirs.slice(0, f).reduce((a, d) => a + d - .5, 0), x1 = x0 + b.dirs[f] - .5;
          m.bola(mezcla(x0, x1, r) * A, TOP - f * PASO + .1 + .28 * Math.sin(r * Math.PI) - PASO * r * r, .45, R, ROJO, { sombra: false, orden: -1 });
        } else { const q = entraF(lim((u - 1.5) / .5)); m.bola(mezcla((b.c - 4) * A, xf, q), mezcla(BASE + .1, yf, q), mezcla(.45, zf, q), R, ROJO, { sombra: false, orden: -1 }); }
      }
      m.numero(String(caidas), 'balls down', 1475, { px: 120, alfa: e === 0 ? 0 : 1 - T.P(3, 0, .3) });
    },
  };
};
