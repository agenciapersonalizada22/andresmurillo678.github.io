// Torneo de Billar: avance por rondas, premios, eliminacion y logros. node juego/billar/pruebas/torneo.test.mjs
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { Progreso, RONDAS_TORNEO, PREMIO_CAMPEON } = await import('../js/progreso.js');
let ok = 0, mal = 0; const chk = (c, m) => { if (c) ok++; else { mal++; console.log('FALLA ' + m); } };
const d = Progreso.datos; Progreso.recargar(); const D = () => Progreso.datos;
chk(RONDAS_TORNEO.length === 3 && RONDAS_TORNEO.map((r) => r.nivel).join() === '1,2,3', 'tres rondas con bots 1,2,3');
const m0 = D().monedas; Progreso.torneoNuevo('bola8');
let r = Progreso.torneoCerrar(true); chk(r.fin === 'sigue' && r.premio === 30 && r.siguiente.nombre === 'Semifinal' && D().torneo.ronda === 1, 'cuartos ganados');
r = Progreso.torneoCerrar(true); chk(r.fin === 'sigue' && r.premio === 50 && D().torneo.ronda === 2, 'semifinal ganada');
r = Progreso.torneoCerrar(true); chk(r.fin === 'campeon' && r.premio === 90 + PREMIO_CAMPEON && D().torneo === null && D().torneos === 1, 'final ganada: campeon');
chk(D().monedas === m0 + 30 + 50 + 90 + PREMIO_CAMPEON, 'monedas acumuladas exactas'); chk(D().logros.torneo_campeon, 'logro campeon');
Progreso.torneoNuevo('bola9'); Progreso.torneoCerrar(true); r = Progreso.torneoCerrar(false); chk(r.fin === 'eliminado' && r.premio === 0 && D().torneo === null, 'derrota elimina y no paga');
chk(Progreso.torneoCerrar(true) === null, 'sin torneo activo no hace nada');
for (const m of ['bola9', 'libre', 'tres_bandas']) { Progreso.torneoNuevo(m); Progreso.torneoCerrar(true); Progreso.torneoCerrar(true); Progreso.torneoCerrar(true); }
chk(D().torneos === 4 && D().logros.torneos_3 && D().logros.torneo_todos, 'logros por 3 torneos y por todos los modos');
console.log(mal ? mal + ' FALLOS' : ok + ' pruebas OK'); process.exit(mal ? 1 : 0);
