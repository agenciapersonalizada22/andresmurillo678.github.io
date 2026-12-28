// Arte vectorial procedural: plantas, zombis, terrenos y fondos de los mundos. Sin DOM salvo el contexto 2D que se recibe.
import { P, Z, MUNDOS } from './datos.js';
const TAU = Math.PI * 2;
export const DALT = { no: null, prot: { '#ff4a4a': '#e8a000', '#6fdc4a': '#2a8fd8', '#ffd94a': '#fff' }, deut: { '#ff4a4a': '#d89000', '#6fdc4a': '#3a7ad8' }, trit: { '#2a8fd8': '#6a4ad8', '#ffd94a': '#ff7aa0' } };

/* ---------- utilidades ---------- */
const hex = (c) => { if (c[0] !== '#') { const m = c.match(/[\d.]+/g) || [0, 0, 0]; return [+m[0], +m[1], +m[2]]; } if (c.length === 4) c = '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3]; const n = parseInt(c.slice(1, 7), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const rgb = (r, g, b) => `rgb(${Math.max(0, Math.min(255, r | 0))},${Math.max(0, Math.min(255, g | 0))},${Math.max(0, Math.min(255, b | 0))})`;
export const mez = (a, b, t) => { const x = hex(a), y = hex(b); return rgb(x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t); };
const clar = (c, k) => { const x = hex(c); return rgb(x[0] + (255 - x[0]) * k, x[1] + (255 - x[1]) * k, x[2] + (255 - x[2]) * k); };
const osc = (c, k) => { const x = hex(c); return rgb(x[0] * (1 - k), x[1] * (1 - k), x[2] * (1 - k)); };
function circ(g, x, y, r, f, s, lw) { g.beginPath(); g.arc(x, y, r, 0, TAU); if (f) { g.fillStyle = f; g.fill(); } if (s) { g.lineWidth = lw || 0.025; g.strokeStyle = s; g.stroke(); } }
function elip(g, x, y, rx, ry, f, s, lw, rot) { g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, TAU); if (f) { g.fillStyle = f; g.fill(); } if (s) { g.lineWidth = lw || 0.025; g.strokeStyle = s; g.stroke(); } }
function rect(g, x, y, w, h, r, f, s, lw) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); if (f) { g.fillStyle = f; g.fill(); } if (s) { g.lineWidth = lw || 0.025; g.strokeStyle = s; g.stroke(); } }
function poli(g, pts, f, s, lw) { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); if (f) { g.fillStyle = f; g.fill(); } if (s) { g.lineWidth = lw || 0.025; g.strokeStyle = s; g.lineJoin = 'round'; g.stroke(); } }
function linea(g, x1, y1, x2, y2, s, lw) { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineWidth = lw || 0.03; g.strokeStyle = s; g.lineCap = 'round'; g.stroke(); }
function esfera(g, x, y, r, c1, c2) { const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); gr.addColorStop(0, clar(c1, 0.35)); gr.addColorStop(0.55, c1); gr.addColorStop(1, c2); return gr; }
function cara(g, x, y, s, t, mood, ojos) {
  const par = ((t * 0.37) % 1) > 0.94 ? 0.15 : 1, dx = mood === 'mira' ? 0.2 : 0;
  [-1, 1].forEach((k) => {
    const ex = x + k * s * 0.55; elip(g, ex, y, s * 0.36, s * 0.42 * par, '#fff', '#1a1a1a', s * 0.08);
    if (par > 0.5) { circ(g, ex + s * 0.1 + dx * s * 0.1, y + s * 0.05, s * 0.21, ojos || '#141414'); circ(g, ex + s * 0.02, y - s * 0.1, s * 0.075, '#fff'); circ(g, ex + s * 0.2, y + s * 0.14, s * 0.035, 'rgba(255,255,255,.8)'); }
  });
  if (mood === 'enojo') { linea(g, x - s * 1.0, y - s * 0.55, x - s * 0.22, y - s * 0.28, '#1a1a1a', s * 0.15); linea(g, x + s * 1.0, y - s * 0.55, x + s * 0.22, y - s * 0.28, '#1a1a1a', s * 0.15); }
  else { linea(g, x - s * 0.85, y - s * 0.62, x - s * 0.3, y - s * 0.66, 'rgba(20,20,20,.55)', s * 0.1); linea(g, x + s * 0.3, y - s * 0.66, x + s * 0.85, y - s * 0.62, 'rgba(20,20,20,.55)', s * 0.1); }
  if (mood !== 'enojo') { elip(g, x - s * 0.95, y + s * 0.45, s * 0.22, s * 0.12, 'rgba(255,110,130,.35)'); elip(g, x + s * 0.95, y + s * 0.45, s * 0.22, s * 0.12, 'rgba(255,110,130,.35)'); }
  g.beginPath(); if (mood === 'enojo' || mood === 'boca') g.arc(x + s * 0.1, y + s * 1.05, s * 0.4, Math.PI * 1.1, Math.PI * 1.9); else g.arc(x + s * 0.1, y + s * 0.5, s * 0.45, 0.2, Math.PI - 0.2); g.lineWidth = s * 0.12; g.strokeStyle = '#1a1a1a'; g.lineCap = 'round'; g.stroke();
}
const hoja = (g, x, y, rot, l, col) => { g.save(); g.translate(x, y); g.rotate(rot); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.5, -l * 0.38, l, 0); g.quadraticCurveTo(l * 0.5, l * 0.34, 0, 0); const gr = g.createLinearGradient(0, -l * 0.2, 0, l * 0.2); gr.addColorStop(0, clar(col, 0.22)); gr.addColorStop(1, osc(col, 0.18)); g.fillStyle = gr; g.fill(); g.lineWidth = 0.015; g.strokeStyle = osc(col, 0.4); g.stroke(); g.beginPath(); g.moveTo(l * 0.05, 0); g.quadraticCurveTo(l * 0.5, -l * 0.05, l * 0.88, 0); g.lineWidth = 0.01; g.strokeStyle = osc(col, 0.3); g.stroke(); g.restore(); };
const verde1 = '#4fbf3a', verde2 = '#2f8a2a';
function tallo(g, h, bal, col) { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(bal, -h * 0.5, 0, -h); g.lineWidth = 0.09; g.strokeStyle = col || verde2; g.lineCap = 'round'; g.stroke(); }

