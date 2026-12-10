/* SUPGO · Migas de pan para todo el sitio.
   Lo carga header-loader.js. Si la página ya trae sus propias migas
   (categorías, marcas, fichas de producto, guías) no agrega otras. */
(function () {
  'use strict';
  if (window.__supgoMigas) return;
  window.__supgoMigas = true;

  var path = location.pathname.replace(/\/index\.html$/, '/').replace(/\/+$/, '/') || '/';
  if (path === '/' || path === '/home/') return;
  // Fichas y colecciones ya generan sus migas (algunas después de cargar los datos).
  if (/^\/(producto|productos|p|c)\//.test(path) || /^\/(categorias|laboratorios)\/[^/]+\//.test(path)) return;

  var EXISTENTES = '.migas,.seo-breadcrumb,.g-crumb,.supgo-migas';
  var FIJAS = {
    '/categorias/': [['Categorías']],
    '/laboratorios/': [['Laboratorios']],
    '/ofertas/': [['Ofertas']],
    '/buscar/': [['Búsqueda']],
    '/favoritos/': [['Favoritos']],
    '/carrito/': [['Carrito']],
    '/checkout/': [['Carrito', '/carrito/'], ['Finalizar compra']],
    '/mi-pedido/': [['Mi pedido']],
    '/cuenta/': [['Mi cuenta']],
    '/guias/': [['Guías']],
    '/calculadora-calorias/': [['Calculadora de calorías']],
    '/politica-de-devoluciones/': [['Política de devoluciones']],
    '/tratamiento-de-datos/': [['Tratamiento de datos']],
    '/resena/': [['Mi pedido', '/mi-pedido/'], ['Calificar compra']],
    '/s/': [['Selección de productos']],
    '/entrenadores/': [['Entrenadores']]
  };

  function titulo() {
    var h = document.querySelector('main h1, h1');
    var t = (h && h.textContent || document.title.split('|')[0] || '').replace(/\s+/g, ' ').trim();
    return t.length > 70 ? t.slice(0, 67) + '…' : t;
  }

  function ruta() {
    if (FIJAS[path]) return FIJAS[path].slice();
    if (/^\/guias\/[^/]+/.test(path)) return [['Guías', '/guias/'], [titulo()]];
    if (/^\/s\//.test(path)) return [['Selección de productos']];
    if (document.querySelector('meta[name="robots"][content*="noindex"]') && /no encontramos/i.test(titulo())) return [['Página no encontrada']];
    var t = titulo();
    return t ? [[t]] : null;
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function montar() {
    if (document.querySelector(EXISTENTES)) return true;
    var r = ruta();
    if (!r || !r.length) return true;
    var items = [['Inicio', '/']].concat(r);
    var nav = document.createElement('nav');
    nav.className = 'supgo-migas';
    nav.setAttribute('aria-label', 'Ruta de navegación');
    nav.innerHTML = items.map(function (it, i) {
      var ultimo = i === items.length - 1;
      return ultimo || !it[1]
        ? '<span' + (ultimo ? ' aria-current="page"' : '') + '>' + esc(it[0]) + '</span>'
        : '<a href="' + esc(it[1]) + '">' + esc(it[0]) + '</a>';
    }).join('<span class="sep" aria-hidden="true">›</span>');

    var header = document.getElementById('supgo-global-header');
    if (header) header.after(nav);
    else document.body.insertBefore(nav, document.body.firstChild);

    // Datos estructurados para Google
    var ld = document.createElement('script');
    ld.type = 'application/ld+json';
    ld.textContent = JSON.stringify({
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: items.map(function (it, i) {
        var url = it[1] ? location.origin + it[1] : location.origin + path;
        return { '@type': 'ListItem', position: i + 1, name: it[0], item: url };
      })
    });
    document.head.appendChild(ld);
    return true;
  }

  // Espera a que el encabezado general esté montado (máx. ~4 s) para ubicarse debajo.
  function intentar(n) {
    if (document.getElementById('supgo-global-header') || n <= 0) { montar(); return; }
    setTimeout(function () { intentar(n - 1); }, 100);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { intentar(40); });
  else intentar(40);
})();
