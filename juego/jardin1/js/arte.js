// Arte vectorial procedural: plantas, zombis, fondos y objetos dibujados por codigo (Canvas 2D). Todo original.
import { P, Z, COLS, FILAS } from './datos.js';

export const A = { dalt: false, calidad: 2, reducir: false, sombras: true, cuadro: 0 };
const TAU = Math.PI * 2;
const sin = Math.sin, cos = Math.cos, PI = Math.PI;

/* Volumen: mientras VOL.on, los rellenos de color plano se pintan con luz arriba-izquierda y sombra abajo-derecha. */
const VOL = { on: false }, TONOS = new Map();
function tono(hex, k) { const key = hex + k; let v = TONOS.get(key); if (v) return v; const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; if (k > 0) { r += (255 - r) * k; g += (255 - g) * k; b += (255 - b) * k; } else { r *= 1 + k; g *= 1 + k; b *= 1 + k; } v = `rgb(${r | 0},${g | 0},${b | 0})`; TONOS.set(key, v); return v; }
const esHex = (f) => typeof f === 'string' && f.length === 7 && f[0] === '#';
// los degradados se guardan por contexto y se reutilizan (posicion redondeada a 1/40 de casilla): crear uno por pieza y cuadro costaba demasiado
const CACHE_GRAD = new WeakMap();
function relleno(c, f, x, y, rx, ry) {
  if (!VOL.on || !esHex(f)) return f;
  let m = CACHE_GRAD.get(c); if (!m) { m = new Map(); CACHE_GRAD.set(c, m); }
  const key = f + ((x * 40) | 0) + ',' + ((y * 40) | 0) + ',' + ((rx * 40) | 0) + ',' + ((ry * 40) | 0);
  let g = m.get(key); if (g) return g;
  const r = Math.max(rx, ry); g = c.createRadialGradient(x - rx * 0.35, y - ry * 0.45, r * 0.08, x, y, r * 1.15); g.addColorStop(0, tono(f, 0.32)); g.addColorStop(0.5, f); g.addColorStop(1, tono(f, -0.28));
  if (m.size > 4000) m.clear(); m.set(key, g); return g;
}
function circ(c, x, y, r, f, s, lw) { c.beginPath(); c.arc(x, y, r, 0, TAU); if (f) { c.fillStyle = relleno(c, f, x, y, r, r); c.fill(); } if (s) { c.lineWidth = lw || 0.025; c.strokeStyle = s; c.stroke(); } }
function elip(c, x, y, rx, ry, f, s, rot, lw) { c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot || 0, 0, TAU); if (f) { c.fillStyle = relleno(c, f, x, y, Math.abs(rx), Math.abs(ry)); c.fill(); } if (s) { c.lineWidth = lw || 0.025; c.strokeStyle = s; c.stroke(); } }
function rect(c, x, y, w, h, f, s, r) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r || 0); else c.rect(x, y, w, h); if (f) { c.fillStyle = relleno(c, f, x + w / 2, y + h / 2, Math.abs(w) / 2, Math.abs(h) / 2); c.fill(); } if (s) { c.lineWidth = 0.025; c.strokeStyle = s; c.stroke(); } }
function poli(c, pts, f, s, lw) { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); if (f) { if (VOL.on && esHex(f)) { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const q of pts) { if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0]; if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1]; } c.fillStyle = relleno(c, f, (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2); } else c.fillStyle = f; c.fill(); } if (s) { c.lineWidth = lw || 0.025; c.strokeStyle = s; c.stroke(); } }
function lin(c, x1, y1, x2, y2, col, lw) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineWidth = lw || 0.03; c.strokeStyle = col; c.lineCap = 'round'; c.stroke(); }
function curva(c, x1, y1, qx, qy, x2, y2, col, lw) { c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(qx, qy, x2, y2); c.lineWidth = lw || 0.03; c.strokeStyle = col; c.lineCap = 'round'; c.stroke(); }
function hoja(c, x, y, len, ang, col, anc) { c.save(); c.translate(x, y); c.rotate(ang); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * 0.5, -(anc || 0.12), len, 0); c.quadraticCurveTo(len * 0.5, (anc || 0.12), 0, 0); c.fillStyle = col; c.fill(); c.restore(); }
function ojos(c, x, y, sep, r, mx, my, bravo) { [-1, 1].forEach((k) => { circ(c, x + k * sep, y, r, '#fff', '#222', 0.012); circ(c, x + k * sep + (mx || 0) * r * 0.4, y + (my || 0) * r * 0.3, r * 0.5, '#111'); if (bravo) lin(c, x + k * sep - k * r * 1.1, y - r * 1.6 + (k > 0 ? 0 : 0.0), x + k * sep + k * r * 0.5, y - r * 0.9, '#222', 0.025); }); }
function sonrisa(c, x, y, w, abierta) { c.beginPath(); c.arc(x, y, w, 0.15 * PI, 0.85 * PI); c.lineWidth = 0.03; c.strokeStyle = '#3b1d0a'; c.lineCap = 'round'; c.stroke(); if (abierta) { c.fillStyle = 'rgba(80,20,10,.5)'; c.fill(); } }
function brillo(c, x, y, r, col) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,255,200,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
function tallo(c, t, alto, col, ph) { const sw = sin(t * 1.8 + (ph || 0)) * 0.03; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(sw * 2, -alto * 0.5, sw, -alto); c.lineWidth = 0.07; c.strokeStyle = col || '#3c8f2e'; c.lineCap = 'round'; c.stroke(); hoja(c, 0, -alto * 0.25, 0.22, -0.5 + sw * 4, col || '#47a935'); hoja(c, 0, -alto * 0.4, 0.22, PI + 0.5 - sw * 4, col || '#47a935'); return sw; }
function cabezaTiro(c, t, e, col, col2, x0) {
  const sw = tallo(c, t, 0.4), x = sw, y = -0.55, k = 1 + (e.ataque > 0 ? 0.08 : 0);
  c.save(); c.translate(x, y); c.scale(k, 1 / k * 1);
  rect(c, 0.16 - (e.ataque > 0 ? 0.05 : 0), -0.09, 0.28, 0.18, col2, '#245c1c', 0.06); elip(c, 0.14, 0, 0.06, 0.1, '#1d4d17');
  circ(c, 0, 0, 0.26, col, '#245c1c', 0.03); hoja(c, -0.05, -0.24, 0.2, -2.2, col2);
  ojos(c, 0.02, -0.06, 0.1, 0.06, 0.8, 0.2); c.restore();
}
function glow(c, r, col) { brillo(c, 0, -0.4, r, col); }

