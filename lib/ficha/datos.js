/* SUPGO · Ficha de producto: lectura de Supabase.
   cargarFicha(slug, v) devuelve { tipo: 'ficha' | 'mover' | 'retirada' | 'no-existe', ... }.
   Solo se piden los campos que la ficha muestra: nunca precio de entrenador ni proveedor. */
'use strict';
const { construirSeo } = require('../../api/_seo-producto');
const { leerOferta, precioDe } = require('../../componentes/ficha-comun');

const SB = 'https://vdxkknftyssjyfbdieqa.supabase.co';
const KEY = 'sb_publishable_ECuhXuKIb85kj9fgdEjrAw_O7uNpZsh'; // clave pública
const BASE = 'https://supgo.co';
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_RELACIONADOS = 12;

const LIVIANO = 'id,slug,activo,nombre:product->>name,marca:product->>brand,categoria:product->>category,precio:product->>price,imagen:product->>image,' +
  'borrado:product->>__deleted,privado:product->>__private,soloadmin:product->>adminOnly,escondido:product->>hidden,oculto:product->>oculto,visibilidad:product->>visibility';
const COMPLETO = LIVIANO + ',sabor:product->>flavor,presentacion:product->>presentation,descripcion:product->>description,seo:product->seo';

const txt = v => String(v == null ? '' : v).trim();
const min = v => txt(v).toLowerCase();
const si = v => !['', 'false', '0', 'null'].includes(min(v));
const enc = encodeURIComponent;

