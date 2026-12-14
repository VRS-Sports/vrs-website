/* VRS – hero motion (GSAP + ScrollTrigger)
   Layers: .layer = scroll parallax, .depth = pointer parallax, inner element = intro. */
{
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- Nav: mobile menu ---------- */
  const navEl = $('.nav');
  const toggle = $('.nav-toggle');
  const setMenu = open => {
    navEl.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  toggle.addEventListener('click', () => setMenu(!navEl.classList.contains('open')));
  $$('.nav-links a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  document.addEventListener('click', e => { if (!navEl.contains(e.target)) setMenu(false); });

  /* ---------- Nav: hide on scroll down, show on scroll up ---------- */
  const siteNav = $('#site-nav');
  let lastY = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    siteNav.classList.toggle('is-scrolled', y > 8);
    const hide = y > lastY && y > 200 && !navEl.classList.contains('open');
    siteNav.classList.toggle('is-hidden', hide);
    lastY = y;
  }, { passive: true });

  /* ---------- Countdown: founding family bookings open 00:00 UK time, 23 April 2027 (BST = UTC+1) ---------- */
  const TARGET = new Date('2027-04-23T00:00:00+01:00').getTime();
  const cdEls = Object.fromEntries($$('.cd-num').map(el => [el.dataset.unit, el]));
  const pad = n => String(n).padStart(2, '0');
  const FIXED = ['hours', 'mins', 'secs'];
  // Measure the widest digit in the countdown font, stored in em so it scales with the fluid type
  const measureDigits = () => {
    const row = $('.cd-row'); if (!row) return;
    const probe = document.createElement('span');
    probe.className = 'cd-num';
    probe.style.cssText = 'position:absolute;visibility:hidden;left:-9999px';
    row.appendChild(probe);
    let max = 0;
    for (let d = 0; d < 10; d++) { probe.textContent = d; max = Math.max(max, probe.getBoundingClientRect().width); }
    const em = max / parseFloat(getComputedStyle(probe).fontSize);
    probe.remove();
    if (em > 0) row.style.setProperty('--digit-w', em.toFixed(4) + 'em');
  };
  measureDigits();
  document.fonts && document.fonts.ready.then(measureDigits);
  let cdTimer;
  const tickCountdown = () => {
    const left = Math.max(0, TARGET - Date.now());
    const s = Math.floor(left / 1000);
    const vals = { days: pad(Math.floor(s / 86400)), hours: pad(Math.floor(s / 3600) % 24), mins: pad(Math.floor(s / 60) % 60), secs: pad(s % 60) };
    for (const k in vals) {
      const el = cdEls[k];
      if (!el || el.dataset.v === vals[k]) continue;
      el.dataset.v = vals[k];
      if (FIXED.includes(k)) el.innerHTML = [...vals[k]].map(d => `<span class="d">${d}</span>`).join('');
      else el.textContent = vals[k];
    }
    if (left === 0) { clearInterval(cdTimer); document.getElementById('countdown')?.classList.add('is-open'); }
  };
  tickCountdown();
  cdTimer = setInterval(tickCountdown, 250);

  /* ---------- Chat bubbles: split text into fixed characters so typing never reflows ---------- */
  const typeTargets = $$('[data-type]').map(el => {
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    const html = [];
    el.childNodes.forEach(n => {
      if (n.nodeName === 'BR') { html.push('<br>'); return; }
      (n.textContent || '').split(/(\s+)/).forEach(tok => {
        if (!tok) return;
        if (/^\s+$/.test(tok)) { html.push('<span class="ch"> </span>'); return; }
        html.push('<span class="wd" aria-hidden="true">' + [...tok].map(c => `<span class="ch">${c.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</span>`).join('') + '</span>');
      });
    });
    el.innerHTML = html.join('') + '<span class="typing" aria-hidden="true"><i></i><i></i><i></i></span>';
    return el;
  });
  if (reduce || !window.gsap) $$('.bubble-text .ch').forEach(c => { c.style.opacity = 1; });

  if (reduce || !window.gsap) {
    document.documentElement.classList.remove('motion');
  } else {
    window.__vrsIntro = true;
    gsap.registerPlugin(ScrollTrigger);
    const hero = $('#hero');
    const isDesktop = () => matchMedia('(min-width: 1100px)').matches;

    /* ---------- Intro ---------- */
    gsap.set('[data-intro]', { autoAlpha: 0 });
    gsap.set('.headline .line > span', { y: 0, yPercent: 115 }); // y:0 clears the CSS pre-hide offset
    gsap.set('.wordmark .wm-l', { x: -140, autoAlpha: 0 });
    gsap.set('.wordmark .wm-dot', { scale: 0, transformOrigin: '50% 50%' });
    gsap.set('.countdown [data-cd]', { autoAlpha: 0 });
    gsap.set(['.cd-num', '.cd-date-value .cd-mask > span'], { yPercent: 115 });
    gsap.set('.promo [data-pr]', { autoAlpha: 0 });
    gsap.set('.p-title .line > span', { y: 0, yPercent: 115 });
    gsap.set('.checked [data-ck]', { autoAlpha: 0 });
    gsap.set(['#promo', '#checked'], { backgroundColor: '#222222', '--trace': '0deg' });
    gsap.set('.c-title .line > span', { y: 0, yPercent: 115 });
    gsap.set('.week [data-wk], .week [data-wkc], .week [data-wkb]', { autoAlpha: 0 });
    gsap.set('.w-title .line > span', { y: 0, yPercent: 115 });
    gsap.set('.love [data-lv], .love [data-lvf]', { autoAlpha: 0 });
    gsap.set('.l2-title .line > span', { y: 0, yPercent: 115 });
    gsap.set('.pcards [data-pc]', { autoAlpha: 0 });
    gsap.set('.pc-title .line > span', { y: 0, yPercent: 115 });
    gsap.set('.final [data-fn]', { autoAlpha: 0 });
    gsap.set('.f-title .line > span', { y: 0, yPercent: 115 });
    gsap.set('.site-footer [data-ft]', { autoAlpha: 0 });
    gsap.set('.pcard', { backgroundColor: 'rgba(20,20,20,0)', '--trace': '0deg' });
    gsap.set('#week-card', { backgroundColor: 'rgba(0,0,0,0)', '--trace': '0deg' });
    document.documentElement.classList.remove('motion');

    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.fromTo('.hero-bg', { autoAlpha: 0, scale: 1.14 }, { autoAlpha: 1, scale: 1, duration: 2.2, ease: 'power2.out' }, 0)
      .fromTo(['.logo', '.nav-right'], { autoAlpha: 0, y: -14 }, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.08 }, 0.1)
      .fromTo('.photo', { autoAlpha: 0, y: 90, scale: 1.04 }, { autoAlpha: 1, y: 0, scale: 1, duration: 1.6 }, 0.15)
      .fromTo('.l-copy .eyebrow', { autoAlpha: 1, '--reveal': '0%' }, { '--reveal': '130%', duration: 1.4, ease: 'power2.inOut' }, 0.35)
      .set('.headline', { autoAlpha: 1 }, 0.45)
      .to('.headline .line > span', { yPercent: 0, duration: 1.2, stagger: 0.13 }, 0.45)
      .fromTo('.lede', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1.1 }, 0.8)
      .fromTo('.hero-cta', { autoAlpha: 0, y: 20, scale: 0.96 }, { autoAlpha: 1, y: 0, scale: 1, duration: 1 }, 0.95)
      .fromTo('.card', { autoAlpha: 0, x: 70 }, { autoAlpha: 1, x: 0, duration: 1.3 }, 0.6)
      .fromTo('.teaser-phone', { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.2, ease: 'power2.out' }, 0.8)
      .set('.teaser-text', { autoAlpha: 1 }, 1.0)
      .fromTo('.teaser-title .reveal', { '--reveal': '0%' }, { '--reveal': '130%', duration: 1.2, ease: 'power2.inOut', stagger: 0.18 }, 1.0)
      .fromTo('.teaser-sub', { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.8 }, 1.5)
      .set('.wordmark', { autoAlpha: 1 }, 0.55)
      .to('.wordmark .wm-l', { x: 0, autoAlpha: 1, duration: 1.2, stagger: { each: 0.1, from: 'end' } }, 0.55)
      .to('.wordmark .wm-dot', { scale: 1, duration: 0.9, ease: 'back.out(3)' }, 1.2)
      .fromTo('.l-trust', { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 1 }, 1.25)
      .fromTo('.trust-icon img', { scale: 0.4, rotation: -20 }, { scale: 1, rotation: 0, duration: 0.9, ease: 'back.out(2.2)' }, 1.3);

    /* ---------- Ambient loops ---------- */
    tl.add(() => {
      gsap.to('.wordmark .wm-dot', { scale: 1.12, duration: 1.4, ease: 'sine.inOut', yoyo: true, repeat: -1, repeatDelay: 1.6 });
    }, 1.9);
    gsap.fromTo('.hero-bg img',
      { scale: 1.06, xPercent: -1.2, yPercent: 0.8 },
      { scale: 1.12, xPercent: 1.2, yPercent: -0.8, duration: 16, ease: 'sine.inOut', yoyo: true, repeat: -1 });

    /* ---------- Pointer parallax (desktop, fine pointer only) ---------- */
    if (matchMedia('(pointer: fine)').matches) {
      const depths = [
        ['.l-bg .depth', -14], ['.l-photo .depth', 10], ['.l-teaser .depth', -26], ['.l-wordmark .depth', 16]
      ].map(([sel, d]) => {
        const el = $(sel);
        return { d, x: gsap.quickTo(el, 'x', { duration: 1.2, ease: 'power3.out' }), y: gsap.quickTo(el, 'y', { duration: 1.2, ease: 'power3.out' }) };
      });
      hero.addEventListener('pointermove', e => {
        if (!isDesktop()) return;
        const r = hero.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        depths.forEach(o => { o.x(nx * o.d); o.y(ny * o.d * 0.6); });
      });
      hero.addEventListener('pointerleave', () => depths.forEach(o => { o.x(0); o.y(0); }));
    }

    /* ---------- Card stroke highlight follows the cursor (hero + promo) ---------- */
    const REST_ANGLE = 155.8, REST_HI = 0.38, HOVER_HI = 0.8;
    $$('.stroke-card').forEach(card => {
      const st = { a: REST_ANGLE, target: REST_ANGLE, hi: REST_HI, hiT: REST_HI };
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        // CSS angle of the cursor from centre (0deg = up); the gradient runs away from it
        st.target = Math.atan2(dx, -dy) * 180 / Math.PI + 180;
        st.hiT = HOVER_HI;
      });
      card.addEventListener('pointerleave', () => { st.target = REST_ANGLE; st.hiT = REST_HI; });
      gsap.ticker.add(() => {
        const d = ((st.target - st.a) % 360 + 540) % 360 - 180; // shortest way round
        const dh = st.hiT - st.hi;
        if (Math.abs(d) < 0.05 && Math.abs(dh) < 0.002) return;
        st.a += d * 0.09;
        st.hi += dh * 0.09;
        card.style.setProperty('--stroke-angle', st.a.toFixed(2) + 'deg');
        card.style.setProperty('--stroke-hi', st.hi.toFixed(3));
      });
    });

    /* ---------- Countdown reveal (plays once when the section scrolls into view) ---------- */
    // Fires once the top 30% of the section has scrolled into view
    gsap.timeline({ defaults: { ease: 'expo.out' }, scrollTrigger: { trigger: '#countdown', start: '30% bottom', once: true } })
      .fromTo('.cd-eyebrow', { autoAlpha: 1, '--reveal': '0%' }, { '--reveal': '130%', duration: 1.4, ease: 'power2.inOut' }, 0)
      .to('.cd-num', { yPercent: 0, duration: 1.2, stagger: 0.1 }, 0.25)
      .fromTo(['.cd-label', '.cd-divider'], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.9, ease: 'power2.out', stagger: 0.06 }, 0.8)
      .fromTo('.cd-body', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1.1 }, 1.2)
      .fromTo('.cd-date-label', { autoAlpha: 1, '--reveal': '0%' }, { '--reveal': '130%', duration: 1.4, ease: 'power2.inOut' }, 1.45)
      .to('.cd-date-value .cd-mask > span', { yPercent: 0, duration: 1.2 }, 1.65);

    /* ---------- Panel intro: border draws on (trim path), then the panel fills from page grey ----------
       Returns the panel's scroll-triggered timeline; content animations are added after PANEL_IN. */
    const PANEL_IN = 0.8; // content starts while the panel is still filling
    const panelIntro = (sel, fill = ['#222222', '#121012']) => {
      const card = $(sel);
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' }, scrollTrigger: { trigger: sel, start: '30% bottom', once: true } });
      const tr = { t: 0 }, ang = { a: 840 };
      tl.to(tr, {
          t: 360, duration: 1.1, ease: 'power2.inOut',
          onUpdate() {
            // the stroke's bright highlight rides the tip of the line as it draws
            const p = tr.t / 360;
            card.style.setProperty('--trace', tr.t.toFixed(2) + 'deg');
            card.style.setProperty('--stroke-angle', (480 + tr.t).toFixed(2) + 'deg');
            card.style.setProperty('--stroke-hi', (0.38 + 0.5 * Math.sin(Math.PI * Math.min(1, p * 1.2))).toFixed(3));
          }
        }, 0)
        .to(ang, {
          a: 875.8, duration: 0.6, ease: 'power2.out', // settle back to the resting angle (155.8deg + 2 turns)
          onUpdate() { card.style.setProperty('--stroke-angle', ang.a.toFixed(2) + 'deg'); },
          onComplete() { card.style.setProperty('--stroke-angle', '155.8deg'); card.style.setProperty('--stroke-hi', '0.38'); }
        }, 1.1)
        .fromTo(card, { backgroundColor: fill[0] }, { backgroundColor: fill[1], duration: 1.0, ease: 'power2.inOut' }, 0.35);
      return tl;
    };
    const O = PANEL_IN;

    /* ---------- Promo reveal ---------- */
    panelIntro('#promo')
      .fromTo('.p-map', { '--reveal': '0%' }, { '--reveal': '140%', duration: 2.4, ease: 'power2.inOut' }, O)
      .fromTo('.p-map img', { scale: 1.06 }, { scale: 1, duration: 2.8, ease: 'power2.out' }, O)
      .fromTo('.p-eyebrow', { autoAlpha: 1, '--reveal': '0%' }, { '--reveal': '130%', duration: 1.4, ease: 'power2.inOut' }, O + 1.0) // text last, overlapping the images slightly
      .to('.p-title .line > span', { yPercent: 0, duration: 1.2, stagger: 0.13 }, O + 1.15)
      .fromTo('.p-body', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1.1 }, O + 1.5)
      .fromTo('.p-phone', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1.4, ease: 'power2.out' }, O + 0.3)
      .fromTo('.p-pin', { autoAlpha: 0, y: -36 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'back.out(1.2)', stagger: 0.15 }, O + 0.6);

    /* ---------- Checked again reveal ---------- */
    panelIntro('#checked')
      .fromTo('.c-bg', { '--reveal': '0%' }, { '--reveal': '140%', duration: 2.4, ease: 'power2.inOut' }, O)
      .fromTo('.c-bg img', { scale: 1.06 }, { scale: 1, duration: 2.8, ease: 'power2.out' }, O)
      .fromTo('.c-fg', { autoAlpha: 0, y: 30, scale: 1.02 }, { autoAlpha: 1, y: 0, scale: 1, duration: 1.6, ease: 'power2.out', transformOrigin: '50% 100%' }, O + 0.45)
      .fromTo('.c-eyebrow', { autoAlpha: 1, '--reveal': '0%' }, { '--reveal': '130%', duration: 1.4, ease: 'power2.inOut' }, O + 1.0) // text last, overlapping the images slightly
      .to('.c-title .line > span', { yPercent: 0, duration: 1.2, stagger: 0.13 }, O + 1.15)
      .fromTo('.c-body', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1.1 }, O + 1.5);

    /* ---------- This week: heading ---------- */
    gsap.timeline({ defaults: { ease: 'expo.out' }, scrollTrigger: { trigger: '.week-head', start: '30% bottom', once: true } })
      .fromTo('.w-eyebrow', { autoAlpha: 1, '--reveal': '0%' }, { '--reveal': '130%', duration: 1.4, ease: 'power2.inOut' }, 0)
      .to('.w-title .line > span', { yPercent: 0, duration: 1.2, stagger: 0.13 }, 0.15)
      .fromTo('.w-body', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1.1 }, 0.6);

    /* ---------- This week: card draws on first, then bubbles rise 50px and type ---------- */
    const typeBubble = bubble => {
      const chars = $$('.ch', bubble);
      const t = gsap.timeline();
      t.call(() => bubble.classList.add('is-typing'))
       .call(() => bubble.classList.remove('is-typing'), null, 0.9);
      let at = 0.95;
      chars.forEach((c, i) => {
        t.to(c, { opacity: 1, duration: 0.18, ease: 'power1.out' }, at);
        const ch = c.textContent;
        at += /[.,!?]/.test(ch) ? 0.16 : ch === ' ' ? 0.05 : 0.032 + Math.random() * 0.02;
      });
      return t;
    };
    const fred = $('.bubble-fred'), ava = $('.bubble-ava');
    panelIntro('#week-card', ['rgba(0,0,0,0)', 'rgba(0,0,0,0.4)'])
      .fromTo('#week-card [data-wkc]', { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 1, ease: 'power2.out', stagger: 0.1 }, O)
      .fromTo(fred, { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 1, ease: 'power2.inOut' }, O + 0.5)
      .fromTo(ava, { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 1, ease: 'power2.inOut' }, O + 0.85)
      .add(typeBubble(fred), O + 1.4)
      .add(typeBubble(ava), '>-0.2');

    /* ---------- Why they'll love it: heading, then the 4 columns left → right ---------- */
    gsap.timeline({ defaults: { ease: 'expo.out' }, scrollTrigger: { trigger: '.love-head', start: '30% bottom', once: true } })
      .fromTo('.l2-eyebrow', { autoAlpha: 1, '--reveal': '0%' }, { '--reveal': '130%', duration: 1.4, ease: 'power2.inOut' }, 0)
      .to('.l2-title .line > span', { yPercent: 0, duration: 1.2, stagger: 0.13 }, 0.15);
    gsap.fromTo('.feature', { autoAlpha: 0, y: 50 }, {
      autoAlpha: 1, y: 0, duration: 1.1, ease: 'power3.out', stagger: 0.15,
      scrollTrigger: { trigger: '.features', start: '30% bottom', once: true }
    });

    /* ---------- On the day / After cards: keyline draws, card fills, phone rises 50px, then text ---------- */
    ['#pcard-day', '#pcard-after'].forEach((sel, i) => {
      const q = s => `${sel} ${s}`;
      panelIntro(sel, ['rgba(20,20,20,0)', 'rgb(20,20,20)'])
        .delay(i * 0.2) // the second card follows the first when they're side by side
        .fromTo(q('.pc-device'), { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 1.2, ease: 'power2.out' }, O)
        .fromTo(q('.pc-eyebrow'), { autoAlpha: 1, '--reveal': '0%' }, { '--reveal': '130%', duration: 1.4, ease: 'power2.inOut' }, O + 0.6)
        .to(q('.pc-title .line > span'), { yPercent: 0, duration: 1.2, stagger: 0.13 }, O + 0.75)
        .fromTo(q('.pc-body'), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1.1 }, O + 1.1);
    });

    /* ---------- Final call to action: eyebrow sweep, headline rises, body + button fade in ---------- */
    gsap.timeline({ defaults: { ease: 'expo.out' }, scrollTrigger: { trigger: '.final', start: '30% bottom', once: true } })
      .fromTo('.f-eyebrow', { autoAlpha: 1, '--reveal': '0%' }, { '--reveal': '130%', duration: 1.4, ease: 'power2.inOut' }, 0)
      .to('.f-title .line > span', { yPercent: 0, duration: 1.2, stagger: 0.13 }, 0.15)
      .fromTo('.f-body', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1.1 }, 0.6)
      .fromTo('.f-cta', { autoAlpha: 0, y: 20, scale: 0.96 }, { autoAlpha: 1, y: 0, scale: 1, duration: 1 }, 0.8);

    /* ---------- Footer logo fades up ---------- */
    gsap.fromTo('.footer-logo', { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 1, ease: 'power2.out', scrollTrigger: { trigger: '.site-footer', start: 'top bottom', once: true } });

    /* ---------- Scroll parallax as the hero leaves ---------- */
    const mm = gsap.matchMedia();
    mm.add({ desk: '(min-width: 1100px)', mob: '(max-width: 1099px)' }, ctx => {
      const k = ctx.conditions.desk ? 1 : 0.5;
      const h = () => hero.offsetHeight;
      gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: hero, start: 'top top+=96', end: 'bottom top', scrub: true, invalidateOnRefresh: true }
      })
        .to('.l-bg', { y: () => h() * 0.12 * k }, 0)
        .to('.l-photo', { y: () => h() * 0.1 * k }, 0)
        .to('.l-copy', { y: () => -h() * 0.05 * k, autoAlpha: 0.25 }, 0)
        .to('.l-teaser', { y: () => -h() * 0.12 * k }, 0)
        .to('.l-wordmark', { y: () => -h() * 0.2 * k }, 0);
    });
  }
}
