/* VRS – sign-up page (join.html)
   Same motion language as the landing page: eyebrow sweeps, headline lines rise,
   body fades; the "Bring 3 families" card draws its keyline on, fills, and its
   stroke highlight follows the cursor. Form: light client-side validation. */
{
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- Nav: mobile menu + hide on scroll down ---------- */
  const navEl = $('.nav'), toggle = $('.nav-toggle'), siteNav = $('#site-nav');
  const setMenu = open => {
    navEl.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  toggle.addEventListener('click', () => setMenu(!navEl.classList.contains('open')));
  $$('.nav-links a, .nav-cta').forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  document.addEventListener('click', e => { if (!navEl.contains(e.target)) setMenu(false); });
  let lastY = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    siteNav.classList.toggle('is-scrolled', y > 8);
    siteNav.classList.toggle('is-hidden', y > lastY && y > 200 && !navEl.classList.contains('open'));
    lastY = y;
  }, { passive: true });

  /* ---------- Form validation ---------- */
  const form = $('#jform'), done = $('#jform-done');
  const fields = {
    name:     { el: $('#f-name'),     err: $('#e-name') },
    email:    { el: $('#f-email'),    err: $('#e-email') },
    postcode: { el: $('#f-postcode'), err: $('#e-postcode') },
  };
  const agesSet = $('.ages'), agesErr = $('#e-ages');
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  // UK outward code (SW19, SE1, W1A) optionally followed by the inward code (SW19 1AA)
  const POSTCODE = /^[A-Z]{1,2}\d[A-Z\d]?(\s*\d[A-Z]{2})?$/i;

  const rules = {
    name: v => v.trim() ? '' : 'Please tell us your first name.',
    email: v => !v.trim() ? 'Please enter your email.' : EMAIL.test(v.trim()) ? '' : 'That email doesn’t look quite right.',
    postcode: v => !v.trim() ? 'Please enter your postcode area, e.g. SW19.' : POSTCODE.test(v.trim()) ? '' : 'Please enter a UK postcode area, e.g. SW19.',
  };
  const setError = (wrap, input, errEl, msg) => {
    wrap.classList.toggle('has-error', !!msg);
    errEl.textContent = msg;
    if (input) input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  };
  const checkField = key => {
    const f = fields[key];
    const msg = rules[key](f.el.value);
    setError(f.el.closest('.field'), f.el, f.err, msg);
    return !msg;
  };
  const checkAges = () => {
    const ok = $$('input[name=ages]:checked', form).length > 0;
    setError(agesSet, null, agesErr, ok ? '' : 'Please tick at least one age group.');
    return ok;
  };

  // validate on leaving a field; once a field has shown an error, re-check as they type
  Object.keys(fields).forEach(key => {
    const el = fields[key].el;
    el.addEventListener('blur', () => { if (el.value.trim()) checkField(key); });
    el.addEventListener('input', () => { if (el.closest('.field').classList.contains('has-error')) checkField(key); });
  });
  fields.postcode.el.addEventListener('blur', e => { e.target.value = e.target.value.trim().toUpperCase(); });
  $$('input[name=ages]', form).forEach(cb => cb.addEventListener('change', () => { if (agesSet.classList.contains('has-error')) checkAges(); }));

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const results = [checkField('name'), checkField('email'), checkField('postcode'), checkAges()];
    if (results.includes(false)) {
      const first = $('.has-error input, .has-error select', form) || $('.ages.has-error input', form);
      first && first.focus();
      return;
    }
    const data = Object.fromEntries(new FormData(form));
    data.ages = $$('input[name=ages]:checked', form).map(c => c.value);
    const btn = $('.jform-submit', form);
    btn.disabled = true; btn.textContent = 'Joining…';
    try {
      // Data capture is still to be decided. When it is, set data-endpoint on the form
      // (or replace this block) and the details are POSTed as JSON.
      const endpoint = form.dataset.endpoint;
      if (endpoint) {
        const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
        if (!res.ok) throw new Error('Request failed');
      }
      $('#done-name').textContent = data.firstName.trim();
      form.hidden = true; done.hidden = false; done.focus();
      if (window.gsap && !reduce) gsap.from(done.children, { autoAlpha: 0, y: 24, duration: 0.9, ease: 'power2.out', stagger: 0.1 });
    } catch (err) {
      btn.disabled = false; btn.textContent = 'Join the list';
      setError(agesSet, null, agesErr, 'Sorry, something went wrong. Please try again.');
    }
  });

  /* ---------- Motion ---------- */
  if (reduce || !window.gsap) {
    document.documentElement.classList.remove('motion');
  } else {
    window.__vrsIntro = true;
    gsap.registerPlugin(ScrollTrigger);

    // initial hidden states (mirrors the CSS pre-hide so nothing flashes)
    gsap.set('[data-jp], [data-jp-step], [data-jp-card], [data-jp-faq], [data-jp-field]', { autoAlpha: 0 });
    gsap.set('.jp-title .line > span, .bring-num', { y: 0, yPercent: 115 });
    gsap.set('.bring', { backgroundColor: 'rgba(20,18,20,0)', '--trace': '0deg' });
    gsap.set('.plan-track-line', { scaleX: 0 });
    gsap.set('.step-dot', { scale: 0 });
    document.documentElement.classList.remove('motion');

    const once = (trigger, start = '30% bottom') => ({ trigger, start, once: true });

    // Generic heading: eyebrow sweep → headline lines rise → lead/sub fades
    $$('.jp-head, .jform-head').forEach(head => {
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' }, scrollTrigger: once(head) });
      const eb = $('.jp-eyebrow', head);
      if (eb) tl.fromTo(eb, { autoAlpha: 1, '--reveal': '0%' }, { '--reveal': '130%', duration: 1.4, ease: 'power2.inOut' }, 0);
      tl.to($$('.jp-title .line > span', head), { yPercent: 0, duration: 1.2, stagger: 0.13 }, eb ? 0.15 : 0);
      const body = $('.jp-lead, .jp-sub', head);
      if (body) tl.fromTo(body, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1.1 }, eb ? 0.6 : 0.45);
    });

    // Plan steps fade in left → right, the track draws on, then the dots pop in order
    gsap.timeline({ scrollTrigger: once('.plan-steps') })
      .fromTo('.step', { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 1.1, ease: 'power3.out', stagger: 0.15 }, 0)
      .to('.plan-track-line', { scaleX: 1, duration: 1.4, ease: 'power2.inOut' }, 0.3)
      .to('.step-dot', { scale: 1, duration: 0.5, ease: 'back.out(2)', stagger: 0.22 }, 0.35);

    // Bring-3-families card: keyline trim path → fill → "3" rises → text fades
    const card = $('#bring');
    const tr = { t: 0 }, ang = { a: 840 };
    gsap.timeline({ defaults: { ease: 'expo.out' }, scrollTrigger: once(card) })
      .to(tr, {
        t: 360, duration: 1.1, ease: 'power2.inOut',
        onUpdate() {
          const p = tr.t / 360;
          card.style.setProperty('--trace', tr.t.toFixed(2) + 'deg');
          card.style.setProperty('--stroke-angle', (480 + tr.t).toFixed(2) + 'deg');
          card.style.setProperty('--stroke-hi', (0.38 + 0.5 * Math.sin(Math.PI * Math.min(1, p * 1.2))).toFixed(3));
        }
      }, 0)
      .to(ang, {
        a: 875.8, duration: 0.6, ease: 'power2.out',
        onUpdate() { card.style.setProperty('--stroke-angle', ang.a.toFixed(2) + 'deg'); },
        onComplete() { card.style.setProperty('--stroke-angle', '155.8deg'); card.style.setProperty('--stroke-hi', '0.38'); }
      }, 1.1)
      .fromTo(card, { backgroundColor: 'rgba(20,18,20,0)' }, { backgroundColor: 'rgb(20,18,20)', duration: 1.0, ease: 'power2.inOut' }, 0.35)
      .to('.bring-num', { yPercent: 0, duration: 1.2 }, 0.8)
      .fromTo('.bring-text', { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 1, ease: 'power2.out' }, 1.0);

    // Stroke highlight follows the cursor on hover (same as the landing page cards)
    const REST_ANGLE = 155.8, REST_HI = 0.38, HOVER_HI = 0.8;
    $$('.stroke-card').forEach(c => {
      const st = { a: REST_ANGLE, target: REST_ANGLE, hi: REST_HI, hiT: REST_HI };
      c.addEventListener('pointermove', e => {
        const r = c.getBoundingClientRect();
        st.target = Math.atan2(e.clientX - (r.left + r.width / 2), -(e.clientY - (r.top + r.height / 2))) * 180 / Math.PI + 180;
        st.hiT = HOVER_HI;
      });
      c.addEventListener('pointerleave', () => { st.target = REST_ANGLE; st.hiT = REST_HI; });
      gsap.ticker.add(() => {
        const d = ((st.target - st.a) % 360 + 540) % 360 - 180;
        const dh = st.hiT - st.hi;
        if (Math.abs(d) < 0.05 && Math.abs(dh) < 0.002) return;
        st.a += d * 0.09; st.hi += dh * 0.09;
        c.style.setProperty('--stroke-angle', st.a.toFixed(2) + 'deg');
        c.style.setProperty('--stroke-hi', st.hi.toFixed(3));
      });
    });

    // FAQ answers fade up in reading order
    gsap.fromTo('.faq-item', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 1, ease: 'power3.out', stagger: 0.1, scrollTrigger: once('.faq-grid', 'top 85%') });

    // Form fields fade up one after another
    gsap.fromTo('[data-jp-field]', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power2.out', stagger: 0.07, scrollTrigger: once('#jform', 'top 80%') });
  }
}
