// Arte vectorial propio de las cartas (SVG en linea) con tres temas: clasico, neon y daltonico (simbolos).
import { MAZO, COLORES, SALTO, REVERSA, MAS2, COMODIN, MAS4 } from './reglas.js';

export const TEMAS = {
  clasico: { nombre: 'Clásico', col: ['#e3353b', '#f4c20d', '#2ea84f', '#1f6fd1'], fondo: '#fff', tinta: '#fff', neon: false, formas: false },
  neon: { nombre: 'Neón', col: ['#ff2d6f', '#ffe433', '#37ff8b', '#2fd0ff'], fondo: '#0a0a1c', tinta: '#0a0a1c', neon: true, formas: false },
  dalto: { nombre: 'Daltónico (símbolos)', col: ['#d55e00', '#f0e442', '#009e73', '#0072b2'], fondo: '#fff', tinta: '#fff', neon: false, formas: true }
};
export const nombreColor = (c) => COLORES[c] || 'Comodín';
export const nombreCarta = (id) => {
  const { c, v } = MAZO[id];
  if (v === COMODIN) return 'Comodín';
  if (v === MAS4) return 'Comodín más cuatro';
  const col = COLORES[c].toLowerCase();
  return (v <= 9 ? v : v === SALTO ? 'Salto' : v === REVERSA ? 'Reversa' : 'Más dos') + ' ' + col;
};

// formas para el tema daltonico: triangulo, circulo, cuadrado, rombo
const FORMA = [
  (x, y, s, f) => `<polygon points="${x},${y - s} ${x + s * 0.95},${y + s * 0.75} ${x - s * 0.95},${y + s * 0.75}" fill="${f}"/>`,
  (x, y, s, f) => `<circle cx="${x}" cy="${y}" r="${s * 0.9}" fill="${f}"/>`,
  (x, y, s, f) => `<rect x="${x - s * 0.8}" y="${y - s * 0.8}" width="${s * 1.6}" height="${s * 1.6}" fill="${f}"/>`,
  (x, y, s, f) => `<polygon points="${x},${y - s * 1.05} ${x + s * 0.85},${y} ${x},${y + s * 1.05} ${x - s * 0.85},${y}" fill="${f}"/>`
];
// elementos propios de CHISPA: fuego, rayo, hoja y agua (uno por color, para no depender solo del color)
export const ELEMENTOS = ['Fuego', 'Rayo', 'Hoja', 'Agua'];
const TRAZO_EL = [
  'M0 -14C6 -7 12 -2 9 7C7 14 -7 14 -9 7C-11 1 -5 0 -5 -6C-2 -4 0 -8 0 -14Z',
  'M4 -15L-9 2H-1L-4 15L10 -3H1Z',
  'M-11 12C-14 -6 0 -14 12 -12C13 3 5 12 -6 9L-9 13Z',
  'M0 -14C7 -4 10 1 10 5A10 10 0 0 1 -10 5C-10 1 -7 -4 0 -14Z'
];
const elemento = (c, x, y, k, f) => `<path d="${TRAZO_EL[c]}" transform="translate(${x} ${y}) scale(${k})" fill="${f}"/>`;
const claro = (h, k) => '#' + [1, 3, 5].map((i) => { const n = parseInt(h.slice(i, i + 2), 16); return Math.round(n + (255 - n) * k).toString(16).padStart(2, '0'); }).join('');
const oscuro = (h, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - k)).toString(16).padStart(2, '0')).join('');
const PLACA = 'M50 17L87 39V111L50 133L13 111V39Z';
export function iconoColor(c, tema = 'clasico', tam = 28) {
  const T = TEMAS[tema] || TEMAS.clasico;
  const f = T.col[c];
  const cuerpo = T.formas ? FORMA[c](16, 16, 11, f) : `<circle cx="16" cy="16" r="13" fill="${f}" stroke="#fff" stroke-width="2"/>${elemento(c, 16, 16, 0.55, c === 1 || T.neon ? '#16102a' : '#fff')}`;
  return `<svg viewBox="0 0 32 32" width="${tam}" height="${tam}" aria-hidden="true">${cuerpo}</svg>`;
}

function simbolo(v, col, T, esc) {
  const k = esc || 1, s = (body) => `<g transform="scale(${k})">${body}</g>`;
  const trazo = T.neon ? col : col;
  switch (v) {
    case SALTO: return s(`<g fill="none" stroke="${trazo}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><path d="M-20 -17L-3 0L-20 17"/><path d="M3 -17L20 0L3 17"/></g>`);
    case REVERSA: return s(`<g fill="${trazo}" stroke="${trazo}" stroke-linejoin="round"><path d="M-22 -9 H8" stroke-width="9" fill="none" stroke-linecap="butt"/><polygon points="4,-24 26,-9 4,6"/><path d="M22 11 H-8" stroke-width="9" fill="none"/><polygon points="-4,-4 -26,11 -4,26"/></g>`);
    case MAS2: return s(`<g fill="${trazo}"><rect x="-17" y="-26" width="18" height="26" rx="3" transform="rotate(-12)"/><rect x="-1" y="-24" width="18" height="26" rx="3" transform="rotate(10)" opacity=".85"/></g><text y="26" text-anchor="middle" font-size="26" font-weight="900" fill="${trazo}">+2</text>`);
    case COMODIN: return s(`<g transform="rotate(-25)"><path d="M0 0 L0 -24 A24 24 0 0 1 24 0Z" fill="${T.col[1]}"/><path d="M0 0 L24 0 A24 24 0 0 1 0 24Z" fill="${T.col[2]}"/><path d="M0 0 L0 24 A24 24 0 0 1 -24 0Z" fill="${T.col[3]}"/><path d="M0 0 L-24 0 A24 24 0 0 1 0 -24Z" fill="${T.col[0]}"/></g>`);
    case MAS4: return s(`<g stroke="${T.neon ? '#fff' : '#fff'}" stroke-width="1.6">${[0, 1, 2, 3].map((i) => `<rect x="-8" y="-24" width="16" height="22" rx="2.5" fill="${T.col[i]}" transform="translate(0 6) rotate(${-36 + i * 24} 0 18)"/>`).join('')}</g><text y="-22" text-anchor="middle" font-size="19" font-weight="900" fill="#fff">+4</text>`);
    default: return s(`<text y="19" text-anchor="middle" font-size="58" font-weight="900" fill="${trazo}" font-family="Arial Black,Arial,sans-serif">${v}</text>${v === 6 || v === 9 ? `<rect x="-10" y="26" width="20" height="4.5" fill="${trazo}"/>` : ''}`);
  }
}
const etiqueta = (v) => (v <= 9 ? String(v) : v === MAS2 ? '+2' : v === MAS4 ? '+4' : '');

