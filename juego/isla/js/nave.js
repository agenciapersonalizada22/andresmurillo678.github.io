// "La Manta": nave de salto original con forma de mantarraya. Plana a proposito para no tapar la camara.
import * as THREE from '../lib/three.module.min.js';
import { fusion, T, cil, caja } from './geom.js';
const PERFIL = [[0, 0], [2.6, 9.5], [4.2, 9], [6, 5.6], [11, 1.2], [15.5, -3.6], [16, -5], [11.5, -3.6], [6.5, -4.4], [3, -7.5], [1.1, -9]];
/* Ala con lomo: triangulos entre el eje central (alto) y el borde (fino). */
function ala(lado, arriba) {
  const v = [], eje = (z) => [0, arriba * (arriba > 0 ? 1.9 : 1.1) * Math.max(0.15, 1 - (z * z) / 110), z];
  const b = PERFIL.slice(1).map(([x, z]) => [x * lado, (x / 16) ** 2 * 2.2, z]); b.unshift([0, 0, 7.6]); b.push([0, 0, -9]);
  const tri = (p, q, r) => { const o = (lado * arriba > 0) ? [p, q, r] : [p, r, q]; o.forEach((k) => v.push(k[0], k[1], k[2])); };
  for (let i = 0; i < b.length - 1; i++) { const m0 = eje(b[i][2]), m1 = eje(b[i + 1][2]); tri(m0, b[i], b[i + 1]); tri(m0, b[i + 1], m1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); return g;
}
export function crearManta() {
  const g = new THREE.Group(), p = [];
  for (const l of [-1, 1]) {
    p.push({ g: ala(l, 1), c: 0x1f8f8a }, { g: ala(l, -1), c: 0xe9e2c8 });
    p.push({ g: caja(0.7, 0.35, 4.2), c: 0xf2a53a, m: T(l * 6.4, 1.15, 0.6) }, { g: caja(0.5, 0.3, 2.6), c: 0xf2a53a, m: T(l * 9.4, 1.3, -1.2) });
    const mt = new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(l * 4, 0.2, -5.4); p.push({ g: cil(0.95, 1.2, 3.4, 10), c: 0x5a6f7d, m: mt });
    p.push({ g: caja(0.6, 0.5, 0.6), c: 0x10181f, m: T(l * 2.2, 1.0, 7.2) }, { g: caja(0.62, 0.2, 0.25), c: 0xffffff, m: T(l * 2.2, 1.2, 7.45) });
    p.push({ g: caja(0.22, 1.7, 1.5), c: 0xf2a53a, m: T(l * 4, 1.5, -5.6) });
    [[3.2, 3.6, 0.55], [4.9, 2.6, 0.45], [6.9, -1.6, 0.6], [8.6, 0.6, 0.4], [10.6, -1.7, 0.5], [12.4, -2.6, 0.35], [3.3, -2.4, 0.5]].forEach(([x, z, r]) => p.push({ g: cil(r, r, 0.12, 8), c: 0x8fe0cf, m: T(l * x, 1.9 * Math.max(0.15, 1 - (z * z) / 110) * (1 - x / 13.5) + (x / 16) ** 2 * 2.2 + 0.2, z) }));
  }
  p.push({ g: caja(1.7, 0.7, 2.6), c: 0x9fe6ff, m: T(0, 1.75, 3.4) }, { g: caja(5, 0.16, 0.35), c: 0xf6ecd0, m: T(0, 1.5, 5.6) });
  for (let i = 0; i < 6; i++) p.push({ g: caja(0.62 - i * 0.08, 0.35, 1.9), c: i % 2 ? 0x1f8f8a : 0x176c69, m: T(0, 0.2 + i * 0.08, -10 - i * 1.8) });
  g.add(new THREE.Mesh(fusion(p), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide })));
  for (const l of [-1, 1]) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.85, 4.5, 10, 1, true), new THREE.MeshBasicMaterial({ color: 0x8ff3ff, transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide })); f.rotation.x = -Math.PI / 2; f.position.set(l * 4, 0.2, -9.2); f.onBeforeRender = () => { f.scale.y = 0.85 + Math.sin(performance.now() / 45 + l) * 0.15; }; g.add(f); }
  return g;
}
