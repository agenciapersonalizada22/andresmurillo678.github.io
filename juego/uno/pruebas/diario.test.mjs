// Reto del dia de Uno. node juego/uno/pruebas/diario.test.mjs
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { retoDiario, fechaHoy, diaNum, Progreso } = await import('../js/progreso.js');
const { limpiarReglas } = await import('../js/reglas.js');
let ok = 0, mal = 0; const chk = (c, m) => { if (c) ok++; else { mal++; console.log('FALLA ' + m); } };
chk(JSON.stringify(retoDiario('2026-03-05')) === JSON.stringify(retoDiario('2026-03-05')), 'mismo dia, mismo reto');
const vistos = new Set(), ns = new Set(), pun = new Set();
for (let d = 0; d < 400; d++) {
  const f = fechaHoy(new Date(Date.UTC(2026, 0, 1 + d, 12))), r = retoDiario(f); vistos.add(JSON.stringify(r)); ns.add(r.n); pun.add(r.reglas.puntuacion);
  { const L = limpiarReglas(r.reglas); chk(Object.keys(r.reglas).every((k) => L[k] === r.reglas[k]), 'reglas validas (limpiarReglas no cambia ninguna) ' + f); }
  chk(r.n >= 2 && r.n <= 5 && r.niveles.length === r.n - 1 && r.niveles.every((v) => v >= 0 && v <= 2), 'mesa ' + f);
  chk(r.semilla >= 1 && r.semilla <= 2000000000 && r.bono >= 20, 'semilla/bono ' + f);
}
chk(ns.size === 4 && pun.size === 2, 'salen 4 tamanos y 2 puntuaciones'); chk(vistos.size > 390, 'variedad (' + vistos.size + '/400)');
const hoy = fechaHoy(), ayer = fechaHoy(new Date(Date.now() - 864e5)); let avisos = []; Progreso.alDiario = (r) => avisos.push(r); Progreso.alLogro = () => {};
const fin = (g = 0) => Progreso.evento({ t: 'fin', ganador: g, pts: 40, partida: true }, { yo: 0, v: { n: 3, cfg: { puntuacion: 'ronda', tiempo: 0 }, puntos: [500, 100, 50], fin: {} }, tipos: ['bot1'], multi: false });
Progreso.cargar(); const p0 = Progreso.datos.puntos;
Progreso.diarioActivo = hoy; fin(); chk(avisos.length === 1 && avisos[0].racha === 1 && Progreso.datos.puntos >= p0 + avisos[0].bono && Progreso.datos.logros.diario_primero, 'primera victoria del reto');
Progreso.diarioActivo = hoy; fin(); chk(avisos.length === 1, 'no cobra dos veces');
Progreso.datos.diario = { ultimo: ayer, racha: 2, mejor: 2, total: 2 }; Progreso.diarioActivo = hoy; fin(); chk(avisos.length === 2 && avisos[1].racha === 3 && Progreso.datos.logros.diario_racha_3, 'racha consecutiva');
Progreso.datos.diario = { ultimo: '2020-01-01', racha: 5, mejor: 5, total: 5 }; Progreso.diarioActivo = hoy; fin(); chk(avisos[2].racha === 1 && Progreso.datos.diario.mejor === 5, 'racha reinicia');
Progreso.diarioActivo = ayer; fin(); chk(avisos.length === 3, 'no cobra fechas pasadas');
Progreso.diarioActivo = hoy; Progreso.datos.diario.ultimo = ''; fin(1); chk(avisos.length === 3, 'derrota no cobra');
chk(diaNum('2027-01-01') - diaNum('2026-12-31') === 1, 'dias consecutivos entre anios');
console.log(mal ? mal + ' FALLOS' : ok + ' pruebas OK'); process.exit(mal ? 1 : 0);
