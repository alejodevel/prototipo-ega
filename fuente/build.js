// node fuente/build.js  →  genera docs/ (GitHub Pages)
const fs = require('fs'), path = require('path');
const D = require('./datos.js');
const { empresa: E, servicios, unidades, casos, noticias, clientes, marcas, certificaciones } = D;
const { grupos, lineas: AC, serviciosAC, REMOTA, FICHA, DOLORES, ENLACE } = require('./atlas.js');
const OUT = path.join(__dirname, '..', 'docs');
const paginas = [];
fs.rmSync(OUT, { recursive: true, force: true });
const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const fechaTxt = f => new Date(f + 'T12:00:00').toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric' });

/* tamaño real de cada WebP, para evitar saltos de maquetación */
function dim(file) {
  const b = fs.readFileSync(file), t = b.toString('ascii', 12, 16);
  if (t === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (t === 'VP8L') { const v = b.readUInt32LE(21); return [(v & 0x3fff) + 1, ((v >> 14) & 0x3fff) + 1]; }
  return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
}
const ic = (n, cls = '') => fs.readFileSync(path.join(__dirname, 'iconos', n + '.svg'), 'utf8').replace(/<!--[\s\S]*?-->/g, '').replace(/class="[^"]*"/, `class="ic ${cls}" aria-hidden="true"`).replace(/\s+/g, ' ').trim();
const ICS = { 'sistemas-electricos': 'zap', instrumentacion: 'gauge', 'control-y-scada': 'cpu',
  'proyectos-llave-en-mano': 'rocket', 'ingenieria-de-detalle': 'drafting-compass', 'integracion-de-tableros': 'circuit-board', 'sistemas-de-control': 'cpu', 'scada-y-hmi': 'monitor', 'instrumentacion-industrial': 'gauge', 'calibracion-y-contrastacion': 'file-check', 'montaje-electromecanico': 'hard-hat', 'mantenimiento-y-servicio-tecnico': 'wrench', 'auditorias-de-redes-y-control': 'network', capacitacion: 'graduation-cap', 'tecnologia-e-innovacion': 'wifi',
  'tableros-de-fuerza': 'zap', 'respaldo-ups': 'battery-charging', 'variadores-y-accionamientos': 'settings-2', 'scada-electrico': 'monitor', 'medicion-de-flujo': 'waves', 'nivel-y-estanques': 'cylinder', 'presion-y-temperatura': 'thermometer', 'analisis-de-gases': 'flask-conical', 'wireless-hart': 'wifi', 'plc-y-hmi': 'cpu', 'scada-e-historicos': 'monitor', 'monitoreo-de-condiciones': 'activity', 'redes-industriales': 'network', 'reportabilidad-dga': 'droplets', 'comunicacion-remota': 'radio-tower',
  'repuestos-y-lubricantes': 'package-check', 'reparacion-y-componentes': 'wrench', 'redes-de-aire-airnet': 'network', 'optimizacion-y-sensores': 'gauge', 'recuperacion-de-energia': 'recycle', 'repuestos-edmac-uni': 'settings-2', aire: 'wind' };
const bajar = t => t.split(' ').map(w => /^[A-ZÁÉÍÓÚ]{2,}/.test(w) ? w : w.toLowerCase()).join(' ');
const titulo = t => (t + ' | EGA Service').length <= 63 ? t + ' | EGA Service' : t;
const descr = t => { const colas = [' Cotiza en línea con EGA Service, Santiago de Chile.', ' Cotiza con EGA Service en Chile.', ' Cotiza con EGA Service.', ' Cotiza hoy.']; t = t.trim(); const c = colas.find(x => (t + x).length <= 158); return c ? t + c : t.slice(0, 155).replace(/\s+\S*$/, ''); };
const img = (r, n, alt, o = {}) => {
  const [w, h] = dim(path.join(__dirname, 'assets/img', n + '.webp'));
  const set = fs.existsSync(path.join(__dirname, 'assets/img/s', n + '.webp')) ? ` srcset="${r}assets/img/s/${n}.webp 800w, ${r}assets/img/${n}.webp ${w}w" sizes="${o.sizes || '(max-width:700px) 92vw, (max-width:1100px) 50vw, 620px'}"` : '';
  return `<img src="${r}assets/img/${n}.webp"${set} width="${w}" height="${h}" alt="${esc(alt)}" ${o.eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}${o.cls ? ` class="${o.cls}"` : ''}${o.pos ? ` style="object-position:${o.pos}"` : ''}>`;
};

const ICON = {
  wsp: '<svg viewBox="0 0 24 24" aria-hidden="true" class="i"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15L2 22l5.1-1.3A10 10 0 1 0 12 2zm0 18.2a8.200 8.200 0 0 1-4.200-1.150l-.3-.18-3 .78.8-2.900-.2-.3A8.200 8.200 0 1 1 12 20.200zm4.500-6.100c-.25-.12-1.470-.72-1.700-.8s-.39-.12-.56.12-.64.8-.78.970-.29.18-.54.06a6.700 6.700 0 0 1-3.350-2.930c-.25-.43.25-.4.72-1.340.08-.16.04-.3-.02-.43s-.56-1.340-.76-1.840c-.2-.48-.4-.42-.56-.42h-.48a.92.920 0 0 0-.66.3 2.800 2.800 0 0 0-.88 2.080c0 1.230.9 2.420 1.020 2.580s1.760 2.690 4.270 3.770c1.580.68 2.200.74 3 .62.48-.07 1.470-.6 1.680-1.180s.2-1.080.14-1.180-.22-.16-.47-.280z"/></svg>',
  tel: '<svg viewBox="0 0 24 24" aria-hidden="true" class="i"><path fill="none" stroke="currentColor" stroke-width="1.600" d="M5 3h4l2 5-2.500 1.500a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/></svg>',
  mail: '<svg viewBox="0 0 24 24" aria-hidden="true" class="i"><path fill="none" stroke="currentColor" stroke-width="1.600" d="M3 6h18v12H3zM3 7l9 7 9-7"/></svg>',
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true" class="i"><path fill="none" stroke="currentColor" stroke-width="1.600" d="M12 21s7-6.200 7-12a7 7 0 1 0-14 0c0 5.800 7 12 7 12zM12 11.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z"/></svg>',
  lupa: '<svg viewBox="0 0 24 24" aria-hidden="true" class="i"><path fill="none" stroke="currentColor" stroke-width="1.600" d="M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM15.500 15.500L21 21"/></svg>',
};
const wspUrl = t => `https://wa.me/${E.wsp}?text=${encodeURIComponent(t || 'Hola EGAService, quiero hacer una consulta.')}`;
const btnWsp = (label = 'Escribir por WhatsApp', t, cls = 'btn--line') => `<a class="btn ${cls}" href="${wspUrl(t)}" target="_blank" rel="noopener" title="Se abre WhatsApp" data-track="whatsapp">${ICON.wsp}<span>${label}</span></a>`;
const btn = (href, label, cls = 'btn--solid') => `<a class="btn ${cls}" href="${href}">${label}</a>`;

/* logo de distribuidor: logo sin alterar + "Distribuidor autorizado" bajo el espacio libre */
const dist = (r, cls = '') => `<span class="dist ${cls}"><img src="${r}assets/marcas/atlas-copco.webp" alt="Atlas Copco" width="200" height="96"><span>Distribuidor autorizado</span></span>`;
const fotoAC = slug => REMOTA[slug] || ['webp', 'jpg', 'png'].map(x => `${slug}.${x}`).find(f => fs.existsSync(path.join(__dirname, 'assets/atlas', f)));
const srcAC = (r, f) => f.startsWith('http') ? f : `${r}assets/atlas/${f}`;
const hdAC = slug => REMOTA[slug] || 'ac-' + slug; // foto de encabezado
const PACK = new Set(['compresores-de-piston', 'compresores-exentos-de-aceite', 'secadores', 'tratamiento-de-condensados', 'estanques-de-aire', 'repuestos-edmac-uni']); // fotos de producto sobre fondo blanco: no recortar
const cardAC = (r, x, base = 'compresores/') => { const f = fotoAC(x.slug); return `<a class="card card--ac${PACK.has(x.slug) ? ' card--pack' : ''}" href="${r}${base}${x.slug}.html">${f ? `<figure><img src="${srcAC(r, f)}" alt="${esc(x.n)}" loading="lazy"><figcaption>Fotografía: Atlas Copco</figcaption></figure>` : ''}<div><h3>${x.n}</h3><p>${x.c}</p><span class="card__go">Ver más</span></div></a>`; };

/* ---------- navegación ---------- */
function header(r, act) {
  const a = (h, t, k) => `<a href="${r}${h}"${act === k ? ' aria-current="page"' : ''}>${t}</a>`;
  const col = (icono, t, href, items) => `<div><p>${ic(icono)}${href ? `<a href="${r}${href}">${t}</a>` : t}</p>${items.map(([h, n]) => `<a href="${r}${h}">${n}</a>`).join('')}</div>`;
  const ln = x => [`soluciones/${x.slug}.html`, x.n];
  const megaSol = `<div class="mega"><div class="wrap mega__in">
    ${AREAS.map(a => col(ICS[a.u.slug], a.u.n, `soluciones/${a.u.slug}.html`, [...a.u.lineas, ...a.sv].map(ln))).join('')}
    ${col('rocket', 'Proyectos y soporte', '', SOPORTE.map(ln))}
    <a class="mega__foto" href="${r}soluciones.html">${img(r, 'taller-pruebas', 'Técnico probando un tablero en el taller de EGA Service', { sizes: '260px' })}<span>Ver todas las soluciones</span></a></div></div>`;
  const megaAC = `<div class="mega"><div class="wrap mega__in mega__in--ac">
    ${grupos.map((g, i) => col(['wind', 'filter', 'snowflake'][i] || 'wind', g, '', AC.filter(x => x.g === i).map(x => [`compresores/${x.slug}.html`, x.n]))).join('')}
    ${col('wrench', 'Servicio y repuestos', 'compresores/servicios.html', serviciosAC.map(x => [`compresores/${x.slug}.html`, x.n]))}</div></div>`;
  return `<a class="skip" href="#contenido">Saltar al contenido</a>
<header class="hd"><div class="wrap hd__in">
 <a class="hd__logo" href="${r}index.html" aria-label="EGA Service Chile, inicio"><img src="${r}assets/logo/ega-compacto-color.svg" alt="EGA Service Chile" width="190" height="81"></a>
 <nav class="hd__nav" aria-label="Principal">${a('index.html', 'Inicio', 'inicio')}<div class="dd">${a('soluciones.html', 'Soluciones', 'soluciones')}${megaSol}</div><div class="dd">${a('compresores.html', 'Compresores Atlas Copco', 'compresores')}${megaAC}</div>${a('casos.html', 'Proyectos', 'casos')}${a('nosotros.html', 'Nosotros', 'nosotros')}${a('personas.html', 'Personas', 'personas')}${a('noticias.html', 'Noticias', 'noticias')}${a('contacto.html', 'Contacto', 'contacto')}</nav>
 <div class="hd__acc"><button class="hd__q" data-buscar aria-label="Buscar en el sitio">${ICON.lupa}</button><a class="btn btn--solid hd__cta" href="${r}contacto.html#cotizar">Cotizar</a><button class="hd__burger" aria-expanded="false" aria-controls="menu" aria-label="Abrir menú"><i></i><i></i><i></i></button></div>
</div><span class="hd__avance" aria-hidden="true"></span></header>
<div class="drawer" id="menu" hidden><nav aria-label="Menú móvil">
 ${a('index.html', 'Inicio')}
 <details><summary>Soluciones</summary>${a('soluciones.html', 'Ver todas las soluciones')}${AREAS.map(x => `<p>${x.u.n}</p>${a(`soluciones/${x.u.slug}.html`, 'Ver el área')}${[...x.u.lineas, ...x.sv].map(l => a(`soluciones/${l.slug}.html`, l.n)).join('')}`).join('')}<p>Proyectos y soporte</p>${SOPORTE.map(l => a(`soluciones/${l.slug}.html`, l.n)).join('')}</details>
 <details><summary>Compresores Atlas Copco</summary>${a('compresores.html', 'Ver todo')}${AC.map(x => a(`compresores/${x.slug}.html`, x.n)).join('')}${a('compresores/servicios.html', 'Servicio y repuestos')}</details>
 ${a('casos.html', 'Proyectos')}${a('nosotros.html', 'Nosotros')}${a('personas.html', 'Personas')}${a('noticias.html', 'Noticias')}${a('contacto.html', 'Contacto')}
</nav></div>`;
}

function footer(r) {
  const l = (h, t) => `<li><a href="${r}${h}">${t}</a></li>`;
  return `<footer class="ft"><div class="wrap ft__grid">
 <div class="ft__brand"><img src="${r}assets/logo/ega-blanco.svg" alt="EGA Service Chile, servicios industriales" width="240" height="102" loading="lazy">
  <p>${E.lema}.</p>
  <ul class="ft__c">
   <li>${ICON.pin}<span>${E.direccion}, ${E.comuna}, ${E.ciudad}</span></li>
   <li>${ICON.tel}<a href="tel:${E.fono.replace(/ /g, '')}" data-track="llamada">${E.fono}</a></li>
   <li>${ICON.mail}<a href="mailto:${E.correo}" data-track="correo">${E.correo}</a></li>
  </ul></div>
 <div><h2>Soluciones</h2><ul>${unidades.map(u => l(`soluciones/${u.slug}.html`, u.n)).join('')}${SOPORTE.map(s => l(`soluciones/${s.slug}.html`, s.n)).join('')}${l('soluciones.html', 'Ver todas')}</ul></div>
 <div><h2>Compresores Atlas Copco</h2><ul>${AC.map(x => l(`compresores/${x.slug}.html`, x.n)).join('')}${l('compresores/servicios.html', 'Servicio y repuestos')}${l('compresores.html', 'Ver catálogo')}</ul>${dist(r, 'dist--pie')}</div>
 <div><h2>Empresa</h2><ul>${l('nosotros.html', 'Quiénes somos')}${l('personas.html', 'Personas y trabajo')}${l('noticias.html', 'Noticias y blog')}${l('contacto.html', 'Contacto')}${l('privacidad.html', 'Privacidad de datos')}<li><a href="${E.linkedin}" target="_blank" rel="noopener">LinkedIn</a></li><li><button class="lnk" data-cookies>Configurar cookies</button></li></ul></div>
</div>
<div class="wrap ft__base"><span>© 2026 ${E.razon}, empresa independiente y distribuidor autorizado de Atlas Copco.</span><a href="https://www.volantincreativo.com" target="_blank" rel="noopener">Diseñado por Volantín Creativo</a></div></footer>
<div class="dock"><a href="tel:${E.fono.replace(/ /g, '')}">${ICON.tel}Llamar</a><a href="${wspUrl()}" target="_blank" rel="noopener" title="Se abre WhatsApp">${ICON.wsp}WhatsApp</a><a href="${r}contacto.html#cotizar">${ICON.mail}Cotizar</a></div>`;
}

const cta = (r, t = 'Que tu planta no se detenga', p = 'Cotiza tu proyecto, equipo o servicio. Cuéntanos qué necesitas y lo vemos contigo.', area = '') => `<section class="cta"><div class="cta__bg" data-par>${img(r, 'eolico-ingeniero', '', { sizes: '100vw' })}</div><div class="wrap cta__in">
 <div><h2>${t}</h2><p>${p}</p></div>
 <div class="acts">${btn(`${r}contacto.html${area ? '?area=' + encodeURIComponent(area) : ''}#cotizar`, 'Solicitar cotización', 'btn--hi')}${btnWsp('Escribir por WhatsApp', undefined, 'btn--onfoto')}</div></div></section>`;

const form = (area = '', tipo = 'cotizacion') => {
  const areas = ['Consulta general', 'Compresores de aire Atlas Copco', ...unidades.map(u => u.largo), 'Servicio de compresores', 'Repuestos y lubricantes', 'Servicio técnico y mantenimiento', 'Calibración', 'Capacitación', 'Otro'];
  const trabajo = tipo === 'postulacion';
  return `<form class="form" data-form="${tipo}" novalidate>
<p class="paso__n w" aria-live="polite" hidden></p>
<fieldset data-paso="1" class="w"><legend>${trabajo ? 'Tu perfil' : 'Qué necesitas'}</legend>
 ${trabajo ? '<label class="w">Cargo o área de interés<input name="cargo" required></label>' : `<label class="w">Área de interés<select name="area">${areas.map(x => `<option${x === area ? ' selected' : ''}>${x}</option>`).join('')}</select></label>`}
 <label class="w">${trabajo ? 'Cuéntanos tu experiencia' : 'Describe tu equipo, proyecto o falla'}<textarea name="mensaje" rows="3" required></textarea></label>
 ${trabajo ? '<label class="w">Currículum (PDF)<input name="cv" type="file" accept=".pdf"></label>' : ''}
 <div class="w"><button class="btn btn--solid" type="button" data-sig hidden>Continuar</button></div></fieldset>
<fieldset data-paso="2" class="w"><legend>Tus datos</legend>
 <label>Nombre y apellido<input name="nombre" autocomplete="name" required></label>
 ${trabajo ? '' : '<label>Empresa<input name="empresa" autocomplete="organization" required></label>'}
 <label>Correo<input name="correo" type="email" autocomplete="email" required></label>
 <label>Teléfono<input name="fono" type="tel" autocomplete="tel" inputmode="tel" required></label>
 <label class="w chk"><input type="checkbox" name="ok" required><span>Acepto el tratamiento de mis datos según la <a href="{R}privacidad.html">política de privacidad</a>.</span></label>
 <div class="w acts"><button class="btn btn--line" type="button" data-ant hidden>Volver</button><button class="btn btn--solid" type="submit">${trabajo ? 'Enviar postulación' : 'Enviar solicitud'}</button></div></fieldset>
<input class="hp" name="web" tabindex="-1" autocomplete="off" aria-hidden="true">
<p class="form__msg w" role="status"></p>
</form>`;
};
// Panel lateral de cotización (se abre desde cualquier botón "Cotizar")
const panelCotizar = () => `<dialog class="cot" id="cot" aria-labelledby="cot-t"><div class="cot__in"><div class="cot__h"><h2 id="cot-t">Solicitar cotización</h2><button type="button" class="cot__x" data-cerrar aria-label="Cerrar">×</button></div>${form()}</div></dialog>`;
// Franja de cotización: reemplaza el formulario largo al final de las páginas
const franjaCot = (r, area, t, p, wsp) => `<section class="sec sec--tint" id="cotizar"><div class="wrap franja"><div><h2>${t}</h2><p>${p}</p></div><div class="acts">${btn(r + 'contacto.html?area=' + encodeURIComponent(area) + '#cotizar', 'Solicitar cotización')}${btnWsp('Consultar por WhatsApp', wsp)}</div></div></section>`;

const orgLd = {
  '@type': ['Organization', 'ProfessionalService'], '@id': E.dominio + '/#org', name: E.nombre, legalName: E.razon, url: E.dominio + '/', foundingDate: String(E.desde),
  logo: E.dominio + '/assets/logo/ega-color.svg', image: E.dominio + '/assets/img/sala-control.webp', email: E.correo, telephone: E.fono,
  address: { '@type': 'PostalAddress', streetAddress: E.direccion, addressLocality: E.comuna, addressRegion: 'Región Metropolitana', addressCountry: 'CL' },
  areaServed: ['Chile', 'Perú'], sameAs: [E.linkedin], slogan: E.lema, description: 'Automatización y control industrial, SCADA, instrumentación, sistemas eléctricos y compresores de aire como distribuidor autorizado de Atlas Copco.',
  knowsAbout: [...unidades.map(u => u.largo), 'Compresores de aire', 'Calibración de instrumentos', 'Automatización industrial']
};

function page({ file, title, desc, act, body, ld = [], crumbs, image, hero = false, noindex = false }) {
  const depth = file.split('/').length - 1, r = '../'.repeat(depth);
  const url = E.dominio + '/' + file.replace(/index\.html$/, '').replace(/\.html$/, '/');
  image = image || 'sala-control';
  const graph = [orgLd, ...ld];
  if (crumbs) graph.push({ '@type': 'BreadcrumbList', itemListElement: [['Inicio', 'index.html'], ...crumbs].map(([n, h], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: h ? E.dominio + '/' + h.replace(/index\.html$/, '').replace(/\.html$/, '/') : url })) });
  const html = `<!doctype html>
<html lang="es-CL"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="noindex,nofollow">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:locale" content="es_CL"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${E.dominio}/assets/img/${image}.webp"><meta property="og:image:alt" content="${esc(title)}"><meta property="og:site_name" content="EGA Service Chile">
<meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#023546">
<link rel="icon" href="${r}assets/logo/favicon.svg" type="image/svg+xml">
<link rel="preload" href="${r}assets/fonts/jost-300.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${r}assets/styles.css">
<script>if(!matchMedia('(prefers-reduced-motion:reduce)').matches){document.documentElement.classList.add('anima');setTimeout(function(){if(!window.FX)document.documentElement.classList.remove('anima')},2500)}</script>
<script>try{var s=JSON.parse(localStorage.getItem('ega_estilo')||'{}');if(s.p)document.documentElement.dataset.pal=s.p;if(s.f)document.documentElement.dataset.font=s.f}catch(e){}</script>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })}</script>
</head><body${hero ? ' class="has-hero"' : ''} data-root="${r}">
${header(r, act)}
<main id="contenido">
${body(r).replace(/\{R\}/g, r)}
</main>
${footer(r)}
${file === 'contacto.html' ? '' : panelCotizar().replace(/\{R\}/g, r)}
<script src="${r}assets/js/gsap.min.js" defer></script><script src="${r}assets/js/ScrollTrigger.min.js" defer></script><script src="${r}assets/indice.js" defer></script><script src="${r}assets/fx.js" defer></script><script src="${r}assets/main.js" defer></script>
</body></html>`;
  const p = path.join(OUT, file); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, html);
  if (!noindex) paginas.push({ u: file, t: title.split(' | ')[0], d: desc, url });
}

