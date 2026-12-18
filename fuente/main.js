(() => {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const R = document.body.dataset.root || '';
  const store = {
    get: (k, d = []) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }
  };
  const el = (tag, attrs = {}, ...kids) => { const n = document.createElement(tag); Object.entries(attrs).forEach(([k, v]) => k in n ? (n[k] = v) : n.setAttribute(k, v)); n.append(...kids); return n; };
  /* eventos de conversión: listos para GA4 / GTM */
  const track = (ev, extra) => { (window.dataLayer = window.dataLayer || []).push({ event: ev, ...extra }); };
  document.addEventListener('click', e => { const t = e.target.closest('[data-track]'); if (t) track('contacto_' + t.dataset.track, { pagina: location.pathname }); });

  /* menú */
  const burger = $('.hd__burger'), drawer = $('#menu');
  burger?.addEventListener('click', () => { const open = drawer.hidden; drawer.hidden = !open; burger.setAttribute('aria-expanded', open); document.body.style.overflow = open ? 'hidden' : ''; });
  $$('.dd').forEach(d => { d.addEventListener('keydown', e => { if (e.key === 'Escape') { d.classList.add('cerrado'); d.querySelector('a').focus(); } }); d.addEventListener('pointerleave', () => d.classList.remove('cerrado')); d.addEventListener('focusout', e => { if (!d.contains(e.relatedTarget)) d.classList.remove('cerrado'); }); });

  /* portada: cada área tiene su foto; avanza sola y responde al puntero */
  const hero = $('[data-slider]');
  if (hero) {
    const s = $$('.hero__s', hero), t = $$('.hero__tabs a', hero); let i = 0, timer;
    const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const go = n => { i = (n + s.length) % s.length; s.forEach((x, k) => x.classList.toggle('on', k === i)); t.forEach((x, k) => x.classList.toggle('on', k === i)); };
    const run = () => { clearInterval(timer); hero.classList.toggle('corre', !quieto); if (!quieto) timer = setInterval(() => document.hidden || go(i + 1), 6000); };
    const fijar = k => { clearInterval(timer); hero.classList.remove('corre'); go(k); };
    t.forEach((a, k) => { a.addEventListener('pointerenter', e => e.pointerType === 'mouse' && fijar(k)); a.addEventListener('focus', () => fijar(k)); });
    $('.hero__tabs', hero).addEventListener('pointerleave', e => e.pointerType === 'mouse' && run());
    run();
  }

  /* pestañas */
  const tabs = (box, btns, panels) => btns.forEach((b, i) => {
    b.addEventListener('click', () => { btns.forEach((x, k) => x.setAttribute('aria-selected', k === i)); panels.forEach((p, k) => p.hidden = k !== i); });
    b.addEventListener('keydown', e => { const n = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (n) { const t = btns[(i + n + btns.length) % btns.length]; t.focus(); t.click(); } });
  });
  $$('[data-lazo],[data-tabs]').forEach(b => tabs(b, $$('[role=tab]', b), $$('[role=tabpanel]', b)));

  $$('.ba').forEach(f => $('input', f).addEventListener('input', e => f.style.setProperty('--x', e.target.value + '%')));

  /* contenido publicado desde el panel */
  const tarjeta = n => el('a', { className: 'card', href: R + 'noticias.html' },
    el('figure', {}, el('img', { src: n.foto || R + 'assets/img/sala-control.webp', alt: '' })),
    el('div', {}, el('small', {}, `${n.cat} · ${new Date(n.fecha).toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric' })}`), el('h3', {}, n.t), el('p', {}, n.r)));
  $$('[data-noticias]').forEach(g => {
    const max = +g.dataset.noticias;
    store.get('ega_news').slice().reverse().forEach(n => { const c = tarjeta(n); c.dataset.s = n.cat; g.prepend(c); });
    [...g.children].slice(max).forEach(c => c.remove());
  });
  const muro = $('[data-actividades]');
  if (muro) store.get('ega_acts').forEach(a => { const f = el('figure', {}, el('button', { type: 'button' }, el('img', { src: a.foto, alt: a.t })), el('figcaption', {}, a.t)); f.dataset.s = a.cat; muro.prepend(f); });

  /* filtros */
  $$('[data-filtros]').forEach(bar => {
    const cont = bar.nextElementSibling;
    bar.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $$('button', bar).forEach(x => x.setAttribute('aria-pressed', x === b)); [...cont.children].forEach(c => c.hidden = b.dataset.f !== '*' && c.dataset.s !== b.dataset.f); });
  });

  /* visor de fotos */
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-gal] button'); if (!b) return;
    const im = $('img', b), close = () => { box.remove(); removeEventListener('keydown', esc); b.focus(); };
    const x = el('button', { type: 'button' }, 'Cerrar'), box = el('div', { className: 'lb' }, el('img', { src: im.src, alt: im.alt }), x);
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
    const esc = ev => ev.key === 'Escape' && close();
    box.addEventListener('click', ev => (ev.target === box || ev.target === x) && close()); addEventListener('keydown', esc);
    document.body.append(box); x.focus();
  });

  /* buscador */
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  function buscar() {
    if ($('.cmd')) return;
    const inp = el('input', { type: 'search', placeholder: 'Buscar servicio, solución o caso', ariaLabel: 'Buscar' }), ul = el('ul');
    const box = el('div', { className: 'cmd' }, el('div', { className: 'cmd__b' }, inp, ul));
    let sel = 0;
    const pintar = () => {
      const q = norm(inp.value).split(/\s+/).filter(Boolean);
      const res = (window.INDICE || []).filter(p => q.every(w => norm(p.t + ' ' + p.d).includes(w))).sort((a, b) => q.length ? norm(b.t).includes(q[0]) - norm(a.t).includes(q[0]) : 0).slice(0, 8);
      sel = 0; ul.replaceChildren(...(res.length ? res.map((p, i) => el('li', {}, el('a', { href: R + p.u, className: i ? '' : 'sel' }, p.t, el('small', {}, p.d)))) : [el('li', {}, el('a', { href: R + 'contacto.html' }, 'Sin resultados. Escríbenos y te ayudamos.'))]));
    };
    const close = () => box.remove();
    inp.addEventListener('input', pintar);
    box.addEventListener('keydown', e => {
      const a = $$('a', ul);
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + a.length) % a.length; a.forEach((x, i) => x.classList.toggle('sel', i === sel)); a[sel].scrollIntoView({ block: 'nearest' }); }
      if (e.key === 'Enter' && e.target === inp && a[sel]) location.href = a[sel].href;
    });
    box.addEventListener('click', e => e.target === box && close());
    document.body.append(box); pintar(); inp.focus();
  }
  $$('[data-buscar]').forEach(b => b.addEventListener('click', buscar));
  addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); buscar(); } });

  /* formularios */
  const qs = new URLSearchParams(location.search).get('area');
  if (qs) $$('select[name=area]').forEach(s => [...s.options].some(o => o.value === qs) && (s.value = qs));
  /* formulario en dos pasos (sin JavaScript se ve completo) */
  const malo = i => i.type === 'checkbox' ? !i.checked : !i.value.trim() || (i.type === 'email' && !/^\S+@\S+\.\S+$/.test(i.value)) || (i.type === 'tel' && i.value.replace(/\D/g, '').length < 8);
  $$('form[data-form]').forEach(f => {
    const [p1, p2] = $$('fieldset[data-paso]', f), n = $('.paso__n', f), msg = $('.form__msg', f);
    const ir = (k, foco) => { p1.hidden = k !== 1; p2.hidden = k !== 2; n.textContent = `Paso ${k} de 2`; f.dataset.paso = k; if (foco) $('select,input,textarea', k === 1 ? p1 : p2).focus(); };
    const seguir = () => { let ok = true; $$('[required]', p1).forEach(i => { const b = malo(i); i.classList.toggle('err', b); i.setAttribute('aria-invalid', b); if (b) ok = false; }); msg.textContent = ok ? '' : 'Completa los campos marcados para continuar.'; if (ok) ir(2, true); };
    n.hidden = false; $('[data-sig]', f).hidden = false; $('[data-ant]', f).hidden = false;
    $('[data-sig]', f).addEventListener('click', seguir);
    $('[data-ant]', f).addEventListener('click', () => { msg.textContent = ''; ir(1, true); });
    f.addEventListener('submit', e => { if (f.dataset.paso === '1') { e.preventDefault(); e.stopImmediatePropagation(); seguir(); } });
    f.addEventListener('reset', () => ir(1));
    ir(1);
  });

  /* panel de cotización */
  const cot = $('#cot');
  if (cot?.showModal) {
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href*="#cotizar"]');
      if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      const area = new URL(a.href).searchParams.get('area') || new URL($('#cotizar a[href*="area="]')?.href || location.href).searchParams.get('area'), s = $('select[name=area]', cot);
      s.value = [...s.options].some(o => o.value === area) ? area : s.options[0].value;
      $('.form__msg', cot).textContent = '';
      cot.showModal();
    });
    cot.addEventListener('click', e => { if (e.target === cot || e.target.closest('[data-cerrar]')) cot.close(); });
  }
  $$('[data-imprimir]').forEach(b => b.addEventListener('click', () => print()));

  $$('form[data-form]').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault(); const msg = $('.form__msg', f); let ok = true;
    $$('[required]', f).forEach(i => { const bad = i.type === 'checkbox' ? !i.checked : !i.value.trim() || (i.type === 'email' && !/^\S+@\S+\.\S+$/.test(i.value)) || (i.type === 'tel' && i.value.replace(/\D/g, '').length < 8); i.classList.toggle('err', bad); i.setAttribute('aria-invalid', bad); if (bad) ok = false; });
    if (!ok) { msg.textContent = 'Revisa los campos marcados y acepta la política de privacidad.'; return; }
    const d = Object.fromEntries(new FormData(f)); if (d.web) return;
    d.cv = d.cv?.name || ''; d.tipo = f.dataset.form; d.fecha = new Date().toISOString(); d.pagina = document.title.split(' | ')[0];
    store.set('ega_msgs', [d, ...store.get('ega_msgs')].slice(0, 50));
    track('formulario_' + d.tipo, { area: d.area });
    f.reset(); msg.textContent = d.tipo === 'postulacion' ? 'Recibimos tu postulación. Gracias por tu interés.' : 'Recibimos tu solicitud. Te contactaremos a la brevedad.';
  }));

  /* consentimiento */
  const banner = () => {
    $('.ck')?.remove();
    const b = (t, v, c) => { const x = el('button', { type: 'button', className: 'btn ' + c }, t); x.onclick = () => { store.set('ega_consent', v); track('consentimiento', v); box.remove(); }; return x; };
    const box = el('div', { className: 'ck' }, el('p', {}, 'Usamos cookies necesarias y, si las aceptas, de analítica y marketing. ', el('a', { href: R + 'privacidad.html' }, 'Ver política')),
      el('div', { className: 'acts' }, b('Aceptar todas', { a: 1, m: 1 }, 'btn--solid'), b('Rechazar no esenciales', { a: 0, m: 0 }, 'btn--line')));
    box.setAttribute('role', 'region'); box.setAttribute('aria-label', 'Cookies'); document.body.append(box);
  };
  $$('[data-cookies]').forEach(b => b.addEventListener('click', banner));
  if (!store.get('ega_consent', null) && !/panel\.html/.test(location.pathname)) banner();

  /* selector de estilo (solo prototipo) */
  const est = store.get('ega_estilo', {}), root = document.documentElement;
  const grupo = (t, key, ops) => [el('p', {}, t), ...ops.map(([v, n]) => { const b = el('button', { type: 'button' }, n); b.setAttribute('aria-pressed', (est[key] || '') === v); b.onclick = () => { est[key] = v; store.set('ega_estilo', est); v ? root.dataset[key === 'p' ? 'pal' : 'font'] = v : delete root.dataset[key === 'p' ? 'pal' : 'font']; [...b.parentNode.querySelectorAll(`[data-g="${key}"]`)].forEach(x => x.setAttribute('aria-pressed', x === b)); }; b.dataset.g = key; return b; })];
  const panel = el('div', { className: 'estilo__b', hidden: true }, ...grupo('Colores', 'p', [['', 'Petróleo y turquesa'], ['ambar', 'Petróleo y ámbar'], ['grafito', 'Grafito y celeste']]), ...grupo('Tipografía', 'f', [['', 'Jost'], ['outfit', 'Outfit'], ['urbanist', 'Urbanist']]), el('a', { href: R + 'panel.html' }, 'Abrir panel de contenidos'));
  const tog = el('button', { type: 'button' }, 'Estilo'); tog.onclick = () => panel.hidden = !panel.hidden;
  document.body.append(el('div', { className: 'estilo' }, panel, tog));

  /* panel de contenidos */
  if ($('.panelx')) {
    const tb = $$('.panelx__tabs button'); tabs(null, tb, $$('[data-v]'));
    const pintar = () => {
      const m = store.get('ega_msgs');
      $('[data-k=cotizacion]').textContent = m.filter(x => x.tipo === 'cotizacion').length;
      $('[data-k=postulacion]').textContent = m.filter(x => x.tipo === 'postulacion').length;
      $('[data-k=news]').textContent = store.get('ega_news').length;
      $('[data-inbox]').replaceChildren(...(m.length ? m.map(x => el('article', {}, el('strong', {}, `${x.nombre} · ${x.empresa || x.cargo || ''}`), el('p', {}, `${x.correo} · ${x.fono}`), el('p', {}, x.mensaje), el('small', {}, `${x.tipo === 'postulacion' ? 'Postulación' + (x.cv ? ' · ' + x.cv : '') : x.area} · desde ${x.pagina} · ${new Date(x.fecha).toLocaleString('es-CL')}`))) : [el('article', {}, 'Aún no hay mensajes. Envía un formulario del sitio y aparecerá aquí.')]));
      $$('[data-lista]').forEach(ul => { const k = ul.dataset.lista; ul.replaceChildren(...store.get(k).map((n, i) => { const x = el('button', { type: 'button', className: 'btn btn--line' }, 'Quitar'); x.onclick = () => { const l = store.get(k); l.splice(i, 1); store.set(k, l); pintar(); }; return el('li', {}, el('span', {}, `${n.t} · ${n.cat}`), x); })); });
    };
    const reducir = file => new Promise(res => { if (!file?.size) return res(''); const im = new Image(); im.onload = () => { const k = Math.min(1, 900 / im.width), c = el('canvas', { width: im.width * k, height: im.height * k }); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', .72)); }; im.onerror = () => res(''); im.src = URL.createObjectURL(file); });
    [['[data-nueva-noticia]', 'ega_news'], ['[data-nueva-actividad]', 'ega_acts']].forEach(([s, k]) => $(s).addEventListener('submit', async e => {
      e.preventDefault(); const f = e.target; if (!f.reportValidity()) return;
      const d = Object.fromEntries(new FormData(f)); d.foto = await reducir(d.foto); d.fecha = new Date().toISOString();
      const ok = store.set(k, [...store.get(k), d]);
      $('.form__msg', f).textContent = ok ? 'Publicado. Ya se ve en el sitio.' : 'No hay espacio para la foto. Quita publicaciones anteriores.';
      f.reset(); pintar();
    }));
    const seo = $('[data-seo]'), I = window.INDICE || [], edits = store.get('ega_seo', {});
    const serp = () => { const p = I[seo.u.value]; $('.serp cite').textContent = p.url; $('.serp h2').textContent = seo.t.value; $('.serp p').textContent = seo.d.value; $('[data-c=t]').textContent = `${seo.t.value.length} de 60 caracteres recomendados`; $('[data-c=d]').textContent = `${seo.d.value.length} de 155 caracteres recomendados`; };
    const cargar = () => { const p = I[seo.u.value], e = edits[p.u] || {}; seo.t.value = e.t || (p.t + ' | EGAService SpA').slice(0, 70); seo.d.value = e.d || p.d; serp(); };
    seo.u.addEventListener('change', cargar);
    seo.addEventListener('input', e => { if (e.target === seo.u) return; edits[I[seo.u.value].u] = { t: seo.t.value, d: seo.d.value }; store.set('ega_seo', edits); serp(); });
    seo.addEventListener('submit', e => e.preventDefault());
    cargar(); pintar();
  }
})();
