/* Reto del dia de Serpientes: determinista, valido, con rachas coherentes. node pruebas/diario.js */
const path = require('path'); require(path.join(__dirname, '../js/config.js'));
const S = globalThis.Serp, D = S.Diario; let ok = 0, mal = 0;
const chk = (c, m) => { if (c) ok++; else { mal++; console.log('FALLA ' + m); } };
chk(JSON.stringify(D.reto('2026-03-05')) === JSON.stringify(D.reto('2026-03-05')), 'mismo dia, mismo reto');
const vistos = new Set(), tipos = new Set(), difs = new Set();
for (let d = 0; d < 400; d++) {
  const f = D.fechaHoy(new Date(Date.UTC(2026, 0, 1 + d, 12))), r = D.reto(f); vistos.add(JSON.stringify(r)); tipos.add(r.tipo); difs.add(r.dif);
  chk(['ffa', 'superv'].includes(r.modo) && S.MODOS[r.modo], 'modo ' + f); chk(S.DIFS[r.dif], 'dif ' + f);
  chk(r.total >= 14 && r.total <= 25 && r.semilla >= 1 && r.semilla <= 999999, 'total/semilla ' + f);
  chk(r.meta > 0 && (r.tipo === 'tiempo' ? r.limite === 0 && r.modo === 'superv' : r.limite >= 120 && r.modo === 'ffa'), 'coherencia ' + f);
  chk(typeof D.texto(r) === 'string' && D.texto(r).length > 10, 'texto ' + f); chk(r.xp >= 20 && r.xp <= 50, 'xp ' + f);
}
chk(tipos.size === 4 && difs.size === 3, 'salen los 4 tipos y 3 dificultades'); chk(vistos.size > 390, 'variedad (' + vistos.size + '/400)');
const r0 = { tipo: 'longitud', meta: 100, limite: 180 };
chk(!D.cumplido(r0, { maxMasa: 99 }, 10) && D.cumplido(r0, { maxMasa: 100 }, 10), 'cumplido longitud'); chk(!D.vencido(r0, 180) && D.vencido(r0, 181), 'vencido por limite');
chk(D.cumplido({ tipo: 'tiempo', meta: 60, limite: 0 }, {}, 61) && !D.vencido({ tipo: 'tiempo', meta: 60, limite: 0 }, 999), 'tiempo sin limite');
const hoy = D.fechaHoy(), ayer = D.fechaHoy(new Date(Date.now() - 864e5)), p = { diario: { ultimo: '', racha: 0, mejor: 0, total: 0 } };
let a = D.aplicar(p, hoy); chk(a.nuevo && a.racha === 1 && a.xp >= 20, 'primer dia'); a = D.aplicar(p, hoy); chk(!a.nuevo && a.xp === 0, 'no cobra dos veces'); a = D.aplicar(p, ayer); chk(!a.nuevo, 'solo fecha de hoy');
p.diario = { ultimo: ayer, racha: 2, mejor: 2, total: 2 }; a = D.aplicar(p, hoy); chk(a.racha === 3 && p.diario.total === 3, 'consecutivo suma racha');
p.diario = { ultimo: '2020-01-01', racha: 5, mejor: 5, total: 5 }; a = D.aplicar(p, hoy); chk(a.racha === 1 && p.diario.mejor === 5, 'racha reinicia');
chk(D.diaNum('2027-01-01') - D.diaNum('2026-12-31') === 1, 'dias consecutivos entre anios');
/* campana */
const C = D.CAMPANA; chk(C.length === 10, '10 desafios');
C.forEach((c, i) => { chk(S.MODOS[c.modo] && S.DIFS[c.dif], 'modo y dif ' + i); chk(c.tipo === 'tiempo' ? c.modo === 'superv' && c.limite === 0 : c.modo === 'ffa' && c.limite >= 120, 'coherencia ' + i); chk(c.meta > 0 && c.total >= 14 && c.total <= 25 && c.nombre && D.texto(c).length > 10, 'datos ' + i); });
chk(new Set(C.map((c) => c.semilla)).size === 10, 'semillas distintas');
const pc = { campana: { max: 0 } };
let q = D.campanaAplicar(pc, 0); chk(q.nuevo && q.max === 1 && q.xp === D.campanaXp(0), 'primer desafio');
q = D.campanaAplicar(pc, 0); chk(!q.nuevo && pc.campana.max === 1, 'repetir no cobra otra vez');
q = D.campanaAplicar(pc, 4); chk(!q.nuevo && pc.campana.max === 1, 'no se puede saltar desafios');
for (let i = 1; i < 10; i++) D.campanaAplicar(pc, i); chk(pc.campana.max === 10, 'completar la campana');
q = D.campanaAplicar(pc, 10); chk(!q.nuevo && pc.campana.max === 10, 'no pasa del ultimo'); chk(D.campanaXp(9) <= 50 && D.campanaXp(9) > D.campanaXp(0), 'xp crece y respeta el tope');
console.log(mal ? mal + ' FALLOS' : ok + ' pruebas OK'); process.exit(mal ? 1 : 0);
