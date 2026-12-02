/* Accesibilidad de ventanas modales, compartida por todos los juegos (sin dependencias).
   Cada juego construye sus propios modales; este script los detecta y completa lo que suele faltar:
   - role="dialog" + aria-modal y un nombre accesible
   - el foco entra al modal al abrirlo y VUELVE al botón que lo abrió al cerrarlo
   - Tab se queda dentro del modal abierto (no se escapa a la página de atrás)
   - Esc cierra el modal si el juego no lo hizo (pulsando su botón de cerrar)
   - controles sin nombre (p. ej. sliders de ajustes) reciben aria-label tomado del texto de su fila
   No cambia nada visual y no toca modales que ya lo hacen bien. */
(function () {
  'use strict';
  if (window.__dialogosA11y) return; window.__dialogosA11y = true;
  var SEL = '[role="dialog"],[role="alertdialog"],[aria-modal="true"],.modal,.capa,.dlg-fondo,#pantallaMundos,#pantallaAjustes,#pantallaLogros,#pantallaCuenta,#pantallaRanking,#pantallaPausa,#pantallaInventario,#pantallaMisiones,#pantallaHangar,#pantallaEquipos,#pantallaMuerte,#pantallaFin,#pantallaJugar,#finPanel,#muerte,#pantalla .pan';
  var FOC = 'button:not([disabled]),a[href],input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
  var abiertos = [], historial = [], timer = 0, base = true;
  function recordar(e) { if (!e) return; var i = historial.indexOf(e); if (i >= 0) historial.splice(i, 1); historial.push(e); if (historial.length > 10) historial.shift(); }

  function visible(e) {
    if (!e || !e.isConnected) return false;
    var r = e.getBoundingClientRect(), s = getComputedStyle(e);
    return r.width > 100 && r.height > 100 && s.display !== 'none' && s.visibility !== 'hidden' && +s.opacity > 0.05 && !e.hidden && (s.position !== 'static' || e.matches('#pantalla .pan'));
  }
  function candidatos() {
    var l = [], n = document.querySelectorAll(SEL), i;
    for (i = 0; i < n.length; i++) {
      var e = n[i]; if (e === document.body || e.tagName === 'CANVAS' || e.tagName === 'HTML') continue;
      if (e.parentElement && e.parentElement.closest(SEL) && !e.matches('[role="dialog"],[aria-modal="true"]')) continue; // solo el contenedor exterior
      if (visible(e)) l.push(e);
    }
    return l;
  }
  function enfocables(m) {
    return Array.prototype.filter.call(m.querySelectorAll(FOC), function (e) { var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; });
  }
  function nombreFila(c) {
    var p = c.parentElement, i = 0;
    while (p && i++ < 3) {
      var t = '', k;
      for (k = 0; k < p.childNodes.length && !t; k++) {
        var n = p.childNodes[k]; if (n === c || (n.nodeType === 1 && n.contains(c))) continue;
        var tx = n.nodeType === 1 ? (n.innerText || '') : (n.textContent || '');
        t = tx.split('\n').map(function (l) { return l.replace(/\s+/g, ' ').trim(); }).filter(function (l) { return l.length > 1; })[0] || '';
      }
      if (t) return t.slice(0, 70);
      p = p.parentElement;
    }
    return '';
  }
  function completar(m) {
    if (!m.hasAttribute('role') && !m.closest('[role="dialog"],[role="alertdialog"]')) m.setAttribute('role', 'dialog');
    if (!m.hasAttribute('aria-modal') && m.getAttribute('role') === 'dialog') m.setAttribute('aria-modal', 'true');
    if (m.getAttribute('role') === 'dialog' && !m.getAttribute('aria-label') && !m.getAttribute('aria-labelledby')) {
      var h = m.querySelector('h1,h2,h3,[class*="titulo"]'); var t = h && (h.textContent || '').trim();
      if (t) m.setAttribute('aria-label', t.slice(0, 60));
    }
    Array.prototype.forEach.call(m.querySelectorAll('input,select,textarea,button'), function (c) {
      if (c.type === 'hidden' || c.getAttribute('aria-label') || c.getAttribute('aria-labelledby') || c.title) return;
      if ((c.innerText || c.value || c.placeholder || '').toString().trim() && c.tagName === 'BUTTON') return;
      if (c.labels && c.labels.length) return;
      var t = nombreFila(c); if (t) c.setAttribute('aria-label', t);
    });
  }
  function etiqueta(e) { return ((e.getAttribute('aria-label') || e.innerText || e.textContent || '') + '').split('\n')[0].replace(/\s+/g, ' ').trim().slice(0, 40); }
  function abrir(m) {
    var opener = null, k;
    for (k = historial.length - 1; k >= 0; k--) { if (historial[k].isConnected && !m.contains(historial[k])) { opener = historial[k]; break; } }
    abiertos.push({ el: m, opener: opener, etq: opener ? etiqueta(opener) : '' });
    completar(m);
    setTimeout(function () { // deja que el juego mueva el foco por su cuenta primero
      if (!m.isConnected || m.contains(document.activeElement)) return;
      var f = enfocables(m)[0]; if (f) { try { f.focus({ preventScroll: true }); } catch (e) {} }
    }, 90);
  }
  function cerrar(entrada) {
    var o = entrada.opener;
    setTimeout(function () {
      var a = document.activeElement;
      if (abiertos.some(function (x) { return !x.inicial; })) return; // sigue habiendo otro modal abierto: su foco manda
      if (o && !(o.isConnected && visible2(o)) && entrada.etq) { // el juego redibujo su menu: busca el boton equivalente por su etiqueta
        o = Array.prototype.filter.call(document.querySelectorAll(FOC), function (e) { return visible2(e) && etiqueta(e) === entrada.etq; })[0] || null;
      }
      if (o && o.isConnected && visible2(o)) { try { o.focus({ preventScroll: true }); } catch (e) {} }
    }, 80);
  }
  function visible2(e) { var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; }

  function escanear() {
    timer = 0; if (document.hidden) return;
    var ahora = candidatos(), i;
    if (base) { base = false; abiertos = ahora.map(function (e) { return { el: e, opener: null, inicial: true }; }); return; }
    for (i = abiertos.length - 1; i >= 0; i--) {
      if (ahora.indexOf(abiertos[i].el) < 0) { cerrar(abiertos[i]); abiertos.splice(i, 1); }
    }
    ahora.forEach(function (m) { if (!abiertos.some(function (a) { return a.el === m; })) abrir(m); });
    abiertos.forEach(function (x) { if (!x.inicial && x.el.isConnected) completar(x.el); });
  }
  function programar() { if (!timer) timer = setTimeout(escanear, 120); }

  document.addEventListener('focusin', function (e) {
    var t = e.target; if (t && t !== document.body) recordar(t);
  }, true);
  document.addEventListener('pointerdown', function (e) {
    var b = e.target && e.target.closest && e.target.closest('button,a[href],[role="button"],input,select'); if (b) recordar(b);
  }, true);

  document.addEventListener('keydown', function (e) {
    var vivos = abiertos.filter(function (x) { return !x.inicial; }), top = vivos.length ? vivos[vivos.length - 1].el : null; if (!top || !top.isConnected) return;
    if (e.key === 'Tab' && !e.ctrlKey && !e.altKey && !e.metaKey) {
      var f = enfocables(top); if (!f.length) return;
      var a = document.activeElement, i = f.indexOf(a);
      if (!top.contains(a)) { e.preventDefault(); f[0].focus(); }
      else if (e.shiftKey && i === 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    } else if (e.key === 'Escape') {
      setTimeout(function () { // si el juego ya lo cerro, no hay nada que hacer
        if (!top.isConnected || !visible(top)) return;
        var b = top.querySelector('[data-cerrar],[aria-label="Cerrar"],[aria-label="Close"],.cerrar,.cerrar-x,[class*="cerrar"]');
        if (!b) { b = Array.prototype.filter.call(top.querySelectorAll('button'), function (x) { return /^(✕|×|x|cerrar|(←\s*)?(volver|atr[aá]s|cancelar|cerrar)\b.*)$/i.test((x.textContent || '').trim()); })[0]; }
        if (b) b.click();
      }, 80);
    }
  }, false);

  window.__dialogosDebug = function () { return { abiertos: abiertos.length, opener: abiertos.length ? (abiertos[abiertos.length - 1].etq || '(sin)') : null, vivos: abiertos.filter(function (x) { return !x.inicial; }).length, ultimo: historial.length ? etiqueta(historial[historial.length - 1]) : null }; };
  function iniciar() {
    new MutationObserver(programar).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class', 'style', 'open', 'aria-hidden'] });
    setTimeout(escanear, 600);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
