/* SUPGO · Menú de la tienda: la misma estructura del menú principal de Shopify (suplementosgo.co).
   Lo usan menu-lateral.js (celular) y navegador.js (tablet y escritorio).
   t: texto · u: enlace · cat: categoría del catálogo (muestra productos en escritorio) · items: submenú.
   Lo que existe en supgo.co enlaza aquí; las guías, artículos y páginas que solo están en Shopify enlazan allá. */
(function(){
'use strict';
if(window.SUPGO_MENU)return;
var T='https://suplementosgo.co',P=T+'/pages/',B=T+'/blogs/supblog';
var slug=function(v){return v.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')};
var cat=function(t,c){return {t:t,u:'/categorias/'+slug(c||t)+'/',cat:c||t}};
/* re: qué productos de la categoría muestra el filtro del menú del celular. */
var bus=function(t,q,re){return {t:t,u:'/buscar/?q='+encodeURIComponent(q||t),re:re}};
var lab=function(t,s){return {t:t,u:'/laboratorios/'+(s||slug(t))+'/'}};
var pag=function(t,s){return {t:t,u:P+s}};
var art=function(t,s){return {t:t,u:B+(s?'/'+s:'')}};
var con=function(o,id,items){o.id=id;if(items)o.items=items;return o};

window.SUPGO_MENU=[
 con({t:'Inicio',u:'/'},'inicio'),
 con(bus('Proteínas','proteina'),'proteinas',[
  cat('Proteínas ISO (aisladas)','Proteínas ISO'),cat('Proteínas Whey'),
  {t:'Proteína sin lactosa',u:T+'/collections/proteina-sin-lactosa'},
  cat('Proteínas veganas'),cat('Ganadores de masa')]),
 con(cat('Creatinas'),'creatinas',[
  bus('Creatina monohidratada','',/monohidrat|monohydrat/i),bus('Creatina Creapure','creapure',/creapure/i),bus('Gomitas de creatina','creatina gomitas',/gomita|gummi|chews/i)]),
 con(cat('Pre entrenos'),'pre'),
 con(cat('Aminoácidos','Aminoácidos y recuperación'),'amino',[cat('BCAA'),cat('EAA'),cat('Glutamina')]),
 con(cat('Quemadores'),'quemadores'),
 con(cat('Salud del deportista','Vitaminas y minerales'),'vitaminas',[
  cat('Multivitamínicos'),cat('Omega 3'),cat('Magnesio'),cat('Colágeno')]),
 con({t:'Laboratorios',u:'/laboratorios/'},'marcas',[
  lab('Dymatize'),lab('Optimum Nutrition'),lab('MuscleTech'),lab('BSN'),lab('Cellucor (C4)','cellucor'),
  lab('Isopure','natures-best'),lab('Basic Supplements'),lab('Ronnie Coleman'),lab('ProScience'),
  lab('Nutramerican Pharma'),lab('Simply'),lab('Smart Nutrition')]),
 con({t:'Todos los productos',u:'/categorias/'},'todos'),
 con(art('Supblog'),'supblog',[
  art('Ver todos los artículos'),pag('Rutinas de gimnasio para hombres','rutina-gimnasio-hombres'),
  art('Whey protein: cómo elegir','whey-protein-como-elegir-proteina-whey'),
  art('Proteína, creatina y glutamina','cuando-tomar-proteina-creatina-glutamina-ganador'),
  art('Crea Stack con HMB','crea-stack-creatina-con-hmb'),
  art('Pre entreno y aminoácidos','como-tomar-pre-entreno-cafeina-aminoacidos'),
  art('A qué hora tomar cada suplemento','a-que-hora-tomar-suplementos'),
  art('Cómo combinar suplementos','como-combinar-suplementos-segun-objetivo'),
  art('Magnesio, omega 3 y colágeno','como-tomar-magnesio-omega-3-multivitaminico-colageno'),
  art('L-carnitina','l-carnitina-para-que-sirve-como-tomarla'),
  art('Suplementos a domicilio','suplementos-a-domicilio-medellin')]),
 con(pag('Guías','suplementos-para-principiantes'),'guias',[
  pag('Suplementos para volumen','suplementos-para-volumen'),pag('Suplementos para definición','suplementos-para-definicion'),
  pag('Suplementos deportivos para mujer','suplementos-deportivos-para-mujer'),pag('Mejores suplementos para mujeres','suplementos-para-mujeres'),
  pag('Suplementos para principiantes','suplementos-para-principiantes'),pag('Stacks según tu objetivo','stacks-de-suplementos'),
  pag('¿Qué proteína comprar?','que-proteina-comprar'),pag('¿Qué creatina comprar?','que-creatina-comprar'),
  pag('Pre-entreno según tu nivel','pre-entreno-segun-tu-nivel'),pag('¿Ganador de masa o proteína?','ganador-de-masa-o-proteina'),
  pag('Comparativa de proteínas','comparativa-proteinas'),pag('Suplementos según presupuesto','suplementos-segun-presupuesto'),
  pag('Cómo leer la etiqueta','como-leer-etiqueta-suplemento'),pag('¿Cuánto dura un tarro?','cuanto-dura-un-tarro-de-proteina'),
  pag('Dónde comprar suplementos originales','donde-comprar-suplementos-originales'),
  pag('Creatina Platinum MuscleTech','creatina-platinum-90-servicios'),pag('Creatina Iron Nutrition','creatina-iron-100-servicios'),
  {t:'Más guías de compra',u:'/guias/'}]),
 con(pag('Guías de marcas','guia-dymatize'),'guias-marcas',[
  pag('Dymatize','guia-dymatize'),pag('Optimum Nutrition','guia-optimum-nutrition'),pag('BSN','guia-bsn'),
  pag('ProScience','guia-proscience'),pag('MuscleTech','guia-muscletech'),pag('Integralmédica','guia-integralmedica'),
  pag('Nutramerican Pharma','guia-nutramerican-pharma'),pag('Isopure','guia-isopure'),pag('Insane Labz','guia-insane-labz'),
  pag('Applied Nutrition','guia-applied-nutrition')]),
 con(pag('Medellín y alrededores','suplementos-deportivos-medellin'),'medellin',[
  pag('Suplementos deportivos en Medellín','suplementos-deportivos-medellin'),pag('Domicilios en Medellín','suplementos-a-domicilio-medellin'),
  pag('Entrega hoy o recogida en Medellín','suplementos-entrega-mismo-dia-recogida-medellin'),pag('Suplementos en Bello','suplementos-en-bello'),
  pag('Suplementos en Envigado','suplementos-en-envigado'),pag('Suplementos en Itagüí','suplementos-en-itagui'),
  pag('Liftnutrientes ahora es SUPGO','liftnutrientes')]),
 con({t:'Calculadora de calorías',u:'/calculadora-calorias/'},'calculadora'),
 con(pag('Mapas de suplementos','mapas-de-suplementos'),'mapas'),
 con(pag('Sé distribuidor','suplementos-al-por-mayor-medellin'),'distribuidor',[
  pag('Sé distribuidor','suplementos-al-por-mayor-medellin'),pag('Catálogo distribuidores','catalogo-distribuidores'),
  pag('Creatina al por mayor','creatina-al-por-mayor'),pag('Proteína whey al por mayor','proteina-whey-al-por-mayor'),
  pag('Pre entrenos al por mayor','pre-entrenos-al-por-mayor'),pag('Quemadores y L-carnitina','quemadores-y-l-carnitina-al-por-mayor'),
  pag('Vitaminas, magnesio y omega 3','vitaminas-y-magnesio-al-por-mayor'),pag('Ganadores de masa al por mayor','ganadores-de-masa-al-por-mayor'),
  pag('Aminoácidos y glutamina','aminoacidos-y-glutamina-al-por-mayor'),pag('Para gimnasios y entrenadores','suplementos-al-por-mayor-para-gimnasios')])
];
})();