export const PL = {
  giras(c, t, e) { const sw = tallo(c, t, 0.42); c.save(); c.translate(sw, -0.6); const k = e.ataque > 0 ? 1.12 : 1 + sin(t * 3) * 0.02; c.scale(k, k); for (let i = 0; i < 12; i++) { c.save(); c.rotate(i / 12 * TAU + t * 0.2); elip(c, 0.27, 0, 0.12, 0.07, i % 2 ? '#ffcc1a' : '#ffb800'); c.restore(); } circ(c, 0, 0, 0.19, '#a0561c', '#6d3410', 0.02); ojos(c, 0, -0.03, 0.07, 0.045, 0, 0.4); sonrisa(c, 0, 0.03, 0.08); c.restore(); },
  dosol(c, t, e) { tallo(c, t, 0.4); [[-0.2, -0.55, 0.8], [0.2, -0.65, 0.95]].forEach(([x, y, s], j) => { c.save(); c.translate(x + sin(t * 2 + j) * 0.02, y); c.scale(s * 0.8, s * 0.8); for (let i = 0; i < 10; i++) { c.save(); c.rotate(i / 10 * TAU - t * 0.25); elip(c, 0.26, 0, 0.12, 0.07, '#ffc21a'); c.restore(); } circ(c, 0, 0, 0.18, '#96501a', '#6d3410', 0.02); ojos(c, 0, -0.03, 0.07, 0.045, 0, 0.4); sonrisa(c, 0, 0.03, 0.07); c.restore(); }); },
  luci(c, t, e) { glow(c, 0.5, 'rgba(255,240,150,.55)'); rect(c, -0.07, -0.3, 0.14, 0.3, '#e9dcc0', '#9c8e6c', 0.05); c.beginPath(); c.arc(0, -0.3, 0.26, PI, TAU); c.fillStyle = '#9a5bd6'; c.fill(); c.strokeStyle = '#5b2f93'; c.lineWidth = 0.025; c.stroke(); [[-0.12, -0.38], [0.1, -0.42], [0, -0.5]].forEach(([x, y], i) => circ(c, x, y, 0.045, `rgba(255,255,170,${0.7 + 0.3 * sin(t * 3 + i)})`)); ojos(c, 0, -0.18, 0.06, 0.04, 0, 0.3); },
  bonsai(c, t, e) { rect(c, -0.17, -0.12, 0.34, 0.14, '#a9622e', '#6b3a17', 0.04); lin(c, 0, -0.12, 0.04, -0.4, '#6b4223', 0.06); circ(c, -0.12, -0.5, 0.18, '#3f9d33'); circ(c, 0.14, -0.52, 0.17, '#4db43e'); circ(c, 0, -0.64, 0.19, '#58c448'); [[-0.1, -0.55], [0.12, -0.6], [0.0, -0.7]].forEach(([x, y], i) => { circ(c, x, y, 0.05, '#ffd23a', '#b8860b', 0.01); if (sin(t * 3 + i * 2) > 0.8) brillo(c, x, y, 0.12, 'rgba(255,255,255,.9)'); }); },
  dispa(c, t, e) { cabezaTiro(c, t, e, '#62c943', '#4aa931'); },
  bidispa(c, t, e) { const sw = tallo(c, t, 0.4); c.save(); c.translate(sw, -0.56); rect(c, 0.16, -0.2, 0.26, 0.14, '#4aa931', '#245c1c', 0.05); rect(c, 0.16, 0.02, 0.26, 0.14, '#4aa931', '#245c1c', 0.05); circ(c, 0, 0, 0.27, '#6fd94d', '#245c1c', 0.03); ojos(c, 0.02, -0.06, 0.1, 0.06, 0.8, 0.2, 1); hoja(c, -0.05, -0.25, 0.2, -2.2, '#4aa931'); c.restore(); },
  hielo(c, t, e) { cabezaTiro(c, t, e, '#9fe3ff', '#6ec6ea'); c.save(); c.translate(tallo(c, t, 0.4) * 0, -0.8); for (let i = -1; i <= 1; i++) poli(c, [[i * 0.1 - 0.05, 0], [i * 0.1, -0.14 - (i === 0 ? 0.05 : 0)], [i * 0.1 + 0.05, 0]], '#e9fbff', '#8fd4f0', 0.012); c.restore(); },
  arco(c, t, e) { const sw = tallo(c, t, 0.4); c.save(); c.translate(sw, -0.55); const r = e.ataque > 0 ? -0.9 : -0.4; lin(c, 0, 0.1, 0.25, r * 0.5 - 0.15, '#8a5a2b', 0.05); circ(c, 0.27, r * 0.5 - 0.18, 0.09, '#ffd1e8', '#d65a9d', 0.015); for (let i = 0; i < 8; i++) { c.save(); c.rotate(i / 8 * TAU); elip(c, 0.2, 0, 0.1, 0.06, '#ff8fc7'); c.restore(); } circ(c, 0, 0, 0.17, '#ffe35c', '#c99a00', 0.02); ojos(c, 0, -0.02, 0.07, 0.045, 0.5, 0.2); c.restore(); },
  trip(c, t, e) { tallo(c, t, 0.35); [-0.32, 0, 0.32].forEach((y, i) => { c.save(); c.translate(sin(t * 2 + i) * 0.015, -0.55 + y * 0.55); rect(c, 0.1, -0.05, 0.2, 0.1, '#4aa931', '#245c1c', 0.04); circ(c, 0, 0, 0.16, '#6fd94d', '#245c1c', 0.02); ojos(c, 0.02, -0.03, 0.06, 0.04, 0.8, 0.2); c.restore(); }); },
  cacto(c, t, e) { const w = sin(t * 1.5) * 0.015; rect(c, -0.14 + w, -0.7, 0.28, 0.72, '#3fa65a', '#1f6b35', 0.14); rect(c, -0.3, -0.5, 0.14, 0.26, '#3fa65a', '#1f6b35', 0.06); rect(c, 0.16, -0.42, 0.14, 0.22, '#3fa65a', '#1f6b35', 0.06); for (let i = 0; i < 9; i++) { lin(c, -0.14 + (i % 3) * 0.14, -0.62 + Math.floor(i / 3) * 0.2, -0.22 + (i % 3) * 0.16, -0.66 + Math.floor(i / 3) * 0.2, '#fff', 0.02); } circ(c, 0, -0.76, 0.06, '#ff7ab8'); ojos(c, 0, -0.5, 0.06, 0.04, 0.5, 0.2); sonrisa(c, 0, -0.4, 0.05); if (e.ataque > 0) lin(c, 0.1, -0.6, 0.35, -0.66, '#fff', 0.03); },
  melon(c, t, e) { const sw = tallo(c, t, 0.35); c.save(); c.translate(sw, -0.5); lin(c, 0, 0.1, 0.1, -0.4, '#6d4a1f', 0.06); circ(c, 0.1, e.ataque > 0 ? -0.62 : -0.5, 0.1, '#e5395c', '#2f7d24', 0.02); elip(c, 0, 0, 0.3, 0.25, '#3a9a35', '#1d5c1a', 0, 0.03); for (let i = -2; i <= 2; i++) curva(c, i * 0.1, -0.22, i * 0.12, 0, i * 0.08, 0.22, '#256f22', 0.025); ojos(c, 0, -0.04, 0.11, 0.06, 0.5, 0.2, 1); sonrisa(c, 0, 0.06, 0.08, 1); c.restore(); },
  antorcha(c, t, e) { rect(c, -0.2, -0.35, 0.4, 0.38, '#8a5a2b', '#4d2f12', 0.08); elip(c, 0, -0.35, 0.2, 0.06, '#c58a47', '#4d2f12'); ojos(c, 0, -0.2, 0.08, 0.05, 0, 0.3); sonrisa(c, 0, -0.1, 0.06); for (let i = 0; i < 3; i++) { const h = 0.34 + 0.1 * sin(t * 9 + i * 2), w = 0.14 - i * 0.03; c.beginPath(); c.moveTo(-w, -0.36); c.quadraticCurveTo(-w * 1.2, -0.36 - h * 0.6, sin(t * 7 + i) * 0.04, -0.36 - h); c.quadraticCurveTo(w * 1.2, -0.36 - h * 0.6, w, -0.36); c.fillStyle = ['#ff5a1a', '#ff9c1a', '#ffe24a'][i]; c.fill(); } glow(c, 0.5, 'rgba(255,160,40,.35)'); },
  mante(c, t, e) { cabezaTiro(c, t, e, '#ffe15a', '#e6b800'); c.save(); c.translate(0, -0.84); elip(c, 0, 0.02, 0.12, 0.06, '#fff3a0', '#d9b400', 0, 0.012); rect(c, -0.07, -0.08, 0.14, 0.1, '#fff7b8', '#d9b400', 0.03); c.restore(); },
  estrella(c, t, e) { c.save(); c.translate(0, -0.42); c.rotate(sin(t * 1.5) * 0.08); const pts = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.17 : 0.4, a = -PI / 2 + i * PI / 5; pts.push([cos(a) * r, sin(a) * r]); } poli(c, pts, '#ffd633', '#c99a00', 0.03); ojos(c, 0, -0.02, 0.07, 0.05, 0.3, 0.2); sonrisa(c, 0, 0.07, 0.06); c.restore(); },
  cereza(c, t, e) { const k = 1 + (e.fuse != null && e.fuse < 0.5 ? 0.15 : 0); curva(c, -0.12, -0.3, -0.1, -0.7, 0.05, -0.72, '#3a7d2a', 0.04); curva(c, 0.14, -0.3, 0.1, -0.7, 0.05, -0.72, '#3a7d2a', 0.04); hoja(c, 0.05, -0.72, 0.18, -0.4, '#4cb43a'); [[-0.14, 1], [0.15, -1]].forEach(([x, s]) => { c.save(); c.translate(x, -0.2); c.scale(k, k); circ(c, 0, 0, 0.2, '#d9143a', '#7d0b22', 0.025); circ(c, -0.07, -0.08, 0.04, 'rgba(255,255,255,.55)'); ojos(c, 0, -0.01, 0.07, 0.05, 0, 0.3, 1); c.restore(); }); },
  chile(c, t, e) { c.save(); c.rotate(sin(t * 4) * 0.03); c.beginPath(); c.moveTo(-0.16, -0.25); c.quadraticCurveTo(-0.22, -0.62, 0.04, -0.78); c.quadraticCurveTo(0.24, -0.5, 0.18, -0.2); c.quadraticCurveTo(0, 0.05, -0.16, -0.25); c.fillStyle = '#e8310f'; c.fill(); c.strokeStyle = '#8a1a06'; c.lineWidth = 0.03; c.stroke(); c.restore(); rect(c, -0.04, -0.86, 0.14, 0.1, '#2f8a2a', '#1d5c1a', 0.03); ojos(c, 0, -0.38, 0.06, 0.045, 0, 0.3, 1); for (let i = 0; i < 3; i++) { const h = 0.14 + 0.05 * sin(t * 12 + i); circ(c, -0.06 + i * 0.07, -0.92 - h, 0.045, '#ffb02a'); } },
  mina(c, t, e) { if (e.arma > 0) { elip(c, 0, -0.04, 0.22, 0.1, '#7a5330', '#4a2f17'); circ(c, 0, -0.1, 0.03, '#d9a050'); return; } elip(c, 0, -0.2, 0.22, 0.2, '#c9955a', '#7a5330', 0, 0.03); ojos(c, 0, -0.24, 0.08, 0.045, 0, 0.3, 1); circ(c, 0.14, -0.4, 0.04, sin(t * 8) > 0 ? '#ff3a1a' : '#7a1a0a'); lin(c, 0.14, -0.36, 0.1, -0.3, '#555', 0.02); },
  coco(c, t, e) { const k = e.fuse != null && e.fuse < 0.6 ? 1 + 0.1 * sin(t * 40) : 1; c.save(); c.scale(k, k); circ(c, 0, -0.3, 0.3, '#5a3a20', '#2c1b0d', 0.03); circ(c, -0.1, -0.4, 0.05, 'rgba(255,255,255,.25)'); ojos(c, 0, -0.32, 0.1, 0.06, 0, 0.3, 1); c.beginPath(); c.moveTo(-0.1, -0.16); c.lineTo(0.1, -0.16); c.lineWidth = 0.035; c.strokeStyle = '#fff'; c.stroke(); c.restore(); lin(c, 0, -0.6, 0.08, -0.72, '#aaa', 0.03); brillo(c, 0.08, -0.74, 0.1, 'rgba(255,200,60,.9)'); },
  nogal(c, t, e) { const f = e.hp != null ? e.hp : 1; c.save(); c.rotate(sin(t * 1.3) * 0.02); elip(c, 0, -0.36, 0.3, 0.38, '#b97b3d', '#6b3f17', 0, 0.035); curva(c, 0, -0.74, -0.05, -0.36, 0, 0.0, 'rgba(90,50,15,.5)', 0.02); ojos(c, 0, -0.42, 0.1, 0.065, 0, 0.4); sonrisa(c, 0, -0.28, 0.07); if (f < 0.66) lin(c, -0.2, -0.6, -0.08, -0.5, '#3d2209', 0.025); if (f < 0.33) { lin(c, 0.18, -0.5, 0.06, -0.3, '#3d2209', 0.03); lin(c, -0.12, -0.2, -0.2, -0.1, '#3d2209', 0.03); } c.restore(); },
  nogal2(c, t, e) { const f = e.hp != null ? e.hp : 1; elip(c, 0, -0.4, 0.36, 0.44, '#c98a45', '#7a4a1a', 0, 0.04); c.beginPath(); c.ellipse(0, -0.5, 0.34, 0.34, 0, PI, TAU); c.fillStyle = '#9aa5b3'; c.fill(); c.strokeStyle = '#5b6573'; c.lineWidth = 0.03; c.stroke(); rect(c, -0.04, -0.86, 0.08, 0.2, '#d95b2a', '#7a2a10', 0.03); ojos(c, 0, -0.42, 0.11, 0.07, 0, 0.4, 1); sonrisa(c, 0, -0.26, 0.08); if (f < 0.5) lin(c, 0.2, -0.45, 0.06, -0.25, '#3d2209', 0.03); },
  calaba(c, t) { elip(c, 0, -0.26, 0.38, 0.3, '#f08a24', '#a04a05', 0, 0.035); for (let i = -2; i <= 2; i++) curva(c, i * 0.14, -0.54, i * 0.2, -0.26, i * 0.14, 0.02, 'rgba(160,70,10,.7)', 0.025); rect(c, -0.04, -0.62, 0.08, 0.1, '#3a8a2a'); ojos(c, 0, -0.3, 0.12, 0.07, 0, 0.3, 1); sonrisa(c, 0, -0.18, 0.1); },
  pincho(c, t, e) { for (let i = 0; i < 5; i++) { const x = -0.34 + i * 0.17; poli(c, [[x - 0.08, -0.02], [x, -0.26 - (e.ataque > 0 ? 0.06 : 0)], [x + 0.08, -0.02]], '#b9c0c9', '#5f6873', 0.02); } rect(c, -0.4, -0.04, 0.8, 0.08, '#7a8490', '#4d5560', 0.03); },
  pinchorr(c, t, e) { for (let i = 0; i < 5; i++) { const x = -0.36 + i * 0.18; poli(c, [[x - 0.1, -0.02], [x, -0.36 - (e.ataque > 0 ? 0.06 : 0)], [x + 0.1, -0.02]], '#ffd24a', '#9a6a00', 0.025); } rect(c, -0.42, -0.04, 0.84, 0.1, '#c58a1a', '#7a5200', 0.03); poli(c, [[-0.1, -0.5], [-0.05, -0.62], [0, -0.52], [0.05, -0.62], [0.1, -0.5]], '#ffe15a', '#9a6a00', 0.02); },
  mordelon(c, t, e) { const m = e.mastica > 0, o = m ? 0.05 : 0.18 + 0.1 * sin(t * 3); tallo(c, t, 0.3, '#2f7d2a'); c.save(); c.translate(0, -0.45); c.beginPath(); c.arc(0, 0, 0.3, PI, TAU); c.fillStyle = '#c0245a'; c.fill(); c.strokeStyle = '#6d0d30'; c.lineWidth = 0.03; c.stroke(); c.beginPath(); c.arc(0, 0.0, 0.3, 0, PI); c.save(); c.translate(0, o); c.beginPath(); c.arc(0, 0, 0.3, 0, PI); c.fillStyle = '#d6396f'; c.fill(); c.stroke(); for (let i = -2; i <= 2; i++) poli(c, [[i * 0.1 - 0.04, 0], [i * 0.1, -0.1], [i * 0.1 + 0.04, 0]], '#fff'); c.restore(); for (let i = -2; i <= 2; i++) poli(c, [[i * 0.1 - 0.04, 0], [i * 0.1, 0.1 + o], [i * 0.1 + 0.04, 0]], '#fff'); ojos(c, 0, -0.14, 0.1, 0.05, 0, 0.3, 1); c.restore(); },
  enred(c, t, e) { for (let i = 0; i < 4; i++) { const x = -0.3 + i * 0.2; c.beginPath(); c.moveTo(x, 0); for (let k = 1; k <= 4; k++) c.lineTo(x + sin(t * 3 + i + k) * 0.08, -k * (e.preso ? 0.14 : 0.08)); c.lineWidth = 0.05; c.strokeStyle = '#2f8a3a'; c.lineCap = 'round'; c.stroke(); circ(c, x, -0.08 * 4 - (e.preso ? 0.24 : 0), 0.04, '#7a3a1a'); } },
  esporin(c, t, e) { rect(c, -0.06, -0.24, 0.12, 0.24, '#f1dfe6', '#a07a8a', 0.04); c.beginPath(); c.arc(0, -0.24, 0.2, PI, TAU); c.fillStyle = '#ff8fb3'; c.fill(); c.strokeStyle = '#b8456f'; c.lineWidth = 0.025; c.stroke(); circ(c, -0.08, -0.34, 0.03, '#fff'); circ(c, 0.08, -0.32, 0.03, '#fff'); ojos(c, 0, -0.14, 0.05, 0.035, 0.5, 0.2); if (e.ataque > 0) circ(c, 0.26, -0.18, 0.06, 'rgba(255,180,210,.8)'); },
  nieblon(c, t, e) { rect(c, -0.1, -0.3, 0.2, 0.3, '#d8dfe6', '#7d8794', 0.06); c.beginPath(); c.arc(0, -0.3, 0.3, PI, TAU); c.fillStyle = '#8aa6bd'; c.fill(); c.strokeStyle = '#4d667d'; c.lineWidth = 0.03; c.stroke(); ojos(c, 0, -0.15, 0.07, 0.045, 0.5, 0.2); for (let i = 0; i < 3; i++) circ(c, 0.28 + ((t * 0.4 + i * 0.3) % 0.9), -0.2 - i * 0.04, 0.05 + i * 0.015, `rgba(200,220,235,${0.5 - ((t * 0.4 + i * 0.3) % 0.9) * 0.5})`); },
  hipno(c, t, e) { rect(c, -0.07, -0.26, 0.14, 0.26, '#f1e6d6', '#9a8a6c', 0.04); c.beginPath(); c.arc(0, -0.26, 0.26, PI, TAU); c.fillStyle = '#e0a132'; c.fill(); c.strokeStyle = '#8a5a10'; c.lineWidth = 0.025; c.stroke(); c.save(); c.translate(0, -0.38); c.rotate(t * 2); c.beginPath(); for (let i = 0; i < 60; i++) { const a = i * 0.3, r = 0.002 + i * 0.0032; c.lineTo(cos(a) * r, sin(a) * r * 0.7); } c.lineWidth = 0.022; c.strokeStyle = '#6b3a9a'; c.stroke(); c.restore(); },
  dormi(c, t, e) { rect(c, -0.07, -0.24, 0.14, 0.24, '#d6d8f0', '#7a7ca8', 0.04); c.beginPath(); c.arc(0, -0.24, 0.25, PI, TAU); c.fillStyle = '#4a5bb8'; c.fill(); c.strokeStyle = '#26307a'; c.lineWidth = 0.025; c.stroke(); lin(c, -0.12, -0.12, -0.04, -0.12, '#222', 0.025); lin(c, 0.04, -0.12, 0.12, -0.12, '#222', 0.025); c.fillStyle = '#cfd6ff'; c.font = '0.16px sans-serif'; c.fillText('z', 0.16 + sin(t * 2) * 0.03, -0.45 - (t * 0.1 % 0.1)); c.fillText('Z', 0.26, -0.58 - (t * 0.1 % 0.1)); },
  escarba(c, t, e) { rect(c, -0.08, -0.22, 0.16, 0.22, '#e8d8be', '#8a7a58', 0.04); c.beginPath(); c.arc(0, -0.22, 0.24, PI, TAU); c.fillStyle = '#a77a4a'; c.fill(); c.strokeStyle = '#5a3d1d'; c.lineWidth = 0.025; c.stroke(); for (let i = -1; i <= 1; i++) poli(c, [[i * 0.08 - 0.03, -0.0], [i * 0.08, 0.1 + 0.05 * sin(t * 8 + i)], [i * 0.08 + 0.03, 0.0]], '#ddd'); ojos(c, 0, -0.12, 0.06, 0.04, 0, 0.3, 1); },
  faro(c, t, e) { glow(c, 0.7, 'rgba(255,235,140,.5)'); lin(c, 0, 0, 0, -0.5, '#4a4a55', 0.06); rect(c, -0.15, -0.8, 0.3, 0.3, '#ffe27a', '#8a6a10', 0.06); poli(c, [[-0.19, -0.8], [0, -0.92], [0.19, -0.8]], '#4a4a55'); ojos(c, 0, -0.66, 0.055, 0.04, 0, 0.3); },
  soplo(c, t, e) { tallo(c, t, 0.3); for (let i = 0; i < 3; i++) { c.save(); c.translate(0, -0.5); c.rotate(i * TAU / 3 + t * 3); elip(c, 0.2, 0, 0.19, 0.11, '#4bc05a', '#237a31', 0, 0.02); c.restore(); } circ(c, 0, -0.5, 0.08, '#8be07a'); ojos(c, 0, -0.52, 0.04, 0.03, 0, 0.3); curva(c, 0.3, -0.5, 0.5, -0.6, 0.7, -0.5, 'rgba(255,255,255,.6)', 0.02); },
  iman(c, t, e) { c.save(); c.translate(0, -0.42); c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, 0.2, PI, TAU); c.lineWidth = 0.14; c.strokeStyle = '#d02d2d'; c.stroke(); lin(c, -0.2, 0, -0.2, 0.22, '#d02d2d', 0.14); lin(c, 0.2, 0, 0.2, 0.22, '#d02d2d', 0.14); rect(c, -0.27, 0.16, 0.14, 0.1, '#cfd6de', '#6d7782', 0.02); rect(c, 0.13, 0.16, 0.14, 0.1, '#cfd6de', '#6d7782', 0.02); ojos(c, 0, -0.04, 0.07, 0.05, 0, 0.3); if (e.ataque > 0) lin(c, -0.3, 0.3, -0.45, 0.45, '#ffe', 0.02); c.restore(); },
  ritmo(c, t, e) { const b = Math.abs(sin(t * 4)); c.save(); c.scale(1 + b * 0.04, 1 - b * 0.04); elip(c, 0, -0.3, 0.3, 0.26, '#d9a441', '#7a5518', 0, 0.03); elip(c, 0, -0.36, 0.3, 0.12, '#f5e7c0', '#7a5518', 0, 0.025); ojos(c, 0, -0.22, 0.09, 0.05, 0, 0.3); c.restore(); lin(c, -0.28, -0.62 + b * 0.1, -0.08, -0.4, '#a9622e', 0.04); lin(c, 0.28, -0.62 + (1 - b) * 0.1, 0.08, -0.4, '#a9622e', 0.04); },
  despierta(c, t, e) { elip(c, 0, -0.26, 0.2, 0.26, '#6b3f1d', '#3a2008', 0.2, 0.03); curva(c, -0.05, -0.46, 0.05, -0.28, -0.03, -0.08, '#3a2008', 0.03); ojos(c, 0, -0.3, 0.07, 0.045, 0, 0.3); for (let i = 0; i < 2; i++) curva(c, -0.05 + i * 0.1, -0.56, -0.12 + i * 0.1 + sin(t * 3 + i) * 0.05, -0.7, -0.05 + i * 0.1, -0.84, 'rgba(255,255,255,.55)', 0.03); },
  lirio(c, t) { elip(c, 0, -0.02, 0.4, 0.14, '#2f9a3a', '#1c6424', 0, 0.025); c.beginPath(); c.moveTo(0, -0.02); c.lineTo(0.38, -0.06); c.lineTo(0.32, 0.04); c.closePath(); c.fillStyle = '#4fc65a'; c.fill(); },
  alga(c, t, e) { for (let i = 0; i < 5; i++) { const x = -0.3 + i * 0.15; c.beginPath(); c.moveTo(x, 0); for (let k = 1; k <= 5; k++) c.lineTo(x + sin(t * 2.6 + i * 1.3 + k * 0.7) * 0.07 * k * 0.5, -k * 0.1 - (e.mastica > 0 ? 0 : 0.07 * k * 0.3)); c.lineWidth = 0.06; c.strokeStyle = '#1e6e4a'; c.lineCap = 'round'; c.stroke(); } circ(c, 0, -0.3, 0.07, '#e9f5d0'); ojos(c, 0, -0.32, 0.04, 0.03, 0, 0.3, 1); },
  maceta(c) { poli(c, [[-0.26, -0.28], [0.26, -0.28], [0.2, 0], [-0.2, 0]], '#c9693a', '#7a3a17', 0.03); rect(c, -0.3, -0.36, 0.6, 0.1, '#da7a47', '#7a3a17', 0.03); },
  col(c, t, e) { const sw = tallo(c, t, 0.3); c.save(); c.translate(sw, -0.46); lin(c, 0, 0.1, 0.12, -0.34, '#6d4a1f', 0.05); circ(c, 0.12, e.ataque > 0 ? -0.55 : -0.42, 0.09, '#7fd05a', '#2f7d24', 0.02); circ(c, 0, 0, 0.26, '#86d65e', '#2f7d24', 0.03); curva(c, -0.22, -0.05, 0, -0.2, 0.22, -0.05, '#4aa931', 0.025); curva(c, -0.2, 0.08, 0, -0.06, 0.2, 0.08, '#4aa931', 0.025); ojos(c, 0, 0.0, 0.09, 0.055, 0.4, 0.2, 1); c.restore(); },
};

