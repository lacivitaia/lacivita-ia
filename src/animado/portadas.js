// Escenas 3D fijas para las portadas de los posts (campo "dibujo" de la lámina). Una idea por escena; el rojo marca el problema.
// La escena ocupa la mitad de abajo: cy es la altura, en píxeles de la lámina, del punto al que mira la cámara.
const SUBE = 380; // la lámina es un recorte del lienzo vertical de los reels
const mirar = (m, o) => Object.assign(m.cam, { x: 0, y: 0, z: 0, giro: .5, alto: .42, dist: 22 }, o, { cy: o.cy + SUBE });
const punteado = (m, pts, o = {}) => pts.forEach((p, i) => m.linea(p, pts[(i + 1) % pts.length], o.color || TINTA, o.ancho || 4, { rayas: o.rayas || [10, 11], alfa: o.alfa, orden: o.orden }));

const DIBUJOS = {
  carpeta(m) {
    mirar(m, { x: .2, y: 1.6, z: .3, giro: .42, alto: .34, dist: 21.5, cy: 905 });
    const z = 1.5, atras = [[-4.1, 0], [4.1, 0], [4.1, 4.3], [-.5, 4.3], [-1.2, 5.1], [-4.1, 5.1]].map(p => [...p, z]);
    const tapa = [[-4.1, 0, z], [4.1, 0, z], [4.6, 3.5, z - 1.5], [-3.6, 3.5, z - 1.5]], raya = { color: ROJO, ancho: 10, rayas: [26, 22] };
    m.cara(atras, BLANCO, { alfa: .42, orden: 20 }); punteado(m, atras, { ...raya, orden: 19 });
    m.cara(tapa, BLANCO, { alfa: .25, orden: 12 }); punteado(m, tapa, { ...raya, orden: 11 });
    ['logs/a', 'logs/b', 'logs/c', 'img/a'].forEach((k, i) => m.caja(-3.3 + i * 2.2, 0, -1.9, 1.9, 1.5, 1.2, TINTA, { frente: k, tam: .62 }));
  },
  bandejaVacia(m) {
    mirar(m, { y: .6, giro: .62, alto: .52, dist: 22.5, cy: 870 });
    m.caja(0, 0, 0, 8.6, .45, 8.6, BLANCO, { orden: 100 });
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
      const x = (i - 2) * 1.6, z = (j - 2) * 1.6;
      if (i === 2 && j === 1) m.caja(x, .45, z, 1.75, 1.9, 1.75, ROJO, { frente: 'NULL', tinta: BLANCO, tam: .85 });
      else punteado(m, [[-.6, -.6], [.6, -.6], [.6, .6], [-.6, .6]].map(([a, b]) => [x + a, .46, z + b]), { alfa: .6, orden: 50 });
    }
    m.cartel('0 rows', 2.6, .2, -6.4, { px: 54 });
  },
  laQueSeEscapa(m) {
    mirar(m, { x: -.2, y: .2, z: -.8, giro: .62, alto: .58, dist: 23.5, cy: 885 });
    const u = .82, y = .4, x = -1.5 * u;
    m.caja(0, 0, 0, 8.8, y, 8.8, TINTA, { orden: 100 });
    for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) if (i !== 3 || j) m.bola((i - 4.5) * u, y + .37, (j - 4.5) * u, .37, BLANCO);
    [[-4.6, .95, .18], [-5, .85, .3]].forEach(([z, h, a]) => m.bola(x, h, z, .37, ROJO, { alfa: a, sombra: false }));
    m.bola(x - .1, .62, -5.9, .62, ROJO, { orden: -3 });
    m.cartel('missed', x + 2, .5, -6.2, { fondo: ROJO, px: 50 });
  },
  recuerda(m) {
    mirar(m, { y: 1.7, giro: .42, alto: .36, dist: 20, cy: 915 });
    m.caja(-2.8, 0, 0, 3.4, 3.4, 3, TINTA, { frente: 'add()', tam: 1.1 });
    m.caja(2.7, 0, 0, 3.8, .4, 3.2, BLANCO, { frente: 'items', tam: .34, orden: 5 });
    m.caja(2.7, .4, 0, 2.6, 1.6, 2, ROJO, { frente: '1', tinta: BLANCO, tam: 1.1 });
    m.caja(2.7, 2, 0, 2.6, 1.6, 2, TINTA, { frente: '2', tam: 1.1 });
    m.cartel('from the last call', 3.2, -.9, -2.6, { fondo: ROJO, px: 46 });
  },
  menosUno(m) {
    mirar(m, { y: 2.7, giro: .48, alto: .26, dist: 21.5, cy: 900 });
    m.caja(-1.9, 0, 0, 3, 5.7, 3, ROJO, { frente: '-1', tinta: BLANCO, tam: 2.1 });
    m.caja(2.6, 0, 0, 2.3, 1.5, 2.3, TINTA, { frente: '3', tam: 1.15 });
  },
  favorita(m) {
    mirar(m, { y: 2.6, giro: .45, alto: .3, dist: 22, cy: 905 });
    m.caja(-3.4, 0, 0, 2.6, .5, 2.4, TINTA, { frente: 'right', tam: .42 });
    m.caja(0, 0, 0, 2.6, 5.6, 2.4, ROJO, { frente: 'wrong', tinta: BLANCO, tam: .95 });
    m.caja(3.4, 0, 0, 2.6, .3, 2.4, TINTA);
    m.cartel('temperature 0', 3.2, -.9, -2, { px: 46 });
  },
  promedio(m) {
    mirar(m, { x: .1, y: 2.3, giro: .36, alto: .26, dist: 20.5, cy: 890 });
    const pagos = [900, 950, 1000, 1050, 9000], k = 5.4 / 9000, y = 2580 * k;
    pagos.forEach((v, i) => m.caja(-4 + i * 2, 0, 0, 1.5, v * k, 1.5, TINTA, { frente: v > 2000 ? 'boss' : '', tam: .62 }));
    const p = [[-5.2, y, -1.1], [3.15, y, -1.1], [3.15, y, 1.1], [-5.2, y, 1.1]];
    m.cara(p, ROJO, { alfa: .28, orden: 5 }); punteado(m, p, { color: ROJO, ancho: 8, rayas: [24, 18], orden: 4 });
    m.cartel('average', -2.2, y + 1, 0, { fondo: ROJO, px: 50 });
  },
  unSoloApoyo(m) {
    mirar(m, { y: 2.8, giro: .42, alto: .24, dist: 20, cy: 900 });
    m.bola(0, 1.15, 0, 1.15, ROJO, { orden: 3 });
    m.caja(0, 2.3, 0, 8.6, .4, 3, BLANCO, { orden: 2 });
    for (const x of [-2.5, 2.5]) m.caja(x, 2.7, 0, 2.5, 2.8, 2.3, TINTA, { frente: 'server', tam: .68 });
    m.cartel('same zone', 3.4, .9, 0, { fondo: ROJO, px: 50 });
  },
  carritoAjeno(m) {
    mirar(m, { x: .3, y: 2, giro: .42, alto: .34, dist: 20.5, cy: 920 });
    m.caja(-1.6, 0, 0, 4.2, 2.9, 3.2, TINTA, { frente: 'Lambda', tam: 1 });
    m.caja(-1.6, 2.9, 0, 2, 1.5, 1.6, ROJO, { frente: 'book', tinta: BLANCO, tam: .68 });
    m.cartel("last user's cart", 2.5, 4.1, 0, { fondo: ROJO, px: 44 });
    m.bola(3.9, .8, -1, .8, BLANCO); m.cartel('new user', 3.9, 2.3, -1, { px: 44 });
  },
  gemelos(m) {
    mirar(m, { y: 2.6, giro: .4, alto: .28, dist: 22.5, cy: 915 });
    [['EC2', 'Virtual Machines'], ['Lambda', 'Functions'], ['S3', 'Blob Storage']].forEach(([a, b], i) => {
      const y = (2 - i) * 1.6;
      m.caja(-2.7, y, 0, 3.6, 1.6, 2.2, TINTA, { frente: a, tam: .74 }); m.caja(2.7, y, 0, 3.6, 1.6, 2.2, BLANCO, { frente: b, tam: .74 });
      m.linea([-.85, y + .8, -1.1], [.85, y + .8, -1.1], ROJO, 13);
    });
    m.cartel('AWS', -2.7, 5.6, 0, { px: 50 }); m.cartel('Azure', 2.7, 5.6, 0, { px: 50, fondo: BLANCO });
  },
  bajaAlDos(m) {
    mirar(m, { y: 2.2, giro: .45, alto: .34, dist: 20, cy: 885 });
    m.caja(-2.1, 0, 0, 4, 1.5, 3, TINTA, { frente: '2', tam: 1.2, orden: 3 });
    m.caja(2.1, 0, 0, 4, 3.6, 3, TINTA, { frente: '3', tam: 1.9 });
    [[.15, 4.5, .18], [-.6, 4.1, .32], [-1.2, 3.4, .5]].forEach(([x, y, a]) => m.bola(x, y, 0, .8, ROJO, { alfa: a, sombra: false }));
    m.bola(-1.7, 2.35, 0, .85, ROJO); m.cartel('2.5', -3.2, 3.9, 0, { fondo: ROJO, px: 56 });
  },
  aros(m) {
    mirar(m, { y: 1.8, giro: .34, alto: .3, dist: 20, cy: 910 });
    ['enumerate', 'zip', 'Counter', 'any'].forEach((k, i) => {
      const x = -4.2 + i * 2.8, q = j => [x + 1.25 * Math.cos(j * .2244) * .6, 2.3 + 1.6 * Math.sin(j * .2244), 1.25 * Math.cos(j * .2244) * -.8];
      for (let j = 0; j < 28; j++) m.linea(q(j), q(j + 1), TINTA, 20);
      m.caja(x, 0, 0, 2.3, .7, 1, TINTA, { frente: k, tam: .46 });
    });
    [[-2.6, .18], [-2, .3], [-1.4, .5]].forEach(([x, a]) => m.bola(x, 2.3, 0, .62, ROJO, { alfa: a, sombra: false }));
    m.bola(-.6, 2.3, 0, .66, ROJO);
  },
  escalera(m) {
    mirar(m, { y: 2.2, giro: .34, alto: .3, dist: 20, cy: 910 });
    for (let i = 0; i < 9; i++) m.caja(-4.6 + i * 1.15, 0, 0, 1.15, .7 + i * .52, 2.4, TINTA, { frente: i + 1, tam: .55 });
    m.bola(-4.6, 1.2, 0, .5, ROJO);
  },
  circuito(m) {
    mirar(m, { giro: .55, alto: .62, dist: 22, cy: 905 });
    const p = [[-1, 1], [0, 1], [1, 1], [1, 0], [0, 0], [-1, 0], [-1, -1], [0, -1], [1, -1]].map(([x, z]) => [x * 3.1, z * 2.9]);
    p.forEach(([x, z], i) => {
      m.caja(x, 0, z, 2, 1.1, 1.8, TINTA, { arriba: i + 1, tam: 1.2 });
      if (i < 8) { const [a, b] = p[i + 1]; m.caja((x + a) / 2, 0, (z + b) / 2, a === x ? .7 : 1.1, .5, a === x ? 1.1 : .7, BLANCO, { sombra: false }); }
    });
    m.bola(p[0][0] - 1.9, .6, p[0][1], .6, ROJO);
  },
  subida(m) {
    mirar(m, { y: 2.4, giro: .34, alto: .34, dist: 22.5, cy: 880 });
    for (let i = 0; i < 9; i++) {
      const f = Math.floor(i / 3), x = ((f % 2 ? 2 - i % 3 : i % 3) - 1) * 3.1, y = .1 + i * .52, z = f * 2.2 - 2.2;
      m.caja(x, y, z, 2.5, .95, 1.5, TINTA, { frente: i + 1, tam: .78 });
      if (!i) m.bola(x, y + 1.45, z, .5, ROJO);
    }
  },
  piramide(m) {
    mirar(m, { y: 2.5, giro: .42, alto: .28, dist: 20, cy: 915 });
    let n = 1;
    [4, 3, 2].forEach((c, f) => { for (let i = 0; i < c; i++) m.caja((i - (c - 1) / 2) * 2.2, f * 1.6, 0, 2.15, 1.58, 2.1, TINTA, { frente: n++, tam: 1 }); });
    m.bola(0, 5.5, 0, .7, ROJO);
  },
  repetida(m) {
    mirar(m, { y: 1.6, giro: .45, alto: .38, dist: 20, cy: 910 });
    m.caja(0, 0, 0, 8.4, .8, 4, BLANCO, { frente: 'Set', tam: .62, orden: 5 });
    m.caja(-2.1, .8, 0, 2.8, 2.6, 2.4, TINTA, { frente: 'ana', tam: 1.05 }); m.caja(2.1, .8, 0, 2.8, 2.6, 2.4, ROJO, { frente: 'ana', tinta: BLANCO, tam: 1.05 });
    m.cartel('size 2', 2.7, -.6, -3, { px: 52 });
  },
  ventaInflada(m) {
    mirar(m, { y: 2.6, giro: .45, alto: .28, dist: 23, cy: 925 });
    m.caja(-2.4, 0, 0, 2.9, 3, 2.6, TINTA, { frente: '150', tam: 1.1 });
    m.caja(2.4, 0, 0, 2.9, 3, 2.6, TINTA, { frente: '150', tam: 1.1 }); m.caja(2.4, 3, 0, 2.9, 2, 2.6, ROJO, { frente: '+100', tinta: BLANCO, tam: 1 });
    m.cartel('before', -2.4, 4.4, 0, { px: 46 }); m.cartel('after the JOIN', 2.4, 6.1, 0, { px: 46 });
  },
  anoCorrido(m) {
    mirar(m, { y: 2.5, giro: .45, alto: .3, dist: 22, cy: 910 });
    [[-2.4, 'yyyy', '2026', TINTA], [2.4, 'YYYY', '2027', ROJO]].forEach(([x, letra, ano, c]) => {
      m.caja(x, 0, 0, 3.6, 2, 2.6, BLANCO, { frente: letra, tam: 1.1 }); m.caja(x, 2, 0, 3.6, 2.4, 2.6, c, { frente: ano, tinta: BLANCO, tam: 1.4 });
    });
  },
  fachada(m) {
    mirar(m, { x: -.8, y: 1.9, z: .6, giro: .62, alto: .3, dist: 19, cy: 915 });
    m.caja(0, 0, -.6, 6.6, 4, .25, BLANCO, { frente: '100%', tam: 2.3 });
    for (const x of [-2.9, -1.2]) { m.linea([x, 3.4, -.4], [x, 0, 4.4], ROJO, 20, { orden: 6 }); m.linea([x, 1.7, -.4], [x, 1.7, 2], ROJO, 14, { orden: 6 }); }
  },
  titere(m) {
    mirar(m, { y: 3.1, giro: .36, alto: .22, dist: 21, cy: 915 });
    m.caja(0, 4.1, 0, 4.6, 2.5, .2, BLANCO, { sombra: false });
    m.linea([-2.3, 6.6, -.12], [0, 5.1, -.12], TINTA, 5, { orden: -2 }); m.linea([2.3, 6.6, -.12], [0, 5.1, -.12], TINTA, 5, { orden: -2 });
    m.caja(0, .5, 0, 3.8, 2, 2, TINTA, { frente: 'assistant', tam: .8 });
    for (const [x, z] of [[-1.75, -.85], [1.75, -.85], [-1.75, .85], [1.75, .85]]) m.linea([x * .9, 4.1, 0], [x, 2.5, z], ROJO, 8, { orden: -1 });
    m.bola(0, 5.15, -.2, .34, ROJO, { sombra: false, orden: -4 });
  },
};
