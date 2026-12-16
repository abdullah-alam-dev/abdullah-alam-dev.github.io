/* Abdullah Alam — portfolio interactions. Vanilla JS, no dependencies. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const mqRM = matchMedia('(prefers-reduced-motion: reduce)');
  let RM = mqRM.matches;
  const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const root = document.documentElement;

  /* ---------- toast ---------- */
  const toastEl = $('.toast');
  let toastT;
  function toast(msg, ms = 2600) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('show'), ms);
  }

  /* ---------- theme ---------- */
  const themeBtn = $('.theme-toggle');
  const metaTheme = $('meta[name="theme-color"]');
  function applyTheme(t) {
    root.dataset.theme = t;
    themeBtn.setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    metaTheme.setAttribute('content', t === 'dark' ? '#05060f' : '#f6f4ff');
  }
  applyTheme(root.dataset.theme || 'dark');
  themeBtn.addEventListener('click', () => {
    const t = root.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(t);
    try { localStorage.setItem('theme', t); } catch (e) { /* private mode */ }
  });

  /* ---------- nav ---------- */
  const nav = $('.nav');
  const navToggle = $('.nav-toggle');
  const navList = $('#nav-links');
  const closeMenu = () => { navList.classList.remove('open'); navToggle.setAttribute('aria-expanded', 'false'); };
  navToggle.addEventListener('click', () => {
    const open = navList.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(open));
  });
  navList.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

  const navLinks = $$('#nav-links a');
  const spy = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      navLinks.forEach(a => {
        const on = a.getAttribute('href') === '#' + en.target.id;
        a.classList.toggle('active', on);
        if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  navLinks.forEach(a => { const s = $(a.getAttribute('href')); if (s) spy.observe(s); });

  /* ---------- scroll: progress, nav, parallax, journey ---------- */
  const prog = $('.scroll-progress');
  const heroCopy = $('.hero-copy');
  const orbitStage = $('.orbit-stage');
  const journey = $('.journey');
  let ticking = false;
  function onScroll() {
    const y = scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    prog.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    nav.classList.toggle('scrolled', y > 20);
    if (!RM && y < innerHeight * 1.2) {
      heroCopy.style.transform = `translate3d(0,${y * 0.18}px,0)`;
      orbitStage.style.transform = `translate3d(0,${y * 0.08}px,0) scale(${1 - Math.min(y / innerHeight, 1) * 0.08})`;
    }
    if (journey) {
      const r = journey.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.75 - r.top) / r.height));
      journey.style.setProperty('--draw', RM ? 1 : p.toFixed(3));
    }
    ticking = false;
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------- cursor glow ---------- */
  const glow = $('.cursor-glow');
  if (FINE && !RM) {
    addEventListener('pointermove', e => {
      glow.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`;
    }, { passive: true });
  }

  /* ---------- visibility helper: run loops only on screen ---------- */
  function whenVisible(el, onChange) {
    let vis = false;
    const io = new IntersectionObserver(([en]) => { vis = en.isIntersecting; onChange(vis && !document.hidden); });
    io.observe(el);
    document.addEventListener('visibilitychange', () => onChange(vis && !document.hidden));
  }

  /* ---------- starfield ---------- */
  const hero = $('.hero');
  const cvs = $('.starfield');
  const ctx = cvs.getContext('2d');
  let stars = [], W = 0, H = 0, DPR = 1, starRAF = 0, px = 0, py = 0;
  function sizeStars() {
    DPR = Math.min(devicePixelRatio || 1, 1.5);
    W = cvs.clientWidth; H = cvs.clientHeight;
    cvs.width = W * DPR; cvs.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const n = Math.round(Math.min(220, (W * H) / 6000));
    const cols = ['#ffffff', '#c4b5fd', '#a5f3fc', '#fbcfe8'];
    stars = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H, z: Math.random() * 0.9 + 0.1,
      r: Math.random() * 1.3 + 0.3, t: Math.random() * 6.28, s: Math.random() * 0.02 + 0.005,
      c: cols[(Math.random() * cols.length) | 0]
    }));
  }
  function drawStars() {
    ctx.clearRect(0, 0, W, H);
    for (const s of stars) {
      s.t += s.s;
      const a = 0.35 + Math.sin(s.t) * 0.35 + 0.3;
      let x = s.x + px * s.z * 18, y = s.y + py * s.z * 18 - (RM ? 0 : (s.z * 0.15));
      if (!RM) { s.y -= s.z * 0.06; if (s.y < -5) { s.y = H + 5; s.x = Math.random() * W; } }
      ctx.globalAlpha = Math.max(0, Math.min(1, a));
      ctx.fillStyle = s.c;
      ctx.beginPath(); ctx.arc(x, y, s.r * s.z + 0.2, 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function loopStars() { drawStars(); starRAF = requestAnimationFrame(loopStars); }
  sizeStars(); drawStars();
  let rsT; addEventListener('resize', () => { clearTimeout(rsT); rsT = setTimeout(() => { sizeStars(); drawStars(); }, 150); });
  if (FINE) hero.addEventListener('pointermove', e => { px = e.clientX / innerWidth - 0.5; py = e.clientY / innerHeight - 0.5; }, { passive: true });

  /* ---------- orbit ---------- */
  const svgNS = 'http://www.w3.org/2000/svg';
  const orbs = $$('.orb').map(el => ({ el, r: +el.dataset.r, sp: +el.dataset.speed, ph: +el.dataset.phase, c: el.style.getPropertyValue('--c') }));
  const wires = $('.wires');
  orbs.forEach(o => {
    const l = document.createElementNS(svgNS, 'line');
    l.setAttribute('x1', 0); l.setAttribute('y1', 0);
    l.style.setProperty('--wc', o.c);
    wires.appendChild(l); o.line = l;
  });
  let orbitT = 0, orbitRAF = 0, last = 0, orbitPaused = false;
  function placeOrbs() {
    orbs.forEach(o => {
      const a = o.ph + orbitT * o.sp;
      const x = Math.cos(a) * o.r, y = Math.sin(a) * o.r * 0.92;
      o.el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      o.line.setAttribute('x2', x.toFixed(1)); o.line.setAttribute('y2', y.toFixed(1));
    });
  }
  function loopOrbit(ts) {
    const dt = last ? Math.min((ts - last) / 1000, 0.05) : 0; last = ts;
    if (!orbitPaused) orbitT += dt;
    placeOrbs();
    orbitRAF = requestAnimationFrame(loopOrbit);
  }
  placeOrbs();
  $('.orbs').addEventListener('pointerenter', () => { orbitPaused = true; }, true);
  $('.orbs').addEventListener('pointerleave', () => { orbitPaused = false; }, true);
  $('.orbs').addEventListener('focusin', () => { orbitPaused = true; });
  $('.orbs').addEventListener('focusout', () => { orbitPaused = false; });

  whenVisible(hero, on => {
    cancelAnimationFrame(starRAF); cancelAnimationFrame(orbitRAF); last = 0;
    if (on && !RM) { starRAF = requestAnimationFrame(loopStars); orbitRAF = requestAnimationFrame(loopOrbit); }
  });

  /* ---------- typer ---------- */
  const typer = $('.typer-text');
  const lines = JSON.parse(typer.dataset.lines);
  if (!RM) {
    let li = 0, ci = lines[0].length, del = true;
    const step = () => {
      const line = lines[li];
      if (del) {
        ci--; typer.textContent = line.slice(0, ci);
        if (ci <= 0) { del = false; li = (li + 1) % lines.length; }
        setTimeout(step, 28);
      } else {
        ci++; typer.textContent = lines[li].slice(0, ci);
        if (ci >= lines[li].length) { del = true; setTimeout(step, 2200); } else setTimeout(step, 55);
      }
    };
    setTimeout(step, 2600);
  }

  /* ---------- magnetic buttons + tilt ---------- */
  if (FINE && !RM) {
    $$('.magnetic').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        b.style.setProperty('--mx', ((e.clientX - r.left - r.width / 2) * 0.25).toFixed(1) + 'px');
        b.style.setProperty('--my', ((e.clientY - r.top - r.height / 2) * 0.35).toFixed(1) + 'px');
      });
      b.addEventListener('pointerleave', () => { b.style.setProperty('--mx', '0px'); b.style.setProperty('--my', '0px'); });
    });
    $$('.tilt').forEach(c => {
      c.addEventListener('pointermove', e => {
        const r = c.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.setProperty('--ry', ((x - 0.5) * 10).toFixed(2) + 'deg');
        c.style.setProperty('--rx', ((0.5 - y) * 8).toFixed(2) + 'deg');
        c.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
        c.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      });
      c.addEventListener('pointerleave', () => { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
    });
  }

  /* ---------- reveal, counters, rings, bars ---------- */
  function countUp(el) {
    const to = parseFloat(el.dataset.count), dec = +(el.dataset.decimals || 0);
    const fmt = v => dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-US');
    if (RM) { el.textContent = fmt(to); return; }
    const dur = 1600, t0 = performance.now();
    const tick = now => {
      const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(to * e);
      if (p < 1) requestAnimationFrame(tick); else el.textContent = fmt(to);
    };
    requestAnimationFrame(tick);
  }
  // counters start from 0 only when JS is running (no-JS shows final numbers)
  $$('[data-count]').forEach(el => { el.textContent = (+(el.dataset.decimals || 0)) ? (0).toFixed(+el.dataset.decimals) : '0'; });
  const revealIO = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target;
      el.classList.add('in');
      $$('[data-count]', el).forEach(countUp);
      if (el.matches('[data-count]')) countUp(el);
      $$('.ring', el).forEach(r => { $('.bar', r).style.strokeDashoffset = (314.16 * (1 - parseFloat(r.dataset.value))).toFixed(2); });
      $$('.bars', el).forEach(b => b.classList.add('in'));
      revealIO.unobserve(el);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach(el => revealIO.observe(el));

  /* ---------- tiny scene clocks (only while visible) ---------- */
  function sceneClock(sel, fn, ms) {
    const el = $(sel); if (!el || RM) return;
    let id = 0, n = 0;
    whenVisible(el.closest('.scene'), on => { clearInterval(id); if (on) id = setInterval(() => fn(el, ++n), ms); });
  }
  sceneClock('.tc', (el, n) => { el.textContent = String(n % 60).padStart(2, '0'); }, 1000);
  sceneClock('.dc', (el, n) => { el.textContent = String((n % 14) + 1).padStart(2, '0'); }, 900);

  /* ---------- copy email ---------- */
  $$('.copy-email').forEach(btn => btn.addEventListener('click', async () => {
    const email = btn.dataset.email;
    let ok = false;
    try { await navigator.clipboard.writeText(email); ok = true; } catch (e) {
      const ta = document.createElement('textarea'); ta.value = email; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
      try { ok = document.execCommand('copy'); } catch (e2) { ok = false; }
      ta.remove();
    }
    const label = $('span', btn);
    label.textContent = ok ? 'Copied ✓' : email;
    toast(ok ? `Copied ${email}` : `Email: ${email}`);
    setTimeout(() => { label.textContent = 'Copy email'; }, 2200);
  }));

  /* ---------- easter egg: type "verify" or Konami ---------- */
  const konami = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let keys = [], typed = '';
  document.addEventListener('keydown', e => {
    if (e.target.closest && e.target.closest('input,textarea,[contenteditable]')) return;
    keys = [...keys, e.key.length === 1 ? e.key.toLowerCase() : e.key].slice(-konami.length);
    typed = (typed + (e.key.length === 1 ? e.key.toLowerCase() : '')).slice(-6);
    if (typed === 'verify' || keys.join() === konami.join()) { typed = ''; keys = []; celebrate(); }
  });
  window.verify = celebrate;

  const conf = $('.confetti');
  const cctx = conf.getContext('2d');
  let confRAF = 0;
  function celebrate() {
    toast('✓ Verified — 408 flagship tests · 235 golden eval cases · faithfulness 1.000', 4200);
    if (RM) return;
    cancelAnimationFrame(confRAF);
    const w = conf.width = innerWidth, h = conf.height = innerHeight;
    const cols = ['#a78bfa', '#22d3ee', '#f472b6', '#fbbf24', '#34d399', '#ffffff'];
    const ps = Array.from({ length: 170 }, (_, i) => {
      const fromLeft = i % 2 === 0;
      return {
        x: fromLeft ? 0 : w, y: h * 0.75,
        vx: (fromLeft ? 1 : -1) * (Math.random() * 9 + 4), vy: -(Math.random() * 14 + 8),
        r: Math.random() * 6 + 3, a: Math.random() * 6.28, va: (Math.random() - 0.5) * 0.3,
        c: cols[i % cols.length], check: Math.random() < 0.15
      };
    });
    const t0 = performance.now();
    const frame = now => {
      const el = now - t0;
      cctx.clearRect(0, 0, w, h);
      cctx.globalAlpha = Math.max(0, 1 - Math.max(0, el - 2600) / 900);
      for (const p of ps) {
        p.vy += 0.32; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.a += p.va;
        cctx.save(); cctx.translate(p.x, p.y); cctx.rotate(p.a); cctx.fillStyle = p.c;
        if (p.check) { cctx.font = 'bold 18px system-ui'; cctx.fillText('✓', -6, 6); }
        else cctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2);
        cctx.restore();
      }
      if (el < 3500) confRAF = requestAnimationFrame(frame); else cctx.clearRect(0, 0, w, h);
    };
    confRAF = requestAnimationFrame(frame);
  }

  /* ---------- reduced-motion changes at runtime ---------- */
  mqRM.addEventListener && mqRM.addEventListener('change', e => { RM = e.matches; if (RM) { cancelAnimationFrame(starRAF); cancelAnimationFrame(orbitRAF); } });

  /* ---------- offline (PWA-lite) ---------- */
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
})();