/* ---------- diseños originales de las plantas principales (fase 2) ----------
   Coordenadas en "unidades de casilla": base en y=0, altura ~0.9, ancho ±0.4. Contorno oscuro y volumen automático. */
const CONT = '#1f3a14';
function hojaBase(c, t, col) { const w = sin(t * 1.6) * 0.04; hoja(c, -0.02, -0.02, 0.3, PI + 0.35 + w, col || '#3f9a2e', 0.1); hoja(c, 0.02, -0.02, 0.3, -0.35 - w, col || '#3f9a2e', 0.1); }
function talloC(c, t, alto, col, ph) { const sw = sin(t * 1.8 + (ph || 0)) * 0.035; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-0.05, -alto * 0.35, sw * 2 + 0.04, -alto * 0.7, sw, -alto); c.lineWidth = 0.075; c.strokeStyle = col || '#2f7d24'; c.lineCap = 'round'; c.stroke(); c.lineWidth = 0.03; c.strokeStyle = 'rgba(255,255,255,.18)'; c.stroke(); return sw; }
function ojoV(c, x, y, r, mx, cerrado) { if (cerrado) { c.beginPath(); c.arc(x, y + r * 0.2, r * 0.8, PI * 1.1, PI * 1.9); c.lineWidth = 0.025; c.strokeStyle = '#1b1208'; c.lineCap = 'round'; c.stroke(); return; } elip(c, x, y, r * 0.85, r, '#fff', '#1b1208', 0, 0.016); circ(c, x + (mx || 0) * r * 0.35, y + r * 0.1, r * 0.52, '#1b1208'); circ(c, x + (mx || 0) * r * 0.35 - r * 0.18, y - r * 0.15, r * 0.17, '#fff'); }
/* Vaina disparadora: vaina alargada tumbada, boca redonda al frente, semillas marcadas en el lomo y penacho de hojas atras. */
function vaina(c, t, e, col, osc, extra) {
  const sw = talloC(c, t, 0.36, '#2f7d24'); hojaBase(c, t);
  const rec = e.ataque > 0 ? Math.min(1, e.ataque / 0.25) : 0;
  c.save(); c.translate(sw - rec * 0.06, -0.5); c.rotate(-0.06 + sin(t * 1.4) * 0.03);
  hoja(c, -0.3, -0.06, 0.2, PI + 0.9, '#55b83c', 0.07); hoja(c, -0.3, -0.04, 0.24, PI + 0.5, '#3f9a2e', 0.08);
  elip(c, 0, 0, 0.34 + rec * 0.03, 0.2 - rec * 0.02, col, CONT, 0, 0.03);
  for (let i = 0; i < 3; i++) elip(c, -0.18 + i * 0.12, -0.12, 0.05, 0.03, osc, null, 0);
  const bx = 0.31 + rec * 0.04, br = 0.085 + rec * 0.03;
  elip(c, bx, 0.02, br * 0.75, br * 1.15, osc, CONT, 0, 0.022); elip(c, bx + 0.01, 0.02, br * 0.42, br * 0.8, '#10200a');
  ojoV(c, 0.06, -0.06, 0.07, 0.8); ojoV(c, 0.18, -0.07, 0.06, 0.8);
  if (extra) extra(c, t, e);
  c.restore();
}
const PLN = {
  dispa(c, t, e) { vaina(c, t, e, '#6fcf47', '#3f9a2e'); },
  bidispa(c, t, e) { vaina(c, t, e, '#5cc23c', '#2f8424', (c2, t2, e2) => { const rec = e2.ataque > 0 ? 0.03 : 0; elip(c2, 0.3, -0.13, 0.06 + rec, 0.08 + rec, '#2f8424', CONT, 0, 0.02); elip(c2, 0.31, -0.13, 0.035, 0.055, '#10200a'); }); },
  hielo(c, t, e) {
    vaina(c, t, e, '#9fe3ff', '#4fb4e0', (c2, t2) => { for (let i = 0; i < 3; i++) poli(c2, [[-0.2 + i * 0.12, -0.17], [-0.17 + i * 0.12, -0.32 - (i === 1 ? 0.06 : 0)], [-0.14 + i * 0.12, -0.17]], '#e8fbff', '#4fb4e0', 0.012); circ(c2, -0.36, -0.05 + sin(t2 * 3) * 0.02, 0.04, 'rgba(230,250,255,.7)'); });
  },
  trip(c, t, e) {
    talloC(c, t, 0.3); hojaBase(c, t);
    lin(c, 0, -0.3, -0.1, -0.62, '#2f7d24', 0.05); lin(c, 0, -0.3, 0.06, -0.48, '#2f7d24', 0.05); lin(c, 0, -0.3, -0.04, -0.82, '#2f7d24', 0.05);
    [[-0.1, -0.64], [0.06, -0.46], [-0.04, -0.84]].forEach(([x, y], i) => { const rec = e.ataque > 0 ? 0.03 : 0; c.save(); c.translate(x - rec + sin(t * 2 + i) * 0.015, y); elip(c, 0, 0, 0.17, 0.11, '#6fcf47', CONT, 0, 0.022); elip(c, 0.16, 0.01, 0.05, 0.07, '#3f9a2e', CONT, 0, 0.015); elip(c, 0.165, 0.01, 0.028, 0.045, '#10200a'); ojoV(c, 0.03, -0.03, 0.04, 0.8); c.restore(); });
  },
  /* Girasolito: flor de dos coronas de petalos puntiagudos, disco con semillas en espiral y cara dormilona */
  giras(c, t, e) {
    const sw = talloC(c, t, 0.42); hojaBase(c, t); hoja(c, 0.01, -0.2, 0.22, -0.6, '#4aa931', 0.08);
    c.save(); c.translate(sw, 0); PLN.giras.cabeza(c, t, e); c.restore();
  },
  _girasCabeza(c, t, e) {
    const pulso = e.ataque > 0 ? 1.1 : 1 + sin(t * 2.4) * 0.025;
    c.save(); c.translate(0, -0.62); c.rotate(sin(t * 1.2) * 0.07); c.scale(pulso, pulso);
    if (e.ataque > 0) brillo(c, 0, 0, 0.5, 'rgba(255,230,90,.6)');
    for (let k = 0; k < 2; k++) for (let i = 0; i < 13; i++) { c.save(); c.rotate(i / 13 * TAU + k * 0.24 + t * 0.1); poli(c, [[0.13, -0.05], [0.34 - k * 0.06, 0], [0.13, 0.05]], k ? '#ffd23a' : '#ffa81a', CONT, 0.014); c.restore(); }
    circ(c, 0, 0, 0.17, '#8a5222', CONT, 0.025);
    for (let i = 0; i < 18; i++) { const a = i * 2.4, rr = 0.03 + (i / 18) * 0.11; circ(c, cos(a) * rr, sin(a) * rr, 0.012, '#5a3212'); }
    ojoV(c, -0.06, -0.02, 0.04, 0, true); ojoV(c, 0.06, -0.02, 0.04, 0, true);
    c.beginPath(); c.arc(0, 0.04, 0.05, 0.15 * PI, 0.85 * PI); c.lineWidth = 0.02; c.strokeStyle = '#2a1405'; c.stroke();
    circ(c, -0.11, 0.04, 0.025, 'rgba(255,120,120,.55)'); circ(c, 0.11, 0.04, 0.025, 'rgba(255,120,120,.55)');
    c.restore();
  },
  /* Nogal: tocon robusto con anillos, musgo arriba y grietas segun la vida */
  nogal(c, t, e) {
    const f = e.hp != null ? e.hp : 1; c.save(); c.rotate(sin(t * 1.3) * 0.015);
    rect(c, -0.3, -0.72, 0.6, 0.74, '#9a6a3a', '#3d2410', 0.12);
    for (let i = 0; i < 4; i++) curva(c, -0.22 + i * 0.15, -0.66, -0.25 + i * 0.15, -0.35, -0.21 + i * 0.15, -0.04, 'rgba(60,35,15,.45)', 0.02);
    elip(c, 0, -0.72, 0.3, 0.09, '#c99a62', '#3d2410', 0, 0.025); elip(c, 0, -0.72, 0.18, 0.05, null, 'rgba(90,55,25,.6)', 0, 0.015); elip(c, 0, -0.72, 0.08, 0.025, null, 'rgba(90,55,25,.6)', 0, 0.012);
    for (let i = 0; i < 5; i++) circ(c, -0.24 + i * 0.12, -0.78 + (i % 2) * 0.02, 0.05, '#5aa84a');
    const mira = f < 0.35 ? 0.3 : 0.8; ojoV(c, -0.1, -0.4, 0.07, mira); ojoV(c, 0.1, -0.4, 0.07, mira);
    lin(c, -0.17, -0.52, -0.03, f < 0.6 ? -0.48 : -0.5, '#2a160a', 0.03); lin(c, 0.17, -0.52, 0.03, f < 0.6 ? -0.48 : -0.5, '#2a160a', 0.03);
    if (f < 0.66) { c.beginPath(); c.moveTo(0.2, -0.7); c.lineTo(0.12, -0.55); c.lineTo(0.18, -0.45); c.lineTo(0.1, -0.3); c.lineWidth = 0.025; c.strokeStyle = '#2a160a'; c.stroke(); }
    if (f < 0.33) { c.beginPath(); c.moveTo(-0.24, -0.2); c.lineTo(-0.12, -0.25); c.lineTo(-0.16, -0.12); c.lineTo(-0.04, -0.06); c.stroke(); elip(c, 0, -0.24, 0.07, 0.03, '#2a160a'); }
    c.restore();
  },
  nogal2(c, t, e) {
    const f = e.hp != null ? e.hp : 1;
    rect(c, -0.36, -0.86, 0.72, 0.88, '#8a5a2c', '#3d2410', 0.14);
    for (const y of [-0.66, -0.26]) rect(c, -0.38, y, 0.76, 0.08, '#8d97a6', '#3a404a', 0.03);
    elip(c, 0, -0.86, 0.36, 0.1, '#c99a62', '#3d2410', 0, 0.025);
    ojoV(c, -0.12, -0.45, 0.08, 0.8); ojoV(c, 0.12, -0.45, 0.08, 0.8);
    lin(c, -0.2, -0.58, -0.04, -0.54, '#2a160a', 0.035); lin(c, 0.2, -0.58, 0.04, -0.54, '#2a160a', 0.035);
    if (f < 0.5) { c.beginPath(); c.moveTo(0.22, -0.82); c.lineTo(0.12, -0.6); c.lineTo(0.2, -0.45); c.lineWidth = 0.03; c.strokeStyle = '#2a160a'; c.stroke(); }
  },
  /* Bomba-baya: una baya grande con mecha que chisporrotea y cara nerviosa */
  cereza(c, t, e) {
    const tic = e.fuse != null && e.fuse < 0.5, k = tic ? 1 + 0.12 * Math.abs(sin(t * 30)) : 1 + sin(t * 3) * 0.02;
    c.save(); c.scale(k, k);
    curva(c, 0.02, -0.56, 0.1, -0.78, 0.2, -0.8, '#6b4a22', 0.035); const chx = 0.2, chy = -0.8;
    for (let i = 0; i < 5; i++) { const a = t * 20 + i * 1.3, rr = 0.04 + 0.03 * Math.abs(sin(t * 15 + i)); lin(c, chx, chy, chx + cos(a) * rr, chy + sin(a) * rr, i % 2 ? '#ffd23a' : '#ff7a1a', 0.015); }
    hoja(c, 0, -0.56, 0.2, -2.4, '#4aa931', 0.07); hoja(c, 0, -0.56, 0.18, -0.6, '#3f9a2e', 0.06);
    circ(c, 0, -0.3, 0.29, tic ? '#ff3a3a' : '#d9142f', '#5a0812', 0.03);
    ojoV(c, -0.1, -0.36, 0.06, 0.2); ojoV(c, 0.1, -0.36, 0.06, -0.2);
    c.beginPath(); c.moveTo(-0.08, -0.2); for (let i = 0; i <= 4; i++) c.lineTo(-0.08 + i * 0.04, -0.2 + (i % 2 ? 0.03 : 0)); c.lineWidth = 0.022; c.strokeStyle = '#3a0608'; c.stroke();
    c.restore();
  },
  /* Mina-rabano: enterrada asoma solo las hojas; armada, saca la cabeza con una luz roja que parpadea */
  mina(c, t, e) {
    elip(c, 0, -0.03, 0.3, 0.08, '#6b4a2a', '#3a2410', 0, 0.02);
    if (e.arma > 0) { for (let i = -1; i <= 1; i++) hoja(c, i * 0.05, -0.05, 0.14, -PI / 2 + i * 0.5 + sin(t * 2) * 0.05, '#4aa931', 0.05); circ(c, 0.12, -0.06, 0.025, '#8a6a40'); return; }
    elip(c, 0, -0.18, 0.2, 0.17, '#e0567a', '#5a1028', 0, 0.025);
    for (let i = -1; i <= 1; i++) hoja(c, i * 0.05, -0.33, 0.18, -PI / 2 + i * 0.45, '#4aa931', 0.06);
    circ(c, 0, -0.5, 0.035, sin(t * 8) > 0 ? '#ff2a2a' : '#5a0a0a', '#200', 0.01); if (sin(t * 8) > 0) brillo(c, 0, -0.5, 0.12, 'rgba(255,60,60,.6)');
    ojoV(c, -0.07, -0.2, 0.045, 0.3); ojoV(c, 0.07, -0.2, 0.045, 0.3);
    elip(c, 0, -0.03, 0.3, 0.05, 'rgba(107,74,42,.9)');
  },
  /* Aji volcan: pimiento erguido que tiembla y humea antes de estallar */
  chile(c, t, e) {
    const tic = e.fuse != null && e.fuse < 0.6; c.save(); c.rotate(tic ? sin(t * 40) * 0.05 : sin(t * 3) * 0.025);
    if (tic) brillo(c, 0, -0.45, 0.55, 'rgba(255,120,30,.5)');
    c.beginPath(); c.moveTo(-0.15, -0.18); c.bezierCurveTo(-0.24, -0.5, -0.1, -0.78, 0.04, -0.8); c.bezierCurveTo(0.2, -0.7, 0.22, -0.4, 0.14, -0.14); c.quadraticCurveTo(0, -0.02, -0.15, -0.18); c.closePath();
    c.fillStyle = relleno(c, tic ? '#ff3a1a' : '#e02a1a', 0, -0.45, 0.2, 0.35); c.fill(); c.lineWidth = 0.03; c.strokeStyle = '#5a0a05'; c.stroke();
    rect(c, -0.06, -0.88, 0.12, 0.1, '#3f9a2e', CONT, 0.03); lin(c, 0, -0.88, 0.05, -0.96, '#2f7d24', 0.03);
    ojoV(c, -0.06, -0.52, 0.05, 0.4); ojoV(c, 0.07, -0.53, 0.05, 0.4); lin(c, -0.12, -0.6, -0.01, -0.57, '#2a0503', 0.025); lin(c, 0.13, -0.61, 0.02, -0.58, '#2a0503', 0.025);
    elip(c, 0.01, -0.38, 0.05, 0.03, '#2a0503');
    c.restore();
  },
  /* Atrapamoscas: dos lobulos verdes con interior rojo y pestanas; cuando mastica se cierra y se hincha */
  mordelon(c, t, e) {
    const m = e.mastica > 0, ab = m ? 0.02 : 0.25 + 0.08 * sin(t * 3);
    talloC(c, t, 0.34, '#2f7d24'); hojaBase(c, t); hoja(c, 0, -0.18, 0.24, -0.4, '#3f9a2e', 0.08);
    c.save(); c.translate(0.02, -0.52); if (m) c.scale(1.1 + 0.05 * sin(t * 6), 0.92);
    const lob = (sgn) => { c.save(); c.rotate(sgn * ab); c.beginPath(); c.ellipse(0.14, 0, 0.26, 0.13, 0, sgn < 0 ? PI : 0, sgn < 0 ? TAU : PI); c.closePath(); c.fillStyle = relleno(c, '#5cc23c', 0.14, 0, 0.26, 0.13); c.fill(); c.lineWidth = 0.025; c.strokeStyle = CONT; c.stroke(); c.beginPath(); c.ellipse(0.15, 0, 0.21, 0.08, 0, sgn < 0 ? PI : 0, sgn < 0 ? TAU : PI); c.fillStyle = '#c8243a'; c.fill(); for (let i = 0; i < 7; i++) { const x = -0.08 + i * 0.07; lin(c, x, sgn * 0.11, x + 0.02, sgn * 0.19, '#d9f0a0', 0.014); } c.restore(); };
    lob(-1); lob(1);
    ojoV(c, 0.08, -0.2 - ab * 0.4, 0.045, 0.7);
    c.restore();
  },

  /* Dosol: dos flores del Girasolito en un tallo bifurcado */
  dosol(c, t, e) {
    talloC(c, t, 0.3); hojaBase(c, t); lin(c, 0, -0.3, -0.14, -0.5, '#2f7d24', 0.05); lin(c, 0, -0.3, 0.14, -0.6, '#2f7d24', 0.05);
    [[-0.14, -0.52, 0.72], [0.14, -0.64, 0.82]].forEach(([x, y, k], j) => { c.save(); c.translate(x + sin(t * 2 + j) * 0.02, y); c.scale(k, k); c.translate(0, 0.62); PLN.giras.cabeza(c, t + j, e); c.restore(); });
  },
  /* Mantequero: pimiento amarillo con un brazo-cuchara que lanza bolitas pegajosas */
  mante(c, t, e) {
    const sw = talloC(c, t, 0.3); hojaBase(c, t); const lanza = e.ataque > 0 ? Math.min(1, e.ataque / 0.25) : 0;
    c.save(); c.translate(sw, -0.48);
    c.save(); c.rotate(-0.5 - lanza * 1.0); lin(c, 0, 0, 0.3, 0, '#6b4a22', 0.04); elip(c, 0.32, -0.02, 0.07, 0.045, '#d9a441', '#6b4a22', 0, 0.015); circ(c, 0.32, -0.06, 0.045, '#fff3a0', '#c9a400', 0.012); c.restore();
    c.beginPath(); c.moveTo(-0.18, -0.12); c.bezierCurveTo(-0.24, 0.12, -0.08, 0.2, 0, 0.14); c.bezierCurveTo(0.08, 0.2, 0.24, 0.12, 0.18, -0.12); c.quadraticCurveTo(0, -0.22, -0.18, -0.12); c.closePath();
    c.fillStyle = relleno(c, '#ffd23a', 0, 0, 0.2, 0.18); c.fill(); c.lineWidth = 0.025; c.strokeStyle = '#7a5a00'; c.stroke();
    rect(c, -0.04, -0.26, 0.08, 0.08, '#3f9a2e', CONT, 0.02);
    ojoV(c, -0.06, -0.02, 0.04, 0.5); ojoV(c, 0.06, -0.02, 0.04, 0.5); c.beginPath(); c.arc(0, 0.04, 0.04, 0.15 * PI, 0.85 * PI); c.lineWidth = 0.018; c.strokeStyle = '#3a2a00'; c.stroke();
    c.restore();
  },
  /* Calabazon: calabaza alargada a rayas verdes, sin cara tallada, con una hoja y ojos asomando */
  calaba(c, t) {
    elip(c, 0, -0.27, 0.4, 0.29, '#9ccf5a', '#2f5a14', 0, 0.03);
    for (let i = -2; i <= 2; i++) curva(c, i * 0.15, -0.54, i * 0.21, -0.27, i * 0.15, 0.0, 'rgba(47,90,20,.55)', 0.035);
    rect(c, -0.04, -0.62, 0.08, 0.1, '#7a5a2a', '#3a2a10', 0.02); hoja(c, 0.02, -0.58, 0.2, -0.4, '#4aa931', 0.07);
    ojoV(c, -0.1, -0.3, 0.05, 0.6); ojoV(c, 0.1, -0.3, 0.05, 0.6);
  },
  /* Pinchos: zarza baja de tallos espinosos */
  pincho(c, t, e) {
    const a = e.ataque > 0 ? 0.05 : 0;
    elip(c, 0, -0.03, 0.4, 0.07, '#4a7a2a', '#203a12', 0, 0.02);
    for (let i = 0; i < 6; i++) { const x = -0.33 + i * 0.13, h = 0.16 + (i % 2) * 0.06 + a; poli(c, [[x - 0.06, -0.03], [x + 0.01, -0.03 - h], [x + 0.06, -0.03]], '#8ec26a', '#2f5a1a', 0.016); lin(c, x, -0.03 - h * 0.5, x + 0.05, -0.03 - h * 0.55, '#e8f0d0', 0.012); }
  },
  pinchorr(c, t, e) {
    const a = e.ataque > 0 ? 0.06 : 0;
    elip(c, 0, -0.03, 0.42, 0.08, '#7a5a1a', '#3a2a08', 0, 0.02);
    for (let i = 0; i < 6; i++) { const x = -0.34 + i * 0.135, h = 0.24 + (i % 2) * 0.08 + a; poli(c, [[x - 0.07, -0.03], [x + 0.01, -0.03 - h], [x + 0.07, -0.03]], '#ffd24a', '#8a6200', 0.018); }
  },
  /* Lanzadora en arco: campanilla inclinada hacia arriba con un brazo-hoja que lanza bolas de polen */
  arco(c, t, e) {
    const sw = talloC(c, t, 0.38); hojaBase(c, t);
    const lanza = e.ataque > 0 ? Math.min(1, e.ataque / 0.25) : 0;
    c.save(); c.translate(sw, -0.52);
    c.save(); c.rotate(-0.6 - lanza * 0.9); lin(c, 0, 0, 0.26, 0, '#2f7d24', 0.045); hoja(c, 0.2, 0, 0.14, 0.4, '#4aa931', 0.07); circ(c, 0.3, -0.02, 0.06, '#ff8fc7', '#8a2a5a', 0.015); c.restore();
    c.beginPath(); c.moveTo(-0.2, -0.08); c.quadraticCurveTo(-0.22, 0.12, 0, 0.12); c.quadraticCurveTo(0.22, 0.12, 0.2, -0.08); c.lineTo(0.12, -0.02); c.lineTo(0.06, -0.12); c.lineTo(0, -0.03); c.lineTo(-0.06, -0.12); c.lineTo(-0.12, -0.02); c.closePath();
    c.fillStyle = relleno(c, '#b87ae0', 0, 0.02, 0.2, 0.12); c.fill(); c.lineWidth = 0.025; c.strokeStyle = '#4a1a6a'; c.stroke();
    ojoV(c, -0.06, 0.04, 0.035, 0.5); ojoV(c, 0.06, 0.04, 0.035, 0.5);
    c.restore();
  },
};
PLN.giras.cabeza = PLN._girasCabeza; delete PLN._girasCabeza;
Object.assign(PL, PLN);

