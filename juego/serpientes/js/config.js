/* Serpientes: constantes, utilidades y definiciones de modos/dificultades. Sin DOM (se prueba en Node). */
(function (G) {
  'use strict';
  var S = G.Serp = G.Serp || {};
  var TAU = Math.PI * 2;
  S.TAU = TAU;
  S.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  S.angDiff = function (a, b) { var d = (b - a) % TAU; if (d > Math.PI) d -= TAU; else if (d < -Math.PI) d += TAU; return d; };
  S.rng = function (seed) {
    var a = seed >>> 0;
    return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  };
  S.C = {
    R: 3000, DT: 1 / 60, VEL: 175, VEL_TURBO: 340, GIRO: 4.4, MASA_INI: 12, MASA_MIN: 10, TRD: 4, TOTAL: 25,
    MAX_ORBES: 9000, OBJ_ORBES: 4200, MAX_SEG: 24000, INMUNE: 2, REAPARECE: 3.2
  };
  S.radio = function (m) { return Math.min(26, 6 + 1.15 * Math.sqrt(m)); };
  S.espaciado = function (r) { return Math.max(5, r * 0.8); };
  S.largo = function (m) { return 36 + m * 4.2; };
  S.nSegs = function (m) { return Math.floor(S.largo(m) / S.espaciado(S.radio(m))) + 1; };
  S.tipoOrbe = function (v) { return v < 1.5 ? 0 : v < 3 ? 1 : v < 6 ? 2 : 3; };

  S.MODOS = {
    ffa: { id: 'ffa', nombre: 'Todos contra todos', desc: 'Crece, caza y llega al primer puesto. Reapareces al morir.', respawn: true, equipos: false, total: 25 },
    equipos: { id: 'equipos', nombre: 'Equipos', desc: 'Azul contra rojo, 5 minutos. Gana el equipo con más masa. Sin daño entre aliados.', respawn: true, equipos: true, total: 12, duracion: 300 },
    superv: { id: 'superv', nombre: 'Supervivencia', desc: 'La arena se encoge. Sin reaparición: sé la última serpiente.', respawn: false, equipos: false, total: 25 },
    rey: { id: 'rey', nombre: 'Rey de la colina', desc: 'Permanece en la zona dorada. El primero en 90 puntos gana.', respawn: true, equipos: false, total: 25, meta: 90 }
  };
  S.DIFS = {
    facil: { id: 'facil', nombre: 'Fácil', ia: 0.28, vision: 420, agr: 0.15, turbo: 0.1, ruido: 0.28, mira: 0.9, circulo: false },
    normal: { id: 'normal', nombre: 'Normal', ia: 0.16, vision: 560, agr: 0.45, turbo: 0.4, ruido: 0.14, mira: 1.0, circulo: true },
    dificil: { id: 'dificil', nombre: 'Difícil', ia: 0.1, vision: 700, agr: 0.75, turbo: 0.8, ruido: 0.06, mira: 1.15, circulo: true },
    experto: { id: 'experto', nombre: 'Experto', ia: 0.07, vision: 850, agr: 1, turbo: 1, ruido: 0.02, mira: 1.3, circulo: true }
  };
  S.NOMBRES_BOT = ['Mamba', 'Naga', 'Cobrita', 'Áspid', 'Víbora', 'Reptil', 'Coralillo', 'Anaconda', 'Pitón', 'Basilisco', 'Ofidio', 'Serpentina', 'Escama', 'Sigilo', 'Colmillo', 'Dragón', 'Cascabel', 'Mocasín', 'Boa', 'Taipán', 'Sierpe', 'Hidra', 'Quetzal', 'Venenito', 'Zigzag', 'Lazo', 'Espiral', 'Culebra', 'Nagini', 'Jörmun'];

  /* Reto del dia: misma arena, bots y objetivo para todos cada dia (semilla = fecha local). Sin DOM. */
  S.Diario = (function () {
    var D = {};
    D.fechaHoy = function (d) { d = d || new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
    D.diaNum = function (f) { var p = f.split('-'); return Math.round(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 864e5); };
    function hash(f) { var h = 2166136261; for (var i = 0; i < f.length; i++) { h ^= f.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
    D.reto = function (f) {
      f = f || D.fechaHoy(); var r = S.rng(hash(f)), t = r(), x = r(), dif = x < 0.4 ? 'normal' : x < 0.8 ? 'dificil' : 'experto', o = { fecha: f, dif: dif, semilla: (hash(f + 'b') % 999999) + 1, total: 14 + Math.floor(r() * 12) };
      if (t < 0.3) { o.modo = 'ffa'; o.tipo = 'longitud'; o.meta = 70 + 10 * Math.floor(r() * 9); o.limite = 180; }
      else if (t < 0.55) { o.modo = 'ffa'; o.tipo = 'kills'; o.meta = 2 + Math.floor(r() * 4); o.limite = 150; }
      else if (t < 0.8) { o.modo = 'ffa'; o.tipo = 'orbes'; o.meta = 60 + 10 * Math.floor(r() * 9); o.limite = 120; }
      else { o.modo = 'superv'; o.tipo = 'tiempo'; o.meta = 60 + 10 * Math.floor(r() * 7); o.limite = 0; }
      o.xp = 20 + (dif === 'dificil' ? 8 : dif === 'experto' ? 16 : 0);
      return o;
    };
    D.texto = function (r) {
      return r.tipo === 'longitud' ? 'Alcanza longitud ' + r.meta + ' en ' + r.limite + ' s' : r.tipo === 'kills' ? 'Elimina a ' + r.meta + ' serpientes en ' + r.limite + ' s' : r.tipo === 'orbes' ? 'Come ' + r.meta + ' orbes en ' + r.limite + ' s' : 'Sobrevive ' + r.meta + ' s en la arena que se encoge';
    };
    /* valor actual y meta segun el tipo; est = estadisticas de la vida, t = segundos de partida */
    D.progreso = function (r, est, t) { return r.tipo === 'longitud' ? est.maxMasa : r.tipo === 'kills' ? est.kills : r.tipo === 'orbes' ? est.orbes : t; };
    D.cumplido = function (r, est, t) { return D.progreso(r, est, t) >= r.meta; };
    D.vencido = function (r, t) { return r.limite > 0 && t > r.limite; };
    /* aplica una victoria del reto a prog (una sola vez por fecha). Devuelve {nuevo, racha, xp} */
    D.aplicar = function (prog, fecha) {
      var d = prog.diario = prog.diario || { ultimo: '', racha: 0, mejor: 0, total: 0 };
      if (fecha !== D.fechaHoy() || d.ultimo === fecha) return { nuevo: false, racha: d.racha, xp: 0 };
      d.racha = d.ultimo && D.diaNum(fecha) - D.diaNum(d.ultimo) === 1 ? d.racha + 1 : 1; d.ultimo = fecha; d.total++; d.mejor = Math.max(d.mejor, d.racha);
      return { nuevo: true, racha: d.racha, xp: Math.min(50, D.reto(fecha).xp + Math.min(10, d.racha - 1) * 2) };
    };
    /* Campana: 10 desafios fijos de dificultad creciente; se abren en orden y el premio (experiencia) se cobra la primera vez. */
    D.CAMPANA = [
      { nombre: 'Primeros bocados', modo: 'ffa', dif: 'facil', total: 14, semilla: 101, tipo: 'orbes', meta: 40, limite: 120 },
      { nombre: 'Cazador novato', modo: 'ffa', dif: 'facil', total: 16, semilla: 102, tipo: 'kills', meta: 1, limite: 120 },
      { nombre: 'A crecer', modo: 'ffa', dif: 'normal', total: 18, semilla: 103, tipo: 'longitud', meta: 50, limite: 150 },
      { nombre: 'Resistencia', modo: 'superv', dif: 'facil', total: 16, semilla: 104, tipo: 'tiempo', meta: 45, limite: 0 },
      { nombre: 'Doble amenaza', modo: 'ffa', dif: 'normal', total: 20, semilla: 105, tipo: 'kills', meta: 3, limite: 150 },
      { nombre: 'Glotón', modo: 'ffa', dif: 'normal', total: 20, semilla: 106, tipo: 'orbes', meta: 100, limite: 120 },
      { nombre: 'Gigante', modo: 'ffa', dif: 'dificil', total: 22, semilla: 107, tipo: 'longitud', meta: 120, limite: 180 },
      { nombre: 'Superviviente', modo: 'superv', dif: 'normal', total: 22, semilla: 108, tipo: 'tiempo', meta: 90, limite: 0 },
      { nombre: 'Depredador', modo: 'ffa', dif: 'dificil', total: 24, semilla: 109, tipo: 'kills', meta: 5, limite: 150 },
      { nombre: 'Leyenda', modo: 'ffa', dif: 'experto', total: 25, semilla: 110, tipo: 'longitud', meta: 200, limite: 200 }
    ];
    D.campanaXp = function (i) { return Math.min(50, 10 + 4 * i); };
    /* aplica una victoria del nivel i (solo avanza si es el siguiente pendiente). Devuelve {nuevo, xp, max} */
    D.campanaAplicar = function (prog, i) {
      var c = prog.campana = prog.campana || { max: 0 };
      if (i !== c.max || i >= D.CAMPANA.length) return { nuevo: false, xp: 0, max: c.max };
      c.max = i + 1; return { nuevo: true, xp: D.campanaXp(i), max: c.max };
    };
    return D;
  })();
})(typeof window !== 'undefined' ? window : globalThis);