function esquina(v, c, col, T) {
  const tinta = c === 1 && !T.neon ? '#1b1b1b' : '#fff';
  const peq = v <= 9 || v === MAS2 || v === MAS4
    ? `<text text-anchor="middle" font-size="${v === MAS2 || v === MAS4 ? 14 : 19}" font-weight="900" fill="${tinta}" font-family="Arial Black,Arial,sans-serif">${etiqueta(v)}</text>`
    : v === COMODIN ? simbolo(v, col, T, 0.3) : simbolo(v, tinta, T, 0.3);
  const forma = c < 4 ? (T.formas ? FORMA[c](-5, 12, 4, tinta) : elemento(c, -5, 12, 0.36, tinta)) : '';
  return `<g transform="translate(15 22)">${peq}${forma}</g>`;
}

const cache = new Map();
export function svgCarta(id, tema = 'clasico') {
  const k = tema + ':' + id;
  let r = cache.get(k);
  if (r) return r;
  const { c, v } = MAZO[id];
  const T = TEMAS[tema] || TEMAS.clasico;
  const comodin = c === 4;
  const col = comodin ? '#ffffff' : T.col[c];
  const uid = tema + id, vivo = comodin ? '#ffffff' : T.neon ? col : claro(col, c === 1 ? 0.05 : 0.18);
  const arco = `<linearGradient id="a${uid}" x2="1" y2="1">${[0, 1, 2, 3].map((q) => `<stop offset="${q / 3}" stop-color="${T.col[q]}"/>`).join('')}</linearGradient>`;
  const grad = comodin ? arco : `<linearGradient id="a${uid}" x2="1" y2="1"><stop offset="0" stop-color="${claro(col, 0.08)}"/><stop offset="1" stop-color="${oscuro(col, 0.28)}"/></linearGradient>`;
  const lado = T.neon ? '#0a0a1c' : `url(#a${uid})`;
  const cuerpo = `<defs>${grad}</defs><rect x="1.5" y="1.5" width="97" height="147" rx="12" fill="${lado}" stroke="${T.neon ? `url(#a${uid})` : '#fff6e0'}" stroke-width="3"/>
    <path d="M1 62L30 2M99 88L70 148" stroke="#fff" stroke-opacity=".16" stroke-width="9"/>
    <path d="${PLACA}" fill="#17122c" stroke="${comodin ? `url(#a${uid})` : vivo}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M50 24L81 42.500V107.500L50 126L19 107.500V42.500Z" fill="none" stroke="${vivo}" stroke-opacity=".28" stroke-width="1.4"/>`;
  const pie = comodin ? [0, 1, 2, 3].map((q) => (T.formas ? FORMA[q](35 + q * 10, 110, 4, T.col[q]) : elemento(q, 35 + q * 10, 110, 0.3, T.col[q]))).join('') : T.formas ? FORMA[c](50, 110, 8, vivo) : elemento(c, 50, 110, 0.72, vivo);
  r = `<svg class="svgc" viewBox="0 0 100 150" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${cuerpo}<g transform="translate(50 68) scale(.88)">${simbolo(v, vivo, T)}</g>${pie}
    ${esquina(v, c, col, T)}<g transform="rotate(180 50 75)">${esquina(v, c, col, T)}</g></svg>`;
  cache.set(k, r);
  return r;
}

export function svgDorso(tema = 'clasico') {
  const T = TEMAS[tema] || TEMAS.clasico;
  const k = 'dorso:' + tema;
  let r = cache.get(k);
  if (r) return r;
  const cuarto = [[27, 50], [73, 50], [27, 100], [73, 100]];
  r = `<svg class="svgc" viewBox="0 0 100 150" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
    <rect x="1.5" y="1.5" width="97" height="147" rx="12" fill="#17122c" stroke="${T.neon ? T.col[3] : '#fff6e0'}" stroke-width="3"/>
    <path d="M50 8V142M8 75H92" stroke="#fff" stroke-opacity=".12" stroke-width="1.500"/>
    ${cuarto.map(([x, y], q) => (T.formas ? FORMA[q](x, y > 75 ? 118 : 32, 9, T.col[q]) : elemento(q, x, y > 75 ? 118 : 32, 0.8, T.col[q]))).join('')}
    <circle cx="50" cy="75" r="25" fill="#241b44" stroke="#ffd23d" stroke-width="2.500"/>
    <path d="M50 53L55.500 69.500L72 75L55.500 80.500L50 97L44.500 80.500L28 75L44.500 69.500Z" fill="#ffd23d"/><circle cx="50" cy="75" r="4.500" fill="#fffbe6"/></svg>`;
  cache.set(k, r);
  return r;
}
