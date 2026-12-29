/* SUPGO · Ficha de producto: precio, oferta y opciones.
   Un solo código para el servidor (lib/ficha/vista.js) y el navegador (ficha.js):
   lo que Vercel entrega y lo que se ve al cambiar de sabor siempre coincide. */
(function (raiz, crear) {
  if (typeof module === 'object' && module.exports) module.exports = crear();
  else raiz.SupgoFichaComun = crear();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function cop(n) { return '$ ' + String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }

  /* Fila de weekly_offers → oferta con lo único que usa la ficha. */
  function leerOferta(o) {
    if (!o || typeof o !== 'object') return null;
    var precio = Number(o.price);
    if (!(precio > 0)) return null;
    return { precio: precio, hasta: o.promoUntil || null };
  }

  /* Precio vigente de una variación: { valor, normal, enOferta, pct, hasta }. */
  function precioDe(item, ahora) {
    var normal = Number(item.precio) || 0, o = item.oferta;
    var vence = o && o.hasta ? Date.parse(o.hasta) : NaN;
    var vigente = !!o && normal > 0 && o.precio > 0 && o.precio < normal && !(isFinite(vence) && (ahora || Date.now()) > vence);
    return {
      normal: normal, valor: vigente ? o.precio : normal, enOferta: vigente,
      pct: vigente ? Math.round((1 - o.precio / normal) * 100) : 0, hasta: vigente ? o.hasta : null
    };
  }

  function precioHtml(item) {
    var p = precioDe(item);
    if (!(p.valor > 0)) return '<span class="fp-consultar">Consultar precio</span>';
    if (!p.enOferta) return '<strong>' + cop(p.valor) + '</strong>';
    return '<span class="fp-pct">-' + p.pct + '%</span><strong class="fp-rebajado">' + cop(p.valor) + '</strong>' +
      '<del aria-label="Precio anterior ' + cop(p.normal) + '">' + cop(p.normal) + '</del>';
  }

  /* Precio de una tarjeta relacionada, que puede agrupar varias opciones. */
  function precioTarjeta(items) {
    if (items.length === 1) return precioHtml(items[0]);
    var v = items.map(function (x) { return precioDe(x).valor; }).filter(function (n) { return n > 0; });
    if (!v.length) return precioHtml(items[0]);
    var menor = Math.min.apply(null, v);
    return (menor < Math.max.apply(null, v) ? '<small>Desde</small> ' : '') + '<strong>' + cop(menor) + '</strong>';
  }

  function regaloHtml(item) {
    var r = item.regalo;
    if (!r || !precioDe(item).enOferta) return '';
    return (r.imagen ? '<img src="' + esc(r.imagen) + '" alt="" width="48" height="48">' : '') +
      '<span><small>Regalo incluido</small>' + esc(r.cantidad) + ' × ' + esc(r.nombre) + '</span>';
  }

  function unicos(lista, campo) {
    return lista.map(function (x) { return x[campo]; }).filter(function (v, i, a) { return v && a.indexOf(v) === i; });
  }
  function buscar(lista, prueba) { for (var i = 0; i < lista.length; i++) if (prueba(lista[i])) return lista[i]; return null; }

  /* Botones de tamaño y sabor (o de opción, si las variaciones no tienen ninguno de los dos). */
  function opcionesHtml(items, actual) {
    var tamanos = unicos(items, 'tamano'), sabores = unicos(items, 'sabor'), html = '';
    function boton(tipo, valor, texto, activo, falta, oferta, sub) {
      return '<button type="button" class="fp-op' + (falta ? ' fp-op-falta' : '') + '" data-tipo="' + tipo + '" data-valor="' + esc(valor) + '" aria-pressed="' + !!activo + '"' +
        (falta ? ' title="No disponible en este tamaño"' : '') + '>' + esc(texto) + (sub ? '<small>' + sub + '</small>' : '') + (oferta ? '<i>Oferta</i>' : '') + '</button>';
    }
    function fila(titulo, valor, botones) {
      return '<div class="fp-fila"><p>' + titulo + ': <b>' + esc(valor || '—') + '</b></p>' + (botones ? '<div class="fp-ops">' + botones + '</div>' : '') + '</div>';
    }
    if (tamanos.length) {
      html += fila('Tamaño', actual.tamano || tamanos[0], tamanos.length < 2 ? '' : tamanos.map(function (t) {
        var suyos = items.filter(function (x) { return x.tamano === t; });
        var precios = suyos.map(function (x) { return precioDe(x).valor; }).filter(function (n) { return n > 0; });
        return boton('tamano', t, t, actual.tamano === t, false, suyos.some(function (x) { return precioDe(x).enOferta; }), precios.length ? cop(Math.min.apply(null, precios)) : '');
      }).join(''));
    }
    if (sabores.length) {
      html += fila('Sabor', actual.sabor, sabores.length < 2 ? '' : sabores.map(function (s) {
        var item = buscar(items, function (x) { return x.sabor === s && (tamanos.length < 2 || x.tamano === actual.tamano); });
        return boton('sabor', s, s, actual.sabor === s, !item, item && precioDe(item).enOferta);
      }).join(''));
    }
    if (!html && items.length > 1) {
      html = fila('Opción', actual.nombre, items.map(function (x) { return boton('id', x.id, x.nombre, x === actual, false, precioDe(x).enOferta); }).join(''));
    }
    return html;
  }

  /* Variación que corresponde al botón pulsado. */
  function elegir(items, actual, tipo, valor) {
    if (tipo === 'id') return buscar(items, function (x) { return String(x.id) === valor; });
    if (tipo === 'tamano') {
      var suyos = items.filter(function (x) { return x.tamano === valor; });
      return buscar(suyos, function (x) { return x.sabor === actual.sabor; }) || buscar(suyos, function (x) { return precioDe(x).valor > 0; }) || suyos[0];
    }
    return buscar(items, function (x) { return x.sabor === valor && x.tamano === actual.tamano; }) || buscar(items, function (x) { return x.sabor === valor; });
  }

  return { MESES: MESES, esc: esc, cop: cop, leerOferta: leerOferta, precioDe: precioDe, precioHtml: precioHtml, precioTarjeta: precioTarjeta, regaloHtml: regaloHtml, opcionesHtml: opcionesHtml, elegir: elegir };
});
