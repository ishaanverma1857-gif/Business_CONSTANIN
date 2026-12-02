import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import Lenis from 'lenis';
import { initDemo } from './demo.js';

gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, MotionPathPlugin);

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

gsap.defaults({ ease: 'power3.out', duration: 0.8 });
ScrollTrigger.config({ ignoreMobileResize: true });

/* ------------------------------------------------------------------ */
/* Smooth scroll                                                       */
/* ------------------------------------------------------------------ */
let lenis = null;
if (!reduce) {
  lenis = new Lenis({
    lerp: 0.12,
    wheelMultiplier: 1,
    anchors: { offset: 0, duration: 1.6, easing: (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t)) },
    autoRaf: false,
  });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* ------------------------------------------------------------------ */
/* Navigation                                                          */
/* ------------------------------------------------------------------ */
function initNav() {
  const nav = $('[data-nav]');
  if (!nav) return;
  let last = 0;
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle('is-scrolled', y > 30);
    const menuOpen = $('[data-menu-toggle]')?.getAttribute('aria-expanded') === 'true';
    nav.classList.toggle('is-hidden', !menuOpen && y > 700 && y > last + 2);
    if (y < last - 2) nav.classList.remove('is-hidden');
    last = y;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const toggle = $('[data-menu-toggle]');
  const sheet = $('[data-menu]');
  toggle?.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!open));
    sheet.hidden = open;
    if (!open) gsap.from($$('li', sheet), { y: 14, opacity: 0, stagger: 0.04, duration: 0.5 });
  });
  $$('a', sheet || document.createElement('div')).forEach((a) =>
    a.addEventListener('click', () => { toggle.setAttribute('aria-expanded', 'false'); sheet.hidden = true; }),
  );
}

/* ------------------------------------------------------------------ */
/* Logo drawing (used by loader, CTA, TBA pages)                       */
/* ------------------------------------------------------------------ */
function logoTimeline(svg, { speed = 1 } = {}) {
  const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' } });
  const drop = $('.lg-drop', svg);
  const stems = $$('.lg-stem', svg);
  const water = $$('.lg-water', svg);
  const leaves = $$('.lg-leaf', svg);
  const olives = $$('.lg-olive', svg);
  tl.fromTo(drop, { drawSVG: '0% 0%' }, { drawSVG: '0% 100%', duration: 1.0 / speed }, 0)
    .fromTo(stems, { drawSVG: '0% 0%' }, { drawSVG: '0% 100%', duration: 0.75 / speed, stagger: 0.1 }, 0.45 / speed)
    .fromTo(leaves, { scale: 0, transformOrigin: '0% 50%' }, { scale: 1, duration: 0.5 / speed, stagger: 0.035 / speed, ease: 'back.out(2.2)' }, 0.75 / speed)
    .fromTo(water, { drawSVG: '0% 0%' }, { drawSVG: '0% 100%', duration: 0.8 / speed, stagger: 0.12 }, 0.95 / speed)
    .fromTo(olives, { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.4 / speed, stagger: 0.07 / speed, ease: 'back.out(3)' }, 1.3 / speed);
  return tl;
}

