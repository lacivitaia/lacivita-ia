import puppeteer from 'puppeteer-core';
import { existsSync } from 'node:fs';
export async function abrir() {
  const ruta = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
  if (!ruta) throw new Error('No encontré Chrome ni Edge');
  return puppeteer.launch({ executablePath: ruta, headless: true, args: ['--hide-scrollbars'] });
}
export async function cargar(nav, html, [width, height]) {
  const p = await nav.newPage();
  await p.setViewport({ width, height });
  await p.setContent(html);
  await p.evaluate(() => document.fonts.ready.then(() => 1));
  // Nada puede salirse de su zona: mejor frenar que publicar una lámina cortada.
  const mal = await p.evaluate(() => [...document.querySelectorAll('.centro')].flatMap((c, i) => {
    const z = c.getBoundingClientRect();
    return [...c.querySelectorAll('h1,p,pre,li,.codigo,.fila')].filter(e => {
      const r = e.getBoundingClientRect();
      return r.top < z.top + 8 || r.bottom > z.bottom - 8 || r.right > z.right + 1 || e.scrollWidth > e.clientWidth + 2;
    }).map(e => `lámina ${i + 1}: <${e.tagName}> ${e.textContent.slice(0, 40)}`);
  }));
  if (mal.length) throw new Error('El contenido no entra: ' + mal.join(' | '));
  return p;
}