/* ---------- piezas comunes de plantas ---------- */
const CONT = '#1d3a12';
function roseta(g, col) { const c = col || verde1; hoja(g, -0.02, -0.02, Math.PI + 0.25, 0.3, osc(c, 0.08)); hoja(g, 0.02, -0.02, -0.25, 0.3, c); hoja(g, 0, -0.03, Math.PI + 0.75, 0.2, osc(c, 0.15)); }
function talloC(g, h, bal, col) { const c = col || verde2; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(bal + 0.05, -h * 0.5, bal, -h); g.lineWidth = 0.1; g.strokeStyle = osc(c, 0.35); g.lineCap = 'round'; g.stroke(); g.lineWidth = 0.065; g.strokeStyle = c; g.stroke(); g.lineWidth = 0.02; g.strokeStyle = clar(c, 0.3); g.beginPath(); g.moveTo(-0.015, -0.02); g.quadraticCurveTo(bal + 0.03, -h * 0.5, bal - 0.015, -h); g.stroke(); }
function petalo(g, a, r0, r1, w, col, borde) { const ca = Math.cos(a), sa = Math.sin(a), px = -sa, py = ca; g.beginPath(); g.moveTo(ca * r0 + px * w * 0.4, sa * r0 + py * w * 0.4); g.quadraticCurveTo(ca * (r0 + r1) * 0.55 + px * w, sa * (r0 + r1) * 0.55 + py * w, ca * r1, sa * r1); g.quadraticCurveTo(ca * (r0 + r1) * 0.55 - px * w, sa * (r0 + r1) * 0.55 - py * w, ca * r0 - px * w * 0.4, sa * r0 - py * w * 0.4); g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = 0.012; g.strokeStyle = borde; g.stroke(); g.beginPath(); g.moveTo(ca * r0 * 1.1, sa * r0 * 1.1); g.lineTo(ca * r1 * 0.85, sa * r1 * 0.85); g.lineWidth = 0.008; g.strokeStyle = 'rgba(255,255,255,.35)'; g.stroke(); }
function brillo(g, x, y, rx, ry) { elip(g, x, y, rx, ry, 'rgba(255,255,255,.55)', null, 0, -0.6); elip(g, x + rx * 0.9, y + ry * 1.5, rx * 0.25, ry * 0.25, 'rgba(255,255,255,.5)'); }
function grietas(g, hp, x, y, s) { if (hp == null || hp > 0.66) return; linea(g, x - s * 0.2, y - s * 0.3, x - s * 0.05, y - s * 0.1, '#2a1406', 0.02); linea(g, x - s * 0.05, y - s * 0.1, x - s * 0.15, y + s * 0.05, '#2a1406', 0.02); if (hp < 0.33) { linea(g, x + s * 0.2, y - s * 0.2, x + s * 0.05, y + s * 0.05, '#2a1406', 0.025); linea(g, x + s * 0.05, y + s * 0.05, x + s * 0.18, y + s * 0.2, '#2a1406', 0.02); } }
/* ---------- plantas ---------- */
// Dibuja en coordenadas de casilla: (x,y) = base centro, tam = lado de casilla en px. st: {hp 0..1, hit, verde, nv, atur, gigante, osc}
export function dibujarPlanta(g, id, x, y, tam, t, st = {}) {
  const d = P[id]; if (!d) return; const [c1, c2] = d.col; const bal = Math.sin(t * 2.2 + (x * 0.05)) * 0.03;
  g.save(); g.translate(x, y); const sc = tam * (st.gigante ? 1.45 : 1); g.scale(sc, sc);
  if (st.hit > 0) { g.globalAlpha = 0.75; }
  elip(g, 0, 0.02, 0.32, 0.08, 'rgba(0,0,0,0.22)');
  const hu = st.hp != null && st.hp < 0.4 ? 0.12 : 0; // marchita
  if (!st.fijo) g.rotate(bal * 0.6);
  vis[d.vis] ? vis[d.vis](g, t, c1, c2, d, st) : vis.flor(g, t, c1, c2, d, st);
  if (hu) { g.globalAlpha = 0.25; elip(g, 0, -0.45, 0.4, 0.5, '#3a2a10'); g.globalAlpha = 1; }
  if (st.nv > 1) { for (let i = 0; i < st.nv - 1; i++) { const a = -0.05 - i * 0.1; poli(g, [[-0.42 + i * 0.12, a], [-0.36 + i * 0.12, a - 0.07], [-0.3 + i * 0.12, a]], '#ffd94a', '#8a6a00', 0.012); } }
  if (st.hit > 0) { g.globalAlpha = 0.35 * Math.min(1, st.hit * 8); g.globalCompositeOperation = 'lighter'; elip(g, 0, -0.45, 0.4, 0.55, '#fff'); g.globalCompositeOperation = 'source-over'; }
  g.restore();
}
const vis = {
  flor(g, t, c1, c2, d, st) {
    roseta(g); const sw = Math.sin(t * 1.6) * 0.04; talloC(g, 0.5, sw); hoja(g, sw * 0.5, -0.26, -0.7, 0.22, verde1);
    g.save(); g.translate(sw, -0.6); g.rotate(sw * 1.5 + Math.sin(t * 2.3) * 0.04); const prod = d.k === 'prod', pul = prod ? 1 + Math.sin(t * 3) * 0.03 : 1; g.scale(pul, pul);
    if (prod) { g.globalCompositeOperation = 'lighter'; circ(g, 0, 0, 0.5, `rgba(255,220,90,${0.12 + 0.08 * Math.sin(t * 3)})`); g.globalCompositeOperation = 'source-over'; }
    const n = 11; for (let i = 0; i < n; i++) petalo(g, (i + 0.5) / n * TAU + t * 0.05, 0.12, 0.42, 0.085, osc(c1, 0.18), osc(c1, 0.5));
    for (let i = 0; i < n; i++) petalo(g, i / n * TAU + t * 0.05, 0.12, 0.38, 0.08, c1, osc(c1, 0.45));
    circ(g, 0, 0, 0.215, esfera(g, 0, 0, 0.215, c2, osc(c2, 0.4)), osc(c2, 0.55), 0.022);
    for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.035 * Math.sqrt(i) ; circ(g, Math.cos(a) * r, Math.sin(a) * r, 0.012, osc(c2, 0.3)); }
    elip(g, -0.07, -0.09, 0.07, 0.035, 'rgba(255,255,255,.35)', null, 0, -0.5);
    cara(g, 0.01, 0.0, 0.078, t, prod ? 'sonrie' : 'enojo'); g.restore(); },
  bulbo(g, t, c1, c2, d, st) {
    roseta(g); const sw = Math.sin(t * 1.8) * 0.03, re = st.dis != null && st.dis < 0.22 ? 1 - st.dis / 0.22 : 0; talloC(g, 0.42, sw);
    g.save(); g.translate(sw - re * 0.06, -0.52); g.rotate(sw * 1.2);
    [[-0.2, -0.22, -2.3, 0.24], [-0.26, -0.12, -2.8, 0.22], [-0.14, -0.27, -1.9, 0.18]].forEach(([x, y, a, l]) => hoja(g, x, y, a, l, osc(c2, 0.05)));
    const bx = 1 + re * 0.25, by = 1 - re * 0.12; g.save(); g.translate(0.22, -0.02); g.scale(bx, by);
    rect(g, 0, -0.1, 0.24, 0.2, 0.08, esfera(g, 0.1, -0.04, 0.2, c1, c2), osc(c2, 0.5), 0.022);
    elip(g, 0.25, 0, 0.065, 0.115, esfera(g, 0.24, 0, 0.1, c1, osc(c2, 0.2)), osc(c2, 0.55), 0.02); elip(g, 0.265, 0, 0.035, 0.07, '#10200a');
    g.restore();
    elip(g, 0, 0, 0.29, 0.27, esfera(g, -0.04, -0.06, 0.3, c1, c2), osc(c2, 0.55), 0.026); brillo(g, -0.1, -0.13, 0.08, 0.04);
    elip(g, -0.04, 0.12, 0.16, 0.05, 'rgba(0,0,0,.12)');
    cara(g, 0.02, -0.04, 0.085, t, 'enojo'); g.restore(); },
  bulbo2(g, t, c1, c2, d, st) { g.save(); g.translate(-0.12, -0.1); g.scale(0.78, 0.78); vis.bulbo(g, t + 1.3, c1, c2, d, { dis: st.dis != null ? st.dis + 0.08 : null }); g.restore(); g.save(); g.translate(0.08, 0); g.scale(0.88, 0.88); vis.bulbo(g, t, c1, c2, d, st); g.restore(); },
  tronco(g, t, c1, c2, d, st) {
    const b = Math.sin(t * 1.3) * 0.015; g.rotate(b);
    hoja(g, -0.26, -0.03, Math.PI + 0.2, 0.18, verde1); hoja(g, 0.26, -0.03, -0.2, 0.18, verde1);
    const gr = g.createLinearGradient(-0.3, 0, 0.3, 0); gr.addColorStop(0, osc(c2, 0.2)); gr.addColorStop(0.4, c1); gr.addColorStop(1, osc(c2, 0.15));
    g.beginPath(); g.moveTo(-0.3, 0); g.lineTo(-0.28, -0.8); g.quadraticCurveTo(0, -0.86, 0.28, -0.8); g.lineTo(0.3, 0); g.quadraticCurveTo(0, 0.04, -0.3, 0); g.fillStyle = gr; g.fill(); g.lineWidth = 0.028; g.strokeStyle = osc(c2, 0.5); g.stroke();
    for (let i = 0; i < 6; i++) { const x = -0.24 + i * 0.095; g.beginPath(); g.moveTo(x, -0.05); g.quadraticCurveTo(x + (i % 2 ? 0.02 : -0.02), -0.4, x, -0.76); g.lineWidth = 0.016; g.strokeStyle = osc(c2, 0.32); g.stroke(); }
    elip(g, 0, -0.8, 0.28, 0.08, clar(c1, 0.25), osc(c2, 0.45), 0.022); [0.2, 0.13, 0.06].forEach((r) => { g.beginPath(); g.ellipse(0, -0.8, r, r * 0.28, 0, 0, TAU); g.lineWidth = 0.01; g.strokeStyle = osc(c1, 0.25); g.stroke(); });
    g.save(); g.translate(0.18, -0.84); talloC(g, 0.14, 0.05, verde2); hoja(g, 0.05, -0.12, -0.8, 0.16, verde1); hoja(g, 0.05, -0.12, -2.2, 0.13, verde1); g.restore();
    elip(g, -0.12, -0.18, 0.05, 0.035, osc(c2, 0.35)); elip(g, -0.12, -0.18, 0.025, 0.017, osc(c2, 0.55));
    const hp = st.hp; cara(g, 0.02, -0.5, 0.075, t, hp != null && hp < 0.4 ? 'boca' : 'sonrie'); grietas(g, hp, 0.02, -0.45, 0.6); },
  fruta(g, t, c1, c2, d) {
    const m = 1 + Math.max(0, Math.sin(t * 7)) * 0.05; roseta(g);
    g.save(); g.translate(0, -0.34); g.scale(m, 1 / Math.sqrt(m));
    elip(g, 0, 0, 0.31, 0.29, esfera(g, -0.06, -0.06, 0.32, c1, c2), osc(c2, 0.55), 0.028);
    g.beginPath(); g.moveTo(0, -0.27); g.quadraticCurveTo(0.06, 0, 0, 0.28); g.lineWidth = 0.012; g.strokeStyle = 'rgba(0,0,0,.15)'; g.stroke();
    brillo(g, -0.12, -0.14, 0.09, 0.045);
    [[-0.08, -0.3, -2.0], [0.06, -0.3, -1.1], [0, -0.32, -1.57]].forEach(([x, y, a]) => hoja(g, x, y, a, 0.16, verde1));
    g.beginPath(); g.moveTo(0.02, -0.32); g.quadraticCurveTo(0.12, -0.42, 0.1, -0.5); g.lineWidth = 0.025; g.strokeStyle = '#5a3a1a'; g.stroke();
    const ch = 0.04 + Math.sin(t * 22) * 0.015; g.globalCompositeOperation = 'lighter'; circ(g, 0.1, -0.52, ch * 2.2, 'rgba(255,180,40,.45)'); g.globalCompositeOperation = 'source-over'; circ(g, 0.1, -0.52, ch, '#ffe680'); for (let i = 0; i < 4; i++) { const a = t * 9 + i * 1.6; linea(g, 0.1, -0.52, 0.1 + Math.cos(a) * 0.08, -0.52 + Math.sin(a) * 0.08, '#ffd23a', 0.01); }
    cara(g, 0.02, 0.0, 0.072, t, 'enojo'); g.restore(); },
  cactus(g, t, c1, c2, d, st) {
    const re = st.dis != null && st.dis < 0.18 ? 1 - st.dis / 0.18 : 0; elip(g, 0, -0.02, 0.24, 0.06, '#8a6a3a');
    const cuerpo = (x, y, w, h) => { rect(g, x - w / 2, y - h, w, h, w / 2, esfera(g, x - w * 0.15, y - h * 0.6, h * 0.6, c1, c2), osc(c2, 0.55), 0.024); for (let k = -1; k <= 1; k++) { if (!k) continue; g.beginPath(); g.moveTo(x + k * w * 0.22, y - h + w * 0.25); g.lineTo(x + k * w * 0.22, y - w * 0.1); g.lineWidth = 0.012; g.strokeStyle = osc(c2, 0.3); g.stroke(); } for (let j = 0; j < h / 0.13; j++) { const yy = y - w * 0.3 - j * 0.13; [-1, 1].forEach((k) => { const xx = x + k * w * 0.5; linea(g, xx, yy, xx + k * 0.06, yy - 0.025, '#fffbe8', 0.01); linea(g, xx, yy, xx + k * 0.05, yy + 0.02, '#fffbe8', 0.008); }); } };
    g.save(); g.translate(-0.17, -0.42); cuerpo(0, 0, 0.13, 0.22); g.restore(); rect(g, -0.2, -0.46, 0.12, 0.09, 0.04, c1, osc(c2, 0.55), 0.02);
    g.save(); g.translate(0.19, -0.52); cuerpo(0, 0, 0.12, 0.2); g.restore(); rect(g, 0.08, -0.56, 0.12, 0.09, 0.04, c1, osc(c2, 0.55), 0.02);
    g.save(); g.scale(1 - re * 0.08, 1 + re * 0.05); cuerpo(0, 0, 0.3, 0.86); g.restore();
    elip(g, -0.06, -0.62, 0.04, 0.12, 'rgba(255,255,255,.25)');
    g.save(); g.translate(0, -0.88); for (let i = 0; i < 6; i++) petalo(g, i / 6 * TAU, 0.02, 0.1, 0.045, '#ff9ad8', '#b8407a'); circ(g, 0, 0, 0.03, '#ffe35a'); g.restore();
    cara(g, 0.01, -0.56, 0.068, t, 'enojo'); },
  bulboTierra(g, t, c1, c2) {
    elip(g, 0, -0.01, 0.36, 0.11, '#6a4a2a', '#3a2410', 0.015); [[-0.24, -0.04], [0.2, -0.05], [0.28, 0.0], [-0.1, 0.03]].forEach(([x, y]) => elip(g, x, y, 0.04, 0.025, '#8a7a6a', '#4a3a2a', 0.008));
    g.beginPath(); g.ellipse(0, -0.03, 0.25, 0.22, 0, Math.PI, 0); g.fillStyle = esfera(g, -0.05, -0.12, 0.26, c1, osc(c1, 0.45)); g.fill(); g.lineWidth = 0.022; g.strokeStyle = osc(c1, 0.6); g.stroke();
    for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(i * 0.1, -0.03); g.quadraticCurveTo(i * 0.12, -0.15, i * 0.05, -0.23); g.lineWidth = 0.01; g.strokeStyle = osc(c1, 0.3); g.stroke(); }
    linea(g, 0, -0.24, 0, -0.32, '#6a6a6a', 0.025); const on = ((t * 2) % 1) > 0.5; if (on) { g.globalCompositeOperation = 'lighter'; circ(g, 0, -0.35, 0.09, 'rgba(255,60,40,.5)'); g.globalCompositeOperation = 'source-over'; } circ(g, 0, -0.35, 0.04, on ? '#ff4a3a' : '#6a1a1a', '#300', 0.01);
    brillo(g, -0.1, -0.15, 0.05, 0.025); cara(g, 0.02, -0.1, 0.045, t, 'enojo'); },
  zarza(g, t, c1, c2) {
    elip(g, 0, 0, 0.44, 0.1, '#5a4024');
    const tr = [[-0.42, 0, -0.2, -0.36, 0.06, -0.04], [-0.12, 0, 0.12, -0.42, 0.42, -0.02], [-0.32, -0.02, 0, -0.26, 0.34, -0.04]];
    tr.forEach(([x0, y0, x1, y1, x2, y2], k) => { const v = Math.sin(t * 1.6 + k) * 0.015; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x1, y1 + v, x2, y2); g.lineCap = 'round'; g.lineWidth = 0.105; g.strokeStyle = osc(c2, 0.5); g.stroke(); g.lineWidth = 0.07; g.strokeStyle = k % 2 ? c1 : c2; g.stroke();
      for (let i = 1; i < 6; i++) { const u = i / 6, q = 1 - u, x = q * q * x0 + 2 * q * u * x1 + u * u * x2, y = q * q * y0 + 2 * q * u * (y1 + v) + u * u * y2; poli(g, [[x - 0.03, y - 0.02], [x + (i % 2 ? 0.03 : -0.03), y - 0.13], [x + 0.03, y - 0.02]], '#f2ecc8', '#7a6a3a', 0.008); } });
    elip(g, 0, -0.13, 0.17, 0.12, esfera(g, -0.03, -0.16, 0.17, c1, c2), osc(c2, 0.5), 0.02); cara(g, 0.01, -0.14, 0.055, t, 'enojo'); },
  panal(g, t, c1, c2) {
    roseta(g); const R6 = 0.155, centro = [[0, -0.42]]; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; centro.push([Math.cos(a) * 0.268, -0.42 + Math.sin(a) * 0.268]); }
    const hx = (x, y, r) => { const q = []; for (let k = 0; k < 6; k++) q.push([x + Math.cos(k / 6 * TAU + 0.524) * r, y + Math.sin(k / 6 * TAU + 0.524) * r]); return q; };
    centro.forEach(([x, y], i) => { poli(g, hx(x, y, R6), esfera(g, x - 0.03, y - 0.03, R6, c1, c2), osc(c2, 0.45), 0.022); if (i) { poli(g, hx(x, y, R6 * 0.62), osc(c2, 0.22)); poli(g, hx(x, y + 0.012, R6 * 0.52), '#ffcf4a'); elip(g, x - 0.03, y - 0.03, 0.03, 0.016, 'rgba(255,255,255,.6)', null, 0, -0.5); } });
    [[-0.27, -0.29, 0], [0.13, -0.05, 1.7], [0.27, -0.29, 3.1]].forEach(([x, y, f]) => { const l = 0.06 + ((t * 0.35 + f) % 1) * 0.1; linea(g, x, y, x, y + l, '#ffb81a', 0.032); circ(g, x, y + l, 0.026, '#ffcf4a', '#b87a10', 0.006); });
    const a = t * 1.7, ax = Math.cos(a) * 0.42, ay = -0.5 + Math.sin(a * 1.6) * 0.2; elip(g, ax - 0.012, ay - 0.035, 0.026, 0.018, 'rgba(255,255,255,.75)', null, 0, -0.4); elip(g, ax, ay, 0.036, 0.024, '#ffd23a', '#3a2a0a', 0.008); linea(g, ax, ay - 0.02, ax, ay + 0.02, '#3a2a0a', 0.01);
    cara(g, 0.01, -0.44, 0.066, t, 'mira'); },
  nenufar(g, t, c1, c2) {
    const o = Math.sin(t * 1.5) * 0.012; g.save(); g.translate(0, o); elip(g, 0, 0.0, 0.46, 0.15, 'rgba(255,255,255,.18)');
    const borde = () => { g.beginPath(); g.moveTo(0.04, -0.05); g.ellipse(0, -0.05, 0.43, 0.145, 0, 0.12, TAU - 0.42); g.closePath(); };
    g.save(); g.translate(0, 0.03); borde(); g.fillStyle = osc(c2, 0.45); g.fill(); g.restore(); borde(); g.fillStyle = esfera(g, -0.08, -0.09, 0.44, c1, c2); g.fill(); g.lineWidth = 0.02; g.strokeStyle = osc(c2, 0.45); g.stroke();
    for (let i = 0; i < 9; i++) { const a = 0.4 + i / 9 * (TAU - 0.9); linea(g, 0.02 + Math.cos(a) * 0.06, -0.05 + Math.sin(a) * 0.02, Math.cos(a) * 0.38, -0.05 + Math.sin(a) * 0.125, clar(c1, 0.25), 0.009); }
    g.save(); g.translate(0.2, -0.13); g.scale(1, 0.75); for (let i = 0; i < 9; i++) petalo(g, Math.PI + i / 8 * Math.PI, 0.01, 0.14, 0.04, '#ffb4dc', '#c0508a'); for (let i = 0; i < 6; i++) petalo(g, Math.PI + 0.25 + i / 5 * (Math.PI - 0.5), 0.01, 0.095, 0.03, '#ffe0f0', '#c0508a'); circ(g, 0, -0.01, 0.028, '#ffe35a', '#b88a10', 0.008); g.restore();
    circ(g, -0.28, -0.1, 0.018, 'rgba(255,255,255,.75)'); circ(g, -0.02, -0.15, 0.012, 'rgba(255,255,255,.7)'); cara(g, -0.12, -0.08, 0.05, t, 'sonrie'); g.restore(); },
  erizo(g, t, c1, c2, d, st) {
    const resp = 1 + Math.sin(t * 2) * 0.03; g.save(); g.translate(0, -0.3); g.scale(resp, 1 / resp);
    for (let i = 0; i < 22; i++) { const a = Math.PI * 0.95 + i / 21 * Math.PI * 1.15, l = 0.5 + (i % 3) * 0.06; poli(g, [[Math.cos(a - 0.07) * 0.28, Math.sin(a - 0.07) * 0.26], [Math.cos(a) * l, Math.sin(a) * l * 0.9], [Math.cos(a + 0.07) * 0.28, Math.sin(a + 0.07) * 0.26]], i % 2 ? osc(c2, 0.25) : osc(c2, 0.4), osc(c2, 0.6), 0.008); }
    elip(g, 0, 0, 0.34, 0.29, esfera(g, -0.05, -0.08, 0.34, c1, c2), osc(c2, 0.55), 0.024);
    elip(g, 0.21, 0.05, 0.16, 0.12, esfera(g, 0.2, 0.02, 0.16, '#f4dcb8', '#c89a70'), '#8a6a4a', 0.016); circ(g, 0.36, 0.04, 0.035, '#2a1a1a'); circ(g, 0.35, 0.03, 0.01, '#fff');
    cara(g, 0.08, -0.06, 0.055, t, 'enojo'); g.restore(); elip(g, -0.12, -0.02, 0.07, 0.035, '#6a4a2a'); elip(g, 0.14, -0.02, 0.07, 0.035, '#6a4a2a'); },
  trebol(g, t, c1, c2) {
    roseta(g); talloC(g, 0.38, 0.0);
    const cor = (x, y, a, i) => { g.save(); g.translate(x, y); g.rotate(a + Math.sin(t * 2 + i) * 0.06); g.beginPath(); g.moveTo(0, 0.17); g.bezierCurveTo(-0.26, 0.0, -0.18, -0.24, 0, -0.1); g.bezierCurveTo(0.18, -0.24, 0.26, 0.0, 0, 0.17); g.fillStyle = esfera(g, -0.05, -0.05, 0.22, c1, c2); g.fill(); g.lineWidth = 0.02; g.strokeStyle = osc(c2, 0.5); g.stroke(); linea(g, 0, 0.15, 0, -0.06, osc(c2, 0.25), 0.012); brillo(g, -0.08, -0.06, 0.04, 0.02); g.rotate(-a); cara(g, 0.01, 0.01, 0.045, t + i, 'enojo'); g.restore(); };
    cor(-0.22, -0.48, -0.5, 0); cor(0.22, -0.48, 0.5, 1); cor(0, -0.68, 0, 2); },
  faro(g, t, c1, c2) {
    roseta(g); g.save(); g.globalCompositeOperation = 'lighter'; const an = Math.cos(t * 0.9), haz = g.createLinearGradient(0, 0, an * 0.62, 0); haz.addColorStop(0, 'rgba(255,240,150,.5)'); haz.addColorStop(1, 'rgba(255,240,150,0)'); poli(g, [[0, -0.79], [an * 0.62, -0.95], [an * 0.62, -0.62]], haz); g.restore();
    const lado = (y) => 0.2 - (-y) * 0.1; const cu = g.createLinearGradient(-0.2, 0, 0.2, 0); cu.addColorStop(0, '#c2c2d0'); cu.addColorStop(0.35, '#ffffff'); cu.addColorStop(1, '#a4a4b8');
    poli(g, [[-0.2, 0], [0.2, 0], [lado(-0.68), -0.68], [-lado(-0.68), -0.68]], cu, '#5a5a70', 0.022);
    [[-0.12, -0.24], [-0.5, -0.62]].forEach(([a, b]) => { const ro = g.createLinearGradient(-0.2, 0, 0.2, 0); ro.addColorStop(0, '#a83a2a'); ro.addColorStop(0.35, '#f0705a'); ro.addColorStop(1, '#8a2a1c'); poli(g, [[-lado(a) + 0.01, a], [lado(a) - 0.01, a], [lado(b) - 0.01, b], [-lado(b) + 0.01, b]], ro); });
    g.beginPath(); g.moveTo(0.17, 0); g.bezierCurveTo(0.02, -0.12, 0.2, -0.3, 0.13, -0.5); g.lineWidth = 0.022; g.strokeStyle = verde2; g.stroke(); hoja(g, 0.12, -0.16, -0.3, 0.12, verde1); hoja(g, 0.14, -0.42, -0.5, 0.11, verde1);
    rect(g, -0.18, -0.72, 0.36, 0.05, 0.015, '#4a4a60', '#2a2a3a', 0.012); rect(g, -0.11, -0.88, 0.22, 0.17, 0.03, esfera(g, 0, -0.8, 0.14, '#fffbd8', c1), '#4a4a60', 0.02); linea(g, 0, -0.88, 0, -0.71, '#4a4a60', 0.012);
    poli(g, [[-0.17, -0.87], [0, -1.02], [0.17, -0.87]], '#c84632', '#6a1c10', 0.02); circ(g, 0, -1.02, 0.022, '#ffd23a', '#7a5a00', 0.008);
    g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(0, -0.8, 0, 0, -0.8, 0.42); gr.addColorStop(0, `rgba(255,240,150,${0.5 + Math.sin(t * 3) * 0.1})`); gr.addColorStop(1, 'rgba(255,240,150,0)'); circ(g, 0, -0.8, 0.42, gr); g.globalCompositeOperation = 'source-over';
    cara(g, 0, -0.38, 0.06, t, 'sonrie'); },
  hongo(g, t, c1, c2) {
    const r = 1 + Math.sin(t * 2.2) * 0.02; elip(g, 0, -0.01, 0.2, 0.05, 'rgba(60,40,20,.35)');
    g.beginPath(); g.moveTo(-0.1, 0); g.quadraticCurveTo(-0.14, -0.22, -0.08, -0.42); g.lineTo(0.08, -0.42); g.quadraticCurveTo(0.14, -0.22, 0.1, 0); g.closePath(); g.fillStyle = esfera(g, -0.03, -0.25, 0.25, '#fbf4e0', '#c8b890'); g.fill(); g.lineWidth = 0.02; g.strokeStyle = '#8a7a58'; g.stroke();
    g.beginPath(); g.ellipse(0, -0.3, 0.14, 0.04, 0, 0, Math.PI); g.lineWidth = 0.02; g.strokeStyle = '#d8c8a0'; g.stroke();
    g.save(); g.translate(0, -0.42); g.scale(r, 1 / r); g.beginPath(); g.ellipse(0, 0, 0.4, 0.34, 0, Math.PI, 0); g.quadraticCurveTo(0, 0.1, -0.4, 0); g.fillStyle = esfera(g, -0.08, -0.15, 0.4, c1, c2); g.fill(); g.lineWidth = 0.025; g.strokeStyle = osc(c2, 0.5); g.stroke();
    for (let i = -4; i <= 4; i++) linea(g, i * 0.04, 0.03, i * 0.085, 0.07 - Math.abs(i) * 0.008, osc(c2, 0.35), 0.008);
    [[-0.2, -0.14, 0.06], [0.04, -0.25, 0.07], [0.22, -0.12, 0.05], [-0.04, -0.08, 0.035]].forEach(([x, y, q]) => elip(g, x, y, q, q * 0.8, '#fff6c8', osc(c2, 0.3), 0.008));
    brillo(g, -0.16, -0.22, 0.07, 0.03); g.restore();
    cara(g, 0.01, -0.24, 0.05, t, 'enojo'); },
  melon(g, t, c1, c2, d, st) {
    roseta(g); const re = st.dis != null && st.dis < 0.4 ? 1 - st.dis / 0.4 : 0;
    elip(g, 0, -0.12, 0.26, 0.14, esfera(g, -0.05, -0.15, 0.26, '#6fcf47', '#2f8424'), osc('#2f8424', 0.4), 0.022); cara(g, 0.02, -0.13, 0.05, t, 'enojo');
    g.save(); g.translate(-0.05, -0.2); g.rotate(-0.3 - re * 1.3); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-0.06, -0.25, 0.02, -0.45); g.lineWidth = 0.05; g.strokeStyle = '#3f7a2a'; g.stroke(); g.translate(0.02, -0.47);
    g.beginPath(); g.arc(0, 0, 0.13, 0.1, Math.PI - 0.1); g.lineWidth = 0.04; g.strokeStyle = '#7a5a2a'; g.stroke();
    if (re < 0.5) { elip(g, 0, -0.04, 0.15, 0.12, esfera(g, -0.04, -0.08, 0.16, c1, osc(c1, 0.4)), osc(c1, 0.6), 0.02); for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(i * 0.06, -0.15); g.quadraticCurveTo(i * 0.1, -0.04, i * 0.06, 0.07); g.lineWidth = 0.018; g.strokeStyle = c2; g.stroke(); } brillo(g, -0.06, -0.1, 0.04, 0.02); }
    g.restore(); },
  reloj(g, t, c1, c2, d, st) {
    roseta(g); const sw = Math.sin(t * 1.5) * 0.03; talloC(g, 0.44, sw); g.save(); g.translate(sw, -0.6);
    for (let i = 0; i < 12; i++) petalo(g, i / 12 * TAU + t * 0.1, 0.2, 0.42, 0.06, i % 2 ? c2 : clar(c2, 0.25), osc(c2, 0.45));
    circ(g, 0, 0, 0.275, osc(c2, 0.2), osc(c2, 0.55), 0.02); circ(g, 0, 0, 0.23, esfera(g, -0.05, -0.05, 0.25, '#ffffff', mez(c1, '#ffffff', 0.55)), osc(c2, 0.35), 0.012);
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r = i % 3 ? 0.2 : 0.18; linea(g, Math.cos(a) * r, Math.sin(a) * r, Math.cos(a) * 0.215, Math.sin(a) * 0.215, '#2a2a44', i % 3 ? 0.01 : 0.02); }
    cara(g, 0, 0.105, 0.048, t, 'mira');
    linea(g, 0, 0, Math.cos(t * 0.2) * 0.11, Math.sin(t * 0.2) * 0.11, '#2a2a44', 0.03); linea(g, 0, 0, Math.cos(t * 1.5) * 0.18, Math.sin(t * 1.5) * 0.18, '#c83a4a', 0.018); circ(g, 0, 0, 0.026, '#ffd23a', '#7a5a00', 0.008);
    g.beginPath(); g.ellipse(-0.07, -0.13, 0.09, 0.035, -0.5, 0, TAU); g.fillStyle = 'rgba(255,255,255,.6)'; g.fill(); g.restore(); },
  gota(g, t, c1, c2) {
    roseta(g); const e = Math.sin(t * 2.4) * 0.025; g.save(); g.scale(1 + e, 1 - e);
    const forma = () => { g.beginPath(); g.moveTo(0.02, -0.9); g.bezierCurveTo(0.1, -0.66, 0.35, -0.5, 0.33, -0.27); g.bezierCurveTo(0.31, -0.02, -0.31, -0.02, -0.33, -0.27); g.bezierCurveTo(-0.35, -0.5, -0.06, -0.66, 0.02, -0.9); };
    forma(); const gr = g.createRadialGradient(-0.06, -0.24, 0.03, 0, -0.36, 0.5); gr.addColorStop(0, clar(c1, 0.55)); gr.addColorStop(0.5, c1); gr.addColorStop(1, osc(c2, 0.12)); g.fillStyle = gr; g.fill();
    g.save(); forma(); g.clip(); g.save(); g.translate(0.13, -0.17); g.rotate(0.5); elip(g, 0, 0, 0.055, 0.03, 'rgba(70,34,6,.5)'); for (let i = -1; i <= 1; i++) { linea(g, i * 0.03, 0, i * 0.045, 0.055, 'rgba(70,34,6,.5)', 0.008); linea(g, i * 0.03, 0, i * 0.045, -0.055, 'rgba(70,34,6,.5)', 0.008); } g.restore(); [[-0.17, -0.18, 0.02], [0.04, -0.6, 0.016], [0.17, -0.42, 0.014]].forEach(([x, y, r]) => circ(g, x, y, r, 'rgba(255,255,255,.4)')); elip(g, 0, -0.03, 0.27, 0.06, 'rgba(255,240,180,.35)'); g.restore();
    forma(); g.lineWidth = 0.024; g.strokeStyle = osc(c2, 0.5); g.stroke(); elip(g, -0.14, -0.5, 0.045, 0.12, 'rgba(255,255,255,.65)', null, 0, 0.45); cara(g, 0, -0.34, 0.075, t, 'sonrie'); g.restore(); },
  tambor(g, t, c1, c2) {
    const gol = Math.abs(Math.sin(t * 4)); [[-0.24, -0.42], [-0.08, -0.14], [0.1, 0.16], [0.26, 0.42]].forEach(([a, b]) => { g.beginPath(); g.moveTo(a, -0.05); g.quadraticCurveTo(a * 1.2, 0.02, b, 0.02); g.lineCap = 'round'; g.lineWidth = 0.05; g.strokeStyle = '#6a4522'; g.stroke(); });
    const gr = g.createLinearGradient(-0.32, 0, 0.32, 0); gr.addColorStop(0, osc(c2, 0.25)); gr.addColorStop(0.35, clar(c1, 0.15)); gr.addColorStop(1, osc(c2, 0.2));
    g.beginPath(); g.moveTo(-0.31, -0.5); g.quadraticCurveTo(-0.36, -0.26, -0.27, -0.03); g.quadraticCurveTo(0, 0.05, 0.27, -0.03); g.quadraticCurveTo(0.36, -0.26, 0.31, -0.5); g.closePath(); g.fillStyle = gr; g.fill(); g.lineWidth = 0.024; g.strokeStyle = osc(c2, 0.55); g.stroke();
    for (let i = -3; i < 3; i++) { linea(g, i * 0.1, -0.45, i * 0.1 + 0.05, -0.06, '#f4e6c4', 0.014); linea(g, i * 0.1 + 0.1, -0.45, i * 0.1 + 0.05, -0.06, '#f4e6c4', 0.014); }
    elip(g, 0, -0.26, 0.17, 0.13, c1, osc(c2, 0.4), 0.014); elip(g, 0, -0.5, 0.33, 0.1, '#8a5a2a', '#4a2c10', 0.02); elip(g, 0, -0.515, 0.28, 0.075, esfera(g, -0.05, -0.53, 0.28, '#fff6e0', '#dcc79c'));
    g.globalAlpha = (1 - gol) * 0.7; g.beginPath(); g.ellipse(0, -0.515, 0.1 + gol * 0.2, 0.03 + gol * 0.05, 0, 0, TAU); g.lineWidth = 0.012; g.strokeStyle = '#b88a4a'; g.stroke(); g.globalAlpha = 1;
    [-1, 1].forEach((k) => { const al = (k > 0 ? gol : 1 - gol) * 0.16; linea(g, k * 0.36, -0.8 - al * 0.4, k * 0.1, -0.56 - al, '#e6cfa0', 0.035); circ(g, k * 0.1, -0.56 - al, 0.045, '#d8483a', '#6a1c14', 0.012); hoja(g, k * 0.36, -0.8 - al * 0.4, k > 0 ? -0.8 : Math.PI + 0.8, 0.13, verde1); });
    cara(g, 0, -0.28, 0.066, t, 'enojo'); },
  cepo(g, t, c1, c2, d, st) {
    roseta(g); const ab = 0.32 + Math.sin(t * 3) * 0.12; talloC(g, 0.32, 0.02); hoja(g, 0.01, -0.18, -0.6, 0.2, verde1); hoja(g, 0.01, -0.22, Math.PI + 0.6, 0.18, verde1);
    g.save(); g.translate(0.02, -0.38);
    const mand = (sg) => { g.save(); g.rotate(sg * ab); g.beginPath(); g.ellipse(0.16, 0, 0.3, 0.2, 0, sg < 0 ? Math.PI : 0, sg < 0 ? TAU : Math.PI); g.closePath(); g.fillStyle = esfera(g, 0.1, -sg * 0.08, 0.3, c1, c2); g.fill(); g.lineWidth = 0.022; g.strokeStyle = osc(c2, 0.55); g.stroke(); g.beginPath(); g.ellipse(0.16, 0, 0.25, 0.1, 0, sg < 0 ? Math.PI : 0, sg < 0 ? TAU : Math.PI); g.fillStyle = '#c8325a'; g.fill(); for (let i = 0; i < 6; i++) { const x = -0.06 + i * 0.08; poli(g, [[x - 0.025, 0], [x, sg * 0.06], [x + 0.025, 0]], '#fffbe8', '#8a7a5a', 0.006); } if (sg < 0) { [[0.05, -0.12], [0.2, -0.15], [0.3, -0.1]].forEach(([x, y]) => circ(g, x, y, 0.025, clar(c1, 0.35))); } g.restore(); };
    mand(1); mand(-1); g.restore(); },
  espejo(g, t, c1, c2) {
    roseta(g); talloC(g, 0.2, 0, '#6a7a3a'); g.save(); g.translate(0, -0.55); g.rotate(Math.sin(t * 1.4) * 0.03);
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.save(); g.translate(Math.cos(a) * 0.27, Math.sin(a) * 0.36); hoja(g, 0, 0, a, 0.11, i % 2 ? verde1 : '#7acb4a'); g.restore(); }
    elip(g, 0, 0, 0.29, 0.38, esfera(g, -0.06, -0.1, 0.4, '#e8b84a', '#8a5a1a'), '#4a2c08', 0.02);
    const gr = g.createLinearGradient(-0.2, -0.3, 0.2, 0.3); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.45, c1); gr.addColorStop(1, c2); elip(g, 0, 0, 0.225, 0.31, gr, '#6a4210', 0.012);
    g.save(); g.beginPath(); g.ellipse(0, 0, 0.225, 0.31, 0, 0, TAU); g.clip(); const de = ((t * 0.35) % 1.6) - 0.6; poli(g, [[de - 0.1, -0.4], [de, -0.4], [de - 0.2, 0.4], [de - 0.3, 0.4]], 'rgba(255,255,255,.6)'); poli(g, [[-0.25, -0.12], [-0.02, -0.34], [0.03, -0.34], [-0.25, -0.05]], 'rgba(255,255,255,.55)'); g.restore();
    circ(g, 0, -0.39, 0.04, '#ff6a8a', '#7a1a34', 0.01); cara(g, 0, 0.02, 0.07, t, 'mira'); g.restore(); },
  hoja(g, t, c1, c2) {
    roseta(g); const sw = Math.sin(t * 1.7) * 0.04; talloC(g, 0.46, sw);
    g.save(); g.translate(sw, -0.55); const gi = t * 1.4;
    for (let i = 0; i < 7; i++) { const a = gi + i / 7 * TAU; g.save(); g.rotate(a); g.scale(1, 0.55); hoja(g, 0.08, 0, 0.15, 0.3, i % 2 ? c1 : c2); g.restore(); }
    circ(g, 0, 0, 0.16, esfera(g, -0.03, -0.04, 0.16, clar(c1, 0.25), c2), osc(c2, 0.5), 0.02); brillo(g, -0.06, -0.07, 0.04, 0.02);
    g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 0.015; for (let k = 0; k < 2; k++) { g.beginPath(); g.arc(0, 0, 0.36 + k * 0.06, gi * 1.5 + k * 2, gi * 1.5 + k * 2 + 1.4); g.stroke(); }
    cara(g, 0.01, 0, 0.05, t, 'enojo'); g.restore(); },
  bambu(g, t, c1, c2) {
    roseta(g); [[-0.17, 0.74, 0], [0.19, 0.84, 1], [0.01, 0.94, 2]].forEach(([x, h, k]) => { const v = Math.sin(t * 1.3 + k) * 0.018, n = 4, w = k === 2 ? 0.2 : 0.13; g.save(); g.rotate(v);
      for (let j = 0; j < n; j++) { const y = -h * (j + 1) / n, a = h / n, gr = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0); gr.addColorStop(0, osc(c2, 0.12)); gr.addColorStop(0.35, clar(c1, 0.25)); gr.addColorStop(1, osc(c2, 0.18)); rect(g, x - w / 2, y, w, a, 0.03, gr, osc(c2, 0.5), 0.016); rect(g, x - w / 2 - 0.012, y + a - 0.018, w + 0.024, 0.03, 0.012, clar(c2, 0.15), osc(c2, 0.5), 0.01); }
      elip(g, x, -h, w / 2, 0.026, clar(c1, 0.4), osc(c2, 0.5), 0.012); const s = k === 0 ? -1 : 1; hoja(g, x + s * w / 2, -h * 0.75, s > 0 ? -0.5 : Math.PI + 0.5, 0.2, c1); hoja(g, x + s * w / 2, -h * 0.75, s > 0 ? 0.1 : Math.PI - 0.1, 0.16, c2); g.restore(); });
    const b = (t * 0.5) % 1; g.globalAlpha = 1 - b; linea(g, 0.33, -0.5 - b * 0.3, 0.33, -0.42 - b * 0.3, '#b8ff9a', 0.022); linea(g, 0.29, -0.46 - b * 0.3, 0.37, -0.46 - b * 0.3, '#b8ff9a', 0.022); g.globalAlpha = 1; cara(g, 0.01, -0.58, 0.052, t, 'sonrie'); },
  nube(g, t, c1, c2) {
    roseta(g); talloC(g, 0.36, 0.0); const by = Math.sin(t * 2) * 0.025, bo = [[-0.27, -0.6, 0.15], [0.27, -0.6, 0.15], [-0.14, -0.76, 0.18], [0.13, -0.79, 0.2], [0, -0.6, 0.21]]; g.save(); g.translate(0, by);
    bo.forEach(([x, y, r]) => circ(g, x, y, r + 0.022, osc(c1, 0.5))); bo.forEach(([x, y, r]) => circ(g, x, y, r, esfera(g, x - r * 0.2, y - r * 0.25, r * 1.1, '#f2f6ff', c1))); elip(g, 0, -0.47, 0.3, 0.05, 'rgba(40,50,90,.22)');
    const ra = (t * 0.8) % 1, f = ra < 0.18 ? 1 : 0.45; const rayo = (x, s) => { g.save(); g.translate(x, -0.42); g.scale(s, s); g.globalAlpha = f; poli(g, [[0.03, 0], [-0.07, 0.17], [0, 0.17], [-0.05, 0.36], [0.11, 0.11], [0.03, 0.11], [0.09, 0]], c2, '#8a6a00', 0.014); g.restore(); }; rayo(-0.22, 0.85); rayo(0.2, 0.85); g.globalAlpha = 1;
    if (ra < 0.18) { g.globalCompositeOperation = 'lighter'; circ(g, 0, -0.62, 0.34, 'rgba(255,245,160,.22)'); g.globalCompositeOperation = 'source-over'; }
    cara(g, 0.01, -0.64, 0.076, t, 'enojo'); g.restore(); },
  cristal(g, t, c1, c2) {
    const pieza = (x, w, h, inc) => { g.save(); g.translate(x, 0); g.rotate(inc); const m = h * 0.68; poli(g, [[0, -h], [w, -m], [w * 0.75, 0], [-w * 0.75, 0], [-w, -m]], c1, osc(c2, 0.5), 0.022); poli(g, [[0, -h], [-w, -m], [-w * 0.25, -m * 0.92]], clar(c1, 0.55)); poli(g, [[0, -h], [-w * 0.25, -m * 0.92], [w * 0.45, -m * 0.95]], clar(c1, 0.25)); poli(g, [[0, -h], [w * 0.45, -m * 0.95], [w, -m]], mez(c1, c2, 0.5)); poli(g, [[-w, -m], [-w * 0.25, -m * 0.92], [-w * 0.2, 0], [-w * 0.75, 0]], clar(c1, 0.2)); poli(g, [[w * 0.45, -m * 0.95], [w, -m], [w * 0.75, 0], [w * 0.35, 0]], mez(c1, c2, 0.75)); g.restore(); };
    elip(g, 0, 0, 0.36, 0.09, '#6a5a4a', '#3a2e22', 0.014); pieza(-0.2, 0.1, 0.46, -0.32); pieza(0.21, 0.11, 0.52, 0.3); pieza(0, 0.2, 0.92, 0); hoja(g, -0.28, -0.01, Math.PI + 0.3, 0.16, verde1); hoja(g, 0.28, -0.01, -0.3, 0.16, verde1);
    g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(0, -0.5, 0, 0, -0.5, 0.48); gr.addColorStop(0, `rgba(255,255,255,${0.2 + Math.sin(t * 3) * 0.06})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); circ(g, 0, -0.5, 0.48, gr); g.globalCompositeOperation = 'source-over';
    [[-0.14, -0.76, 0], [0.24, -0.5, 2], [0.06, -0.9, 4]].forEach(([x, y, f]) => { const k = Math.max(0, Math.sin(t * 2.5 + f)) * 0.06; linea(g, x - k, y, x + k, y, '#fff', 0.012); linea(g, x, y - k, x, y + k, '#fff', 0.012); }); cara(g, 0.02, -0.36, 0.066, t, 'mira'); },
  iman(g, t, c1, c2) {
    roseta(g); const sw = Math.sin(t * 1.7) * 0.03; talloC(g, 0.34, sw); g.save(); g.translate(sw, -0.5); g.rotate(sw);
    for (let i = 0; i < 9; i++) petalo(g, Math.PI * 0.95 + i / 8 * Math.PI * 1.1, 0.16, 0.44, 0.07, i % 2 ? '#ffc2d8' : '#ff9ac0', '#b04a78');
    const arco = (w, col) => { g.beginPath(); g.moveTo(-0.17, 0.16); g.lineTo(-0.17, -0.02); g.arc(0, -0.02, 0.17, Math.PI, 0); g.lineTo(0.17, 0.16); g.lineCap = 'butt'; g.lineWidth = w; g.strokeStyle = col; g.stroke(); }; arco(0.17, osc(c1, 0.55)); arco(0.13, c1); g.save(); g.translate(-0.02, -0.02); arco(0.03, clar(c1, 0.45)); g.restore();
    [-1, 1].forEach((k) => { rect(g, k * 0.17 - 0.08, 0.1, 0.16, 0.11, 0.015, esfera(g, k * 0.17 - 0.02, 0.13, 0.1, '#ffffff', '#aab2c0'), '#4a5262', 0.014); const f = (t * 1.2) % 1; g.globalAlpha = 1 - f; g.beginPath(); g.arc(k * 0.17, 0.2, 0.05 + f * 0.1, 0.4, Math.PI - 0.4); g.lineWidth = 0.014; g.strokeStyle = '#7ad8ff'; g.stroke(); g.globalAlpha = 1; });
    circ(g, 0, 0.02, 0.105, esfera(g, -0.02, 0, 0.11, '#ffe680', '#e0a020'), '#7a5208', 0.014); cara(g, 0, 0.01, 0.048, t, 'sonrie'); g.restore(); },
  espantapajaros(g, t, c1, c2) {
    const sw = Math.sin(t * 1.5) * 0.03; roseta(g, '#5a8a3a');
    g.save(); g.rotate(sw);
    rect(g, -0.035, -0.62, 0.07, 0.62, 0.03, '#8a5a2a', '#4a2a10', 0.015); rect(g, -0.36, -0.56, 0.72, 0.06, 0.03, '#8a5a2a', '#4a2a10', 0.015);
    [-1, 1].forEach((k) => { for (let i = 0; i < 3; i++) hoja(g, k * 0.34, -0.53, (k > 0 ? 0.3 : Math.PI - 0.3) + (i - 1) * 0.5 + Math.sin(t * 3 + i) * 0.08, 0.16, i % 2 ? '#6fb83a' : '#4a9a2a'); });
    poli(g, [[-0.17, -0.6], [0.17, -0.6], [0.22, -0.22], [0.12, -0.26], [0.06, -0.2], [0, -0.26], [-0.06, -0.2], [-0.12, -0.26], [-0.22, -0.22]], esfera(g, -0.03, -0.45, 0.3, c2, osc(c2, 0.35)), osc(c2, 0.55), 0.02);
    for (let i = 0; i < 3; i++) linea(g, -0.12 + i * 0.12, -0.56, -0.1 + i * 0.12, -0.3, osc(c2, 0.3), 0.012); rect(g, -0.06, -0.42, 0.1, 0.08, 0.01, '#d8b84a', '#8a6a1a', 0.01);
    circ(g, 0, -0.75, 0.15, esfera(g, -0.03, -0.78, 0.16, '#f0d896', '#b8964a'), '#7a5a2a', 0.018); for (let i = -2; i <= 2; i++) linea(g, i * 0.05, -0.62, i * 0.07, -0.57, '#e8c860', 0.015);
    elip(g, 0, -0.87, 0.28, 0.05, esfera(g, 0, -0.88, 0.28, c1, osc(c1, 0.35)), osc(c1, 0.55), 0.015); poli(g, [[-0.13, -0.88], [-0.1, -1.04], [0.1, -1.04], [0.13, -0.88]], esfera(g, 0, -0.96, 0.15, c1, osc(c1, 0.3)), osc(c1, 0.55), 0.015); rect(g, -0.12, -0.93, 0.24, 0.035, 0.01, '#c8402a'); hoja(g, 0.1, -0.98, -0.5, 0.12, '#6fb83a');
    cara(g, 0.01, -0.75, 0.055, t, 'enojo'); g.restore(); },
  farol(g, t, c1, c2) {
    roseta(g); g.beginPath(); g.moveTo(-0.22, 0); g.bezierCurveTo(-0.42, -0.5, -0.3, -1.02, 0, -0.96); g.lineCap = 'round'; g.lineWidth = 0.075; g.strokeStyle = osc(verde2, 0.4); g.stroke(); g.lineWidth = 0.045; g.strokeStyle = verde2; g.stroke(); hoja(g, -0.33, -0.6, Math.PI + 0.7, 0.18, verde1); hoja(g, -0.25, -0.86, -0.7, 0.16, verde1);
    g.save(); g.translate(0, -0.94); g.rotate(Math.sin(t * 1.6) * 0.07); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(0, 0.38, 0, 0, 0.38, 0.52); gr.addColorStop(0, `rgba(255,230,150,${0.5 + Math.sin(t * 2.6) * 0.1})`); gr.addColorStop(1, 'rgba(255,230,150,0)'); circ(g, 0, 0.38, 0.52, gr); g.globalCompositeOperation = 'source-over';
    linea(g, 0, 0, 0, 0.1, '#4a3a2a', 0.02); elip(g, 0, 0.38, 0.235, 0.25, esfera(g, -0.03, 0.36, 0.26, '#fffbe0', c1), osc(c2, 0.5), 0.02); [0.5, 1].forEach((k) => { g.beginPath(); g.ellipse(0, 0.38, 0.235 * k * 0.8, 0.25, 0, 0, TAU); g.lineWidth = 0.009; g.strokeStyle = 'rgba(150,90,20,.4)'; g.stroke(); });
    rect(g, -0.12, 0.1, 0.24, 0.055, 0.02, '#7a4a2a', '#3a1f0c', 0.012); rect(g, -0.1, 0.6, 0.2, 0.045, 0.02, '#7a4a2a', '#3a1f0c', 0.012); linea(g, 0, 0.64, 0, 0.74, '#c8402a', 0.03); cara(g, 0, 0.36, 0.068, t, 'sonrie'); g.restore(); },
  ballesta(g, t, c1, c2, d, st) {
    roseta(g); const re = st.dis != null && st.dis < 0.25 ? 1 - st.dis / 0.25 : 0; talloC(g, 0.32, 0.01);
    g.save(); g.translate(0, -0.42);
    rect(g, -0.32, -0.04, 0.62, 0.08, 0.035, esfera(g, -0.1, -0.02, 0.4, '#a87a42', '#6a4a1e'), '#3a2410', 0.016);
    const tens = 0.1 - re * 0.08; g.beginPath(); g.moveTo(0.18, -0.02); g.quadraticCurveTo(0.24, -0.3, 0.06, -0.42); g.moveTo(0.18, 0.02); g.quadraticCurveTo(0.24, 0.3, 0.06, 0.42); g.lineWidth = 0.055; g.strokeStyle = osc(c1, 0.3); g.lineCap = 'round'; g.stroke(); g.lineWidth = 0.03; g.strokeStyle = c1; g.stroke();
    [[0.14, -0.36], [0.14, 0.36]].forEach(([x, y]) => hoja(g, x, y, y < 0 ? -0.6 : 0.6, 0.12, verde1));
    g.beginPath(); g.moveTo(0.06, -0.42); g.lineTo(-0.1 - tens, 0); g.lineTo(0.06, 0.42); g.lineWidth = 0.01; g.strokeStyle = '#eee8d0'; g.stroke();
    if (re < 0.4) { linea(g, -0.12 - tens, 0, 0.38, 0, '#7a5a2a', 0.022); poli(g, [[0.36, -0.04], [0.47, 0], [0.36, 0.04]], '#cfd8e0', '#5a6670', 0.01); hoja(g, -0.12 - tens, 0, Math.PI - 0.4, 0.08, '#8acf5a'); hoja(g, -0.12 - tens, 0, Math.PI + 0.4, 0.08, '#8acf5a'); }
    circ(g, -0.14, 0.12, 0.12, esfera(g, -0.16, 0.08, 0.13, '#8acf5a', '#3f8a2a'), '#1d4a12', 0.018); cara(g, -0.13, 0.12, 0.04, t, 'enojo');
    g.restore(); },
  roca(g, t, c1, c2, d, st) {
    const pts = [[-0.4, 0], [-0.42, -0.32], [-0.26, -0.74], [0.08, -0.86], [0.36, -0.6], [0.42, -0.24], [0.38, 0]];
    poli(g, pts, esfera(g, -0.1, -0.5, 0.6, c1, osc(c1, 0.55)), osc(c1, 0.65), 0.03);
    poli(g, [[0.08, -0.86], [0.36, -0.6], [0.42, -0.24], [0.38, 0], [0.12, 0], [0.18, -0.5]], 'rgba(0,0,0,.18)');
    poli(g, [[-0.26, -0.74], [0.08, -0.86], [0.0, -0.6], [-0.2, -0.5]], 'rgba(255,255,255,.12)');
    [[-0.28, -0.7, 0.13], [-0.02, -0.84, 0.15], [0.26, -0.66, 0.11], [-0.38, -0.3, 0.08]].forEach(([x, y, r]) => { for (let i = 0; i < 4; i++) circ(g, x + Math.cos(i * 1.7) * r * 0.45, y + Math.sin(i * 1.7) * r * 0.3, r * 0.55, i % 2 ? '#5aa84a' : '#4a9a3a'); });
    circ(g, -0.02, -0.98, 0.04, '#fff6a0'); hoja(g, 0.2, -0.75, -1.0, 0.14, '#6fcf47');
    cara(g, 0.02, -0.38, 0.075, t, st.hp != null && st.hp < 0.4 ? 'boca' : 'enojo'); grietas(g, st.hp, 0.02, -0.35, 0.7); },
  coral(g, t, c1, c2) {
    elip(g, 0, -0.02, 0.34, 0.08, osc(c1, 0.4));
    const rama = (x, h, inc, k) => { const sw = Math.sin(t * 1.4 + k) * 0.03; g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + inc * 0.5 + sw, -h * 0.5, x + inc + sw, -h); g.lineWidth = 0.15; g.strokeStyle = osc(c1, 0.35); g.lineCap = 'round'; g.stroke(); g.lineWidth = 0.11; g.strokeStyle = c1; g.stroke(); g.lineWidth = 0.03; g.strokeStyle = clar(c1, 0.35); g.stroke(); g.beginPath(); g.moveTo(x + inc * 0.4, -h * 0.45); g.quadraticCurveTo(x + inc * 0.4 + 0.1 * Math.sign(inc || 1), -h * 0.55, x + inc * 0.4 + 0.14 * Math.sign(inc || 1), -h * 0.72); g.lineWidth = 0.08; g.strokeStyle = c1; g.stroke(); circ(g, x + inc + sw, -h, 0.075, esfera(g, x + inc + sw - 0.02, -h - 0.02, 0.08, clar(c2, 0.2), c2), osc(c2, 0.5), 0.014); for (let i = 0; i < 3; i++) circ(g, x + inc * (0.2 + i * 0.25), -h * (0.2 + i * 0.25), 0.012, clar(c1, 0.5)); };
    rama(-0.22, 0.62, -0.06, 0); rama(0.2, 0.7, 0.08, 1); rama(0, 0.9, 0.02, 2);
    cara(g, 0.01, -0.42, 0.055, t, 'enojo'); },
  helecho(g, t, c1, c2) {
    for (let i = 0; i < 7; i++) { const a = -Math.PI * 0.95 + i / 6 * Math.PI * 0.9, v = Math.sin(t * 1.5 + i) * 0.02, x1 = Math.cos(a) * 0.24, y1 = -0.08 + Math.sin(a) * 0.55, x2 = Math.cos(a) * 0.46 + v, y2 = -0.08 + Math.sin(a) * 0.72;
      g.beginPath(); g.moveTo(0, -0.06); g.quadraticCurveTo(x1, y1, x2, y2); g.lineCap = 'round'; g.lineWidth = 0.028; g.strokeStyle = osc(c2, 0.35); g.stroke();
      for (let k = 2; k < 9; k++) { const u = k / 9, q = 1 - u, px = 2 * q * u * x1 + u * u * x2, py = q * q * -0.06 + 2 * q * u * y1 + u * u * y2, an = Math.atan2(2 * q * (y1 + 0.06) + 2 * u * (y2 - y1), 2 * q * x1 + 2 * u * (x2 - x1)), l = 0.11 * (1 - u * 0.65); [-1, 1].forEach((s2) => hoja(g, px, py, an + s2 * 1.0, l, i % 2 ? c1 : c2)); } g.beginPath(); g.arc(x2, y2, 0.028, 0, 4.6); g.lineWidth = 0.016; g.strokeStyle = c1; g.stroke(); }
    poli(g, [[-0.25, 0], [-0.24, -0.2], [-0.1, -0.33], [0.12, -0.32], [0.25, -0.18], [0.24, 0]], esfera(g, -0.05, -0.2, 0.3, '#e8dcb0', '#a8946a'), '#5e5030', 0.022); g.beginPath(); for (let i = 0; i < 40; i++) { const a = i * 0.32, r = 0.006 + i * 0.0016; g.lineTo(0.15 + Math.cos(a) * r, -0.08 + Math.sin(a) * r); } g.lineWidth = 0.011; g.strokeStyle = '#7a6840'; g.stroke(); cara(g, -0.03, -0.2, 0.058, t, 'mira'); },
  dragon(g, t, c1, c2, d, st) {
    roseta(g, '#6a8a2a'); const sw = Math.sin(t * 1.8) * 0.03, re = st.dis != null && st.dis < 0.25 ? 1 - st.dis / 0.25 : 0; talloC(g, 0.34, sw, '#8a4a1a');
    g.save(); g.translate(sw, -0.5); g.rotate(sw);
    for (let i = 0; i < 4; i++) poli(g, [[-0.2 + i * 0.1, -0.2 + i * 0.02], [-0.14 + i * 0.1, -0.38 + Math.abs(i - 1.5) * 0.04], [-0.08 + i * 0.1, -0.2 + i * 0.02]], '#ffb21e', '#8a4a00', 0.012);
    g.save(); g.translate(0.16, 0.03); g.rotate(-re * 0.25); rect(g, -0.02, -0.08, 0.26, 0.14, 0.06, esfera(g, 0.08, -0.04, 0.2, c1, osc(c1, 0.45)), osc(c1, 0.6), 0.02);
    g.save(); g.rotate(re * 0.5); rect(g, -0.02, 0.02, 0.24, 0.08, 0.04, osc(c1, 0.12), osc(c1, 0.6), 0.018); g.restore();
    circ(g, 0.2, -0.04, 0.018, '#300'); circ(g, 0.2, 0.0, 0.016, '#300'); if (re > 0) { g.globalCompositeOperation = 'lighter'; circ(g, 0.3, 0.02, 0.12 * re + 0.04, 'rgba(255,150,40,.7)'); g.globalCompositeOperation = 'source-over'; } g.restore();
    elip(g, 0, 0, 0.25, 0.23, esfera(g, -0.05, -0.06, 0.26, c1, osc(c1, 0.5)), osc(c1, 0.6), 0.024); for (let i = 0; i < 4; i++) elip(g, -0.12 + i * 0.07, 0.12, 0.03, 0.02, osc(c1, 0.25)); brillo(g, -0.1, -0.1, 0.05, 0.025);
    elip(g, -0.2, -0.05, 0.06, 0.09, '#ffd23a', '#8a4a00', 0.01);
    cara(g, 0.03, -0.04, 0.06, t, 'enojo'); g.restore(); },
};

/* ---------- zombis ---------- */
export function dibujarZombi(g, z, x, y, tam, t, op = {}) {
  const d = Z[z.tipo]; if (!d) return; const v = d.vis || {}; const esc = (d.jefe ? Math.min(1.5, v.esc || 1) : (v.esc || 1)) * (op.escala || 1);
  const dalt = op.dalt;
  let piel = v.piel || '#9ac09a', ropa = v.ropa || '#6a6a8a'; if (dalt) { piel = dalt[piel] || piel; ropa = dalt[ropa] || ropa; }
  const mu = z.estado === 'muere' ? Math.min(1, (z.tm || 0) / 0.9) : 0;
  g.save(); g.translate(x, y); g.scale(-tam * esc, tam * esc); g.globalAlpha = 1 - mu * 0.9; // mira hacia las plantas (izquierda)
  if (mu) { g.rotate(mu * 1.3); g.translate(mu * 0.3, mu * 0.1); }
  const aire = z.aire || (d.h || []).includes('vuelo') && z.x > 2.2; const hov = aire ? -0.28 + Math.sin(t * 5 + z.id) * 0.04 : 0;
  elip(g, 0, 0.02, 0.28 / (aire ? 1.2 : 1), 0.07, `rgba(0,0,0,${aire ? 0.15 : 0.25})`);
  if (z.fase > 0) g.globalAlpha *= 0.45 + Math.sin(t * 30) * 0.2;
  if (d.vago || z.vago) { carro(g, t, z); g.restore(); return; }
  g.translate(0, hov);
  const cam = z.comiendo ? 0 : 1, ph = t * 4.2 * (z.edad !== undefined ? 1 : 1) + z.id * 1.7, ba = (z.cong > 0 || z.at > 0 || z.dorm > 0) ? 0 : 1;
  const mont = d.arm && d.arm.mont && z.arm && z.arm.hp > 0;
  if (mont) montura(g, t, ph);
  // piernas articuladas (muslo, pantorrilla y zapato); la de atras un poco mas oscura
  const lc = ropa === piel ? osc(ropa, 0.3) : osc(ropa, 0.35);
  const seg = (L, w, col) => rect(g, -w / 2, -w * 0.15, w, L + w * 0.3, w * 0.48, col, osc(col, 0.45), 0.014);
  const pierna = (k) => { const fz = ph + (k > 0 ? 0 : Math.PI), a1 = Math.sin(fz) * 0.42 * cam * ba, a2 = Math.max(0, -Math.cos(fz)) * 0.65 * cam * ba, col = k > 0 ? lc : osc(lc, 0.18);
    g.save(); g.translate(k * 0.045, -0.31); g.rotate(-a1); seg(0.16, 0.095, col); g.translate(0, 0.16); g.rotate(a2); seg(0.145, 0.082, col); g.translate(0, 0.145); g.rotate(a1 - a2); rect(g, -0.055, -0.025, 0.17, 0.055, 0.025, '#3a2a1a', '#1a100a', 0.012); g.restore(); };
  if (!mont) { pierna(-1); pierna(1); }
  const bob = Math.abs(Math.cos(ph)) * 0.018 * ba * cam;
  g.translate(0, -bob);
  // brazos: estirados hacia delante; al comer se mueven como zarpazos
  const ar = z.comiendo ? Math.sin(t * 9 + z.id) * 0.28 : Math.sin(ph) * 0.09;
  const manga = mez(ropa, '#000000', 0.08);
  const brazo = (sx, k) => { const col = k ? manga : osc(manga, 0.2), pk = k ? piel : osc(piel, 0.15);
    g.save(); g.translate(sx, -0.6); g.rotate(-1.32 + ar * (k ? -1 : 1)); seg(0.15, 0.085, col); poli(g, [[-0.045, 0.13], [0.045, 0.13], [0.03, 0.17], [0, 0.15], [-0.03, 0.18]], col); g.translate(0, 0.15); g.rotate(0.22 + (z.comiendo ? Math.sin(t * 9 + z.id + k) * 0.25 : 0)); seg(0.14, 0.07, pk); g.translate(0, 0.15);
    circ(g, 0, 0.01, 0.045, pk, osc(pk, 0.45), 0.012); for (let f = -1; f <= 1; f++) linea(g, f * 0.02, 0.03, f * 0.028, 0.08, osc(pk, 0.1), 0.018); g.restore(); };
  brazo(-0.08, 0);
  // torso: camisa con hombros, cuello, dobladillo roto y cinturon
  const tor = g.createLinearGradient(-0.18, 0, 0.18, 0); tor.addColorStop(0, osc(ropa, 0.2)); tor.addColorStop(0.55, mez(ropa, '#ffffff', 0.06)); tor.addColorStop(1, osc(ropa, 0.12));
  poli(g, [[-0.15, -0.28], [-0.12, -0.31], [-0.06, -0.27], [0, -0.31], [0.07, -0.27], [0.12, -0.31], [0.16, -0.28], [0.17, -0.6], [0.1, -0.68], [-0.11, -0.68], [-0.18, -0.6]], tor, osc(ropa, 0.5), 0.018);
  rect(g, -0.16, -0.34, 0.32, 0.045, 0.01, '#3a2a1a'); rect(g, -0.02, -0.345, 0.05, 0.055, 0.01, '#b89a4a');
  poli(g, [[-0.06, -0.68], [0.02, -0.6], [0.08, -0.68]], mez(ropa, '#ffffff', 0.5), osc(ropa, 0.4), 0.012);
  linea(g, -0.12, -0.5, -0.04, -0.44, osc(ropa, 0.35), 0.012);
  ex(g, v.ex, t, ropa, piel);
  // cuello y cabeza: inclinada hacia delante, ojos hundidos, ceja, boca con dientes
  rect(g, -0.035, -0.74, 0.075, 0.08, 0.02, osc(piel, 0.15));
  const hy = -0.82, ca = z.comiendo ? Math.sin(t * 9 + z.id) * 0.06 : Math.sin(ph * 2) * 0.03;
  g.save(); g.translate(0.02, hy); g.rotate(0.12 + ca); g.translate(-0.02, -hy);
  elip(g, -0.12, hy + 0.01, 0.035, 0.05, osc(piel, 0.1), osc(piel, 0.5), 0.012);
  g.beginPath(); g.ellipse(0.02, hy, 0.155, 0.17, 0, 0, TAU); g.fillStyle = esfera(g, 0.05, hy - 0.03, 0.18, piel, osc(piel, 0.35)); g.fill(); g.lineWidth = 0.02; g.strokeStyle = osc(piel, 0.55); g.stroke();
  elip(g, 0.06, hy + 0.11, 0.1, 0.06, osc(piel, 0.08)); // mandibula
  elip(g, -0.06, hy - 0.06, 0.03, 0.02, 'rgba(60,80,40,.35)'); elip(g, 0.1, hy + 0.04, 0.025, 0.018, 'rgba(60,80,40,.3)');
  elip(g, -0.005, hy - 0.025, 0.05, 0.055, 'rgba(40,30,40,.45)'); elip(g, 0.1, hy - 0.025, 0.045, 0.05, 'rgba(40,30,40,.45)');
  elip(g, 0, hy - 0.02, 0.038, 0.042, '#f4f0d8', '#222', 0.008); elip(g, 0.1, hy - 0.02, 0.033, 0.036, '#f4f0d8', '#222', 0.008);
  circ(g, 0.012, hy - 0.014, 0.014, z.br ? '#ff0' : '#3a1010'); circ(g, 0.108, hy - 0.012, 0.011, z.br ? '#ff0' : '#3a1010');
  linea(g, -0.04, hy - 0.08, 0.035, hy - 0.065, osc(piel, 0.6), 0.016); linea(g, 0.075, hy - 0.06, 0.135, hy - 0.075, osc(piel, 0.6), 0.014);
  poli(g, [[0.15, hy - 0.005], [0.18, hy + 0.035], [0.145, hy + 0.04]], osc(piel, 0.12), osc(piel, 0.5), 0.01);
  const bo = z.comiendo ? 0.035 + Math.abs(Math.sin(t * 9 + z.id)) * 0.03 : 0.022;
  elip(g, 0.075, hy + 0.1, 0.06, bo, '#3a1414', '#1a0808', 0.01); for (let q = 0; q < 3; q++) rect(g, 0.035 + q * 0.03, hy + 0.1 - bo, 0.018, 0.022, 0.004, '#efe6c4');
  linea(g, -0.02, hy - 0.16, -0.06, hy - 0.21, osc(piel, 0.6), 0.012); linea(g, 0.03, hy - 0.17, 0.02, hy - 0.22, osc(piel, 0.6), 0.012); linea(g, 0.07, hy - 0.16, 0.1, hy - 0.2, osc(piel, 0.6), 0.012);
  acc(g, v.acc, t, v, hy, piel, ropa, z);
  g.restore();
  brazo(0.1, 1);
  armadura(g, z, d, t, hy);
  if (z.fr > 0 || z.cong > 0) { g.globalAlpha = 0.35; rect(g, -0.25, -1.05, 0.5, 1.05, 0.1, '#bfefff'); g.globalAlpha = 1; }
  if (z.dorm > 0) { g.save(); g.scale(-1, 1); g.fillStyle = '#fff'; g.font = 'bold 0.2px sans-serif'; g.fillText('z', -0.1, -1.05 - (t % 1) * 0.1); g.restore(); }
  if (z.qm > 0) { g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) circ(g, Math.sin(t * 9 + i * 2) * 0.12, -0.5 - ((t * 1.5 + i / 3) % 1) * 0.5, 0.06, 'rgba(255,140,30,0.7)'); g.globalCompositeOperation = 'source-over'; }
  if (z.ve > 0) { circ(g, Math.sin(t * 5) * 0.1, -1.05, 0.05, 'rgba(160,230,60,0.8)'); }
  if (z.br) { g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(0, -0.55, 0.05, 0, -0.55, 0.7); gr.addColorStop(0, 'rgba(120,255,120,0.6)'); gr.addColorStop(1, 'rgba(120,255,120,0)'); circ(g, 0, -0.55, 0.7, gr); g.globalCompositeOperation = 'source-over'; }
  if (z.hit > 0) { g.globalAlpha = 0.5; g.globalCompositeOperation = 'lighter'; rect(g, -0.25, -1.0, 0.5, 1.0, 0.1, '#fff'); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
  g.restore();
}
function ex(g, e, t, ropa, piel) {
  if (e === 'capa') poli(g, [[-0.15, -0.64], [-0.34, -0.1], [0.0, -0.18]], '#7a2a8a', '#3a1048', 0.015);
  else if (e === 'bafle') { rect(g, -0.4, -0.55, 0.2, 0.26, 0.03, '#222', '#ff5ad8', 0.02); circ(g, -0.3, -0.42, 0.06 + Math.abs(Math.sin(t * 8)) * 0.02, '#ff5ad8'); }
  else if (e === 'dinamita') { rect(g, 0.1, -0.55, 0.06, 0.2, 0.01, '#c22'); rect(g, 0.04, -0.5, 0.06, 0.2, 0.01, '#c22'); circ(g, 0.1, -0.58, 0.02 + Math.sin(t * 25) * 0.01, '#ffd94a'); }
  else if (e === 'cañon') rect(g, 0.1, -0.55, 0.3, 0.1, 0.04, '#333', '#111', 0.015);
  else if (e === 'gancho') { g.beginPath(); g.arc(0.22, -0.34, 0.07, -1, 3.2); g.lineWidth = 0.025; g.strokeStyle = '#ccc'; g.stroke(); }
  else if (e === 'arco') { g.beginPath(); g.arc(0.2, -0.6, 0.22, -1.2, 1.2); g.lineWidth = 0.02; g.strokeStyle = '#8a6a3a'; g.stroke(); }
  else if (e === 'reactor') circ(g, 0, -0.5, 0.06 + Math.sin(t * 6) * 0.01, '#ff4aa0', '#fff', 0.01);
  else if (e === 'raices') { for (let i = 0; i < 3; i++) linea(g, -0.1 + i * 0.1, -0.05, -0.1 + i * 0.1 + Math.sin(t * 3 + i) * 0.05, 0.04, '#5a3a1a', 0.03); }
  else if (e === 'dientes') { for (let i = 0; i < 4; i++) poli(g, [[-0.04 + i * 0.05, -0.7], [-0.02 + i * 0.05, -0.64], [0 + i * 0.05, -0.7]], '#fff'); }
  else if (e === 'tren') { rect(g, -0.4, -0.5, 0.4, 0.4, 0.04, '#333', '#111', 0.02); circ(g, -0.36, -0.58, 0.05, '#888'); }
  else if (e === 'hielo') { poli(g, [[-0.2, -0.62], [-0.26, -0.9], [-0.1, -0.66]], '#bfe8ff'); poli(g, [[0.15, -0.64], [0.28, -0.92], [0.22, -0.62]], '#bfe8ff'); }
  else if (e === 'montura') { /* en montura() */ }
}
function acc(g, a, t, v, hy, piel, ropa, z) {
  if (a === 'venda') { for (let i = 0; i < 3; i++) linea(g, -0.15, hy - 0.08 + i * 0.07, 0.19, hy - 0.04 + i * 0.07, '#ece0c0', 0.03); }
  else if (a === 'turbante') { elip(g, 0.02, hy - 0.14, 0.19, 0.1, '#f4eada', '#a89a78', 0.015); circ(g, 0.02, hy - 0.2, 0.03, '#2a6ad8'); }
  else if (a === 'chacal') { poli(g, [[-0.12, hy - 0.12], [-0.08, hy - 0.34], [-0.02, hy - 0.14]], '#2a2a2a'); poli(g, [[0.06, hy - 0.14], [0.14, hy - 0.34], [0.18, hy - 0.1]], '#2a2a2a'); poli(g, [[0.1, hy + 0.02], [0.3, hy + 0.06], [0.1, hy + 0.14]], '#3a3a3a'); }
  else if (a === 'estatua') { rect(g, -0.17, hy - 0.2, 0.38, 0.1, 0.02, '#c8a050'); rect(g, -0.2, hy + 0.04, 0.45, 0.07, 0.02, '#8a5a34'); }
  else if (a === 'corona') { poli(g, [[-0.13, hy - 0.12], [-0.13, hy - 0.3], [-0.06, hy - 0.2], [0.02, hy - 0.34], [0.1, hy - 0.2], [0.17, hy - 0.3], [0.17, hy - 0.12]], '#ffd94a', '#8a6a00', 0.015); circ(g, 0.02, hy - 0.2, 0.025, '#e83a4a'); }
  else if (a === 'pañuelo') { poli(g, [[-0.15, hy - 0.08], [0.19, hy - 0.08], [0.22, hy - 0.2], [-0.14, hy - 0.2]], ropa, osc(ropa, 0.4), 0.012); linea(g, -0.15, hy - 0.1, -0.28, hy - 0.04, ropa, 0.04); }
  else if (a === 'tricornio') { poli(g, [[-0.22, hy - 0.1], [0.02, hy - 0.3], [0.26, hy - 0.1]], '#2a2a3a', '#111', 0.015); circ(g, 0.02, hy - 0.16, 0.025, '#fff'); }
  else if (a === 'sombrero') { elip(g, 0.02, hy - 0.13, 0.27, 0.05, '#7a5a2a', '#3a2a1a', 0.015); rect(g, -0.08, hy - 0.3, 0.2, 0.2, 0.05, '#8a6a3a', '#3a2a1a', 0.015); }
  else if (a === 'piel') { poli(g, [[-0.17, hy - 0.05], [0.2, hy - 0.05], [0.18, hy + 0.1], [-0.17, hy + 0.14]], '#a0a090', '#5a5a50', 0.015); }
  else if (a === 'pico') poli(g, [[0.15, hy], [0.3, hy + 0.05], [0.15, hy + 0.08]], '#ffa01a');
  else if (a === 'yeti') { for (let i = 0; i < 5; i++) circ(g, -0.12 + i * 0.07, hy - 0.14, 0.06, '#f4f8ff'); }
  else if (a === 'colmillos') { poli(g, [[0.12, hy + 0.06], [0.34, hy + 0.2], [0.14, hy + 0.12]], '#fffbe8', '#a89a78', 0.01); }
  else if (a === 'yelmo' || a === 'casco') { g.beginPath(); g.arc(0.02, hy - 0.02, 0.19, Math.PI, 0); g.closePath(); g.fillStyle = a === 'casco' ? '#dfe6f0' : '#9a9aa8'; g.fill(); g.lineWidth = 0.02; g.strokeStyle = '#444'; g.stroke(); if (a === 'casco') elip(g, 0.08, hy - 0.02, 0.1, 0.07, 'rgba(120,200,255,0.5)'); }
  else if (a === 'capucha') { g.beginPath(); g.arc(0.02, hy, 0.2, Math.PI * 0.9, Math.PI * 2.1); g.lineWidth = 0.06; g.strokeStyle = '#3a6a3a'; g.stroke(); }
  else if (a === 'gorromago') { poli(g, [[-0.15, hy - 0.1], [0.02, hy - 0.55], [0.2, hy - 0.1]], '#5a3aa8', '#2a1a58', 0.015); circ(g, 0.02, hy - 0.3, 0.025, '#ffd94a'); }
  else if (a === 'antena') { linea(g, 0.02, hy - 0.15, 0.02, hy - 0.34, '#888', 0.02); circ(g, 0.02, hy - 0.36, 0.035 + Math.abs(Math.sin(t * 4)) * 0.01, '#f33'); }
  else if (a === 'helice') { linea(g, 0.02, hy - 0.16, 0.02, hy - 0.22, '#555', 0.03); elip(g, 0.02, hy - 0.24, 0.3 * Math.abs(Math.cos(t * 30)) + 0.05, 0.02, '#aaa'); }
  else if (a === 'visor') { rect(g, -0.1, hy - 0.06, 0.28, 0.08, 0.03, 'rgba(80,220,255,0.8)', '#145', 0.012); }
  else if (a === 'plumas') { for (let i = 0; i < 4; i++) elip(g, -0.1 + i * 0.1, hy - 0.2, 0.04, 0.12, ['#e83a3a', '#ffd94a', '#2a8ad8', '#4ab84a'][i], null, 0, (i - 1.5) * 0.3); }
  else if (a === 'mascara') { rect(g, -0.1, hy - 0.08, 0.26, 0.2, 0.06, '#c8e84a', '#4a2a7a', 0.02); circ(g, -0.03, hy, 0.03, '#222'); circ(g, 0.09, hy, 0.03, '#222'); }
  else if (a === 'cola') { g.beginPath(); g.moveTo(-0.15, -0.35); g.quadraticCurveTo(-0.4, -0.3 + Math.sin(t * 4) * 0.1, -0.35, -0.6); g.lineWidth = 0.05; g.strokeStyle = piel; g.stroke(); }
  else if (a === 'gorila') { circ(g, 0.02, hy - 0.14, 0.12, '#555'); }
  else if (a === 'liana') { for (let i = 0; i < 3; i++) linea(g, 0.1 + i * 0.05, -0.5, 0.35 + i * 0.05, -0.2 + Math.sin(t * 3 + i) * 0.1, '#4a8a2a', 0.03); }
  else if (a === 'hueso') { rect(g, -0.1, hy - 0.2, 0.26, 0.05, 0.02, '#f0ead0', '#8a8a6a', 0.012); circ(g, -0.1, hy - 0.2, 0.035, '#f0ead0'); circ(g, 0.16, hy - 0.2, 0.035, '#f0ead0'); }
  else if (a === 'dino' || a === 'cuernos' || a === 'alas' || a === 'insecto' || a === 'tentaculo' || a === 'cuello') {
    if (a === 'alas') { const s = Math.sin(t * 12) * 0.3; poli(g, [[-0.1, -0.6], [-0.45, -0.9 - s], [-0.15, -0.4]], mez(ropa, '#fff', 0.1), osc(ropa, 0.4), 0.015); }
    if (a === 'cuernos') { poli(g, [[0.12, hy - 0.05], [0.34, hy - 0.2], [0.18, hy + 0.05]], '#f0e8c0', '#8a8a5a', 0.012); poli(g, [[0.0, hy - 0.1], [0.04, hy - 0.3], [0.1, hy - 0.1]], '#f0e8c0', '#8a8a5a', 0.012); }
    if (a === 'dino') { for (let i = 0; i < 3; i++) poli(g, [[-0.08 + i * 0.1, hy - 0.14], [-0.04 + i * 0.1, hy - 0.26], [0.0 + i * 0.1, hy - 0.14]], ropa); poli(g, [[0.12, hy + 0.0], [0.3, hy + 0.06], [0.12, hy + 0.12]], piel, osc(piel, 0.4), 0.012); }
    if (a === 'tentaculo') { for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-0.1 + i * 0.08, hy + 0.12); g.quadraticCurveTo(-0.2 + i * 0.12, hy + 0.4 + Math.sin(t * 4 + i) * 0.05, -0.15 + i * 0.12, hy + 0.55); g.lineWidth = 0.05; g.strokeStyle = ropa; g.stroke(); } }
    if (a === 'insecto') { const s = Math.sin(t * 20) * 0.1; poli(g, [[-0.05, -0.6], [-0.25, -0.8 - s], [0.05, -0.5]], 'rgba(200,230,255,0.6)'); }
    if (a === 'cuello') { rect(g, 0.05, hy - 0.2, 0.08, 0.3, 0.04, piel, osc(piel, 0.4), 0.012); }
  }
  else if (a === 'neon') { g.globalCompositeOperation = 'lighter'; rect(g, -0.17, -0.66, 0.34, 0.36, 0.05, null, ropa, 0.025); g.globalCompositeOperation = 'source-over'; }
  else if (a === 'auriculares') { g.beginPath(); g.arc(0.02, hy - 0.02, 0.2, Math.PI, 0); g.lineWidth = 0.03; g.strokeStyle = '#222'; g.stroke(); circ(g, -0.18, hy, 0.05, '#ff5ad8'); circ(g, 0.22, hy, 0.05, '#ff5ad8'); }
  else if (a === 'astro') { circ(g, 0.02, hy, 0.21, 'rgba(180,220,255,0.28)', '#e8e8f0', 0.03); }
  else if (a === 'antenas') { linea(g, -0.05, hy - 0.14, -0.1, hy - 0.3, '#3a9a3a', 0.02); linea(g, 0.1, hy - 0.14, 0.16, hy - 0.3, '#3a9a3a', 0.02); circ(g, -0.1, hy - 0.31, 0.03, '#ff0'); circ(g, 0.16, hy - 0.31, 0.03, '#ff0'); }
  else if (a === 'fiesta') { poli(g, [[-0.08, hy - 0.14], [0.06, hy - 0.4], [0.2, hy - 0.14]], '#ffd84a', '#c04a8a', 0.015); circ(g, 0.06, hy - 0.41, 0.03, '#ff4a8a'); }
  else if (a === 'carro') { /* vagoneta */ }
}
function montura(g, t, ph) { rect(g, -0.28, -0.28, 0.6, 0.2, 0.08, '#8a6a4a', '#4a3a2a', 0.02); [-0.2, 0.22].forEach((x, i) => rect(g, x, -0.1 + Math.sin(ph + i * 3) * 0.02, 0.07, 0.18, 0.03, '#6a4a2a')); poli(g, [[0.3, -0.26], [0.45, -0.34], [0.46, -0.2]], '#8a6a4a', '#4a3a2a', 0.015); }
function carro(g, t, z) {
  rect(g, -0.45, -0.5, 0.9, 0.34, 0.05, '#6a6a76', '#2a2a32', 0.03); for (let i = 0; i < 4; i++) rect(g, -0.4 + i * 0.22, -0.5, 0.05, 0.34, 0, 'rgba(0,0,0,0.25)');
  [-0.28, 0.28].forEach((x) => { circ(g, x, -0.1, 0.1, '#333', '#999', 0.03); linea(g, x, -0.1, x + Math.cos(t * 14) * 0.08, -0.1 + Math.sin(t * 14) * 0.08, '#aaa', 0.02); });
  poli(g, [[0.5, -0.45], [0.7, -0.4], [0.5, -0.3]], '#ffd94a'); g.globalCompositeOperation = 'lighter'; circ(g, 0.55, -0.38, 0.2, 'rgba(255,230,120,0.4)'); g.globalCompositeOperation = 'source-over';
}
function armadura(g, z, d, t, hy) {
  const a = z.arm; if (!a || a.hp <= 0 || !a.t || a.mont) return; const f = a.hp / a.hpMax, gr = f < 0.5 ? 0.45 : 1; g.globalAlpha *= 1;
  const rotas = f < 0.5; const col = { venda: '#ece0c0', barril: '#a0702f', chapa: '#9aa8b8', armadura: '#a8a8b8', escudoE: '#4ad8e8', cuerno: '#e8dcb0', casco: '#dfe6f0' }[a.t] || '#aaa';
  if (a.t === 'barril') { rect(g, -0.2, -0.62, 0.4, 0.4, 0.06, col, '#4a2a0a', 0.025); linea(g, -0.2, -0.5, 0.2, -0.5, '#4a2a0a', 0.02); linea(g, -0.2, -0.34, 0.2, -0.34, '#4a2a0a', 0.02); }
  else if (a.t === 'chapa' || a.t === 'armadura') { poli(g, [[-0.19, -0.62], [0.19, -0.62], [0.17, -0.3], [0, -0.22], [-0.17, -0.3]], col, '#445', 0.02); if (d.h && d.h.includes('escudo') || a.frente) { } }
  else if (a.t === 'escudoE') { rect(g, 0.15, -0.9, 0.12, 0.8, 0.05, 'rgba(80,230,255,0.55)', '#9ef', 0.02); }
  else if (a.t === 'cuerno') { poli(g, [[0.1, -0.9], [0.32, -0.7], [0.1, -0.4]], col, '#8a7a4a', 0.02); }
  else if (a.t === 'venda') { }
  if (a.frente && a.t !== 'escudoE' && a.t !== 'cuerno' && a.t !== 'barril') { rect(g, 0.16, -0.62, 0.1, 0.44, 0.04, '#b8c0cc', '#445', 0.02); }
  if (rotas) { linea(g, -0.08, -0.55, 0.05, -0.35, '#222', 0.015); linea(g, 0.05, -0.55, 0.0, -0.42, '#222', 0.015); }
  void gr;
}

/* ---------- imagenes compartidas (rendimiento) ----------
   Las plantas y los zombis iguales comparten una imagen que se repinta unas 20 veces por segundo y se copia en cada cuadro.
   Lo que cambia deprisa (golpe, retroceso al disparar, muerte, jefes) se dibuja siempre en vivo. */
const SPR = new Map(), MAX_SPR = 90; let sprT = -1, sprN = 0;
export function vaciarSprites() { SPR.clear(); }
function sprite(g, key, tam, X0, Y0, W, H, T, cada, pintar) {
  const m = g.getTransform(), esc = Math.max(16, Math.round(Math.hypot(m.a, m.b) * tam / 2) * 2); key += '|' + esc;
  if (T !== sprT) { sprT = T; sprN = 0; }
  let s = SPR.get(key);
  if (s) { SPR.delete(key); SPR.set(key, s); } else {
    if (SPR.size >= MAX_SPR) SPR.delete(SPR.keys().next().value);
    const cv = document.createElement('canvas'); cv.width = Math.ceil(W * esc); cv.height = Math.ceil(H * esc); s = { cv, g: cv.getContext('2d'), t: null }; SPR.set(key, s);
  }
  if (s.t == null || T < s.t || (T - s.t >= cada && (sprN < 5 || T - s.t > cada * 3))) {
    sprN++; s.t = T; const q = s.g; q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, s.cv.width, s.cv.height); q.setTransform(esc, 0, 0, esc, -X0 * esc, -Y0 * esc); pintar(q);
  }
  g.drawImage(s.cv, X0 * tam, Y0 * tam, s.cv.width / esc * tam, s.cv.height / esc * tam);
}
// T: reloj comun; fase: 0 o 1 para que las plantas vecinas no se muevan a la vez
export function plantaRapida(g, id, x, y, tam, T, fase, st) {
  if (!P[id]) return;
  if (st.hit > 0 || (st.dis != null && st.dis < 0.4)) return dibujarPlanta(g, id, x, y, tam, T + fase * 1.7, st);
  const h = st.hp == null || st.hp > 0.66 ? 0.9 : st.hp >= 0.4 ? 0.5 : st.hp >= 0.33 ? 0.36 : 0.2, t2 = tam * (st.gigante ? 1.45 : 1);
  g.save(); g.translate(x, y); g.rotate(Math.sin((T + fase * 1.7) * 2.2 + x * 0.05) * 0.018);
  sprite(g, 'p' + id + h + fase + (st.nv || 1), t2, -0.95, -1.5, 1.9, 1.72, T, 0.05, (q) => dibujarPlanta(q, id, 0, 0, 1, T + fase * 1.7, { hp: h, nv: st.nv, fijo: true }));
  g.restore();
}
export function zombiRapido(g, z, x, y, tam, T, op) {
  const d = Z[z.tipo]; if (!d) return;
  if (z.estado === 'muere' || z.hit > 0 || z.fase > 0 || z.vago || d.vago || d.jefe) return dibujarZombi(g, z, x, y, tam, T + z.tm, op);
  const v = d.vis || {}, e = v.esc || 1, a = z.arm, vuela = z.aire || ((d.h || []).includes('vuelo') && z.x > 2.2), f = z.id % 3;
  const key = 'z' + z.tipo + f + (z.comiendo ? 'c' : '') + (z.cong > 0 ? 'g' : '') + (z.fr > 0 ? 'f' : '') + (z.at > 0 ? 'a' : '') + (z.dorm > 0 ? 'd' : '') + (z.br ? 'b' : '') + (z.qm > 0 ? 'q' : '') + (z.ve > 0 ? 'v' : '') + (vuela ? 'u' : '') + (a && a.hp > 0 ? (a.hp / a.hpMax < 0.5 ? 1 : 2) : 0) + (op.dalt ? 'x' : '');
  g.save(); g.translate(x, y);
  sprite(g, key, tam * e, -1.15, -1.55, 2.3, 1.8, T, 0.042, (q) => dibujarZombi(q, Object.assign({}, z, { id: f }), 0, 0, 1 / e, T, op));
  g.restore();
}

/* ---------- terreno y fondos ---------- */
export function fondoMundo(g, m, w, h, t, reducir) {
  const W = MUNDOS[m]; const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, W.fondo[0]); gr.addColorStop(1, W.fondo[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const r = reducir ? 0 : 1;
  if (W.noche) { for (let i = 0; i < 40; i++) { const x = (i * 97.3) % w, y = (i * 53.7) % (h * 0.6); g.globalAlpha = 0.4 + 0.4 * Math.sin(t * 2 + i); circ2(g, x, y, 1 + (i % 3) * 0.5, '#fff'); } g.globalAlpha = 1; }
  if (m === 4) { g.fillStyle = 'rgba(40,50,60,0.25)'; for (let i = 0; i < 6; i++) g.fillRect(i * w / 6, h * 0.1, w / 12, h * 0.22); }
  if (m === 3 || m === 9) { g.fillStyle = 'rgba(255,255,255,0.7)'; for (let i = 0; i < 26; i++) { const x = ((i * 79 + t * 14 * r) % (w + 20)) - 10, y = ((i * 131 + t * 30 * r) % h); g.fillRect(x, y, 2, 2); } }
  if (m === 7) { g.fillStyle = 'rgba(255,90,20,0.2)'; for (let i = 0; i < 5; i++) { const x = (i + 0.5) * w / 5; g.beginPath(); g.moveTo(x - 40, h * 0.35); g.lineTo(x, h * 0.05 + Math.sin(t + i) * 4 * r); g.lineTo(x + 40, h * 0.35); g.fill(); } }
  if (m === 0 || m === 2) { g.fillStyle = 'rgba(160,100,40,0.18)'; g.beginPath(); g.moveTo(0, h * 0.3); for (let x = 0; x <= w; x += 20) g.lineTo(x, h * 0.28 - Math.sin(x * 0.01) * 14); g.lineTo(w, h * 0.5); g.lineTo(0, h * 0.5); g.fill(); }
  if (m === 5 || m === 8) { g.strokeStyle = 'rgba(100,255,255,0.12)'; g.lineWidth = 1; for (let i = 0; i < 16; i++) { g.beginPath(); g.moveTo(0, i * h / 14 + (t * 8 * r) % 20); g.lineTo(w, i * h / 14 + (t * 8 * r) % 20); g.stroke(); } }
  if (m === 9) { circ2(g, w * 0.8, h * 0.18, h * 0.08, '#4a7ad8'); circ2(g, w * 0.8, h * 0.18, h * 0.065, '#6ad8a0'); }
}
function circ2(g, x, y, r, f) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = f; g.fill(); }
const SUELO = [['#e8c874', '#dcb862'], ['#4aa8c8', '#3a98b8'], ['#d89a58', '#c88a48'], ['#e6f2fa', '#d0e4f2'], ['#8aa87a', '#7a9868'], ['#3a4a6a', '#34425e'], ['#5ab84a', '#4aa83a'], ['#b8884a', '#a87a3e'], ['#3a1a5a', '#2e144a'], ['#8a8a9a', '#7a7a8a']];
export function dibujarCasilla(g, m, r, c, x, y, w, h, cel, t, op = {}) {
  const S = SUELO[m] || SUELO[0]; const agua = cel && cel.ter === 'agua';
  if (!op.sinBase) { g.fillStyle = (r + c) % 2 ? S[0] : S[1]; g.fillRect(x, y, w + 0.5, h + 0.5); }
  if (!cel) return; const ter = cel.ter, cx = x + w / 2, cy = y + h / 2;
  if (ter === 'agua') { const gr = g.createLinearGradient(x, y, x, y + h); gr.addColorStop(0, '#5ad0f0'); gr.addColorStop(1, '#2a8ad0'); g.fillStyle = gr; g.fillRect(x, y, w + 0.5, h + 0.5); g.strokeStyle = 'rgba(255,255,255,0.4)'; g.lineWidth = 1.2; for (let i = 0; i < 2; i++) { g.beginPath(); for (let k = 0; k <= 6; k++) { const px = x + k * w / 6, py = y + h * (0.35 + i * 0.3) + Math.sin(t * 2 + k + c + i) * h * 0.04; k ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); } }
  else if (ter === 'tumba') { const f = cel.th != null ? cel.th / 100 : 1; g.save(); g.translate(cx, y + h * 0.92); g.scale(w, w); poli(g, [[-0.24, 0], [-0.26, -0.55], [-0.12, -0.78], [0.12, -0.78], [0.26, -0.55], [0.24, 0]], '#9a9a9a', '#444', 0.03); linea(g, 0, -0.62, 0, -0.38, '#555', 0.04); linea(g, -0.08, -0.52, 0.08, -0.52, '#555', 0.04); if (f < 0.7) linea(g, -0.12, -0.7, 0.05, -0.2, '#222', 0.02); if (cel.tt != null && cel.tt < 5) { g.globalCompositeOperation = 'lighter'; circ(g, 0, -0.1, 0.3, 'rgba(120,255,160,0.35)'); g.globalCompositeOperation = 'source-over'; } g.restore(); }
  else if (ter === 'riel') { g.fillStyle = 'rgba(70,45,20,0.45)'; for (let i = 0; i < 5; i++) g.fillRect(x + i * w / 5 + w * 0.05, y + h * 0.32, w * 0.1, h * 0.42); g.fillStyle = '#8a8a96'; g.fillRect(x, y + h * 0.4, w + 0.5, h * 0.05); g.fillRect(x, y + h * 0.62, w + 0.5, h * 0.05); }
  else if (ter === 'hielo') { g.fillStyle = 'rgba(210,240,255,0.65)'; g.fillRect(x, y, w, h); g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x + w * 0.2, y + h * 0.3); g.lineTo(x + w * 0.5, y + h * 0.55); g.lineTo(x + w * 0.8, y + h * 0.4); g.stroke(); }
  else if (ter === 'almena') { g.save(); g.translate(x, y + h); g.scale(w, w); rect(g, 0.08, -0.22, 0.84, 0.2, 0.02, '#9a9aa8', '#444', 0.02); for (let i = 0; i < 3; i++) rect(g, 0.1 + i * 0.28, -0.4, 0.2, 0.2, 0.01, '#a8a8b8', '#444', 0.02); g.restore(); }
  else if (ter === 'portal') { const col = (cel.par && (cel.par[0] + cel.par[1]) % 2) ? '#ff7ad8' : '#5ae8ff'; g.save(); g.translate(cx, cy); for (let i = 0; i < 4; i++) { g.rotate(t * (1 + i * 0.3)); g.strokeStyle = col; g.globalAlpha = 0.8 - i * 0.15; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 0, w * (0.4 - i * 0.07), h * (0.24 - i * 0.04), 0, 0, TAU); g.stroke(); } g.globalAlpha = 1; g.restore(); }
  else if (ter === 'lava') { const f = cel.fase % 9, calor = f > 5.5 ? Math.min(1, (f - 5.5) / 2) : 0; rect(g, x + 1, y + 1, w - 2, h - 2, w * 0.18, '#3a1c10', '#1a0a04', 1.5); const gr = g.createRadialGradient(cx, cy, w * 0.05, cx, cy, w * 0.42); gr.addColorStop(0, `rgb(255,${200 + calor * 55},${80 + calor * 120})`); gr.addColorStop(0.6, `rgb(${230 + calor * 25},${90 + calor * 80},20)`); gr.addColorStop(1, '#8a2a08'); rect(g, x + w * 0.1, y + h * 0.1, w * 0.8, h * 0.8, w * 0.22, gr); g.fillStyle = 'rgba(40,14,6,.55)'; [[0.3, 0.32, 0.1], [0.66, 0.6, 0.08], [0.38, 0.7, 0.06]].forEach(([a, b, r2]) => { g.beginPath(); g.ellipse(x + w * a, y + h * b, w * r2, h * r2 * 0.7, 0.4, 0, TAU); g.fill(); }); for (let i = 0; i < 2; i++) { const k = (t * 0.7 + i * 0.5 + c * 0.3) % 1; g.globalAlpha = 1 - k; circ2(g, x + w * (0.35 + i * 0.3), y + h * (0.55 - k * 0.2), w * 0.04 * (1 + k), '#ffd27a'); } g.globalAlpha = 1; if (calor > 0.2) { g.globalCompositeOperation = 'lighter'; circ2(g, cx, cy, w * 0.5 * calor, 'rgba(255,160,40,0.5)'); g.globalCompositeOperation = 'source-over'; } }
  else if (ter === 'pista') { g.fillStyle = 'rgba(60,70,100,0.6)'; g.fillRect(x, y + h * 0.1, w + 0.5, h * 0.8); g.fillStyle = '#ffd94a'; for (let i = 0; i < 3; i++) g.fillRect(x + w * 0.12 + i * w * 0.3, y + h * 0.47, w * 0.18, h * 0.06); }
  if (cel.osc > 0) { g.fillStyle = `rgba(10,0,30,${Math.min(0.7, cel.osc)})`; g.fillRect(x, y, w, h); }
  void agua; void op;
}
export function dibujarOrbe(g, o, x, y, tam, t) {
  g.save(); g.translate(x, y); const pul = 1 + Math.sin(t * 6 + o.id) * 0.06; g.scale(tam * pul, tam * pul);
  if (o.k === 'ch') {
    // chispa solar: halo, dos coronas de rayos que giran en sentidos opuestos y nucleo con brillo
    g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(0, 0, 0.05, 0, 0, 0.62); gr.addColorStop(0, 'rgba(255,240,150,.75)'); gr.addColorStop(0.5, 'rgba(255,200,60,.28)'); gr.addColorStop(1, 'rgba(255,190,40,0)'); circ(g, 0, 0, 0.62, gr); g.globalCompositeOperation = 'source-over';
    for (let k = 0; k < 2; k++) { g.save(); g.rotate((k ? -1 : 1) * t * (k ? 0.9 : 0.6) + k * 0.2); g.fillStyle = k ? '#ffe35a' : '#ffb21e'; g.beginPath(); const n = k ? 10 : 12, R1 = k ? 0.4 : 0.47; for (let i = 0; i < n; i++) { const a = i / n * TAU, b = a + TAU / n / 2; g.moveTo(Math.cos(a - 0.12) * 0.24, Math.sin(a - 0.12) * 0.24); g.lineTo(Math.cos(a) * R1, Math.sin(a) * R1); g.lineTo(Math.cos(a + 0.12) * 0.24, Math.sin(a + 0.12) * 0.24); void b; } g.fill(); g.restore(); }
    circ(g, 0, 0, 0.27, esfera(g, 0, 0, 0.27, '#fffbe0', '#ffb81a'), '#d98a00', 0.025); elip(g, -0.08, -0.1, 0.09, 0.05, 'rgba(255,255,255,.8)', null, 0, -0.6);
  }
  else if (o.k === 'mon') { circ(g, 0, 0, 0.22, esfera(g, 0, 0, 0.22, '#ffe070', '#c88a10'), '#7a5a00', 0.03); g.fillStyle = '#7a5a00'; g.font = 'bold 0.26px sans-serif'; g.textAlign = 'center'; g.fillText('$', 0, 0.09); }
  else if (o.k === 'gema') { poli(g, [[0, -0.28], [0.24, -0.04], [0, 0.28], [-0.24, -0.04]], esfera(g, 0, 0, 0.3, '#9aeaff', '#2a7ad8'), '#145', 0.03); linea(g, -0.24, -0.04, 0.24, -0.04, 'rgba(255,255,255,0.6)', 0.02); }
  else if (o.k === 'verde') { g.globalCompositeOperation = 'lighter'; circ(g, 0, 0, 0.6, 'rgba(100,255,120,0.35)'); g.globalCompositeOperation = 'source-over'; poli(g, [[0, -0.3], [0.09, -0.09], [0.3, 0], [0.09, 0.09], [0, 0.3], [-0.09, 0.09], [-0.3, 0], [-0.09, -0.09]], esfera(g, 0, 0, 0.3, '#caffc0', '#2ad84a'), '#0a6a1a', 0.03); }
  g.restore();
}
export function iconoCanvasPlanta(cv, id, t) { const g = cv.getContext('2d'), w = cv.width; g.clearRect(0, 0, w, cv.height); dibujarPlanta(g, id, w / 2, cv.height * 0.93, w * 0.86, t || 0, { hp: 1 }); }
export function iconoCanvasZombi(cv, tipo, t) { const g = cv.getContext('2d'), w = cv.width, d = Z[tipo]; g.clearRect(0, 0, w, cv.height); const e = (d.vis && d.vis.esc) || 1; dibujarZombi(g, { tipo, id: 1, hp: 1, hpMax: 1, arm: d.arm ? { hp: 1, hpMax: 1, t: d.arm.t, metal: !!d.arm.metal, mont: !!d.arm.mont, frente: !!d.arm.frente } : null, estado: 'anda', x: 5, edad: 0 }, w / 2, cv.height * 0.95, w * 0.8 / Math.max(1, e * 0.9), t || 0, { escala: 1 }); }

/* ---------- campo de batalla: escena fija por mundo ----------
   Cielo, paisaje lejano, suelo y casillas con textura se pintan UNA vez en una imagen (por tamaño y mundo);
   cada cuadro solo se copia y encima van las partes animadas (nubes, estrellas, nieve, brillo del volcan). */
const ESC = [
  { cielo: ['#6fbcea', '#fbe2a8'], tierra: ['#e2bf78', '#c99a52'], cas: ['#efd28c', '#e0bd6e'], marco: '#a9773c', det: 'arena', lejos: 'piramides', sol: 1 },
  { cielo: ['#4fb0ea', '#c4ecfb'], tierra: ['#a8743e', '#7a5028'], cas: ['#c9945a', '#b9844c'], marco: '#6a4220', det: 'tablas', lejos: 'mar', sol: 1 },
  { cielo: ['#f39a58', '#ffe3a6'], tierra: ['#d9a062', '#b87a40'], cas: ['#e2aa6a', '#d39a5a'], marco: '#8a4f24', det: 'grietas', lejos: 'mesetas', sol: 1 },
  { cielo: ['#9fd2f4', '#eef8ff'], tierra: ['#e4f0f8', '#c4dcec'], cas: ['#f4f9fd', '#e2eef8'], marco: '#7aa2c2', det: 'nieve', lejos: 'montes' },
  { cielo: ['#86b4d8', '#e2ead2'], tierra: ['#76a852', '#5a8a3c'], cas: ['#80bc5c', '#70ac4e'], marco: '#6e6a62', det: 'hierba', lejos: 'castillo' },
  { cielo: ['#08122c', '#26446e'], tierra: ['#2a3850', '#1a2638'], cas: ['#3c4c66', '#34435c'], marco: '#5ad8e8', det: 'panel', lejos: 'ciudad', noche: 1 },
  { cielo: ['#86ceA0', '#dcf2c4'], tierra: ['#4a9a3e', '#2f7430'], cas: ['#5eba4c', '#50aa40'], marco: '#4a6a2a', det: 'hierba', lejos: 'selva' },
  { cielo: ['#e6845a', '#f8d4a2'], tierra: ['#a8784a', '#7a5432'], cas: ['#bc8c5a', '#ac7c4c'], marco: '#5a3a22', det: 'piedras', lejos: 'volcan', sol: 1 },
  { cielo: ['#10042a', '#3c0c5e'], tierra: ['#24123a', '#180a2a'], cas: ['#2c1844', '#24133a'], marco: '#ff5ad8', det: 'neon', lejos: 'neon', noche: 1 },
  { cielo: ['#04040e', '#16163a'], tierra: ['#8a8a98', '#6a6a7a'], cas: ['#a2a2b0', '#9292a2'], marco: '#5a5a6e', det: 'crater', lejos: 'tierra', noche: 1 },
];
const ESCENA = { clave: '', can: null };
function azar(sem) { let x = sem | 0 || 1; return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return ((x >>> 0) % 10000) / 10000; }; }
export function escenaCampo(m, W, H, L, pr, celdas) {
  const ter = celdas ? celdas.map((c) => (c && (c.ter === 'riel' || c.ter === 'almena' || c.ter === 'pista') ? c.ter[0] : '.')).join('') : '';
  const clave = [m, W, H, pr, L.ox, L.oy, L.t, ter].join('|');
  if (ESCENA.clave === clave && ESCENA.can) return ESCENA.can;
  const can = ESCENA.can || document.createElement('canvas'); can.width = Math.max(1, Math.round(W * pr)); can.height = Math.max(1, Math.round(H * pr));
  const g = can.getContext('2d'); g.setTransform(pr, 0, 0, pr, 0, 0); pintarEscena(g, m, W, H, L, celdas); ESCENA.clave = clave; ESCENA.can = can; return can;
}
function pintarEscena(g, m, W, H, L, celdas) {
  const E = ESC[m] || ESC[0], t = L.t, R = azar(m * 977 + 13), FIL = Math.round(L.h / t), COL = Math.round(L.w / t);
  const hor = Math.max(t * 0.9, L.oy - t * 0.55);
  // cielo
  let gr = g.createLinearGradient(0, 0, 0, hor); gr.addColorStop(0, E.cielo[0]); gr.addColorStop(1, E.cielo[1]); g.fillStyle = gr; g.fillRect(0, 0, W, hor + 2);
  if (E.noche) { for (let i = 0; i < 90; i++) { const r = R(); g.globalAlpha = 0.3 + R() * 0.6; circ2(g, R() * W, R() * hor * 0.95, r < 0.9 ? 0.6 + R() * 0.8 : 1.6, '#fff'); } g.globalAlpha = 1; }
  if (E.sol) { const sx = W * 0.78, sy = Math.min(hor * 0.4, t * 1.1); gr = g.createRadialGradient(sx, sy, 0, sx, sy, t * 1.6); gr.addColorStop(0, 'rgba(255,250,215,.95)'); gr.addColorStop(0.25, 'rgba(255,236,160,.55)'); gr.addColorStop(1, 'rgba(255,230,150,0)'); g.fillStyle = gr; g.fillRect(sx - t * 1.6, sy - t * 1.6, t * 3.2, t * 3.2); circ2(g, sx, sy, t * 0.32, '#fff6d2'); }
  lejano(g, E.lejos, W, hor, t, R);
  // suelo
  gr = g.createLinearGradient(0, hor, 0, H); gr.addColorStop(0, E.tierra[0]); gr.addColorStop(1, E.tierra[1]); g.fillStyle = gr; g.fillRect(0, hor, W, H - hor);
  g.fillStyle = 'rgba(0,0,0,.07)'; for (let i = 0; i < W * (H - hor) / 900; i++) { const x = R() * W, y = hor + R() * (H - hor); g.fillRect(x, y, 1 + R() * 2.5, 1 + R() * 1.5); }
  g.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < W * (H - hor) / 1400; i++) g.fillRect(R() * W, hor + R() * (H - hor), 1.5, 1.5);
  // borde del horizonte suave
  gr = g.createLinearGradient(0, hor - 2, 0, hor + t * 0.4); gr.addColorStop(0, 'rgba(0,0,0,.18)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, hor - 2, W, t * 0.4 + 2);
  // marco y sombra del tablero
  const bx = L.ox - t * 0.06, by = L.oy - t * 0.06, bw = L.w + t * 0.12, bh = L.h + t * 0.12;
  g.save(); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = t * 0.35; g.shadowOffsetY = t * 0.1; g.fillStyle = E.marco; g.beginPath(); g.roundRect ? g.roundRect(bx, by, bw, bh, t * 0.12) : g.rect(bx, by, bw, bh); g.fill(); g.restore();
  g.strokeStyle = clar(E.marco, 0.35); g.lineWidth = Math.max(1, t * 0.03); g.beginPath(); g.roundRect ? g.roundRect(bx + 1, by + 1, bw - 2, bh - 2, t * 0.1) : g.rect(bx + 1, by + 1, bw - 2, bh - 2); g.stroke();
  // casillas
  for (let r = 0; r < FIL; r++) for (let c = 0; c < COL; c++) {
    const x = L.ox + c * t, y = L.oy + r * t, base = E.cas[(r + c) % 2], cel = celdas && celdas[r * COL + c];
    gr = g.createLinearGradient(x, y, x + t, y + t); gr.addColorStop(0, clar(base, 0.1)); gr.addColorStop(1, osc(base, 0.06)); g.fillStyle = gr; g.fillRect(x, y, t + 0.5, t + 0.5);
    if (!(cel && (cel.ter === 'riel' || cel.ter === 'pista'))) detalle(g, E.det, x, y, t, R, base);
  }
  // sombreado interior: los bordes del cesped un poco mas oscuros
  g.save(); g.beginPath(); g.rect(L.ox, L.oy, L.w, L.h); g.clip(); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = t * 0.25; g.lineWidth = t * 0.2; g.strokeStyle = 'rgba(0,0,0,.4)'; g.strokeRect(L.ox - t * 0.1, L.oy - t * 0.1, L.w + t * 0.2, L.h + t * 0.2); g.restore();
  // adornos fuera del tablero
  for (let i = 0; i < 26; i++) {
    const x = R() * W, y = hor + t * 0.2 + R() * (H - hor); if (x > L.ox - t * 0.6 && x < L.ox + L.w + t * 0.3 && y > L.oy - t * 0.4 && y < L.oy + L.h + t * 0.5) continue;
    adorno(g, E.det, x, y, t * (0.5 + R() * 0.5), R);
  }
  // vineta suave
  gr = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.28)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
}
function lejano(g, k, W, hor, t, R) {
  const capa = (col, alt, rug, sem) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, hor + 1); for (let x = 0; x <= W + 20; x += 20) g.lineTo(x, hor - alt - Math.sin(x * 0.011 + sem) * rug - Math.sin(x * 0.027 + sem * 2) * rug * 0.5); g.lineTo(W, hor + 1); g.closePath(); g.fill(); };
  if (k === 'piramides') { capa('rgba(214,168,96,.55)', t * 0.25, t * 0.12, 1); [[0.12, 1.3], [0.27, 0.9], [0.58, 1.6], [0.9, 1.0]].forEach(([fx, s]) => { const x = W * fx, b = t * s; poli(g, [[x - b, hor], [x, hor - b * 0.95], [x + b, hor]], '#d7a862'); poli(g, [[x, hor - b * 0.95], [x + b, hor], [x + b * 0.15, hor]], 'rgba(120,70,20,.28)'); }); poli(g, [[W * 0.42 - t * 0.08, hor], [W * 0.42 - t * 0.05, hor - t * 1.3], [W * 0.42, hor - t * 1.42], [W * 0.42 + t * 0.05, hor - t * 1.3], [W * 0.42 + t * 0.08, hor]], '#c99550'); capa('#dcb36c', t * 0.08, t * 0.05, 4); }
  else if (k === 'mar') { const gr = g.createLinearGradient(0, hor - t * 0.5, 0, hor); gr.addColorStop(0, '#3a9ad0'); gr.addColorStop(1, '#2a7ab0'); g.fillStyle = gr; g.fillRect(0, hor - t * 0.5, W, t * 0.5 + 1); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; for (let i = 0; i < 30; i++) { const x = R() * W, y = hor - R() * t * 0.45; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6 + R() * 10, y); g.stroke(); } const ix = W * 0.2; elip(g, ix, hor - t * 0.5, t * 1.1, t * 0.28, '#4a8a3a'); palmera(g, ix + t * 0.1, hor - t * 0.62, t * 0.75); palmera(g, ix - t * 0.4, hor - t * 0.6, t * 0.55); const sx = W * 0.72, sy = hor - t * 0.55; poli(g, [[sx - t * 0.6, sy], [sx + t * 0.6, sy], [sx + t * 0.45, sy + t * 0.18], [sx - t * 0.45, sy + t * 0.18]], '#5a3a1a'); linea(g, sx, sy, sx, sy - t * 0.9, '#3a2a10', t * 0.04); poli(g, [[sx + 0.02, sy - t * 0.85], [sx + t * 0.45, sy - t * 0.35], [sx + 0.02, sy - t * 0.3]], '#efe6d0'); }
  else if (k === 'mesetas') { capa('rgba(200,110,60,.45)', t * 0.35, t * 0.1, 2); [[0.15, 1.6, 0.7], [0.55, 2.2, 0.9], [0.86, 1.3, 0.6]].forEach(([fx, a, h]) => { const x = W * fx; poli(g, [[x - t * a, hor], [x - t * a * 0.7, hor - t * h], [x + t * a * 0.7, hor - t * h], [x + t * a, hor]], '#c0663a'); g.fillStyle = 'rgba(90,30,10,.25)'; g.fillRect(x - t * a * 0.7, hor - t * h * 0.6, t * a * 1.4, t * 0.06); }); for (let i = 0; i < 4; i++) cactus(g, W * (0.08 + i * 0.27 + R() * 0.05), hor + 2, t * 0.5, '#4f8a3a'); }
  else if (k === 'montes') { [[0.2, 1.8], [0.5, 2.5], [0.82, 1.7]].forEach(([fx, a]) => { const x = W * fx, b = t * a; poli(g, [[x - b, hor], [x, hor - b * 0.8], [x + b, hor]], '#a8c6de'); poli(g, [[x - b * 0.28, hor - b * 0.58], [x, hor - b * 0.8], [x + b * 0.28, hor - b * 0.58], [x + b * 0.1, hor - b * 0.52], [x - b * 0.08, hor - b * 0.6]], '#fff'); }); capa('#d6e8f4', t * 0.12, t * 0.06, 3); }
  else if (k === 'castillo') { capa('rgba(110,150,90,.6)', t * 0.3, t * 0.15, 1); const x = W * 0.62, b = hor - t * 0.15, cw = t * 2.2; g.fillStyle = '#8e95a2'; g.fillRect(x - cw / 2, b - t * 0.9, cw, t * 0.9); [[-1.25, 1.5], [1.05, 1.5], [-0.15, 2.0]].forEach(([dx, hh]) => { const tx = x + dx * t * 0.9; g.fillStyle = '#7e8592'; g.fillRect(tx - t * 0.22, b - t * hh, t * 0.44, t * hh); poli(g, [[tx - t * 0.3, b - t * hh], [tx, b - t * (hh + 0.5)], [tx + t * 0.3, b - t * hh]], '#7a3a4a'); }); for (let i = 0; i < 8; i++) { g.fillStyle = '#8e95a2'; g.fillRect(x - cw / 2 + i * cw / 8, b - t * 1.02, cw / 16, t * 0.14); } g.fillStyle = '#3a3a48'; g.beginPath(); g.arc(x, b, t * 0.25, Math.PI, TAU); g.fill(); capa('#6c9c4e', t * 0.06, t * 0.05, 5); }
  else if (k === 'ciudad') { for (let i = 0; i < 16; i++) { const w = t * (0.3 + R() * 0.5), h = t * (0.6 + R() * 1.8), x = (i / 16) * W + R() * 10; g.fillStyle = i % 2 ? '#14244a' : '#1a2e58'; g.fillRect(x, hor - h, w, h); g.fillStyle = 'rgba(120,240,255,.55)'; for (let k2 = 0; k2 < h / 9; k2++) if (R() < 0.45) g.fillRect(x + 3 + R() * (w - 6), hor - h + 4 + k2 * 9, 2, 3); } g.strokeStyle = 'rgba(90,216,232,.6)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, hor - 1); g.lineTo(W, hor - 1); g.stroke(); }
  else if (k === 'selva') { capa('#5aa860', t * 0.9, t * 0.3, 1); capa('#3f8a46', t * 0.5, t * 0.25, 3); for (let i = 0; i < 6; i++) palmera(g, W * (0.05 + i * 0.18 + R() * 0.05), hor + 2, t * (0.9 + R() * 0.5)); capa('#2f7430', t * 0.12, t * 0.1, 6); }
  else if (k === 'volcan') { const x = W * 0.66, b = t * 2.3; poli(g, [[x - b, hor], [x - t * 0.35, hor - b * 0.75], [x + t * 0.35, hor - b * 0.75], [x + b, hor]], '#6a3a2a'); poli(g, [[x - t * 0.35, hor - b * 0.75], [x - t * 0.12, hor - b * 0.55], [x + t * 0.05, hor - b * 0.7], [x + t * 0.2, hor - b * 0.5], [x + t * 0.35, hor - b * 0.75]], '#ff6a1a'); capa('rgba(120,70,40,.7)', t * 0.25, t * 0.1, 2); for (let i = 0; i < 5; i++) helecho(g, W * (0.06 + i * 0.22), hor + 2, t * 0.6); }
  else if (k === 'neon') { for (let i = 0; i < 14; i++) { const w = t * (0.4 + R() * 0.5), h = t * (0.5 + R() * 1.5), x = (i / 14) * W + R() * 8; g.fillStyle = '#1c0838'; g.fillRect(x, hor - h, w, h); g.strokeStyle = i % 2 ? 'rgba(255,90,216,.8)' : 'rgba(90,232,255,.8)'; g.lineWidth = 1.5; g.strokeRect(x + 0.5, hor - h + 0.5, w - 1, h); } const gr = g.createLinearGradient(0, hor - t * 0.6, 0, hor); gr.addColorStop(0, 'rgba(255,90,216,0)'); gr.addColorStop(1, 'rgba(255,90,216,.35)'); g.fillStyle = gr; g.fillRect(0, hor - t * 0.6, W, t * 0.6); }
  else if (k === 'tierra') { const x = W * 0.8, y = Math.min(hor * 0.45, t * 1.3), r = t * 0.6; const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r); gr.addColorStop(0, '#8ad0ff'); gr.addColorStop(1, '#1a4a9a'); circ2(g, x, y, r, gr); g.fillStyle = '#4aaa5a'; g.beginPath(); g.ellipse(x - r * 0.25, y - r * 0.1, r * 0.3, r * 0.4, 0.5, 0, TAU); g.fill(); g.beginPath(); g.ellipse(x + r * 0.35, y + r * 0.3, r * 0.2, r * 0.25, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(0,0,20,.45)'; g.beginPath(); g.arc(x, y, r, -1.2, 1.9); g.fill(); capa('#7a7a8a', t * 0.3, t * 0.12, 2); }
}
function cactus(g, x, y, s, col) { g.save(); g.translate(x, y); g.scale(s, s); rect(g, -0.08, -0.9, 0.16, 0.9, 0.08, col); rect(g, -0.32, -0.62, 0.12, 0.34, 0.06, col); rect(g, -0.32, -0.34, 0.3, 0.1, 0.05, col); rect(g, 0.2, -0.72, 0.12, 0.3, 0.06, col); rect(g, 0.04, -0.48, 0.28, 0.1, 0.05, col); g.restore(); }
function palmera(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(-0.03, 0); g.quadraticCurveTo(0.08, -0.6, 0.02, -1.1); g.lineWidth = 0.07; g.strokeStyle = '#5a4a2a'; g.stroke(); for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.55; g.save(); g.translate(0.02, -1.1); g.rotate(a + Math.PI / 2); elip(g, 0, -0.28, 0.07, 0.3, '#2f7a34'); g.restore(); } g.restore(); }
function helecho(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); for (let i = -2; i <= 2; i++) { g.save(); g.rotate(i * 0.35); elip(g, 0, -0.45, 0.08, 0.45, '#4a6a2a'); g.restore(); } g.restore(); }
function detalle(g, k, x, y, t, R, base) {
  if (k === 'arena') { g.strokeStyle = osc(base, 0.12); g.lineWidth = Math.max(1, t * 0.018); for (let i = 0; i < 2; i++) { const yy = y + t * (0.3 + i * 0.35 + R() * 0.1); g.beginPath(); g.moveTo(x + t * 0.12, yy); g.quadraticCurveTo(x + t * 0.5, yy - t * 0.08, x + t * 0.88, yy); g.stroke(); } }
  else if (k === 'tablas') { g.strokeStyle = osc(base, 0.3); g.lineWidth = Math.max(1, t * 0.02); for (let i = 1; i < 3; i++) { g.beginPath(); g.moveTo(x, y + i * t / 3); g.lineTo(x + t, y + i * t / 3); g.stroke(); } g.fillStyle = osc(base, 0.45); for (let i = 0; i < 3; i++) { const yy = y + (i + 0.5) * t / 3; g.fillRect(x + t * 0.06, yy - 1, 2, 2); g.fillRect(x + t * 0.9, yy - 1, 2, 2); } g.strokeStyle = 'rgba(80,40,10,.18)'; g.beginPath(); g.moveTo(x + t * (0.2 + R() * 0.3), y + t * 0.1); g.lineTo(x + t * (0.5 + R() * 0.3), y + t * 0.24); g.stroke(); }
  else if (k === 'grietas') { g.strokeStyle = osc(base, 0.22); g.lineWidth = Math.max(1, t * 0.015); g.beginPath(); let px = x + t * (0.2 + R() * 0.6), py = y + t * 0.15; g.moveTo(px, py); for (let i = 0; i < 3; i++) { px += (R() - 0.5) * t * 0.3; py += t * 0.22; g.lineTo(px, py); } g.stroke(); }
  else if (k === 'nieve') { g.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 3; i++) { const px = x + R() * t, py = y + R() * t; g.fillRect(px - 2, py - 0.5, 4, 1); g.fillRect(px - 0.5, py - 2, 1, 4); } g.fillStyle = 'rgba(140,180,210,.18)'; g.beginPath(); g.ellipse(x + t * 0.5, y + t * 0.75, t * 0.3, t * 0.07, 0, 0, TAU); g.fill(); }
  else if (k === 'hierba') { g.strokeStyle = osc(base, 0.18); g.lineWidth = Math.max(1, t * 0.018); g.lineCap = 'round'; for (let i = 0; i < 7; i++) { const px = x + t * (0.08 + R() * 0.84), py = y + t * (0.2 + R() * 0.75); g.beginPath(); g.moveTo(px, py); g.lineTo(px + (R() - 0.5) * t * 0.06, py - t * (0.06 + R() * 0.06)); g.stroke(); } if (R() < 0.12) { circ2(g, x + t * (0.2 + R() * 0.6), y + t * (0.2 + R() * 0.6), t * 0.03, R() < 0.5 ? '#fff6a0' : '#ffd0e8'); } }
  else if (k === 'panel') { g.strokeStyle = 'rgba(90,216,232,.35)'; g.lineWidth = 1; g.strokeRect(x + t * 0.06, y + t * 0.06, t * 0.88, t * 0.88); g.fillStyle = 'rgba(200,230,255,.35)'; [[0.12, 0.12], [0.88, 0.12], [0.12, 0.88], [0.88, 0.88]].forEach(([a, b]) => g.fillRect(x + t * a - 1, y + t * b - 1, 2, 2)); }
  else if (k === 'piedras') { for (let i = 0; i < 2; i++) { const px = x + t * (0.15 + R() * 0.7), py = y + t * (0.2 + R() * 0.65), r = t * (0.03 + R() * 0.04); elip(g, px, py, r * 1.3, r, osc(base, 0.25)); elip(g, px - r * 0.3, py - r * 0.3, r * 0.5, r * 0.3, clar(base, 0.2)); } }
  else if (k === 'neon') { g.strokeStyle = 'rgba(255,90,216,.25)'; g.lineWidth = 1; g.strokeRect(x + 1.5, y + 1.5, t - 3, t - 3); g.strokeStyle = 'rgba(90,232,255,.15)'; g.beginPath(); g.moveTo(x + t * 0.5, y + t * 0.2); g.lineTo(x + t * 0.5, y + t * 0.8); g.moveTo(x + t * 0.2, y + t * 0.5); g.lineTo(x + t * 0.8, y + t * 0.5); g.stroke(); }
  else if (k === 'crater') { if (R() < 0.55) { const px = x + t * (0.25 + R() * 0.5), py = y + t * (0.3 + R() * 0.45), r = t * (0.08 + R() * 0.1); elip(g, px, py, r, r * 0.6, osc(base, 0.18)); g.strokeStyle = clar(base, 0.25); g.lineWidth = Math.max(1, t * 0.015); g.beginPath(); g.ellipse(px, py + 0.5, r, r * 0.6, 0, 0.1, Math.PI - 0.1); g.stroke(); } }
}
function adorno(g, k, x, y, s, R) {
  if (k === 'arena') { elip(g, x, y, s * 0.18, s * 0.08, '#b98a4a'); elip(g, x - s * 0.04, y - s * 0.03, s * 0.08, s * 0.03, '#e8c890'); }
  else if (k === 'tablas') { rect(g, x - s * 0.2, y - s * 0.3, s * 0.4, s * 0.3, s * 0.03, '#8a5a2a', '#4a2a10', 1); linea(g, x - s * 0.2, y - s * 0.15, x + s * 0.2, y - s * 0.15, '#4a2a10', 1); }
  else if (k === 'grietas') { cactus(g, x, y, s * 0.45, '#5a9a42'); }
  else if (k === 'nieve') { elip(g, x, y, s * 0.25, s * 0.1, '#ffffff'); elip(g, x + s * 0.12, y - s * 0.04, s * 0.12, s * 0.07, '#f4faff'); }
  else if (k === 'hierba') { for (let i = -2; i <= 2; i++) linea(g, x + i * s * 0.05, y, x + i * s * 0.09, y - s * (0.22 - Math.abs(i) * 0.04), '#3f7a2e', Math.max(1, s * 0.04)); if (R() < 0.4) circ2(g, x, y - s * 0.24, s * 0.05, R() < 0.5 ? '#ff7ab8' : '#fff27a'); }
  else if (k === 'panel') { rect(g, x - s * 0.15, y - s * 0.12, s * 0.3, s * 0.12, s * 0.02, '#2a3a52', '#5ad8e8', 1); }
  else if (k === 'piedras') { elip(g, x, y, s * 0.16, s * 0.1, '#6a4a32'); elip(g, x - s * 0.04, y - s * 0.04, s * 0.06, s * 0.03, '#9a7a5a'); }
  else if (k === 'neon') { circ2(g, x, y, s * 0.04, R() < 0.5 ? 'rgba(255,90,216,.8)' : 'rgba(90,232,255,.8)'); }
  else if (k === 'crater') { elip(g, x, y, s * 0.2, s * 0.08, '#6a6a7a'); }
}
/* partes animadas de la escena: nubes, estrellas, nieve, volcan */
export function animarCampo(g, m, W, H, L, T, reducir) {
  const E = ESC[m] || ESC[0], t = L.t, hor = Math.max(t * 0.9, L.oy - t * 0.55), r = reducir ? 0 : 1;
  if (!E.noche && m !== 7) { g.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 4; i++) { const w = t * (1 + (i % 3) * 0.5), x = ((i * 0.29 * W + T * (6 + i * 2) * r) % (W + w * 2)) - w, y = hor * (0.15 + (i % 3) * 0.17); g.beginPath(); g.ellipse(x, y, w * 0.5, t * 0.16, 0, 0, TAU); g.ellipse(x + w * 0.22, y - t * 0.1, w * 0.28, t * 0.16, 0, 0, TAU); g.ellipse(x - w * 0.2, y - t * 0.05, w * 0.22, t * 0.13, 0, 0, TAU); g.fill(); } }
  if (E.noche && r) { for (let i = 0; i < 12; i++) { const a = 0.5 + 0.5 * Math.sin(T * 2.3 + i * 1.7); g.globalAlpha = a; const x = (i * 97.3 + 31) % W, y = (i * 41.9 + 7) % (hor * 0.9); g.fillStyle = '#fff'; g.fillRect(x - 2, y - 0.5, 4, 1); g.fillRect(x - 0.5, y - 2, 1, 4); } g.globalAlpha = 1; }
  if (m === 3) { g.fillStyle = 'rgba(255,255,255,0.75)'; for (let i = 0; i < 30; i++) { const x = ((i * 79 + T * 14 * r) % (W + 20)) - 10, y = ((i * 131 + T * 30 * r) % H); g.fillRect(x, y, 2, 2); } }
  if (m === 7) { const x = W * 0.66, y = hor - t * 1.7, a = 0.35 + 0.15 * Math.sin(T * 1.7); const gr = g.createRadialGradient(x, y, 0, x, y, t * 1.2); gr.addColorStop(0, `rgba(255,140,40,${a})`); gr.addColorStop(1, 'rgba(255,140,40,0)'); g.fillStyle = gr; g.fillRect(x - t * 1.2, y - t * 1.2, t * 2.4, t * 2.4); g.fillStyle = 'rgba(80,60,60,.35)'; for (let i = 0; i < 4; i++) { const k = ((T * 0.25 * r + i / 4) % 1); g.beginPath(); g.arc(x + Math.sin(k * 6 + i) * t * 0.3, y - k * t * 2, t * (0.15 + k * 0.35), 0, TAU); g.fill(); } }
  if (m === 1) { g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 1; for (let i = 0; i < 8; i++) { const x = ((i * 0.13 * W + T * 10 * r) % W), y = hor - t * (0.08 + (i % 4) * 0.1); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 8, y); g.stroke(); } }
}
/* dispositivo de defensa de cada carril (se dispara una vez si un zombi llega al final) */
export function dibujarPulso(g, x, y, s, T, n) {
  g.save(); g.translate(x, y); g.scale(s, s);
  elip(g, 0, 0.36, 0.34, 0.08, 'rgba(0,0,0,.3)');
  rect(g, -0.22, 0.1, 0.44, 0.26, 0.06, esfera(g, 0, 0.2, 0.3, '#c99a4a', '#6a4a1a'), '#3a2a0a', 0.03);
  linea(g, -0.12, 0.1, -0.08, -0.08, '#5a4a2a', 0.05); linea(g, 0.12, 0.1, 0.08, -0.08, '#5a4a2a', 0.05);
  const pul = 0.5 + 0.5 * Math.sin(T * 3);
  g.globalCompositeOperation = 'lighter'; circ(g, 0, -0.2, 0.42, `rgba(255,220,90,${0.18 + pul * 0.14})`); g.globalCompositeOperation = 'source-over';
  circ(g, 0, -0.2, 0.22, esfera(g, 0, -0.2, 0.22, '#c8ffb0', '#3aa83a'), '#1a5a1a', 0.035);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + T * 0.8; elip(g, Math.cos(a) * 0.27, -0.2 + Math.sin(a) * 0.27, 0.07, 0.04, '#ffd94a', null, 0, a); }
  circ(g, -0.07, -0.28, 0.06, 'rgba(255,255,255,.75)');
  if (n > 1) { circ(g, 0.24, -0.4, 0.13, '#ffd94a', '#7a5a00', 0.03); g.fillStyle = '#5a3a00'; g.font = 'bold 0.2px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('2', 0.24, -0.39); }
  g.restore();
}