/* ------------------------------------------------------------------ */
/* Loader → hero                                                       */
/* ------------------------------------------------------------------ */
function initLoader(onDone) {
  const loader = $('[data-loader]');
  if (!loader) return onDone();
  let seen = false;
  try { seen = sessionStorage.getItem('ah-intro') === '1'; } catch (e) { /* storage blocked */ }
  if (reduce || seen) {
    loader.remove();
    return onDone();
  }
  try { sessionStorage.setItem('ah-intro', '1'); } catch (e) { /* storage blocked */ }
  lenis?.stop();
  window.scrollTo(0, 0);

  const logo = $('[data-loader-logo]', loader);
  const fall = $('[data-loader-fall]', loader);
  const word = $('[data-loader-word]', loader);
  const ripples = $$('[data-loader-ripples] ellipse', loader);
  const stage = $('.loader__stage', loader);
  const skip = $('[data-loader-skip]', loader);
  skip.tabIndex = 0;

  const setCenter = () => {
    const r = stage.getBoundingClientRect();
    loader.style.setProperty('--cy', `${r.bottom}px`);
  };
  setCenter();
  loader.style.webkitMask = loader.style.mask = 'radial-gradient(circle at 50% var(--cy), transparent var(--r), #000 calc(var(--r) + 1px))';

  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    loader.remove();
    lenis?.start();
  };

  const tl = gsap.timeline({ onComplete: finish });
  tl.add(logoTimeline($('svg', logo)), 0.15)
    .from(word, { opacity: 0, y: 12, duration: 0.7 }, 1.2)
    .to({}, { duration: 0.35 })
    .addLabel('fall')
    .to(word, { opacity: 0, y: -8, duration: 0.3 }, 'fall')
    .to(logo, { scale: 0.18, opacity: 0, y: '18%', duration: 0.5, ease: 'power3.in', transformOrigin: '50% 60%' }, 'fall')
    .fromTo(fall, { opacity: 0, y: '120%', scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.2 }, 'fall+=0.3')
    .to(fall, { y: '1180%', duration: 0.42, ease: 'power2.in' }, 'fall+=0.42')
    .addLabel('splash')
    .set(fall, { opacity: 0 }, 'splash')
    .fromTo(ripples, { attr: { rx: 10, ry: 2.5 }, opacity: 1 }, { attr: { rx: 190, ry: 46 }, opacity: 0, duration: 1.2, stagger: 0.14, ease: 'power2.out' }, 'splash')
    .call(onDone, [], 'splash+=0.05')
    .fromTo(loader, { '--r': '0px' }, { '--r': '150vmax', duration: 1.25, ease: 'power3.inOut' }, 'splash+=0.08');

  skip.addEventListener('click', () => { tl.progress(1); });
}

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */
function initHero() {
  const hero = $('[data-hero]');
  if (!hero) return;
  const title = $('.hero__title', hero);
  const media = $('[data-hero-media]', hero);
  const img = $('img', media);
  const hud = $('.hero__hud', hero);
  const scan = $('[data-scan]', hud);
  const outline = $('[data-plot-outline]', hud);
  const corners = $('[data-plot-corners]', hud);
  const cross = $$('.hud__cross', hud);
  const pin = $('[data-hud-pin]', hud);
  const pump = $('[data-hud-pump]', hud);
  const card = $('[data-hud-card]', hero);
  const pumpCard = $('[data-hud-pump-card]', hero);
  const pass = $('[data-hud-pass]', hero);

  // pin HTML cards to points inside the photo-aligned SVG
  const toHero = (x, y) => {
    const m = hud.getScreenCTM();
    if (!m) return { x: 0, y: 0 };
    const pt = hud.createSVGPoint();
    pt.x = x; pt.y = y;
    const p = pt.matrixTransform(m);
    const hr = hero.getBoundingClientRect();
    return { x: p.x - hr.left, y: p.y - hr.top };
  };
  const place = () => {
    const a = toHero(945, 390);
    card.style.left = `${a.x}px`; card.style.top = `${a.y - 14}px`;
    const b = toHero(1300, 470);
    pumpCard.style.left = `${b.x}px`; pumpCard.style.top = `${b.y - 6}px`;
  };
  place();
  window.addEventListener('resize', place);

  if (reduce) {
    gsap.set([outline, corners, ...cross, pin, pump, card, pumpCard, pass], { opacity: 1 });
    return;
  }

  gsap.set($$('[data-hero-fade], [data-hero-eyebrow]', hero), { opacity: 0, y: 24 });
  gsap.set(title, { opacity: 0 });
  gsap.set(img, { scale: 1.14, transformOrigin: '50% 50%' });

  const intro = () => {
    document.fonts.ready.then(() => {
      gsap.set(title, { opacity: 1 });
      SplitText.create(title, {
        type: 'lines', mask: 'lines', linesClass: 'line',
        onSplit: (self) => gsap.from(self.lines, { yPercent: 105, duration: 1.15, stagger: 0.11, ease: 'expo.out', delay: 0.15 }),
      });
      place();
    });
    gsap.timeline()
      .to(img, { scale: 1.04, duration: 2.6, ease: 'power2.out' }, 0)
      .to('[data-hero-eyebrow]', { opacity: 1, y: 0, duration: 0.9 }, 0.1)
      .to($$('[data-hero-fade]', hero), { opacity: 1, y: 0, duration: 1, stagger: 0.12 }, 0.6)
      .to(pass, { opacity: 1, duration: 0.6 }, 1.0)
      .call(startScan, [], 1.2);
  };

  function startScan() {
    // one satellite pass reveals the flagged block, then idle passes every few seconds
    const first = gsap.timeline();
    first.set(scan, { opacity: 1, x: -40 })
      .to(scan, { x: 1900, duration: 3.2, ease: 'power1.inOut' })
      .fromTo(corners, { opacity: 1, drawSVG: '50% 50%' }, { drawSVG: '0% 100%', duration: 0.9, ease: 'power3.out' }, 1.3)
      .fromTo(outline, { opacity: 0, scale: 1.12, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: 0.8, ease: 'expo.out' }, 1.4)
      .to(cross, { opacity: 0.9, duration: 0.3 }, 1.7)
      .to(pin, { opacity: 1, duration: 0.4 }, 1.9)
      .fromTo(card, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.8, ease: 'expo.out' }, 2.1)
      .to(pump, { opacity: 1, duration: 0.4 }, 2.7)
      .fromTo(pumpCard, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.7, ease: 'expo.out' }, 2.9)
      .set(scan, { opacity: 0 });
    const idle = gsap.timeline({ repeat: -1, repeatDelay: 5, delay: 6 });
    idle.set(scan, { x: -40, opacity: 0.7 }).to(scan, { x: 1900, duration: 3.6, ease: 'none' }).set(scan, { opacity: 0 });
    ScrollTrigger.create({ trigger: hero, start: 'top bottom', end: 'bottom top', onToggle: (s) => (s.isActive ? idle.resume() : idle.pause()) });
  }

  // scroll: photo drifts slower than content; overlays fade out
  gsap.to(media, { yPercent: 18, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to([$('.hero__content', hero), $('[data-hero-overlay]', hero)], { y: -90, opacity: 0, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: '70% top', scrub: true } });

  return intro;
}

