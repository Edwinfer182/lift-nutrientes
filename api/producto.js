/* SUPGO · /producto/<slug>/ — la ficha sale completa desde el servidor.
   Datos: lib/ficha/datos.js · HTML: lib/ficha/vista.js · Navegador: componentes/ficha.js */
'use strict';
const { cargarFicha, buscarAntigua, SLUG } = require('../lib/ficha/datos');
const { paginaFicha, paginaAviso } = require('../lib/ficha/vista');
const HEREDADAS = require('../scripts/fichas_heredadas.json');

module.exports = async function handler(req, res) {
  const q = req.query, uno = v => (Array.isArray(v) ? v[0] : v) || '';
  const html = (estado, cache, cuerpo) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', cache);
    return res.status(estado).send(cuerpo);
  };
  const noExiste = () => html(404, 'public, s-maxage=300', paginaAviso('No encontramos este producto', 'Puede que el enlace esté incompleto o que el producto ya no esté disponible.', '/categorias/', 'Ver productos'));
  try {
    let r;
    if (q.legado !== undefined) r = await buscarAntigua(uno(q.legado), HEREDADAS);
    else {
      const slug = uno(q.slug);
      if (!SLUG.test(slug)) return noExiste();
      // Enlaces viejos /producto/?slug=...
      if (q.antiguo !== undefined) r = { tipo: 'mover', a: '/producto/' + slug + '/' };
      else r = await cargarFicha(slug, uno(q.v));
    }
    if (r.tipo === 'mover') {
      res.setHeader('Cache-Control', 'public, s-maxage=3600');
      return res.redirect(301, r.a);
    }
    if (r.tipo === 'retirada') {
      // Las variaciones no tienen página propia: 410 para que los buscadores retiren la URL vieja.
      res.setHeader('X-Robots-Tag', 'noindex');
      return html(410, 'public, s-maxage=3600', paginaAviso('Esta página ya no existe', 'Ahora este sabor y tamaño están dentro de la ficha del producto.', r.a, 'Ver el producto'));
    }
    if (r.tipo !== 'ficha') return noExiste();
    // Si falló una consulta que afecta precio o indexación, esa copia se guarda muy poco tiempo.
    return html(200, r.parcial ? 'public, s-maxage=10' : 'public, s-maxage=300, stale-while-revalidate=86400', paginaFicha(r));
  } catch (e) {
    console.error('SUPGO ficha:', e.message);
    return html(503, 'no-store', paginaAviso('No pudimos cargar el producto', 'Intenta de nuevo en unos segundos.', '/', 'Ir a la tienda'));
  }
};
