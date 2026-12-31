/* SUPGO · Navegador de categorías (tablet y escritorio, desde 761px).
   Barra bajo el header con panel desplegable: subcategorías, laboratorios y productos.
   En celular no se muestra: ahí queda solo el botón MENÚ (menu-lateral.js).
   Usa el catálogo, las ofertas y los enlaces que ya expone header.js. */
(function(){
'use strict';
if(window.__supgoNavegador)return;window.__supgoNavegador=true;

/* La barra sale del menú de Shopify (menu-tienda.js). Lo que no cabe va en "Más". */
var MENU=window.SUPGO_MENU||[];
var EN_BARRA=['inicio','proteinas','creatinas','pre','amino','quemadores','vitaminas','marcas'];
var de=function(id){return MENU.find(function(m){return m.id===id})};
var GRUPOS=EN_BARRA.map(de).filter(Boolean).map(function(m){
 return {id:m.id,label:m.t,corto:m.id==='vitaminas'?'Salud':'',href:m.u,cat:m.cat,subs:m.items||[],tipo:m.id==='inicio'?'solo':m.id==='marcas'?'marcas':''};
}).concat([{id:'ofertas',label:'Ofertas',href:'/ofertas/',tipo:'ofertas'},{id:'mas',label:'Más',tipo:'mas'}]);
var par=function(x){return [x.t,x.u]};
var MAS=['supblog','guias','guias-marcas','medellin','distribuidor'].map(de).filter(Boolean).map(function(m){return [m.t,m.items.map(par)]})
 .concat([['Más',MENU.filter(function(m){return ['todos','calculadora','mapas'].indexOf(m.id)>=0}).map(par).concat([['Mi pedido','/mi-pedido/'],['Mi cuenta','/cuenta/'],['Favoritos','/favoritos/'],['WhatsApp +57 313 738 0766','https://wa.me/573137380766']])]]);
var LIMITE=5;
var SB='https://vdxkknftyssjyfbdieqa.supabase.co/rest/v1/',KEY='sb_publishable_ECuhXuKIb85kj9fgdEjrAw_O7uNpZsh';
var esc=function(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var slug=function(v){return String(v||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,110)};
var money=function(n){return new Intl.NumberFormat('es-CO',{style:'currency',currency:'COP',maximumFractionDigits:0}).format(Number(n)||0)};
var catUrl=function(c){return '/categorias/'+slug(c)+'/'};
var CHEV='<svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true"><path d="M1 3l4 4 4-4" stroke="currentColor" stroke-width="1.6"/></svg>';

function css(){
 if(document.getElementById('supgo-nav-css'))return;
 var s=document.createElement('style');s.id='supgo-nav-css';
 s.textContent=[
 '#supgo-nav{position:relative;background:#fff;color:#111;border-bottom:1px solid #e7e7e3;font:400 14px/1.35 system-ui,-apple-system,Roboto,Helvetica,Arial,sans-serif}',
 '#supgo-nav *{box-sizing:border-box}',
 '#supgo-nav ul{list-style:none;margin:0;padding:0}',
 '#supgo-nav a{color:inherit;text-decoration:none}',
 '#supgo-nav button{font:inherit;color:inherit;background:none;border:0;border-radius:0;margin:0;cursor:pointer}',
 '#supgo-nav [hidden]{display:none!important}',
 '#supgo-nav :is(a,button):focus-visible{outline:2px solid #111;outline-offset:-2px}',
 '#supgo-nav .sn-bar{display:flex;justify-content:safe center;gap:22px;padding:0 20px;overflow-x:auto;scrollbar-width:none}',
 '#supgo-nav .sn-bar::-webkit-scrollbar{display:none}',
 '#supgo-nav .sn-top{display:flex;align-items:center;flex:none;border-bottom:2px solid transparent}',
 '#supgo-nav .sn-t{padding:11px 0;font-weight:600;white-space:nowrap}',
 '#supgo-nav .sn-t[aria-current]{text-decoration:underline;text-underline-offset:5px}',
 '#supgo-nav .sn-s{display:none}',
 '#supgo-nav .sn-c{display:grid;place-items:center;width:24px;height:38px;padding:0}',
 '#supgo-nav .sn-c svg{transition:transform .15s}',
 '#supgo-nav .sn-top.on{border-bottom-color:#111}',
 '#supgo-nav .sn-top.on .sn-c svg{transform:rotate(180deg)}',
 '#supgo-nav .sn-ofertas .sn-t{color:#d40000}',
 '#supgo-nav .sn-panel{position:absolute;top:100%;left:50%;transform:translateX(-50%);width:min(1180px,calc(100% - 40px));max-height:calc(100vh - 150px);overflow-y:auto;padding:20px;background:#f6f7f4;border:1px solid #e3e5de;box-shadow:0 18px 44px rgba(0,0,0,.18)}',
 '#supgo-nav .sn-con{display:grid;grid-template-columns:220px minmax(0,1fr);gap:22px}',
 '#supgo-nav .sn-subs{border-right:1px solid #dcdfd7;padding-right:14px}',
 '#supgo-nav .sn-subs a{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:9px 12px;border:1px solid transparent}',
 '#supgo-nav .sn-subs span{font-size:18px;line-height:1}',
 '#supgo-nav .sn-subs a.on{background:#fff;border-color:#111;font-weight:600}',
 '#supgo-nav .sn-pane{min-width:0}',
 '#supgo-nav .sn-h{margin:0 0 12px;font-size:18px;font-weight:700;line-height:1.2}',
 '#supgo-nav .sn-logos{position:relative;margin-bottom:14px}',
 '#supgo-nav .sn-logos ul{display:flex;gap:10px;overflow-x:auto;scrollbar-width:none;scroll-behavior:smooth}',
 '#supgo-nav .sn-logos ul::-webkit-scrollbar{display:none}',
 '#supgo-nav .sn-logos li{flex:none}',
 '#supgo-nav .sn-logo{display:flex;align-items:center;justify-content:center;width:130px;height:68px;padding:8px;background:#fff;border:1px solid #dcdfd7;font-size:13px;font-weight:600;text-align:center}',
 '#supgo-nav button.sn-logo{width:84px;background:#fff;border:1px solid #dcdfd7;font-size:13px;font-weight:600}',
 '#supgo-nav .sn-logos .sn-logo.on{border-color:#111;box-shadow:inset 0 -3px 0 #c8f34b}',
 '#supgo-nav .sn-prods{align-content:start}',
 '#supgo-nav .sn-logo img{display:block;width:100%;height:100%;object-fit:contain}',
 '#supgo-nav .sn-ar{position:absolute;top:50%;z-index:1;width:32px;height:32px;margin-top:-16px;padding:0;background:#111;color:#fff;font-size:18px;line-height:1}',
 '#supgo-nav .sn-ar[data-d="-1"]{left:0}#supgo-nav .sn-ar[data-d="1"]{right:0}',
 '#supgo-nav .sn-prods{display:grid;grid-template-columns:repeat('+LIMITE+',minmax(0,1fr));gap:10px}',
 '#supgo-nav .sn-card{display:flex;flex-direction:column;height:100%;padding:10px;background:#fff;border:1px solid #dcdfd7}',
 '#supgo-nav .sn-img{position:relative;display:block;aspect-ratio:1;margin-bottom:10px}',
 '#supgo-nav .sn-img img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}',
 '#supgo-nav .sn-off{position:absolute;top:0;left:0;z-index:1;padding:4px 7px;background:#c8f34b;color:#111;font-size:12px;font-weight:700}',
 '#supgo-nav .sn-name{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;margin-bottom:6px;font-size:13px;font-weight:600}',
 '#supgo-nav .sn-price{margin-top:auto}',
 '#supgo-nav .sn-price b{font-weight:700}#supgo-nav .sn-price s{display:block;font-size:12px;color:#6b7280}',
 '#supgo-nav .sn-all{display:table;margin:14px 0 0 auto;padding:6px 0;font-weight:700;border-bottom:1px solid #111}',
 '#supgo-nav .sn-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:10px}',
 '#supgo-nav .sn-grid .sn-logo{width:100%;height:62px}',
 '#supgo-nav .sn-links{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:28px}',
 '#supgo-nav .sn-links li a{display:block;padding:7px 0}#supgo-nav .sn-links li a:hover{text-decoration:underline}',
 '#supgo-nav .sn-msg{margin:0;padding:18px 0;color:#555}',
 '@media(hover:hover){#supgo-nav .sn-card:hover,#supgo-nav .sn-logos .sn-logo:hover,#supgo-nav a.sn-logo:hover{border-color:#111}}',
 '@media(max-width:1199px){#supgo-nav .sn-bar{gap:12px}#supgo-nav .sn-t{font-size:13px}#supgo-nav .sn-c{width:20px}#supgo-nav .sn-con .sn-prods{grid-template-columns:repeat(4,minmax(0,1fr))}#supgo-nav .sn-con .sn-prods li:nth-child(n+5){display:none}}',
 '@media(max-width:989px){#supgo-nav .sn-bar{gap:4px;padding:0 10px}#supgo-nav .sn-t{font-size:12px}#supgo-nav .sn-c{width:15px}#supgo-nav .sn-l{display:none}#supgo-nav .sn-s{display:inline}#supgo-nav .sn-panel{padding:16px}#supgo-nav .sn-con{grid-template-columns:170px minmax(0,1fr);gap:16px}#supgo-nav .sn-prods,#supgo-nav .sn-con .sn-prods{grid-template-columns:repeat(3,minmax(0,1fr))}#supgo-nav .sn-prods li:nth-child(n+4){display:none}}',
 /* Un solo menú por tamaño */
 '@media(min-width:761px){html body #supgo-global-header .supgo-v2 .supgo-menu-btn{display:none!important}}',
 /* La barra de selección de /s/ queda debajo del header, ahora más alto */
 '@media(min-width:761px){body[data-page="seleccion"] .selection-actions{top:122px}}',
 '@media(max-width:760px){#supgo-nav{display:none!important}}',
 '@media(prefers-reduced-motion:reduce){#supgo-nav .sn-c svg{transition:none}#supgo-nav .sn-logos ul{scroll-behavior:auto}}'
 ].join('\n');
 document.head.appendChild(s);
}

/* ---------- datos ---------- */
function rows(){var r=window.__supgoCatalogRows;return Array.isArray(r)?r:[]}
function ofertaDe(r){
 var o=(window.supgoOffers?window.supgoOffers():{})[String(r.id)],reg=Number(r.product.price)||0,sale=Number(o&&o.price),fin=o&&o.promoUntil?Date.parse(o.promoUntil):NaN;
 return o&&reg>0&&sale>0&&sale<reg&&(!Number.isFinite(fin)||Date.now()<=fin)?sale:0;
}
function href(r){return window.supgoProductHref?window.supgoProductHref(r):'/producto/'+r.slug+'/'}
var conFoto=function(r){return Number(r.product.price)>0&&/^https?:\/\//.test(r.product.image||'')};
/* Un solo sabor/tamaño por producto, primero los que están en oferta. */
function elegir(lista,n){
 var vistos=new Set(),out=[];
 lista.filter(conFoto)
  .sort(function(a,b){return (ofertaDe(b)>0)-(ofertaDe(a)>0)||Number(b.id)-Number(a.id)})
  .some(function(r){var k=href(r).split('?')[0];if(!vistos.has(k)){vistos.add(k);out.push(r)}return out.length>=n});
 return out;
}
var labs=null,labsP=null;
function cargarLabs(){
 if(labsP)return labsP;
 return labsP=Promise.all([
  fetch(SB+'lift_catalog_config?select=valor&clave=eq.laboratories_v1&limit=1',{headers:{apikey:KEY}}).then(function(r){return r.ok?r.json():[]}),
  fetch('/laboratorios/slugs.json').then(function(r){return r.ok?r.json():[]}).catch(function(){return []})
 ]).then(function(d){
  var v=d[0][0]&&d[0][0].valor||{},pages=d[1];if(typeof v==='string')v=JSON.parse(v);
  var it=Array.isArray(v)?v:v.laboratories||v.items||v;
  var l=Array.isArray(it)?it.map(function(x){return [x.name||x.nombre||x.brand||x.marca||x.laboratorio,x.logo_url||x.logoUrl||x.logo||x.image_url||x.image||x.url]})
   :Object.keys(it).map(function(k){var x=it[k]||{};return [x.name||x.nombre||k,typeof x==='string'?x:x.logo_url||x.logoUrl||x.logo||x.image_url||x.image||x.url]});
  labs=new Map();
  l.forEach(function(x){if(!x[0])return;var s=slug(x[0]),p=!pages.length||pages.indexOf(s)>=0?s:pages.find(function(y){return y.indexOf(s+'-')===0});if(p&&!labs.has(p))labs.set(p,{nombre:x[0],logo:/^https?:\/\//.test(x[1]||'')?x[1]:'',clave:s})});
 }).catch(function(e){labs=new Map();labsP=null;console.warn('SUPGO navegador: sin laboratorios',e)});
}
var OCULTAS=/^(sin-laboratorio|varias-marcas|venom-pharma|helixir-pharmaceutical|lift-nutrientes)?$/;
function labDe(marca){var s=slug(marca);if(OCULTAS.test(s)||!labs)return null;if(labs.has(s))return [s,labs.get(s)];var f=null;labs.forEach(function(l,p){if(!f&&l.clave===s)f=[p,l]});return f}

/* ---------- vistas ---------- */
function logoHTML(p,l){return '<a class="sn-logo" data-lab="'+esc(p)+'" href="/laboratorios/'+esc(p)+'/" title="'+esc(l.nombre)+'">'+(l.logo?'<img loading="lazy" decoding="async" src="'+esc(l.logo)+'" alt="'+esc(l.nombre)+'">':esc(l.nombre))+'</a>'}
function tarjeta(r){
 var p=r.product,reg=Number(p.price),sale=ofertaDe(r),pct=sale?Math.round((1-sale/reg)*100):0;
 return '<li><a class="sn-card" href="'+esc(href(r))+'"><span class="sn-img">'+(pct>0?'<span class="sn-off">-'+pct+'%</span>':'')+'<img loading="lazy" decoding="async" src="'+esc(p.image)+'" alt=""></span><span class="sn-name">'+esc(String(p.name).replace(/\s*-\s*copia\s*$/i,''))+'</span><span class="sn-price"><b>'+money(sale||reg)+'</b>'+(sale?'<s>'+money(reg)+'</s>':'')+'</span></a></li>';
}
function vista(titulo,lista,url){
 lista=lista.filter(conFoto);
 var cuenta=new Map();
 lista.forEach(function(r){var l=labDe(r.product.brand);if(l){var c=cuenta.get(l[0])||{l:l[1],n:0};c.n++;cuenta.set(l[0],c)}});
 var logos=Array.from(cuenta).sort(function(a,b){return b[1].n-a[1].n}).slice(0,16);
 var prods=elegir(lista,LIMITE);
 return '<p class="sn-h">'+esc(titulo)+'</p>'+
  (logos.length?'<div class="sn-logos"><button type="button" class="sn-ar" data-d="-1" aria-label="Marcas anteriores" hidden>‹</button><ul><li><button type="button" class="sn-logo on" data-lab="">Todas</button></li>'+logos.map(function(x){return '<li>'+logoHTML(x[0],x[1].l)+'</li>'}).join('')+'</ul><button type="button" class="sn-ar" data-d="1" aria-label="Marcas siguientes" hidden>›</button></div>':'')+
  (prods.length?'<ul class="sn-prods" aria-live="polite">'+prods.map(tarjeta).join('')+'</ul>':'<p class="sn-msg">'+(rows().length?'Mira todos los productos de esta sección.':'Cargando productos…')+'</p>')+
  '<a class="sn-all" href="'+esc(url)+'">Mostrar todos <span aria-hidden="true">›</span></a>';
}
var porCat=function(c){var s=slug(c);return rows().filter(function(r){return slug(r.product.category)===s})};
function pintarPane(panel,g,cat){
 panel.dataset.cat=cat;
 var pane=panel.querySelector('.sn-pane'),label=cat===g.cat?g.label:cat;
 pane.innerHTML=vista(label,porCat(cat),catUrl(cat));
 panel.querySelectorAll('.sn-subs a').forEach(function(a){a.classList.toggle('on',a.dataset.cat===cat)});
 carrusel(pane);porMarca(pane,label,porCat(cat),catUrl(cat));
}
function pintar(panel,g){
 if(g.tipo==='mas'){
  panel.innerHTML='<div class="sn-links">'+MAS.map(function(c){return '<div><p class="sn-h">'+esc(c[0])+'</p><ul>'+c[1].map(function(x){return '<li><a href="'+esc(x[1])+'"'+(/^https/.test(x[1])?' target="_blank" rel="noopener"':'')+'>'+esc(x[0])+'</a></li>'}).join('')+'</ul></div>'}).join('')+'</div>';
  return;
 }
 if(g.tipo==='marcas'){
  var l=[];if(labs)labs.forEach(function(x,p){if(!OCULTAS.test(p))l.push([p,x])});
  l.sort(function(a,b){return a[1].nombre.localeCompare(b[1].nombre,'es')});
  panel.innerHTML='<p class="sn-h">Marcas</p>'+(l.length?'<div class="sn-grid">'+l.map(function(x){return logoHTML(x[0],x[1])}).join('')+'</div>':'<p class="sn-msg">'+(labs?'Mira todas las marcas.':'Cargando marcas…')+'</p>')+'<a class="sn-all" href="/laboratorios/">Mostrar todos <span aria-hidden="true">›</span></a>';
  return;
 }
 if(g.tipo==='ofertas'){
  var enOferta=rows().filter(function(r){return ofertaDe(r)>0});
  panel.innerHTML='<div class="sn-pane">'+vista('Ofertas',enOferta,'/ofertas/')+'</div>';
  carrusel(panel);porMarca(panel,'Ofertas',enOferta,'/ofertas/');return;
 }
 var hay=rows().length,subs=(g.cat?[{t:'Ver todo',u:catUrl(g.cat),cat:g.cat}]:[]).concat(g.subs).filter(function(x){return !x.cat||!hay||porCat(x.cat).length});
 if(!g.cat)subs.push({t:'Ver todo',u:g.href});
 var cats=subs.filter(function(x){return x.cat}).map(function(x){return x.cat});
 var varias=subs.length>1,actual=cats.indexOf(panel.dataset.cat)>=0?panel.dataset.cat:cats[0]||g.cat;
 panel.innerHTML='<div class="'+(varias?'sn-con':'')+'">'+(varias?'<ul class="sn-subs">'+subs.map(function(x){return '<li><a href="'+esc(x.u)+'"'+(x.cat?' data-cat="'+esc(x.cat)+'"':'')+(/^https/.test(x.u)?' target="_blank" rel="noopener"':'')+'>'+esc(x.t)+'<span aria-hidden="true">›</span></a></li>'}).join('')+'</ul>':'')+'<div class="sn-pane"></div></div>';
 pintarPane(panel,g,actual);
 panel.querySelectorAll('.sn-subs a[data-cat]').forEach(function(a){
  var t,pick=function(){if(panel.dataset.cat!==a.dataset.cat)pintarPane(panel,g,a.dataset.cat)};
  a.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse'){clearTimeout(t);t=setTimeout(pick,80)}});
  a.addEventListener('pointerleave',function(){clearTimeout(t)});
  a.addEventListener('focus',pick);
 });
}
/* Al pasar por una marca, los productos cambian a los de esa marca en la sección abierta.
   Con el dedo: el primer toque filtra y el segundo entra a la marca. */
function porMarca(root,titulo,lista,url){
 var box=root.querySelector('.sn-logos'),ul=root.querySelector('.sn-prods');if(!box||!ul)return;
 var h=root.querySelector('.sn-h'),all=root.querySelector('.sn-all'),actual='',t;
 function elegirMarca(b){
  clearTimeout(t);var lab=b.dataset.lab;if(lab===actual)return;
  actual=lab;
  box.querySelectorAll('.sn-logo').forEach(function(x){x.classList.toggle('on',x===b)});
  ul.style.minHeight=ul.offsetHeight+'px';
  ul.innerHTML=elegir(lab?lista.filter(function(r){var l=labDe(r.product.brand);return l&&l[0]===lab}):lista,LIMITE).map(tarjeta).join('');
  h.textContent=titulo+(lab?' · '+b.title:'');
  all.href=url+(lab&&url!=='/ofertas/'?'?marca='+encodeURIComponent(lab):'');
 }
 box.querySelectorAll('.sn-logo').forEach(function(b){
  b.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse'){clearTimeout(t);t=setTimeout(function(){elegirMarca(b)},110)}});
  b.addEventListener('pointerleave',function(){clearTimeout(t)});
  b.addEventListener('focus',function(){if(b.matches(':focus-visible'))elegirMarca(b)});
  b.addEventListener('click',function(e){if(!b.dataset.lab)elegirMarca(b);else if(e.pointerType&&e.pointerType!=='mouse'&&actual!==b.dataset.lab){e.preventDefault();elegirMarca(b)}});
 });
}
function carrusel(root){
 var box=root.querySelector('.sn-logos');if(!box)return;
 var ul=box.querySelector('ul'),b=box.querySelectorAll('.sn-ar');
 function upd(){b[0].hidden=ul.scrollLeft<4;b[1].hidden=ul.scrollLeft>ul.scrollWidth-ul.clientWidth-4}
 b.forEach(function(x){x.onclick=function(){ul.scrollBy({left:x.dataset.d*ul.clientWidth*.8})}});
 ul.addEventListener('scroll',upd,{passive:true});upd();
}

/* ---------- barra ---------- */
function montar(){
 var host=document.getElementById('supgo-global-header');
 if(!host||!host.querySelector('.supgo-v2')||document.getElementById('supgo-nav'))return;
 css();
 var aqui=location.pathname,nav=document.createElement('nav');nav.id='supgo-nav';nav.setAttribute('aria-label','Categorías principales');
 nav.innerHTML='<ul class="sn-bar">'+GRUPOS.map(function(g){
  var u=g.href||(g.cat?catUrl(g.cat):''),en=u&&aqui.indexOf(u)===0;
  var t=g.corto?'<span class="sn-l">'+esc(g.label)+'</span><span class="sn-s">'+esc(g.corto)+'</span>':esc(g.label);
  if(g.tipo==='solo')return '<li class="sn-top sn-solo"><a class="sn-t" href="'+u+'"'+(aqui===u?' aria-current="page"':'')+'>'+t+'</a></li>';
  return '<li class="sn-top sn-'+g.id+'" data-g="'+g.id+'">'+(u?'<a class="sn-t" href="'+u+'"'+(en?' aria-current="page"':'')+'>'+t+'</a>':'<button type="button" class="sn-t" tabindex="-1">'+t+'</button>')+
   '<button type="button" class="sn-c" aria-expanded="false" aria-controls="sn-p-'+g.id+'" aria-label="Desplegar '+esc(g.label)+'">'+CHEV+'</button></li>';
 }).join('')+'</ul>'+GRUPOS.filter(function(g){return g.tipo!=='solo'}).map(function(g){return '<div class="sn-panel" id="sn-p-'+g.id+'" hidden></div>'}).join('');
 host.appendChild(nav);

 var cur=null,timer,datos=false;
 var grupo=function(li){return GRUPOS.find(function(g){return g.id===li.dataset.g})};
 var panelDe=function(li){return document.getElementById('sn-p-'+li.dataset.g)};
 function repintar(){if(cur){var p=panelDe(cur);if(!p.contains(document.activeElement))pintar(p,grupo(cur))}}
 function pedirDatos(){if(datos)return;datos=true;if(window.supgoEnsureCatalog)window.supgoEnsureCatalog();cargarLabs().then(repintar)}
 function mostrar(li){
  clearTimeout(timer);if(li===cur)return;
  if(li)pedirDatos();
  nav.querySelectorAll('.sn-top[data-g]').forEach(function(t){var on=t===li,p=panelDe(t);t.classList.toggle('on',on);t.querySelector('.sn-c').setAttribute('aria-expanded',on);p.hidden=!on;if(on)pintar(p,grupo(t))});
  cur=li;
 }
 function luego(li,ms){clearTimeout(timer);timer=setTimeout(function(){mostrar(li)},ms)}
 var raton=function(e){return e.pointerType==='mouse'};
 nav.querySelectorAll('.sn-top[data-g]').forEach(function(li){
  li.addEventListener('pointerenter',function(e){if(raton(e))luego(li,cur?90:140)});
  li.querySelectorAll('button').forEach(function(b){b.addEventListener('click',function(e){
   if(e.detail===0){var abrir=cur!==li;mostrar(abrir?li:null);if(abrir){var a=panelDe(li).querySelector('a');if(a)a.focus()}}
   else if(raton(e))mostrar(li);
   else mostrar(cur===li?null:li);
  })});
  panelDe(li).addEventListener('pointerenter',function(){clearTimeout(timer)});
 });
 nav.addEventListener('pointerleave',function(e){if(raton(e))luego(null,220)});
 nav.addEventListener('focusout',function(e){if(e.relatedTarget&&!nav.contains(e.relatedTarget))mostrar(null)});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&cur){var b=cur.querySelector('.sn-c'),dentro=nav.contains(document.activeElement);mostrar(null);if(dentro)b.focus()}});
 document.addEventListener('pointerdown',function(e){if(cur&&!nav.contains(e.target))mostrar(null)});
 /* Logo o foto que no carga: el nombre de la marca en texto, o la tarjeta sin foto. */
 nav.addEventListener('error',function(e){var i=e.target;if(i.tagName!=='IMG')return;if(i.closest('.sn-logo'))i.replaceWith(i.alt);else i.remove()},true);
 document.addEventListener('supgo:catalog',repintar);
 document.addEventListener('supgo:offers',repintar);
}
/* Lo usa el menú del celular (menu-lateral.js). */
window.SupgoNav={rows:rows,ofertaDe:ofertaDe,href:href,elegir:elegir,labDe:labDe,cargarLabs:cargarLabs,labs:function(){return labs},porCat:porCat,oculta:function(s){return OCULTAS.test(s)}};
montar();
document.addEventListener('supgo:header-ready',montar);
})();