/* ------------------------------------------------------------------ */
/* Generic reveals                                                     */
/* ------------------------------------------------------------------ */
function initSplits() {
  const heads = $$('[data-split]').filter((el) => !el.closest('[data-hero]'));
  if (reduce) return;
  document.fonts.ready.then(() => {
    heads.forEach((el) => {
      SplitText.create(el, {
        type: 'lines', mask: 'lines', linesClass: 'line', autoSplit: true,
        aria: /^H[1-6]$/.test(el.tagName) ? 'auto' : 'none',
        onSplit: (self) => gsap.from(self.lines, {
          yPercent: 105, duration: 1.1, stagger: 0.1, ease: 'expo.out',
          scrollTrigger: el.closest('.tba') ? undefined : { trigger: el, start: 'top 85%', once: true },
          delay: el.closest('.tba') ? 0.6 : 0,
        }),
      });
    });
  });
}

function initReveals() {
  if (reduce) return;
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 88%',
    once: true,
    onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1, stagger: 0.09, ease: 'expo.out', overwrite: true }),
  });
}

function formatNum(n, fmt) {
  return fmt === 'thousands' ? Math.round(n).toLocaleString('en-US') : String(Math.round(n));
}
function initCounters() {
  $$('[data-count]').forEach((el) => {
    const target = parseFloat(el.dataset.count);
    const fmt = el.dataset.format;
    if (reduce) { el.textContent = formatNum(target, fmt); return; }
    const o = { v: 0 };
    el.textContent = formatNum(0, fmt);
    gsap.to(o, {
      v: target, duration: 1.8, ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      onUpdate: () => { el.textContent = formatNum(o.v, fmt); },
    });
  });
}

