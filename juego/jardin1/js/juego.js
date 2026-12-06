// Partida: bucle, entrada (tactil/raton/teclado/mando), renderizado Canvas 2D, efectos y HUD.
import * as M from './motor.js';
import { P, Z, COLS, FILAS } from './datos.js';
import * as Ar from './arte.js';
import * as S from './sonido.js';
import { AJ } from './almacen.js';

export const VS_PLANTAS = ['giras', 'dispa', 'nogal', 'hielo', 'cereza', 'pincho', 'mina', 'mordelon'];
export const VS_ZOMBIS = [['paseante', 25], ['baliza', 50], ['corredor', 50], ['cubero', 100], ['pertiguista', 75], ['reja', 75], ['coloso', 250]];

export function layout(w, h, versus) {
  const asp = w / h, L = { hor: asp >= 1.15 }, C = AJ.controles, bs = Math.round(44 * C.tam), gap = 8, zur = C.zurdo;
  if (L.hor) {
    L.W = 1000; L.H = 560; L.casa = 34; L.bx = 140; L.by = versus ? 58 : 62; L.cw = (L.W - L.bx - 6) / COLS; L.ch = versus ? 80 : (L.H - L.by - 12) / FILAS;
    L.sun = { x: 4, y: 4, w: 100, h: 44 };
    const x0 = zur ? 112 : L.W - 6 - bs, paso = zur ? bs + gap : -(bs + gap);
    L.pausa = { x: x0, y: 6, w: bs, h: bs }; L.vel = { x: x0 + paso, y: 6, w: bs, h: bs }; L.pala = { x: x0 + 2 * paso, y: 6, w: bs, h: bs };
    L.barra = zur ? { x: 112 + 3 * (bs + gap) + 6, y: 20, w: L.W - (112 + 3 * (bs + gap) + 6) - 16, h: 16 } : { x: 116, y: 20, w: L.W - 116 - 3 * (bs + gap) - 16, h: 16 };
    const sy = versus ? 88 : 54; L.slot = (i, n) => { const sh = Math.min(62, (L.H - sy - 6) / Math.max(1, n)); return { x: 6, y: sy + i * sh, w: 84, h: sh - 4 }; };
    L.zb = (i, n) => { const bw = (L.W - L.bx - 6) / n; return { x: L.bx + i * bw, y: L.by + L.ch * FILAS + 6, w: bw - 4, h: 54 }; };
  } else {
    L.W = 560; L.H = Math.max(720, Math.round(560 / asp)); L.casa = 0; L.bx = 8; L.cw = (L.W - 16) / COLS; L.ch = 82; L.by = 150 + (L.H - 720) * 0.3;
    L.sun = { x: 4, y: 4, w: 100, h: 42 };
    const x0 = L.W - 6 - bs, paso = -(bs + gap);
    L.pausa = { x: x0, y: 4, w: bs, h: bs }; L.vel = { x: x0 + paso, y: 4, w: bs, h: bs }; L.pala = { x: x0 + 2 * paso, y: 4, w: bs, h: bs };
    L.barra = { x: 112, y: 17, w: L.W - 112 - 3 * (bs + gap) - 10, h: 14 };
    L.slot = (i, n) => { const sw = Math.min(62, (L.W - 8) / Math.max(1, n)); return { x: 4 + i * sw, y: 54 + (bs > 44 ? 8 : 0), w: sw - 4, h: 80 }; };
    L.zb = (i, n) => { const bw = (L.W - 16) / n; return { x: 8 + i * bw, y: L.by + L.ch * FILAS + 70, w: bw - 4, h: 64 }; };
  }
  L.palaGrande = L.hor ? null : { x: zur ? 16 : L.W - 136, y: L.by + L.ch * FILAS + 8, w: 120, h: 50 };
  L.u = Math.min(L.cw, L.ch) * 1.05;
  L.esc = Math.min(w / L.W, h / L.H); L.ox = (w - L.W * L.esc) / 2; L.oy = (h - L.H * L.esc) / 2;
  return L;
}
const dentro = (r, x, y) => r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
const PRESETS = { baja: { res: 0.75, part: 0.3, sombras: false }, media: { res: 1, part: 0.7, sombras: true }, alta: { res: 1.25, part: 1, sombras: true }, ultra: { res: 1.75, part: 1.6, sombras: true } };

