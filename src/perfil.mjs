// Foto de perfil y portadas de destacadas
import { abrir, cargar } from './navegador.mjs';
import { TEMAS, TINTA } from './marca.mjs';
const nav = await abrir();
const foto = `<body style="margin:0;background:${TEMAS.python.color}"><svg width="1080" height="1080"><rect x="258" y="605" width="132" height="132" fill="${TINTA}"/><text x="434" y="737" font-family="Bahnschrift" font-weight="700" font-size="560" fill="${TINTA}" letter-spacing="-14">ia</text></svg>`;
let p = await cargar(nav, foto, [1080, 1080]); await p.screenshot({ path: 'perfil/foto.jpg', type: 'jpeg', quality: 95 });
for (const [id, txt] of [['python', 'Py'], ['java', 'Jv'], ['cpp', 'C++'], ['ml', 'ML'], ['llm', 'LLM'], ['data', 'SQL']]) {
  p = await cargar(nav, `<body style="margin:0;background:${TEMAS[id].color};color:${TINTA};display:grid;place-items:center;height:1920px;font:700 ${txt.length > 2 ? 250 : 330}px Bahnschrift">${txt}`, [1080, 1920]);
  await p.screenshot({ path: `perfil/destacada-${id}.jpg`, type: 'jpeg', quality: 95 });
}
await nav.close();
