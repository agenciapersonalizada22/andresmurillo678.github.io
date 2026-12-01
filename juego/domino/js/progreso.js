// Progreso local: estadisticas, fichas virtuales (solo juego, sin dinero real) y logros con ids estables para la plataforma.
import { CLAVES, leer, escribir, mezclar } from './almacen.js';

export const LOGROS = [
  { id: 'primera_mano', nombre: 'Primera mano', desc: 'Gana una mano.' },
  { id: 'primera_partida', nombre: 'Campeón', desc: 'Gana una partida completa.' },
  { id: 'capicua', nombre: '¡Capicúa!', desc: 'Cierra una mano con una ficha que encaja en los dos extremos.' },
  { id: 'capicua_5', nombre: 'Rey del capicúa', desc: 'Consigue 5 capicúas.' },
  { id: 'tranque_ganado', nombre: 'Maestro del tranque', desc: 'Gana una mano trancada con la menor suma.' },
  { id: 'cierra_doble', nombre: 'Doble final', desc: 'Gana una mano saliéndote con un doble.' },
  { id: 'pase_justo', nombre: 'Toc, toc', desc: 'Pasa sin remedio 5 veces en una misma partida.' },
  { id: 'victoria_parejas', nombre: 'Pareja de ases', desc: 'Gana una partida en parejas.' },
  { id: 'victoria_todos', nombre: 'Cada quien por su lado', desc: 'Gana una partida de todos contra todos.' },
  { id: 'victoria_duelo', nombre: 'Duelista', desc: 'Gana un duelo con pozo.' },
  { id: 'vs_experto', nombre: 'Domador de expertos', desc: 'Gana una partida con un bot Experto en la mesa.' },
  { id: 'doble_nueve', nombre: 'Nueve de nueve', desc: 'Gana una partida de doble nueve.' },
  { id: 'doble_doce', nombre: 'Doce docenas', desc: 'Gana una partida de doble doce.' },
  { id: 'zapatero', nombre: 'Zapatero', desc: 'Gana una partida sin que el rival anote ningún punto.' },
  { id: 'racha_3', nombre: 'En racha', desc: 'Gana 3 manos seguidas.' },
  { id: 'mesa_amigos', nombre: 'Mesa de amigos', desc: 'Gana una partida multijugador con humanos.' },
  { id: 'veterano', nombre: 'Veterano', desc: 'Juega 25 partidas.' },
  { id: 'cien_manos', nombre: 'Cien manos', desc: 'Juega 100 manos.' },
  { id: 'mil_puntos', nombre: 'Coleccionista', desc: 'Acumula 1000 puntos en total.' },
  { id: 'apostador', nombre: 'Buen apostador', desc: 'Gana una partida apostando 50 fichas virtuales o más.' },
  { id: 'banca', nombre: 'Banca virtual', desc: 'Llega a 3000 fichas virtuales.' },
  { id: 'tutorial', nombre: 'Aprendiz', desc: 'Completa el tutorial.' },
  { id: 'sin_robar', nombre: 'Mano limpia', desc: 'Gana un duelo sin robar del pozo.' },
  { id: 'diario_primero', nombre: 'Reto del día', desc: 'Gana tu primer reto del día.' },
  { id: 'diario_racha_3', nombre: 'Tres días seguidos', desc: 'Gana el reto del día 3 días seguidos.' },
  { id: 'diario_racha_7', nombre: 'Semana perfecta', desc: 'Gana el reto del día 7 días seguidos.' },
  { id: 'diario_20', nombre: 'Constante', desc: 'Gana 20 retos del día.' }
];
// Modos de puntaje para la plataforma (las fichas virtuales NO entran al ranking).
export const PUNTAJES = [
  { id: 'victorias', nombre: 'Partidas ganadas', mayorEsMejor: true, tope: 100000, unidad: 'victorias' },
  { id: 'puntos', nombre: 'Puntos anotados', mayorEsMejor: true, tope: 1000000, unidad: 'pts' },
  { id: 'capicuas', nombre: 'Capicúas', mayorEsMejor: true, tope: 100000, unidad: 'capicúas' }
];
export const FICHAS_INICIO = 1000;

