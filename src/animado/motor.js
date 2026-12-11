// Motor 3D mínimo sobre canvas: cajas, esferas y carteles con perspectiva. Corre en el navegador.
const W = 1080, H = 1920, TINTA = '#121212', BLANCO = '#FFFFFF', ROJO = '#E0312B';
const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const mezcla = (a, b, k) => a + (b - a) * k;
const suave = x => x * x * (3 - 2 * x), sale = x => 1 - (1 - x) ** 3, entraF = x => x * x;
const rebote = x => x === 0 || x === 1 ? x : 1 + 2 ** (-9 * x) * Math.sin((x * 10 - .75) * 2.094);
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const tono = (a, b, k) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(mezcla(v, y[i], k)).toString(16).padStart(2, '0')).join(''); };
const azarCon = s => () => (s = s * 16807 % 2147483647) / 2147483647;
const miles = n => Math.round(n).toLocaleString('en-US');

function crearMotor(ctx, fondo) {
  const m = { cam: { x: 0, y: 0, z: 0, giro: .5, alto: .5, dist: 20, cy: 1120 }, fondo, baja: 0 }, F = 1700;
  let cosas = [], sombras = [], encima = [];
  const ver = (x, y, z) => {
    const c = m.cam, dx = x - c.x, dy = y - c.y, dz = z - c.z, cg = Math.cos(c.giro), sg = Math.sin(c.giro), ca = Math.cos(c.alto), sa = Math.sin(c.alto);
    const x1 = dx * cg - dz * sg, z1 = dx * sg + dz * cg, prof = z1 * ca - dy * sa, s = F / Math.max(1, c.dist * (1 + .8 * m.baja) + prof);
    return [W / 2 + x1 * s, mezcla(c.cy, 1400, m.baja) - (dy * ca + z1 * sa) * s, s, prof];
  };
  m.ver = ver;
  const poli = (pts, relleno, borde, ancho = 3) => {
    ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
    if (relleno) { ctx.fillStyle = relleno; ctx.fill(); }
    if (borde) { ctx.strokeStyle = borde; ctx.lineWidth = ancho; ctx.lineJoin = 'round'; ctx.stroke(); }
  };
  const visible = ([a, b, c]) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0;
  // Texto pegado a una cara: esq = [abajo-izq, abajo-der, arriba-izq]
  const escribir = (txt, color, [a, b, c], w, h, tam) => {
    const U = 100;
    ctx.save();
    ctx.transform((b[0] - a[0]) / (w * U), (b[1] - a[1]) / (w * U), (a[0] - c[0]) / (h * U), (a[1] - c[1]) / (h * U), c[0], c[1]);
    ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    let px = (tam || h * .5) * U; ctx.font = `700 ${px}px Bahnschrift`;
    const lineas = String(txt).split('\n'), ancho = Math.max(...lineas.map(l => ctx.measureText(l).width)), max = w * U * .88;
    if (ancho > max) { px *= max / ancho; ctx.font = `700 ${px}px Bahnschrift`; }
    lineas.forEach((l, i) => ctx.fillText(l, w * U / 2, h * U / 2 + (i - (lineas.length - 1) / 2) * px * 1.08 + px * .05));
    ctx.restore();
  };
  // Caja apoyada en y; x, z son el centro de la base
  m.caja = (x, y, z, w, h, d, color, o = {}) => {
    const k = o.alfa ?? 1; if (k <= 0 || h <= .001) return;
    if (o.sombra !== false && y > -h) sombras.push({ x, z, w, d, y: Math.max(0, y), h, k });
    cosas.push({ prof: ver(x, y + h / 2, z)[3] + (o.orden || 0), dibujar() {
      const X = [x - w / 2, x + w / 2], Y = [y, y + h], Z = [z - d / 2, z + d / 2], v = (i, j, l) => ver(X[i], Y[j], Z[l]);
      const osc = color === TINTA, borde = o.borde ?? (osc ? '#000000' : TINTA);
      const luz = osc ? '#3A3A3A' : tono(color, '#FFFFFF', .35), med = osc ? '#1B1B1B' : color, baja = osc ? '#060606' : tono(color, TINTA, .28);
      ctx.globalAlpha = k;
      const caras = [
        [[v(0, 0, 0), v(1, 0, 0), v(1, 1, 0), v(0, 1, 0)], med, o.frente, w, h],
        [[v(0, 0, 1), v(0, 0, 0), v(0, 1, 0), v(0, 1, 1)], baja, o.lado, d, h],
        [[v(1, 0, 0), v(1, 0, 1), v(1, 1, 1), v(1, 1, 0)], baja, o.lado, d, h],
        [[v(0, 1, 0), v(1, 1, 0), v(1, 1, 1), v(0, 1, 1)], luz, o.arriba, w, d],
      ];
      for (const [q, c, txt, a, b] of caras) if (visible(q)) {
        poli(q, c, borde, o.linea ?? 3);
        if (txt != null && txt !== '') escribir(txt, o.tinta || (osc ? BLANCO : TINTA), [q[0], q[1], q[3]], a, b, o.tam);
      }
      ctx.globalAlpha = 1;
    } });
  };
  m.bola = (x, y, z, r, color, o = {}) => {
    const k = o.alfa ?? 1; if (k <= 0 || r <= 0) return;
    if (o.sombra !== false) sombras.push({ x, z, r, y: Math.max(0, y - r), k });
    const p = ver(x, y, z);
    cosas.push({ prof: p[3] + (o.orden || 0), dibujar() {
      const R = r * p[2], g = ctx.createRadialGradient(p[0] - R * .35, p[1] - R * .4, R * .1, p[0], p[1], R * 1.05), osc = color === TINTA;
      g.addColorStop(0, osc ? '#6A6A6A' : tono(color, '#FFFFFF', .75)); g.addColorStop(.45, osc ? '#262626' : color); g.addColorStop(1, osc ? '#000000' : tono(color, TINTA, .35));
      ctx.globalAlpha = k; ctx.beginPath(); ctx.arc(p[0], p[1], R, 0, 7); ctx.fillStyle = g; ctx.fill();
      if (!osc) { ctx.strokeStyle = TINTA; ctx.lineWidth = Math.min(3, R * .12); ctx.stroke(); }
      ctx.globalAlpha = 1;
    } });
  };
  m.linea = (a, b, color = TINTA, ancho = 4, o = {}) => {
    const p = ver(...a), q = ver(...b);
    cosas.push({ prof: (p[3] + q[3]) / 2 + (o.orden || 0), dibujar() {
      ctx.globalAlpha = o.alfa ?? 1; ctx.strokeStyle = color; ctx.lineWidth = ancho; ctx.lineCap = 'round'; ctx.setLineDash(o.rayas || []);
      ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
    } });
  };
  m.cara = (pts, relleno, o = {}) => {
    const q = pts.map(p => ver(...p));
    cosas.push({ prof: q.reduce((s, p) => s + p[3], 0) / q.length + (o.orden || 0), dibujar() { ctx.globalAlpha = o.alfa ?? 1; poli(q, relleno, o.borde, o.ancho); ctx.globalAlpha = 1; } });
  };
  // Cartel siempre de frente, anclado a un punto del espacio
  m.cartel = (txt, x, y, z, o = {}) => {
    const k = o.alfa ?? 1; if (k <= 0) return;
    const p = ver(x, y, z);
    encima.push(() => {
      const px = (o.px || 44) * (o.escala ?? 1); if (px < 1) return;
      ctx.globalAlpha = k; ctx.font = `700 ${px}px Bahnschrift`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const w = ctx.measureText(txt).width + px * 1.1, h = px * 1.6, cx = lim(p[0], w / 2 + 50, W - w / 2 - 50);
      if (o.fondo !== null) { ctx.fillStyle = o.fondo || TINTA; ctx.beginPath(); ctx.roundRect(cx - w / 2, p[1] - h / 2, w, h, h * .28); ctx.fill(); }
      ctx.fillStyle = o.color || (o.fondo === null || o.fondo === BLANCO ? TINTA : BLANCO); ctx.fillText(txt, cx, p[1] + px * .06); ctx.globalAlpha = 1;
    });
  };
  // Número grande fijo en pantalla
  m.numero = (txt, sub, y = 1500, o = {}) => encima.push(() => {
    const k = o.alfa ?? 1; if (k <= 0) return;
    ctx.globalAlpha = k; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = o.color || TINTA;
    ctx.font = `700 ${o.px || 150}px Bahnschrift`; ctx.fillText(txt, o.x ?? 90, y);
    ctx.font = '600 42px Bahnschrift'; ctx.fillText(sub, (o.x ?? 90) + 4, y + 56); ctx.globalAlpha = 1;
  });
  m.empezar = () => { cosas = []; sombras = []; encima = []; };
  m.terminar = () => {
    const g = ctx.createRadialGradient(W / 2, 1000, 200, W / 2, 1000, 1250);
    g.addColorStop(0, tono(fondo, '#FFFFFF', .22)); g.addColorStop(.55, fondo); g.addColorStop(1, tono(fondo, TINTA, .1));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // Grilla del piso: se desvanece con la distancia
    const c = m.cam, u = m.paso || 2, cx = Math.round(c.x / u) * u, cz = Math.round(c.z / u) * u, n = 14;
    ctx.lineWidth = 2; ctx.strokeStyle = TINTA;
    for (let i = -n; i <= n; i++) for (let j = -n; j < n; j++) {
      const a = .13 * Math.max(0, 1 - Math.hypot(i, j) / n); if (a <= 0) continue;
      for (const [p, q] of [[[cx + i * u, 0, cz + j * u], [cx + i * u, 0, cz + (j + 1) * u]], [[cx + j * u, 0, cz + i * u], [cx + (j + 1) * u, 0, cz + i * u]]]) {
        const s = ver(...p), e = ver(...q); ctx.globalAlpha = a; ctx.beginPath(); ctx.moveTo(s[0], s[1]); ctx.lineTo(e[0], e[1]); ctx.stroke();
      }
    }
    ctx.save(); ctx.filter = 'blur(9px)';
    for (const s of sombras) {
      const alto = s.y, dx = .25 + alto * .3, dz = .2 + alto * .12; ctx.globalAlpha = s.k * .34 / (1 + alto * .35);
      if (s.r) { const r = s.r * (1 + alto * .06), q = []; for (let i = 0; i < 18; i++) q.push(ver(s.x + dx + r * Math.cos(i * .349), 0, s.z + dz + r * Math.sin(i * .349))); poli(q, TINTA); }
      else {
        const l = Math.min(1.6, (s.h || 0) * .3), a = s.x - s.w / 2, b = s.x + s.w / 2, e = s.z - s.d / 2, f = s.z + s.d / 2, o = alto * .3;
        poli([[a + o, 0, e], [b + o, 0, e], [b + o + l, 0, e + l * .6], [b + o + l, 0, f + l * .6], [a + o + l, 0, f + l * .6], [a + o, 0, f]].map(p => ver(...p)), TINTA);
      }
    }
    ctx.restore(); ctx.globalAlpha = 1;
    cosas.sort((a, b) => b.prof - a.prof).forEach(x => x.dibujar());
    encima.forEach(f => f());
  };
  return m;
}