/* ---------- almacen de poses (rendimiento) ----------
   Dibujar cada planta y zombi trazo a trazo en cada cuadro era lo que trababa la partida en moviles.
   Cada pose se pinta una vez en una imagen y luego solo se copia. Limite de memoria con descarte de las menos usadas. */
const POSES = new Map(), MAX_POSES = 240;
function escalaPose(c) { const m = c.getTransform(); return Math.min(140, Math.max(24, Math.round(Math.hypot(m.a, m.b) / 4) * 4)); }
let cuadroPose = -1, nuevasPose = 0;
function pose(c, key, X0, Y0, W, H, esc, pintar) {
  key += A.calidad; let can = POSES.get(key);
  if (can) { POSES.delete(key); POSES.set(key, can); }
  else {
    /* como mucho unas pocas poses nuevas por cuadro: el resto se dibuja en vivo ese cuadro (sin tirones) */
    if (cuadroPose !== A.cuadro) { cuadroPose = A.cuadro; nuevasPose = 0; }
    if (++nuevasPose > 4) return null;
    can = document.createElement('canvas'); can.width = Math.ceil(W * esc); can.height = Math.ceil(H * esc);
    const g = can.getContext('2d'); g.scale(esc, esc); g.translate(-X0, -Y0); pintar(g);
    POSES.set(key, can); if (POSES.size > MAX_POSES) POSES.delete(POSES.keys().next().value);
  }
  c.drawImage(can, X0, Y0, W, H); return can;
}
function destello(c, can, X0, Y0, W, H) { const op = c.globalCompositeOperation, al = c.globalAlpha; c.globalCompositeOperation = 'lighter'; c.globalAlpha = al * 0.45; c.drawImage(can, X0, Y0, W, H); c.globalCompositeOperation = op; c.globalAlpha = al; }
const PLANTA_VIVA = new Set(['antorcha', 'soplo', 'alga', 'enred', 'cereza', 'chile', 'coco', 'luci', 'faro', 'estrella', 'mina', 'mordelon', 'ritmo']);
/* --- planta: llamada principal --- */
const PREV = { sombra: 'rgba(0,0,0,.22)' };
export function dibujarPlanta(c, id, x, y, u, t, e) {
  e = e || {}; c.save(); c.translate(x, y); c.scale(u, u);
  if (A.sombras !== false && id !== 'lirio' && id !== 'maceta' && id !== 'pincho' && id !== 'pinchorr') elip(c, 0, 0.02, 0.3, 0.075, PREV.sombra);
  // brota al plantarse (con rebote) y respira despacio
  const ed = e.edad, br = ed != null && ed < 0.4 && !A.reducir ? (() => { const k = ed / 0.4, s1 = 1.70158 * 1.4; return 1 + (s1 + 1) * Math.pow(k - 1, 3) + s1 * Math.pow(k - 1, 2); })() : 1;
  const resp = A.reducir ? 0 : sin((t + (e.ph || 0)) * 2.1) * 0.018;
  c.scale(br * (1 - resp * 0.5), br * (1 + resp));
  if (e.dorm) c.globalAlpha = 0.8;
  const rapida = typeof document !== 'undefined' && !A.dalt && !(ed != null && ed < 0.4) && e.fuse == null && !e.dorm && !e.mastica && !e.preso && !PLANTA_VIVA.has(id);
  if (rapida) {
    const et = e.hp == null ? 0 : e.hp < 0.35 ? 2 : e.hp < 0.66 ? 1 : 0, aq = e.ataque > 0 ? Math.min(4, Math.ceil(e.ataque / 0.0625)) : 0, esc = escalaPose(c);
    c.save(); if (!A.reducir) c.rotate(sin((t + (e.ph || 0)) * 1.4) * 0.025);
    const can = pose(c, 'p' + id + et + aq + (e.arma > 0 ? 'a' : '') + '|' + esc, -0.5, -1.05, 1.0, 1.15, esc, (g) => { VOL.on = A.calidad !== 0; const f = PL[id]; if (f) f(g, 1, Object.assign({}, e, { hp: [0.9, 0.5, 0.2][et], ataque: aq * 0.0625, edad: 5 })); VOL.on = false; });
    c.restore();
    if (!can) { VOL.on = A.calidad !== 0; const f = PL[id]; if (f) f(c, t + (e.ph || 0), e); VOL.on = false; }
  } else { VOL.on = A.calidad !== 0; const f = PL[id]; if (f) f(c, t + (e.ph || 0), e); VOL.on = false; }
  if (e.dorm) { c.globalAlpha = 1; c.fillStyle = '#e0e8ff'; c.font = 'bold 0.2px sans-serif'; c.fillText('z', 0.2, -0.7 - (t % 1) * 0.1); }
  if (e.flash) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.25; elip(c, 0, -0.4, 0.4, 0.5, '#fff'); }
  if (A.dalt) insignia(c, id);
  c.restore();
}
const ROLES = { Productora: 0, Lanzadora: 1, 'Lanzadora en arco': 1, Explosiva: 2, Muro: 3, Trampa: 4, 'Área': 5, Apoyo: 6, Agua: 7, Tejado: 7, Mejora: 6 };
export function insignia(c, id, x, y, r) { // simbolo de rol para daltonismo (forma distinta por rol)
  const k = ROLES[P[id].rol]; c.save(); if (x != null) { c.translate(x, y); c.scale(r || 0.12, r || 0.12); } else { c.translate(-0.3, 0.02); c.scale(0.1, 0.1); }
  c.fillStyle = '#fff'; c.strokeStyle = '#111'; c.lineWidth = 0.25; c.beginPath();
  if (k === 0) c.arc(0, 0, 1, 0, TAU); else if (k === 1) { c.moveTo(-1, -1); c.lineTo(1, 0); c.lineTo(-1, 1); c.closePath(); } else if (k === 2) { for (let i = 0; i < 10; i++) { const r2 = i % 2 ? 0.5 : 1.1, a = i * PI / 5; c.lineTo(cos(a) * r2, sin(a) * r2); } c.closePath(); } else if (k === 3) c.rect(-1, -1, 2, 2); else if (k === 4) { c.moveTo(0, -1.1); c.lineTo(1.1, 1); c.lineTo(-1.1, 1); c.closePath(); } else if (k === 5) { c.moveTo(0, -1.2); c.lineTo(1.2, 0); c.lineTo(0, 1.2); c.lineTo(-1.2, 0); c.closePath(); } else if (k === 6) { c.rect(-1.2, -0.35, 2.4, 0.7); c.rect(-0.35, -1.2, 0.7, 2.4); } else c.arc(0, 0, 1, 0, PI);
  c.fill(); c.stroke(); c.restore();
}
export function dibujarEscudo(c, x, y, u, t, hp) {
  c.save(); c.translate(x, y); c.scale(u, u);
  elip(c, 0, -0.22, 0.45, 0.31, 'rgba(156,207,90,.28)', '#2f5a14', 0, 0.05); elip(c, 0, -0.22, 0.45, 0.31, null, '#b8e07a', 0, 0.018);
  for (let i = -2; i <= 2; i++) curva(c, i * 0.17, -0.48, i * 0.26, -0.22, i * 0.17, 0.04, 'rgba(47,90,20,.6)', 0.03);
  if (hp < 0.66) lin(c, 0.12, -0.42, 0.22, -0.24, '#1f3a0a', 0.03);
  if (hp < 0.33) { lin(c, -0.2, -0.36, -0.1, -0.16, '#1f3a0a', 0.03); lin(c, -0.1, -0.16, -0.16, -0.05, '#1f3a0a', 0.03); }
  c.restore();
}
export function dibujarBase(c, id, x, y, u, t) { c.save(); c.translate(x, y); c.scale(u, u); if (id === 'lirio') { PL.lirio(c, t, {}); } else PL.maceta(c); c.restore(); }