/* ------------------------------------------------------------------ */
/* Morning                                                             */
/* ------------------------------------------------------------------ */
function initMorning() {
  const big = $('[data-words]');
  if (!big) return;
  const words = big.textContent.trim().split(/\s+/);
  big.innerHTML = words.map((w) => `<span class="w">${w}</span>`).join(' ');
  if (reduce) return;
  gsap.to($$('.w', big), {
    color: '#23301d', stagger: 0.1, ease: 'none',
    scrollTrigger: { trigger: big, start: 'top 78%', end: 'bottom 40%', scrub: true },
  });
  const arc = $('[data-heat-arc]');
  const num = $('[data-heat-num]');
  const sun = $('[data-heat-sun]');
  const o = { t: 22 };
  gsap.timeline({ scrollTrigger: { trigger: '.morning__grid', start: 'top 75%', end: 'bottom 35%', scrub: true } })
    .fromTo(arc, { attr: { 'stroke-dashoffset': 100 } }, { attr: { 'stroke-dashoffset': 6 }, ease: 'none' }, 0)
    .fromTo(o, { t: 22 }, { t: 34, ease: 'none', onUpdate: () => (num.textContent = Math.round(o.t)) }, 0)
    .fromTo(sun, { rotate: 0, scale: 0.85 }, { rotate: 90, scale: 1.08, ease: 'none' }, 0);
}

/* ------------------------------------------------------------------ */
/* How it works                                                        */
/* ------------------------------------------------------------------ */
function initHow() {
  const stage = $('[data-how-stage]');
  if (!stage) return;
  const wires = $$('[data-wire]', stage);
  const srcs = $$('[data-how-src]', stage);
  const model = $('[data-how-model]', stage);
  const calib = $('[data-how-calib]', stage);
  const outs = $$('[data-how-out]', stage);
  const glow = $('.how__model-glow', stage);
  const group = $('[data-particles]', stage);
  const desktop = window.matchMedia('(min-width: 1001px)').matches;
  if (reduce) return;

  if (desktop) {
    const tl = gsap.timeline({
      scrollTrigger: { trigger: stage, start: 'top 78%', end: 'bottom 70%', scrub: 0.8 },
      defaults: { ease: 'power2.out' },
    });
    tl.from(srcs, { opacity: 0, x: -40, stagger: 0.15, duration: 0.6 }, 0)
      .from(wires.slice(0, 3), { drawSVG: '0%', duration: 0.7, stagger: 0.1 }, 0.35)
      .from(model, { opacity: 0, scale: 0.88, duration: 0.6 }, 0.8)
      .to(glow, { opacity: 1, duration: 0.5 }, 1.1)
      .from(calib, { opacity: 0, y: 30, duration: 0.5 }, 1.0)
      .from(wires[5], { drawSVG: '0%', duration: 0.4 }, 1.2)
      .from(wires.slice(3, 5), { drawSVG: '0%', duration: 0.6, stagger: 0.1 }, 1.3)
      .from(outs, { opacity: 0, x: 40, stagger: 0.15, duration: 0.6 }, 1.55);

    // flowing data particles
    const ns = 'http://www.w3.org/2000/svg';
    const flows = gsap.timeline({ paused: true });
    wires.forEach((w, i) => {
      for (let k = 0; k < 3; k++) {
        const c = document.createElementNS(ns, 'circle');
        c.setAttribute('r', i === 5 ? '3' : '3.6');
        c.setAttribute('class', i >= 3 ? 'particle particle--warm' : 'particle');
        group.appendChild(c);
        flows.fromTo(c, { opacity: 0 }, {
          motionPath: { path: w, align: w, alignOrigin: [0.5, 0.5] },
          opacity: 1, duration: i === 5 ? 1.4 : 2.2, ease: 'none', repeat: -1,
          keyframes: { opacity: [0, 1, 1, 0] },
        }, (i >= 3 ? 1.1 : 0) + k * 0.73);
      }
    });
    ScrollTrigger.create({ trigger: stage, start: 'top 60%', end: 'bottom top', onToggle: (s) => (s.isActive ? flows.play() : flows.pause()) });
  } else {
    gsap.from([...srcs, model, calib, ...outs], {
      opacity: 0, y: 30, stagger: 0.1, duration: 0.8, ease: 'expo.out',
      scrollTrigger: { trigger: stage, start: 'top 80%', once: true },
    });
  }
}