/* ---------- bloques reutilizables ---------- */
const migas = (r, c) => `<nav class="migas" aria-label="Ruta"><a href="${r}index.html">Inicio</a>${c.map(([n, h]) => h ? `<a href="${r}${h}">${n}</a>` : `<span aria-current="page">${n}</span>`).join('')}</nav>`;
const cabeza = (r, { t, p, f, c, acts = '' }) => `<section class="ph">${f ? `<div class="ph__img">${f.startsWith('http') ? `<img src="${f}" alt="${esc(t)}" fetchpriority="high">` : img(r, f, t, { eager: true })}${f.startsWith('ac-') || f.startsWith('http') ? '<small class="credito">Fotografía: Atlas Copco</small>' : ''}</div>` : ''}<div class="wrap ph__in">${migas(r, c)}<h1>${t}</h1><p>${p}</p>${acts ? `<div class="acts">${acts}</div>` : ''}</div></section>`;
const card = (r, href, foto, t, p, meta = '', icono = '') => `<a class="card" href="${r}${href}">${foto ? `<figure>${img(r, foto, t, { sizes: '(max-width:700px) 82vw, 400px' })}</figure>` : ''}<div>${icono ? `<i class="badge">${ic(icono)}</i>` : ''}${meta ? `<small>${meta}</small>` : ''}<h3>${t}</h3><p>${p}</p><span class="card__go">Ver más</span></div></a>`;
const cardServ = (r, s) => card(r, `soluciones/${s.slug}.html`, s.f, s.n, s.c, '', ICS[s.slug]);
const cardLinea = (r, l) => card(r, `soluciones/${l.slug}.html`, l.f, l.n, l.t, '', ICS[l.slug]);
const tiles = (l, icono = 'check') => `<ul class="tiles">${l.map(x => `<li>${ic(icono)}<span>${x}</span></li>`).join('')}</ul>`;
// Las tres unidades más los servicios transversales forman un solo menú: Soluciones
const AREAS = [['sistemas-electricos', ['integracion-de-tableros', 'montaje-electromecanico']], ['instrumentacion', ['instrumentacion-industrial', 'calibracion-y-contrastacion']], ['control-y-scada', ['sistemas-de-control', 'scada-y-hmi', 'auditorias-de-redes-y-control', 'tecnologia-e-innovacion']]].map(([k, sv]) => ({ u: unidades.find(u => u.slug === k), sv: sv.map(x => servicios.find(y => y.slug === x)) }));
const SOPORTE = ['proyectos-llave-en-mano', 'ingenieria-de-detalle', 'mantenimiento-y-servicio-tecnico', 'capacitacion'].map(x => servicios.find(y => y.slug === x));
const cardCaso = (r, c) => card(r, `casos/${c.slug}.html`, c.f, c.n, c.r, c.s);
const cardNota = (r, n) => card(r, `noticias/${n.slug}.html`, n.f, n.t, n.r, `${n.cat} · ${fechaTxt(n.fecha)}`);
const faqHtml = f => `<div class="faq">${f.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>`;
const faqLd = f => ({ '@type': 'FAQPage', mainEntity: f.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
const marcasHtml = (r) => `<h3 class="marcas-t">Marcas de equipos con las que trabajamos</h3><div class="marquee" aria-label="Marcas con las que trabajamos"><ul>${[0, 1].map(k => marcas.map(([f, n]) => `<li${k ? ' aria-hidden="true"' : ''}><img src="${r}assets/marcas/${f}.webp" alt="${k ? '' : n}" loading="lazy"></li>`).join('')).join('')}</ul></div>`;
const antesDespues = (r, c) => c.lado ? `<div class="par">${[['Antes', c.antes], ['Después', c.despues]].map(x => `<figure>${img(r, x[1], c.n + ', ' + x[0].toLowerCase())}<figcaption>${x[0]}</figcaption></figure>`).join('')}</div>` : `<figure class="ba" style="--x:50%">
 <div class="ba__img">${img(r, c.despues, c.n + ', después')}${img(r, c.antes, c.n + ', antes', { cls: 'ba__a' })}<span class="ba__t ba__t--a">Antes</span><span class="ba__t ba__t--d">Después</span><i></i></div>
 <input type="range" min="0" max="100" value="50" aria-label="Comparar antes y después"></figure>`;

const cadena = [
  ['gauge', 'Medimos', 'Instrumentos de flujo, nivel, presión y temperatura, montados, configurados y calibrados.', 'wireless-transmisores', 'soluciones/instrumentacion-industrial.html', 'Instrumentación'],
  ['cable', 'Conectamos', 'Tableros de fuerza, control y comunicaciones integrados y probados en taller propio.', 'tablero-io', 'soluciones/integracion-de-tableros.html', 'Integración de tableros'],
  ['cpu', 'Controlamos', 'Lógicas de control, redundancia y migración de plataformas sin perder continuidad.', 'oleoducto-hmi', 'soluciones/sistemas-de-control.html', 'Sistemas de control'],
  ['monitor', 'Visualizamos', 'SCADA de procesos y eléctricos, con alarmas e históricos que el operador entiende.', 'sala-control', 'soluciones/scada-y-hmi.html', 'SCADA y HMI'],
  ['send', 'Reportamos', 'Reportes automáticos por correo, en línea y hacia la autoridad cuando la norma lo exige.', 'dga-gabinete', 'soluciones/tecnologia-e-innovacion.html', 'Tecnología e innovación'],
];
const cadenaHtml = r => `<div class="lazo" data-lazo>
 <div class="lazo__linea" role="tablist" aria-label="Del terreno al reporte">${cadena.map((c, i) => `<button role="tab" id="t${i}" aria-controls="p${i}" aria-selected="${!i}"><i>${ic(c[0])}</i><span>${c[1]}</span></button>`).join('')}</div>
 ${cadena.map((c, i) => `<div class="lazo__p" role="tabpanel" id="p${i}" aria-labelledby="t${i}"${i ? ' hidden' : ''}><figure>${img(r, c[3], c[5])}</figure><div><h3>${c[1]}</h3><p>${c[2]}</p>${btn(r + c[4], c[5], 'btn--ghost')}</div></div>`).join('')}
</div>`;

const zonasHtml = () => `<div class="zonas" data-tabs><div role="tablist">${Object.keys(clientes).map((z, i) => `<button role="tab" aria-selected="${!i}">${z}</button>`).join('')}</div>
 ${Object.values(clientes).map((l, i) => `<ul role="tabpanel"${i ? ' hidden' : ''}>${l.map(c => `<li>${c}</li>`).join('')}</ul>`).join('')}</div>`;
const certsHtml = () => `<ul class="certs">${certificaciones.map(([t, p]) => `<li><strong>${t}</strong><span>${p}</span></li>`).join('')}</ul>`;

// Modelos tal como figuran en el acuerdo de distribución
const MODELOS = { 'compresores-de-tornillo': ['G 2-22', 'GA 5-30', 'GA 37-110', 'G/GA 110-160'], 'compresores-de-piston': ['Serie L', 'Automan'], 'compresores-exentos-de-aceite': ['Uña Z 15-50'], 'sopladores-lobulares': ['ZL 1', 'ZL 2', 'ZL 3'], secadores: ['F 5-130', 'FX 5-300', 'FX 400-500', 'SD 1-7'], filtros: ['UD', 'DD', 'PD', 'DDp', 'PDp', 'QD', 'QDT'], 'tratamiento-de-condensados': ['IWD 50-500', 'OSC 12-2500'], 'estanques-de-aire': ['LV', 'LH', 'hasta 3 m³'], enfriadoras: ['TCX 4-90A', 'TCA 55-215'] };
AC.forEach(x => { if (!MODELOS[x.slug]) throw new Error('Falta modelo: ' + x.slug); });
const equipo = (r, x) => { const f = fotoAC(x.slug); return `<a class="eq${PACK.has(x.slug) ? ' eq--pack' : ''}" href="${r}compresores/${x.slug}.html"><figure>${f ? `<img src="${srcAC(r, f)}" alt="${esc(x.n + ' Atlas Copco ' + MODELOS[x.slug].join(', '))}" loading="lazy">` : ''}</figure><h3>${x.n}</h3><ul class="mod">${MODELOS[x.slug].map(m => `<li>${m}</li>`).join('')}</ul><span class="card__go">Ver ficha</span></a>`; };
const equiposHtml = r => `<div class="eqs">${AC.map(x => equipo(r, x)).join('')}<a class="eq eq--cta" href="${r}contacto.html?area=${encodeURIComponent('Compresores de aire Atlas Copco')}#cotizar"><h3>¿No sabes qué modelo necesitas?</h3><p>Cuéntanos tu caudal y presión, o qué hace tu planta.</p><span class="card__go">Cotizar</span></a></div>`;
const postventaHtml = r => `<div class="post">${serviciosAC.map(x => `<a href="${r}compresores/${x.slug}.html">${ic(ICS[x.slug])}<span><strong>${x.n}</strong><em>${x.c}</em></span></a>`).join('')}</div>`;
const areaCard = (r, a) => `<article class="area"><a class="area__f" href="${r}soluciones/${a.u.slug}.html">${img(r, a.u.f, a.u.largo, { sizes: '(max-width:700px) 92vw, 400px' })}<h3>${ic(ICS[a.u.slug])}${a.u.n}</h3></a><ul>${a.u.lineas.map(l => `<li><a href="${r}soluciones/${l.slug}.html">${l.n}</a></li>`).join('')}</ul></article>`;

/* ---------- INICIO ---------- */
const slides = [ // área, icono, línea breve, enlace, foto, alt, enfoque, foto móvil
  { n: 'Control y SCADA', i: 'cpu', t: 'PLC, HMI y supervisión', h: 'soluciones/control-y-scada.html', f: 'sala-control', alt: 'Sala de control industrial con sistema SCADA', p: '50% 60%', m: 'oleoducto-hmi', pm: '60% 30%' },
  { n: 'Instrumentación', i: 'gauge', t: 'Medición y calibración', h: 'soluciones/instrumentacion.html', f: 'canerias', alt: 'Instrumentación industrial en cañerías de una planta', p: '55% 55%', m: 'instrumentos-planta', pm: '50% 40%' },
  { n: 'Sistemas eléctricos', i: 'zap', t: 'Tableros, UPS y variadores', h: 'soluciones/sistemas-electricos.html', f: 'oleoducto-sala', alt: 'Gabinetes de control del Oleoducto Trasandino', p: '40% 50%', m: 'tecnico-notebook', pm: '50% 30%' },
  { n: 'Aire comprimido', i: 'wind', t: 'Compresores Atlas Copco', h: 'compresores.html', f: REMOTA['compresores-de-tornillo'], alt: 'Compresores de aire de tornillo Atlas Copco en una sala de compresores', p: '30% 55%', pm: '25% 40%', ac: 1 },
];
// Logos oficiales de clientes, enlazados desde el sitio de cada empresa.
// Para el sitio definitivo: alojar aquí archivos entregados o aprobados por EGA.
// [url, texto junto al logo, placa oscura (logo en versión blanca)]
const LOGOS = {
  codelco: ['https://www.codelco.com/prontus_codelco/site/artic/20220408/imag/foto_0000000120220408100923/logo.svg'],
  glencore: ['https://www.glencore.cl/dam/jcr:b6381c65-ecf1-455e-bdd6-7423eb9eefeb/glencore.2017-11-29-11-59-47.png'],
  indura: ['https://www.airproducts.cl/-/media/images/navigation/header/ap-indura-lg.png?h=40&w=279&hash=E22B8D2F967966C98B259A8B21FA91E1'],
  inkia: ['https://inkiaenergy.com/wp-content/themes/teampicol-partners-inkia-9f6b9a2999b8/img/logo-home-2.png'],
  enfragen: ['https://enfragen.com/wp-content/uploads/sites/5/2020/07/ENFRAGEN_Horizontal.svg'],
  kospo: ['https://kospo.cl/_assets/media/c88dfe2c43502bfcff05b1d572059239.png', true],
  aes: ['https://www.aesandes.com/themes/custom/aes_custom/logo/logo_aes_andes.svg'],
  amsa: ['https://www.aminerals.cl/images/default-source/logos-amsa/logo-amsa.svg'],
  bhp: ['https://www.bhp.com/-/media/project/bhp1ip/bhp1ip-en/bhp-orange.png?h=604&iar=0&w=1576&hash=478FE45C6F8B8B58F2ED5430D4DB0D10'],
  cosayach: ['https://www.cosayach.cl/wp-content/themes/cosayach/imagenes/logo.svg', true],
  agrosuper: ['https://www.agrosuper.cl/wp-content/uploads/2020/01/logo-header.png', true],
  bat: ['https://www.bat.com/experience-fragments/batcom/global/en/header/master/_jcr_content/root/container/batcom_header/image.coreimg.svg/1723662821452/bat-logo-black.svg'],
  enap: ['https://www.enap.cl/images/logo-enap-80-w-esp.svg', true],
  abastible: ['https://storage.googleapis.com/web-abastible-prod/2025/03/Logo_Abastible.png'],
  sherwin: ['https://sherwin.cl/wp-content/themes/sherwinwilliams/assets/images/logo-sherin-blue.svg'],
  volcan: ['https://volcan.cl/wp-content/uploads/2026/06/volcan-logo-110-scaled.jpg'],
  pacific: ['https://www.pacifichydro.cl/wp-content/uploads/2025/09/pacifichydro-logo.png'],
  tingui: ['https://tinguiriricaenergia.cl/energia/wp-content/uploads/2024/09/01_LOGO_TINGUIRIRICA_COLOR_300dpi_RGB-1.png'],
  pepsico: ['https://digitalassets.pepsico.com/transform/fe5c5aad-b8cd-4dd5-a1b2-d79302ff1f1c/PepsiCo-Logo-header?w=640&q=75'],
  softys: ['https://www.softys.com/_nuxt/softys-anim-v2.B49Mby_u.webp'],
  enel: ['https://www.enel.cl/content/dam/enel-cl/maintenance/LogoEnelCOLOR-312x114.png'],
  oxiquim: ['https://www.oxiquim.com/wp-content/themes/oxiquim/images/logo-oxiquim.svg'],
  multotec: ['https://www.multotec.com/public/front_end/images/multo_name.svg'],
  colbun: ['https://www.colbun.cl/resourcePackages/colbunweb/assets/dist/images/header/logo-1-letras-grises.png'],
  arauco: ['https://arauco.com/busca/logo-arauco.png', true],
  cmpc: ['https://www.cmpc.com/assets/themes/cmpc/assets/img/logo-cmpc.svg'],
  lirquen: ['https://www.vidrioslirquen.cl/logos/logo.svg', true],
  methanex: ['https://www.methanex.com/wp-content/themes/methanex/img/logo_colour.svg'],
  emerson: ['assets/marcas/emerson.webp']
};
// nombre en la lista de clientes -> [logo, unidad o faena]
const CON_LOGO = {
  'Codelco Chuquicamata': ['codelco', 'Chuquicamata'], 'Glencore Altonorte': ['glencore', 'Altonorte'],
  'Indura': ['indura'], 'Inkia': ['inkia', 'Inkia'], 'Enfragen (Genpac)': ['enfragen'], 'Enfragen (NOC)': ['enfragen'], 'Enfragen': ['enfragen'],
  'Kospo Kelar': ['kospo', 'Kelar'], 'AES Andes': ['aes'], 'Minera Antucoya': ['amsa', 'Antucoya'], 'Escondida': ['bhp', 'Escondida'],
  'Cosayach': ['cosayach'], 'Agrosuper': ['agrosuper'], 'British American Tobacco': ['bat'],
  'ENAP DAO': ['enap'], 'ENAP Bío Bío': ['enap'], 'ENAP Magallanes': ['enap'],
  'Abastible': ['abastible'], 'Sherwin Williams': ['sherwin'], 'Volcan': ['volcan'], 'Emerson': ['emerson'],
  'Pacific Hydro': ['pacific'], 'Tinguiririca Energía': ['tingui'], 'PepsiCo': ['pepsico'], 'Softys': ['softys'], 'Enel': ['enel'],
  'Oxiquim': ['oxiquim'], 'Multotec': ['multotec'], 'Colbún': ['colbun'], 'Arauco': ['arauco'], 'CMPC': ['cmpc'],
  'Vidrios Lirquén': ['lirquen'], 'Methanex': ['methanex']
};
const nombres = [...new Set(Object.values(clientes).flat())];
// una sola ficha por marca (ENAP y Enfragen aparecen con varias unidades)
const fichas = [...new Map(nombres.map(n => [CON_LOGO[n] ? CON_LOGO[n][0] : n, n])).entries()].map(([k, n]) => {
  if (!CON_LOGO[n]) return ['', n];
  const [url, oscura] = LOGOS[k], unidad = CON_LOGO[n][1];
  const marca = { enap: 'ENAP', enfragen: 'Enfragen' }[k] || n;
  return [`logo${oscura ? ' osc' : ''}`, `<img src="${url}" alt="${marca}" referrerpolicy="no-referrer" onerror="this.closest('li').className='';this.parentNode.textContent=this.alt"><span>${unidad ? `<small>${unidad}</small>` : ''}</span>`];
});
const cinta = l => `<div class="cinta"><ul>${[0, 1].map(k => l.map(([c, h]) => `<li${c ? ` class="${c}"` : ''}${k ? ' aria-hidden="true"' : ''}><div>${h}</div></li>`).join('')).join('')}</ul></div>`;
const casoXL = (r, c) => `<a class="caso" href="${r}casos/${c.slug}.html">${img(r, c.f || c.despues, c.n, { sizes: '(max-width:700px) 82vw, 440px' })}<div><small>${c.s}</small><h3>${c.n}</h3><p>${c.r}</p><span>Ver proyecto ${ic('arrow-up-right')}</span></div></a>`;
page({
  file: 'index.html', act: 'inicio', hero: true,
  title: 'Automatización industrial y compresores Atlas Copco | EGA',
  desc: 'Automatización, SCADA, instrumentación, tableros y compresores de aire Atlas Copco en Chile. Ingeniería desde 2014. Cotiza tu proyecto con EGA Service.',
  ld: [{ '@type': 'WebSite', name: 'EGA Service Chile', url: E.dominio + '/', inLanguage: 'es-CL', publisher: { '@id': E.dominio + '/#org' } }],
  body: r => `
<section class="hero" data-slider>
 <div class="hero__slides">${slides.map((s, i) => `<div class="hero__s${i ? '' : ' on'}">${s.ac ? `<img src="${s.f}" alt="${esc(s.alt)}" style="--pm:${s.pm};object-position:${s.p}" loading="lazy"><small class="credito">Fotografía: Atlas Copco</small>` : `<picture><source media="(max-width:700px)" srcset="${r}assets/img/${s.m}.webp">${img(r, s.f, s.alt, { eager: !i, sizes: '100vw', pos: s.p }).replace('style="', `style="--pm:${s.pm};`)}</picture>`}</div>`).join('')}</div>
 <div class="hero__malla" aria-hidden="true"></div>
 <div class="wrap hero__in">
  <h1 data-palabras>${E.lema}</h1>
  <p>Automatización, control, instrumentación y aire comprimido para que tu planta siga produciendo.</p>
  <div class="acts">${btn(r + 'contacto.html#cotizar', 'Cotizar mi proyecto', 'btn--hi')}${btnWsp('Hablar por WhatsApp', undefined, 'btn--onfoto')}</div>
 </div>
 <nav class="hero__tabs" aria-label="Áreas de solución"><div class="wrap">${slides.map((s, i) => `<a href="${r}${s.h}"${i ? '' : ' class="on"'}>${ic(s.i)}<strong>${s.n}</strong><span>${s.t}</span><b></b></a>`).join('')}</div></nav>
</section>
<section class="confian" aria-label="Empresas que han confiado en EGA Service"><p class="wrap">Han confiado en nosotros</p>${cinta(fichas)}</section>

<section class="sec" id="servicios"><div class="wrap">
 <div class="sh"><h2>Servicios de ingeniería</h2><p>${servicios.length} servicios para tu planta, desde un instrumento hasta el proyecto completo.</p></div>
 <div class="serv" data-anim="hijos">${servicios.map(x => `<a href="${r}soluciones/${x.slug}.html">${ic(ICS[x.slug])}<strong>${x.n}</strong><span>${x.c}</span></a>`).join('')}</div>
</div></section>

<section class="sec sec--tint" id="soluciones"><div class="wrap">
 <div class="sh"><h2>Soluciones por especialidad</h2><p>Electricidad, instrumentación y control, con todo lo que resolvemos en cada una.</p>${btn(r + 'soluciones.html', 'Ver todas las soluciones', 'btn--ghost')}</div>
 <div class="areas3">${AREAS.map(a => areaCard(r, a)).join('')}</div>
</div></section>

<section class="sec" id="atlas"><div class="wrap">
 <div class="ac-head"><div><h2>Compresores de aire Atlas Copco</h2><p>${AC.length} familias de equipos y ${serviciosAC.length} servicios de postventa, cotizados por un distribuidor autorizado.</p><div class="acts">${btn(r + 'contacto.html?area=' + encodeURIComponent('Compresores de aire Atlas Copco') + '#cotizar', 'Cotizar un equipo')}${btn(r + 'compresores.html', 'Ver catálogo completo', 'btn--ghost')}</div></div>${dist(r, 'dist--xl')}</div>
 <h3 class="sub">Equipos y modelos</h3>
 ${equiposHtml(r)}
 <h3 class="sub">Servicios de postventa</h3>
 ${postventaHtml(r)}
</div></section>

<section class="sec sec--dark senal"><div class="wrap">
 <div class="sh"><h2>Del sensor al reporte, con un solo equipo</h2><p>Sigue la señal de tu proceso y mira qué hacemos en cada etapa.</p></div>
 ${cadenaHtml(r)}
</div></section>

<section class="sec"><div class="wrap">
 <div class="sh"><h2>Proyectos que ya están operando</h2><p>Arrastra la barra: así cambió el control del Oleoducto Trasandino.</p></div>
 <div class="split">${antesDespues(r, casos[0])}<div class="split__t"><h3>${casos[0].n}</h3>${tiles(casos[0].hecho)}${btn(r + 'casos/' + casos[0].slug + '.html', 'Ver el proyecto', 'btn--ghost')}</div></div>
</div>
 <div class="pista" data-pista><div class="wrap pista__h"><h3>Más proyectos</h3><div><button type="button" data-mover="-1" aria-label="Proyectos anteriores">‹</button><button type="button" data-mover="1" aria-label="Proyectos siguientes">›</button>${btn(r + 'casos.html', 'Ver todos', 'btn--ghost')}</div></div>
  <div class="pista__r">${casos.slice(1).filter(c => c.f || c.despues).map(c => casoXL(r, c)).join('')}</div></div>
</section>

<section class="cifras"><div class="wrap"><ul>
 <li><b data-contar="${E.desde}" data-desde="2000">${E.desde}</b><span>año desde el que trabajamos con la industria</span></li>
 <li><b>+<i data-contar="20">20</i></b><span>años de experiencia sumaban nuestros fundadores al crear la empresa</span></li>
 <li><b data-contar="${unidades.reduce((n, u) => n + u.lineas.length, 0)}">${unidades.reduce((n, u) => n + u.lineas.length, 0)}</b><span>líneas de solución en electricidad, instrumentación y control</span></li>
 <li><b>ISO</b><span>9001 y 14001 certificadas por Bureau Veritas</span></li>
</ul></div></section>

<section class="sec"><div class="wrap split split--rev">
 <figure class="foto foto--entera" data-anim="foto">${img(r, 'equipo-certificado', 'Equipo de ingenieros y técnicos de EGA Service con sus certificaciones')}</figure>
 <div class="split__t"><h2>Un equipo que responde en terreno</h2><ul class="tiles">${[['users', 'Ingenieros y técnicos propios'], ['factory', 'Taller para armar y probar antes de instalar'], ['graduation-cap', 'Personal capacitado en fábrica'], ['shield-check', 'Procesos certificados ISO 9001 e ISO 14001']].map(x => `<li>${ic(x[0])}<span>${x[1]}</span></li>`).join('')}</ul><div class="acts">${btn(r + 'nosotros.html', 'Conocer EGA Service', 'btn--ghost')}${btn(r + 'personas.html#postular', 'Trabaja con nosotros', 'btn--ghost')}</div></div>
</div>
<div class="wrap">${marcasHtml(r)}</div></section>

<section class="sec sec--tint"><div class="wrap">
 <div class="sh"><h2>Noticias y conocimiento técnico</h2>${btn(r + 'noticias.html', 'Ver todas las noticias', 'btn--ghost')}</div>
 <div class="grid3 rail" data-noticias="3">${noticias.slice(0, 3).map(n => cardNota(r, n)).join('')}</div>
</div></section>
${cta(r)}`
});

/* ---------- QUIÉNES SOMOS ---------- */
page({
  file: 'nosotros.html', act: 'nosotros', image: 'equipo-certificado',
  title: 'Ingeniería industrial en Chile desde 2014 | EGA Service',
  desc: 'Ingeniería chilena desde 2014 en instrumentación, control de procesos y sistemas eléctricos, con ISO 9001 e ISO 14001. Conoce a EGA Service.',
  crumbs: [['Quiénes somos']],
  body: r => `${cabeza(r, { t: 'Quiénes somos', p: 'Empresa chilena de servicios y proyectos en instrumentación, control de procesos y sistemas eléctricos.', f: 'equipo-jornada', c: [['Quiénes somos']] })}
<section class="sec"><div class="wrap split">
 <div class="split__t"><h2>Nacimos en 2014</h2><p>EGAService fue fundada por Manuel Esquivel, ingeniero en automatización y control, y Luis M. Gallardo, ingeniero civil eléctrico. Ambos sumaban más de 20 años de experiencia en empresas nacionales y multinacionales como Rockwell Automation, Emerson, ABB, ENAP y WIKA.</p><p>Hoy acompañamos a la industria chilena con ingeniería, integración en taller propio y equipos en terreno.</p></div>
 <figure class="foto">${img(r, 'fat-pruebas', 'Pruebas en fábrica de un tablero junto al cliente')}</figure>
</div></section>
<section class="sec sec--dark"><div class="wrap split split--top">
 <div><h2>Nuestra misión</h2><p class="lead">Prestar servicios y proyectos en instrumentación, control de procesos y sistemas eléctricos, con experiencia, formación continua y conocimiento para lograr la máxima satisfacción de nuestros clientes.</p></div>
 <ul class="valores" data-anim="hijos">${[['users', 'Confianza y respaldo'], ['hard-hat', 'Seguridad'], ['shield-check', 'Ética y cumplimiento'], ['rocket', 'Innovación continua']].map(v => `<li>${ic(v[0], 'ic--xl')}<h3>${v[1]}</h3></li>`).join('')}</ul>
</div></section>
<section class="sec" id="certificaciones"><div class="wrap">
 <div class="sh"><h2>Certificaciones y respaldo</h2><p>Procesos certificados: administración y finanzas, comercialización, servicios, proyectos y contratos, tecnología e innovación, e integración de tableros.</p></div>
 ${certsHtml()}
</div></section>
<section class="sec sec--tint" id="clientes"><div class="wrap"><div class="sh"><h2>La industria confía en EGA</h2><p>Gas y petróleo, generación, minería, química, pulpa y papel.</p></div>${zonasHtml()}${marcasHtml(r)}</div></section>
${cta(r)}`
});

/* ---------- SOLUCIONES: fichas ---------- */
const areaDe = slug => ({ 'integracion-de-tableros': unidades[0].largo, 'montaje-electromecanico': unidades[0].largo, 'instrumentacion-industrial': unidades[1].largo, 'calibracion-y-contrastacion': 'Calibración', 'sistemas-de-control': unidades[2].largo, 'scada-y-hmi': unidades[2].largo, 'tecnologia-e-innovacion': unidades[2].largo, 'auditorias-de-redes-y-control': unidades[2].largo, 'mantenimiento-y-servicio-tecnico': 'Servicio técnico y mantenimiento', capacitacion: 'Capacitación' })[slug] || 'Otro';
/* ---------- SOLUCIONES ---------- */
page({
  file: 'soluciones.html', act: 'soluciones', image: 'canerias',
  title: 'Soluciones de automatización y control industrial | EGA',
  desc: 'Tableros, PLC, SCADA, instrumentación, calibración, montaje, mantenimiento y proyectos llave en mano para la industria en Chile. Cotiza con EGA Service.',
  crumbs: [['Soluciones']],
  ld: [{ '@type': 'ItemList', name: 'Soluciones de EGA Service', itemListElement: servicios.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.n, url: `${E.dominio}/soluciones/${x.slug}/` })) }],
  body: r => `${cabeza(r, { t: 'Soluciones industriales', p: 'Desde un instrumento hasta un proyecto completo: diseñamos, integramos y mantenemos.', f: 'canerias', c: [['Soluciones']], acts: btn('#cotizar', 'Cotizar', 'btn--hi') })}
<nav class="saltos" aria-label="Áreas"><div class="wrap">${AREAS.map(a => `<a href="#${a.u.slug}">${ic(ICS[a.u.slug])}${a.u.n}</a>`).join('')}<a href="#soporte">${ic('rocket')}Proyectos y soporte</a><a href="${r}compresores.html">${ic('wind')}Aire comprimido</a></div></nav>
${AREAS.map((a, i) => `<section class="sec${i % 2 ? ' sec--tint' : ''}" id="${a.u.slug}"><div class="wrap"><div class="sh"><h2>${a.u.largo}</h2><p>${a.u.c}</p>${btn(r + `soluciones/${a.u.slug}.html`, 'Ver el área', 'btn--ghost')}</div>
 <div class="grid4 rail" data-anim="hijos">${a.u.lineas.map(l => cardLinea(r, l)).join('')}</div>
 <ul class="chips">${a.sv.map(x => `<li><a href="${r}soluciones/${x.slug}.html">${ic(ICS[x.slug])}${x.n}</a></li>`).join('')}</ul></div></section>`).join('')}
<section class="sec sec--tint" id="soporte"><div class="wrap"><div class="sh"><h2>Proyectos y soporte</h2><p>Para todas las áreas: desde la ingeniería hasta la mantención.</p></div><div class="grid4 rail" data-anim="hijos">${SOPORTE.map(x => cardServ(r, x)).join('')}</div></div></section>
<section class="sec sec--dark"><div class="wrap"><div class="sh"><h2>Así migramos tu sistema de control</h2></div>
 <ol class="pasos" data-anim="hijos">${[['Análisis', 'Levantamiento del sistema existente, revisión de la oferta y de las configuraciones.'], ['Ingeniería', 'Plan de migración, planos, procedimientos de trabajo y protocolos FAT y SAT.'], ['Desarrollo', 'Migración de lógicas, comunicaciones y pruebas FAT del nuevo sistema.'], ['Implementación', 'Cableado, instalación, comisionamiento, puesta en marcha, marcha blanca e inducción.']].map(p => `<li><h3>${p[0]}</h3><p>${p[1]}</p></li>`).join('')}</ol></div></section>
${franjaCot(r, 'Consulta general', '¿No sabes por dónde partir?', 'Describe el problema y nuestro equipo técnico te orienta.', 'Hola EGAService, necesito orientación.')}
${cta(r)}`
});
unidades.forEach(u => {
  const c = [['Soluciones', 'soluciones.html'], [u.n]];
  page({
    file: `soluciones/${u.slug}.html`, act: 'soluciones', image: u.f, title: titulo(u.seo), desc: descr(u.c + ' ' + u.lineas.slice(0, 3).map(l => l.n).join(', ') + '.'), crumbs: c,
    ld: [{ '@type': 'Service', name: u.largo, description: u.intro, provider: { '@id': E.dominio + '/#org' }, hasOfferCatalog: { '@type': 'OfferCatalog', name: u.n, itemListElement: u.lineas.map(l => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: l.n } })) } }],
    body: r => `${cabeza(r, { t: u.largo, p: u.c, f: u.f, c, acts: btn(r + `contacto.html?area=${encodeURIComponent(u.largo)}#cotizar`, 'Solicitar cotización', 'btn--hi') })}
<section class="sec"><div class="wrap"><p class="intro">${u.intro}</p><div class="grid3 rail" data-anim="hijos">${u.lineas.map(l => cardLinea(r, l)).join('')}</div><ul class="chips">${AREAS.find(a => a.u === u).sv.map(x => `<li><a href="${r}soluciones/${x.slug}.html">${ic(ICS[x.slug])}${x.n}</a></li>`).join('')}</ul></div></section>
${cta(r, '¿No sabes qué línea necesitas?', 'Describe el problema y nuestro equipo técnico te orienta.', u.largo)}`
  });
  u.lineas.forEach(l => {
    const c2 = [['Soluciones', 'soluciones.html'], [u.n, `soluciones/${u.slug}.html`], [l.n]];
    const k = casos.find(x => x.slug === l.caso), s = servicios.find(x => x.slug === l.srv);
    page({
      file: `soluciones/${l.slug}.html`, act: 'soluciones', image: l.f, title: titulo(l.n + ' en Chile'), desc: descr(`${l.n}: ${l.t}`), crumbs: c2,
      ld: [{ '@type': 'Service', name: l.n, description: l.t, provider: { '@id': E.dominio + '/#org' }, areaServed: 'Chile' }],
      body: r => `${cabeza(r, { t: l.n, p: l.t, f: l.f, c: c2, acts: btn('#cotizar', 'Cotizar', 'btn--hi') + btnWsp('Consultar por WhatsApp', `Hola EGAService, quiero consultar por ${l.n}.`, 'btn--onfoto') })}
<section class="sec"><div class="wrap split split--top"><div class="split__t"><i class="badge badge--xl">${ic(ICS[l.slug])}</i><h2>Qué obtienes</h2><p class="lead">${l.t}</p><p>Parte de <a href="${r}soluciones/${u.slug}.html">${u.largo.toLowerCase()}</a>, con apoyo de <a href="${r}soluciones/${s.slug}.html">${bajar(s.n)}</a>.</p></div><div data-anim="hijos-en">${tiles(l.p)}</div></div></section>
${k ? `<section class="sec sec--tint"><div class="wrap split">${k.f ? `<figure class="foto">${img(r, k.f, k.n)}</figure>` : ''}<div class="split__t"><h2>${k.n}</h2><p>${k.r}</p>${btn(r + `casos/${k.slug}.html`, 'Leer el caso', 'btn--ghost')}</div></div></section>` : ''}
${franjaCot(r, u.largo, 'Cuéntanos tu caso', 'Indica equipos, ubicación y plazo.', 'Hola EGAService, quiero consultar por ' + u.n + '.')}
<section class="sec sec--tint"><div class="wrap"><div class="sh"><h2>Otras líneas de ${u.n.toLowerCase()}</h2></div><div class="grid3 rail">${u.lineas.filter(x => x !== l).slice(0, 3).map(x => cardLinea(r, x)).join('')}</div></div></section>`
    });
  });
});

servicios.forEach(s => {
  const c = [['Soluciones', 'soluciones.html'], [s.n]];
  const casosS = casos.filter(k => k.srv === s.slug).slice(0, 3);
  page({
    file: `soluciones/${s.slug}.html`, act: 'soluciones', image: s.f,
    title: titulo(s.seo), desc: descr(s.c), crumbs: c,
    ld: [{ '@type': 'Service', name: s.n, description: s.intro, provider: { '@id': E.dominio + '/#org' }, areaServed: 'Chile' }, ...(s.faq.length ? [faqLd(s.faq)] : [])],
    body: r => `${cabeza(r, { t: s.n, p: s.c, f: s.f, c, acts: btn('#cotizar', 'Cotizar este servicio', 'btn--hi') + btnWsp('Consultar por WhatsApp', `Hola EGAService, quiero consultar por ${s.n}.`, 'btn--onfoto') })}
<section class="sec"><div class="wrap split split--top">
 <div class="split__t"><i class="badge badge--xl">${ic(ICS[s.slug])}</i><h2>Qué obtienes</h2><p class="lead">${s.intro}</p></div>
 <div data-anim="hijos-en">${tiles(s.inc)}</div>
</div>
<div class="wrap"><div class="gal rail" data-gal>${s.g.map(g => `<button type="button">${img(r, g, s.n)}</button>`).join('')}</div></div></section>
${s.faq.length ? `<section class="sec sec--tint"><div class="wrap split split--top"><div><h2>Preguntas frecuentes</h2></div>${faqHtml(s.faq)}</div></section>` : ''}
${casosS.length ? `<section class="sec"><div class="wrap"><div class="sh"><h2>Casos relacionados</h2></div><div class="grid3 rail">${casosS.map(k => cardCaso(r, k)).join('')}</div></div></section>` : ''}
${franjaCot(r, areaDe(s.slug), 'Cotiza ' + bajar(s.n), 'Indica planta, equipos o sistema involucrado y plazo esperado.', 'Hola EGAService, quiero cotizar ' + bajar(s.n) + '.')}
<section class="sec sec--tint"><div class="wrap"><div class="sh"><h2>También te puede servir</h2>${btn(r + 'soluciones.html', 'Ver todas las soluciones', 'btn--ghost')}</div><div class="grid3 rail">${s.rel.map(x => cardServ(r, servicios.find(y => y.slug === x))).join('')}</div></div></section>`
  });
});

/* ---------- COMPRESORES ATLAS COPCO ---------- */
const provider = { '@id': E.dominio + '/#org' };
const marca = { '@type': 'Brand', name: 'Atlas Copco' };
const cotizaAC = (area, t, p, r) => franjaCot(r, area.startsWith('repuestos') ? 'Repuestos y lubricantes' : area.startsWith('servicio') ? 'Servicio de compresores' : 'Compresores de aire Atlas Copco', t, p, 'Hola EGAService, quiero cotizar ' + area + '.');
const verAtlas = slug => `<p class="ver-atlas"><a href="${ENLACE[slug]}" target="_blank" rel="noopener" data-track="atlas">Ver en atlascopco.com</a></p>`;
const doloresHtml = slug => `<section class="sec sec--tint"><div class="wrap"><div class="sh"><h2>Qué resuelve</h2></div><div class="dol" data-anim="hijos">${(DOLORES[slug] || []).map(d => `<div>${ic('check')}<h3>${d[0]}</h3><p>${d[1]}</p></div>`).join('')}</div></div></section>`;
const barra = r => `<section class="barra"><div class="wrap">${dist(r)}<p>EGAService es una empresa independiente, distribuidor autorizado de Atlas Copco.</p></div></section>`;

page({
  file: 'compresores.html', act: 'compresores',
  title: 'Compresores de aire Atlas Copco en Chile | EGA Service',
  desc: 'Compresores de aire, secadores, filtros, sopladores, chillers, repuestos y servicio Atlas Copco. Cotiza con un distribuidor autorizado.',
  crumbs: [['Compresores Atlas Copco']],
  ld: [{ '@type': 'OfferCatalog', name: 'Compresores Atlas Copco', itemListElement: AC.map(x => ({ '@type': 'Offer', itemOffered: { '@type': 'Product', name: x.n, brand: marca } })) }],
  body: r => `${cabeza(r, { t: 'Compresores Atlas Copco', p: 'Compresores, tratamiento del aire, chillers y postventa, cotizados e integrados por EGAService.', f: REMOTA['compresores-de-tornillo'], c: [['Compresores Atlas Copco']], acts: btn('#cotizar', 'Solicitar cotización', 'btn--hi') })}
<nav class="saltos" aria-label="En esta página"><div class="wrap"><a href="#equipos">${ic('wind')}Equipos y modelos</a><a href="#postventa">${ic('wrench')}Servicios de postventa</a></div></nav>
<section class="sec sec--oficial"><div class="wrap oficial">${dist(r, 'dist--xl')}<div><p class="lead">Atlas Copco es un proveedor líder mundial de soluciones industriales innovadoras. Desarrollamos productos y servicios centrados en la productividad, la eficiencia energética, la seguridad y la ergonomía.</p>${verAtlas('compresores')}</div></div></section>
<section class="sec sec--tint" id="equipos"><div class="wrap"><div class="sh"><h2>Equipos y modelos</h2></div>${equiposHtml(r)}</div></section>
<section class="sec" id="postventa"><div class="wrap"><div class="sh"><h2>Servicios de postventa</h2></div>${postventaHtml(r)}</div></section>
<section class="sec sec--dark"><div class="wrap"><div class="sh"><h2>Para cotizar bien, cuéntanos</h2></div><ol class="pasos">${[['Caudal', 'Cuánto aire consume tu proceso.'], ['Presión', 'La presión de trabajo en el punto de uso.'], ['Calidad', 'Si necesitas aire seco, filtrado o exento de aceite.'], ['Operación', 'Horas de funcionamiento y equipos actuales.']].map(p => `<li><h3>${p[0]}</h3><p>${p[1]}</p></li>`).join('')}</ol></div></section>
${cotizaAC('compresores Atlas Copco', 'Cotiza tu equipo', 'Si no tienes los datos, cuéntanos qué hace tu planta y lo revisamos contigo.', r)}`
});

AC.forEach(x => {
  const c = [['Compresores Atlas Copco', 'compresores.html'], [x.n]], f = fotoAC(x.slug);
  page({
    file: `compresores/${x.slug}.html`, act: 'compresores', title: titulo(`${x.n} Atlas Copco en Chile`), desc: descr(`${x.n} Atlas Copco ${MODELOS[x.slug].join(', ')}.`), crumbs: c,
    ld: [{ '@type': 'Product', name: `${x.n} Atlas Copco`, description: x.intro, brand: marca }],
    body: r => `${cabeza(r, { t: x.n, p: x.c, f: PACK.has(x.slug) ? '' : hdAC(x.slug), c, acts: btn('#cotizar', 'Cotizar', 'btn--hi') + btnWsp('Consultar por WhatsApp', `Hola EGAService, quiero cotizar ${x.n.toLowerCase()} Atlas Copco.`, 'btn--onfoto') })}
<section class="sec"><div class="wrap split split--top"><div class="split__t">${f && PACK.has(x.slug) ? `<figure class="foto foto--pack"><img src="${srcAC(r, f)}" alt="${esc(x.n)}"><figcaption>Fotografía: Atlas Copco</figcaption></figure>` : ''}<h2>Para qué sirven</h2><p class="lead">${x.intro}</p><h3>Modelos que distribuimos</h3><ul class="ticks">${x.tipos.map(t => `<li>${t}</li>`).join('')}</ul>${verAtlas(x.slug)}</div>
<div class="panel ficha" id="ficha"><h2>Ficha técnica</h2><p class="ficha__t">${x.n} Atlas Copco</p><table>${FICHA[x.slug].map(f => `<tr><th scope="row">${f[0]}</th><td>${f[1]}</td></tr>`).join('')}</table><p class="ficha__nota">Datos publicados por Atlas Copco. El dato exacto de cada modelo va en la cotización.</p><button type="button" class="btn btn--ghost" data-imprimir>Guardar ficha en PDF</button><p class="ficha__contacto">EGA Service · ${E.fono} · ${E.correo}</p></div></div></section>
${doloresHtml(x.slug)}
${cotizaAC(x.n.toLowerCase(), 'Cotiza ' + x.n.toLowerCase(), 'Indica caudal, presión y horas de operación si los conoces.', r)}
<section class="sec"><div class="wrap"><div class="sh"><h2>Completa tu sistema</h2>${btn(r + 'compresores.html', 'Ver toda la línea', 'btn--ghost')}</div><div class="grid4 rail">${AC.filter(y => y !== x).sort((a, b) => (b.g === x.g) - (a.g === x.g)).slice(0, 4).map(y => cardAC(r, y)).join('')}</div></div></section>
<section class="sec sec--tint"><div class="wrap"><div class="sh"><h2>Servicios de postventa</h2></div>${postventaHtml(r)}</div></section>`
  });
});

page({
  file: 'compresores/servicios.html', act: 'compresores', title: 'Repuestos y servicio de compresores Atlas Copco | EGA',
  desc: 'Repuestos, lubricantes, kits de servicio, reparación, redes AIRnet y optimización de compresores Atlas Copco en Chile.', crumbs: [['Compresores Atlas Copco', 'compresores.html'], ['Servicio']],
  body: r => `${cabeza(r, { t: 'Servicio de compresores', p: 'Repuestos, reparación, redes de aire y optimización para tus compresores.', f: 'ac-reparacion-y-componentes', c: [['Compresores Atlas Copco', 'compresores.html'], ['Servicio']], acts: btn('#cotizar', 'Solicitar servicio', 'btn--hi') })}
<section class="sec"><div class="wrap"><div class="grid3">${serviciosAC.map(x => cardAC(r, x)).join('')}</div></div></section>
${cotizaAC('servicio de compresores', 'Solicita servicio', 'Indica modelo, número de serie y horas de funcionamiento del equipo.', r)}`
});

serviciosAC.forEach(x => {
  const c = [['Compresores Atlas Copco', 'compresores.html'], ['Servicio', 'compresores/servicios.html'], [x.n]];
  page({
    file: `compresores/${x.slug}.html`, act: 'compresores', title: titulo(`${x.n} Atlas Copco`), desc: descr(`${x.n}: ${x.c}`), crumbs: c,
    ld: [{ '@type': 'Service', name: x.n, description: x.intro, provider, brand: marca, areaServed: 'Chile' }],
    body: r => `${cabeza(r, { t: x.n, p: x.c, f: PACK.has(x.slug) ? '' : hdAC(x.slug), c, acts: btn('#cotizar', 'Solicitar', 'btn--hi') + btnWsp('Consultar por WhatsApp', `Hola EGAService, quiero consultar por ${x.n}.`, 'btn--onfoto') })}
<section class="sec"><div class="wrap split split--top"><div class="split__t">${PACK.has(x.slug) && fotoAC(x.slug) ? `<figure class="foto foto--pack"><img src="${srcAC(r, fotoAC(x.slug))}" alt="${esc(x.n)}"><figcaption>Fotografía: Atlas Copco</figcaption></figure>` : ''}<h2>En qué consiste</h2><p class="lead">${x.intro}</p>${verAtlas(x.slug)}</div><div class="panel"><ul class="ticks">${x.items.map(i => `<li><strong>${i[0]}.</strong> ${i[1]}</li>`).join('')}</ul></div></div></section>
${doloresHtml(x.slug)}
${cotizaAC(x.slug.startsWith('repuestos') ? 'repuestos y lubricantes' : 'servicio: ' + x.n, 'Cuéntanos de tu equipo', 'Indica modelo, número de serie y horas de funcionamiento.', r)}
<section class="sec"><div class="wrap"><div class="sh"><h2>Otros servicios</h2></div><div class="grid3 rail">${serviciosAC.filter(y => y !== x).slice(0, 3).map(y => cardAC(r, y)).join('')}</div></div></section>`
  });
});

/* ---------- CASOS ---------- */
const sectores = [...new Set(casos.map(c => c.s))];
page({
  file: 'casos.html', act: 'casos', image: 'oleoducto-sala',
  title: 'Casos de éxito en minería, petróleo y gas | EGA Service',
  desc: 'Migraciones de control, SCADA, instrumentación y telemetría ejecutadas para Codelco, CMPC, Oleoducto Trasandino y otras operaciones.',
  crumbs: [['Casos de éxito']],
  body: r => `${cabeza(r, { t: 'Casos de éxito', p: 'Proyectos en faena y en planta, contados con lo que se hizo.', f: 'oleoducto-sala', c: [['Casos de éxito']] })}
<section class="sec"><div class="wrap"><div class="filtros" data-filtros><button aria-pressed="true" data-f="*">Todos</button>${sectores.map(s => `<button aria-pressed="false" data-f="${s}">${s}</button>`).join('')}</div>
<div class="grid3">${casos.map(c => cardCaso(r, c).replace('class="card"', `class="card" data-s="${c.s}"`)).join('')}</div></div></section>
${cta(r)}`
});
casos.forEach(k => {
  const c = [['Casos de éxito', 'casos.html'], [k.n]], s = servicios.find(x => x.slug === k.srv);
  page({
    file: `casos/${k.slug}.html`, act: 'casos', image: k.f, title: titulo(k.n), desc: descr(k.r), crumbs: c,
    ld: [{ '@type': 'CreativeWork', name: k.n, about: k.s, description: k.r, author: { '@id': E.dominio + '/#org' } }],
    body: r => `${cabeza(r, { t: k.n, p: k.r, f: k.lado ? '' : k.f, c })}
<section class="sec"><div class="wrap split split--top"><div class="split__t"><dl class="ficha"><div><dt>Cliente u operación</dt><dd>${k.cli}</dd></div><div><dt>Sector</dt><dd>${k.s}</dd></div><div><dt>Servicio</dt><dd><a href="${r}soluciones/${s.slug}.html">${s.n}</a></dd></div></dl><h2>El desafío</h2><p class="lead">${k.reto}</p></div><div data-anim="hijos-en"><h3>Lo que hicimos</h3>${tiles(k.hecho)}</div></div>
<div class="wrap">${k.antes ? antesDespues(r, k) : ''}<div class="gal rail" data-gal>${(k.lado || !k.f ? k.g : [...k.g, k.f]).map(g => `<button type="button">${img(r, g, k.n)}</button>`).join('')}</div></div></section>
<section class="sec sec--tint"><div class="wrap"><div class="sh"><h2>Más casos</h2>${btn(r + 'casos.html', 'Ver todos los casos', 'btn--ghost')}</div><div class="grid3 rail">${casos.filter(x => x !== k).sort((a, b) => (b.s === k.s) - (a.s === k.s)).slice(0, 3).map(x => cardCaso(r, x)).join('')}</div></div></section>
${cta(r, '¿Tienes un desafío parecido?')}`
  });
});

/* ---------- PERSONAS ---------- */
const actividades = [
  ['equipo-jornada', 'Jornada del equipo', 'Equipo'], ['equipo-certificado', 'Certificación ISO', 'Equipo'], ['taller-pruebas', 'Pruebas en taller', 'Taller'], ['fat-pruebas', 'Pruebas FAT con clientes', 'Capacitación'],
  ['tecnico-notebook', 'Configuración en terreno', 'Terreno'], ['terreno-caudal', 'Trabajo en planta', 'Terreno'], ['eolico-ingeniero', 'Parque eólico', 'Terreno'], ['cmpc-sistema', 'Trabajo en CMPC', 'Terreno'], ['wireless-terreno', 'Instrumentación en faena', 'Terreno'],
];
const areas = ['Gerencia general', 'Calidad', 'Gerencia técnica', 'Comercial', 'Soporte TI', 'Administración y finanzas', 'Logística'];
page({
  file: 'personas.html', act: 'personas', image: 'equipo-jornada',
  title: 'Personas y trabajo en EGA Service | Actividades y postulaciones',
  desc: 'Conoce al equipo de EGA Service, nuestras actividades, la formación técnica y cómo postular a trabajar en automatización, instrumentación y electricidad.',
  crumbs: [['Personas']],
  body: r => `${cabeza(r, { t: 'Personas', p: 'Un equipo de ingenieros y técnicos que aprende, prueba en taller y responde en terreno.', f: 'equipo-jornada', c: [['Personas']], acts: btn('#postular', 'Trabaja con nosotros', 'btn--hi') + btn('#actividades', 'Ver actividades', 'btn--onfoto') })}
<section class="sec"><div class="wrap split"><div class="split__t"><h2>Comprometidos con lo que entregamos</h2><p class="lead">Detrás de cada solución hay un equipo que combina ejecución técnica y gestión, para que funcione en el papel y en terreno.</p><p>La formación continua es parte de nuestra manera de trabajar, con personal capacitado en fábrica en distintas tecnologías.</p></div><figure class="foto foto--entera">${img(r, 'equipo-certificado', 'Equipo de EGAService')}</figure></div></section>
<section class="sec sec--tint"><div class="wrap"><div class="sh"><h2>Cómo nos organizamos</h2></div><ul class="areas">${areas.map(a => `<li><h3>${a}</h3></li>`).join('')}</ul></div></section>
<section class="sec" id="actividades"><div class="wrap"><div class="sh"><h2>Actividades</h2></div>
 <div class="filtros" data-filtros><button aria-pressed="true" data-f="*">Todas</button>${['Equipo', 'Taller', 'Capacitación', 'Terreno'].map(s => `<button aria-pressed="false" data-f="${s}">${s}</button>`).join('')}</div>
 <div class="muro" data-gal data-actividades>${actividades.map(a => `<figure data-s="${a[2]}"><button type="button">${img(r, a[0], a[1])}</button><figcaption>${a[1]}</figcaption></figure>`).join('')}</div></div></section>
<section class="sec sec--dark"><div class="wrap split"><div class="split__t"><h2>Formación que se comparte</h2><p>Capacitamos a nuestro equipo y también a los equipos de planta de nuestros clientes.</p>${btn(r + 'soluciones/capacitacion.html', 'Ver capacitaciones', 'btn--hi')}</div><figure class="foto">${img(r, 'fat-pruebas', 'Revisión de un tablero durante una capacitación')}</figure></div></section>
<section class="sec" id="postular"><div class="wrap split split--top"><div class="split__t"><h2>Trabaja con nosotros</h2><p>Si vienes de automatización, instrumentación, electricidad o gestión de proyectos, déjanos tus datos y tu currículum.</p></div>${form('', 'postulacion')}</div></section>`
});

/* ---------- NOTICIAS ---------- */
page({
  file: 'noticias.html', act: 'noticias',
  title: 'Blog de automatización e instrumentación | EGA Service',
  desc: 'Artículos técnicos sobre SCADA, instrumentación, calibración y proyectos, escritos desde la experiencia en terreno de EGA Service.',
  crumbs: [['Noticias y blog']],
  body: r => `${cabeza(r, { t: 'Noticias y blog', p: 'Lo que vemos en terreno y lo que estamos haciendo.', f: 'sala-control', c: [['Noticias y blog']] })}
<section class="sec"><div class="wrap"><div class="filtros" data-filtros><button aria-pressed="true" data-f="*">Todo</button>${[...new Set(noticias.map(n => n.cat))].map(s => `<button aria-pressed="false" data-f="${s}">${s}</button>`).join('')}</div>
<div class="grid3" data-noticias="99">${noticias.map(n => cardNota(r, n).replace('class="card"', `class="card" data-s="${n.cat}"`)).join('')}</div></div></section>
${cta(r)}`
});
noticias.forEach(n => {
  const c = [['Noticias', 'noticias.html'], [n.t]], s = servicios.find(x => x.slug === n.srv);
  page({
    file: `noticias/${n.slug}.html`, act: 'noticias', image: n.f, title: titulo(n.t), desc: descr(n.r), crumbs: c,
    ld: [{ '@type': 'BlogPosting', headline: n.t, datePublished: n.fecha, image: `${E.dominio}/assets/img/${n.f}.webp`, author: { '@id': E.dominio + '/#org' }, publisher: { '@id': E.dominio + '/#org' } }],
    body: r => `<article class="nota"><div class="wrap nota__in">${migas(r, c)}<p class="nota__m">${n.cat} · ${fechaTxt(n.fecha)}</p><h1>${n.t}</h1><figure>${img(r, n.f, n.t, { eager: true })}</figure>${n.body.map(p => `<p>${p}</p>`).join('')}
<div class="panel"><h2>${s.n}</h2><p>${s.c}</p><div class="acts">${btn(r + `soluciones/${s.slug}.html`, 'Ver el servicio')}${btnWsp('Consultar por WhatsApp', `Hola EGAService, leí "${n.t}" y quiero consultar.`)}</div></div></div></article>
<section class="sec sec--tint"><div class="wrap"><div class="sh"><h2>Sigue leyendo</h2>${btn(r + 'noticias.html', 'Ver todas las noticias', 'btn--ghost')}</div><div class="grid3 rail">${noticias.filter(x => x !== n).slice(0, 3).map(x => cardNota(r, x)).join('')}</div></div></section>`
  });
});

/* ---------- CONTACTO ---------- */
page({
  file: 'contacto.html', act: 'contacto',
  title: 'Contacto y cotizaciones | EGA Service Chile, Renca',
  desc: `Cotiza proyectos y servicios de automatización e instrumentación. ${E.fono}, ${E.correo}. ${E.direccion}, ${E.comuna}, Santiago.`,
  crumbs: [['Contacto']],
  body: r => `<section class="sec sec--first"><div class="wrap">${migas(r, [['Contacto']])}<div class="split split--top">
 <div class="split__t"><h1>Contacto</h1><p class="lead">Cuéntanos qué necesitas. Para una falla en planta, llámanos o escríbenos directo.</p>
  <ul class="vias">
   <li><a href="tel:${E.fono.replace(/ /g, '')}" data-track="llamada">${ICON.tel}<span><small>Teléfono</small>${E.fono}</span></a></li>
   <li><a href="${wspUrl()}" target="_blank" rel="noopener" title="Se abre WhatsApp" data-track="whatsapp">${ICON.wsp}<span><small>WhatsApp</small>${E.wspTxt}</span></a></li>
   <li><a href="mailto:${E.correo}" data-track="correo">${ICON.mail}<span><small>Correo</small>${E.correo}</span></a></li>
   <li><a href="https://www.openstreetmap.org/search?query=${encodeURIComponent('Canal La Punta 8770, Renca')}" target="_blank" rel="noopener">${ICON.pin}<span><small>Oficina y taller</small>${E.direccion}, ${E.comuna}, ${E.ciudad}</span></a></li>
  </ul></div>
 <div id="cotizar"><h2 class="h3">Solicita tu cotización</h2>${form()}</div>
</div></div></section>
<section class="mapa"><iframe title="Mapa de ubicación en Renca" loading="lazy" src="https://www.openstreetmap.org/export/embed.html?bbox=-70.780%2C-33.425%2C-70.720%2C-33.385&amp;layer=mapnik"></iframe></section>`
});

/* ---------- LEGAL, 404, PANEL ---------- */
page({
  file: 'privacidad.html', act: '', title: 'Privacidad de datos | EGA Service Chile', desc: 'Política de tratamiento de datos personales y uso de cookies de EGA Service Chile.', crumbs: [['Privacidad de datos']],
  body: r => `<article class="nota"><div class="wrap nota__in">${migas(r, [['Privacidad de datos']])}<h1>Privacidad de datos</h1>
${[['Responsable', `${E.razon}, con domicilio en ${E.direccion}, ${E.comuna}, ${E.ciudad}. Contacto para temas de datos personales: ${E.correo}.`], ['Qué datos pedimos', 'Nombre, empresa, correo, teléfono y el contenido de tu mensaje. En postulaciones laborales, además, el currículum que adjuntes.'], ['Para qué los usamos', 'Para responder tu solicitud, preparar cotizaciones, gestionar postulaciones y, si lo autorizas, enviarte información de nuestros servicios. No vendemos tus datos.'], ['Base legal', 'Tu consentimiento, conforme a la Ley 19.628 sobre protección de la vida privada y sus modificaciones introducidas por la Ley 21.719.'], ['Plazo de conservación', 'El necesario para atender la solicitud y cumplir obligaciones legales.'], ['Tus derechos', `Puedes solicitar acceso, rectificación, supresión, oposición, portabilidad y bloqueo escribiendo a ${E.correo}. Respondemos dentro de 30 días.`], ['Cookies', 'Usamos las necesarias para el funcionamiento del sitio. Las de analítica y marketing solo se activan si las aceptas, y puedes cambiar tu decisión desde "Configurar cookies" en el pie de página.']].map(s => `<h2>${s[0]}</h2><p>${s[1]}</p>`).join('')}</div></article>`
});
page({ file: '404.html', act: '', noindex: true, title: 'Página no encontrada | EGA Service', desc: 'La página que buscas no existe.', body: r => `<section class="sec sec--first"><div class="wrap nota__in"><h1>No encontramos esa página</h1><p>Puede que haya cambiado de dirección. Vuelve al inicio o busca lo que necesitas.</p><div class="acts">${btn(r + 'index.html', 'Ir al inicio')}<button class="btn btn--line" data-buscar>Buscar en el sitio</button></div></div></section>` });
page({
  file: 'panel.html', act: '', noindex: true, title: 'Panel de administración | EGA Service', desc: 'Panel de contenidos.',
  body: r => `<section class="panelx"><div class="wrap">
 <div class="panelx__h"><h1>Panel de contenidos</h1><p>Publica noticias y actividades, revisa los mensajes y ajusta cómo aparece cada página en Google.</p></div>
 <div class="panelx__tabs" role="tablist">${['Mensajes', 'Noticias', 'Actividades', 'SEO'].map((t, i) => `<button role="tab" aria-selected="${!i}" data-p="${i}">${t}</button>`).join('')}</div>
 <div data-v="0"><div class="panelx__kpi"><div><b data-k="cotizacion">0</b><span>Cotizaciones</span></div><div><b data-k="postulacion">0</b><span>Postulaciones</span></div><div><b data-k="news">0</b><span>Noticias propias</span></div><div><b>${paginas.length}</b><span>Páginas en el sitio</span></div></div><div class="inbox" data-inbox></div></div>
 <div data-v="1" hidden><form class="form" data-nueva-noticia><label class="w">Título<input name="t" required></label><label>Categoría<select name="cat">${[...new Set(noticias.map(n => n.cat))].map(c => `<option>${c}</option>`).join('')}</select></label><label>Foto<input name="foto" type="file" accept="image/*"></label><label class="w">Resumen<textarea name="r" rows="3" required></textarea></label><div class="w"><button class="btn btn--solid">Publicar noticia</button><p class="form__msg" role="status"></p></div></form><ul class="lista" data-lista="ega_news"></ul></div>
 <div data-v="2" hidden><form class="form" data-nueva-actividad><label>Nombre de la actividad<input name="t" required></label><label>Tipo<select name="cat"><option>Equipo</option><option>Taller</option><option>Capacitación</option><option>Terreno</option></select></label><label class="w">Foto<input name="foto" type="file" accept="image/*" required></label><div class="w"><button class="btn btn--solid">Publicar actividad</button><p class="form__msg" role="status"></p></div></form><ul class="lista" data-lista="ega_acts"></ul></div>
 <div data-v="3" hidden><div class="seo"><form class="form" data-seo><label class="w">Página<select name="u">${paginas.map((p, i) => `<option value="${i}">${esc(p.t)} — /${p.u.replace(/index\.html|\.html/, '')}</option>`).join('')}</select></label><label class="w">Título en Google<input name="t" maxlength="70"><small data-c="t"></small></label><label class="w">Descripción<textarea name="d" rows="3" maxlength="170"></textarea><small data-c="d"></small></label></form><div class="serp" aria-label="Vista previa en Google"><cite></cite><h2></h2><p></p></div></div></div>
</div></section>`
});

/* ---------- recursos ---------- */
const copiar = (a, b) => { fs.mkdirSync(b, { recursive: true }); for (const f of fs.readdirSync(a, { withFileTypes: true })) f.isDirectory() ? copiar(path.join(a, f.name), path.join(b, f.name)) : fs.copyFileSync(path.join(a, f.name), path.join(b, f.name)); };
copiar(path.join(__dirname, 'assets'), path.join(OUT, 'assets'));
fs.copyFileSync(path.join(__dirname, 'styles.css'), path.join(OUT, 'assets/styles.css'));
fs.copyFileSync(path.join(__dirname, 'main.js'), path.join(OUT, 'assets/main.js'));
fs.copyFileSync(path.join(__dirname, 'fx.js'), path.join(OUT, 'assets/fx.js'));
fs.writeFileSync(path.join(OUT, 'assets/indice.js'), 'window.INDICE=' + JSON.stringify(paginas.map(p => ({ u: p.u, t: p.t, d: p.d, url: p.url }))) + ';');
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paginas.map(p => `<url><loc>${p.url}</loc></url>`).join('')}</urlset>`);
fs.writeFileSync(path.join(OUT, 'robots.txt'), 'User-agent: *\nDisallow: /panel.html\nSitemap: ' + E.dominio + '/sitemap.xml\n');
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
console.log('OK · docs/ generado:', paginas.length + 2, 'páginas');

// Las fotos Atlas que ya no usa ninguna página (p. ej. de productos fuera del acuerdo) no se publican.
{
  const html = [];
  const leer = d => { for (const f of fs.readdirSync(d, { withFileTypes: true })) f.isDirectory() ? leer(path.join(d, f.name)) : f.name.endsWith('.html') && html.push(fs.readFileSync(path.join(d, f.name), 'utf8')); };
  leer(OUT);
  const todo = html.join('');
  for (const [dir, pre] of [['assets/atlas', ''], ['assets/img', 'ac-']]) {
    const d = path.join(OUT, dir);
    if (fs.existsSync(d)) for (const f of fs.readdirSync(d)) if (f.startsWith(pre) && f.endsWith('.webp') && !todo.includes(f)) fs.unlinkSync(path.join(d, f));
  }
}
