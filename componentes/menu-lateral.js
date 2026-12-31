/* SUPGO · Menú del celular, igual al de Shopify (suplementosgo.co).
   Pestañas Marcas y Categorías; al tocar una categoría se abre una segunda pantalla con
   tipos de producto, marcas y productos. La estructura está en menu-tienda.js; el catálogo,
   las ofertas y los logos los expone navegador.js (window.SupgoNav). */
(function(){
'use strict';
if(window.__supgoMenuLateral)return;window.__supgoMenuLateral=true;

var WHATSAPP='573137380766';
var MENU=window.SUPGO_MENU||[];
var PRINCIPALES=['proteinas','creatinas','amino','pre','quemadores','vitaminas'];
var FUERA=PRINCIPALES.concat(['inicio','marcas','todos']);
var DESTACADAS=['dymatize','muscletech','basic-supplements','bsn','optimum-nutrition','simply','proscience','nutricost','integralmedica','nutramerican-pharma'];
var LIMITE=4;
var esc=function(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var money=function(n){return '$'+Math.round(Number(n)||0).toLocaleString('es-CO')};
var de=function(id){return MENU.find(function(m){return m.id===id})};
var nav=function(){return window.SupgoNav||null};
var OFERTAS={id:'ofertas',t:'Ofertas',u:'/ofertas/'};
/* Las páginas de suplementosgo.co se abren aparte para no perder el carrito de esta tienda. */
function enlace(u){return ' href="'+esc(u)+'"'+(/^https?:/.test(u)?' target="_blank" rel="noopener"':'')}
function aqui(u){return u===location.pathname?' aria-current="page"':''}
var GO='<span class="sm-go" aria-hidden="true">›</span>';

/* ---------- estilos ---------- */
function css(){
 if(document.getElementById('supgo-side-css'))return;
 var s=document.createElement('style');s.id='supgo-side-css';
 s.textContent=[
 '@font-face{font-family:"Zalando Sans Expanded";src:url(/componentes/zalando-sans-expanded.woff2) format("woff2");font-weight:200 900;font-display:swap}',
 '.supgo-side-shade{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:100000;opacity:0;pointer-events:none;transition:opacity .25s}',
 '.supgo-side-shade.open{opacity:1;pointer-events:auto}',
 'body.supgo-side-open{overflow:hidden!important}',
 '#supgoSide{position:fixed;top:0;left:0;bottom:0;z-index:100001;width:min(360px,88vw);background:#fff;color:#111;display:flex;flex-direction:column;overflow:hidden;transform:translateX(-102%);visibility:hidden;transition:transform .28s ease,visibility 0s .28s;box-shadow:12px 0 40px rgba(0,0,0,.15);font:800 15px/1.35 "Zalando Sans Expanded",system-ui,-apple-system,Roboto,Helvetica,Arial,sans-serif;text-align:left}',
 '#supgoSide.open{transform:none;visibility:visible;transition:transform .28s ease}',
 '#supgoSide.con-vista{width:min(480px,100vw)}',
 '#supgoSide *{box-sizing:border-box}#supgoSide b{font-weight:inherit}',
 '#supgoSide [hidden]{display:none!important}',
 '#supgoSide ul{list-style:none;margin:0;padding:0}#supgoSide p{margin:0}',
 '#supgoSide a{color:#111;text-decoration:none}',
 '#supgoSide button{font:inherit;color:#111;border-radius:0;margin:0;cursor:pointer;-webkit-appearance:none;appearance:none}',
 '#supgoSide :is(a,button):focus-visible{outline:2px solid #111;outline-offset:-3px}',
 '#supgoSide .sm-ico{display:grid;place-items:center;width:44px;height:44px;padding:0;border:0;background:none;font-size:19px;line-height:1}',
 '#supgoSide .sm-h{flex:none;display:flex;align-items:center;justify-content:space-between;padding:10px 10px 10px 20px;border-bottom:1px solid #e7e9e4}',
 '#supgoSide .sm-h b{font-size:14px;text-transform:uppercase}',
 '#supgoSide .sm-tabs{flex:none;display:grid;grid-template-columns:1fr 1fr;border-bottom:1px solid #e5e7eb}',
 '#supgoSide .sm-tabs button{margin-bottom:-1px;padding:15px 8px 12px;border:0;border-bottom:3px solid transparent;background:none;color:#6b7280}',
 '#supgoSide .sm-tabs button[aria-selected=true]{color:#111;border-bottom-color:#111}',
 '#supgoSide .sm-dl{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding-bottom:16px}',
 '#supgoSide .sm-row{display:flex;justify-content:space-between;align-items:center;width:100%;min-height:51px;padding:0 20px;border:0;border-bottom:1px solid #eef0f2;background:none;text-align:left}',
 '#supgoSide .sm-go{flex:none;font-size:20px;line-height:1;color:#9ca3af}',
 '#supgoSide .sm-grp{border-bottom:1px solid #eef0f2}#supgoSide .sm-grp .sm-row{border-bottom:0}#supgoSide .sm-grp ul{padding-bottom:10px}',
 '#supgoSide .sm-grp li a{display:block;padding:9px 20px 9px 32px;font-size:14px;color:#374151}',
 '#supgoSide .sm-dl a[aria-current=page]{box-shadow:inset 3px 0 0 #76F603;background:#f6fbef;color:#111}',
 '#supgoSide .sm-lbl{padding:16px 20px 8px;background:#f4f6f1;border-bottom:1px solid #e5e7eb;font-size:12.5px;line-height:1.3;color:#4b5247}',
 '#supgoSide .sm-marcas a{display:flex;align-items:center;gap:14px;min-height:60px;padding:8px 20px;border-bottom:1px solid #eef0f2;font-size:13.5px}',
 '#supgoSide .sm-marcas.top a{min-height:66px;font-size:15px}',
 '#supgoSide .sm-logo{flex:none;display:grid;place-items:center;width:60px;height:44px;border:1px solid #eef0f2;background:#fff;overflow:hidden;color:#4b6828}',
 '#supgoSide .sm-logo img{display:block;width:100%;height:100%;min-height:0;object-fit:contain;padding:4px}',
 '#supgoSide .sm-n{flex:1;min-width:0}',
 '#supgoSide .sm-help{flex:none;display:grid;gap:8px;padding:18px 20px calc(18px + env(safe-area-inset-bottom,0px));background:#f4f6f1;font-size:14px}',
 '#supgoSide .sm-help a{display:flex;align-items:center;gap:8px}#supgoSide .sm-help small{font-size:12px;color:#6b7280}',
 '#supgoSide .sm-msg{padding:18px 20px;font:400 14px/1.5 system-ui,-apple-system,Roboto,Helvetica,Arial,sans-serif;color:#555}',
 /* Segunda pantalla */
 '#supgoSide .sm-view{position:absolute;inset:0;z-index:2;display:flex;flex-direction:column;background:#f5f6f3;transform:translateX(100%);visibility:hidden;transition:transform .26s ease,visibility 0s .26s}',
 '#supgoSide .sm-view.on{transform:none;visibility:visible;transition:transform .26s ease}',
 '#supgoSide .sm-vh{flex:none;display:grid;grid-template-columns:44px minmax(0,1fr) 44px;align-items:center;gap:4px;padding:10px 8px;background:#fff;border-bottom:1px solid #e7e9e4}',
 '#supgoSide .sm-tipo{flex:none;padding:14px 14px 8px;font-size:12px;color:#5b6157}',
 '#supgoSide .sm-subs{flex:none;display:flex;gap:8px;padding:0 14px 14px;overflow-x:auto;scrollbar-width:none}#supgoSide .sm-subs::-webkit-scrollbar{display:none}',
 '#supgoSide .sm-subs li{flex:none}',
 '#supgoSide .sm-subs :is(a,button){display:flex;align-items:center;min-height:44px;padding:0 14px;border:1px solid #dcdfd7;background:#fff;font-size:13px;white-space:nowrap}',
 '#supgoSide .sm-subs button[aria-pressed=true]{background:#111;border-color:#111;color:#fff}',
 '#supgoSide .sm-pane{flex:1;min-height:0;display:flex;border-top:1px solid #dcdfd7}',
 '#supgoSide .sm-lado{flex:none;width:102px;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none;background:#fff;border-right:1px solid #dcdfd7;padding-bottom:env(safe-area-inset-bottom,0px)}#supgoSide .sm-lado::-webkit-scrollbar{display:none}',
 '#supgoSide .sm-lado p{padding:14px 6px 10px;font-size:13px;text-align:center}',
 '#supgoSide .sm-lado li{border-top:1px solid #eceee8}',
 '#supgoSide .sm-lado :is(a,button){display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;width:100%;min-height:88px;padding:10px 2px;border:0;background:none;font-size:10.5px;letter-spacing:-.02em;line-height:1.25;text-align:center;overflow-wrap:anywhere}',
 '#supgoSide .sm-lado button{min-height:48px;font-size:13px}',
 '#supgoSide .sm-lado img{display:block;width:72px;height:36px;object-fit:contain}',
 '#supgoSide .sm-lado .on{background:#f0f9e4;box-shadow:inset 4px 0 0 #76F603}',
 '#supgoSide .sm-main{flex:1;min-width:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:14px 14px calc(24px + env(safe-area-inset-bottom,0px)) 12px}',
 '#supgoSide .sm-t{margin-bottom:12px;font-size:17px;line-height:1.2}#supgoSide .sm-t span{display:block;margin-top:4px;font-size:12px;color:#5b6157}',
 '#supgoSide .sm-prods{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}',
 '#supgoSide .sm-prods li{display:flex;flex-direction:column;padding:8px;background:#fff;border:1px solid #dcdfd7}',
 '#supgoSide .sm-card{flex:1 0 auto;display:flex;flex-direction:column}',
 '#supgoSide .sm-img{position:relative;display:block;height:116px;margin-bottom:10px}#supgoSide .sm-img img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}',
 '#supgoSide .sm-off{position:absolute;top:0;left:0;z-index:1;padding:3px 6px;background:#76F603;font-size:11px}',
 '#supgoSide .sm-name{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;margin-bottom:8px;font:600 13px/1.3 system-ui,-apple-system,Roboto,Helvetica,Arial,sans-serif}',
 '#supgoSide .sm-price{margin-top:auto;font-size:15px;line-height:1.2}#supgoSide .sm-price s{display:block;font:400 12px/1.4 system-ui,-apple-system,Roboto,Helvetica,Arial,sans-serif;color:#6b7280}',
 '#supgoSide .sm-add{width:100%;min-height:44px;margin-top:10px;padding:0 6px;border:0;background:#76F603;font-size:12.5px}#supgoSide .sm-add.ok{background:#111;color:#fff}',
 '#supgoSide .sm-all{display:block;margin-top:12px;padding:15px 12px;background:#111;color:#fff;font-size:13px;text-align:center}',
 '@media(prefers-reduced-motion:reduce){#supgoSide,#supgoSide .sm-view,.supgo-side-shade{transition:none!important}}'
 ].join('\n');
 document.head.appendChild(s);
}

/* ---------- menú ---------- */
var side,shade,vista,tab='cat',grupo=null,sub=0,marca='',origen=null,disparador=null;
function fila(m){return '<button type="button" class="sm-row" data-abrir="'+m.id+'" aria-expanded="false">'+esc(m.t)+GO+'</button>'}
function panelCategorias(){
 return '<a class="sm-row" href="/categorias/"'+aqui('/categorias/')+'>Ver todos los productos'+GO+'</a>'+
  '<a class="sm-row" href="/laboratorios/"'+aqui('/laboratorios/')+'>Ver todas las marcas'+GO+'</a>'+
  PRINCIPALES.map(de).filter(Boolean).concat(OFERTAS).map(fila).join('')+
  MENU.filter(function(m){return FUERA.indexOf(m.id)<0}).map(function(m){
   return '<div class="sm-grp"><a class="sm-row"'+enlace(m.u)+aqui(m.u)+'>'+esc(m.t)+GO+'</a>'+
    (m.items?'<ul>'+m.items.map(function(x){return '<li><a'+enlace(x.u)+aqui(x.u)+'>'+esc(x.t)+'</a></li>'}).join('')+'</ul>':'')+'</div>';
  }).join('')+
  '<button type="button" class="sm-row" data-pedido>Mi pedido'+GO+'</button>';
}
function logo(l,n){return l&&l.logo?'<img loading="lazy" decoding="async" src="'+esc(l.logo)+'" alt="">':'<span aria-hidden="true">'+esc(n.charAt(0))+'</span>'}
/* Marcas con productos publicados: [página, nombre, datos del logo] */
function marcas(lista){
 var N=nav(),m=new Map();if(!N||!N.labs())return [];
 lista.forEach(function(r){var l=N.labDe(r.product.brand);if(l){var x=m.get(l[0])||{p:l[0],n:String(r.product.brand).trim(),l:l[1],c:0};x.c++;m.set(l[0],x)}});
 return Array.from(m.values());
}
function panelMarcas(){
 var N=nav(),todas=N?marcas(N.rows()):[];
 var li=function(x){return '<li><a href="/laboratorios/'+esc(x.p)+'/"'+aqui('/laboratorios/'+x.p+'/')+'><span class="sm-logo">'+logo(x.l,x.n)+'</span><span class="sm-n">'+esc(x.n)+'</span>'+GO+'</a></li>'};
 var top=DESTACADAS.map(function(p){return todas.find(function(x){return x.p===p})}).filter(Boolean);
 var mas=todas.filter(function(x){return DESTACADAS.indexOf(x.p)<0}).sort(function(a,b){return a.n.localeCompare(b.n,'es')});
 return '<a class="sm-row" href="/laboratorios/"'+aqui('/laboratorios/')+'>Ver todas las marcas'+GO+'</a>'+
  (todas.length?(top.length?'<p class="sm-lbl">Marcas destacadas</p><ul class="sm-marcas top">'+top.map(li).join('')+'</ul>':'')+
   (mas.length?'<p class="sm-lbl">Más marcas de la A a la Z</p><ul class="sm-marcas">'+mas.map(li).join('')+'</ul>':''):'<p class="sm-msg">Cargando marcas…</p>');
}
function build(){
 if(side)return;
 css();
 shade=document.createElement('div');shade.className='supgo-side-shade';shade.addEventListener('click',close);
 side=document.createElement('nav');side.id='supgoSide';side.setAttribute('aria-label','Menú');side.inert=true;
 side.innerHTML='<div class="sm-h"><b>Menú</b><button type="button" class="sm-ico" data-cerrar aria-label="Cerrar menú">✕</button></div>'+
  '<div class="sm-tabs" role="tablist"><button type="button" role="tab" id="sm-t-mar" aria-controls="sm-p-mar" data-tab="mar">Marcas</button><button type="button" role="tab" id="sm-t-cat" aria-controls="sm-p-cat" data-tab="cat">Categorías</button></div>'+
  '<div class="sm-dl"><div id="sm-p-cat" role="tabpanel" aria-labelledby="sm-t-cat">'+panelCategorias()+'</div><div id="sm-p-mar" role="tabpanel" aria-labelledby="sm-t-mar" hidden></div></div>'+
  '<div class="sm-help"><b>¿Necesitas ayuda?</b><a href="https://wa.me/'+WHATSAPP+'?text=Hola%20SUPGO" target="_blank" rel="noopener"><svg width="16" height="16" viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.7c-2 0-4-.6-5.7-1.6l-.4-.2-3.9 1 1-3.8-.3-.4A10.7 10.7 0 1 1 16 26.7z"/></svg>+57 313 738 0766</a><small>Medellín · Envíos a toda Colombia</small></div>'+
  '<div class="sm-view" role="region" aria-labelledby="sm-vt" inert><div class="sm-vh"><button type="button" class="sm-ico" data-volver aria-label="Volver al menú"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M15 5l-7 7 7 7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button><b id="sm-vt"></b><button type="button" class="sm-ico" data-cerrar aria-label="Cerrar menú">✕</button></div><div class="sm-vb" style="flex:1;min-height:0;display:flex;flex-direction:column"></div></div>';
 document.body.append(shade,side);
 vista=side.querySelector('.sm-view');
 side.addEventListener('click',clic);
 side.querySelector('.sm-tabs').addEventListener('keydown',function(e){if(e.key==='ArrowLeft'||e.key==='ArrowRight'){elegirTab(tab==='cat'?'mar':'cat');side.querySelector('[data-tab='+tab+']').focus()}});
 /* Logo o foto que no carga: se quita y queda el nombre. */
 side.addEventListener('error',function(e){if(e.target.tagName==='IMG')e.target.remove()},true);
}
function elegirTab(t){
 tab=t;
 side.querySelectorAll('[data-tab]').forEach(function(b){var on=b.dataset.tab===t;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;side.querySelector('#sm-p-'+b.dataset.tab).hidden=!on});
 if(t==='mar')side.querySelector('#sm-p-mar').innerHTML=panelMarcas();
 side.querySelector('.sm-dl').scrollTop=0;
}

/* ---------- segunda pantalla ---------- */
function subsDe(m){return m.items?[{t:'Ver todo',todo:true,u:m.u}].concat(m.items):[]}
function unir(listas){var v=new Set(),o=[];listas.forEach(function(l){l.forEach(function(r){if(!v.has(r.id)){v.add(r.id);o.push(r)}})});return o}
function productosDe(m,s){
 var N=nav();if(!N)return [];
 if(m.id==='ofertas')return N.rows().filter(function(r){return N.ofertaDe(r)>0});
 if(s&&s.cat)return N.porCat(s.cat);
 var hijos=(m.items||[]).filter(function(x){return x.cat}).map(function(x){return N.porCat(x.cat)});
 var base=unir((m.cat?[N.porCat(m.cat)]:[]).concat(hijos));
 return s&&s.re?base.filter(function(r){return s.re.test(r.product.name||'')}):base;
}
function tarjeta(r){
 var N=nav(),p=r.product,reg=Number(p.price),sale=N.ofertaDe(r),pct=sale?Math.round((1-sale/reg)*100):0,n=String(p.name).replace(/\s*-\s*copia\s*$/i,'');
 return '<li><a class="sm-card" href="'+esc(N.href(r))+'"><span class="sm-img">'+(pct>0?'<span class="sm-off">-'+pct+'%</span>':'')+'<img decoding="async" src="'+esc(p.image)+'" alt=""></span><span class="sm-name">'+esc(n)+'</span><span class="sm-price">'+money(sale||reg)+(sale?'<s>'+money(reg)+'</s>':'')+'</span></a><button type="button" class="sm-add" data-add="'+esc(r.id)+'" aria-label="Agregar '+esc(n)+'">Agregar</button></li>';
}
function pintarVista(){
 var m=grupo;if(!m)return;
 var N=nav(),subs=subsDe(m),s=subs[sub],lista=productosDe(m,s).filter(function(r){return Number(r.product.price)>0&&/^https?:\/\//.test(r.product.image||'')});
 var ms=marcas(lista).sort(function(a,b){return b.c-a.c||a.n.localeCompare(b.n,'es')}),mk=ms.find(function(x){return x.p===marca});if(!mk)marca='';
 var ver=mk?lista.filter(function(r){var l=N.labDe(r.product.brand);return l&&l[0]===marca}):lista;
 var prods=N?N.elegir(ver,LIMITE):[],cuerpo=vista.querySelector('.sm-vb'),x=cuerpo.querySelector('.sm-subs'),izq=x?x.scrollLeft:0,lado=cuerpo.querySelector('.sm-lado'),arr=lado?lado.scrollTop:0;
 var titulo=s&&!s.todo?s.t:m.t,url=mk?'/laboratorios/'+marca+'/':s?s.u:m.u;
 cuerpo.innerHTML=(subs.length?'<p class="sm-tipo">Tipo de producto</p><ul class="sm-subs">'+subs.map(function(y,i){return '<li>'+(/^https/.test(y.u)?'<a'+enlace(y.u)+'>'+esc(y.t)+'</a>':'<button type="button" data-sub="'+i+'" aria-pressed="'+(i===sub)+'">'+esc(y.t)+'</button>')+'</li>'}).join('')+'</ul>':'')+
  '<div class="sm-pane">'+(ms.length?'<div class="sm-lado"><p>Marcas</p><ul><li><button type="button" data-marca=""'+(marca?'':' class="on"')+'>Todas</button></li>'+ms.map(function(y){return '<li><a href="/laboratorios/'+esc(y.p)+'/" data-marca="'+esc(y.p)+'"'+(y.p===marca?' class="on"':'')+'>'+(y.l.logo?logo(y.l,y.n):'')+'<span>'+esc(y.n)+'</span></a></li>'}).join('')+'</ul></div>':'')+
  '<div class="sm-main"><p class="sm-t">'+esc(titulo)+(ms.length?'<span>'+esc(mk?mk.n:'Todas las marcas')+'</span>':'')+'</p>'+
  (prods.length?'<ul class="sm-prods">'+prods.map(tarjeta).join('')+'</ul>':'<p class="sm-msg" style="padding:4px 0 8px">'+(N&&N.rows().length?'Mira todos los productos de esta sección.':'Cargando productos…')+'</p>')+
  '<a class="sm-all" href="'+esc(url)+'">'+(mk?'Ver todo de '+esc(mk.n):'Mostrar todos')+' <span aria-hidden="true">›</span></a></div></div>';
 x=cuerpo.querySelector('.sm-subs');if(x)x.scrollLeft=izq;lado=cuerpo.querySelector('.sm-lado');if(lado)lado.scrollTop=arr;
}
function abrirVista(b){
 origen=b;grupo=b.dataset.abrir==='ofertas'?OFERTAS:de(b.dataset.abrir);sub=0;marca='';
 vista.querySelector('.sm-vb').innerHTML='';vista.querySelector('#sm-vt').textContent=grupo.t;pintarVista();
 b.setAttribute('aria-expanded','true');side.classList.add('con-vista');vista.classList.add('on');vista.inert=false;
 vista.querySelector('[data-volver]').focus({preventScroll:true});
 [].forEach.call(side.children,function(x){if(x!==vista)x.inert=true});
}
function volver(foco){
 if(!grupo)return;grupo=null;
 [].forEach.call(side.children,function(x){if(x!==vista)x.inert=false});
 vista.classList.remove('on');vista.inert=true;side.classList.remove('con-vista');
 if(origen){origen.setAttribute('aria-expanded','false');if(foco)origen.focus({preventScroll:true})}
}
/* Mismo carrito que las tarjetas de la portada y las categorías. */
function agregar(b){
 var N=nav(),r=N.rows().find(function(x){return String(x.id)===b.dataset.add});if(!r)return;
 var leer=function(k){try{var v=JSON.parse(localStorage.getItem(k));return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}catch(e){return {}}};
 var k=String(r.id),c=leer('liftCartV2'),m=leer('liftCartMetaV1'),v=c[k],n=Number(v&&typeof v==='object'?(v.quantity!=null?v.quantity:v.qty):v)||0,reg=Number(r.product.price),sale=N.ofertaDe(r),o=sale&&window.supgoOffers?window.supgoOffers()[k]:null;
 c[k]=n+1;m[k]=Object.assign({},m[k],{name:r.product.name,image:r.product.image,price:sale||reg,on_offer:!!sale,promoUntil:o&&o.promoUntil||null});
 try{localStorage.setItem('liftCartV2',JSON.stringify(c));localStorage.setItem('liftCartMetaV1',JSON.stringify(m))}catch(e){return}
 window.dispatchEvent(new Event('supgo-cart-change'));
 b.textContent='Agregado';b.classList.add('ok');clearTimeout(b._t);b._t=setTimeout(function(){b.textContent='Agregar';b.classList.remove('ok')},1400);
}
function clic(e){
 var b=e.target.closest('button,a');if(!b)return;var d=b.dataset;
 if('cerrar' in d)return close();
 if('volver' in d)return volver(true);
 if(d.tab)return elegirTab(d.tab);
 if(d.abrir)return abrirVista(b);
 if('pedido' in d){close();if(typeof window.supgoOpenPedidoCompartido==='function')window.supgoOpenPedidoCompartido();else location.assign('/mi-pedido/');return}
 if(d.add)return agregar(b);
 if(d.sub!=null){sub=Number(d.sub);marca='';pintarVista();var a=vista.querySelector('[data-sub="'+sub+'"]');a.focus({preventScroll:true});a.scrollIntoView({block:'nearest',inline:'center'});vista.querySelectorAll('.sm-lado').forEach(function(x){x.scrollTop=0});return}
 /* Primer toque en una marca: filtra. Segundo toque: entra a la marca. */
 if(d.marca!=null&&d.marca!==marca){e.preventDefault();marca=d.marca;pintarVista();var f=vista.querySelector('.sm-lado .on');if(f)f.focus({preventScroll:true});return}
 if(d.marca==='')return;
 if(b.tagName==='A')setTimeout(close,30);
}

/* ---------- abrir y cerrar ---------- */
function datos(){
 if(window.supgoEnsureCatalog)window.supgoEnsureCatalog();
 var N=nav();if(N)N.cargarLabs().then(repintar);
}
function repintar(){if(!side||!side.classList.contains('open'))return;if(grupo)pintarVista();else if(tab==='mar'&&!side.querySelector('#sm-p-mar .sm-marcas'))side.querySelector('#sm-p-mar').innerHTML=panelMarcas()}
function open(){
 build();datos();disparador=document.activeElement;
 elegirTab(/^\/laboratorios\/./.test(location.pathname)?'mar':'cat');
 side.inert=false;side.classList.add('open');shade.classList.add('open');
 document.body.classList.add('supgo-side-open');
 setTimeout(function(){side.querySelector('[data-cerrar]').focus({preventScroll:true})},60);
}
function close(){
 if(!side||!side.classList.contains('open'))return;
 volver(false);side.classList.remove('open');shade.classList.remove('open');side.inert=true;
 document.body.classList.remove('supgo-side-open');
 if(disparador&&disparador.focus)disparador.focus({preventScroll:true});
}
window.supgoOpenMenu=open;window.supgoCloseMenu=close;
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&side&&side.classList.contains('open')){if(grupo)volver(true);else close()}});
document.addEventListener('supgo:catalog',repintar);
document.addEventListener('supgo:offers',repintar);

function wire(){
 var b=document.querySelector('#supgo-global-header .supgo-menu-btn');
 if(b&&!b.dataset.wired){b.dataset.wired='1';b.addEventListener('click',open)}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',wire);else wire();
document.addEventListener('supgo:header-ready',wire);
})();
