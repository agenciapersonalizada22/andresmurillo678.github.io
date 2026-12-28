// Renderer, escena, luces, niebla y calidad grafica.
import * as THREE from '../lib/three.module.min.js';
import { G } from './estado.js';
import { hash2 } from './util.js';
const AZUL_NIEBLA = '#a9d8f2';
/* Cupula del cielo: degradado, sol con halo y nubes suaves pintados una sola vez; sigue a la camara. */
function crearCielo() {
  const W = 1024, H = 512, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), hor = H / 2;
  const d = g.createLinearGradient(0, 0, 0, hor); d.addColorStop(0, '#2467bd'); d.addColorStop(0.45, '#4d9be0'); d.addColorStop(0.82, '#8cc9f0'); d.addColorStop(1, AZUL_NIEBLA);
  g.fillStyle = d; g.fillRect(0, 0, W, hor); g.fillStyle = AZUL_NIEBLA; g.fillRect(0, hor - 1, W, H);
  const sx = W * 0.4, sy = 92, so = g.createRadialGradient(sx, sy, 4, sx, sy, 110); so.addColorStop(0, 'rgba(255,250,225,1)'); so.addColorStop(0.1, 'rgba(255,246,205,.95)'); so.addColorStop(0.16, 'rgba(255,240,190,.4)'); so.addColorStop(1, 'rgba(255,240,190,0)'); g.fillStyle = so; g.fillRect(sx - 110, 0, 220, 210);
  const bola = (x, y, r, a, c) => { for (const dx of [-W, 0, W]) { if (x + dx + r < 0 || x + dx - r > W) continue; const q = g.createRadialGradient(x + dx, y, 0, x + dx, y, r); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(0.55, `rgba(${c},${a * 0.55})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x + dx - r, y - r, r * 2, r * 2); } };
  for (let i = 0; i < 26; i++) {
    const x = hash2(i, 1, 7) * W, y = 118 + hash2(i, 2, 7) * 108, e = 0.4 + (hor - y) / 190, n = 9;
    for (let k = 0; k < n; k++) { const u = k / (n - 1) * 2 - 1, r = (24 - 15 * u * u + hash2(i, k, 9) * 9) * e; bola(x + u * 62 * e, y + 5 * e, r, 0.32, '150,185,215'); }
    for (let k = 0; k < n; k++) { const u = k / (n - 1) * 2 - 1, r = (24 - 15 * u * u + hash2(i, k, 9) * 9) * e; bola(x + u * 60 * e, y - 3 * e - (1 - u * u) * 7 * e, r, 0.62, '255,255,255'); }
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, depthWrite: false, depthTest: false }));
  m.renderOrder = -10; m.frustumCulled = false; m.matrixAutoUpdate = false;
  m.onBeforeRender = (r, s, cam) => { const k = 100; m.matrixWorld.makeScale(k, k, k).setPosition(cam.matrixWorld.elements[12], cam.matrixWorld.elements[13], cam.matrixWorld.elements[14]); };
  return m;
}
export function crearEscena(canvas, aj) {
  const render = new THREE.WebGLRenderer({ canvas, antialias: !!aj.aa, powerPreference: 'high-performance' });
  const escena = new THREE.Scene(), camara = new THREE.PerspectiveCamera(70, 1, 0.15, 900);
  escena.background = new THREE.Color(AZUL_NIEBLA); escena.fog = new THREE.Fog(AZUL_NIEBLA, 150, 400); escena.add(crearCielo());
  escena.add(new THREE.HemisphereLight(0xdff1ff, 0x6f8a5a, 0.95));
  const sol = new THREE.DirectionalLight(0xfff2d6, 1.15); sol.position.set(80, 140, 60); escena.add(sol, sol.target);
  Object.assign(G, { render, escena, camara, luz: sol });
  aplicarCalidad(aj);
  return G;
}
export function aplicarCalidad(aj) {
  const r = G.render; if (!r) return;
  r.setPixelRatio(Math.min(aj.pr, window.devicePixelRatio || 1) || 1);
  const on = aj.sombras > 0; r.shadowMap.enabled = on; r.shadowMap.type = THREE.PCFSoftShadowMap;
  const l = G.luz, sz = [0, 1024, 2048, 4096][aj.sombras] || 0;
  l.castShadow = on;
  if (on) { if (!l.shadow.map || l.shadow.mapSize.x !== sz) { l.shadow.mapSize.set(sz, sz); if (l.shadow.map) { l.shadow.map.dispose(); l.shadow.map = null; } } const c = l.shadow.camera; c.left = c.bottom = -70; c.right = c.top = 70; c.near = 10; c.far = 400; c.updateProjectionMatrix(); l.shadow.bias = -0.0005; }
  G.escena.fog.near = aj.dist * 0.45; G.escena.fog.far = aj.dist * 1.02; G.camara.far = aj.dist * 1.1 + 50; G.camara.updateProjectionMatrix();
  redimensionar();
}
export function redimensionar() {
  const r = G.render; if (!r) return; const w = innerWidth, h = innerHeight;
  r.setSize(w, h, false); G.camara.aspect = w / h; G.camara.updateProjectionMatrix();
}
export function seguirSol(x, y, z) {
  const l = G.luz; if (!l.castShadow) return;
  const q = 3; l.target.position.set(Math.round(x / q) * q, y, Math.round(z / q) * q); l.position.set(l.target.position.x + 80, l.target.position.y + 140, l.target.position.z + 60); l.target.updateMatrixWorld();
}
