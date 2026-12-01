// Escalera de Ping Pong: escalones validos, premio solo la primera vez, logros. node juego/pingpong/pruebas/escalera.test.mjs
const { ESCALERA, premioEscalon, registrar } = await import('../js/progreso.js');
const { progresoNuevo } = await import('../js/almacen.js');
const { RIVALES } = await import('../js/torneo.js');
const { DIFICULTADES } = await import('../js/bots.js');
let ok = 0, mal = 0; const chk = (c, m) => { if (c) ok++; else { mal++; console.log('FALLA ' + m); } };
chk(ESCALERA.length === 9, '9 escalones');
const orden = ['facil', 'normal', 'dificil', 'experto'];
ESCALERA.forEach((s, i) => {
  chk(RIVALES.some((r) => r.id === s.rival) && DIFICULTADES[s.dif], 'rival y dificultad existen ' + i);
  chk([7, 11].includes(s.puntos) && [1, 3, 5].includes(s.mejorDe), 'formato ' + i);
  if (i) chk(orden.indexOf(s.dif) >= orden.indexOf(ESCALERA[i - 1].dif), 'dificultad no baja ' + i);
});
chk(new Set(ESCALERA.map((s) => s.rival)).size === 9, 'rivales distintos');
const p = progresoNuevo(), gana = (i, g = true) => registrar(p, { modo: 'libre', gano: g, dif: ESCALERA[i].dif, mejorDe: ESCALERA[i].mejorDe, puntosGanados: 11, puntosPerdidos: 5, escalera: i });
let r = gana(0); chk(p.escalera.max === 1 && r.escalon === 1, 'primer escalon abre el siguiente');
const m1 = p.monedas; r = gana(0); chk(p.escalera.max === 1 && !r.escalon, 'repetir un escalon no vuelve a pagar el premio'); chk(p.monedas - m1 < premioEscalon(0) + 60, 'repetir paga solo la recompensa normal');
r = gana(1, false); chk(p.escalera.max === 1, 'perder no avanza');
r = gana(5); chk(p.escalera.max === 1 && !r.escalon, 'no se puede saltar escalones');
p.escalera.max = 0; for (let i = 0; i < 9; i++) gana(i);
chk(p.escalera.max === 9 && p.logros.escalera_3 && p.logros.escalera_6 && p.logros.escalera_completa, 'completar la escalera da los 3 logros');
chk(premioEscalon(8) > premioEscalon(0), 'el premio crece');
console.log(mal ? mal + ' FALLOS' : ok + ' pruebas OK'); process.exit(mal ? 1 : 0);