/* ------------------------------------------------------------------ */
/* Records                                                             */
/* ------------------------------------------------------------------ */
function initRecords() {
  const table = $('[data-rtable]');
  if (!table) return;
  if (!reduce) {
    gsap.from(table, { y: 60, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: table, start: 'top 85%', once: true } });
    gsap.from($$('[data-row]', table), {
      opacity: 0, x: -24, stagger: 0.1, duration: 0.7, delay: 0.35,
      scrollTrigger: { trigger: table, start: 'top 80%', once: true },
    });
  }

  const toCSV = () => {
    const rows = $$('tr', table).map((tr) => $$('th,td', tr).map((c) => `"${c.textContent.trim().replace(/"/g, '""')}"`).join(','));
    return `# AgroHydro Telemetry — demo data\n${rows.join('\n')}\n`;
  };
  $$('[data-export]', table).forEach((btn) => {
    const fill = $('.xbtn__fill', btn);
    const lbl = $('.xbtn__lbl', btn);
    const orig = lbl.textContent;
    btn.addEventListener('click', () => {
      const kind = btn.dataset.export;
      gsap.timeline()
        .fromTo(fill, { scaleX: 0 }, { scaleX: 1, duration: reduce ? 0 : 0.7, ease: 'power2.inOut' })
        .call(() => {
          if (kind === 'csv') {
            const url = URL.createObjectURL(new Blob([toCSV()], { type: 'text/csv' }));
            const a = Object.assign(document.createElement('a'), { href: url, download: 'agrohydro-demo-records.csv' });
            document.body.appendChild(a); a.click(); a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
          } else {
            window.print();
          }
          lbl.textContent = kind === 'csv' ? 'CSV ready' : 'PDF ready';
        })
        .to(fill, { scaleX: 0, transformOrigin: 'right', duration: 0.5, delay: 1.2 })
        .call(() => { lbl.textContent = orig; gsap.set(fill, { transformOrigin: 'left' }); });
    });
  });
}

/* ------------------------------------------------------------------ */
/* Value calculator                                                    */
/* ------------------------------------------------------------------ */
function initCalc() {
  const calc = $('[data-calc]');
  if (!calc) return;
  const range = $('[data-calc-range]', calc);
  const out = $('[data-calc-members]', calc);
  const us = $('[data-calc-us]', calc);
  const bar = $('[data-calc-bar-us]', calc);
  const bwrap = bar.parentElement;
  const update = () => {
    const n = +range.value;
    const per = 4500 / n;
    out.textContent = n;
    us.textContent = Math.round(per).toLocaleString('en-US');
    const w = Math.max(3, Math.min(100, (per / 950) * 100));
    bar.style.width = `${w}%`;
    bwrap.style.setProperty('--w', `${w}%`);
    range.style.setProperty('--p', `${((n - range.min) / (range.max - range.min)) * 100}%`);
  };
  range.addEventListener('input', update);
  update();
}

/* ------------------------------------------------------------------ */
/* Pilot season                                                        */
/* ------------------------------------------------------------------ */
function initPilot() {
  const season = $('[data-season]');
  if (!season || reduce) return;
  const tl = gsap.timeline({ scrollTrigger: { trigger: season, start: 'top 80%', end: 'bottom 60%', scrub: 0.8 } });
  tl.from('[data-season-path]', { drawSVG: '0%', ease: 'none', duration: 1 }, 0);
  $$('[data-season-phase]', season).forEach((ph, i) => {
    tl.from(ph, { opacity: 0, y: 30, duration: 0.3 }, i * 0.25)
      .from($('.season__dot', ph), { scale: 0, duration: 0.2, ease: 'back.out(3)' }, i * 0.25);
  });
}

