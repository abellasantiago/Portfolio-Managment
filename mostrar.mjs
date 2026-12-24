/* Muestra los tres sitios a la vez, cada uno leído de su rama, sin cambiar de rama.
   La rama en la que estás parado se lee de la carpeta: se ven también los cambios sin guardar. */
import { createServer } from 'node:http';
import { execFile } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve, extname, sep } from 'node:path';

const root = dirname(fileURLToPath(import.meta.url)), port = Number(process.env.PORT || 4330);
const SITIOS = [
  ['1', 'portfolio-v1', 'A color', 'Retrato de piezas 3D y proyectos en tarjetas.'],
  ['2', 'portfolio-v2', 'Oscuro', 'Piezas de metal que recorren toda la página.'],
  ['3', 'portfolio-v3', 'La sala', 'Una sala de hormigón que se camina con el scroll.']
];
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.pdf': 'application/pdf', '.png': 'image/png', '.json': 'application/json; charset=utf-8', '.bin': 'application/octet-stream' };
const git = (...a) => new Promise((ok, mal) => execFile('git', a, { cwd: root, encoding: 'buffer', maxBuffer: 64e6 }, (e, sale) => e ? mal(e) : ok(sale)));
const deLaCarpeta = ruta => { const p = resolve(root, ruta); if (!p.startsWith(root + sep)) throw new Error('fuera de la carpeta'); return readFile(p); };

const inicio = () => `<!doctype html><html lang="es-UY"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Los tres sitios</title>
<style>*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;align-content:center;padding:clamp(1.2rem,5vw,5rem);background:#fff;color:#15181c;font:400 1.0625rem/1.5 system-ui,sans-serif}h1{margin:0 0 2rem;font-size:clamp(2rem,4vw,3.2rem);letter-spacing:-.03em;line-height:1.05}
a{display:grid;grid-template-columns:minmax(8rem,14rem) 1fr;gap:.2rem 2rem;align-items:baseline;padding:1.4rem 0;border-top:1px solid #15181c;color:inherit;text-decoration:none}a:last-child{border-bottom:1px solid}a:hover b{color:#c8391a}b{font-size:1.6rem;letter-spacing:-.02em}@media(max-width:600px){a{grid-template-columns:1fr}}</style>
<h1>Tres sitios para elegir</h1><nav>${SITIOS.map(([n, , t, d]) => `<a href="/${n}/"><b>${t}</b><span>${d}</span></a>`).join('')}</nav></html>`;

createServer(async (req, res) => {
  const enviar = (codigo, tipo, cuerpo) => { res.writeHead(codigo, { 'Content-Type': tipo, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }); res.end(req.method === 'HEAD' ? undefined : cuerpo); };
  try {
    const camino = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (camino === '/') return enviar(200, types['.html'], inicio());
    const [, n, resto] = camino.match(/^\/(\d)(\/.*)?$/) || [], sitio = SITIOS.find(s => s[0] === n);
    if (!sitio) return enviar(404, 'text/plain; charset=utf-8', 'Página no encontrada');
    if (!resto) { res.writeHead(302, { Location: `/${n}/` }); return res.end(); }
    if (resto.split('/').some(p => p.startsWith('.'))) return enviar(403, 'text/plain; charset=utf-8', 'No permitido');
    const ruta = resto.slice(1) + (resto.endsWith('/') ? 'index.html' : ''), actual = String(await git('branch', '--show-current')).trim();
    enviar(200, types[extname(ruta)] || 'application/octet-stream', actual === sitio[1] ? await deLaCarpeta(ruta) : await git('show', `${sitio[1]}:${ruta}`));
  } catch { enviar(404, 'text/plain; charset=utf-8', 'Página no encontrada'); }
}).listen(port, '127.0.0.1', () => console.log(`Los tres sitios: http://localhost:${port}`));
