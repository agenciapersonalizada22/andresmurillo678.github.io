// Reto del dia de Ping Pong: determinista, valido y con rachas/bono coherentes. node juego/pingpong/pruebas/diario.test.mjs
const { retoDiario, fechaHoy, diaNum, aplicarDiario, nuevosLogros } = await import('../js/progreso.js');
const { progresoNuevo } = await import('../js/almacen.js');
const { RIVALES } = await import('../js/torneo.js');
let ok = 0, mal = 0; const chk = (c, m) => { if (c) ok++; else { mal++; console.log('FALLA ' + m); } };
chk(JSON.stringify(retoDiario('2026-03-05')) === JSON.stringify(retoDiario('2026-03-05')), 'mismo dia, mismo reto');
const vistos = new Set(), difs = new Set();
for (let d = 0; d < 400; d++) {
  const f = fechaHoy(new Date(Date.UTC(2026, 0, 1 + d, 12))), r = retoDiario(f); vistos.add(JSON.stringify(r)); difs.add(r.dif);
  chk(RIVALES.some((x) => x.id === r.rival), 'rival ' + f); chk(['normal', 'dificil', 'experto'].includes(r.dif), 'dif ' + f);
  chk((r.puntos === 7 || r.puntos === 11) && (r.mejorDe === 1 || r.mejorDe === 3) && (r.inicio === 0 || r.inicio === 1), 'formato ' + f); chk(r.bono >= 30, 'bono ' + f);
}
chk(difs.size === 3, 'salen las 3 dificultades'); chk(vistos.size > 390, 'variedad (' + vistos.size + '/400)');
// rachas
const p = progresoNuevo(), hoy = fechaHoy(), ayer = fechaHoy(new Date(Date.now() - 864e5));
let a = aplicarDiario(p, hoy); chk(a.nuevo && a.racha === 1 && a.bono === retoDiario(hoy).bono, 'primer dia');
a = aplicarDiario(p, hoy); chk(!a.nuevo && a.bono === 0, 'no cobra dos veces el mismo dia');
a = aplicarDiario(p, ayer); chk(!a.nuevo, 'no cobra fechas que no son hoy');
p.diario = { ultimo: ayer, racha: 2, mejor: 2, total: 2 }; a = aplicarDiario(p, hoy); chk(a.racha === 3 && a.bono === retoDiario(hoy).bono + 10, 'dia consecutivo suma racha');
p.diario = { ultimo: '2020-01-01', racha: 5, mejor: 5, total: 5 }; a = aplicarDiario(p, hoy); chk(a.racha === 1 && p.diario.mejor === 5, 'racha se reinicia tras saltar dias');
p.logros = {}; p.diario = { ultimo: hoy, racha: 7, mejor: 7, total: 20 };
const ids = nuevosLogros(p, {}); chk(['diario_primero', 'diario_racha_3', 'diario_racha_7', 'diario_20'].every((i) => ids.includes(i)), 'logros diarios');
chk(diaNum('2027-01-01') - diaNum('2026-12-31') === 1, 'dias consecutivos entre anios');
console.log(mal ? mal + ' FALLOS' : ok + ' pruebas OK'); process.exit(mal ? 1 : 0);
