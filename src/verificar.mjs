// Ejecuta cada lámina con "codigo" + "salida" y compara con lo que muestra la imagen.
// Python: pyodide · Java: JDK local · SQL: SQLite de Node · C/C++: godbolt.org (solo viaja el fragmento)
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { leerPiezas, archivos } from './piezas.mjs';

let py;
const correr = {
  async python(c) {
    py ??= await (await import('pyodide')).loadPyodide();
    const out = []; py.setStdout({ batched: s => out.push(s) });
    const g = py.globals.get('dict')(); py.runPython(c, { globals: g }); return out.join('\n');
  },
  async java(c) {
    const d = mkdtempSync(join(tmpdir(), 'lcv-'));
    try {
      writeFileSync(join(d, 'Main.java'), `import java.util.*; import java.time.*; import java.time.format.*;\npublic class Main { public static void main(String[] args_) {\n${c}\n} }`);
      return execFileSync('java', [join(d, 'Main.java')], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    } finally { rmSync(d, { recursive: true }); }
  },
  async sql(c) {
    const { DatabaseSync } = await import('node:sqlite');
    const db = new DatabaseSync(':memory:'), partes = c.split(';').map(x => x.trim()).filter(Boolean), ultima = partes.pop();
    partes.forEach(x => db.exec(x));
    const r = db.prepare(ultima).all();
    return r.length ? r.map(f => Object.values(f).map(v => v ?? 'NULL').join(' | ')).join('\n') : '(0 rows)';
  },
  async cpp(c) {
    const r = await fetch('https://godbolt.org/api/compiler/g132/compile', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ source: `#include <bits/stdc++.h>\nusing namespace std;\nint main() {\n${c}\n}`, options: { userArguments: '-std=c++20', filters: { execute: true }, compilerOptions: { executorRequest: true } } }),
    });
    const j = await r.json(); if (!j.stdout) throw new Error(JSON.stringify(j).slice(0, 200));
    return j.stdout.map(x => x.text).join('\n');
  },
};
const limpiar = s => s.replace(/\r/g, '').split('\n').map(x => x.trimEnd()).join('\n').trim();
let mal = 0;
for (const p of leerPiezas(process.argv[2])) {
  if (p.texto?.length > 2200) { mal++; console.error('MAL ', p.id, 'texto de más de 2200 caracteres'); }
  if ((p.texto?.match(/#[\p{L}\d_]+/gu) || []).length > 30) { mal++; console.error('MAL ', p.id, 'más de 30 hashtags'); }
  // jsDelivr no entrega más de 50 MB por corrida: ver ERRORES.md
  for (const a of archivos(p)) if (statSync(a, { throwIfNoEntry: false })?.size > 15e6) { mal++; console.error('MAL ', p.id, a, 'pesa más de 15 MB'); }
  if (p.serie === 'quiz') {
    // La letra del título tiene que ser la opción que coincide con la salida real
    const [q, r] = p.laminas, letra = r?.titulo.match(/^([A-D])\. /)?.[1], op = q.opciones?.['ABCD'.indexOf(letra)];
    if (p.formato !== 'historia' || p.laminas.length !== 2 || !op || (r.salida && op !== r.salida) || (q.codigo && q.codigo !== r.codigo)) { mal++; console.error('MAL ', p.id, 'la respuesta no coincide con las opciones'); }
  }
  for (const [i, s] of (p.laminas || p.escenas).entries()) {
    if (!s.codigo) continue;
    if (!s.salida) { console.log('--  ', p.id, i + 1, 'código sin salida: no se ejecutó'); continue; }
    try {
      const real = limpiar(await correr[s.lenguaje || p.lenguaje]((s.previo || '') + '\n' + s.codigo));
      if (real !== limpiar(s.salida)) throw new Error(`esperaba ${JSON.stringify(s.salida)} y dio ${JSON.stringify(real)}`);
      console.log('ok  ', p.id, i + 1);
    } catch (e) { mal++; console.error('MAL ', p.id, i + 1, e.message); }
  }
}
process.exit(mal ? 1 : 0);
