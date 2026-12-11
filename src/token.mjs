// Comprueba el token de .env sin mostrarlo. Con --github lo guarda como secreto del repositorio.
import { execFileSync } from 'node:child_process';
process.loadEnvFile('.env');
const t = process.env.IG_TOKEN;
if (!t) { console.error('IG_TOKEN está vacío en .env'); process.exit(1); }
const pedir = async (ruta, q) => {
  const r = await fetch(`https://graph.facebook.com/v27.0/${ruta}?${new URLSearchParams(q)}`, { headers: { Authorization: `Bearer ${t}` } });
  const j = await r.json(); if (j.error) throw new Error(j.error.message); return j;
};
try {
  const cuentas = (await pedir('me/assigned_instagram_accounts', { fields: 'id,username' })).data || [];
  console.log('Cuentas con acceso:', cuentas.map(c => '@' + c.username).join(', ') || 'ninguna');
  try {
    const d = (await pedir('debug_token', { input_token: t })).data;
    console.log('Vence:', d.expires_at ? new Date(d.expires_at * 1000).toLocaleDateString('es-AR') : 'sin vencimiento', '| Permisos:', d.scopes?.join(', '));
  } catch (e) { console.log('No pude leer el vencimiento:', e.message); }
  if (!cuentas.some(c => c.username === 'lacivita.ia')) throw new Error('El token no tiene acceso a @lacivita.ia');
  if (process.argv.includes('--github')) { execFileSync('gh', ['secret', 'set', 'IG_TOKEN'], { input: t, stdio: ['pipe', 'ignore', 'inherit'] }); console.log('Guardado en GitHub.'); }
} catch (e) { console.error('MAL', e.message); process.exitCode = 1; }
