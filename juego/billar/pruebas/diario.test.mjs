// Reto del dia de Billar: determinista por fecha, valido y con rachas coherentes. node juego/billar/pruebas/diario.test.mjs
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { retoDiario, fechaHoy, diaNum } = await import('../js/progreso.js');
let ok = 0, mal = 0; const chk = (c, m) => { if (c) ok++; else { mal++; console.log('FALLA ' + m); } };
chk(JSON.stringify(retoDiario('2026-03-05')) === JSON.stringify(retoDiario('2026-03-05')), 'mismo dia, mismo reto');
const vistos = new Set(), modos = new Set();
for (let d = 0; d < 400; d++) {
  const f = fechaHoy(new Date(Date.UTC(2026, 0, 1 + d, 12))), r = retoDiario(f); vistos.add(JSON.stringify(r)); modos.add(r.modo);
  chk(['bola8', 'bola9', 'libre', 'tres_bandas'].includes(r.modo), 'modo ' + f);
  chk(r.nivel === 2 || r.nivel === 3, 'nivel ' + f);
  chk(r.semilla >= 1 && r.semilla <= 999999, 'semilla ' + f);
  chk(r.modo === 'bola8' || r.modo === 'bola9' ? r.objetivo === 0 : r.objetivo >= 3 && r.objetivo <= 10, 'objetivo ' + f);
  chk(r.bono >= 40, 'bono ' + f);
}
chk(modos.size === 4, 'salen los 4 modos');
chk(vistos.size > 390, 'variedad (' + vistos.size + '/400)');
chk(diaNum('2027-01-01') - diaNum('2026-12-31') === 1 && diaNum('2026-03-01') - diaNum('2026-02-28') === 1, 'dias consecutivos');
console.log(mal ? mal + ' FALLOS' : ok + ' pruebas OK'); process.exit(mal ? 1 : 0);