/* ---------- zombis ---------- */
const V = {
  paseante: { piel: '#93a585', cam: '#5d6b7a', pan: '#4a4438', cuello: '#c8c0a8', pelo: '#3a342c' },
  baliza: { piel: '#94a688', cam: '#c6cf3a', pan: '#3a4250', cuello: '#8a8f2a', acc: 'cono' },
  cubero: { piel: '#98a78a', cam: '#d6d1c2', pan: '#cfc8b6', cuello: '#b8b09a', acc: 'cubo' },
  reja: { piel: '#92a484', cam: '#7a4a3a', pan: '#3f3a46', cuello: '#5a3328', acc: 'reja' },
  corredor: { piel: '#9aae88', cam: '#2f6db0', pan: '#1f2a44', cuello: '#e8e8e8', acc: 'banda', corre: 1 },
  pertiguista: { piel: '#9aae88', cam: '#e6e2d8', pan: '#2a5a8a', cuello: '#2a5a8a', acc: 'pertiga', corre: 1 },
  vallista: { piel: '#96a986', cam: '#b8323a', pan: '#26262c', cuello: '#f0f0f0', acc: 'banda', corre: 1 },
  rumbero: { piel: '#a9c99a', cam: '#e8449a', pan: '#4a2a7a', acc: 'afro', esc: 1.05 },
  coro: { piel: '#a0ad92', cam: '#9a3a7a', pan: '#3a2a5a', cuello: '#e8d0e0', acc: 'afro2' },
  topo: { piel: '#b0a07a', cam: '#c9a03a', pan: '#6a5a3a', acc: 'minero' },
  globero: { piel: '#96a888', cam: '#cf4a6a', pan: '#575a6e', acc: 'globo' },
  coloso: { piel: '#8a9a7c', cam: '#6a5a48', pan: '#3a3a44', cuello: '#4a3a2a', acc: 'viga', esc: 1.65 },
  honda: { piel: '#93a585', cam: '#8a5a2a', pan: '#444', acc: 'honda' },
  nadador: { piel: '#7fc9b0', cam: '#2a8aa8', pan: '#1a5a78', acc: 'gafas' },
  flotador: { piel: '#93a585', cam: '#e8d84a', pan: '#2a7a9a', acc: 'aro' },
  pulidora: { piel: '#93a585', cam: '#aacbe8', pan: '#444', acc: 'pulidora' },
  lector: { piel: '#96a888', cam: '#7a7a8a', pan: '#444', acc: 'diario' },
  perrillo: { piel: '#c9a070', cam: '#9a7a4a', pan: '#6a4a2a', acc: 'perro' },
  gargola: { piel: '#9aa0aa', cam: '#808690', pan: '#606670', acc: 'alas' },
  paracaidas: { piel: '#93a585', cam: '#e86a2a', pan: '#444', acc: 'paracaidas' },
  armadura: { piel: '#93a585', cam: '#aab4c0', pan: '#7a8490', acc: 'armadura', esc: 1.15 },
  espectro: { piel: '#cfe6ee', cam: '#b8d4e0', pan: '#9ab8c8', acc: 'espectro' },
  yeti: { piel: '#f2f6fa', cam: '#e0e8f0', pan: '#d0dae6', acc: 'yeti', esc: 1.25 },
  tambor: { piel: '#96a888', cam: '#d9a441', pan: '#444', acc: 'tambor' },
  pocero: { piel: '#96a888', cam: '#6a8a4a', pan: '#444', acc: 'barril' },
  escalero: { piel: '#96a888', cam: '#8a6a3a', pan: '#444', acc: 'escalera' },
  enano: { piel: '#9aae88', cam: '#4a6aa8', pan: '#3a3a44', cuello: '#d0d0d0', esc: 0.62 },
  capataz: { piel: '#86967a', cam: '#d9822a', pan: '#3a3a4a', cuello: '#8a4a10', acc: 'cascoG', esc: 1.8 },
  moho: { piel: '#7fb072', cam: '#8a4a9a', pan: '#444', acc: 'moho', esc: 1 },
};
function miembro(c, x1, y1, x2, y2, col, lw) { lin(c, x1, y1, x2, y2, col, lw); }
/* ---------- cuerpo de zombi (diseno propio, proporciones realistas) ----------
   Se dibuja mirando a la izquierda (adelante = -x). Suelo y=0, cadera -0.42, hombro -0.76, cabeza centrada en -0.93. */
function piernaZ(c, hx, hy, ang, rod, col, zap) {
  const L1 = 0.215, L2 = 0.215, kx = hx - sin(ang) * L1, ky = hy + cos(ang) * L1, a2 = ang - rod, fx = kx - sin(a2) * L2, fy = Math.min(0, ky + cos(a2) * L2);
  lin(c, hx, hy, kx, ky, col, 0.1); lin(c, kx, ky, fx, fy, tono(col, -0.12), 0.085);
  elip(c, fx - 0.035, fy - 0.018, 0.075, 0.034, zap, '#0d0d0d', 0, 0.012);
}
function brazoZ(c, sx, sy, a1, a2, piel, manga, corto) {
  const L1 = 0.2, L2 = 0.19, ex = sx + sin(a1) * L1, ey = sy + cos(a1) * L1;
  lin(c, sx, sy, ex, ey, manga, 0.085);
  if (corto) { poli(c, [[ex - 0.04, ey - 0.03], [ex + 0.02, ey + 0.04], [ex - 0.02, ey + 0.05], [ex - 0.06, ey + 0.01]], tono(manga, -0.2)); circ(c, ex - 0.02, ey + 0.02, 0.022, '#7a3a3a'); return; }
  const hx = ex + sin(a1 + a2) * L2, hy = ey + cos(a1 + a2) * L2;
  lin(c, ex, ey, hx, hy, piel, 0.065);
  circ(c, hx, hy, 0.042, piel, 'rgba(0,0,0,.35)', 0.01);
  for (let k = -1; k <= 1; k++) lin(c, hx, hy, hx - 0.05, hy + k * 0.022 + 0.01, piel, 0.018);
}
function cabezaZ(c, t, z, v, st) {
  const p = v.piel;
  elip(c, 0.01, 0.0, 0.125, 0.15, p, 'rgba(20,30,15,.55)', 0, 0.018);
  elip(c, 0.05, 0.08, 0.09, 0.06, tono(p, -0.12));
  for (let k = 0; k < 4; k++) circ(c, -0.06 + ((z.id * 37 + k * 53) % 13) / 100, -0.06 + ((z.id * 17 + k * 29) % 15) / 100, 0.012, tono(p, -0.18));
  lin(c, -0.11, -0.055, -0.01, -0.045, tono(p, -0.35), 0.02);
  elip(c, -0.07, -0.02, 0.036, 0.03, 'rgba(25,30,20,.55)'); elip(c, 0.015, -0.025, 0.032, 0.028, 'rgba(25,30,20,.55)');
  circ(c, -0.072, -0.018, 0.02, '#e8e4c8'); circ(c, -0.078, -0.016, 0.008, '#1a1a12');
  circ(c, 0.013, -0.022, 0.017, '#cfd6cf'); circ(c, 0.011, -0.02, 0.005, 'rgba(60,70,60,.6)');
  if (st.rabia) { lin(c, -0.12, -0.08, -0.03, -0.04, '#3a0a0a', 0.022); lin(c, 0.05, -0.07, -0.01, -0.04, '#3a0a0a', 0.022); }
  lin(c, -0.045, 0.02, -0.06, 0.05, tono(p, -0.3), 0.012);
  const ab = st.come ? 0.025 + 0.025 * Math.abs(sin(st.fase != null ? st.fase : t * 9)) : 0.006;
  c.beginPath(); c.moveTo(-0.1, 0.075); c.quadraticCurveTo(-0.03, 0.085 + ab, 0.04, 0.07); c.lineTo(0.04, 0.075 + ab); c.quadraticCurveTo(-0.03, 0.1 + ab * 1.6, -0.1, 0.085 + ab); c.closePath(); c.fillStyle = '#2a1414'; c.fill();
  for (let k = 0; k < 4; k++) rect(c, -0.085 + k * 0.03, 0.075, 0.018, 0.014, '#d9d2b0');
  lin(c, 0.06, 0.02, 0.1, 0.06, '#3a2a20', 0.01); for (let k = 0; k < 3; k++) lin(c, 0.065 + k * 0.014, 0.035 + k * 0.01, 0.08 + k * 0.014, 0.025 + k * 0.01, '#3a2a20', 0.008);
  if (!v.acc || v.acc === 'banda' || v.acc === 'pertiga' || v.acc === 'diario' || v.acc === 'aro' || v.acc === 'tambor' || v.acc === 'barril' || v.acc === 'escalera' || v.acc === 'honda') {
    for (let k = 0; k < 5; k++) curva(c, -0.08 + k * 0.04, -0.13, -0.06 + k * 0.04, -0.2, -0.02 + k * 0.045, -0.16, v.pelo || '#2e2a22', 0.016);
  }
}
function humano(c, t, z, v, st) {
  const dir = z.dir || -1, caminando = st.anda;
  // una sola fase gobierna todo el movimiento (paso al andar, masticar al comer): los ciclos se repiten exactos y se pueden guardar en poses
  const f = st.fase != null ? st.fase : caminando ? t * (v.corre ? 7.5 : 3.6) + z.id * 1.7 : st.come ? t * 9 + z.id : t * 2.2 + z.id, ph = f; st.fase = f;
  const muere = z.estado === 'muere', km = muere ? Math.min(1, z.tm / 0.9) : 0;
  c.save(); c.scale(-dir, 1);
  const pa = caminando ? sin(ph) * (v.corre ? 0.55 : 0.32) : 0, rod = caminando ? 0.35 * Math.max(0, sin(ph + 1.2)) : 0, rod2 = caminando ? 0.35 * Math.max(0, sin(ph + 1.2 + PI)) : 0;
  const bob = caminando ? Math.abs(cos(ph)) * 0.022 : sin(f) * 0.008, incl = (v.corre ? -0.22 : -0.1) + (st.come ? -0.12 : 0) + (caminando ? sin(ph * 2) * 0.02 : 0);
  if (muere) { c.translate(0.08 * km, 0); c.rotate(km * km * 1.35); }
  const zap = v.zap || '#1c1a18';
  piernaZ(c, 0.02, -0.42 - bob, -pa, rod, tono(v.pan, -0.12), zap);
  c.save(); c.translate(0, -0.42 - bob); c.rotate(incl);
  const comeA = st.come ? sin(f) * 0.25 : 0, sway = sin(f) * 0.08;
  brazoZ(c, 0.04, -0.33, -1.25 + sway * 0.6 + comeA * 0.6, -0.25 + comeA * 0.4, tono(v.piel, -0.1), tono(v.cam, -0.18));
  c.restore();
  piernaZ(c, -0.02, -0.42 - bob, pa, rod2, v.pan, zap);
  c.save(); c.translate(0, -0.42 - bob); c.rotate(incl);
  // torso con ropa raida: camisa/chaqueta, bajo desgarrado, cinturon
  poli(c, [[-0.13, -0.36], [0.13, -0.36], [0.12, 0.02], [0.06, 0.05], [0.02, 0.0], [-0.03, 0.05], [-0.08, 0.0], [-0.12, 0.04]], v.cam, 'rgba(15,15,20,.6)', 0.018);
  rect(c, -0.12, -0.03, 0.24, 0.04, tono(v.pan, -0.3));
  poli(c, [[-0.06, -0.36], [0.0, -0.28], [0.06, -0.36]], v.cuello || '#d9d2c0', 'rgba(15,15,20,.5)', 0.012);
  for (let k = 0; k < 3; k++) circ(c, 0, -0.24 + k * 0.08, 0.012, tono(v.cam, -0.35));
  elip(c, 0.06, -0.12, 0.035, 0.05, tono(v.cam, -0.22));
  lin(c, -0.1, -0.2, -0.05, -0.14, tono(v.cam, -0.3), 0.012);
  if (!muere) { c.save(); c.translate(-0.03, -0.51); c.rotate(sin(f * 2) * 0.03 + (st.come ? 0.18 + sin(f) * 0.06 : 0) - incl * 0.5); cabezaZ(c, t, z, v, st); accCabeza(c, t, z, v, st); c.restore(); }
  const sinBrazo = z.hp < z.hpMax * 0.5 && !st.sinDano;
  brazoZ(c, -0.03, -0.32, -1.35 - sway * 0.6 - comeA, -0.2 - comeA * 0.5, v.piel, v.cam, sinBrazo);
  c.restore();
  if (!muere) accCuerpo(c, t, z, v, st);
  c.restore();
  // la cabeza se desprende al morir y rueda por el cesped
  if (muere) { c.save(); c.scale(-dir, 1); const hx = -0.12 - km * 0.32, hy = -0.93 + Math.min(1, km * 1.6) * 0.86 - sin(Math.min(1, km * 1.6) * PI) * 0.18; c.translate(hx, hy); c.rotate(-km * 4.2); cabezaZ(c, t, z, v, st); c.restore(); }
}
function accCabeza(c, t, z, v, st) {
  const a = z.arm; const k = v.acc;
  const dano = a && a.hpMax ? 1 - a.hp / a.hpMax : 0;
  if (k === 'cono' && a) { const tl = dano > 0.66 ? 0.1 : 0; poli(c, [[-0.14, -0.1], [-0.02 - tl, -0.43 + tl], [0.02 - tl, -0.43 + tl * 1.4], [0.14, -0.1]], '#f07a1a', '#8a3a00', 0.02); rect(c, -0.13, -0.2, 0.26, 0.045, '#f2f2ea'); rect(c, -0.09, -0.31, 0.18, 0.035, '#f2f2ea'); rect(c, -0.17, -0.12, 0.34, 0.04, '#d9661a', '#8a3a00', 0.01);
    if (dano > 0.33) { lin(c, 0.04, -0.34, 0.08, -0.2, 'rgba(70,25,0,.7)', 0.014); } if (dano > 0.66) { elip(c, -0.05, -0.26, 0.04, 0.025, 'rgba(70,25,0,.45)'); lin(c, -0.08, -0.16, -0.02, -0.28, 'rgba(70,25,0,.7)', 0.014); } pat(c, -0.12, -0.38, 0.24, 0.3, a); }
  else if (k === 'cubo' && a) { const ab = dano > 0.5 ? 0.04 : 0; poli(c, [[-0.17, -0.08], [0.17, -0.08], [0.14 - ab, -0.38], [-0.14, -0.38 + ab]], '#a9b3bd', '#4f5863', 0.02); rect(c, -0.19, -0.11, 0.38, 0.045, '#c8d0d9', '#4f5863', 0.01); curva(c, -0.16, -0.33, 0, -0.5, 0.16, -0.33, '#4f5863', 0.016);
    poli(c, [[-0.1, -0.38 + ab], [-0.06, -0.3], [-0.02, -0.38]], '#e8e0c8'); poli(c, [[0.03, -0.38], [0.05, -0.27], [0.08, -0.38]], '#e8e0c8');
    if (dano > 0.33) elip(c, 0.06, -0.22, 0.05, 0.035, 'rgba(40,45,50,.5)'); if (dano > 0.66) { elip(c, -0.07, -0.18, 0.045, 0.03, 'rgba(40,45,50,.55)'); lin(c, -0.12, -0.3, -0.04, -0.14, 'rgba(30,30,35,.8)', 0.012); } pat(c, -0.17, -0.38, 0.34, 0.28, a); }
  else if (k === 'cascoG' && a) { c.beginPath(); c.arc(0, -0.02, 0.2, PI, TAU); c.fillStyle = '#f0b41a'; c.fill(); c.strokeStyle = '#8a6000'; c.lineWidth = 0.03; c.stroke(); rect(c, -0.22, -0.04, 0.44, 0.05, '#d99a00'); pat(c, -0.2, -0.22, 0.4, 0.2, a); }
  else if (k === 'banda') { rect(c, -0.17, -0.11, 0.34, 0.05, '#fff'); }
  else if (k === 'afro' || k === 'afro2') { const rr = k === 'afro' ? 0.2 : 0.16, col = k === 'afro' ? '#2a1a2e' : '#3a2222'; for (let i = 0; i < 7; i++) circ(c, -0.02 + cos(PI + i * PI / 6) * rr * 0.75, -0.1 + sin(PI + i * PI / 6) * rr * 0.6, rr * 0.45, col); cabezaZ(c, t, z, Object.assign({}, v, { acc: 'x' }), st); }
  else if (k === 'minero') { c.beginPath(); c.arc(0, -0.04, 0.18, PI, TAU); c.fillStyle = '#e8c23a'; c.fill(); brillo(c, -0.15, -0.1, 0.15, 'rgba(255,255,150,.7)'); }
  else if (k === 'gafas') { circ(c, -0.07, -0.02, 0.07, 'rgba(120,220,255,.8)', '#fff', 0.02); circ(c, 0.05, -0.02, 0.07, 'rgba(120,220,255,.8)', '#fff', 0.02); }
  else if (k === 'globo') { lin(c, 0, -0.1, 0.05, -0.5, '#ddd', 0.012); if (z.vuelo) { elip(c, 0.05, -0.78, 0.2, 0.26, '#ff4a6a', '#8a1a30', 0, 0.02); poli(c, [[0.0, -0.52], [0.1, -0.52], [0.05, -0.47]], '#ff4a6a'); circ(c, -0.02, -0.86, 0.05, 'rgba(255,255,255,.5)'); } }
  else if (k === 'espectro') { c.beginPath(); c.arc(0, -0.05, 0.18, PI, TAU); c.fillStyle = 'rgba(210,235,245,.6)'; c.fill(); }
  else if (k === 'yeti') { circ(c, -0.12, 0.02, 0.07, '#fff'); circ(c, 0.1, 0.02, 0.07, '#fff'); circ(c, 0, -0.14, 0.12, '#fff'); circ(c, -0.07, -0.02, 0.03, '#111'); circ(c, 0.05, -0.02, 0.03, '#111'); }
  else if (k === 'diario') { }
  else if (k === 'tambor' && a) { }
  else if (k === 'armadura' && a) { c.beginPath(); c.arc(0, -0.02, 0.2, PI, TAU); c.fillStyle = '#b8c2cc'; c.fill(); c.strokeStyle = '#5f6873'; c.lineWidth = 0.03; c.stroke(); rect(c, -0.19, -0.04, 0.38, 0.1, '#9aa5b0', '#5f6873', 0.02); pat(c, -0.2, -0.22, 0.4, 0.3, a); }
  else if (k === 'perro') { }
  if (z.fase && false) { }
}
function pat(c, x, y, w, h, a) { if (!A.dalt || !a) return; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 0.02; for (let i = -6; i < 8; i++) { c.beginPath(); c.moveTo(x + i * 0.06, y + h); c.lineTo(x + i * 0.06 + h, y); c.stroke(); } c.restore(); }
function accCuerpo(c, t, z, v, st) {
  const a = z.arm, k = v.acc;
  if (k === 'viga') { c.save(); c.translate(0.1, -0.74); c.rotate(z.ataque > 0 ? -1.2 : 0.55 + sin(t * 1.4) * 0.04); rect(c, -0.06, -0.9, 0.12, 1.0, '#8a4a2a', '#3a1a0a', 0.01); rect(c, -0.1, -0.9, 0.2, 0.05, '#a85a32', '#3a1a0a', 0.01); rect(c, -0.1, 0.05, 0.2, 0.05, '#a85a32', '#3a1a0a', 0.01); for (let q = 0; q < 4; q++) circ(c, 0, -0.75 + q * 0.22, 0.015, '#3a1a0a'); c.restore(); }
  if (k === 'cono') { rect(c, -0.13, -0.66, 0.26, 0.035, '#e8eef0'); rect(c, -0.13, -0.55, 0.26, 0.035, '#e8eef0'); }
  if (k === 'cubo') { [[-0.06, -0.7], [0.05, -0.62], [-0.02, -0.5], [0.07, -0.25], [-0.08, -0.18]].forEach(([x, y], i) => circ(c, x, y, 0.018 + (i % 2) * 0.01, i % 2 ? '#5aa0d8' : '#e8b02a')); }
  if (k === 'reja' && a) { rect(c, -0.5, -0.9, 0.3, 0.9, 'rgba(180,190,200,.5)', '#6d7782', 0.02); for (let i = 0; i < 6; i++) lin(c, -0.48, -0.86 + i * 0.15, -0.22, -0.86 + i * 0.15, '#6d7782', 0.012); for (let i = 0; i < 3; i++) lin(c, -0.42 + i * 0.09, -0.88, -0.42 + i * 0.09, -0.02, '#6d7782', 0.012); pat(c, -0.5, -0.9, 0.3, 0.9, a); }
  else if (k === 'pertiga') { lin(c, 0.3, 0.0, -0.45, -1.0, '#c9a050', 0.04); }
  else if (k === 'diario') { if (a) { rect(c, -0.5, -0.78, 0.26, 0.3, '#f1ead2', '#7a7360', 0.01); for (let i = 0; i < 4; i++) lin(c, -0.47, -0.72 + i * 0.06, -0.27, -0.72 + i * 0.06, '#999', 0.01); } }
  else if (k === 'aro') { if (a) { elip(c, 0, -0.38, 0.28, 0.1, 'rgba(255,90,90,.9)', '#8a1a1a', 0, 0.03); elip(c, 0, -0.38, 0.28, 0.1, null, '#fff', 0, 0.015); } }
  else if (k === 'tambor') { if (a) { elip(c, -0.02, -0.5, 0.22, 0.2, '#d9a441', '#7a5518', 0, 0.03); elip(c, -0.02, -0.55, 0.22, 0.1, '#f5e7c0', '#7a5518', 0, 0.02); } lin(c, -0.4, -0.85 + Math.abs(sin(t * 5)) * 0.1, -0.15, -0.6, '#a9622e', 0.03); }
  else if (k === 'barril') { rect(c, -0.22, -0.55, 0.44, 0.35, '#8a5a2b', '#4d2f12', 0.06); lin(c, -0.22, -0.45, 0.22, -0.45, '#4d2f12', 0.025); lin(c, -0.22, -0.3, 0.22, -0.3, '#4d2f12', 0.025); }
  else if (k === 'escalera') { if (a) { lin(c, 0.3, 0.0, 0.1, -1.0, '#c9a050', 0.04); lin(c, 0.4, 0.0, 0.2, -1.0, '#c9a050', 0.04); for (let i = 0; i < 6; i++) lin(c, 0.31 - i * 0.03, -0.1 - i * 0.16, 0.41 - i * 0.03, -0.1 - i * 0.16, '#a9803a', 0.03); } }
  else if (k === 'armadura' && a) { rect(c, -0.17, -0.78, 0.34, 0.42, '#b8c2cc', '#5f6873', 0.06); lin(c, 0, -0.78, 0, -0.36, '#7a8490', 0.025); pat(c, -0.17, -0.78, 0.34, 0.42, a); }
  else if (k === 'yeti') { circ(c, 0, -0.55, 0.22, '#f4f8fb'); for (let i = 0; i < 5; i++) lin(c, -0.18 + i * 0.09, -0.4, -0.2 + i * 0.09, -0.32, '#cfd9e3', 0.03); }
}
function chapa(c, t, z, st, alfa) { /* auxiliar */ }