async function pedir(ruta, opciones) {
  const r = await fetch(SB + '/rest/v1/' + ruta, {
    ...opciones, headers: { apikey: KEY, Accept: 'application/json', 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(8000)
  });
  if (!r.ok) throw new Error('Supabase HTTP ' + r.status + ' en ' + ruta.split('?')[0]);
  return r.json();
}
/* Dato secundario: si falla, la ficha sale sin ese bloque. */
const opcional = (promesa, valor) => promesa.catch(e => { console.error('SUPGO ficha (secundario):', e.message); return valor; });

function url(u) {
  u = txt(u);
  if (u.startsWith('//')) return 'https:' + u;
  if (u.startsWith('/')) return BASE + u;
  return /^https?:\/\//.test(u) ? u : '';
}
const publico = f => !!f && f.activo !== false && !!txt(f.nombre) && ![f.borrado, f.privado, f.soloadmin, f.escondido, f.oculto].some(si);
const comoProducto = f => ({ name: txt(f.nombre), brand: txt(f.marca), category: txt(f.categoria), flavor: txt(f.sabor), presentation: txt(f.presentacion), price: Number(f.precio) || 0, description: txt(f.descripcion) });

function item(f, ofertas, extra) {
  return { id: String(f.id), nombre: txt(f.nombre), marca: txt(f.marca), precio: Number(f.precio) || 0, imagen: url(f.imagen), oferta: leerOferta(ofertas[f.id]), sabor: '', tamano: '', ...extra };
}

async function config(clave) {
  const filas = await pedir('lift_catalog_config?select=valor&clave=eq.' + clave + '&limit=1');
  let v = filas[0] && filas[0].valor;
  if (typeof v === 'string') { try { v = JSON.parse(v); } catch (e) { v = null; } }
  return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
}

async function resenasDe(ids) {
  const filas = await pedir('rpc/lift_resenas_publicas', { method: 'POST', body: '{}' });
  return (filas || []).filter(r => ids.has(String(r.producto_id)) && r.estrellas >= 1 && r.estrellas <= 5)
    .map(r => ({ estrellas: Math.trunc(r.estrellas), comentario: txt(r.comentario), sabor: txt(r.sabor), nombre: txt(r.nombre_publico) || 'Cliente', ciudad: txt(r.ciudad), fecha: txt(r.fecha).slice(0, 10) }))
    .sort((a, b) => b.fecha.localeCompare(a.fecha));
}

/* Productos de la misma categoría; un producto con sabores o tamaños ocupa una sola tarjeta. */
async function relacionadosDe(categoria, excluir, ofertas) {
  if (!categoria) return [];
  const patron = categoria.replace(/[\\%_*]/g, '\\$&');
  const filas = (await pedir('lift_productos?select=' + LIVIANO + '&activo=eq.true&product->>category=ilike.' + enc(patron) + '&order=id.asc&limit=200'))
    .filter(f => publico(f) && f.visibilidad !== 'admin' && SLUG.test(txt(f.slug)) && !excluir.has(String(f.id)));
  if (!filas.length) return [];
  const familias = await opcional(pedir('lift_familias_publicas?select=producto_id,slug,nombre,principal_id&producto_id=in.(' + filas.map(f => f.id).join(',') + ')'), []);
  const familiaDe = new Map(familias.map(f => [String(f.producto_id), f]));
  const tarjetas = new Map();
  for (const f of filas) {
    const fam = familiaDe.get(String(f.id)), clave = fam ? fam.slug : 'p' + f.id, it = item(f, ofertas);
    let t = tarjetas.get(clave);
    if (!t) {
      if (tarjetas.size >= MAX_RELACIONADOS) continue;
      tarjetas.set(clave, t = { nombre: fam ? txt(fam.nombre) || it.nombre : it.nombre, marca: it.marca, imagen: it.imagen, url: '/producto/' + (fam ? fam.slug : f.slug) + '/', items: [] });
    }
    if (fam && String(fam.principal_id) === it.id && it.imagen) t.imagen = it.imagen;
    t.items.push(it);
  }
  return [...tarjetas.values()];
}

async function regalos(items, ofertas) {
  const conRegalo = items.filter(i => i.oferta && ofertas[i.id].gift);
  const ids = [...new Set(conRegalo.map(i => txt(ofertas[i.id].giftProductId)).filter(x => /^\d+$/.test(x)))];
  const filas = ids.length ? await opcional(pedir('lift_productos?select=id,nombre:product->>name,imagen:product->>image&id=in.(' + ids.join(',') + ')'), []) : [];
  for (const i of conRegalo) {
    const o = ofertas[i.id], p = filas.find(f => String(f.id) === txt(o.giftProductId)) || {};
    const nombre = txt(o.giftName) || txt(p.nombre);
    if (nombre) i.regalo = { nombre, cantidad: Math.max(1, parseInt(o.giftQty, 10) || 1), imagen: url(p.imagen) };
  }
}

/* Slug sin producto: nombre personalizado del panel o ID al final → dirección vigente. */
async function buscarVigente(slug) {
  let filas = await pedir('lift_productos?select=slug,activo&product->seo->>slug=eq.' + enc(slug) + '&limit=2');
  const id = /(?:^|-)(\d+)$/.exec(slug);
  if (filas.length !== 1 && id) filas = await pedir('lift_productos?select=slug,activo&id=eq.' + id[1] + '&limit=1');
  const f = filas.length === 1 ? filas[0] : null;
  return f && f.activo !== false && f.slug && f.slug !== slug ? { tipo: 'mover', a: '/producto/' + f.slug + '/' } : { tipo: 'no-existe' };
}

async function cargarFicha(slug, v) {
  const [propias, familia, marcas, bloqueos, conf, comercio] = await Promise.all([
    pedir('lift_productos?select=' + COMPLETO + '&slug=eq.' + slug + '&limit=2'),
    pedir('lift_familias_publicas?select=producto_id,producto_slug,grupo_id,slug,nombre,principal_id,tamano,sabor,orden&or=(slug.eq.' + slug + ',producto_slug.eq.' + slug + ')&order=orden.asc&limit=200'),
    opcional(pedir('lift_seo_marcas?select=marca,habilitada&limit=5000'), null),
    opcional(pedir('lift_seo_bloqueos?select=producto_id&limit=5000'), null),
    opcional(config('weekly_offers'), null),
    opcional(config('seo_merchant_settings'), {})
  ]);

  const ofertas = conf || {}, parcial = !marcas || !bloqueos || !conf;

  const padre = familia.filter(f => f.slug === slug);
  const variacion = !padre.length && familia.find(f => f.producto_slug === slug);
  if (variacion) return { tipo: 'retirada', a: '/producto/' + variacion.slug + '/?v=' + variacion.producto_id };

  let filas, grupo = null;
  if (padre.length) {
    const [todas, grupos] = await Promise.all([
      pedir('lift_productos?select=' + COMPLETO + '&id=in.(' + padre.map(f => f.producto_id).join(',') + ')'),
      pedir('lift_producto_grupos?select=nombre,marca,categoria,imagen,descripcion,titulo_seo,meta_descripcion,principal_id&id=eq.' + padre[0].grupo_id + '&limit=1')
    ]);
    grupo = grupos[0];
    filas = padre.map(f => { const p = todas.find(x => x.id === f.producto_id); return p && publico(p) ? { ...p, sabor: f.sabor, tamano: f.tamano } : null; }).filter(Boolean);
    if (!grupo || !filas.length) return { tipo: 'no-existe' };
  } else {
    if (!propias.length) return buscarVigente(slug);
    if (propias.length > 1 || !publico(propias[0])) return { tipo: 'no-existe' };
    filas = propias;
  }

  const items = filas.map(f => item(f, ofertas, grupo ? { sabor: txt(f.sabor), tamano: txt(f.tamano) } : {}));
  const con = id => items.findIndex(i => i.id === String(id));
  let n = grupo ? con(v) : 0;
  if (n < 0) n = con(grupo.principal_id);
  if (n < 0) n = Math.max(0, items.findIndex(i => precioDe(i).valor > 0));
  const actual = items[n], fila = filas[n];
  const ids = new Set(items.map(i => i.id));
  const marca = grupo ? txt(grupo.marca) || txt(fila.marca) : txt(fila.marca);
  const categoria = grupo ? txt(grupo.categoria) || txt(fila.categoria) : txt(fila.categoria);

  const [guardado, fotos, relacionados, resenas] = await Promise.all([
    grupo ? [] : opcional(pedir('lift_producto_seo?select=titulo_seo,meta_descripcion,descripcion_larga_html,imagen_seo,indexable,datos_estructurados&producto_id=eq.' + actual.id + '&limit=1'), []),
    opcional(pedir('lift_producto_imagenes?select=producto_id,imagen_url&producto_id=in.(' + [...ids].join(',') + ')&order=orden.asc'), []),
    opcional(relacionadosDe(categoria, ids, ofertas), []),
    opcional(resenasDe(ids), []),
    regalos(items, ofertas)
  ]);

  /* Textos: los del producto padre o los del producto simple. */
  const seo = guardado[0] || {};
  const tamanos = [...new Set(items.map(i => i.tamano).filter(Boolean))], sabores = [...new Set(items.map(i => i.sabor).filter(Boolean))];
  const precios = items.map(i => i.precio).filter(x => x > 0);
  const producto = comoProducto(fila);
  if (grupo) Object.assign(producto, { name: txt(grupo.nombre), brand: marca, category: categoria, flavor: '', presentation: tamanos.join(' · ') || producto.presentation, price: precios.length ? Math.min(...precios) : 0, description: txt(grupo.descripcion) || producto.description });
  const textos = construirSeo({ id: fila.id, slug, product: producto }, grupo ? { titulo_seo: grupo.titulo_seo, meta_descripcion: grupo.meta_descripcion } : seo);
  if (textos.copia) {
    const originales = await pedir('lift_productos?select=slug&activo=eq.true&nombre=eq.' + enc(textos.nombre) + '&id=neq.' + fila.id + '&limit=2');
    if (originales.length === 1 && originales[0].slug) return { tipo: 'mover', a: '/producto/' + originales[0].slug + '/' };
  }

  const portada = (!grupo && url(seo.imagen_seo)) || actual.imagen || url(grupo && grupo.imagen);
  if (portada) actual.imagen = portada;
  const galeria = [...new Set([portada, ...items.flatMap(i => [i.imagen, ...fotos.filter(f => String(f.producto_id) === i.id).map(f => url(f.imagen_url))])].filter(Boolean))];

  const reglas = (marcas || []).filter(m => min(m.marca) === min(marca));
  const bloqueados = bloqueos && new Set(bloqueos.map(b => String(b.producto_id)));
  const indexable = !!marca && !textos.copia && seo.indexable !== false && reglas.length === 1 && reglas[0].habilitada === true && !!bloqueados && items.some(i => !bloqueados.has(i.id));

  return {
    tipo: 'ficha', parcial, slug, url: BASE + '/producto/' + slug + '/', nombre: grupo ? txt(grupo.nombre) : textos.nombreCompleto, marca, categoria,
    esGrupo: !!grupo, items, actual, tamanos, sabores, galeria, relacionados, resenas, indexable, comercio,
    presentacion: txt(fila.presentacion), titulo: textos.titulo, meta: textos.meta, descripcionHtml: textos.html,
    schemaExtra: seo.datos_estructurados, ids: fila.seo && typeof fila.seo === 'object' ? fila.seo : {}
  };
}

/* URLs antiguas /productos/<nombre>-<id>.html. */
async function buscarAntigua(viejo, heredadas) {
  viejo = txt(viejo).replace(/\.html$/i, '');
  for (let i = 0; i < 2; i++) {
    const destino = heredadas[viejo + '.html'];
    if (!destino) break;
    if (!destino.startsWith('/productos/')) return { tipo: 'mover', a: destino };
    viejo = destino.slice('/productos/'.length).replace(/\.html$/i, '');
  }
  if (!SLUG.test(viejo)) return { tipo: 'no-existe' };
  const id = /-(\d+)$/.exec(viejo), base = 'lift_productos?select=slug,activo&limit=2&';
  const intentos = ['slug=eq.' + viejo].concat(id ? ['id=eq.' + id[1], 'slug=eq.' + viejo.slice(0, id.index)] : []);
  for (const filtro of intentos) {
    const filas = await pedir(base + filtro);
    if (filas.length === 1) return filas[0].slug && filas[0].activo !== false ? { tipo: 'mover', a: '/producto/' + filas[0].slug + '/' } : { tipo: 'no-existe' };
  }
  return { tipo: 'no-existe' };
}

module.exports = { cargarFicha, buscarAntigua, SLUG, BASE, SB, KEY };
