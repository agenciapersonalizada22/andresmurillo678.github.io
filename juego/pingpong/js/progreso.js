// Logros, estadisticas y recompensas (puro). Los ids de logro cumplen [a-z0-9_]{1,40}.
import { recompensa } from './economia.js';
import { RIVALES } from './torneo.js';

/* ---------- reto del dia: mismo rival, dificultad y formato para todos cada dia (semilla = fecha local) ---------- */
export const fechaHoy = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
export const diaNum = (f) => { const [a, m, d] = f.split('-').map(Number); return Math.round(Date.UTC(a, m - 1, d) / 864e5); };
const hash = (f) => { let h = 2166136261; for (let i = 0; i < f.length; i++) { h ^= f.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
export function retoDiario(f = fechaHoy()) {
  let a = hash(f); const r = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const rival = RIVALES[Math.floor(r() * RIVALES.length)], x = r(), dif = x < 0.4 ? 'normal' : x < 0.8 ? 'dificil' : 'experto';
  const puntos = r() < 0.5 ? 7 : 11, mejorDe = r() < 0.5 ? 1 : 3, inicio = r() < 0.5 ? 0 : 1;
  return { fecha: f, rival: rival.id, dif, puntos, mejorDe, inicio, bono: 30 + ({ normal: 0, dificil: 15, experto: 30 }[dif]) };
}
/* ---------- escalera: 9 rivales de dificultad creciente; el premio se cobra la primera vez que superas cada escalon ---------- */
export const ESCALERA = [
  { rival: 'lalo', dif: 'facil', puntos: 7, mejorDe: 1 }, { rival: 'mei', dif: 'facil', puntos: 11, mejorDe: 1 }, { rival: 'kenji', dif: 'normal', puntos: 7, mejorDe: 1 },
  { rival: 'ana', dif: 'normal', puntos: 11, mejorDe: 3 }, { rival: 'sofia', dif: 'dificil', puntos: 7, mejorDe: 1 }, { rival: 'bruno', dif: 'dificil', puntos: 11, mejorDe: 3 },
  { rival: 'tomas', dif: 'experto', puntos: 7, mejorDe: 1 }, { rival: 'nadia', dif: 'experto', puntos: 11, mejorDe: 3 }, { rival: 'dante', dif: 'experto', puntos: 11, mejorDe: 5 }
];
export const premioEscalon = (i) => 20 + 10 * i;
const DIARIO0 = () => ({ ultimo: '', racha: 0, mejor: 0, total: 0 });
export const diarioHecho = (p) => !!p.diario && p.diario.ultimo === fechaHoy();
/* Aplica una victoria del reto del dia a p: una sola vez por fecha. Devuelve {bono, racha, nuevo}. */
export function aplicarDiario(p, fecha) {
  const d = p.diario = Object.assign(DIARIO0(), p.diario || {});
  if (fecha !== fechaHoy() || d.ultimo === fecha) return { bono: 0, racha: d.racha, nuevo: false };
  d.racha = d.ultimo && diaNum(fecha) - diaNum(d.ultimo) === 1 ? d.racha + 1 : 1;
  d.ultimo = fecha; d.total++; d.mejor = Math.max(d.mejor, d.racha);
  return { bono: retoDiario(fecha).bono + Math.min(10, d.racha - 1) * 5, racha: d.racha, nuevo: true };
}
export const LOGROS = [
  { id: 'primer_punto', nombre: 'Primer punto', desc: 'Gana tu primer punto.' },
  { id: 'primera_victoria', nombre: 'Primera victoria', desc: 'Gana un partido.' },
  { id: 'diez_victorias', nombre: 'Jugador de club', desc: 'Gana 10 partidos.' },
  { id: 'cincuenta_victorias', nombre: 'Veterano', desc: 'Gana 50 partidos.' },
  { id: 'rally_10', nombre: 'Intercambio', desc: 'Llega a un rally de 10 golpes.' },
  { id: 'rally_25', nombre: 'Maratón', desc: 'Llega a un rally de 25 golpes.' },
  { id: 'rally_50', nombre: 'Sin fin', desc: 'Llega a un rally de 50 golpes.' },
  { id: 'victoria_dificil', nombre: 'Rival duro', desc: 'Gana en dificultad Difícil.' },
  { id: 'victoria_experto', nombre: 'Maestro', desc: 'Gana en dificultad Experto.' },
  { id: 'torneo_campeon', nombre: 'Campeón', desc: 'Gana un torneo.' },
  { id: 'torneos_5', nombre: 'Leyenda del torneo', desc: 'Gana 5 torneos.' },
  { id: 'entrenador', nombre: 'Constancia', desc: 'Devuelve 100 pelotas en el entrenamiento.' },
  { id: 'racha_5', nombre: 'En racha', desc: 'Encadena 5 victorias seguidas.' },
  { id: 'ace', nombre: 'Ace', desc: 'Gana un punto directo con tu saque.' },
  { id: 'aces_25', nombre: 'Saque letal', desc: 'Consigue 25 aces.' },
  { id: 'paliza', nombre: 'Paliza', desc: 'Gana un juego 11-0.' },
  { id: 'remontada', nombre: 'Remontada', desc: 'Gana un partido tras perder el primer juego.' },
  { id: 'dobles_ganado', nombre: 'Buen compañero', desc: 'Gana un partido de dobles.' },
  { id: 'online_victoria', nombre: 'Campeón online', desc: 'Gana una partida online.' },
  { id: 'comprador', nombre: 'Primera compra', desc: 'Desbloquea un objeto en la tienda.' },
  { id: 'coleccionista', nombre: 'Coleccionista', desc: 'Desbloquea 5 objetos.' },
  { id: 'ahorrador', nombre: 'Ahorrador', desc: 'Gana 1.000 monedas en total.' },
  { id: 'escalera_3', nombre: 'Escalando', desc: 'Supera 3 escalones de la Escalera.' },
  { id: 'escalera_6', nombre: 'A medio camino', desc: 'Supera 6 escalones de la Escalera.' },
  { id: 'escalera_completa', nombre: 'Cima de la Escalera', desc: 'Supera los 9 escalones de la Escalera.' },
  { id: 'diario_primero', nombre: 'Reto del día', desc: 'Gana tu primer reto del día.' },
  { id: 'diario_racha_3', nombre: 'Tres días seguidos', desc: 'Gana el reto del día 3 días seguidos.' },
  { id: 'diario_racha_7', nombre: 'Semana perfecta', desc: 'Gana el reto del día 7 días seguidos.' },
  { id: 'diario_20', nombre: 'Constante', desc: 'Gana 20 retos del día.' }
];
export const PUNTAJES = [
  { id: 'victorias', nombre: 'Victorias', unidad: 'vict.' }, { id: 'rally', nombre: 'Rally máximo', unidad: 'golpes' },
  { id: 'torneos', nombre: 'Torneos ganados', unidad: 'torneos' }, { id: 'online', nombre: 'Victorias online', unidad: 'vict.' }
];
export const TOPES = { victorias: 100000, rally: 1000, torneos: 10000, online: 100000 };

/* Aplica el resultado de una partida/sesion al progreso. Devuelve {monedas, logros:[ids nuevos]}. Modifica p. */
export function registrar(p, r) {
  const s = p.stats; let monedas = 0, dia = null;
  if (r.modo === 'libre' || r.modo === 'torneo' || r.modo === 'online') {
    s.partidos++; s.puntosGanados += r.puntosGanados || 0; s.puntosPerdidos += r.puntosPerdidos || 0; s.aces += r.aces || 0;
    if (r.modo === 'online') s.onlinePartidos++;
    if (r.gano) {
      s.victorias++; s.racha++; s.mejorRacha = Math.max(s.mejorRacha, s.racha);
      if (r.modo === 'online') s.onlineVictorias++;
      if (r.dobles) s.dobles++;
      if (r.dif === 'normal' || r.dif === 'dificil' || r.dif === 'experto' || r.modo === 'online') s.victoriasDif++;
    } else { s.derrotas++; s.racha = 0; }
    s.rallyMax = Math.max(s.rallyMax, r.rally || 0);
  } else if (r.modo === 'reto') s.retoMax = Math.max(s.retoMax, r.rally || 0);
  else if (r.modo === 'entreno') { s.aciertosEntreno += r.aciertos || 0; s.rachaEntreno = Math.max(s.rachaEntreno, r.mejorRacha || 0); }
  s.golpes += r.golpes || 0;
  if (r.torneoCampeon) s.torneos++;
  if (r.diario && r.gano && r.modo === 'libre') dia = aplicarDiario(p, r.diario);
  let bonoEsc = 0;
  if (r.escalera >= 0 && r.gano && r.modo === 'libre') {
    const e = p.escalera = Object.assign({ max: 0 }, p.escalera || {});
    if (r.escalera === e.max && r.escalera < ESCALERA.length) { e.max = r.escalera + 1; bonoEsc = premioEscalon(r.escalera); }
  }
  monedas = recompensa(r) + (r.torneoCampeon ? r.premioTorneo || 0 : 0) + (dia ? dia.bono : 0) + bonoEsc;
  p.monedas += monedas; p.totalMonedas += monedas;
  return { monedas, dia, escalon: bonoEsc ? r.escalera + 1 : 0, logros: nuevosLogros(p, r) };
}
export function nuevosLogros(p, r = {}) {
  const s = p.stats, ok = {
    primer_punto: s.puntosGanados >= 1, primera_victoria: s.victorias >= 1, diez_victorias: s.victorias >= 10, cincuenta_victorias: s.victorias >= 50,
    rally_10: Math.max(s.rallyMax, s.retoMax) >= 10, rally_25: Math.max(s.rallyMax, s.retoMax) >= 25, rally_50: Math.max(s.rallyMax, s.retoMax) >= 50,
    victoria_dificil: !!(r.gano && r.dif === 'dificil'), victoria_experto: !!(r.gano && r.dif === 'experto'),
    torneo_campeon: s.torneos >= 1, torneos_5: s.torneos >= 5, entrenador: s.aciertosEntreno >= 100, racha_5: s.mejorRacha >= 5,
    ace: s.aces >= 1, aces_25: s.aces >= 25, paliza: !!r.paliza, remontada: !!(r.gano && r.remontada), dobles_ganado: s.dobles >= 1,
    online_victoria: s.onlineVictorias >= 1, comprador: s.compras >= 1, coleccionista: s.compras >= 5, ahorrador: p.totalMonedas >= 1000,
    escalera_3: !!(p.escalera && p.escalera.max >= 3), escalera_6: !!(p.escalera && p.escalera.max >= 6), escalera_completa: !!(p.escalera && p.escalera.max >= ESCALERA.length),
    diario_primero: !!(p.diario && p.diario.total >= 1), diario_racha_3: !!(p.diario && p.diario.mejor >= 3), diario_racha_7: !!(p.diario && p.diario.mejor >= 7), diario_20: !!(p.diario && p.diario.total >= 20)
  };
  const nuevos = LOGROS.filter((l) => ok[l.id] && !p.logros[l.id]).map((l) => l.id);
  nuevos.forEach((id) => { p.logros[id] = Date.now(); });
  return nuevos;
}
/* Valores para el ranking (con tope; las victorias solo cuentan dificultad Normal o mas, o online). */
export function valoresRanking(p) {
  const s = p.stats, t = TOPES;
  return { victorias: Math.min(s.victoriasDif | 0, t.victorias), rally: Math.min(Math.max(s.rallyMax, s.retoMax) | 0, t.rally), torneos: Math.min(s.torneos | 0, t.torneos), online: Math.min(s.onlineVictorias | 0, t.online) };
}
