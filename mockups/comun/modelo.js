/* El modelo real de Chaná I (assets/maqueta/chana.bin), que usa la demo de Proyectos.
   Se descarga y se descomprime una sola vez. */
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const base = new URL('../../assets/maqueta/', import.meta.url);
const oyentes = new Set(); let pedido = null;

async function bajar(url) {
  const r = await fetch(url); if (!r.ok) throw new Error(url);
  const total = +r.headers.get('content-length') || 1.3e6, partes = []; let n = 0;
  for (const rd = r.body.getReader(); ;) { const { done, value } = await rd.read(); if (done) break; partes.push(value); n += value.length; oyentes.forEach(f => f(Math.min(1, n / total))); }
  let b = new Blob(partes); const m = new Uint8Array(await b.slice(0, 2).arrayBuffer());
  if (m[0] === 0x1f && m[1] === 0x8b) b = await new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).blob();
  return b.arrayBuffer();
}

/** Devuelve la escena del modelo.  */
export function cargarModelo(avance) {
  if (avance) oyentes.add(avance);
  pedido ||= bajar(new URL('chana.bin', base)).then(b => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(b, '')).then(g => g.scene).catch(e => { pedido = null; throw e; });
  return pedido.finally(() => oyentes.delete(avance));
}
