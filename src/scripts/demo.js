// Scroll-driven product story: one grove, one alert, one decision.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export function initDemo({ gsap, ScrollTrigger, reduce }) {
  const root = $('[data-demo]');
  if (!root) return;

  const pin = $('[data-demo-pin]', root);
  const viewport = $('[data-demo-viewport]', root);
  const stage = $('[data-demo-stage]', root);
  const steps = $$('[data-demo-steps] li', root);
  const caps = $$('[data-cap]', root);
  const progress = $('[data-demo-progress]', root);
  const map = $('[data-map]', root);
  const world = $('[data-map-world]', root);
  const tip = $('[data-map-tip]', root);
  const panel = $('[data-panel]', root);
  const draft = $('[data-draft]', root);
  const plotsData = JSON.parse($('#plots-data')?.textContent || '[]');
  const byId = Object.fromEntries(plotsData.map((p) => [p.id, p]));

  const plotBtn = (id) => $(`[data-plot="${id}"]`, root);
  const parcel = (id) => $(`[data-mparcel="${id}"]`, root);

  /* ---------- responsive scaling of the fixed-size stage ---------- */
  const mqDesktop = window.matchMedia('(min-width: 901px)');
  const fit = () => {
    const desktop = mqDesktop.matches;
    stage.classList.toggle('is-stacked', !desktop);
    const W = desktop ? 1280 : 940;
    const H = desktop ? 700 : 1620;
    const cw = viewport.clientWidth || root.clientWidth;
    let s = (cw - (desktop ? 32 : 0)) / W;
    if (desktop) {
      const avail = window.innerHeight - viewport.offsetTop - 20;
      s = Math.min(s, avail / H);
    }
    s = Math.min(s, 1.15);
    stage.style.setProperty('--s', s.toFixed(4));
    viewport.style.height = `${H * s}px`;
    stage.dataset.scale = s;
  };
  fit();
  window.addEventListener('resize', () => { fit(); ScrollTrigger.refresh(); });

  /* ---------- interactive map: list ↔ parcel linking ---------- */
  const highlight = (id, on) => {
    plotBtn(id)?.classList.toggle('is-hl', on);
    parcel(id)?.classList.toggle('is-hl', on);
    if (on) showTip(id); else tip.hidden = true;
  };
  const showTip = (id) => {
    const p = byId[id];
    const el = parcel(id);
    if (!p || !el) return;
    const s = parseFloat(stage.dataset.scale) || 1;
    const host = tip.parentElement.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    tip.innerHTML = `<b>${p.name}</b>${p.crop} · ${p.place}<br>${p.statusLabel} — ${p.reason}`;
    tip.style.left = `${(r.left + r.width / 2 - host.left) / s}px`;
    tip.style.top = `${(r.top - host.top) / s}px`;
    tip.hidden = false;
  };
  plotsData.forEach(({ id }) => {
    [plotBtn(id), parcel(id)].forEach((el) => {
      if (!el) return;
      el.addEventListener('pointerenter', () => highlight(id, true));
      el.addEventListener('pointerleave', () => highlight(id, false));
      el.addEventListener('focus', () => highlight(id, true));
      el.addEventListener('blur', () => highlight(id, false));
      el.addEventListener('click', () => { highlight(id, true); });
    });
  });

  /* ---------- step UI ---------- */
  let current = -1;
  const setStep = (i) => {
    if (i === current) return;
    current = i;
    steps.forEach((li, k) => { li.classList.toggle('is-active', k === i); li.classList.toggle('is-done', k < i); });
    caps.forEach((c, k) => c.classList.toggle('is-active', k === i));
  };

  /* ---------- the story timeline ---------- */
  const nordBtn = plotBtn('nord');
  const nordParcel = parcel('nord');
  const others = plotsData.filter((p) => p.id !== 'nord');
  const otherBtns = others.map((p) => plotBtn(p.id));
  const otherParcels = others.map((p) => parcel(p.id));
  const rows = $$('[data-panel-row]', panel);
  const textarea = $('textarea', draft);
  const card = $('.draft__card', draft);
  const prepare = $('[data-prepare]', panel);
  const send = $('[data-send]', draft);
  const flyer = $('[data-flyer]', root);
  const bubbleIn = $('[data-bubble-in]', root);
  const bubbleOut = $('[data-bubble-out]', root);
  const typing = $('[data-typing]', root);
  const field = $('[data-field]', root);
  const hand = $('[data-field-hand]', root);
  const drops = $$('[data-field-drops] i', root);
  const histNew = $('[data-hist-new]', panel);
  const pinMark = $('[data-map-pin]', root);

  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.out', duration: 0.6 } });

  // 1 · FLAG
  tl.addLabel('flag', 0)
    .to(otherBtns, { opacity: 0.45, duration: 0.6 }, 0.2)
    .to(otherParcels, { opacity: 0.45, duration: 0.6 }, 0.2)
    .call(() => nordBtn.classList.add('is-selected'), [], 0.3)
    .call(() => nordBtn.classList.remove('is-selected'), [], 0.29)
    .fromTo(pinMark, { scale: 1 }, { scale: 1.8, duration: 0.5, yoyo: true, repeat: 1, ease: 'sine.inOut', svgOrigin: '305 165' }, 0.4)
    .to({}, { duration: 0.8 })

  // 2 · REVIEW
    .addLabel('review', 2)
    .to(world, { scale: 2.2, x: -526, y: -153, svgOrigin: '0 0', duration: 1.3, ease: 'power3.inOut' }, 'review')
    .to(panel, { xPercent: -115, duration: 1, ease: 'expo.out' }, 'review+=0.5')
    .from(rows, { opacity: 0, y: 14, stagger: 0.12, duration: 0.5 }, 'review+=0.9')
    .to({}, { duration: 1.2 })

  // 3 · MESSAGE
    .addLabel('message', 5.2)
    .to(prepare, { scale: 0.95, duration: 0.15, yoyo: true, repeat: 1 }, 'message')
    .to(draft, { opacity: 1, duration: 0.4 }, 'message+=0.25')
    .from(card, { y: 30, scale: 0.96, duration: 0.6, ease: 'expo.out' }, 'message+=0.25')
    .fromTo(textarea, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1.1, ease: 'steps(6)' }, 'message+=0.7')
    .to(send, { scale: 0.93, duration: 0.15, yoyo: true, repeat: 1 }, 'message+=2')
    .to(draft, { opacity: 0, duration: 0.35 }, 'message+=2.35')
    .fromTo(flyer, { x: 700, y: 330, opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.2 }, 'message+=2.2')
    .to(flyer, { motionPath: { path: [{ x: 700, y: 330 }, { x: 860, y: 90 }, { x: 1000, y: 150 }], curviness: 1.3 }, duration: 0.9, ease: 'power2.inOut' }, 'message+=2.4')
    .to(flyer, { opacity: 0, scale: 0.4, duration: 0.2 }, 'message+=3.25')
    .fromTo(bubbleIn, { opacity: 0, y: 18, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, transformOrigin: '0% 0%' }, 'message+=3.3')
    .to({}, { duration: 0.8 })

  // 4 · FIELD CHECK
    .addLabel('field', 10)
    .fromTo(field, { opacity: 0, scale: 0.7, rotate: -8 }, { opacity: 1, scale: 1, rotate: 0, duration: 0.7, ease: 'back.out(1.6)' }, 'field')
    .from(hand, { scale: 1.35, duration: 1.1, ease: 'power2.out' }, 'field')
    .from(drops, { scale: 0, transformOrigin: '50% 100%', stagger: 0.15, duration: 0.4, ease: 'back.out(3)' }, 'field+=0.8')
    .to(typing, { opacity: 1, duration: 0.25 }, 'field+=1.4')
    .to(typing, { opacity: 0, duration: 0.2 }, 'field+=2.3')
    .set(typing, { display: 'none' }, 'field+=2.5')
    .fromTo(bubbleOut, { opacity: 0, y: 18, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, transformOrigin: '100% 0%' }, 'field+=2.5')
    .to({}, { duration: 0.6 })

  // 5 · RECORD
    .addLabel('record', 14)
    .to(field, { opacity: 0, scale: 0.85, duration: 0.5 }, 'record')
    .set(histNew, { display: 'grid' }, 'record+=0.3')
    .from(histNew, { opacity: 0, x: -14, duration: 0.6 }, 'record+=0.3')
    .to($('.status--check', nordBtn), { opacity: 0, duration: 0.3 }, 'record+=0.6')
    .to($('.plot__st-after', nordBtn), { opacity: 1, duration: 0.3 }, 'record+=0.75')
    .to($('.panel__st .status--check', panel), { opacity: 0, duration: 0.3 }, 'record+=0.6')
    .to($('.panel__st-after', panel), { opacity: 1, duration: 0.3 }, 'record+=0.75')
    .to($('.mparcel__tint--after', nordParcel), { opacity: 1, duration: 0.6 }, 'record+=0.6')
    .to(pinMark, { opacity: 0, duration: 0.4 }, 'record+=0.6')
    .call(() => nordBtn.classList.add('is-resolved'), [], 'record+=0.7')
    .call(() => nordBtn.classList.remove('is-resolved'), [], 'record+=0.69')
    .to(otherBtns, { opacity: 1, duration: 0.6 }, 'record+=1')
    .to(otherParcels, { opacity: 1, duration: 0.6 }, 'record+=1')
    .to({}, { duration: 1.2 });

  const labels = ['flag', 'review', 'message', 'field', 'record'].map((l) => tl.labels[l]);
  const syncUI = () => {
    const t = tl.time();
    let i = 0;
    labels.forEach((lt, k) => { if (t >= lt - 0.05) i = k; });
    setStep(i);
    progress.style.transform = `scaleX(${tl.progress()})`;
    // class-based states that must follow scrub direction
    nordBtn.classList.toggle('is-selected', t >= 0.3);
    nordBtn.classList.toggle('is-resolved', t >= labels[4] + 0.7);
  };
  tl.eventCallback('onUpdate', syncUI);

  if (reduce) {
    tl.progress(1);
    syncUI();
    return;
  }

  const mm = gsap.matchMedia();
  mm.add('(min-width: 901px)', () => {
    const st = ScrollTrigger.create({
      trigger: pin,
      start: 'top top',
      end: () => `+=${window.innerHeight * 4.2}`,
      pin: true,
      scrub: 0.9,
      animation: tl,
      invalidateOnRefresh: true,
      onRefresh: fit,
    });
    // clicking a step jumps to that point of the story
    steps.forEach((li, k) => {
      li.style.cursor = 'pointer';
      li.addEventListener('click', () => {
        const y = st.start + (st.end - st.start) * (labels[k] / tl.duration()) + 4;
        window.scrollTo({ top: y, behavior: 'smooth' });
      });
    });
    return () => st.kill();
  });
  mm.add('(max-width: 900px)', () => {
    const st = ScrollTrigger.create({
      trigger: viewport,
      start: 'top 65%',
      once: true,
      onEnter: () => tl.timeScale(0.9).play(),
    });
    return () => st.kill();
  });

  syncUI();
}