export function dibujarZombi(c, z, x, y, u, t, st) {
  st = st || {}; const d = Z[z.tipo], v = V[z.tipo] || V.paseante;
  c.save(); c.translate(x, y); c.scale(u, u);
  let esc = v.esc || 1;
  // sombra
  if (!z.bajo) elip(c, 0, 0.03, 0.3 * esc, 0.07, 'rgba(0,0,0,.25)');
  // muerte
  const articulado = !['perrillo', 'pulidora', 'honda', 'moho'].includes(z.tipo);
  if (z.estado === 'muere') { const k = Math.min(1, z.tm / 1.0); if (articulado) c.globalAlpha = 1 - Math.max(0, (k - 0.7) / 0.3); else { c.globalAlpha = 1 - k * k; c.rotate(-0.5 * Math.min(1, k * 3) * (z.dir || -1) * -1); c.translate(0, k * 0.15); } }
  const golpe = z.flash > 0 && !A.reducir;
  VOL.on = A.calidad !== 0;
  if (z.cayendo) { const k = Math.max(0, z.cae / 2.2); c.translate(0, -k * 3.2); }
  if (z.fase) c.globalAlpha *= 0.4; else if (z.tipo === 'espectro') c.globalAlpha *= 0.75;
  if (z.cong > 0) { c.filter = 'none'; }
  c.scale(esc, esc);
  const estado = { anda: z.estado === 'anda' || z.estado === 'salta', come: z.estado === 'come', rabia: z.rabia, sinDano: false };
  if (z.salto) { const k = z.salto.t / z.salto.T; c.translate(0, -sin(k * PI) * 0.55); }
  if (z.bajo) { // montículo
    elip(c, 0, -0.04, 0.26, 0.1, '#7a5a35', '#4d3a1f'); for (let i = 0; i < 4; i++) circ(c, -0.15 + i * 0.1 + sin(t * 10 + i) * 0.02, -0.12 - Math.abs(sin(t * 8 + i)) * 0.06, 0.03, '#8a6a40'); VOL.on = false; c.restore(); return;
  }
  if (z.sumergido) { elip(c, 0, -0.02, 0.3, 0.1, 'rgba(60,170,220,.65)'); circ(c, -0.02, -0.14, 0.12, '#7fc9b0', '#235', 0.02); circ(c, -0.07, -0.16, 0.05, 'rgba(120,220,255,.9)', '#fff', 0.015); circ(c, 0.04, -0.16, 0.05, 'rgba(120,220,255,.9)', '#fff', 0.015); VOL.on = false; c.restore(); return; }
  const k = v.acc;
  if (golpe && (z.tipo === 'perrillo' || z.tipo === 'pulidora' || z.tipo === 'honda' || z.tipo === 'moho')) c.filter = 'brightness(1.9)';
  if (z.tipo === 'perrillo') perro(c, t, z, v, estado);
  else if (z.tipo === 'pulidora') pulidora(c, t, z, v);
  else if (z.tipo === 'honda') honda(c, t, z, v, estado);
  else if (z.tipo === 'moho') moho(c, t, z);
  else {
    const rapido = typeof document !== 'undefined' && !A.dalt && z.estado !== 'muere' && (estado.anda || estado.come) && !z.salto && !z.cayendo && z.tipo !== 'gargola' && z.tipo !== 'espectro' && k !== 'globo' && k !== 'paracaidas';
    if (rapido) {
      const N = estado.come ? 8 : 12, f0 = estado.come ? t * 9 + z.id : t * (v.corre ? 7.5 : 3.6) + z.id * 1.7, fr = ((Math.floor(f0 / TAU * N) % N) + N) % N;
      const a = z.arm, et = a && a.hpMax ? Math.min(2, Math.floor((1 - a.hp / a.hpMax) * 3)) : -1, sinB = z.hp < z.hpMax * 0.5 ? 1 : 0, esc = escalaPose(c);
      const grande = k === 'reja' || k === 'pertiga' || k === 'escalera' || k === 'viga' || k === 'diario', X0 = grande ? -0.95 : -0.78, W = grande ? 1.75 : 1.25, Y0 = -1.7, H = 1.85;
      const key = 'z' + z.tipo + (estado.come ? 'c' : 'a') + fr + (a ? a.k + et : '') + sinB + (estado.rabia ? 'r' : '') + (z.dir === 1 ? 'd' : '') + (z.ataque > 0 && k === 'viga' ? 'g' : '') + '|' + esc;
      const can = pose(c, key, X0, Y0, W, H, esc, (g) => { VOL.on = A.calidad !== 0; const zz = Object.assign({}, z, { id: 0, hp: sinB ? z.hpMax * 0.4 : z.hpMax, arm: a ? { k: a.k, hp: a.hpMax * (1 - (et + 0.5) / 3), hpMax: a.hpMax } : null }); humano(g, 0, zz, v, { anda: estado.anda, come: estado.come, rabia: estado.rabia, sinDano: false, fase: (fr + 0.5) / N * TAU }); VOL.on = false; });
      if (can && golpe) destello(c, can, X0, Y0, W, H);
      if (!can) { if (golpe) c.filter = 'brightness(1.9)'; humano(c, t, z, v, estado); }
    } else { if (golpe) c.filter = 'brightness(1.9)'; if (z.tipo === 'gargola') alas(c, t); if (k === 'paracaidas' && z.cayendo) paraca(c); humano(c, t, z, v, estado); }
  }
  if (z.hip) { circ(c, 0, -0.5, 0.45, 'rgba(255,90,220,.15)', '#ff5adc', 0.03); }
  if (z.cong > 0) { c.globalCompositeOperation = 'source-over'; rect(c, -0.3, -1.05, 0.6, 1.08, 'rgba(160,225,255,.45)', '#d9f5ff', 0.1); }
  else if (z.lento > 0) { elip(c, 0, -0.5, 0.3, 0.55, 'rgba(120,190,255,.2)'); }
  if (z.dorm > 0) { c.fillStyle = '#dfe6ff'; c.font = 'bold 0.2px sans-serif'; c.fillText('Z', 0.1, -1.1 - (t % 1) * 0.1); }
  if (z.atur > 0) { elip(c, 0, -0.3, 0.3, 0.2, 'rgba(255,225,90,.5)'); }
  VOL.on = false; c.filter = 'none';
  c.restore();
}
/* ---------- zombis especiales (diseno propio) ---------- */
/* Perrillo: perro zombi de cuatro patas, flaco, con costillas, collar con chapa y una oreja rota */
function perro(c, t, z, v, st) {
  c.scale(-(z.dir || -1), 1);
  const ph = t * 11 + z.id, an = st.anda || st.come, bob = an ? Math.abs(sin(ph)) * 0.03 : 0, piel = '#8f8a6e', osc = '#5a5440';
  const pata = (x, fase, col) => { const a = an ? sin(ph + fase) * 0.45 : 0; const kx = x + sin(a) * 0.1, ky = -0.14; lin(c, x, -0.24 - bob, kx, ky, col, 0.045); lin(c, kx, ky, kx - 0.03 + sin(a) * 0.04, 0, col, 0.035); elip(c, kx - 0.05 + sin(a) * 0.04, -0.005, 0.035, 0.016, '#2a2620'); };
  pata(0.16, PI, osc); pata(-0.16, 0, osc);
  c.save(); c.translate(0, -bob);
  c.beginPath(); c.moveTo(-0.24, -0.34); c.quadraticCurveTo(0, -0.4, 0.24, -0.33); c.quadraticCurveTo(0.3, -0.24, 0.22, -0.18); c.quadraticCurveTo(0, -0.14, -0.22, -0.2); c.closePath();
  c.fillStyle = relleno(c, piel, 0, -0.27, 0.27, 0.1); c.fill(); c.lineWidth = 0.018; c.strokeStyle = '#2a2620'; c.stroke();
  for (let k = 0; k < 4; k++) curva(c, -0.08 + k * 0.06, -0.33, -0.07 + k * 0.06, -0.27, -0.09 + k * 0.06, -0.21, 'rgba(40,35,25,.45)', 0.012);
  curva(c, 0.24, -0.31, 0.34, -0.36 + sin(t * 9) * 0.04, 0.38, -0.44 + sin(t * 9) * 0.05, osc, 0.03);
  c.save(); c.translate(-0.27, -0.36 + (st.come ? 0.06 + sin(t * 10) * 0.03 : 0)); c.rotate(st.come ? 0.35 : 0.05);
  elip(c, 0, 0, 0.11, 0.08, piel, '#2a2620', 0, 0.016); elip(c, -0.1, 0.03, 0.07, 0.045, tono(piel, -0.1), '#2a2620', 0, 0.014);
  poli(c, [[0.02, -0.06], [0.07, -0.17], [0.09, -0.05]], osc, '#2a2620', 0.012); poli(c, [[-0.03, -0.06], [-0.04, -0.12], [0.0, -0.07]], osc, '#2a2620', 0.012);
  circ(c, -0.04, -0.015, 0.018, '#e0e4c0'); circ(c, -0.045, -0.012, 0.007, '#1a1a12'); circ(c, -0.165, 0.02, 0.014, '#1a1a12');
  for (let k = 0; k < 3; k++) poli(c, [[-0.15 + k * 0.03, 0.05], [-0.14 + k * 0.03, 0.08], [-0.13 + k * 0.03, 0.05]], '#e8e0c0');
  c.restore();
  rect(c, -0.22, -0.33, 0.05, 0.12, '#a8322a', '#4a1410', 0.02); circ(c, -0.2, -0.2, 0.02, '#e0c040');
  c.restore();
}
/* Pulidora de hielo: maquina pesada con cabina, cuchilla delantera, deposito y conductor zombi */
function pulidora(c, t, z, v) {
  const vib = sin(t * 40) * 0.006; c.translate(0, vib);
  rect(c, -0.62, -0.16, 1.18, 0.08, 'rgba(210,240,255,.55)');
  rect(c, -0.5, -0.56, 0.92, 0.42, '#d4dbe2', '#3a4450', 0.08); rect(c, -0.48, -0.3, 0.88, 0.06, '#c0392b');
  rect(c, 0.05, -0.92, 0.34, 0.38, 'rgba(160,200,230,.55)', '#3a4450', 0.05); lin(c, 0.05, -0.92, 0.39, -0.92, '#3a4450', 0.04);
  c.save(); c.translate(0.2, -0.66); elip(c, 0.02, 0.08, 0.12, 0.09, '#5d6b7a', 'rgba(15,15,20,.6)', 0, 0.015); c.translate(0, -0.08); c.scale(0.62, 0.62); cabezaZ(c, t, z, Object.assign({}, v, { piel: '#93a585', acc: 'x' }), {}); c.restore();
  poli(c, [[-0.5, -0.5], [-0.66, -0.32], [-0.66, -0.12], [-0.5, -0.14]], '#9aa8b6', '#3a4450', 0.025);
  for (let k = 0; k < 3; k++) lin(c, -0.62, -0.3 + k * 0.06, -0.52, -0.3 + k * 0.06, '#5a6876', 0.012);
  rect(c, -0.3, -0.7, 0.24, 0.14, '#7a8796', '#3a4450', 0.03); circ(c, -0.18, -0.73 - ((t * 0.8) % 0.4) * 0.6, 0.035, 'rgba(220,225,230,.5)');
  for (const wx of [-0.32, 0.26]) { circ(c, wx, -0.1, 0.11, '#26282c', '#0e0e10', 0.02); c.save(); c.translate(wx, -0.1); c.rotate(-t * 8); lin(c, -0.06, 0, 0.06, 0, '#8a8f96', 0.02); lin(c, 0, -0.06, 0, 0.06, '#8a8f96', 0.02); c.restore(); }
  circ(c, -0.5, -0.46, 0.035, '#ffe27a'); if (sin(t * 6) > 0) brillo(c, -0.5, -0.46, 0.12, 'rgba(255,230,120,.6)');
}
/* Zombi honda: carro de madera con un brazo lanzador cargado de piedra y un operador que tira de la cuerda */
function honda(c, t, z, v, st) {
  const ap = z.estado === 'apunta', tens = ap ? 0.5 + 0.5 * Math.abs(sin(t * 2.2)) : 0;
  rect(c, -0.46, -0.36, 0.86, 0.16, '#7a5432', '#3a2610', 0.04); for (let k = 0; k < 4; k++) lin(c, -0.42 + k * 0.22, -0.35, -0.42 + k * 0.22, -0.21, '#4a3018', 0.012);
  for (const wx of [-0.3, 0.26]) { circ(c, wx, -0.13, 0.13, '#5a3a20', '#2a1808', 0.02); c.save(); c.translate(wx, -0.13); c.rotate(-t * (st.anda ? 4 : 0)); for (let k = 0; k < 4; k++) { c.rotate(PI / 4); lin(c, -0.11, 0, 0.11, 0, '#3a2410', 0.016); } c.restore(); circ(c, wx, -0.13, 0.03, '#8a8f96'); }
  poli(c, [[0.0, -0.36], [0.06, -0.62], [0.12, -0.36]], '#6a4828', '#3a2610', 0.018);
  c.save(); c.translate(0.06, -0.6); c.rotate(-1.0 + tens * 0.9); lin(c, 0, 0, -0.5, 0, '#8a6038', 0.045); elip(c, -0.52, -0.03, 0.08, 0.05, '#5a3a20', '#2a1808', 0, 0.015); if (!z.tira || z.tira > 0) circ(c, -0.52, -0.08, 0.06, '#8a8f96', '#3a3f46', 0.015); c.restore();
  c.save(); c.translate(0.5, 0); c.scale(0.85, 0.85); humano(c, t, z, Object.assign({}, v, { acc: 'x' }), { anda: st.anda, come: false, sinDano: true }); c.restore();
  lin(c, 0.4, -0.62, 0.06 - 0.25 * cos(-1.0 + tens * 0.9), -0.6 - 0.25 * sin(-1.0 + tens * 0.9), 'rgba(230,220,200,.8)', 0.008);
}
/* Doctor Moho: coloso de moho y hongos que crece sobre un tocon; respiraderos de esporas y un brazo-raiz */
function moho(c, t, z) {
  const a = z.ataque > 0 ? 0.12 : 0, resp = sin(t * 1.3) * 0.03;
  c.translate(0, -resp * 0.5);
  rect(c, -0.6, -0.3, 1.2, 0.34, '#6a4a2a', '#2a1a0a', 0.12); for (let k = 0; k < 5; k++) curva(c, -0.5 + k * 0.25, -0.28, -0.52 + k * 0.25, -0.1, -0.5 + k * 0.25, 0.02, 'rgba(40,25,10,.5)', 0.02);
  c.beginPath(); c.moveTo(-0.62, -0.28); c.bezierCurveTo(-0.8, -0.9, -0.5, -1.7, 0, -1.75); c.bezierCurveTo(0.5, -1.7, 0.8, -0.9, 0.62, -0.28); c.closePath();
  c.fillStyle = relleno(c, '#7d8a5a', 0, -1.0, 0.7, 0.75); c.fill(); c.lineWidth = 0.035; c.strokeStyle = '#2d3318'; c.stroke();
  for (let k = 0; k < 9; k++) { const x = -0.45 + ((k * 0.37) % 0.9), y = -0.45 - ((k * 0.53) % 1.1); circ(c, x, y, 0.05 + (k % 3) * 0.02, k % 2 ? '#a7b57a' : '#5a6640'); }
  for (let k = 0; k < 3; k++) { const x = -0.35 + k * 0.35, y = -1.3 + (k % 2) * 0.12; elip(c, x, y, 0.07, 0.04, '#2d3318'); for (let q = 0; q < 2; q++) circ(c, x + sin(t * 2 + k + q) * 0.05, y - 0.12 - ((t * 0.5 + k * 0.3 + q * 0.5) % 0.9) * 0.6, 0.035, 'rgba(200,210,160,.45)'); }
  c.save(); c.translate(0, -1.82); c.rotate(sin(t * 0.8) * 0.04);
  c.beginPath(); c.ellipse(0, 0, 0.62, 0.3, 0, PI, TAU); c.closePath(); c.fillStyle = relleno(c, '#9a5a7a', 0, -0.12, 0.62, 0.3); c.fill(); c.lineWidth = 0.035; c.strokeStyle = '#3a1a2a'; c.stroke();
  for (let k = 0; k < 6; k++) circ(c, -0.45 + k * 0.18, -0.12 - (k % 2) * 0.08, 0.05, '#e8d0dc');
  rect(c, -0.5, -0.02, 1.0, 0.06, '#d9c8b0'); for (let k = 0; k < 10; k++) lin(c, -0.48 + k * 0.105, 0.04, -0.48 + k * 0.105, 0.12, '#b8a890', 0.012);
  c.restore();
  elip(c, -0.18, -1.25, 0.1, 0.08, '#1a1d10'); elip(c, 0.16, -1.28, 0.08, 0.065, '#1a1d10');
  circ(c, -0.18, -1.25, 0.045, z.ataque > 0 ? '#ff5a3a' : '#e8f07a'); circ(c, 0.16, -1.28, 0.035, z.ataque > 0 ? '#ff5a3a' : '#e8f07a'); brillo(c, -0.18, -1.25, 0.14, 'rgba(230,240,120,.35)');
  c.beginPath(); c.moveTo(-0.3, -0.98); c.quadraticCurveTo(0, -0.9 - a, 0.3, -0.98); c.lineWidth = 0.04; c.strokeStyle = '#1a1d10'; c.stroke();
  c.save(); c.translate(-0.55, -0.95); c.rotate(-0.4 - a * 3 + sin(t * 1.5) * 0.06);
  c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-0.25, 0.1, -0.35, 0.35, -0.5, 0.55); c.lineWidth = 0.13; c.strokeStyle = '#5a4a2a'; c.lineCap = 'round'; c.stroke(); c.lineWidth = 0.05; c.strokeStyle = '#7a6a3a'; c.stroke();
  for (let k = 0; k < 3; k++) lin(c, -0.5, 0.55, -0.62 + k * 0.08, 0.68, '#5a4a2a', 0.04);
  c.restore();
  c.save(); c.translate(0.58, -0.9); c.rotate(0.3 + sin(t * 1.2) * 0.05); lin(c, 0, 0, 0.3, 0.45, '#5a4a2a', 0.12); circ(c, 0.3, 0.48, 0.09, '#7d8a5a', '#2d3318', 0.02); c.restore();
}
/* ---------- objetos sueltos ---------- */
export function dibujarSol(c, x, y, r, t, val) {
  c.save(); c.translate(x, y);
  brillo(c, 0, 0, r * 1.9, 'rgba(255,228,95,.5)');
  c.save(); c.rotate(t * 0.55);
  for (let i = 0; i < 12; i++) { c.save(); c.rotate(i / 12 * TAU); c.beginPath(); c.moveTo(r * 0.7, -r * 0.17); c.quadraticCurveTo(r * 1.15, -r * 0.08, r * 1.38, 0); c.quadraticCurveTo(r * 1.15, r * 0.08, r * 0.7, r * 0.17); c.closePath(); c.fillStyle = '#ffc61a'; c.fill(); c.restore(); }
  c.restore(); c.save(); c.rotate(-t * 0.9 + 0.26);
  for (let i = 0; i < 12; i++) { c.save(); c.rotate(i / 12 * TAU); c.beginPath(); c.moveTo(r * 0.72, -r * 0.09); c.lineTo(r * 1.12, 0); c.lineTo(r * 0.72, r * 0.09); c.closePath(); c.fillStyle = '#ffe877'; c.fill(); c.restore(); }
  c.restore();
  const g = c.createRadialGradient(-r * 0.2, -r * 0.25, r * 0.05, 0, 0, r * 0.8); g.addColorStop(0, '#fff8c4'); g.addColorStop(0.55, '#ffd52a'); g.addColorStop(1, '#f0a000');
  c.beginPath(); c.arc(0, 0, r * 0.78, 0, TAU); c.fillStyle = g; c.fill(); c.lineWidth = r * 0.07; c.strokeStyle = '#d98a00'; c.stroke();
  elip(c, -r * 0.27, -r * 0.3, r * 0.2, r * 0.12, 'rgba(255,255,255,.75)', null, -0.6);
  if (A.dalt) { c.fillStyle = '#7a4a00'; c.font = `bold ${r * 0.7}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(val || 25, 0, r * 0.05); }
  c.restore();
}
export function dibujarMoneda(c, x, y, r, t, val) { c.save(); c.translate(x, y); const w = Math.abs(cos(t * 3)); c.scale(0.25 + w * 0.75, 1); circ(c, 0, 0, r, val >= 50 ? '#e8e8f2' : '#ffcf3a', val >= 50 ? '#7a7a99' : '#a77a00', r * 0.12); c.scale(1, 1); c.fillStyle = val >= 50 ? '#7a7a99' : '#a77a00'; c.font = `bold ${r}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('$', 0, r * 0.05); c.restore(); }
export function dibujarProy(c, q, x, y, u, t) {
  c.save(); c.translate(x, y); c.scale(u, u);
  if (q.arco) { const k = q.t / q.T, h = sin(k * PI) * 0.9; c.translate(0, -h - 0.4); const col = q.id2 === 'melon' ? '#3a9a35' : q.id2 === 'mante' ? '#fff3a0' : q.id2 === 'col' ? '#7fd05a' : '#ff8fc7'; circ(c, 0, 0, q.id2 === 'melon' ? 0.17 : 0.1, col, '#222', 0.015); if (q.id2 === 'melon') { curva(c, -0.1, -0.1, 0, 0, 0.1, -0.1, '#256f22', 0.02); } }
  else if (q.nube) { circ(c, 0, 0, 0.13 + 0.03 * sin(t * 12), 'rgba(205,225,240,.7)'); }
  else if (q.fuego) { circ(c, 0, 0, 0.1, '#ff7a1a'); circ(c, -0.06, 0.02, 0.07, '#ffd23a'); circ(c, 0, 0, 0.04, '#fff'); }
  else if (q.ef === 'hielo') { circ(c, 0, 0, 0.1, '#bff0ff', '#3aa8d8', 0.02); poli(c, [[0, -0.14], [0.04, 0], [0, 0.14], [-0.04, 0]], '#fff'); }
  else { const col = q.alto ? '#f2f2e6' : '#7fe05a'; if (!A.reducir) { c.globalAlpha = 0.35; circ(c, -0.13, 0, 0.065, col); c.globalAlpha = 0.18; circ(c, -0.24, 0, 0.05, col); c.globalAlpha = 1; }
    VOL.on = true; circ(c, 0, 0, 0.095, col, q.alto ? '#8a8a7a' : '#2a6a14', 0.02); VOL.on = false; circ(c, -0.03, -0.035, 0.028, 'rgba(255,255,255,.8)'); }
  c.restore();
}
export function dibujarCortadora(c, x, y, u, t, tipo, activa) {
  c.save(); c.translate(x, y); c.scale(u, u);
  const col = tipo === 'fuego' ? '#ff5a1a' : tipo === 'hielo' ? '#5ec0ea' : tipo === 'turbo' ? '#f0c020' : '#d8333a', osc = tipo === 'hielo' ? '#2a7fa8' : tipo === 'turbo' ? '#a07a00' : '#8a1a20';
  const vib = activa ? sin(t * 60) * 0.012 : 0; c.translate(0, vib);
  elip(c, 0, 0.02, 0.36, 0.06, 'rgba(0,0,0,.28)');
  lin(c, -0.22, -0.3, -0.5, -0.72, '#4a4a52', 0.045); lin(c, -0.56, -0.74, -0.42, -0.76, '#2a2a30', 0.06);
  c.beginPath(); c.moveTo(-0.3, -0.08); c.lineTo(-0.3, -0.24); c.quadraticCurveTo(-0.28, -0.38, -0.1, -0.38); c.lineTo(0.22, -0.38); c.quadraticCurveTo(0.34, -0.36, 0.34, -0.22); c.lineTo(0.34, -0.08); c.closePath();
  c.fillStyle = col; c.fill(); c.lineWidth = 0.025; c.strokeStyle = osc; c.stroke();
  rect(c, -0.26, -0.24, 0.58, 0.05, 'rgba(255,255,255,.55)');
  rect(c, -0.12, -0.5, 0.24, 0.13, '#5d6068', '#2a2c30', 0.03); circ(c, 0.12, -0.44, 0.035, '#2a2c30');
  for (const wx of [-0.18, 0.22]) { circ(c, wx, -0.06, 0.085, '#26262b', '#111', 0.02); circ(c, wx, -0.06, 0.035, '#b9bdc6'); }
  if (activa) { c.globalAlpha = 0.55; elip(c, 0.38, -0.12, 0.05, 0.14, '#e8f3ff'); c.globalAlpha = 1; }
  c.restore();
}
export function dibujarTumba(c, x, y, u, rotas) { c.save(); c.translate(x, y); c.scale(u, u); c.beginPath(); c.moveTo(-0.22, 0); c.lineTo(-0.22, -0.4); c.arc(0, -0.4, 0.22, PI, TAU); c.lineTo(0.22, 0); c.closePath(); c.fillStyle = '#8d93a3'; c.fill(); c.strokeStyle = '#4d5363'; c.lineWidth = 0.03; c.stroke(); c.fillStyle = '#4d5363'; c.font = 'bold 0.16px sans-serif'; c.textAlign = 'center'; c.fillText('R.I.P', 0, -0.3); for (let i = 0; i < 3 - rotas; i++) { } if (rotas < 3) lin(c, -0.1, -0.5, 0.0, -0.3, '#4d5363', 0.02); c.restore(); }
export function dibujarJarro(c, x, y, u, k, t) { c.save(); c.translate(x, y); c.scale(u, u); c.beginPath(); c.moveTo(-0.18, -0.55); c.quadraticCurveTo(-0.34, -0.3, -0.22, -0.02); c.lineTo(0.22, -0.02); c.quadraticCurveTo(0.34, -0.3, 0.18, -0.55); c.closePath(); c.fillStyle = '#c9783a'; c.fill(); c.strokeStyle = '#6b3a14'; c.lineWidth = 0.03; c.stroke(); rect(c, -0.2, -0.64, 0.4, 0.1, '#da8a47', '#6b3a14', 0.03); c.fillStyle = '#fff'; c.font = 'bold 0.28px sans-serif'; c.textAlign = 'center'; c.fillText('?', 0, -0.2 + sin(t * 3) * 0.01); c.restore(); }
export function dibujarBola(c, b, x, y, u, t) { c.save(); c.translate(x, y); c.scale(u, u); c.rotate(t * 7); if (b.tipo === 'bomba') { circ(c, 0, -0.2, 0.2, '#d9143a', '#7d0b22', 0.03); lin(c, 0, -0.4, 0.05, -0.5, '#3a7d2a', 0.04); } else { const r = b.tipo === 'bolagr' ? 0.3 : 0.2; elip(c, 0, -r, r, r * 1.1, b.tipo === 'bolagr' ? '#d9a02a' : '#b97b3d', '#6b3f17', 0, 0.03); lin(c, -r * 0.6, -r, r * 0.6, -r, '#3d2209', 0.02); circ(c, -r * 0.3, -r * 1.2, r * 0.12, '#3d2209'); circ(c, r * 0.3, -r * 1.2, r * 0.12, '#3d2209'); } c.restore(); }
export function iconoSemilla(c, id, x, y, u, t) { dibujarPlanta(c, id, x, y + u * 0.42, u * 0.95, t || 0, { hp: 1, arma: 0 }); }

/* ---------- fondos ----------
   El escenario fijo (cielo, valla, casa, cesped con franjas y briznas, sombras) se pinta UNA vez en un lienzo aparte
   y cada cuadro solo se copia; encima se animan nubes, estrellas y ondas del agua. Asi el detalle no cuesta FPS. */
const FONDO = { clave: '', can: null };
function azarFondo(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let x = a; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
function paletaFondo(niv) {
  if (niv.noche) return { cielo: ['#0a0f2c', '#1d2a50'], cesped: [['#2f6b46', '#36754d'], ['#2a6140', '#306a46']], brizna: ['rgba(110,190,130,.35)', 'rgba(10,40,25,.35)'], valla: '#5a5470', vallaOsc: '#353048', casa: '#4c4262', casaLin: '#3a3150', porche: '#5b4a4a', porcheLin: '#3e3030', seto: '#173d2c', seto2: '#1f4d38', tierra: '#3a2c22', flor: ['#8a7bd8', '#d87bb0', '#7bc4d8'] };
  return { cielo: ['#74c3f0', '#cfeefc'], cesped: [['#67bd3d', '#71c845'], ['#5db236', '#67bd3d']], brizna: ['rgba(175,235,120,.45)', 'rgba(40,110,20,.35)'], valla: '#f6ead0', vallaOsc: '#cdb88f', casa: '#ecd6ad', casaLin: '#cfb68a', porche: '#b98a5a', porcheLin: '#8a5f36', seto: '#3c8c33', seto2: '#4ea43f', tierra: '#7a5332', flor: ['#ff6b8a', '#ffd23a', '#ffffff'] };
}
function pintarFondoFijo(g, L, niv) {
  const { bx, by, cw, ch, W, H } = L, pal = paletaFondo(niv), r0 = azarFondo(1234 + (niv.noche ? 7 : 0)), ancho = cw * COLS, alto = ch * FILAS;
  // cielo
  const gc = g.createLinearGradient(0, 0, 0, by + 10); gc.addColorStop(0, pal.cielo[0]); gc.addColorStop(1, pal.cielo[1]); g.fillStyle = gc; g.fillRect(0, 0, W, by + 10);
  if (niv.noche) { circ(g, W * 0.84, by * 0.42, 15, '#f4efcf'); circ(g, W * 0.84 + 6, by * 0.42 - 3, 13, pal.cielo[0]); }
  // setos y arboles al fondo
  for (let x = bx - 30; x < W + 40; x += 26 + r0() * 18) { const rr = 16 + r0() * 14; circ(g, x, by - 14 - r0() * 6, rr, r0() < 0.5 ? pal.seto : pal.seto2); }
  // valla de tablas con punta
  const yv = by - 30, hv = 30;
  g.fillStyle = pal.vallaOsc; g.fillRect(bx - 4, yv + 8, W - bx + 8, 5); g.fillRect(bx - 4, yv + 20, W - bx + 8, 5);
  for (let x = bx - 2; x < W + 10; x += 15) {
    g.beginPath(); g.moveTo(x, by); g.lineTo(x, yv + 5); g.lineTo(x + 5.5, yv); g.lineTo(x + 11, yv + 5); g.lineTo(x + 11, by); g.closePath();
    g.fillStyle = pal.valla; g.fill(); g.lineWidth = 1; g.strokeStyle = pal.vallaOsc; g.stroke();
    g.fillStyle = 'rgba(0,0,0,.07)'; g.fillRect(x + 7.5, yv + 4, 3.5, hv - 4);
  }
  // casa (pared con tablas) y porche donde descansan las cortadoras
  g.fillStyle = pal.casa; g.fillRect(0, 0, bx, H);
  g.strokeStyle = pal.casaLin; g.lineWidth = 1.2; for (let y = 8; y < H; y += 11) { g.beginPath(); g.moveTo(0, y); g.lineTo(bx, y); g.stroke(); }
  const gx = g.createLinearGradient(0, 0, bx, 0); gx.addColorStop(0, 'rgba(0,0,0,.18)'); gx.addColorStop(0.6, 'rgba(0,0,0,0)'); g.fillStyle = gx; g.fillRect(0, 0, bx, H);
  if (L.casa > 0) {
    const px0 = bx - L.casa - 6;
    g.fillStyle = pal.porche; g.fillRect(px0, by - 6, L.casa + 6, alto + 12);
    g.strokeStyle = pal.porcheLin; g.lineWidth = 1.5; for (let x = px0 + 7; x < bx; x += 9) { g.beginPath(); g.moveTo(x, by - 6); g.lineTo(x, by + alto + 6); g.stroke(); }
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(px0 - 3, by - 6, 3, alto + 12);
  }
  // cesped: franjas por fila, damero suave por columna y briznas
  for (let r = 0; r < FILAS; r++) for (let q = 0; q < COLS; q++) {
    const x = bx + q * cw, y = by + r * ch;
    g.fillStyle = pal.cesped[r % 2][q % 2]; g.fillRect(x, y, cw + 0.6, ch + 0.6);
    const n = Math.round(cw * ch / 70);
    for (let i = 0; i < n; i++) {
      const gx2 = x + r0() * cw, gy = y + 4 + r0() * (ch - 4), h = 3 + r0() * 5, a = (r0() - 0.5) * 0.6;
      g.strokeStyle = pal.brizna[i % 2]; g.lineWidth = 1.1; g.beginPath(); g.moveTo(gx2, gy); g.lineTo(gx2 + Math.sin(a) * h, gy - Math.cos(a) * h); g.stroke();
    }
    if (r0() < 0.18) { const fx = x + 10 + r0() * (cw - 20), fy = y + 10 + r0() * (ch - 20); for (let k = 0; k < 5; k++) circ(g, fx + Math.cos(k * 1.256) * 2.6, fy + Math.sin(k * 1.256) * 2.6, 1.8, pal.flor[(r + q) % 3]); circ(g, fx, fy, 1.4, '#ffe27a'); }
  }
  // luz general (arriba mas claro) y sombras de valla y porche
  const gl = g.createLinearGradient(0, by, 0, by + alto); gl.addColorStop(0, 'rgba(255,255,230,.07)'); gl.addColorStop(1, 'rgba(0,30,0,.10)'); g.fillStyle = gl; g.fillRect(bx, by, ancho, alto);
  const gs = g.createLinearGradient(0, by, 0, by + 18); gs.addColorStop(0, 'rgba(0,0,0,.22)'); gs.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gs; g.fillRect(bx, by, ancho, 18);
  const gp = g.createLinearGradient(bx, 0, bx + 16, 0); gp.addColorStop(0, 'rgba(0,0,0,.20)'); gp.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gp; g.fillRect(bx, by, 16, alto);
  // parterre inferior con tierra y flores
  const yb = by + alto;
  const hb = Math.min(16, H - yb);
  if (hb > 2) { g.fillStyle = pal.tierra; g.fillRect(bx - 6, yb, W - bx + 6, hb); for (let x = bx + 6; x < W; x += 9 + r0() * 8) { circ(g, x, yb + 4 + r0() * Math.max(1, hb - 7), 2.2, pal.flor[Math.floor(r0() * 3)]); } }
  if (H - yb - hb > 4) { // patio de baldosas (en vertical queda mucho espacio bajo el cesped)
    const y0 = yb + hb, tam = 34; g.fillStyle = niv.noche ? '#3d3a48' : '#cfc3a8'; g.fillRect(0, y0, W, H - y0);
    for (let fy = 0, y = y0; y < H; y += tam, fy++) for (let x = (fy % 2) * -tam / 2; x < W; x += tam) { g.fillStyle = niv.noche ? (r0() < 0.5 ? '#46424f' : '#4b4756') : (r0() < 0.5 ? '#ddd2b8' : '#d4c8ad'); g.fillRect(x + 2, y + 2, tam - 4, tam - 4); }
    const gb = g.createLinearGradient(0, y0, 0, y0 + 20); gb.addColorStop(0, 'rgba(0,0,0,.25)'); gb.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gb; g.fillRect(0, y0, W, 20);
  }
  g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(bx, yb, ancho, 3);
}
function pintarAguaFija(g, L, niv) {
  const { bx, by, cw, ch } = L;
  for (const r of niv.agua || []) {
    const y = by + r * ch, gw = g.createLinearGradient(0, y, 0, y + ch); gw.addColorStop(0, niv.noche ? '#1f5f8a' : '#3db3e6'); gw.addColorStop(1, niv.noche ? '#164a70' : '#2a95cf');
    g.fillStyle = gw; g.fillRect(bx, y, cw * COLS, ch);
    g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 1; for (let x = bx; x < bx + cw * COLS; x += cw / 2) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + ch); g.stroke(); }
    g.beginPath(); g.moveTo(bx, y + ch / 2); g.lineTo(bx + cw * COLS, y + ch / 2); g.stroke();
    g.fillStyle = niv.noche ? '#6d7280' : '#ece6d4'; g.fillRect(bx, y - 3, cw * COLS, 4); g.fillRect(bx, y + ch - 1, cw * COLS, 4);
  }
}
function pintarTejadoFijo(g, L, niv) {
  const { bx, by, cw, ch, W, H } = L;
  const gc = g.createLinearGradient(0, 0, 0, H); gc.addColorStop(0, '#f2b878'); gc.addColorStop(1, '#fbd9a8'); g.fillStyle = gc; g.fillRect(0, 0, W, H);
  for (let r = 0; r < FILAS; r++) for (let q = 0; q < COLS; q++) {
    const x = bx + q * cw, y = by + r * ch; let col = (r + q) % 2 ? '#b8613a' : '#c4704a'; if (q < 5) col = (r + q) % 2 ? '#a5532e' : '#b25f3a';
    g.fillStyle = col; g.fillRect(x, y, cw + 0.6, ch + 0.6);
    g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = 1.2; for (let k = 1; k < 4; k++) { const yy = y + k * ch / 4; for (let xx = x + ((k % 2) * cw / 6); xx < x + cw; xx += cw / 3) { g.beginPath(); g.arc(xx + cw / 6, yy, cw / 6, Math.PI, 0); g.stroke(); } }
  }
  if (bx > 0) { g.fillStyle = '#8a4a2a'; g.fillRect(0, 0, bx, H); }
}
export function dibujarFondo(c, L, niv, t) {
  const { bx, by, cw, ch } = L; const W = L.W, H = L.H;
  const clave = [W, H, bx, by, cw.toFixed(2), ch.toFixed(2), L.casa, niv.noche ? 1 : 0, niv.tejado ? 1 : 0, (niv.agua || []).join('')].join('|');
  if (typeof document !== 'undefined' && FONDO.clave !== clave) {
    const can = FONDO.can || document.createElement('canvas'), k = 2; can.width = Math.round(W * k); can.height = Math.round(H * k);
    const g = can.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H);
    if (niv.tejado) pintarTejadoFijo(g, L, niv); else { pintarFondoFijo(g, L, niv); pintarAguaFija(g, L, niv); }
    FONDO.can = can; FONDO.clave = clave;
  }
  if (FONDO.can) c.drawImage(FONDO.can, 0, 0, W, H);
  // capas animadas
  if (niv.noche) { for (let i = 0; i < 34; i++) { const sx = bx + ((i * 137.5) % Math.max(1, W - bx)), sy = 4 + (i * 61.3) % Math.max(4, by * 0.55); circ(c, sx, sy, 0.8 + (i % 3) * 0.5, `rgba(255,255,255,${0.35 + 0.4 * sin(t * 1.4 + i)})`); } }
  else if (!niv.tejado) { c.save(); c.beginPath(); c.rect(bx, 0, W - bx, Math.max(0, by - 24)); c.clip(); for (let i = 0; i < 4; i++) { const cx = bx + ((i * 260 + t * 7) % (W - bx + 200)) - 100, cy = 12 + (i % 2) * 10; elip(c, cx, cy, 46, 12, 'rgba(255,255,255,.85)'); elip(c, cx + 26, cy - 5, 28, 11, 'rgba(255,255,255,.85)'); elip(c, cx - 22, cy - 2, 22, 8, 'rgba(255,255,255,.8)'); } c.restore(); }
  for (const r of niv.agua || []) {
    const y = by + r * ch; c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.5;
    for (let q = 0; q < COLS; q++) { const x = bx + q * cw; c.beginPath(); c.moveTo(x + 6, y + ch * 0.35 + sin(t * 2 + q) * 2); c.quadraticCurveTo(x + cw / 2, y + ch * 0.28 + sin(t * 1.6 + q) * 3, x + cw - 8, y + ch * 0.4); c.stroke(); c.beginPath(); c.moveTo(x + 10, y + ch * 0.72 + sin(t * 1.7 + q * 2) * 2); c.quadraticCurveTo(x + cw / 2, y + ch * 0.66, x + cw - 12, y + ch * 0.76); c.stroke(); }
  }
  if (niv.noche) { c.fillStyle = 'rgba(8,14,40,.22)'; c.fillRect(bx, by, cw * COLS, ch * FILAS); }
}
/* bandera de oleada (alzada = ya llego esa oleada) y cabeza de zombi del medidor: diseno propio */
export function dibujarBandera(c, x, y, h, col, alzada, t) {
  lin(c, x, y, x, y - h, '#6b5a44', 2);
  const yb = alzada ? y - h : y - h * 0.45, w = sin(t * 5 + x) * 1.5;
  c.beginPath(); c.moveTo(x, yb); c.quadraticCurveTo(x + 6, yb + 1 + w, x + 12, yb + 2); c.lineTo(x + 12, yb + 9); c.quadraticCurveTo(x + 6, yb + 8 + w, x, yb + 8); c.closePath();
  c.fillStyle = col; c.fill(); c.lineWidth = 1; c.strokeStyle = 'rgba(0,0,0,.45)'; c.stroke();
}
export function dibujarCabezaMarca(c, x, y, r, t) {
  c.save(); c.translate(x, y); c.rotate(sin(t * 3) * 0.08);
  circ(c, 0, 0, r, '#a7bf8c', '#3d4a2e', r * 0.16);
  lin(c, -r * 0.2, -r * 0.92, -r * 0.05, -r * 1.25, '#3d4a2e', r * 0.14); lin(c, r * 0.1, -r * 0.95, r * 0.3, -r * 1.2, '#3d4a2e', r * 0.12);
  circ(c, -r * 0.35, -r * 0.15, r * 0.3, '#fff', '#3d4a2e', r * 0.08); circ(c, -r * 0.3, -r * 0.12, r * 0.12, '#222');
  circ(c, r * 0.35, -r * 0.1, r * 0.18, '#fff', '#3d4a2e', r * 0.07); circ(c, r * 0.37, -r * 0.08, r * 0.07, '#222');
  lin(c, -r * 0.45, r * 0.45, r * 0.45, r * 0.38, '#3d4a2e', r * 0.12);
  for (let k = -2; k <= 2; k++) lin(c, k * r * 0.2, r * 0.3, k * r * 0.2, r * 0.55, '#3d4a2e', r * 0.07);
  c.restore();
}
export function dibujarNiebla(c, L, t, visible) {
  const { bx, by, cw, ch } = L; c.save();
  for (let r = 0; r < FILAS; r++) for (let q = 4; q < COLS; q++) {
    const cx = bx + (q + 0.5) * cw, cy = by + (r + 0.5) * ch; const a = visible(r, q + 0.5) ? 0 : 0.8;
    if (!a) continue; const w = sin(t * 0.4 + q * 1.3 + r) * 8; const g = c.createRadialGradient(cx + w, cy, 0, cx + w, cy, cw * 0.85); g.addColorStop(0, `rgba(200,215,220,${a})`); g.addColorStop(1, 'rgba(200,215,220,0)'); c.fillStyle = g; c.fillRect(cx - cw, cy - ch, cw * 2, ch * 2);
  }
  c.restore();
}
