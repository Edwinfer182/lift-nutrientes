/* SUPGO: monta el mismo /componentes/header.html en cualquier página que importe este cargador.
   Nunca copia el HTML al generador ni modifica el index. */
(function(){
  'use strict';
  // Estilo minimalista compartido (íconos y etiquetas sin cajas).
  if(!document.querySelector('link[data-supgo-minimal]')){var mini=document.createElement('link');mini.rel='stylesheet';mini.dataset.supgoMinimal='1';mini.href='/componentes/minimal.css?v=20261210-7';(document.head||document.documentElement).appendChild(mini);}
  if(!document.querySelector('script[data-supgo-migas]')){var mg=document.createElement('script');mg.src='/componentes/migas.js?v=20261210-1';mg.defer=true;mg.dataset.supgoMigas='1';(document.head||document.documentElement).appendChild(mg);}
  if(window.__supgoHeaderMountPromise)return;
  const path='/componentes/';
  const VERSION='20261231-menu-shopify1';
  // Reserva el alto del header desde el primer pintado: evita que la página "salte".
  if(!document.querySelector('header.top,#supgo-global-header,#supgo-header-placeholder')&&document.body){
    const holder=document.createElement('div');holder.id='supgo-header-placeholder';holder.setAttribute('aria-hidden','true');
    holder.style.cssText='background:#111315;border-bottom:1px solid #171717;height:'+(window.matchMedia('(max-width:760px)').matches?'130px':'114px');
    document.body.insertBefore(holder,document.body.firstChild);
  }
  function loadScript(src){
    return new Promise(function(resolve,reject){
      var script=document.createElement('script');
      script.src=src;script.onload=resolve;script.onerror=reject;
      (document.body||document.head).appendChild(script);
    });
  }
  // Estructura del menú (igual al de Shopify): la comparten el panel lateral y la barra.
  const menuListo=loadScript(path+'menu-tienda.js?v='+VERSION).catch(function(){});
  function attachOrderButtonToExistingHeader(){
    const bar=document.querySelector('header.top .bar');
    if(!bar)return;
    let btn=bar.querySelector('.myOrder');
    // Un solo acceso: retirar duplicados insertados por otros módulos.
    bar.querySelectorAll('.myOrder').forEach(function(other){if(other!==btn)other.remove();});
    // Si hay un botón de seguimiento propio, conservarlo y no crear otro.
    const nativeOrder=Array.from(bar.querySelectorAll('button')).find(function(b){return b!==btn && /mi pedido/i.test(b.textContent||'') && !b.classList.contains('cartDesktop');});
    if(nativeOrder){if(btn)btn.remove();return;}
    if(!btn){
      btn=document.createElement('button');
      btn.type='button';
      btn.className='iconbtn myOrder';
      btn.innerHTML='▤ <span class="txt">Mi pedido</span>';
      btn.setAttribute('aria-label','Mi pedido');
      const cart=bar.querySelector('.cartDesktop');
      if(cart)cart.before(btn);else bar.append(btn);
    }
    btn.removeAttribute('hidden');
    btn.style.cssText='display:inline-flex!important;align-items:center;justify-content:center;gap:5px;flex-shrink:0;padding:10px 12px;background:#1c1d20;color:#fff;border:1px solid #424348;border-radius:0;font:500 12px system-ui,-apple-system,Roboto,Helvetica,Arial,sans-serif;cursor:pointer';
    btn.onclick=function(e){e.preventDefault();if(typeof window.supgoOpenPedidoCompartido==='function')window.supgoOpenPedidoCompartido();else location.assign('/mi-pedido/');};
  }
  async function mount(){
    // Un index con header propio nunca debe recibir uno duplicado.
    if(document.querySelector('header.top,#supgo-global-header')){attachOrderButtonToExistingHeader();return;}
    let earlyStyles=document.querySelector('link[data-supgo-header-style]');
    if(!earlyStyles){earlyStyles=document.createElement('link');earlyStyles.rel='stylesheet';earlyStyles.dataset.supgoHeaderStyle='1';earlyStyles.href=path+'header-public.css?v='+VERSION;document.head.appendChild(earlyStyles);}
    // HTML, CSS y JS del header se piden a la vez (antes uno tras otro y sin caché).
    const htmlPromise=fetch(path+'header.html?v='+VERSION,{credentials:'same-origin'}).then(function(r){if(!r.ok)throw new Error('No se encontró el header compartido: '+r.status);return r.text();});
    if(!document.querySelector('link[data-supgo-header-js]')){const pre=document.createElement('link');pre.rel='preload';pre.as='script';pre.href=path+'header.js?v='+VERSION;pre.dataset.supgoHeaderJs='1';document.head.appendChild(pre);}
    const html=await htmlPromise;
    if(document.querySelector('header.top,#supgo-global-header')){attachOrderButtonToExistingHeader();return;}
    let styles=document.querySelector('link[data-supgo-header-style]');
    // Reemplazar también la URL de un link previamente insertado en caché.
    const cssUrl=path+'header-public.css?v='+VERSION;
    if(styles.getAttribute('href')!==cssUrl)styles.href=cssUrl;
    await new Promise(resolve=>{if(styles.sheet){resolve();return;}styles.addEventListener('load',resolve,{once:true});styles.addEventListener('error',resolve,{once:true});});
    const host=document.createElement('div');
    host.id='supgo-global-header';
    host.innerHTML=html;
    const holder=document.getElementById('supgo-header-placeholder');
    if(holder)holder.replaceWith(host);else document.body.insertBefore(host,document.body.firstChild);
    // Barra de categorías con panel (tablet y escritorio); en celular queda solo MENÚ.
    if(host.querySelector('.supgo-v2')&&!window.__supgoNavegador)menuListo.then(function(){return loadScript(path+'navegador.js?v='+VERSION)}).catch(function(){});
    try{
      await loadScript(path+'header.js?v='+VERSION);
      // Refuerzo para fichas que conservan en caché el marcado antiguo.
      function ensureCheckoutButton(){
        const drawer=document.querySelector('.supgo-cart-drawer');
        const footer=drawer?.querySelector('.supgo-cart-bottom');
        if(!footer||footer.querySelector('#supgoGoCheckout'))return;
        const button=document.createElement('button');
        button.type='button';button.id='supgoGoCheckout';button.textContent='Continuar pedido';
        button.style.cssText='display:block!important;width:100%;min-height:48px;background:#111;color:#fff;border:0;border-radius:0;font:600 15px system-ui,-apple-system,Roboto,Helvetica,Arial,sans-serif;margin:0 0 12px';
        footer.prepend(button);
        button.onclick=()=>{const cart=document.querySelector('.supgo-cart-drawer');const trigger=cart?.querySelector('#supgoGoCheckout');if(trigger&&trigger!==button)trigger.click();else if(typeof window.supgoOpenSeoCheckout==='function')window.supgoOpenSeoCheckout();};
      }
      // Garantiza el acceso visible en cada página que carga el header compartido.
      const headerBar=host.querySelector('.bar');
      const cart=headerBar?.querySelector('.cartDesktop');
      let order=headerBar?.querySelector('.myOrder');
      if(headerBar && !order){
        order=document.createElement('button');
        order.type='button';order.className='iconbtn myOrder';
        order.innerHTML='▤ <span class="txt">Mi pedido</span>';
        order.setAttribute('aria-label','Mi pedido');
        (cart||null) ? cart.before(order) : headerBar.append(order);
      }
      const isV2=!!host.querySelector('.supgo-v2');
      if(order && isV2){order.hidden=true;}
      else if(order){
        order.hidden=false;
        order.style.setProperty('display','inline-flex','important');
        order.style.setProperty('align-items','center','important');
        order.style.setProperty('flex-shrink','0','important');
        order.onclick=()=>window.supgoOpenPedidoCompartido?.();
      }
      ensureCheckoutButton();
      document.querySelector('.cartDesktop')?.addEventListener('click',()=>queueMicrotask(ensureCheckoutButton));

      // El botón del header recién montado ya existe y usa el seguimiento compartido.
      document.dispatchEvent(new CustomEvent('supgo:header-ready',{detail:{host:host}}));
      // Panel lateral MENÚ del header v2 (categorías, laboratorios, pedido, cuenta).
      if(isV2&&!window.__supgoMenuLateral)menuListo.then(function(){return loadScript(path+'menu-lateral.js?v='+VERSION)}).catch(function(){});
      // Cuenta del cliente: ícono, favoritos sincronizados y referidos.
      if(!window.SupgoCuenta)loadScript(path+'cuenta.js?v=20261101-google').catch(function(){});
      // Sección activa del header y animaciones (toque y favoritos).
      if(!window.__supgoHeaderEstado)loadScript(path+'header-estado.js?v=20261103-1').catch(function(){});
      // Distintivo de productos con pago directo.
      if(!window.__supgoPagoDirecto)loadScript(path+'pago-directo.js?v=20261031-pd-1').catch(function(){});
    }catch(error){host.remove();throw error;}
    finally{document.getElementById('supgo-header-placeholder')?.remove();}
  }
  // Aviso de cookies y pie legal (independiente del header).
  if(!window.SupgoCookies)loadScript(path+'privacidad.js?v=20261101-norebote').catch(function(){});
  // Barra de navegación inferior en celular (Inicio · Ofertas · Buscar · Carrito · Cuenta).
  if(!window.__supgoBarraInferior)loadScript(path+'barra-inferior.js?v=20261107-3').catch(function(){});
  window.__supgoHeaderMountPromise=new Promise(function(resolve){
    function start(){mount().catch(function(error){console.error('[SUPGO] No se pudo montar /componentes/header.html',error);}).finally(resolve);}
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
  });
})();

/* El seguimiento se implementa exclusivamente en header.js (interfaz nativa del checkout).
   Eliminada la consulta simplificada que se registraba antes del componente. */

/* Permite al checkout abrir el seguimiento en la misma URL tras crear el pedido. */
window.addEventListener('supgo:pedido-generado',function(e){location.assign('/mi-pedido/');});
