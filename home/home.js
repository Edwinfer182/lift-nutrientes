(()=>{'use strict';
const base='https://vdxkknftyssjyfbdieqa.supabase.co/rest/v1/',key='sb_publishable_ECuhXuKIb85kj9fgdEjrAw_O7uNpZsh';
const $=s=>document.querySelector(s),money=n=>new Intl.NumberFormat('es-CO',{style:'currency',currency:'COP',maximumFractionDigits:0}).format(Number(n)||0);
const slug=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
async function query(table,params){const u=new URL(base+table);for(const [k,v]of Object.entries(params))u.searchParams.set(k,v);const r=await fetch(u,{headers:{apikey:key}});if(!r.ok)throw Error('Consulta '+table+' '+r.status);return r.json()}
function unpack(v){if(typeof v==='string'){try{return JSON.parse(v)}catch{return {}}}return v||{}}
const val=(p,...keys)=>{for(const k of keys)if(p?.[k]!==undefined&&p[k]!==null&&p[k]!=='')return p[k];return ''};
const getName=r=>String(val(r.product,'name','nombre')||'Producto'),getBrand=r=>String(val(r.product,'brand','marca')||''),getPrice=r=>Number(val(r.product,'price','precio')||0);
function image(r){let x=val(r.product,'image','imagen','image_url','imagen_url','foto','url_imagen');if(!x&&Array.isArray(r.product?.images))x=r.product.images[0];if(x&&typeof x==='object')x=x.url;return typeof x==='string'&&/^https?:\/\//.test(x)?x:''}
const isPublic=r=>{const p=r?.product||{};return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(r?.slug||'')&&r?.activo!==false&&!p.__deleted&&!p.__private&&!p.adminOnly&&!p.hidden&&!p.oculto&&p.visibility!=='admin'&&!!val(p,'name','nombre')};
const FAMS=new Map();const productLink=r=>{const f=FAMS.get(String(r.id));return f?'/producto/'+f.slug+'/'+(String(f.principal_id)===String(r.id)?'':'?v='+r.id):'/producto/'+r.slug+'/'};
const store={get:(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const qtyOf=v=>Number(typeof v==='object'&&v?(v.quantity??v.qty):v)||0;
function cartObj(){const c=store.get('liftCartV2',{});return c&&typeof c==='object'&&!Array.isArray(c)?c:{}}
function inCart(id){return Object.entries(cartObj()).reduce((a,[k,v])=>a+(k.split('::')[0]===String(id)?qtyOf(v):0),0)}
function favSet(){const x=store.get('liftFavoritesV1',[]);return new Set((Array.isArray(x)?x:[]).map(String))}
const flavorCount=r=>{const f=r.product?.flavors;return Array.isArray(f)?f.filter(x=>String(x||'').trim()).length:0};
const ICON_CART='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/></svg>',ICON_CHECK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',ICON_HEART='<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/></svg>';
function paintBuy(btn,id){const n=inCart(id);btn.innerHTML=ICON_CART+'<span>Agregar</span>'+(n?'<em class="in-cart">'+n+'</em>':'');btn.setAttribute('aria-label','Agregar al carrito'+(n?' ('+n+' en el carrito)':''))}
function paintFav(btn,id){const on=favSet().has(String(id));btn.classList.toggle('on',on);btn.setAttribute('aria-pressed',on?'true':'false');btn.setAttribute('aria-label',on?'Quitar de favoritos':'Guardar en favoritos')}
function bump(){const el=document.querySelector('#supgo-global-header #count');if(!el)return;el.classList.remove('supgo-bump');void el.offsetWidth;el.classList.add('supgo-bump')}
function productCard(r,offer){
const el=document.createElement('article');el.className='pcard';
const regular=getPrice(r),sale=Number(offer?.price),end=offer?.promoUntil?Date.parse(offer.promoUntil):NaN;
const active=!!offer&&regular>0&&sale>0&&sale<regular&&(!Number.isFinite(end)||Date.now()<=end),pct=active?Math.round((1-sale/regular)*100):0;
if(active)el.classList.add('on-offer');
const media=document.createElement('div');media.className='product-media';
const photo=document.createElement('a');photo.className='product-photo';photo.href=productLink(r);photo.tabIndex=-1;photo.setAttribute('aria-hidden','true');
const im=image(r);if(im){const img=document.createElement('img');img.className='primary-photo';img.src=im;img.alt=getName(r);img.loading='lazy';img.decoding='async';img.width=300;img.height=300;img.onerror=()=>{img.remove();photo.classList.add('no-photo')};photo.append(img)}else photo.classList.add('no-photo');
media.append(photo);
if(pct>0){const b=document.createElement('span');b.className='badge-off';b.textContent='-'+pct+'%';media.append(b)}
const fav=document.createElement('button');fav.type='button';fav.className='fav';fav.innerHTML=ICON_HEART;paintFav(fav,r.id);fav.onclick=()=>{const f=favSet(),k=String(r.id);f.has(k)?f.delete(k):f.add(k);store.set('liftFavoritesV1',[...f].map(Number));paintFav(fav,r.id);fav.classList.remove('pop');void fav.offsetWidth;fav.classList.add('pop')};media.append(fav);
const info=document.createElement('div');info.className='product-details';
const brand=document.createElement('small');brand.className='brand';brand.textContent=getBrand(r)||' ';
const title=document.createElement('a');title.className='name';title.href=productLink(r);title.textContent=getName(r);title.title=getName(r);
const price=document.createElement('div');price.className='price';
const now=document.createElement('strong');now.textContent=active?money(sale):(regular>0?money(regular):'Consultar precio');if(!(regular>0))now.className='ask';price.append(now);
if(active){const del=document.createElement('del');del.className='old-price';del.textContent=money(regular);price.append(del)}
info.append(brand,title,price);
const meta=document.createElement('div');meta.className='card-meta';
if(active){const orig=Number(offer.originalPrice),base=Number.isFinite(orig)&&orig>sale?orig:regular;if(base>sale){const sv=document.createElement('span');sv.className='saving';sv.textContent='Ahorras '+money(base-sale);meta.append(sv)}}
const nf=flavorCount(r);if(nf>1){const fl=document.createElement('span');fl.className='flavors';fl.textContent=nf+' sabores';meta.append(fl)}
if(meta.childNodes.length)info.append(meta);
const actions=document.createElement('div');actions.className='actions';
if(regular>0){const buy=document.createElement('button');buy.type='button';buy.className='buy';buy.dataset.id=String(r.id);paintBuy(buy,r.id);let t=0;
 buy.onclick=()=>{const k=String(r.id),c=cartObj(),m=store.get('liftCartMetaV1',{});c[k]=qtyOf(c[k])+1;m[k]={...(m[k]||{}),name:getName(r),image:im,price:active?sale:regular,on_offer:active,promoUntil:active?(offer.promoUntil||null):null};store.set('liftCartV2',c);store.set('liftCartMetaV1',m);window.dispatchEvent(new Event('supgo-cart-change'));bump();clearTimeout(t);buy.classList.add('added');buy.innerHTML=ICON_CHECK+'<span>Agregado</span>';t=setTimeout(()=>{buy.classList.remove('added');paintBuy(buy,r.id)},1400)};
 actions.append(buy)}
else{const a=document.createElement('a');a.className='buy ask-btn';a.href='https://wa.me/573137380766?text='+encodeURIComponent('Hola, quiero saber el precio de '+getName(r));a.target='_blank';a.rel='noopener';a.textContent='Consultar';actions.append(a)}
info.append(actions);el.append(media,info);return el}
window.addEventListener('supgo-cart-change',()=>document.querySelectorAll('.pgrid .buy[data-id]:not(.added)').forEach(b=>paintBuy(b,b.dataset.id)));
function cards(target,rows,offers){const root=$(target);root.replaceChildren();if(!rows.length){const p=document.createElement('p');p.className='empty';p.textContent='No hay productos disponibles para mostrar ahora.';root.append(p);return}rows.forEach(r=>root.append(productCard(r,offers[String(r.id)])))}
const familias=query('lift_familias_publicas',{select:'producto_id,slug,principal_id',limit:'5000'}).then(d=>d.forEach(f=>FAMS.set(String(f.producto_id),f))).catch(()=>{});
const ofertasCfg=query('lift_catalog_config',{select:'valor',clave:'eq.weekly_offers',limit:'1'});
async function loadProducts(){try{const [cfg,first]=await Promise.all([ofertasCfg,query('lift_productos',{select:'id,product,activo,slug',activo:'eq.true',limit:'500',order:'id.desc'}),familias]);const offers=unpack(cfg[0]?.valor);const valid=r=>{const o=offers[String(r.id)],regular=getPrice(r),sale=Number(o?.price);return o&&sale>0&&sale<regular&&(!o.promoUntil||!Number.isFinite(Date.parse(o.promoUntil))||Date.now()<=Date.parse(o.promoUntil))};let rows=first.filter(isPublic);const ids=Object.keys(offers).filter(x=>/^\d+$/.test(x));if(ids.length){const extra=await query('lift_productos',{select:'id,product,activo,slug',activo:'eq.true',id:'in.('+ids.slice(0,150).join(',')+')',limit:'150'});const map=new Map([...rows,...extra].map(x=>[String(x.id),x]));rows=[...map.values()].filter(isPublic)}const promo=rows.filter(valid).slice(0,10);const offSec=$('#offers').closest('section');const pocas=promo.length<4;if(!pocas){offSec.hidden=false;cards('#offers',promo,offers)}else offSec.hidden=true;cards('#featured',[...(pocas?promo:[]),...rows.filter(r=>getPrice(r)>0&&!valid(r)&&image(r)&&!/-\s*copia\s*$/i.test(getName(r)))].slice(0,10),offers);}catch(e){console.error('Home productos',e);$('#offers').textContent='No fue posible cargar las ofertas. Puedes verlas en la página de ofertas.';$('#featured').textContent='Explora el catálogo para ver los productos disponibles.'}}
function setupBrandLoop(root){const items=[...root.children];if(!items.length)return;const track=document.createElement('div');track.className='brand-track';for(const n of items){n.querySelector('img')?.setAttribute('loading','eager');track.append(n)}root.append(track);for(const n of items){const c=n.cloneNode(true);c.setAttribute('aria-hidden','true');c.tabIndex=-1;const im=c.querySelector('img');if(im)im.onerror=()=>im.remove();track.append(c)}root.classList.add('marquee');root.closest('.brands-wrap')?.classList.add('is-marquee');const setW=track.scrollWidth/2;track.style.setProperty('--dur',Math.max(18,Math.round(setW/45))+'s');let t;const pause=()=>{clearTimeout(t);root.classList.add('paused')},resume=d=>{clearTimeout(t);t=setTimeout(()=>root.classList.remove('paused'),d)};root.addEventListener('touchstart',pause,{passive:true});root.addEventListener('touchend',()=>resume(1800),{passive:true});root.addEventListener('focusin',pause);root.addEventListener('focusout',()=>resume(0))}
async function loadBrands(){const root=$('#brands');try{const rows=await query('lift_catalog_config',{select:'valor',clave:'eq.laboratories_v1',limit:'1'});const cfg=unpack(rows[0]?.valor);const items=Array.isArray(cfg)?cfg:Array.isArray(cfg.laboratories)?cfg.laboratories:Array.isArray(cfg.items)?cfg.items:cfg.laboratories||cfg.items||cfg;let brands=[];if(Array.isArray(items))brands=items.map(x=>({name:x.name||x.nombre||x.brand||x.marca||x.laboratorio,logo:x.logo_url||x.logoUrl||x.logo||x.image_url||x.image||x.url}));else if(items&&typeof items==='object')brands=Object.entries(items).map(([name,x])=>({name:x?.name||x?.nombre||name,logo:typeof x==='string'?x:x?.logo_url||x?.logoUrl||x?.logo||x?.image_url||x?.image||x?.url}));let pages=null;try{const r=await fetch('/laboratorios/slugs.json');if(r.ok)pages=new Set(await r.json())}catch{}const resolve=n=>{const s=slug(n);if(!pages)return s;if(pages.has(s))return s;return [...pages].find(p=>p.startsWith(s+'-'))||null};const seen=new Set();brands=brands.filter(x=>x.name).map(x=>({...x,page:resolve(x.name)})).filter(x=>x.page&&!seen.has(x.page)&&seen.add(x.page));root.replaceChildren();for(const b of brands.slice(0,22)){const a=document.createElement('a');a.className='brand';a.href='/laboratorios/'+b.page+'/';a.setAttribute('aria-label','Ver '+b.name);if(typeof b.logo==='string'&&/^https?:\/\//.test(b.logo)){const im=document.createElement('img');im.src=b.logo;im.alt=b.name;im.loading='lazy';im.onerror=()=>{im.remove();const s=document.createElement('span');s.textContent=b.name;a.append(s)};a.append(im)}else{const s=document.createElement('span');s.textContent=b.name;a.append(s)}root.append(a)}if(!root.children.length)throw Error('Sin marcas');setupBrandLoop(root)}catch(e){root.replaceChildren();const a=document.createElement('a');a.href='/laboratorios/';a.className='brand';a.textContent='Explorar laboratorios';root.append(a)}}
document.querySelector('.brand-arrow.prev')?.addEventListener('click',()=>document.getElementById('brands').scrollBy({left:-420,behavior:'smooth'}));document.querySelector('.brand-arrow.next')?.addEventListener('click',()=>document.getElementById('brands').scrollBy({left:420,behavior:'smooth'}));
/* ---------- Arma tu combo ----------
   Cada objetivo tiene tres espacios; "Cambiar" pasa al siguiente producto de ese espacio.
   Mismas reglas del carrito: 3 productos 3%, 6 productos 7%; lo que ya está en oferta no se descuenta otra vez. */
const COMBOS={
 empezar:[[30184,30259,94,30122],[102,30199,83,12399],[30129,30270,30201]],
 masa:[[30253,30206,23,12163,5],[30199,102,12399],[30259,30184,94]],
 fuerza:[[12399,102,30199],[30215,30263,12017,30210],[94,30184,30191]],
 definir:[[30148,24,9,30272],[12116,12117,30319],[30176,30207]],
 energia:[[30263,30215,30181,30210,12161],[30207,30176,12390],[102,30199,12399]]
};
function addToCart(r,offer,n){const k=String(r.id),c=cartObj(),m=store.get('liftCartMetaV1',{}),p=precioCombo(r,offer);c[k]=qtyOf(c[k])+n;m[k]={...(m[k]||{}),name:getName(r),image:image(r),price:p.valor,on_offer:p.oferta,promoUntil:p.oferta?(offer.promoUntil||null):null};store.set('liftCartV2',c);store.set('liftCartMetaV1',m)}
function precioCombo(r,o){const regular=getPrice(r),sale=Number(o?.price),fin=o?.promoUntil?Date.parse(o.promoUntil):NaN,oferta=!!o&&sale>0&&sale<regular&&(!Number.isFinite(fin)||Date.now()<=fin);return {valor:oferta?sale:regular,oferta}}
/* Las fotos traen distinto margen blanco abajo: se mide y se baja la imagen para que el producto se apoye en el estante. */
function apoyar(im){try{
 const h=150,w=Math.max(1,Math.round(h*im.naturalWidth/im.naturalHeight)),c=document.createElement('canvas');c.width=w;c.height=h;
 const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,w,h);const d=x.getImageData(0,0,w,h).data;
 let y=h-1;for(;y>h/2;y--){let n=0;for(let i=y*w*4;i<(y+1)*w*4;i+=4)if(d[i+3]>40&&Math.min(d[i],d[i+1],d[i+2])<215)n++;if(n>w*.06)break}
 const poner=()=>{const k=Math.min(im.clientWidth/im.naturalWidth,im.clientHeight/im.naturalHeight);im.style.translate='0 '+Math.round((h-1-y)/h*im.naturalHeight*k+1)+'px'};
 poner();if(!im._ro&&window.ResizeObserver){im._ro=new ResizeObserver(poner);im._ro.observe(im)}
}catch(e){}}
async function loadCombo(){
 const shelf=$('#combo-shelf'),bar=$('#combo-bar'),goals=[...document.querySelectorAll('.combo-goals button')],qtys=[...document.querySelectorAll('.combo-qty button')],add=$('#combo-add');
 if(!shelf)return;
 let goal='empezar',qty=1,pos=[0,0,0],reloj=0,listo=false,porId=new Map(),ofertas={};
 const opciones=i=>COMBOS[goal][i].map(id=>porId.get(id)).filter(Boolean),actual=i=>{const o=opciones(i);return o[pos[i]%o.length]};
 const pintarItem=(i,mover)=>{
  const r=actual(i),el=document.createElement('article');el.className='combo-item'+(mover?' cae':'');el.style.setProperty('--d',mover==='todo'?i*70+'ms':'0ms');
  if(!r)return el;
  const pic=document.createElement('a');pic.className='combo-pic';pic.href=productLink(r);pic.tabIndex=-1;pic.setAttribute('aria-hidden','true');
  const im=document.createElement('img');im.onload=()=>apoyar(im);im.src=image(r).replace(/^https:\/\/supgo\.co\//,'/');im.alt='';im.width=300;im.height=300;im.decoding='async';pic.append(im);
  const tag=document.createElement('div');tag.className='combo-tag';
  const name=document.createElement('a');name.className='combo-name';name.href=productLink(r);name.textContent=getName(r);name.title=getName(r);
  const price=document.createElement('div');price.className='combo-price';price.textContent=money(precioCombo(r,ofertas[r.id]).valor);
  tag.append(name,price);
  if(opciones(i).length>1){const b=document.createElement('button');b.type='button';b.className='combo-swap';b.textContent='Cambiar';b.setAttribute('aria-label','Cambiar '+getName(r)+' por otra opción');b.onclick=()=>{pos[i]++;const n=pintarItem(i,'uno');shelf.children[i].replaceWith(n);n.querySelector('.combo-swap')?.focus({preventScroll:true});total()};tag.append(b)}
  el.append(pic,tag);return el};
 const total=()=>{
  clearTimeout(reloj);add.textContent='Agregar combo';delete add.dataset.listo;
  const rs=[0,1,2].map(actual).filter(Boolean),units=rs.length*qty,pct=units>=6?7:units>=3?3:0;let suma=0,base=0;
  rs.forEach(r=>{const p=precioCombo(r,ofertas[r.id]);suma+=p.valor*qty;if(!p.oferta)base+=p.valor*qty});
  const menos=Math.round(base*pct/10000)*100;
  $('#combo-antes').textContent=menos?money(suma):'';$('#combo-total').textContent=money(suma-menos);$('#combo-ahorro').textContent=menos?'Ahorras '+money(menos):''};
 const pintar=mover=>{shelf.replaceChildren(...[0,1,2].map(i=>pintarItem(i,mover)));total()};
 goals.forEach(b=>b.addEventListener('click',()=>{goal=b.dataset.goal;pos=[0,0,0];goals.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));if(listo)pintar('todo')}));
 qtys.forEach(b=>b.addEventListener('click',()=>{qty=Number(b.dataset.qty);qtys.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));total()}));
 add.addEventListener('click',()=>{
  if(add.dataset.listo){location.assign('/carrito/');return}
  [0,1,2].map(actual).filter(Boolean).forEach(r=>addToCart(r,ofertas[r.id],qty));
  window.dispatchEvent(new Event('supgo-cart-change'));bump();add.dataset.listo='1';add.textContent='Ver carrito';reloj=setTimeout(total,8000)});
 try{
  const ids=[...new Set(Object.values(COMBOS).flat(2))];
  const [cfg,filas]=await Promise.all([ofertasCfg,query('lift_productos',{select:'id,product,activo,slug',activo:'eq.true',id:'in.('+ids.join(',')+')'}),familias]);
  ofertas=unpack(cfg[0]?.valor);filas.filter(r=>isPublic(r)&&getPrice(r)>0&&image(r)).forEach(r=>porId.set(Number(r.id),r));
  if(Object.values(COMBOS).some(c=>c.some(s=>!s.some(id=>porId.has(id)))))throw Error('Combo sin productos disponibles');
  listo=true;pintar(goal==='empezar'?'':'todo');bar.hidden=false;
 }catch(e){console.error('Home combo',e);document.querySelector('.combo-goals').hidden=true}
}
loadCombo();
loadBrands();loadProducts();
})();