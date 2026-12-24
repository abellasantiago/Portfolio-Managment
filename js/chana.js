/* Chaná I como objeto de escena: los cinco niveles por separado y las luces de noche. */
import * as THREE from 'three';
import { cargarModelo } from './modelo.js';
export const ORDEN = ['PB', 'N1', 'N2', 'N3', 'AZ'];
export async function crearChana({ avance, sombras = true } = {}) {
  const modelo = await cargarModelo(avance), grupo = new THREE.Group(), pisos = {}, uNoche = { value: 0 }, vidrios = [], cortinas = [], mats = new Set();
  modelo.traverse(o => { if (o.isMesh) mats.add(o.material); });
  mats.forEach(m => {
    m.envMapIntensity = .6; if (m.map) m.map.anisotropy = 8;
    if (m.name === 'vidrio') { Object.assign(m, { color: new THREE.Color(0x3c5058), transparent: true, opacity: .5, roughness: .04, metalness: 0, envMapIntensity: 1.6, depthWrite: false }); vidrios.push(m); }
    else if (m.name === 'baranda') Object.assign(m, { color: new THREE.Color(0x9cc2ba), transparent: true, opacity: .26, roughness: .04, depthWrite: false, side: THREE.DoubleSide });
    else if (m.name === 'cortina') { Object.assign(m, { color: new THREE.Color(0xf3efe8), transparent: true, opacity: .6, side: THREE.DoubleSide, depthWrite: false, emissive: new THREE.Color(0xffb56a), emissiveIntensity: 0 }); cortinas.push(m); }
    else if (m.name === 'planta') m.side = THREE.DoubleSide;
  });
  const conLuz = new Set();
  /* Cada nivel tiene su propio brillo, para poder encender uno solo */
  const brillo = Object.fromEntries(ORDEN.map(k => [k, { value: 1 }]));
  ORDEN.forEach(id => {
    const g = new THREE.Group(); grupo.add(g); pisos[id] = g; const copia = modelo.getObjectByName(id === 'N2' ? 'N1' : id).clone(); if (id === 'N2') copia.position.y += 2.6; g.add(copia);
    const propios = new Map();
    copia.traverse(o => {
      if (!o.isMesh) return; const n = o.material.name, opaco = !['vidrio', 'baranda', 'cortina'].includes(n);
      o.castShadow = o.receiveShadow = opaco && sombras; if (!opaco) o.renderOrder = n === 'cortina' ? 1 : 2; else o.material.shadowSide = THREE.DoubleSide;
      if (o.geometry.attributes._int && opaco && n !== 'planta') {
        if (!propios.has(o.material)) {
          const m = o.material.clone(); m.onBeforeCompile = s => { s.uniforms.uNoche = uNoche; s.uniforms.uBrillo = brillo[id];
            s.vertexShader = 'attribute float _int; varying float vInt;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vInt = _int;');
            s.fragmentShader = 'varying float vInt; uniform float uNoche, uBrillo;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .66, .36) * vInt * uNoche * uBrillo;'); };
          m.customProgramCacheKey = () => 'interior-chana'; propios.set(o.material, m);
        }
        o.material = propios.get(o.material);
      }
    });
  });
  return { grupo, pisos, brillo, noche(v, fuerza = 3.4) { uNoche.value = v * fuerza; vidrios.forEach(m => { m.opacity = lerp(.5, .2, v); }); cortinas.forEach(m => { m.emissiveIntensity = v * .75; }); } };
}
const lerp = (a, b, t) => a + (b - a) * t;
