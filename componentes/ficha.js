/* SUPGO · Ficha de producto: activa lo que el servidor ya dibujó. Nunca vuelve a dibujar la página. */
(function () {
  'use strict';
  var nodo = document.getElementById('fp-datos'), C = window.SupgoFichaComun;
  if (!nodo || !C) return;
  var D = JSON.parse(nodo.textContent), $ = function (id) { return document.getElementById(id); };
  var items = D.items, actual = items.find(function (i) { return i.id === D.actual; }) || items[0];

  function leer(clave, vacio) { try { var v = JSON.parse(localStorage.getItem(clave)); return v == null ? vacio : v; } catch (e) { return vacio; } }
  function guardar(clave, v) { try { localStorage.setItem(clave, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function objeto(v) { return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
  function unidades(v) { return Math.max(0, Number(v && typeof v === 'object' ? (v.quantity != null ? v.quantity : v.qty) : v) || 0); }

  /* ---------- Carrito (el mismo de toda la tienda) ---------- */
  var aviso = $('fp-aviso'), relojAviso = 0;
  function agregar(item, n) {
    var carrito = objeto(leer('liftCartV2', {})), meta = objeto(leer('liftCartMetaV1', {})), p = C.precioDe(item);
    carrito[item.id] = unidades(carrito[item.id]) + n;
    meta[item.id] = Object.assign({}, meta[item.id], { name: item.nombre, image: item.imagen, price: p.valor, on_offer: p.enOferta, promoUntil: p.hasta });
    var ok = guardar('liftCartV2', carrito) && guardar('liftCartMetaV1', meta), total = 0;
    Object.keys(carrito).forEach(function (k) { total += unidades(carrito[k]); });
    window.dispatchEvent(new Event('supgo-cart-change'));
    aviso.querySelector('b').textContent = ok ? '✓ Agregado' : 'No se pudo agregar';
    aviso.querySelector('small').textContent = (n > 1 ? n + ' × ' : '') + item.nombre;
    aviso.querySelector('em').textContent = !ok ? 'Tu navegador bloquea el almacenamiento' : total < 3 ? (total === 2 ? 'Te falta 1 unidad' : 'Te faltan 2 unidades') + ' para envío gratis en Medellín' :
      total < 4 ? 'Envío gratis en Medellín · 1 más y es gratis a toda Colombia' : 'Tienes envío gratis a toda Colombia';
    aviso.classList.add('fp-ver');
    clearTimeout(relojAviso); relojAviso = setTimeout(function () { aviso.classList.remove('fp-ver'); }, 5000);
    return ok;
  }
  function confirmar(boton, texto, hecho) {
    clearTimeout(boton._reloj); boton.classList.add('fp-listo'); texto.textContent = hecho;
    boton._reloj = setTimeout(function () { boton.classList.remove('fp-listo'); texto.textContent = boton._texto; }, 1500);
  }

  var cantidad = 1, botonAgregar = $('fp-agregar');
  function pintarCantidad(n) { cantidad = Math.min(99, Math.max(1, n)); $('fp-cantidad').textContent = cantidad; }
  $('fp-menos').onclick = function () { pintarCantidad(cantidad - 1); };
  $('fp-mas').onclick = function () { pintarCantidad(cantidad + 1); };
  botonAgregar._texto = botonAgregar.textContent;
  botonAgregar.onclick = function () { if (agregar(actual, cantidad)) confirmar(botonAgregar, botonAgregar, '✓ Agregado'); pintarCantidad(1); };

  /* ---------- Favoritos ---------- */
  var fav = $('fp-fav');
  function favoritos() {
    var viejos = leer('supgo_seo_favorites', []), ids = leer('liftFavoritesV1', []);
    return new Set((Array.isArray(ids) ? ids : []).concat((Array.isArray(viejos) ? viejos : []).map(function (x) { return x && x.id; })).map(Number).filter(function (n) { return n > 0; }));
  }
  function pintarFav() {
    var si = favoritos().has(Number(actual.id));
    fav.textContent = si ? '♥' : '♡'; fav.setAttribute('aria-pressed', si);
    fav.setAttribute('aria-label', si ? 'Quitar de favoritos' : 'Guardar en favoritos');
  }
  fav.onclick = function () {
    var ids = favoritos(), id = Number(actual.id);
    if (!ids.delete(id)) ids.add(id);
    guardar('liftFavoritesV1', Array.from(ids));
    guardar('supgo_seo_favorites', []); // la lista vieja ya quedó incluida en la nueva
    window.dispatchEvent(new Event('supgo-favorites-change'));
  };
  window.addEventListener('supgo-favorites-change', pintarFav);
  window.addEventListener('storage', function (e) { if (e.key === 'liftFavoritesV1') pintarFav(); });
  pintarFav();

  /* ---------- Fotos ---------- */
  var pista = $('fp-pista'), fotos = pista ? [].slice.call(pista.children) : [], puntos = $('fp-puntos'), n = 0;
  var minis = [].slice.call(document.querySelectorAll('[data-foto]'));
  function deslizable() { return pista.scrollWidth > pista.clientWidth + 1; }
  function marcar(i) {
    n = i;
    fotos.forEach(function (b, k) { b.toggleAttribute('data-activa', k === n); });
    minis.forEach(function (b, k) { if (k === n) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    if (!puntos) return;
    if (puntos.children.length) [].forEach.call(puntos.children, function (p, k) { p.classList.toggle('fp-aqui', k === n); });
    else puntos.textContent = n + 1 + ' / ' + fotos.length;
  }
  function mostrar(i) {
    if (!pista) return;
    marcar((i + fotos.length) % fotos.length);
    if (deslizable()) pista.scrollTo({ left: n * pista.clientWidth, behavior: 'instant' });
  }
  minis.forEach(function (b, i) { b.onclick = function () { mostrar(i); }; });
  if (pista) {
    pista.addEventListener('scroll', function () {
      var i = Math.round(pista.scrollLeft / pista.clientWidth);
      if (deslizable() && i !== n && fotos[i]) marcar(i);
    }, { passive: true });
    // Al girar el celular, la pista cambia de ancho: conservar la misma foto.
    var ancho = innerWidth;
    window.addEventListener('resize', function () { if (innerWidth === ancho) return; ancho = innerWidth; if (deslizable()) pista.scrollTo({ left: n * pista.clientWidth, behavior: 'instant' }); });
    pista.addEventListener('click', function (e) { if (e.target.closest('.fp-foto')) abrirZoom(); });
    if (matchMedia('(hover:hover) and (pointer:fine)').matches) fotos.forEach(function (foto) {
      foto.addEventListener('mousemove', function (e) { var r = foto.getBoundingClientRect(); foto.firstElementChild.style.transformOrigin = (e.clientX - r.left) / r.width * 100 + '% ' + (e.clientY - r.top) / r.height * 100 + '%'; foto.classList.add('fp-lupa'); });
      foto.addEventListener('mouseleave', function () { foto.classList.remove('fp-lupa'); });
    });
  }

  /* Foto ampliada: pellizcar, doble toque o clic para acercar; deslizar o flechas para cambiar. */
  var zoom = null;
  function abrirZoom() {
    if (!zoom) zoom = crearZoom();
    zoom.poner(n); zoom.caja.showModal(); document.documentElement.style.overflow = 'hidden';
  }
  function crearZoom() {
    var caja = document.createElement('dialog'), varias = D.galeria.length > 1;
    caja.className = 'fp-zoom'; caja.setAttribute('aria-label', 'Fotos del producto');
    caja.innerHTML = '<div class="fp-escena"><img alt="' + C.esc(D.nombre) + '" draggable="false"></div>' + (varias ? '<button type="button" class="fp-ant" aria-label="Foto anterior">‹</button><button type="button" class="fp-sig" aria-label="Foto siguiente">›</button>' : '') + '<button type="button" class="fp-cerrar" aria-label="Cerrar">×</button><p></p>';
    document.body.appendChild(caja);
    var escena = caja.querySelector('.fp-escena'), grande = caja.querySelector('img'), s = 1, x = 0, y = 0, dedos = new Map(), ini = null, movio = false, toque = 0;
    function pintar() {
      var mx = Math.max(0, (grande.offsetWidth * s - escena.clientWidth) / 2), my = Math.max(0, (grande.offsetHeight * s - escena.clientHeight) / 2);
      x = Math.min(mx, Math.max(-mx, x)); y = Math.min(my, Math.max(-my, y));
      grande.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + s + ')'; escena.classList.toggle('fp-cerca', s > 1);
    }
    function acercar(ns, cx, cy) {
      var r = escena.getBoundingClientRect(), ox = cx - r.left - r.width / 2, oy = cy - r.top - r.height / 2; ns = Math.min(5, Math.max(1, ns));
      x = ox - (ox - x) * ns / s; y = oy - (oy - y) * ns / s; s = ns; pintar();
    }
    function poner(i) { mostrar(i); s = 1; x = y = 0; grande.src = D.galeria[n]; caja.querySelector('p').textContent = varias ? n + 1 + ' / ' + D.galeria.length : ''; pintar(); }
    function empezar() {
      var p = Array.from(dedos.values());
      ini = !p.length ? null : { x: p[0].x, y: p[0].y, tx: x, ty: y, s: s, d: p[1] ? Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) : 0 };
    }
    escena.addEventListener('pointerdown', function (e) { escena.setPointerCapture(e.pointerId); if (!dedos.size) movio = false; dedos.set(e.pointerId, { x: e.clientX, y: e.clientY }); empezar(); escena.classList.add('fp-arrastra'); });
    escena.addEventListener('pointermove', function (e) {
      if (!dedos.has(e.pointerId)) return; dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
      var p = Array.from(dedos.values());
      if (ini.d && p[1]) { movio = true; acercar(ini.s * Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) / ini.d, (p[0].x + p[1].x) / 2, (p[0].y + p[1].y) / 2); return; }
      if (Math.abs(e.clientX - ini.x) + Math.abs(e.clientY - ini.y) > 6) movio = true;
      if (s > 1) { x = ini.tx + e.clientX - ini.x; y = ini.ty + e.clientY - ini.y; pintar(); }
    });
    function soltar(e) {
      if (!dedos.delete(e.pointerId)) return;
      var dx = e.clientX - ini.x, simple = !ini.d; escena.classList.remove('fp-arrastra');
      if (!dedos.size && simple && e.type === 'pointerup') {
        if (movio) { if (s === 1 && varias && Math.abs(dx) > 60) poner(n + (dx < 0 ? 1 : -1)); }
        else if (e.pointerType === 'mouse' || Date.now() - toque < 320) { toque = 0; acercar(s > 1 ? 1 : 2.5, e.clientX, e.clientY); }
        else toque = Date.now();
      }
      empezar();
    }
    escena.addEventListener('pointerup', soltar); escena.addEventListener('pointercancel', soltar);
    escena.addEventListener('wheel', function (e) { e.preventDefault(); acercar(s * (e.deltaY < 0 ? 1.2 : 1 / 1.2), e.clientX, e.clientY); }, { passive: false });
    caja.querySelector('.fp-cerrar').onclick = function () { caja.close(); };
    if (varias) { caja.querySelector('.fp-ant').onclick = function () { poner(n - 1); }; caja.querySelector('.fp-sig').onclick = function () { poner(n + 1); }; }
    caja.addEventListener('keydown', function (e) { if (varias && e.key === 'ArrowLeft') poner(n - 1); if (varias && e.key === 'ArrowRight') poner(n + 1); });
    caja.addEventListener('close', function () { document.documentElement.style.overflow = ''; });
    return { caja: caja, poner: poner };
  }

  /* ---------- Tamaño y sabor ---------- */
  var opciones = $('fp-opciones');
  function pintarPrecio() {
    $('fp-precio').innerHTML = C.precioHtml(actual);
    var r = C.regaloHtml(actual); $('fp-regalo').innerHTML = r; $('fp-regalo').hidden = !r;
    if (opciones) opciones.innerHTML = C.opcionesHtml(items, actual);
    botonAgregar.disabled = !!actual.agotado; botonAgregar._texto = actual.agotado ? 'No disponible' : 'Agregar al carrito';
    clearTimeout(botonAgregar._reloj); botonAgregar.classList.remove('fp-listo'); botonAgregar.textContent = botonAgregar._texto;
  }
  if (opciones) opciones.addEventListener('click', function (e) {
    var b = e.target.closest('.fp-op'); if (!b) return;
    var tipo = b.dataset.tipo, valor = b.dataset.valor, nuevo = C.elegir(items, actual, tipo, valor);
    if (!nuevo || nuevo === actual) return;
    actual = nuevo; pintarPrecio(); pintarFav();
    var i = D.galeria.indexOf(actual.imagen); if (i >= 0) mostrar(i);
    var foco = [].find.call(opciones.querySelectorAll('.fp-op'), function (o) { return o.dataset.tipo === tipo && o.dataset.valor === valor; }); if (foco) foco.focus();
    try { history.replaceState(null, '', '/producto/' + D.slug + '/?v=' + actual.id); } catch (err) {}
  });

  /* ---------- Compartir y relacionados ---------- */
  $('fp-compartir').onclick = async function () {
    var b = this;
    if (navigator.share) { try { await navigator.share({ title: D.nombre + ' | SUPGO', url: D.url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(D.url); } catch (e) { return; }
    var antes = b.innerHTML; if (b.dataset.copiado) return;
    b.dataset.copiado = 1; b.textContent = '✓'; b.setAttribute('aria-label', 'Enlace copiado');
    setTimeout(function () { b.innerHTML = antes; delete b.dataset.copiado; b.setAttribute('aria-label', 'Compartir producto'); }, 1800);
  };
  var carril = $('fp-carril');
  if (carril) carril.parentNode.addEventListener('click', function (e) {
    var m = e.target.closest('[data-mover]'), b = e.target.closest('[data-relacionado]');
    if (m) carril.scrollBy({ left: m.dataset.mover * carril.clientWidth * .8, behavior: 'smooth' });
    if (b) { var t = b.querySelector('span'); b._texto = 'Agregar'; if (agregar(D.relacionados[b.dataset.relacionado][0], 1)) confirmar(b, t, 'Agregado'); }
  });

  /* ---------- Precio al día ----------
     La página puede venir de la caché de Vercel. Se consulta el precio actual y,
     solo si cambió, se corrige ese dato en su lugar. */
  async function verificar() {
    var todos = items.concat.apply(items, D.relacionados), cab = { headers: { apikey: D.key } };
    var r = await Promise.all([
      fetch(D.sb + '/rest/v1/lift_productos?select=id,activo,precio:product->>price&id=in.(' + todos.map(function (i) { return i.id; }).join(',') + ')', cab),
      fetch(D.sb + '/rest/v1/lift_catalog_config?select=valor&clave=eq.weekly_offers&limit=1', cab)
    ]);
    if (!r[0].ok || !r[1].ok) return;
    var filas = await r[0].json(), conf = await r[1].json(), ofertas = conf[0] && conf[0].valor || {}, porId = {};
    if (typeof ofertas === 'string') ofertas = JSON.parse(ofertas);
    filas.forEach(function (f) { porId[f.id] = f; });
    var firma = function (i) { return JSON.stringify([C.precioDe(i), !!i.agotado]); };
    function alDia(i) {
      var antes = firma(i), f = porId[i.id];
      i.agotado = !f || f.activo === false;
      if (f) i.precio = Number(f.precio) || 0;
      i.oferta = C.leerOferta(ofertas[i.id]);
      return firma(i) !== antes;
    }
    if (items.filter(alDia).length) pintarPrecio();
    D.relacionados.forEach(function (grupo, k) {
      if (!grupo.filter(alDia).length) return;
      var t = document.querySelector('[data-tarjeta="' + k + '"]'), quedan = grupo.filter(function (i) { return !i.agotado; });
      if (quedan.length) t.querySelector('.fp-t-precio').innerHTML = C.precioTarjeta(quedan); else t.hidden = true;
    });
  }
  if (Date.now() - D.generada > 60000) verificar().catch(function () {});
})();
