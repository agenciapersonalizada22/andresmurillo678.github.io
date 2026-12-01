/* Datos estaticos del hockey: mesas, discos, retos, torneo, logros, presets graficos. window.HkDatos */
(function (G) {
  'use strict';
  var MESAS = [
    { id: 'clasica', nombre: 'Clásica', precio: 0, fondo: '#0c1d3a', fondo2: '#081226', linea: '#3df5ff', borde: '#2a6fb0', brillo: '#3df5ff', cfg: {} },
    { id: 'madera', nombre: 'Taberna', precio: 150, fondo: '#5a3a22', fondo2: '#3a2414', linea: '#f3d9a4', borde: '#8c5a2f', brillo: '#ffcf80', cfg: {} },
    { id: 'neon', nombre: 'Neón', precio: 250, fondo: '#1a0b33', fondo2: '#0d0620', linea: '#ff4fd8', borde: '#7a2fbf', brillo: '#ff4fd8', cfg: {} },
    { id: 'hielo', nombre: 'Hielo (resbala)', precio: 350, fondo: '#cfeaf7', fondo2: '#a8d2e6', linea: '#2b7fb3', borde: '#7fb7d4', brillo: '#ffffff', cfg: { friccion: 0.12 } },
    { id: 'espacio', nombre: 'Espacio', precio: 500, fondo: '#05060f', fondo2: '#000', linea: '#6dff6d', borde: '#2b4a2b', brillo: '#6dff6d', cfg: {} },
    { id: 'lava', nombre: 'Lava (rebota)', precio: 700, fondo: '#2a0c06', fondo2: '#160503', linea: '#ff8a3d', borde: '#b3361a', brillo: '#ff5a1f', cfg: { rebote: 0.97 } }
  ];
  var DISCOS = [
    { id: 'clasico', nombre: 'Clásico', precio: 0, color: '#ffd23d', borde: '#fff2b3', tipo: 'liso' },
    { id: 'brasa', nombre: 'Brasa', precio: 80, color: '#ff5a1f', borde: '#ffd23d', tipo: 'anillo' },
    { id: 'cristal', nombre: 'Cristal', precio: 150, color: '#bfefff', borde: '#ffffff', tipo: 'cristal' },
    { id: 'futbol', nombre: 'Balón', precio: 220, color: '#ffffff', borde: '#111111', tipo: 'futbol' },
    { id: 'plasma', nombre: 'Plasma', precio: 350, color: '#9a8cff', borde: '#ff4fd8', tipo: 'anillo' },
    { id: 'oro', nombre: 'Oro', precio: 600, color: '#ffc400', borde: '#fff6c8', tipo: 'cristal' }
  ];
  var DIFS = ['Fácil', 'Normal', 'Difícil', 'Experto'];
  var RETOS = [
    { nombre: 'Primer bumper', bot: 0, meta: 5, obst: [{ tipo: 'c', x: 200, y: 400, r: 34 }] },
    { nombre: 'Dos columnas', bot: 0, meta: 5, obst: [{ tipo: 'c', x: 120, y: 400, r: 28 }, { tipo: 'c', x: 280, y: 400, r: 28 }] },
    { nombre: 'La barrera', bot: 1, meta: 5, obst: [{ tipo: 'r', x: 200, y: 400, w: 130, h: 16 }] },
    { nombre: 'Pasillo', bot: 1, meta: 5, obst: [{ tipo: 'r', x: 70, y: 400, w: 120, h: 16 }, { tipo: 'r', x: 330, y: 400, w: 120, h: 16 }] },
    { nombre: 'Barrera móvil', bot: 1, meta: 5, obst: [{ tipo: 'r', x: 200, y: 400, w: 110, h: 16, ax: 110, per: 3.2 }] },
    { nombre: 'Triángulo', bot: 2, meta: 5, obst: [{ tipo: 'c', x: 200, y: 330, r: 24 }, { tipo: 'c', x: 140, y: 440, r: 24 }, { tipo: 'c', x: 260, y: 440, r: 24 }] },
    { nombre: 'Laberinto', bot: 2, meta: 6, obst: [{ tipo: 'r', x: 100, y: 330, w: 130, h: 14 }, { tipo: 'r', x: 300, y: 470, w: 130, h: 14 }, { tipo: 'c', x: 200, y: 400, r: 26, ax: 0, ay: 60, per: 4 }] },
    { nombre: 'Caos', bot: 3, meta: 7, obst: [{ tipo: 'c', x: 200, y: 400, r: 28, ax: 90, per: 3 }, { tipo: 'r', x: 90, y: 340, w: 90, h: 14, ay: 30, per: 2.5 }, { tipo: 'r', x: 310, y: 460, w: 90, h: 14, ay: 30, per: 2.5, fase: 0.5 }] }
  ];

  /* Reto del dia: mismo desafio para todos cada dia (semilla = fecha local). */
  function fechaHoy(d) { d = d || new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function diaNum(f) { var p = f.split('-'); return Math.round(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 864e5); }
  function semilla(f) { var h = 2166136261; for (var i = 0; i < f.length; i++) { h ^= f.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(a) { return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  var ADJ = ['Relámpago', 'Gélido', 'Salvaje', 'Eléctrico', 'Fantasma', 'Turbo', 'Cósmico', 'Imparable'];
  var SUS = ['de neón', 'del vacío', 'de cristal', 'del trueno', 'de acero', 'de hielo', 'del cometa', 'del abismo'];
  function retoDiario(f) {
    f = f || fechaHoy(); var r = rng(semilla(f)), ri = function (a, b) { return a + Math.floor(r() * (b - a + 1)); };
    var n = ri(1, 3), obst = [], intentos = 0;
    while (obst.length < n && intentos++ < 60) {
      var circ = r() < 0.55, o = circ ? { tipo: 'c', x: ri(90, 310), y: ri(320, 480), r: ri(22, 32) } : { tipo: 'r', x: ri(100, 300), y: ri(330, 470), w: ri(80, 140), h: 14 + ri(0, 2) };
      var rad = circ ? o.r : Math.max(o.w, o.h) / 2 + 6;
      if (obst.some(function (q) { var qr = q.tipo === 'c' ? q.r : Math.max(q.w, q.h) / 2 + 6; return Math.hypot(q.x - o.x, q.y - o.y) < qr + rad + 55; })) continue;
      if (r() < 0.45) { if (r() < 0.5) o.ax = ri(40, 90); else o.ay = ri(25, 55); o.per = Math.round((2.4 + r() * 2.2) * 10) / 10; }
      obst.push(o);
    }
    var pesos = [0.2, 0.35, 0.3, 0.15], x = r(), bot = 0, ac = 0; for (var i = 0; i < 4; i++) { ac += pesos[i]; if (x < ac) { bot = i; break; } bot = i; }
    return { fecha: f, nombre: ADJ[ri(0, 7)] + ' ' + SUS[ri(0, 7)], bot: bot, meta: ri(5, 7), obst: obst, items: r() < 0.7, bono: 25 + bot * 10 };
  }
  var RIVALES = [
    { nombre: 'Nova', nivel: 0 }, { nombre: 'Rayo', nivel: 0 }, { nombre: 'Pixel', nivel: 1 }, { nombre: 'Turbo', nivel: 1 },
    { nombre: 'Titán', nivel: 2 }, { nombre: 'Ámbar', nivel: 2 }, { nombre: 'Zeta', nivel: 3 }
  ];
  var LOGROS = [
    { id: 'primer_gol', nombre: 'Primer gol', desc: 'Marca tu primer gol.' },
    { id: 'primera_victoria', nombre: 'Primera victoria', desc: 'Gana un partido contra el bot o en línea.' },
    { id: 'victoria_experto', nombre: 'Rey de la mesa', desc: 'Gana al bot en dificultad Experto.' },
    { id: 'blanqueada', nombre: 'Blanqueada', desc: 'Gana sin recibir ningún gol.' },
    { id: 'remontada', nombre: 'Remontada', desc: 'Gana tras ir perdiendo por 3 o más goles.' },
    { id: 'racha_5', nombre: 'Ráfaga', desc: 'Marca 5 goles seguidos.' },
    { id: 'goles_100', nombre: 'Cien goles', desc: 'Acumula 100 goles.' },
    { id: 'victorias_25', nombre: 'Veterano', desc: 'Acumula 25 victorias.' },
    { id: 'torneo_campeon', nombre: 'Campeón del torneo', desc: 'Gana un torneo completo.' },
    { id: 'reto_4', nombre: 'Mitad del reto', desc: 'Supera 4 niveles del reto.' },
    { id: 'reto_completo', nombre: 'Maestro de obstáculos', desc: 'Supera los 8 niveles del reto.' },
    { id: 'online_victoria', nombre: 'Duelo en línea', desc: 'Gana un partido 1 contra 1 en línea.' },
    { id: 'poderes_10', nombre: 'Coleccionista de poderes', desc: 'Recoge 10 power-ups.' },
    { id: 'tienda_completa', nombre: 'Coleccionista', desc: 'Desbloquea todas las mesas y discos.' },
    { id: 'diario_primero', nombre: 'Reto del día', desc: 'Supera tu primer reto del día.' },
    { id: 'diario_racha_3', nombre: 'Tres días seguidos', desc: 'Supera el reto del día 3 días seguidos.' },
    { id: 'diario_racha_7', nombre: 'Semana perfecta', desc: 'Supera el reto del día 7 días seguidos.' },
    { id: 'diario_20', nombre: 'Constante', desc: 'Supera 20 retos del día.' },
    { id: 'contra_primero', nombre: 'Contrarreloj', desc: 'Gana una partida contrarreloj.' },
    { id: 'contra_goles_8', nombre: 'Metralleta', desc: 'Marca 8 goles en una partida contrarreloj.' },
    { id: 'contra_oro', nombre: 'Gol de oro', desc: 'Gana una contrarreloj con el gol de oro.' },
    { id: 'contra_experto', nombre: 'Contra el reloj y el experto', desc: 'Gana una contrarreloj contra el bot Experto.' },
    { id: 'dos_jugadores', nombre: 'Mejor entre dos', desc: 'Juega un partido de 2 jugadores en el mismo teléfono.' }
  ];
  var PRESETS = {
    baja: { particulas: 1, estela: false, brillo: false, sombras: false, res: 0.75 },
    media: { particulas: 2, estela: true, brillo: false, sombras: true, res: 1 },
    alta: { particulas: 3, estela: true, brillo: true, sombras: true, res: 1 },
    ultra: { particulas: 4, estela: true, brillo: true, sombras: true, res: 1.5 }
  };
  G.HkDatos = { MESAS: MESAS, DISCOS: DISCOS, DIFS: DIFS, RETOS: RETOS, fechaHoy: fechaHoy, diaNum: diaNum, retoDiario: retoDiario, RIVALES: RIVALES, LOGROS: LOGROS, PRESETS: PRESETS };
})(window);