/* ---------- reto del dia: misma mesa (modo, variante, reglas, rivales y fichas repartidas) para todos cada dia ---------- */
export const fechaHoy = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
export const diaNum = (f) => { const [a, m, d] = f.split('-').map(Number); return Math.round(Date.UTC(a, m - 1, d) / 864e5); };
const hashF = (f) => { let h = 2166136261; for (let i = 0; i < f.length; i++) { h ^= f.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
export function retoDiario(f = fechaHoy()) {
  let a = hashF(f); const r = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const modos = ['parejas', 'todos', 'duelo'], modo = modos[Math.floor(r() * 3)], variante = [6, 6, 9, 12][Math.floor(r() * 4)];
  const n = modo === 'parejas' ? 4 : modo === 'duelo' ? 2 : 3 + Math.floor(r() * 2), meta = modo === 'duelo' ? 50 : [50, 100][Math.floor(r() * 2)], capicua = [0, 25, 50][Math.floor(r() * 3)], puntuacion = r() < 0.7 ? 'todas' : 'rivales';
  const x = r(), niveles = []; for (let i = 0; i < n - 1; i++) niveles.push(x < 0.3 ? 1 : x < 0.75 ? (i === 0 ? 2 : 1) : 2);
  return { fecha: f, reglas: { modo, variante, n, meta, capicua, puntuacion, tiempo: 0, apuesta: 0, robo: true }, niveles, semilla: (hashF(f + 'b') % 2000000000) + 1, bono: 60 + 25 * niveles.filter((v) => v === 2).length + (variante - 6) * 5 };
}
export const NOMBRE_NIVEL = ['Novato', 'Normal', 'Experto'];

const BASE = {
  partidas: 0, victorias: 0, manos: 0, manosGanadas: 0, racha: 0, mejorRacha: 0, puntos: 0, mejorPartida: 0,
  capicuas: 0, tranques: 0, pases: 0, robos: 0, jugadas: 0, mpVictorias: 0, fichas: FICHAS_INICIO, mejorFichas: FICHAS_INICIO, ganadoApuestas: 0,
  v6: 0, v9: 0, v12: 0, diario: { ultimo: '', racha: 0, mejor: 0, total: 0 }, logros: {}
};
export const Progreso = { datos: { ...BASE, logros: {} }, alLogro: null, alDiario: null, diarioActivo: '' };
Progreso.diarioHecho = () => Progreso.datos.diario.ultimo === fechaHoy();
let mano = { pases: 0, robos: 0 }, partida = { pases: 0, robos: 0 };
let guardarId = 0;

Progreso.cargar = () => { const g = leer(CLAVES.progreso, {}); Progreso.datos = mezclar(BASE, g); Progreso.datos.logros = { ...(g.logros || {}) }; return Progreso.datos; };
Progreso.guardar = () => { clearTimeout(guardarId); guardarId = 0; escribir(CLAVES.progreso, Progreso.datos); };
const diferir = () => { if (!guardarId) guardarId = setTimeout(Progreso.guardar, 600); };
Progreso.borrar = () => { Progreso.datos = { ...BASE, logros: {} }; Progreso.guardar(); };
export function dar(id) {
  const d = Progreso.datos;
  if (d.logros[id]) return;
  d.logros[id] = Date.now();
  const l = LOGROS.find((x) => x.id === id);
  if (l && Progreso.alLogro) Progreso.alLogro(l);
}
Progreso.dar = dar;

/* Fichas virtuales: apuesta por partida (cada humano la paga al empezar). Si te quedas sin fichas se te prestan 200. */
Progreso.pagarApuesta = (n) => {
  const d = Progreso.datos;
  if (!n) return true;
  if (d.fichas < n) return false;
  d.fichas -= n; Progreso.guardar(); return true;
};
Progreso.recargaSiVacio = () => { const d = Progreso.datos; if (d.fichas < 10) { d.fichas = 200; Progreso.guardar(); return true; } return false; };
Progreso.cobrarApuesta = (premio) => {
  const d = Progreso.datos; d.fichas += premio; d.ganadoApuestas += premio;
  if (d.fichas > d.mejorFichas) d.mejorFichas = d.fichas;
  if (d.fichas >= 3000) dar('banca');
  Progreso.guardar();
};

// ctx: { yo, unidad (mi unidad), v (vista actual), tipos (['bot0','humano'...]), multi, cfg, apostado }
Progreso.evento = (ev, ctx) => {
  const d = Progreso.datos, yo = ctx.yo;
  switch (ev.t) {
    case 'reparto': mano = { pases: 0, robos: 0 }; if (ev.ronda === 1) partida = { pases: 0, robos: 0 }; break;
    case 'jugar': if (ev.j === yo) d.jugadas++; break;
    case 'pase': if (ev.j === yo) { d.pases++; mano.pases++; partida.pases++; if (partida.pases >= 5) dar('pase_justo'); } break;
    case 'robo': if (ev.j === yo) { d.robos++; mano.robos++; partida.robos++; } break;
    case 'fin': finMano(ev, ctx); break;
    default: break;
  }
  diferir();
};

function finMano(ev, ctx) {
  const d = Progreso.datos, yo = ctx.yo, u = ctx.unidad, cfg = ctx.cfg || {};
  d.manos++;
  if (d.manos >= 100) dar('cien_manos');
  const gano = ev.unidad === u;
  if (gano) {
    d.manosGanadas++; d.racha++; d.puntos += ev.pts;
    if (d.racha > d.mejorRacha) d.mejorRacha = d.racha;
    dar('primera_mano');
    if (d.racha >= 3) dar('racha_3');
    if (d.puntos >= 1000) dar('mil_puntos');
    if (ev.tipo === 'tranque') { d.tranques++; dar('tranque_ganado'); }
    if (ev.ganador === yo && ev.tipo === 'domino' && ev.ultima != null && ctx.esDoble && ctx.esDoble(ev.ultima)) dar('cierra_doble');
    if (ev.ganador === yo && ev.capicua) { d.capicuas++; dar('capicua'); if (d.capicuas >= 5) dar('capicua_5'); }
  } else d.racha = 0;
  if (ev.partida) {
    d.partidas++;
    if (d.partidas >= 25) dar('veterano');
    if (ev.campeon === u) {
      d.victorias++; d['v' + cfg.variante] = (d['v' + cfg.variante] || 0) + 1;
      d.mejorPartida = Math.max(d.mejorPartida, ev.puntos[u]);
      dar('primera_partida');
      if (cfg.modo === 'parejas') dar('victoria_parejas'); else if (cfg.modo === 'todos') dar('victoria_todos'); else dar('victoria_duelo');
      if (cfg.variante === 9) dar('doble_nueve'); if (cfg.variante === 12) dar('doble_doce');
      if ((ctx.tipos || []).includes('bot2')) dar('vs_experto');
      if (ev.puntos.every((p, i) => i === u || p === 0)) dar('zapatero');
      if (cfg.modo === 'duelo' && partida.robos === 0) dar('sin_robar');
      if (ctx.multi) { d.mpVictorias++; dar('mesa_amigos'); }
      if ((ctx.apostado | 0) >= 50) dar('apostador');
      if (Progreso.diarioActivo && !ctx.multi) {
        const f = Progreso.diarioActivo, dd = d.diario; Progreso.diarioActivo = '';
        if (f === fechaHoy() && dd.ultimo !== f) {
          dd.racha = dd.ultimo && diaNum(f) - diaNum(dd.ultimo) === 1 ? dd.racha + 1 : 1; dd.ultimo = f; dd.total++; dd.mejor = Math.max(dd.mejor, dd.racha);
          const bono = retoDiario(f).bono + Math.min(10, dd.racha - 1) * 10; d.fichas += bono; d.mejorFichas = Math.max(d.mejorFichas, d.fichas);
          dar('diario_primero'); if (dd.racha >= 3) dar('diario_racha_3'); if (dd.racha >= 7) dar('diario_racha_7'); if (dd.total >= 20) dar('diario_20');
          if (Progreso.alDiario) Progreso.alDiario({ bono, racha: dd.racha });
        }
      }
    }
  }
  Progreso.guardar();
}
