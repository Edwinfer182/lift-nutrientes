/* SUPGO · Ficha de producto: HTML completo, listo para usar sin esperar JavaScript. */
'use strict';
const C = require('../../componentes/ficha-comun');
const { BASE, SB, KEY } = require('./datos');
const GUIAS = require('../../guias/guias.json');
const { esc, cop, precioDe, precioHtml, regaloHtml, opcionesHtml, MESES } = C;

const VERSION = '20261229-2'; // cambiar al editar ficha.css, ficha-comun.js o ficha.js
const ICONO = 'https://static.wixstatic.com/media/251da0_a2056558d8284210b4ed7477cb36a49f~mv2.png';
const PAGOS = [['visa', 'Visa', 31, 10], ['mastercard', 'Mastercard', 23, 14], ['amex', 'American Express', 48, 13], ['pse', 'PSE', 17, 17], ['nequi', 'Nequi', 17, 17], ['breb', 'Bre-B', 34, 10], ['applepay', 'Apple Pay', 36, 15], ['bancolombia', 'Bancolombia', 17, 17], ['unclic', 'Pago a un clic', 15, 15]];
const MAX_PUNTOS = 8; // con más fotos se muestra «3 / 12»
const CARRITO = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/></svg>';
const slugify = s => String(s || '').normalize('NFKD').replace(/[^\x00-\x7f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const json = o => JSON.stringify(o).replace(/</g, '\\u003c').replace(/\u2028|\u2029/g, ' ');

function limpiar(html) {
  return String(html || '')
    .replace(/<(script|iframe|object|embed|form|style|svg)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '')
    .replace(/<\/?(script|iframe|object|embed|form|style|svg|link|meta|base|details|summary)\b[^>]*>/gi, '')
    .replace(/[\s/]+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '').replace(/javascript\s*:/gi, '')
    .replace(/<(\/?)h1\b/gi, '<$1h2');
}
function fechaLarga(iso) {
  const m = /^(\d+)-(\d+)-(\d+)/.exec(iso || '');
  return m && MESES[m[2] - 1] ? Number(m[3]) + ' de ' + MESES[m[2] - 1] + ' de ' + m[1] : '';
}
const estrellas = n => '<span class="fp-estrellas" role="img" aria-label="' + n + ' de 5 estrellas">' + '★'.repeat(n) + '<i>' + '★'.repeat(5 - n) + '</i></span>';
const promedio = r => r.reduce((a, x) => a + x.estrellas, 0) / r.length;
const cuantas = n => n + (n === 1 ? ' opinión' : ' opiniones');

function migas(f) {
  const pasos = f.marca ? [['Inicio', '/'], ['Laboratorios', '/laboratorios/'], [f.marca, '/laboratorios/' + slugify(f.marca) + '/']] : [['Inicio', '/'], ['Categorías', '/categorias/']];
  return pasos.concat([[f.nombre, '/producto/' + f.slug + '/']]);
}

function galeria(f) {
  const n = f.galeria.length;
  return '<section class="fp-galeria" aria-label="Fotos del producto">' +
    (n > 1 ? '<div class="fp-minis">' + f.galeria.map((u, i) => '<button type="button" data-foto="' + i + '" aria-label="Ver foto ' + (i + 1) + '"' + (i ? '' : ' aria-current="true"') + '><img src="' + esc(u) + '" alt="" width="48" height="48"' + (i > 7 ? ' loading="lazy"' : '') + '></button>').join('') + '</div>' : '') +
    // Computador: se ve solo la foto activa. Celular: todas en una pista que se desliza con el dedo.
    (n ? '<div class="fp-pista" id="fp-pista">' + f.galeria.map((u, i) => '<button type="button" class="fp-foto" aria-label="Ampliar foto' + (n > 1 ? ' ' + (i + 1) + ' de ' + n : '') + '"' + (i ? '' : ' data-activa') + '><img src="' + esc(u) + '" alt="' + esc(f.nombre) + '" width="600" height="600" ' + (i ? 'loading="lazy" decoding="async"' : 'fetchpriority="high"') + '></button>').join('') + '</div>' : '<div class="fp-foto fp-sin-foto">Sin foto</div>') +
    (n > 1 ? '<div class="fp-puntos" id="fp-puntos" aria-hidden="true">' + (n <= MAX_PUNTOS ? f.galeria.map((u, i) => '<i' + (i ? '' : ' class="fp-aqui"') + '></i>').join('') : '1 / ' + n) + '</div>' : '') +
    '<button type="button" class="fp-compartir" id="fp-compartir" aria-label="Compartir producto" title="Compartir producto"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8 15.8 6.3M8.2 13.2l7.6 4.5"/></svg></button></section>';
}

function informacion(f) {
  const a = f.actual, opciones = f.esGrupo ? opcionesHtml(f.items, a) : '', regalo = regaloHtml(a);
  return '<section class="fp-info">' +
    (f.marca ? '<a class="fp-marca" href="/laboratorios/' + slugify(f.marca) + '/">' + esc(f.marca) + '</a>' : '') +
    '<h1>' + esc(f.nombre) + '</h1>' +
    (f.resenas.length ? '<a class="fp-nota" href="#opiniones">' + estrellas(Math.round(promedio(f.resenas))) + ' ' + cuantas(f.resenas.length) + '</a>' : '') +
    '<div class="fp-precio" id="fp-precio">' + precioHtml(a) + '</div>' +
    '<div class="fp-regalo" id="fp-regalo"' + (regalo ? '' : ' hidden') + '>' + regalo + '</div>' +
    (opciones ? '<div class="fp-opciones" id="fp-opciones">' + opciones + '</div>' : '') +
    '<div class="fp-compra" data-barra-fija><div class="fp-cantidad" role="group" aria-label="Cantidad"><button type="button" id="fp-menos" aria-label="Restar unidad">−</button><output id="fp-cantidad" aria-live="polite">1</output><button type="button" id="fp-mas" aria-label="Sumar unidad">+</button></div>' +
    '<button type="button" class="fp-agregar" id="fp-agregar">Agregar al carrito</button>' +
    '<button type="button" class="fp-fav fav" id="fp-fav" aria-pressed="false" aria-label="Guardar en favoritos">♡</button></div>' +
    '<ul class="fp-pagos" aria-label="Medios de pago">' + PAGOS.map(([k, nombre, ancho, alto]) => '<li><img src="/mi-pedido/pagos/' + k + '.png" alt="' + nombre + '" width="' + ancho + '" height="' + alto + '"></li>').join('') + '</ul>' +
    '<details class="fp-descripcion"><summary>Descripción<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary><div>' + limpiar(f.descripcionHtml) + '</div></details></section>';
}

function tarjeta(t, i) {
  const varios = t.items.length > 1, enlace = esc(t.url), conPrecio = precioDe(t.items[0]).valor > 0;
  const boton = !varios && conPrecio
    ? '<button type="button" class="fp-t-boton" data-relacionado="' + i + '">' + CARRITO + '<span>Agregar</span></button>'
    : '<a class="fp-t-boton fp-t-ver" href="' + enlace + '">Ver ' + (varios ? 'opciones' : 'producto') + '</a>';
  return '<article class="fp-tarjeta" data-tarjeta="' + i + '"><a class="fp-t-foto" href="' + enlace + '" tabindex="-1" aria-hidden="true">' + (t.imagen ? '<img src="' + esc(t.imagen) + '" alt="" loading="lazy" decoding="async" width="160" height="160">' : '') + '</a>' +
    '<small class="fp-t-marca">' + esc(t.marca) + '</small><a class="fp-t-nombre" href="' + enlace + '">' + esc(t.nombre) + '</a>' +
    (varios ? '<span class="fp-t-opciones">' + t.items.length + ' opciones</span>' : '') + '<div class="fp-t-precio">' + C.precioTarjeta(t.items) + '</div>' + boton + '</article>';
}

function opiniones(r) {
  if (!r.length) return '';
  return '<section class="fp-opiniones" id="opiniones"><h2>Opiniones de clientes</h2><p class="fp-resumen"><b>' + promedio(r).toFixed(1).replace('.', ',') + '</b>' + estrellas(Math.round(promedio(r))) + '<span>' + cuantas(r.length) + ' de clientes que compraron en SUPGO</span></p><ul>' +
    r.slice(0, 6).map(x => '<li>' + estrellas(x.estrellas) + (x.comentario ? '<p>' + esc(x.comentario) + '</p>' : '') + '<small>' + [x.nombre, x.ciudad, x.sabor && 'Sabor: ' + x.sabor, fechaLarga(x.fecha), 'Compra verificada'].filter(Boolean).map(esc).join(' · ') + '</small></li>').join('') +
    '</ul><small>Reflejan experiencias de compra (sabor, presentación, envío); no son indicaciones de uso.</small></section>';
}

function guias(f) {
  const cat = slugify(f.categoria), ids = new Set(f.items.map(i => Number(i.id)));
  const propias = GUIAS.filter(g => (g.productos || []).some(x => ids.has(Number(x))));
  const lista = [...new Set(propias.concat(GUIAS.filter(g => cat && (g.categorias || []).includes(cat))))].slice(0, 3);
  return lista.length ? '<section class="fp-guias"><h2>Guías de compra</h2><nav>' + lista.map(g => '<a href="' + esc(g.url) + '">' + esc(g.titulo) + '</a>').join('') + '</nav></section>' : '';
}

/* ---------- Datos estructurados ---------- */
function politicas(oferta, c) {
  const rango = v => Array.isArray(v) && v.length === 2 && v.every(n => Number.isInteger(n) && n >= 0) ? { '@type': 'QuantitativeValue', minValue: v[0], maxValue: v[1], unitCode: 'DAY' } : null;
  const envios = (Array.isArray(c.shipping) ? c.shipping : []).filter(e => e && e.country && e.cost != null && Number(e.cost) >= 0).map(e => {
    const d = { '@type': 'OfferShippingDetails', shippingRate: { '@type': 'MonetaryAmount', value: Number(e.cost), currency: e.currency || 'COP' }, shippingDestination: { '@type': 'DefinedRegion', addressCountry: e.country } };
    if (e.region) d.shippingDestination.addressRegion = e.region;
    const preparar = rango(e.handling_days), transito = rango(e.transit_days);
    if (preparar || transito) d.deliveryTime = { '@type': 'ShippingDeliveryTime', ...(preparar && { handlingTime: preparar }), ...(transito && { transitTime: transito }) };
    return d;
  });
  if (envios.length) oferta.shippingDetails = envios;
  const r = c.returns, S = 'https://schema.org/';
  if (!r || !r.country || ![S + 'MerchantReturnFiniteReturnWindow', S + 'MerchantReturnNotPermitted', S + 'MerchantReturnUnlimitedWindow'].includes(r.category)) return;
  const p = { '@type': 'MerchantReturnPolicy', applicableCountry: r.country, returnPolicyCategory: r.category };
  if (r.category.endsWith('FiniteReturnWindow')) { if (!Number.isInteger(r.days) || r.days < 0) return; p.merchantReturnDays = r.days; }
  if ([S + 'ReturnByMail', S + 'ReturnInStore', S + 'ReturnAtKiosk'].includes(r.method)) p.returnMethod = r.method;
  if ([S + 'FreeReturn', S + 'ReturnFeesCustomerResponsibility', S + 'ReturnShippingFees'].includes(r.fees)) p.returnFees = r.fees;
  oferta.hasMerchantReturnPolicy = p;
}
function esquemas(f) {
  const a = f.actual, p = precioDe(a), ids = f.ids;
  const s = { '@context': 'https://schema.org', '@type': 'Product', name: f.nombre, url: f.url, sku: String(ids.sku || a.id), description: f.meta };
  if (f.galeria.length) s.image = f.galeria.slice(0, 6);
  if (f.marca) s.brand = { '@type': 'Brand', name: f.marca };
  if (f.categoria) s.category = f.categoria;
  const medida = a.tamano || f.presentacion;
  if (medida) s.size = medida;
  if (a.sabor) s.additionalProperty = [{ '@type': 'PropertyValue', name: 'Sabor', value: a.sabor }];
  if (ids.gtin) s.gtin = String(ids.gtin);
  if (f.comercio.item_condition === 'https://schema.org/NewCondition') s.itemCondition = f.comercio.item_condition;
  if (f.schemaExtra && typeof f.schemaExtra === 'object' && !Array.isArray(f.schemaExtra)) Object.assign(s, f.schemaExtra);
  if (p.valor > 0) {
    s.offers = { '@type': 'Offer', url: f.url, priceCurrency: 'COP', price: p.valor, availability: 'https://schema.org/InStock', seller: { '@type': 'Organization', name: 'SUPGO', url: BASE } };
    if (p.enOferta) {
      s.offers.priceSpecification = { '@type': 'UnitPriceSpecification', price: p.normal, priceCurrency: 'COP', priceType: 'https://schema.org/StrikethroughPrice' };
      const t = Date.parse(p.hasta);
      if (t && t < Date.now() + 2 * 366 * 864e5) s.offers.priceValidUntil = new Date(t - 5 * 36e5).toISOString().slice(0, 10);
    }
    politicas(s.offers, f.comercio);
  }
  if (f.resenas.length) {
    s.aggregateRating = { '@type': 'AggregateRating', ratingValue: Number(promedio(f.resenas).toFixed(1)), reviewCount: f.resenas.length, bestRating: 5, worstRating: 1 };
    s.review = f.resenas.slice(0, 5).map(r => ({ '@type': 'Review', author: { '@type': 'Person', name: r.nombre }, ...(r.fecha && { datePublished: r.fecha }), reviewRating: { '@type': 'Rating', ratingValue: r.estrellas, bestRating: 5, worstRating: 1 }, ...(r.comentario && { reviewBody: r.comentario }) }));
  }
  const ruta = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: migas(f).map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, item: BASE + u })) };
  return [s, ruta];
}