/* ------------------------------------------------------------------ */
/* Impact flips, CTA, TBA, magnetic                                    */
/* ------------------------------------------------------------------ */
function initFlips() {
  $$('[data-flip]').forEach((b) => b.addEventListener('click', () => b.classList.toggle('is-flipped')));
}

function initLogoDraws() {
  const cta = $('[data-cta-logo] svg');
  if (cta && !reduce) {
    const tl = logoTimeline(cta).pause();
    ScrollTrigger.create({ trigger: cta, start: 'top 85%', once: true, onEnter: () => tl.play() });
  }
  const tba = $('[data-tba-logo] svg');
  if (tba && !reduce) {
    logoTimeline(tba).delay(0.2);
    gsap.from($$('.tba .eyebrow, .tba .lede, .tba .btn'), { opacity: 0, y: 20, stagger: 0.12, duration: 1, delay: 1.1, ease: 'expo.out' });
  }
}

function initMagnetic() {
  if (!finePointer || reduce) return;
  $$('[data-magnetic]').forEach((el) => {
    const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * 0.25);
      yTo((e.clientY - (r.top + r.height / 2)) * 0.35);
    });
    el.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
  });
}

/* ------------------------------------------------------------------ */
/* Soil band — frame opens to full bleed as it scrolls in              */
/* ------------------------------------------------------------------ */
function initSoil() {
  const frame = $('[data-soil-frame]');
  if (!frame || reduce) return;
  const img = $('img', frame);
  gsap.fromTo(frame,
    { scale: 0.86, borderRadius: 28 },
    { scale: 1, borderRadius: 0, ease: 'none', scrollTrigger: { trigger: frame, start: 'top 95%', end: 'top 20%', scrub: true } });
  gsap.fromTo(img, { scale: 1.22, yPercent: -6 }, { scale: 1, yPercent: 6, ease: 'none', scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from($$('[data-soil-fade]', frame), { opacity: 0, y: 24, stagger: 0.15, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: frame, start: 'top 35%', once: true } });
  gsap.from($('[data-soil-probe]', frame), { opacity: 0, scale: 0.6, duration: 0.8, ease: 'back.out(2)', scrollTrigger: { trigger: frame, start: 'top 30%', once: true } });
}

/* ------------------------------------------------------------------ */
/* Page transitions & deep links                                       */
/* ------------------------------------------------------------------ */
function initPageTransitions() {
  const curtain = $('[data-curtain]');
  const crossDocVT = 'onpagereveal' in window && CSS.supports?.('view-transition-name: a');
  // Fallback for browsers without cross-document View Transitions: a soft curtain.
  if (!crossDocVT && curtain && !reduce) {
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      const samePage = url.pathname.replace(/index\.html$/, '') === location.pathname.replace(/index\.html$/, '');
      if (samePage) return; // in-page anchors are handled by Lenis
      e.preventDefault();
      curtain.classList.add('is-on');
      setTimeout(() => { location.href = url.href; }, 320);
    });
    window.addEventListener('pageshow', () => curtain.classList.remove('is-on'));
  }
}

function landOnHash() {
  const id = decodeURIComponent(location.hash.slice(1));
  if (!id) return;
  const target = document.getElementById(id);
  if (!target) return;
  // wait for pins/spacers to exist, then land precisely
  requestAnimationFrame(() => {
    ScrollTrigger.refresh();
    if (lenis) lenis.scrollTo(target, { immediate: true, force: true });
    else target.scrollIntoView();
  });
}

/* ------------------------------------------------------------------ */
/* Boot                                                                */
/* ------------------------------------------------------------------ */
initNav();
const heroIntro = initHero();
initSplits();
initReveals();
initCounters();
initMorning();
initHow();
initDemo({ gsap, ScrollTrigger, reduce });
initSoil();
initRecords();
initCalc();
initPilot();
initFlips();
initLogoDraws();
initMagnetic();
initPageTransitions();
initLoader(() => heroIntro && heroIntro());

window.addEventListener('load', () => { ScrollTrigger.refresh(); landOnHash(); });
document.fonts?.ready.then(() => ScrollTrigger.refresh());
