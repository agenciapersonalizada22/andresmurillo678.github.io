// Reto del dia de Gatos Explosivos. node juego/gatos/pruebas/diario.test.mjs
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { retoDiario, fechaHoy, diaNum, Progreso } = await import('../js/progreso.js');
const { MODOS } = await import('../js/reglas.js');
let ok = 0, mal = 0; const chk = (c, m) => { if (c) ok++; else { mal++; console.log('FALLA ' + m); } };
chk(JSON.stringify(retoDiario('2026-03-05')) === JSON.stringify(retoDiario('2026-03-05')), 'mismo dia, mismo reto');
const vistos = new Set(), modos = new Set(), ns = new Set();
for (let d = 0; d < 400; d++) {
  const f = fechaHoy(new Date(Date.UTC(2026, 0, 1 + d, 12))), r = retoDiario(f); vistos.add(JSON.stringify(r)); modos.add(r.modo); ns.add(r.n);
  chk(MODOS[r.modo] && !MODOS[r.modo].equipos && r.modo !== 'torneo', 'modo ' + f); chk(r.n >= 2 && r.n <= 4 && r.niveles.length === r.n - 1, 'jugadores ' + f);
  chk(r.niveles.every((v) => v >= 0 && v <= 2), 'niveles ' + f); chk(r.semilla >= 1 && r.semilla <= 2000000000, 'semilla ' + f); chk(r.bono >= 15, 'bono ' + f);
}
chk(modos.size === 2 && ns.size === 3, 'salen 2 modos y 3 tamanos de mesa'); chk(vistos.size > 390, 'variedad (' + vistos.size + '/400)');
// flujo de victoria: finRonda (via evento 'fin') aplica el reto una sola vez
const hoy = fechaHoy(), ayer = fechaHoy(new Date(Date.now() - 864e5)); let avisos = []; Progreso.alDiario = (r) => avisos.push(r); Progreso.alLogro = () => {};
const fin = () => Progreso.evento({ t: 'fin', ganadores: [0], partida: true }, { yo: 0, v: { cfg: { modo: 'clasico' }, n: 3, yo: 0 }, tipos: ['bot1'], multi: false });
Progreso.cargar(); Progreso.diarioActivo = hoy; fin();
chk(avisos.length === 1 && avisos[0].racha === 1 && Progreso.datos.diario.total === 1 && Progreso.datos.logros.diario_primero, 'primera victoria del reto');
Progreso.diarioActivo = hoy; fin(); chk(avisos.length === 1, 'no cobra dos veces el mismo dia');
Progreso.datos.diario = { ultimo: ayer, racha: 2, mejor: 2, total: 2 }; Progreso.diarioActivo = hoy; fin(); chk(avisos.length === 2 && avisos[1].racha === 3 && Progreso.datos.logros.diario_racha_3, 'dia consecutivo suma racha');
Progreso.datos.diario = { ultimo: '2020-01-01', racha: 5, mejor: 5, total: 5 }; Progreso.diarioActivo = hoy; fin(); chk(avisos[2].racha === 1 && Progreso.datos.diario.mejor === 5, 'racha reinicia');
Progreso.diarioActivo = ayer; fin(); chk(avisos.length === 3, 'no cobra fechas pasadas');
Progreso.diarioActivo = hoy; Progreso.datos.diario.ultimo = ''; Progreso.evento({ t: 'fin', ganadores: [1], partida: true }, { yo: 0, v: { cfg: { modo: 'clasico' }, n: 3, yo: 0 }, tipos: [], multi: false }); chk(avisos.length === 3, 'derrota no cobra');
chk(diaNum('2027-01-01') - diaNum('2026-12-31') === 1, 'dias consecutivos entre anios');
console.log(mal ? mal + ' FALLOS' : ok + ' pruebas OK'); process.exit(mal ? 1 : 0);
