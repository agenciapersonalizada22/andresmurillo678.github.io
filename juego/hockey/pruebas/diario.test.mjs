// Pruebas del reto del dia: determinista por fecha, valido y con rachas coherentes.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const ctx = { window: {} }; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(readFileSync(new URL('../js/datos.js', import.meta.url), 'utf8'), ctx);
const D = ctx.HkDatos;
let ok = 0, mal = 0;
const chk = (c, m) => { if (c) ok++; else { mal++; console.log('FALLA ' + m); } };
chk(JSON.stringify(D.retoDiario('2026-03-05')) === JSON.stringify(D.retoDiario('2026-03-05')), 'mismo dia, mismo reto');
let distintos = new Set();
for (let d = 0; d < 400; d++) {
  const f = D.fechaHoy(new Date(Date.UTC(2026, 0, 1 + d, 12))), r = D.retoDiario(f); distintos.add(JSON.stringify(r));
  chk(r.bot >= 0 && r.bot <= 3 && r.meta >= 5 && r.meta <= 7 && r.bono >= 25, 'rangos ' + f);
  chk(r.obst.length >= 1 && r.obst.length <= 3, 'obstaculos ' + f);
  chk(r.obst.every((o) => o.x > 40 && o.x < 360 && o.y > 280 && o.y < 520), 'obstaculos dentro de la zona central ' + f);
  chk(r.obst.every((o, i) => r.obst.slice(i + 1).every((q) => Math.hypot(o.x - q.x, o.y - q.y) > 50)), 'sin solaparse ' + f);
  chk(typeof r.nombre === 'string' && r.nombre.length > 3, 'nombre ' + f);
}
chk(distintos.size > 300, 'hay variedad (' + distintos.size + ' distintos de 400)');
chk(D.diaNum('2026-03-01') - D.diaNum('2026-02-28') === 1, 'dias consecutivos entre meses');
chk(D.diaNum('2027-01-01') - D.diaNum('2026-12-31') === 1, 'dias consecutivos entre anios');
console.log(mal ? mal + ' FALLOS' : ok + ' pruebas OK'); process.exit(mal ? 1 : 0);
