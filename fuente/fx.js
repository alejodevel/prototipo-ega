/* Animación y detalles. Sin JavaScript (o con "reducir movimiento") el sitio se ve completo y quieto. */
(() => {
  window.FX = true;
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* pista de proyectos */
  $$('[data-pista]').forEach(p => {
    const r = $('.pista__r', p);
    $$('[data-mover]', p).forEach(b => b.addEventListener('click', () => r.scrollBy({ left: +b.dataset.mover * r.clientWidth * .7, behavior: quieto ? 'auto' : 'smooth' })));
  });

  /* luz que sigue el puntero en las tarjetas de necesidades */
  $$('.nec a').forEach(a => a.addEventListener('pointermove', e => { const b = a.getBoundingClientRect(); a.style.setProperty('--mx', e.clientX - b.left + 'px'); a.style.setProperty('--my', e.clientY - b.top + 'px'); }));

  /* barra de avance de lectura */
  const avance = $('.hd__avance'), hd = $('.hd');
  const alto = () => { const m = document.documentElement.scrollHeight - innerHeight; avance.style.transform = `scaleX(${m > 0 ? scrollY / m : 0})`; hd.classList.toggle('bajo', scrollY > 20); };
  addEventListener('scroll', alto, { passive: true }); alto();

  /* la etapa del proceso avanza sola mientras está a la vista, hasta que la persona elige */
  const lazo = $('[data-lazo]');
  if (lazo && !quieto) {
    const t = $$('[role=tab]', lazo); let reloj, tocado = false, auto = false;
    lazo.addEventListener('pointerdown', () => { tocado = true; clearInterval(reloj); lazo.classList.remove('auto'); });
    lazo.addEventListener('keydown', () => { tocado = true; clearInterval(reloj); lazo.classList.remove('auto'); });
    new IntersectionObserver(([x]) => {
      clearInterval(reloj);
      if (!x.isIntersecting || tocado) return lazo.classList.remove('auto');
      lazo.classList.add('auto');
      reloj = setInterval(() => t[(t.findIndex(b => b.getAttribute('aria-selected') === 'true') + 1) % t.length].click(), 4500);
    }, { threshold: .5 }).observe(lazo);
  }

  if (quieto || !window.gsap || !window.ScrollTrigger) { document.documentElement.classList.remove('anima'); return; }
  gsap.registerPlugin(ScrollTrigger);
  const una = el => ({ trigger: el, start: 'top 86%', once: true });

  /* portada: el eslogan entra palabra por palabra */
  const h = $('[data-palabras]');
  if (h) {
    h.setAttribute('aria-label', h.textContent);
    h.innerHTML = h.textContent.trim().split(/\s+/).map(w => `<span class="pal" aria-hidden="true"><span>${w}</span></span>`).join(' ');
    gsap.timeline({ defaults: { ease: 'power3.out' } })
      .set(h, { visibility: 'visible' })
      .from($$('.pal>span', h), { yPercent: 110, duration: .9, stagger: .07 })
      .from('.hero__in>p, .hero__in>.acts', { y: 18, opacity: 0, duration: .6, stagger: .1 }, '-=.5')
      .fromTo('.hero__tabs', { visibility: 'visible', y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: .5 }, '-=.4');
    gsap.to('.hero__slides', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  }
  document.documentElement.classList.remove('anima');

  $$('[data-anim="hijos"]').forEach(g => gsap.from(g.children, { y: 34, opacity: 0, duration: .65, ease: 'power3.out', stagger: .06, clearProps: 'all', scrollTrigger: una(g) }));
  $$('[data-anim="hijos-en"] li').forEach((li, i) => gsap.from(li, { y: 24, opacity: 0, duration: .5, delay: (i % 6) * .07, clearProps: 'all', scrollTrigger: una(li) }));
  $$('[data-anim="foto"]').forEach(f => gsap.fromTo(f, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.1, ease: 'power3.inOut', clearProps: 'clipPath', scrollTrigger: { trigger: f.parentElement, start: 'top 75%', once: true } }));
  $$('[data-par]').forEach(p => gsap.fromTo(p, { yPercent: -10 }, { yPercent: 10, ease: 'none', scrollTrigger: { trigger: p.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));
  $$('[data-contar]').forEach(n => {
    const fin = +n.dataset.contar, o = { v: +(n.dataset.desde || 0) };
    gsap.to(o, { v: fin, duration: 1.4, ease: 'power2.out', onUpdate: () => n.textContent = Math.round(o.v), scrollTrigger: una(n) });
  });
  addEventListener('load', () => ScrollTrigger.refresh());
})();