/* ---------- Página ---------- */
function documento({ titulo, cabeza, cuerpo, pie }) {
  return '<!doctype html>\n<html lang="es"><head><meta charset="utf-8"><link rel="preload" href="/componentes/fuentes/outfit-1.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/componentes/fuente.css"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n<title>' + esc(titulo) + '</title>\n' + cabeza +
    '\n<link rel="icon" type="image/png" href="' + ICONO + '"><link rel="apple-touch-icon" href="' + ICONO + '">' +
    // Los estilos compartidos van aquí para que header-loader.js no los agregue tarde.
    '\n<link rel="stylesheet" href="/componentes/minimal.css?v=20261210-7" data-supgo-minimal="1"><link rel="stylesheet" href="/componentes/ficha.css?v=' + VERSION + '">' +
    '\n<script defer src="/componentes/header-loader.js?v=20261104-perf1"></script>' + (pie ? '<script defer src="/componentes/ficha-comun.js?v=' + VERSION + '"></script><script defer src="/componentes/ficha.js?v=' + VERSION + '"></script>' : '') +
    '\n</head><body><div id="supgo-header-placeholder" aria-hidden="true"></div>\n' + cuerpo + (pie || '') + '\n</body></html>';
}

function paginaFicha(f) {
  const ruta = migas(f), imagen = f.galeria[0], p = precioDe(f.actual);
  const meta = (tipo, clave, valor) => valor ? '<meta ' + tipo + '="' + clave + '" content="' + esc(valor) + '">' : '';
  const cabeza = meta('name', 'description', f.meta) + meta('name', 'robots', f.indexable ? 'index, follow' : 'noindex, follow') + '<link rel="canonical" href="' + esc(f.url) + '">' +
    [['type', 'product'], ['site_name', 'SUPGO'], ['locale', 'es_CO'], ['title', f.titulo], ['description', f.meta], ['url', f.url], ['image', imagen], ['image:alt', imagen && f.nombre]].map(([k, v]) => meta('property', 'og:' + k, v)).join('') +
    [['card', imagen ? 'summary_large_image' : 'summary'], ['title', f.titulo], ['description', f.meta], ['image', imagen]].map(([k, v]) => meta('name', 'twitter:' + k, v)).join('') +
    (p.valor > 0 ? meta('property', 'product:price:amount', p.valor) + meta('property', 'product:price:currency', 'COP') : '') +
    esquemas(f).map(s => '\n<script type="application/ld+json">' + json(s) + '</script>').join('');
  const datos = {
    sb: SB, key: KEY, generada: Date.now(), slug: f.slug, url: f.url, nombre: f.nombre, esGrupo: f.esGrupo, actual: f.actual.id, galeria: f.galeria,
    items: f.items.map(({ marca, ...i }) => i), relacionados: f.relacionados.map(t => t.items.map(({ marca, sabor, tamano, ...i }) => i))
  };
  const cuerpo = '<main class="fp">' +
    '<nav class="fp-migas" aria-label="Ruta de navegación">' + ruta.map(([n, u], i) => i === ruta.length - 1 ? '<span aria-current="page">' + esc(n) + '</span>' : '<a href="' + esc(u) + '">' + esc(n) + '</a><i aria-hidden="true">›</i>').join('') + '</nav>' +
    '<article class="fp-ficha">' + galeria(f) + informacion(f) + '</article>' + opiniones(f.resenas) +
    (f.relacionados.length ? '<section class="fp-relacionados" aria-label="Más de esta categoría"><header><h2>Más de esta categoría</h2><button type="button" data-mover="-1" aria-label="Anteriores">‹</button><button type="button" data-mover="1" aria-label="Siguientes">›</button></header><div class="fp-carril" id="fp-carril">' + f.relacionados.map(tarjeta).join('') + '</div></section>' : '') +
    guias(f) + '</main>';
  const pie = '\n<div class="fp-aviso" id="fp-aviso" role="status"><p><b>✓ Agregado</b><small></small><em></em></p><a href="/carrito/">Ver carrito</a></div>' +
    '<a class="fp-wa" id="seo-wa-float" href="https://wa.me/573137380766?text=' + encodeURIComponent('Hola, estoy interesado en ' + f.nombre + '. ¿Está disponible?\n' + f.url) + '" target="_blank" rel="noopener" aria-label="Consultar por WhatsApp"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 .8A15.1 15.1 0 0 0 3 23.5L.8 31.2l7.9-2.1A15.2 15.2 0 1 0 16 .8Zm0 27.6a12.2 12.2 0 0 1-6.2-1.7l-.4-.2-4.7 1.2L6 23.1l-.3-.4A12.3 12.3 0 1 1 16 28.4Zm6.8-9.2c-.4-.2-2.2-1.1-2.6-1.2-.3-.1-.6-.2-.8.2-.3.4-1 1.2-1.2 1.4-.2.3-.4.3-.8.1-.4-.2-1.6-.6-3-1.9-1.1-1-1.9-2.2-2.1-2.6-.2-.4 0-.6.2-.8l.6-.6c.2-.2.3-.4.4-.6.1-.3 0-.5 0-.7-.1-.2-.8-2-1.2-2.8-.3-.7-.6-.6-.8-.6h-.7c-.3 0-.7.1-1 .5s-1.3 1.3-1.3 3.1 1.4 3.6 1.6 3.9c.2.2 2.6 4 6.3 5.6.9.4 1.6.6 2.1.8.9.3 1.7.2 2.4.1.7-.1 2.2-.9 2.5-1.8.3-.9.3-1.6.2-1.8-.1-.1-.3-.2-.7-.4Z"/></svg></a>' +
    '<script type="application/json" id="fp-datos">' + json(datos) + '</script>';
  return documento({ titulo: f.titulo, cabeza, cuerpo, pie });
}

function paginaAviso(titulo, texto, enlace, boton) {
  return documento({
    titulo: titulo + ' | SUPGO', cabeza: '<meta name="robots" content="noindex">',
    cuerpo: '<main class="fp fp-error"><h1>' + esc(titulo) + '</h1><p>' + esc(texto) + '</p><a href="' + esc(enlace) + '" rel="nofollow">' + esc(boton) + '</a></main>'
  });
}

module.exports = { paginaFicha, paginaAviso };