export function iniciarPartida(canvas, cfg, hooks) {
  const niv = cfg.nivel, versus = niv.tipo === 'versus';
  const s = cfg.restaurar ? M.restaurar(cfg.restaurar, niv, cfg.dif) : M.crear({ nivel: niv, semillas: cfg.semillas, dif: cfg.dif, seed: cfg.seed || (Date.now() & 0xffffff), tienda: cfg.tienda });
  if (cfg.restaurar && cfg.semillas) { /* las cartas ya vienen guardadas */ }
  const ctx = canvas.getContext('2d');
  let L = layout(canvas.clientWidth || 780, canvas.clientHeight || 390, versus), raf = 0, last = 0, pausa = false, vel = AJ.juego.vel || 1, tFPS = 0, fps = 60, frames = 0, tAuto = 0, tGuardar = 0, finT = 0, acabo = false, destruida = false, t = 0;
  const parts = [], flash = {}, listoFx = {}; let ultMuerte = null, solVis = s.sol, solBump = 0, shake = 0, banner = null, tutorial = cfg.tutorial ? { paso: 0, t: 0 } : null;
  let sel = -1, palaOn = false, selZ = -1, drag = null, hover = null, cur = { r: 2, c: 2, vis: false }, ptr = { x: 0, y: 0, down: false, mov: 0 };
  const preset = () => PRESETS[AJ.graficos.calidad] || PRESETS.media;
  s.autoSol = AJ.accesibilidad.autoSol ? 3 : 0;
  Ar.A.dalt = AJ.accesibilidad.dalt; Ar.A.reducir = AJ.accesibilidad.reducir; Ar.A.sombras = AJ.graficos.sombras && preset().sombras; Ar.A.calidad = AJ.graficos.calidad === 'baja' ? 0 : 2;
  const nCartas = () => (s.cinta || niv.mano ? Math.max(5, Math.min(8, s.cola.length || 0) || 0) : s.cartas.length);
  const cartasMostradas = () => (versus ? VS_PLANTAS.length : s.cinta || niv.mano ? s.cola.length : s.cartas.length);

  function ajustarCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2) * (preset().res * (AJ.graficos.res || 1));
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    canvas.width = Math.round(w * Math.min(dpr, 2.5)); canvas.height = Math.round(h * Math.min(dpr, 2.5)); L = layout(w, h, versus);
  }
  ajustarCanvas();
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(ajustarCanvas) : null; if (ro) ro.observe(canvas);

  /* ---------- helpers ---------- */
  const cx = (c) => L.bx + c * L.cw, cy = (r) => L.by + r * L.ch;
  const pantalla = (e) => { const b = canvas.getBoundingClientRect(); return { x: (e.clientX - b.left - L.ox) / L.esc, y: (e.clientY - b.top - L.oy) / L.esc }; };
  const celdaEn = (x, y) => { const c = Math.floor((x - L.bx) / L.cw), r = Math.floor((y - L.by) / L.ch); return r >= 0 && r < FILAS && c >= 0 && c < COLS ? { r, c } : null; };
  const txt = (str, x, y, size, col, al, borde) => { ctx.font = `800 ${Math.round(size * AJ.accesibilidad.texto)}px system-ui,-apple-system,Segoe UI,Roboto,sans-serif`; ctx.textAlign = al || 'center'; ctx.textBaseline = 'middle'; if (borde) { ctx.lineWidth = 3; ctx.strokeStyle = borde; ctx.lineJoin = 'round'; ctx.strokeText(str, x, y); } ctx.fillStyle = col || '#fff'; ctx.fillText(str, x, y); };
  const sfx = (n) => S.sfx(n);
  const vib = (ms) => { if (AJ.controles.vib && navigator.vibrate) { try { navigator.vibrate(Math.round(ms * AJ.controles.vibInt)); } catch (e) { /* sin vibracion */ } } };
  function pad(x, y, n, col, tam, vy) { const q = preset().part * (Ar.A.reducir ? 0.3 : 1); n = Math.round(n * q); for (let i = 0; i < n && parts.length < 400; i++) { const a = Math.random() * 6.28, v = (0.3 + Math.random()) * (tam || 60); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (vy || 20), vida: 0.5 + Math.random() * 0.5, v0: 1, col, r: 2 + Math.random() * 3, g: 160 }); } }
  function texto(x, y, str, col) { parts.push({ x, y, vx: 0, vy: -36, vida: 1, v0: 1, txt: str, col: col || '#fff', g: 0 }); }
  // el sol recogido vuela hasta el contador; al llegar el numero da un pequeno salto
  function solVolando(x, y, val) { solVis -= val; parts.push({ vuela: 1, x, y, x0: x, y0: y, k: 0, val, vida: 9, v0: 9, vx: 0, vy: 0, g: 0 }); }
  function aviso(str, col, dur) { banner = { txt: str, col: col || '#fff', t: dur || 2.4, d: dur || 2.4, grande: (dur || 2.4) >= 2.2 }; }

  /* ---------- acciones ---------- */
  function plantarEn(i, r, c) {
    if (versus) { const id = VS_PLANTAS[i]; return plantarVs(id, r, c); }
    const antes = s.sol, res = M.plantar(s, i, r, c);
    if (!res.ok) { if (res.motivo === 'sol') { aviso('Te falta energía', '#ffd23a', 1); } else if (res.motivo === 'recarga') aviso('Recargando…', '#9fd', 0.8); sfx('error'); return false; }
    sel = -1; return true;
  }
  function plantarVs(id, r, c) {
    if (c >= 7) { sfx('error'); return false; }
    const d = P[id]; if (s.sol < d.c) { aviso('Te falta energía', '#ffd23a', 1); sfx('error'); return false; }
    if (!M.puedePlantarEn(s, id, r, c)) { sfx('error'); return false; }
    const k = s.cartas.find((q) => q.id === id) || (s.cartas.push({ id, listo: 0 }), s.cartas[s.cartas.length - 1]);
    if (k.listo > s.t) { sfx('error'); return false; }
    s.sol -= d.c; k.listo = s.t + d.rec * 0.5; M.colocar(s, id, r, c); sel = -1; return true;
  }
  function tocarCelda(r, c) {
    cur.r = r; cur.c = c;
    if (versus && selZ >= 0 && (sel < 0 || c >= 7)) { const [tp, co] = VS_ZOMBIS[selZ]; if (!M.lanzarZombi(s, tp, r, co)) { aviso('Faltan cerebros', '#ff9ad0', 0.8); sfx('error'); } else sfx('baila'); return; }
    const cel = s.celdas[M.idx(r, c)];
    if (palaOn) { if (M.pala(s, r, c)) { sfx('pala'); palaOn = false; } else sfx('error'); return; }
    if (cel.jarro) { M.romperJarro(s, r, c); return; }
    if (cel.tumba && niv.tipo === 'tumbas') { M.pala(s, r, c); return; }
    if (sel >= 0) { plantarEn(sel, r, c); return; }
    if (hooks.tocarVacio) hooks.tocarVacio();
  }
  function cogerSolEn(x, y, rad) {
    let n = 0;
    for (const q of s.soles.slice()) { const sx = L.bx + q.x * L.cw, sy = L.by + q.y * L.ch; if (Math.hypot(sx - x, sy - y) <= rad) { const v = M.recogerSol(s, q.id); if (v) solVolando(sx, sy, v); n++; } }
    for (const q of s.monedas.slice()) { const sx = L.bx + q.x * L.cw, sy = L.by + q.y * L.ch; if (Math.hypot(sx - x, sy - y) <= rad) { M.recogerMoneda(s, q.id); n++; } }
    return n;
  }
  function elegir(i) {
    if (i < 0 || i >= cartasMostradas()) return;
    if (!(s.cinta || niv.mano) && !versus && M.cartaListaEn(s, i) > 0) { sfx('error'); return; }
    palaOn = false; selZ = -1; sel = sel === i ? -1 : i; sfx('clic');
  }

  /* ---------- puntero ---------- */
  function slotEn(x, y) { const n = cartasMostradas(); for (let i = 0; i < n; i++) if (dentro(L.slot(i, Math.max(n, versus ? 8 : s.cartas.length || n)), x, y)) return i; return -1; }
  function zbEn(x, y) { if (!versus) return -1; for (let i = 0; i < VS_ZOMBIS.length; i++) if (dentro(L.zb(i, VS_ZOMBIS.length), x, y)) return i; return -1; }
  function onDown(e) {
    if (pausa || s.fin) return; S.iniciar(); canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId);
    const p = pantalla(e); ptr = { x: p.x, y: p.y, down: true, mov: 0, x0: p.x, y0: p.y }; cur.vis = false; hover = null;
    const rad = e.pointerType === 'touch' ? 52 : 38;
    if (cogerSolEn(p.x, p.y, rad)) { drag = { tipo: 'sol' }; return; }
    if (dentro(L.pausa, p.x, p.y)) { hooks.pausar && hooks.pausar(); return; }
    if (dentro(L.vel, p.x, p.y)) { cambiarVel(); return; }
    if (dentro(L.pala, p.x, p.y) || dentro(L.palaGrande, p.x, p.y)) { palaOn = !palaOn; sel = -1; selZ = -1; sfx('clic'); return; }
    const zi = zbEn(p.x, p.y); if (zi >= 0) { selZ = selZ === zi ? -1 : zi; sel = -1; palaOn = false; sfx('clic'); return; }
    const si = slotEn(p.x, p.y); if (si >= 0) { if (!versus && !(s.cinta || niv.mano) && M.cartaListaEn(s, si) > 0) { sfx('error'); return; } drag = { tipo: 'semilla', i: si }; return; }
    const ce = celdaEn(p.x, p.y); if (ce) tocarCelda(ce.r, ce.c);
  }
  function onMove(e) {
    const p = pantalla(e); if (!ptr.down) { hover = celdaEn(p.x, p.y); ptr.x = p.x; ptr.y = p.y; cur.vis = false; return; }
    ptr.mov += Math.hypot(p.x - ptr.x, p.y - ptr.y); ptr.x = p.x; ptr.y = p.y;
    if (drag && drag.tipo === 'sol') cogerSolEn(p.x, p.y, 40);
    if (drag && drag.tipo === 'semilla' && ptr.mov > 10) { drag.mov = true; sel = drag.i; palaOn = false; }
    hover = celdaEn(p.x, p.y);
  }
  function onUp(e) {
    if (!ptr.down) return; ptr.down = false; const p = pantalla(e);
    if (drag && drag.tipo === 'semilla') {
      if (drag.mov) { const ce = celdaEn(p.x, p.y); if (ce && sel === drag.i) { plantarEn(drag.i, ce.r, ce.c); } else sel = -1; } else elegir(drag.i);
    }
    drag = null; hover = null;
  }
  canvas.addEventListener('pointerdown', onDown); canvas.addEventListener('pointermove', onMove); canvas.addEventListener('pointerup', onUp); canvas.addEventListener('pointercancel', onUp);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  function cambiarVel() { vel = vel >= 2 ? 0.5 : vel >= 1.5 ? 2 : vel >= 1 ? 1.5 : 1; AJ.juego.vel = vel; sfx('clic'); }

  /* ---------- teclado y mando ---------- */
  function mover(dr, dc) { cur.vis = true; cur.r = Math.max(0, Math.min(FILAS - 1, cur.r + dr)); cur.c = Math.max(0, Math.min(COLS - 1, cur.c + dc)); sfx('clic'); }
  function accionCursor() { cur.vis = true; if (cogerSolEn(L.bx + (cur.c + 0.5) * L.cw, L.by + (cur.r + 0.5) * L.ch, L.cw * 0.9)) return; tocarCelda(cur.r, cur.c); }
  function onKey(e) {
    if (pausa || s.fin || e.target.closest && e.target.closest('input,textarea,select')) return;
    const T = AJ.controles.teclas, k = e.key, kk = k.length === 1 ? k.toLowerCase() : k; let h = true;
    if (kk === T.arriba) mover(-1, 0); else if (kk === T.abajo) mover(1, 0); else if (kk === T.izq) mover(0, -1); else if (kk === T.der) mover(0, 1);
    else if (kk === T.plantar || kk === ' ') accionCursor(); else if (kk === T.pala) { palaOn = !palaOn; sel = -1; sfx('clic'); } else if (kk === T.sol) M.recogerTodo(s);
    else if (kk === T.sig) elegir((sel + 1 + cartasMostradas()) % Math.max(1, cartasMostradas())); else if (kk === T.ant) elegir((sel - 1 + cartasMostradas()) % Math.max(1, cartasMostradas()));
    else if (kk === T.pausa || kk === 'p') hooks.pausar && hooks.pausar(); else if (/^[1-9]$/.test(kk)) elegir(+kk - 1); else if (kk === 'v') cambiarVel(); else h = false;
    if (h) e.preventDefault();
  }
  addEventListener('keydown', onKey);
  let rep = { t: 0, d: '' };
  function leerMando(dt) {
    const Md = window.Mando; if (!Md || (hooks.bloqueado && hooks.bloqueado())) return; Md.leer(); if (!Md.conectado) return;
    const zm = AJ.controles.zona; let dr = 0, dc = 0, dir = '';
    const ex = Md.ejes.izq.x, ey = Md.ejes.izq.y;
    if (Md.sostenido('ARRIBA') || ey < -0.55) { dr = -1; dir = 'u'; } else if (Md.sostenido('ABAJO') || ey > 0.55) { dr = 1; dir = 'd'; } else if (Md.sostenido('IZQ') || ex < -0.55) { dc = -1; dir = 'l'; } else if (Md.sostenido('DER') || ex > 0.55) { dc = 1; dir = 'r'; }
    if (dir) { rep.t -= dt; if (rep.d !== dir || rep.t <= 0) { mover(dr, dc); rep.t = rep.d === dir ? 0.16 : 0.3; rep.d = dir; } } else { rep.d = ''; rep.t = 0; }
    if (Md.pulsado('A')) accionCursor(); if (Md.pulsado('B')) { sel = -1; selZ = -1; palaOn = false; } if (Md.pulsado('X')) { palaOn = !palaOn; sel = -1; sfx('clic'); } if (Md.pulsado('Y')) M.recogerTodo(s);
    if (Md.pulsado('RB')) elegir(((sel < 0 ? -1 : sel) + 1) % Math.max(1, cartasMostradas())); if (Md.pulsado('LB')) elegir(((sel < 0 ? 0 : sel) - 1 + cartasMostradas()) % Math.max(1, cartasMostradas()));
    if (Md.pulsado('MENU') || Md.pulsado('XBOX')) hooks.pausar && hooks.pausar(); if (Md.pulsado('VISTA')) cambiarVel();
  }

  /* ---------- eventos del motor ---------- */
  function px(c) { return L.bx + c * L.cw; } function py(r) { return L.by + r * L.ch; }
  function procesar() {
    for (const e of s.ev) {
      switch (e.k) {
        case 'planta': pad(px(e.c + 0.5), py(e.r + 0.9), 8, '#8a6a3a', 50); if (e.id !== 'giras' || true) sfx('plantar'); break;
        case 'mejora': pad(px(e.c + 0.5), py(e.r + 0.5), 14, '#ffe34a', 80); sfx('sol'); break;
        case 'dispara': sfx(e.arco ? 'arco' : 'dispara'); break;
        case 'impacto': { const X = px(e.x), Y = py(e.r + 0.5), col = e.fuego ? '#ff9a2a' : '#8fe05a'; pad(X, Y, 5, col, 55); parts.push({ x: X, y: Y, vx: 0, vy: 0, g: 0, vida: 0.2, v0: 0.2, splat: 1, col }); sfx('impacto'); break; }
        case 'golpe': flash[e.z] = 0.1; if (e.arm) sfx('golpeMetal'); break;
        case 'armRota': { const z = s.zombis.find((q) => q.id === e.z); if (z) pad(px(z.x), py(z.r + 0.4), 10, '#aab4bf', 90); sfx('golpeMetal'); break; }
        case 'muerde': sfx('muerde'); break;
        case 'muere': { ultMuerte = { x: px(e.x), y: py(e.r + 0.55) }; pad(px(e.x), py(e.r + 0.6), 14, '#9fc98a', 70); sfx('muere'); break; }
        case 'plantaMuere': pad(px(e.c + 0.5), py(e.r + 0.6), 10, '#4cb43a', 70); break;
        case 'explosion': { const X = px(e.c + 0.5), Y = py(e.r + 0.5); pad(X, Y, 40, '#ff9a2a', 200); pad(X, Y, 20, '#ffe24a', 140); pad(X, Y, 14, '#555', 90); parts.push({ x: X, y: Y, r: 10, anillo: e.radio * L.cw, vida: 0.4, v0: 0.4, col: '#ffd23a', vx: 0, vy: 0, g: 0 }); sfx('explosion'); if (!Ar.A.reducir) shake = 10; vib(180); break; }
        case 'cortadora': sfx('cortadora'); vib(120); break;
        case 'sol': sfx('sol'); texto(L.sun.x + 62, L.sun.y + 22, '+' + e.val, '#ffe14a'); break;
        case 'moneda': sfx('moneda'); break;
        case 'ola': if (e.n > 1 || niv.infinito) sfx('ola'); if (niv.infinito) aviso('Oleada ' + e.n, '#fff', 1.6); else if (e.n === 1 && !e.grande && niv.tipo !== 'puzzle') { aviso('¡Ya vienen los zombis!', '#ffe14a', 1.8); sfx('ola'); } break;
        case 'avisoOla': aviso(e.final ? '¡OLEADA FINAL!' : '¡Una gran oleada de zombis se acerca!', e.final ? '#ff5a4a' : '#ffd23a', 3); sfx(e.final ? 'final' : 'aviso'); break;
        case 'congela': sfx('congela'); break;
        case 'bolazo': pad(px(e.x), py(e.r + 0.6), 10, '#b97b3d', 90); sfx('impacto'); break;
        case 'jarro': pad(px(e.c + 0.5), py(e.r + 0.5), 16, '#c9783a', 100); sfx('jarro'); break;
        case 'traga': sfx('traga'); break;
        case 'baila': sfx('baila'); break;
        case 'hipnotiza': sfx('hipno'); if (hooks.evento) hooks.evento('hipno'); break;
        case 'pala': sfx('pala'); break;
        case 'pincha': sfx('impacto'); break;
        case 'aplasta': case 'roca': case 'jefeBola': if (!Ar.A.reducir) shake = Math.max(shake, 6); sfx('explosion'); break;
        case 'jefeInvoca': case 'invoca': aviso('¡Refuerzos!', '#ff9a4a', 1.5); sfx('ola'); break;
        case 'jefeApaga': aviso('¡Tus plantas se apagan!', '#9ab', 1.5); sfx('error'); break;
        case 'golpeTumba': pad(px(e.c + 0.5), py(e.r + 0.5), 6, '#8d93a3', 60); sfx('impacto'); break;
        case 'tumbaRota': pad(px(e.c + 0.5), py(e.r + 0.5), 14, '#8d93a3', 100); sfx('explosion'); break;
        case 'cinta': sfx('recarga'); break;
        case 'fin': break;
        default: break;
      }
    }
    s.ev.length = 0;
  }

  /* ---------- bucle ---------- */
  function resultado() {
    return { fin: s.fin, t: s.t, id: niv.id, dif: cfg.dif, stats: { ...s.stats }, monedas: s.monedasGan, olas: s.olaNum, puntajeSurv: Math.max(0, s.olaNum - 1), cortadoras: s.stats.cortadoras, perdidas: s.stats.perdidas, versus: s.fin };
  }
  function actualizar(dt) {
    t += dt; leerMando(dt);
    if (tutorial) pasoTutorial(dt);
    if (banner) { banner.t -= dt; if (banner.t <= 0) banner = null; }
    if (!pausa && !s.fin) {
      const antes = s.fin; M.paso(s, dt * vel); procesar();
      tGuardar += dt; if (tGuardar > 4 && hooks.guardar && !versus) { tGuardar = 0; hooks.guardar(M.serializar(s), s); }
      if (s.fin && !antes && (s.fin === 'victoria' || s.fin === 'plantas') && !Ar.A.reducir) { const o = ultMuerte || { x: L.bx + L.cw * 6, y: L.by + L.ch * 2.5 }; parts.push({ premio: 1, x: o.x, y: o.y, x0: o.x, y0: o.y, k: 0, vida: 9, v0: 9, vx: 0, vy: 0, g: 0 }); }
      if (s.fin && !antes) { finT = 0; sfx(s.fin === 'victoria' || s.fin === 'plantas' ? 'victoria' : 'derrota'); aviso(s.fin === 'victoria' ? '¡Nivel superado!' : s.fin === 'plantas' ? '¡Ganan las plantas!' : s.fin === 'zombis' ? '¡Ganan los zombis!' : '¡Los zombis se comieron tu cerebro!', s.fin === 'derrota' || s.fin === 'zombis' ? '#ff5a4a' : '#7dff7d', 4); vib(s.fin === 'derrota' ? 500 : 200); }
    } else procesar();
    if (s.fin && !acabo) { finT += dt; if (finT > (s.fin === 'derrota' ? 2.6 : 2.9)) { acabo = true; hooks.fin && hooks.fin(resultado()); } }
    for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; if (p.premio) { p.k = Math.min(1, p.k + dt / 1.1); const e = 1 - Math.pow(1 - p.k, 3); p.x = p.x0 + (L.W / 2 - p.x0) * e; p.y = p.y0 + (L.H * 0.36 - p.y0) * e - Math.sin(p.k * Math.PI) * 60; continue; } if (p.vuela) { p.k += dt / 0.5; const e = 1 - Math.pow(1 - Math.min(1, p.k), 3), tx = L.sun.x + 20, ty = L.sun.y + L.sun.h / 2; p.x = p.x0 + (tx - p.x0) * e; p.y = p.y0 + (ty - p.y0) * e - Math.sin(Math.min(1, p.k) * Math.PI) * 40; if (p.k >= 1) { solVis += p.val; solBump = 0.22; parts.splice(i, 1); } continue; } p.vida -= dt; if (p.vida <= 0) { parts.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; if (p.brazo) { p.rot += p.vr * dt; if (p.y > p.suelo) { p.y = p.suelo; p.vy *= -0.35; p.vx *= 0.6; p.vr *= 0.5; } } }
    for (const k in flash) { flash[k] -= dt; if (flash[k] <= 0) delete flash[k]; }
    for (const k in listoFx) { listoFx[k] -= dt; if (listoFx[k] <= 0) delete listoFx[k]; }
    { const vuelan = parts.reduce((a, p) => a + (p.vuela ? p.val : 0), 0), meta = s.sol - vuelan; solVis += (meta - solVis) * Math.min(1, dt * 14); if (Math.abs(meta - solVis) < 0.5) solVis = meta; solBump = Math.max(0, solBump - dt); }
    if (!pausa && !Ar.A.reducir) for (let r = 0; r < FILAS; r++) { const m = s.cort[r]; if (m.estado === 'activa' && Math.random() < 0.6) pad(px(m.x), py(r + 0.92), 2, Math.random() < 0.5 ? '#6fc845' : '#4a9a2c', 55); }
    shake = Math.max(0, shake - dt * 30);
  }
  function pasoTutorial(dt) {
    tutorial.t += dt; const p = tutorial.paso;
    if (p === 0 && (s.stats.soles > 0 || tutorial.t > 25)) { tutorial.paso = 1; tutorial.t = 0; }
    else if (p === 1 && s.plantas.length > 0) { tutorial.paso = 2; tutorial.t = 0; }
    else if (p === 2 && tutorial.t > 9) { tutorial.paso = 3; tutorial.t = 0; }
    else if (p === 3 && tutorial.t > 9) tutorial = null;
  }
  const TUT = ['Toca los soles que caen del cielo para recoger energía solar.', 'Toca la semilla Disparaina y luego una casilla del carril central (o arrástrala).', 'Tus plantas disparan solas a los zombis de su carril. ¡Planta más!', 'Si un zombi llega a la casa, la cortadora de ese carril lo detiene (una vez).'];

  /* ---------- dibujo ---------- */
  function rr(x, y, w, h, r, f, st) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); if (f) { ctx.fillStyle = f; ctx.fill(); } if (st) { ctx.strokeStyle = st; ctx.lineWidth = 2; ctx.stroke(); } }
  function dibujarCarta(i, id, rect, lista, caro, cd, sel0, costo) {
    let { x, y, w, h } = rect; if (sel0) { y -= 3; }
    if (sel0) { ctx.save(); ctx.shadowColor = 'rgba(255,230,80,.9)'; ctx.shadowBlur = 12; rr(x, y, w, h, 7, '#ffe34a'); ctx.restore(); }
    const gp = ctx.createLinearGradient(0, y, 0, y + h); gp.addColorStop(0, '#f7ebc6'); gp.addColorStop(1, '#d9c08a');
    rr(x, y, w, h, 7, gp, sel0 ? '#ffe34a' : '#6b4a22');
    const ix = x + 4, iy = y + 4, iw = w - 8, ih = h - (costo != null ? 22 : 8);
    const gv = ctx.createRadialGradient(ix + iw / 2, iy + ih * 0.45, 2, ix + iw / 2, iy + ih * 0.5, Math.max(iw, ih) * 0.7); gv.addColorStop(0, '#9fdc6a'); gv.addColorStop(1, '#4f9a32');
    rr(ix, iy, iw, ih, 5, gv, 'rgba(60,40,10,.45)');
    ctx.save(); ctx.beginPath(); ctx.rect(ix, iy, iw, ih); ctx.clip();
    const sz = Math.min(iw, ih + 6);
    if (id === 'bola' || id === 'bolagr' || id === 'bomba') Ar.dibujarBola(ctx, { tipo: id }, x + w / 2, iy + ih * 0.8, sz * 0.85, 0);
    else Ar.iconoSemilla(ctx, id, x + w / 2, iy + ih * 0.5 - sz * 0.12, sz * 0.92, sel0 ? t : 0);
    if (Ar.A.dalt && P[id]) Ar.insignia(ctx, id, ix + 9, iy + 9, 7);
    ctx.restore();
    if (costo != null) { txt(String(costo), x + w / 2 + 7, y + h - 10, 13, caro ? '#b8321e' : '#3b2508'); Ar.dibujarSol(ctx, x + w / 2 - 13, y + h - 10, 5.5, 0); }
    if (cd > 0) { const q = Math.min(1, cd / (P[id] ? P[id].rec * s.recMult : 8)); ctx.fillStyle = 'rgba(20,15,10,.58)'; ctx.fillRect(x + 1, y + 1, w - 2, (h - 2) * q); }
    if (caro || cd > 0) { ctx.fillStyle = 'rgba(30,25,20,.38)'; rr(x, y, w, h, 7, 'rgba(30,25,20,.38)'); }
    const fx = listoFx[i]; if (fx > 0) { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); const k = 1 - fx / 0.45, gx = x - w + k * w * 2.4; const gg = ctx.createLinearGradient(gx, 0, gx + w * 0.7, 0); gg.addColorStop(0, 'rgba(255,255,255,0)'); gg.addColorStop(0.5, 'rgba(255,255,255,.7)'); gg.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = gg; ctx.fillRect(x, y, w, h); ctx.restore(); }
    if (tutorial && tutorial.paso === 1 && i === 0 && Math.sin(t * 6) > 0) rr(x - 2, y - 2, w + 4, h + 4, 9, null, '#ffe34a');
  }
  function dibujarHUD() {
    // energia
    { const gs = ctx.createLinearGradient(0, L.sun.y, 0, L.sun.y + L.sun.h); gs.addColorStop(0, '#5a3a17'); gs.addColorStop(1, '#3a240c'); rr(L.sun.x, L.sun.y, L.sun.w, L.sun.h, 10, gs, '#e0a800');
      const bk = 1 + Math.sin(Math.min(1, solBump / 0.22) * Math.PI) * 0.18; Ar.dibujarSol(ctx, L.sun.x + 20, L.sun.y + L.sun.h / 2, 13 * bk, t, null);
      ctx.save(); ctx.translate(L.sun.x + L.sun.w - 10, L.sun.y + L.sun.h / 2); ctx.scale(bk, bk); txt(String(Math.round(solVis)), 0, 0, 21, '#ffe14a', 'right', 'rgba(0,0,0,.6)'); ctx.restore(); }
    if (versus) { rr(L.sun.x, L.sun.y + L.sun.h + 4 + (L.hor ? 0 : 0), L.sun.w, 30, 8, '#2a0a1f', '#ff7ac8'); txt('🧠 ' + Math.floor(s.versus.cerebros), L.sun.x + L.sun.w / 2, L.sun.y + L.sun.h + 4 + 15, 18, '#ff9ad0'); }
    // semillas
    const n = cartasMostradas(), cola = !!(s.cinta || niv.mano), total = versus ? 8 : cola ? Math.max(n, 6) : s.cartas.length;
    if (n > 0) { const a = L.slot(0, total), z = L.slot(n - 1, total), x0 = Math.min(a.x, z.x) - 3, y0 = Math.min(a.y, z.y) - 3, x1 = Math.max(a.x + a.w, z.x + z.w) + 3, y1 = Math.max(a.y + a.h, z.y + z.h) + 3; const gt = ctx.createLinearGradient(x0, 0, x1, 0); gt.addColorStop(0, '#7a5230'); gt.addColorStop(1, '#5e3d20'); rr(x0, y0, x1 - x0, y1 - y0, 9, gt, '#3a2410'); }
    for (let i = 0; i < n; i++) {
      const rect = L.slot(i, total);
      if (versus) { const id = VS_PLANTAS[i]; const k = s.cartas.find((q) => q.id === id); dibujarCarta(i, id, rect, true, s.sol < P[id].c, k ? Math.max(0, k.listo - s.t) : 0, sel === i, P[id].c); }
      else if (cola) dibujarCarta(i, s.cola[i], rect, true, false, 0, sel === i, null);
      else { const c = s.cartas[i], cd = M.cartaListaEn(s, i); if (cd <= 0 && c._cd && !Ar.A.reducir) listoFx[i] = 0.45; c._cd = cd > 0; dibujarCarta(i, c.id, rect, cd <= 0, s.sol < P[c.id].c, cd, sel === i, P[c.id].c); }
      if (!versus && !cola && L.hor) txt(String(i + 1), rect.x + 10, rect.y + 10, 10, '#fff', 'center', 'rgba(0,0,0,.6)');
    }
    // botones
    const b = (r, f, ic) => { ctx.globalAlpha = AJ.controles.op; rr(r.x, r.y, r.w, r.h, 10, f || '#2b3a4a', '#0006'); txt(ic, r.x + r.w / 2, r.y + r.h / 2 + 1, ic.length > 2 ? 14 : 22, '#fff'); ctx.globalAlpha = 1; };
    b(L.pausa, null, '⏸'); b(L.vel, '#2b3a4a', vel + '×'); b(L.pala, palaOn ? '#c58a1a' : '#4a3a2a', '⛏');
    if (L.palaGrande) { rr(L.palaGrande.x, L.palaGrande.y, L.palaGrande.w, L.palaGrande.h, 12, palaOn ? '#c58a1a' : '#4a3a2a', '#0006'); txt('⛏ Pala', L.palaGrande.x + L.palaGrande.w / 2, L.palaGrande.y + L.palaGrande.h / 2, 20, '#fff'); }
    // progreso
    const B = L.barra; if (!versus) {
      rr(B.x, B.y, B.w, B.h, 8, 'rgba(0,0,0,.5)');
      let f = 0, lab = '';
      if (niv.infinito) { lab = 'Oleada ' + Math.max(1, s.olaNum) + (niv.duro ? ' (duro)' : ''); f = ((s.t - 0) % 20) / 20; }
      else if (niv.tipo === 'carrera' && niv.objetivo) { f = Math.min(1, s.stats.soles / niv.objetivo.n); lab = 'Energía ' + s.stats.soles + '/' + niv.objetivo.n; }
      else if (niv.tipo === 'tumbas') { const n = s.celdas.filter((q) => q.tumba).length; f = 1 - n / Math.max(1, niv.tumbas.length); lab = 'Tumbas restantes: ' + n; }
      else if (niv.tipo === 'jarros') { const n = s.celdas.filter((q) => q.jarro).length; f = 1 - n / Math.max(1, niv.jarros.length); lab = 'Jarrones: ' + n; }
      else if (niv.tipo === 'puzzle') { const n = M.zombisVivos(s); f = 0; lab = 'Zombis: ' + n; }
      else { f = s.olas.length ? Math.min(1, (s.olaIdx - 1 + Math.min(1, (s.t - (s.olas[Math.max(0, s.olaIdx - 1)] || { t: 0 }).t) / Math.max(1, s.proxOla - (s.olas[Math.max(0, s.olaIdx - 1)] || { t: 0 }).t))) / s.olas.length + (s.olaIdx >= s.olas.length ? 0 : 0)) : 0; if (s.olaIdx >= s.olas.length) f = 1; f = Math.max(0, f); lab = s.olaIdx >= s.olas.length ? 'Oleada final' : 'Oleada ' + Math.max(1, s.olaIdx) + '/' + s.olas.length; }
      { const gf = ctx.createLinearGradient(0, B.y, 0, B.y + B.h); gf.addColorStop(0, niv.tipo === 'carrera' ? '#ffe27a' : '#9cf06a'); gf.addColorStop(1, niv.tipo === 'carrera' ? '#d9a800' : '#3fa82a'); rr(B.x + 1, B.y + 1, Math.max(0, (B.w - 2) * f), B.h - 2, 7, gf); }
      if (!niv.infinito && s.olas.length && niv.tipo !== 'carrera') { s.olas.forEach((o, k) => { if (o.grande || o.ultima) { const fx = B.x + B.w * (k + 0.5) / s.olas.length; Ar.dibujarBandera(ctx, fx, B.y + B.h - 1, B.h + 10, o.ultima ? '#e8473a' : '#f0b52a', k < s.olaIdx, t); } }); Ar.dibujarCabezaMarca(ctx, B.x + Math.max(8, Math.min(B.w - 8, B.w * f)), B.y + B.h / 2, B.h * 0.62, t); }
      if (false) s.olas.forEach((o, k) => { if (o.grande || o.ultima) { const fx = B.x + B.w * (k + 0.5) / s.olas.length; ctx.fillStyle = o.ultima ? '#ff5a4a' : '#ffd23a'; ctx.beginPath(); ctx.moveTo(fx, B.y - 5); ctx.lineTo(fx + 5, B.y + 2); ctx.lineTo(fx - 5, B.y + 2); ctx.fill(); } });
      txt(lab, B.x + B.w / 2, B.y + B.h / 2 + 1, 11, '#fff', 'center', 'rgba(0,0,0,.6)');
      const jefe = s.zombis.find((z) => Z[z.tipo].jefe && z.estado !== 'muere'); if (jefe) { rr(B.x, B.y + 22, B.w, 10, 5, 'rgba(0,0,0,.5)'); rr(B.x + 1, B.y + 23, Math.max(0, (B.w - 2) * jefe.hp / jefe.hpMax), 8, 4, '#ff5a4a'); txt(Z[jefe.tipo].n, B.x + B.w / 2, B.y + 27, 9, '#fff'); }
    } else { rr(B.x, B.y, B.w, B.h, 8, 'rgba(0,0,0,.5)'); rr(B.x + 1, B.y + 1, (B.w - 2) * Math.min(1, s.t / niv.duracion), B.h - 2, 7, '#7dff7d'); txt('Plantas resisten: ' + Math.max(0, Math.ceil(niv.duracion - s.t)) + ' s', B.x + B.w / 2, B.y + B.h / 2 + 1, 11, '#fff', 'center', 'rgba(0,0,0,.6)'); }
    if (versus) { VS_ZOMBIS.forEach(([tp, co], i) => { const r = L.zb(i, VS_ZOMBIS.length); rr(r.x, r.y, r.w, r.h, 8, selZ === i ? '#9a3a7a' : '#4a1f3d', selZ === i ? '#ffe34a' : '#1c0a17'); ctx.save(); ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip(); Ar.dibujarZombi(ctx, { tipo: tp, id: i, hp: 1, hpMax: 1, arm: Z[tp].arm ? { k: Z[tp].arm.k } : null, dir: -1, estado: 'anda' }, r.x + r.w / 2, r.y + r.h * 0.78, Math.min(r.w, r.h) * 0.62, 0, { }); ctx.restore(); txt(String(co), r.x + r.w / 2, r.y + r.h - 7, 12, s.versus.cerebros < co ? '#ff8a6a' : '#ff9ad0', 'center', '#000'); }); }
    if (versus) txt(L.hor ? 'Planta: toca semilla y casilla · Zombis: elige y toca un carril' : 'Toca semilla/zombi y luego el carril', L.W / 2, L.H - 6, 11, '#fff', 'center', '#000');
    // tutorial
    if (tutorial && (!acabo)) { const m = TUT[tutorial.paso], w = Math.min(L.W - 40, 640); rr(L.W / 2 - w / 2, L.H - 62, w, 44, 12, 'rgba(0,0,0,.72)', '#ffe34a'); txt(m, L.W / 2, L.H - 40, L.hor ? 15 : 14, '#fff'); }
  }
  function posZ(z) { return { x: L.bx + z.x * L.cw, y: L.by + (z.filas ? 2.55 : z.r + 0.95) * L.ch }; }
  function dibujar() {
    const c = ctx; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#10151c'; c.fillRect(0, 0, canvas.width, canvas.height);
    const k = canvas.width / canvas.clientWidth, sh = shake ? (Math.random() - 0.5) * shake : 0;
    c.setTransform(k * L.esc, 0, 0, k * L.esc, k * L.ox + sh, k * L.oy + sh);
    c.save(); c.beginPath(); c.rect(0, 0, L.W, L.H); c.clip();
    Ar.dibujarFondo(c, L, niv, t);
    // celdas especiales
    for (let r = 0; r < FILAS; r++) for (let q = 0; q < COLS; q++) {
      const cel = s.celdas[M.idx(r, q)], X = px(q + 0.5), Y = py(r + 0.9);
      if (cel.hielo > 0) { c.fillStyle = 'rgba(190,235,255,.55)'; c.fillRect(px(q), py(r), L.cw, L.ch); }
      if (cel.pozo > 0) { c.fillStyle = '#2a1a0a'; c.beginPath(); c.ellipse(X, Y - 6, L.cw * 0.38, L.ch * 0.16, 0, 0, 6.3); c.fill(); }
      if (cel.base) Ar.dibujarBase(c, cel.base, X, Y, L.u, t);
      if (cel.tumba) Ar.dibujarTumba(c, X, Y, L.u * 1.1, niv.tipo === 'tumbas' ? 3 - cel.tumba : 0);
      if (cel.jarro) Ar.dibujarJarro(c, X, Y, L.u * 1.05, cel.jarro, t);
    }
    // cortadoras
    for (let r = 0; r < FILAS; r++) { const m = s.cort[r]; if (m.estado === 'lista') Ar.dibujarCortadora(c, L.hor ? L.bx - 22 : L.bx + 14, py(r + 0.95), L.hor ? L.u * 0.7 : L.u * 0.5, t, m.tipo, false); else if (m.estado === 'activa') Ar.dibujarCortadora(c, px(m.x) - 10, py(r + 0.95), L.u * 0.8, t, m.tipo, true); }
    // sorted por fila
    for (let r = 0; r < FILAS; r++) {
      for (let q = 0; q < COLS; q++) { const cel = s.celdas[M.idx(r, q)], p = cel.p; if (p) { const X = px(q + 0.5), Y = py(r + 0.92); Ar.dibujarPlanta(c, p.id, X, Y, L.u, t, { ataque: p.ataque, hp: p.hp / p.hpMax, fuse: P[p.id].fuse ? p.fuse : null, arma: p.arma, mastica: p.mastica, preso: p.preso, dorm: p.dorm, ph: p.pid * 0.37, edad: p.t }); } if (cel.esc) Ar.dibujarEscudo(c, px(q + 0.5), py(r + 0.92), L.u, t, cel.esc.hp / cel.esc.hpMax); }
      const zs = s.zombis.filter((z) => (z.filas ? r === 2 : z.r === r)).sort((a, b) => b.x - a.x);
      for (const z of zs) { if (!M.visibleEn(s, z.r, z.x) && !z.hip) continue; const pp = posZ(z);
        if (!z._sinBrazo && z.hp < z.hpMax * 0.5 && z.estado !== 'muere' && !['perrillo', 'pulidora', 'honda', 'moho'].includes(z.tipo) && !Z[z.tipo].grande) { z._sinBrazo = true; if (!Ar.A.reducir) parts.push({ brazo: 1, x: pp.x - L.u * 0.25 * (z.dir || -1) * -1, y: pp.y - L.u * 0.62, vx: (z.dir === 1 ? -1 : 1) * 40, vy: -120, g: 520, rot: 0, vr: 9, suelo: pp.y - 4, vida: 1.4, v0: 1.4, col: (z.tipo === 'corredor' || z.tipo === 'vallista' || z.tipo === 'pertiguista' || z.tipo === 'enano') ? '#9aae88' : '#93a585' }); } z.flash = flash[z.id] || 0; Ar.dibujarZombi(c, z, pp.x, pp.y, L.u, t, {}); if (z.hp < z.hpMax && z.estado !== 'muere' && !Z[z.tipo].jefe && z.hp > 0) { } }
      for (const b of s.bolas) if (b.r === r) Ar.dibujarBola(c, b, px(b.x), py(r + 0.95), L.u, t);
    }
    // proyectiles
    for (const q of s.proy) Ar.dibujarProy(c, q, px(q.x), py(q.arco ? q.r + 0.5 : q.r), L.u, t);
    // niebla
    if (niv.niebla && s.t >= s.nieblaOff) Ar.dibujarNiebla(c, L, t, (r, x) => M.visibleEn(s, r, x));
    // objetos
    for (const q of s.monedas) Ar.dibujarMoneda(c, px(q.x), py(q.y), Math.max(14, L.cw * 0.2), t + q.id, q.val);
    for (const q of s.soles) { const a = q.vida < 2.5 && !q.cae ? 0.5 + 0.5 * Math.sin(t * 14) : 1; c.globalAlpha = a; Ar.dibujarSol(c, px(q.x), py(q.y), Math.max(18, L.cw * 0.27), t + q.id, q.val); c.globalAlpha = 1; }
    // cursor / vista previa
    const target = hover || (cur.vis ? { r: cur.r, c: cur.c } : null);
    if (target) {
      const id = versus ? (sel >= 0 ? VS_PLANTAS[sel] : null) : (sel >= 0 ? ((s.cinta || niv.mano) ? s.cola[sel] : (s.cartas[sel] || {}).id) : null);
      const ok = id && P[id] ? M.puedePlantarEn(s, id, target.r, target.c) : palaOn;
      c.fillStyle = id ? (ok ? 'rgba(255,255,255,.28)' : 'rgba(255,60,60,.3)') : 'rgba(255,255,255,.16)'; c.fillRect(px(target.c), py(target.r), L.cw, L.ch);
      if (id && ok && P[id]) { c.globalAlpha = 0.55; Ar.dibujarPlanta(c, id, px(target.c + 0.5), py(target.r + 0.92), L.u, t, {}); c.globalAlpha = 1; }
      if (id === 'bola' || id === 'bolagr' || id === 'bomba') { c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(px(0), py(target.r), L.cw * COLS, L.ch); }
      if (palaOn) { txt('⛏', px(target.c + 0.5), py(target.r + 0.5), 34, '#fff', 'center', '#000'); }
      c.strokeStyle = cur.vis ? '#ffe34a' : 'rgba(255,255,255,.5)'; c.lineWidth = 3; c.strokeRect(px(target.c) + 2, py(target.r) + 2, L.cw - 4, L.ch - 4);
    }
    // arrastre
    if (drag && drag.tipo === 'semilla' && drag.mov) { const id = versus ? VS_PLANTAS[drag.i] : ((s.cinta || niv.mano) ? s.cola[drag.i] : (s.cartas[drag.i] || {}).id); if (id && P[id]) { c.globalAlpha = 0.8; Ar.dibujarPlanta(c, id, ptr.x, ptr.y + L.u * 0.4, L.u * 1.1, t, {}); c.globalAlpha = 1; } }
    // particulas
    for (const p of parts) {
      const a = Math.max(0, Math.min(1, p.vida / p.v0)); c.globalAlpha = a;
      if (p.premio) { c.globalAlpha = 1; const sc = 0.6 + p.k * 1.0; c.save(); c.translate(p.x, p.y); c.scale(sc, sc); c.rotate(t * 0.8); for (let k = 0; k < 12; k++) { c.rotate(Math.PI / 6); c.fillStyle = 'rgba(255,230,120,.35)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-7, -70); c.lineTo(7, -70); c.closePath(); c.fill(); } c.restore();
        c.save(); c.translate(p.x, p.y); c.scale(sc, sc); c.rotate(Math.sin(t * 3) * 0.08); const gg = c.createLinearGradient(0, -34, 0, 34); gg.addColorStop(0, '#fff3b0'); gg.addColorStop(1, '#e0a400'); c.fillStyle = gg; c.strokeStyle = '#7a5200'; c.lineWidth = 3; c.beginPath(); if (c.roundRect) c.roundRect(-24, -32, 48, 64, 8); else c.rect(-24, -32, 48, 64); c.fill(); c.stroke();
        c.fillStyle = '#4f9a32'; c.beginPath(); c.ellipse(0, -4, 11, 15, 0, 0, 6.3); c.fill(); c.strokeStyle = '#1f3a14'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#7fd05a'; c.beginPath(); c.ellipse(-3, -9, 4, 6, -0.4, 0, 6.3); c.fill(); c.restore(); continue; }
      if (p.vuela) { c.globalAlpha = 1; Ar.dibujarSol(c, p.x, p.y, Math.max(10, L.cw * 0.27) * (1 - Math.min(1, p.k) * 0.5), t, p.val); continue; }
      if (p.brazo) { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.lineCap = 'round'; c.strokeStyle = p.col; c.lineWidth = L.u * 0.06; c.beginPath(); c.moveTo(-L.u * 0.1, 0); c.lineTo(L.u * 0.09, 0); c.stroke(); c.fillStyle = p.col; c.beginPath(); c.arc(L.u * 0.11, 0, L.u * 0.04, 0, 6.3); c.fill(); c.restore(); continue; }
      if (p.splat) { const k = 1 - a; c.fillStyle = p.col; c.beginPath(); c.ellipse(p.x, p.y, 6 + k * 12, 9 + k * 6, 0, 0, 6.3); c.fill(); continue; }
      if (p.txt) txt(p.txt, p.x, p.y, 18, p.col, 'center', '#000'); else if (p.anillo) { c.strokeStyle = p.col; c.lineWidth = 5 * a; c.beginPath(); c.arc(p.x, p.y, p.anillo * (1 - a), 0, 6.3); c.stroke(); } else { c.fillStyle = p.col; c.beginPath(); c.arc(p.x, p.y, p.r * (0.5 + a), 0, 6.3); c.fill(); }
    }
    c.globalAlpha = 1; c.restore();
    c.save(); c.beginPath(); c.rect(0, 0, L.W, L.H); c.clip(); dibujarHUD();
    if (banner) { const pas = banner.d - banner.t, a = Math.max(0, Math.min(1, banner.t / 0.4, pas / 0.15 + 0.2)), pop = banner.grande && !Ar.A.reducir ? 1 + 0.35 * Math.max(0, 1 - pas / 0.22) : 1, sz = banner.grande ? (L.hor ? 38 : 28) : (L.hor ? 26 : 22);
      c.globalAlpha = a; c.save(); c.translate(L.W / 2, L.H * 0.44); c.scale(pop, pop); if (!banner.grande) rr(-260, -24, 520, 48, 14, 'rgba(0,0,0,.55)');
      ctx.font = `900 ${Math.round(sz * AJ.accesibilidad.texto)}px system-ui,-apple-system,Segoe UI,Roboto,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      if (banner.grande) { ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(40,10,0,.85)'; ctx.strokeText(banner.txt, 0, 0); } ctx.fillStyle = banner.col; ctx.fillText(banner.txt, 0, 0); c.restore(); c.globalAlpha = 1; }
    if (AJ.graficos.mostrarFps) txt(Math.round(fps) + ' FPS', L.W - 40, L.H - 12, 11, '#fff', 'center', '#000');
    c.restore();
  }
  function bucle(ts) {
    raf = requestAnimationFrame(bucle); if (destruida) return;
    const lim = AJ.graficos.fps; if (lim && lim < 60 && ts - last < 1000 / lim - 2) return;
    const dt = Math.min(0.1, (ts - last) / 1000 || 0.016); last = ts;
    frames++; Ar.A.cuadro++; tFPS += dt; if (tFPS >= 1) { fps = frames / tFPS; frames = 0; tFPS = 0; if (AJ.graficos.auto && !pausa) { if (fps < 24) { tAuto++; if (tAuto >= 3 && hooks.bajarCalidad) { tAuto = 0; hooks.bajarCalidad(); } } else tAuto = 0; } }
    actualizar(pausa ? 0 : dt); dibujar();
  }
  raf = requestAnimationFrame((ts) => { last = ts; bucle(ts); });
  const onVis = () => { if (document.hidden) { if (hooks.guardar && !s.fin && !versus) hooks.guardar(M.serializar(s), s); if (hooks.ocultar) hooks.ocultar(); } };
  document.addEventListener('visibilitychange', onVis);
  let wl = null; try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then((w) => { wl = w; }).catch(() => {}); } catch (e) { /* sin wake lock */ }
  if (niv.tutorial === undefined) niv.tutorial = false;
  const API = {
    s, niv, destruir() { destruida = true; cancelAnimationFrame(raf); canvas.removeEventListener('pointerdown', onDown); canvas.removeEventListener('pointermove', onMove); canvas.removeEventListener('pointerup', onUp); canvas.removeEventListener('pointercancel', onUp); removeEventListener('keydown', onKey); document.removeEventListener('visibilitychange', onVis); if (ro) ro.disconnect(); try { wl && wl.release(); } catch (e) { /* nada */ } },
    pausar(v) { pausa = v; S.pausarAudio && 0; }, get pausada() { return pausa; }, resultado, serializar() { return M.serializar(s); },
    setVel(v) { vel = v; }, get vel() { return vel; }, aviso, refrescar() { Ar.A.dalt = AJ.accesibilidad.dalt; Ar.A.reducir = AJ.accesibilidad.reducir; Ar.A.sombras = AJ.graficos.sombras && preset().sombras; Ar.A.calidad = AJ.graficos.calidad === 'baja' ? 0 : 2; s.autoSol = AJ.accesibilidad.autoSol ? 3 : 0; ajustarCanvas(); },
    terminarAhora() { if (!s.fin) { s.fin = 'derrota'; acabo = true; hooks.fin && hooks.fin(resultado()); } }, cursor: cur, get sel() { return sel; }, fps: () => fps,
  };
  return API;
}
