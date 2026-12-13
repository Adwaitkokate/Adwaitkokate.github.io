/* ==========================================================================
   ADWAIT KOKATE | REEL 2026
   Interactive Showreel, Dedicated Project Scenes, Counters & Dialog Controller
   ========================================================================== */

const PROJECT_SECTION_MAP = {
  'edis': '#edis',
  'creta-lights': '#creta',
  'rtr310-rgb-lights': '#rtr310',
  'voltiwatt': '#voltiwatt',
  'carbon-fibre': '#carbon-fibre',
  'skoda-chairs': '#skoda-chairs',
  'h4-glare': '#h4-glare',
  'submarine': '#submarine',
  'jcb-awd': '#jcb-awd',
  'expense-manager': '#software',
  'carculator': '#software'
};

/* Owner-only analytics (zero public counter UI & zero secrets in repo).
   Fill either goatcounterCode (goatcounter.com, Public stats OFF) or
   cloudflareToken (dash.cloudflare.com -> Web Analytics) before deploying. */
const PRIVATE_ANALYTICS = {
  goatcounterCode: '',
  cloudflareToken: ''
};

const VIEWFINDER_FRAMES = [
  { src: 'assets/profile/adwait-aavishkar.webp', label: '01 · AAVISHKAR', alt: 'Adwait Kokate portrait at Aavishkar 2026-27 poster presentation for EDIS' },
  { src: 'assets/media/rtr310-rgb-lights/rtr310-bike-installed-rainbow.webp', label: '02 · RTR 310', alt: 'Real Apache RTR 310 tail cowl running dual 17-LED rainbow strips' },
  { src: 'assets/media/creta-lights/creta-front-lit.webp', label: '03 · CRETA RIG', alt: 'Hyundai Creta adaptive bi-LED projector bench rig illuminated' },
  { src: 'assets/media/carbon-fibre/cf-plate-finished.webp', label: '04 · CARBON TWILL', alt: 'Finished 3K twill carbon fibre flat composite plate' },
  { src: 'assets/media/skoda-chairs/skoda-desk-setup.webp', label: '05 · SKODA SEATS', alt: 'Skoda Superb donor leather seats converted into wheeled study chairs' },
  { src: 'assets/media/voltiwatt/voltiwatt-esp32-pzem-rig.webp', label: '06 · VOLTIWATT', alt: 'Voltiwatt ESP32 and PZEM-004T classroom energy meter rig' },
  { src: 'assets/media/submarine/sub-and-jcb-showcase.webp', label: '07 · ROBOTICS', alt: '120 mL Buoyancy Submarine and AWD JCB Backhoe Loader competition display' }
];

const CLI_SAMPLES = [
  `$ python carculator.py\n> Mode: Fuel Economy & Stopping Distance\n> Fuel Burn  : 16.4 km/l avg\n> Power Calc : 113 PS @ 6,300 RPM\n> Stop @ 80  : 29.8 m dry tarmac\n[READY]`,
  `$ python carculator.py --check-brakes\n> Mass: 1,240 kg  | Speed: 100 km/h\n> Mu (wet): 0.48 | Pitch Grade: -3%\n> Est Stop   : 86.2 m (with 0.6s lag)\n> Energy Diss: 478 kJ\n[COMPUTED]`,
  `% MATLAB Original -> Python Port\n> Gear Ratio : 4.11 final drive\n> Torque Peak: 144 Nm @ 4,500 RPM\n> Sweet Spot : 58 to 64 km/h cruise\n> Est Range  : 738 km / 45L tank\n[OK]`
];

const state = {
  data: null,
  lenis: null,
  edisIdx: 0,
  cretaIdx: 0,
  rtrIdx: 0,
  voltIdx: 0,
  vfIdx: 0,
  cliIdx: 0,
  lbItems: [],
  lbIdx: 0
};

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getProject(id) {
  return state.data?.projects.find((p) => p.id === id) || null;
}

/* ==========================================================================
   1. LEADER INTRO & HERO REVEAL
   ========================================================================== */
function initLeader() {
  const doc = document.documentElement;
  const leader = document.getElementById('leader');
  const skipBtn = document.getElementById('leader-skip');
  let finished = false;

  const finishLeader = () => {
    if (finished) return;
    finished = true;
    doc.classList.remove('leader-on');
    doc.classList.add('leader-out');
    doc.classList.add('title-in');
    document.querySelectorAll('#title .rv').forEach((el) => el.classList.add('is-in'));
    window.setTimeout(() => doc.classList.remove('leader-out'), 650);
  };

  if (!doc.classList.contains('leader-on')) {
    doc.classList.add('title-in');
    document.querySelectorAll('#title .rv').forEach((el) => el.classList.add('is-in'));
    return;
  }

  const autoTimer = window.setTimeout(finishLeader, 2200);
  skipBtn?.addEventListener('click', () => {
    window.clearTimeout(autoTimer);
    finishLeader();
  });
  leader?.addEventListener('click', (e) => {
    if (e.target === leader || e.target.closest('.leader__digits')) {
      window.clearTimeout(autoTimer);
      finishLeader();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && doc.classList.contains('leader-on')) {
      window.clearTimeout(autoTimer);
      finishLeader();
    }
  });
}

/* ==========================================================================
   2. SMOOTH SCROLL (LENIS) + CHOREOGRAPHED OBSERVERS + HUD + COUNTERS
   ========================================================================== */
function scrollToTarget(hash) {
  if (!hash || !hash.startsWith('#')) return;
  const target = document.querySelector(hash);
  if (!target) return;
  if (state.lenis) {
    state.lenis.scrollTo(target, { offset: -12 });
  } else {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function animateCounter(el) {
  if (el.dataset.counted === '1') return;
  el.dataset.counted = '1';
  const target = Number(el.dataset.target || 0);
  if (!Number.isFinite(target) || target <= 0) return;

  if (document.documentElement.dataset.tier === 'still') {
    el.textContent = target.toLocaleString('en-US');
    return;
  }

  const start = performance.now();
  const dur = target > 500 ? 900 : 680;

  const step = (now) => {
    const t = Math.min(1, (now - start) / dur);
    const eased = 1 - Math.pow(1 - t, 3);
    const val = Math.round(target * eased);
    el.textContent = val.toLocaleString('en-US');
    if (t < 1) {
      requestAnimationFrame(step);
    } else {
      el.textContent = target.toLocaleString('en-US');
    }
  };
  requestAnimationFrame(step);
}

function initScrollAndHud() {
  const doc = document.documentElement;
  const tier = doc.dataset.tier || 'lite';
  const hud = document.getElementById('hud');
  const hudSc = document.getElementById('hud-sc');
  const hudTc = document.getElementById('hud-tc');
  const hudFill = document.getElementById('hud-fill');
  const trackLinks = Array.from(document.querySelectorAll('#hud-track a[data-sc]'));
  const scenes = Array.from(document.querySelectorAll('section.sc[data-sc]'));

  const updateHud = () => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const y = window.scrollY || window.pageYOffset || 0;
    const progress = Math.min(1, Math.max(0, y / maxScroll));

    hudFill?.style.setProperty('--p', progress.toFixed(4));

    const totalFrames = Math.round(progress * 24 * 120);
    const ff = String(totalFrames % 24).padStart(2, '0');
    const totalSec = Math.floor(totalFrames / 24);
    const ss = String(totalSec % 60).padStart(2, '0');
    const mm = String(Math.floor(totalSec / 60)).padStart(2, '0');
    if (hudTc) hudTc.textContent = `REC 01:${mm}:${ss}:${ff}`;

    const probeY = y + window.innerHeight * 0.34;
    let current = scenes[0];
    for (const sec of scenes) {
      if (sec.offsetTop <= probeY) {
        current = sec;
      }
    }

    if (current) {
      const scCode = current.dataset.sc || '01';
      const chapter = current.dataset.chapter || scCode;
      const name = current.dataset.name || 'TITLE';
      const tone = current.dataset.tone || 'dark';
      if (hud) hud.dataset.tone = tone;
      if (hudSc) hudSc.textContent = `SC ${scCode} / ${name}`;
      trackLinks.forEach((a) => a.classList.toggle('is-active', a.dataset.sc === chapter));
    }
  };

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const href = link.getAttribute('href');
    if (!href || href === '#') return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    const menu = document.getElementById('menu-dialog');
    if (menu?.open) menu.close();
    scrollToTarget(href);
  });

  if (typeof window.Lenis === 'function' && tier !== 'still') {
    state.lenis = new window.Lenis({
      duration: 1.0,
      smoothWheel: true,
      touchMultiplier: 1.4
    });

    if (window.gsap && window.ScrollTrigger) {
      window.gsap.registerPlugin(window.ScrollTrigger);
      state.lenis.on('scroll', () => {
        window.ScrollTrigger.update();
        updateHud();
      });
      window.gsap.ticker.add((time) => state.lenis.raf(time * 1000));
      window.gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (time) => {
        state.lenis.raf(time);
        updateHud();
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }
  } else {
    window.addEventListener('scroll', updateHud, { passive: true });
  }

  window.addEventListener('resize', updateHud, { passive: true });
  updateHud();
  initObservers(tier, scenes);
}

function initObservers(tier, scenes) {
  if (tier === 'still') {
    scenes.forEach((s) => s.classList.add('on'));
    document.querySelectorAll('.rv').forEach((el) => el.classList.add('is-in'));
    document.querySelectorAll('.count-num[data-target]').forEach(animateCounter);
    return;
  }

  document.documentElement.classList.add('motion-ready');
  document.querySelectorAll('#title .rv').forEach((el) => el.classList.add('is-in'));

  const sceneObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle('on', entry.isIntersecting);
        if (entry.isIntersecting) {
          entry.target.querySelectorAll('.count-num[data-target]').forEach(animateCounter);
        }
      });
    },
    { threshold: 0.14 }
  );
  scenes.forEach((s) => sceneObserver.observe(s));

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
  );
  document.querySelectorAll('.rv').forEach((el) => {
    if (!el.closest('#title')) revealObserver.observe(el);
  });

  if (tier === 'full' && window.gsap && window.ScrollTrigger) {
    window.gsap.to('.sc-title__glow', {
      yPercent: 24,
      ease: 'none',
      scrollTrigger: { trigger: '#title', start: 'top top', end: 'bottom top', scrub: true }
    });
    window.gsap.to('.sc-xp__halo', {
      yPercent: 18,
      ease: 'none',
      scrollTrigger: { trigger: '#creta', start: 'top bottom', end: 'bottom top', scrub: true }
    });
  }
}

/* ==========================================================================
   3. SHARED MEDIA & MODAL / LIGHTBOX HELPERS
   ========================================================================== */
function renderMediaHtml(item, { autoplay = false, thumb = false } = {}) {
  if (!item) return '';
  if (item.type === 'video') {
    if (thumb) {
      return `<video src="${esc(item.src)}#t=0.4" muted playsinline preload="metadata" aria-hidden="true"></video>`;
    }
    const attrs = autoplay ? 'controls autoplay muted loop playsinline' : 'controls playsinline preload="metadata"';
    return `<video src="${esc(item.src)}" ${attrs}></video>`;
  }
  return `<img src="${esc(item.src)}" alt="${esc(item.caption)}" loading="eager" />`;
}

function swapStageMedia(stageEl, item, { autoplay = false, animate = true } = {}) {
  if (!stageEl || !item) return;
  const reduced = document.documentElement.dataset.tier === 'still';
  if (!animate || reduced || !stageEl.innerHTML.trim()) {
    stageEl.innerHTML = renderMediaHtml(item, { autoplay });
    return;
  }

  stageEl.classList.add('stage-swapping');
  window.setTimeout(() => {
    stageEl.innerHTML = renderMediaHtml(item, { autoplay });
    window.requestAnimationFrame(() => {
      stageEl.classList.remove('stage-swapping');
    });
  }, 115);
}

function renderThumbStrip(wrapEl, media, activeIdx, dataAttr) {
  if (!wrapEl) return;
  wrapEl.innerHTML = media
    .map(
      (m, i) => `
    <button type="button" class="thumb-btn ${m.type === 'video' ? 'thumb-btn--vid' : ''} ${i === activeIdx ? 'is-active' : ''}" ${dataAttr}="${i}" aria-label="${esc(m.caption)}">
      ${renderMediaHtml(m, { thumb: m.type === 'video' })}
    </button>`
    )
    .join('');
}

function openLightbox(items, startIdx = 0) {
  if (!items || !items.length) return;
  state.lbItems = items;
  state.lbIdx = ((startIdx % items.length) + items.length) % items.length;
  updateLightboxView();
  document.getElementById('lightbox-dialog')?.showModal();
}

function updateLightboxView() {
  const item = state.lbItems[state.lbIdx];
  if (!item) return;

  const counter = document.getElementById('lightbox-counter');
  const caption = document.getElementById('lightbox-caption');
  const stage = document.querySelector('#lightbox-dialog .lightbox-stage');
  const img = document.getElementById('lightbox-img');

  if (counter) counter.textContent = `${state.lbIdx + 1} / ${state.lbItems.length}`;
  if (caption) caption.textContent = item.caption || '';

  stage?.querySelectorAll('video.lb-video').forEach((v) => v.remove());

  if (item.type === 'video') {
    if (img) img.style.display = 'none';
    const video = document.createElement('video');
    video.className = 'lb-video';
    video.src = item.src;
    video.controls = true;
    video.autoplay = true;
    video.playsInline = true;
    video.style.maxHeight = '74dvh';
    video.style.maxWidth = '100%';
    stage?.insertBefore(video, document.getElementById('lightbox-next'));
  } else if (img) {
    img.style.display = 'block';
    img.src = item.src;
    img.alt = item.caption || '';
  }
}

function openProjectModal(projectId) {
  const project = getProject(projectId);
  if (!project) return;

  const meta = document.getElementById('proj-modal-meta');
  const body = document.getElementById('proj-modal-body');
  if (meta) {
    meta.textContent = `${project.categoryLabel.toUpperCase()} · ${project.year} · ${project.status.toUpperCase()}`;
  }

  const subHtml = (project.subpoints || [])
    .map(
      (sub) => `
      <div class="modal-subcard">
        <h4>${esc(sub.label)}: ${esc(sub.title)}</h4>
        <ul>${sub.points.map((pt) => `<li>${esc(pt)}</li>`).join('')}</ul>
      </div>`
    )
    .join('');

  const techHtml = (project.tech || []).map((t) => `<span>${esc(t)}</span>`).join('');
  const galleryHtml = project.media?.length
    ? `<div class="modal-gallery">
        ${project.media
          .map(
            (m, i) => `
          <div class="modal-gallery__item" data-modal-media-idx="${i}">
            ${renderMediaHtml(m, { thumb: m.type === 'video' })}
            <div class="modal-gallery__cap">${esc(m.caption)}</div>
          </div>`
          )
          .join('')}
      </div>`
    : '';

  const sectionHash = PROJECT_SECTION_MAP[project.id];
  const jumpHtml = sectionHash
    ? `<div style="margin-bottom:14px;"><button type="button" class="btn-sq btn-sq--blue" data-modal-jump="${esc(sectionHash)}">JUMP TO SECTION &#8600;</button></div>`
    : '';

  if (body) {
    body.innerHTML = `
      <h2 id="proj-modal-title" style="margin:0 0 8px;font-size:clamp(24px,3.2vw,36px);line-height:1.12;">${esc(project.title)}</h2>
      <p style="margin:0 0 10px;font-family:var(--font-mono);font-size:12px;color:var(--bmw-sky);">${esc(project.subtitle)}</p>
      <p style="margin:0 0 14px;color:var(--muted);font-size:15px;line-height:1.6;">${esc(project.summary)}</p>
      ${jumpHtml}
      <div class="sc-if__stack" style="margin-bottom:14px;">${techHtml}</div>
      <div class="modal-subgrid">${subHtml}</div>
      ${galleryHtml}
    `;

    body.querySelectorAll('[data-modal-media-idx]').forEach((card) => {
      card.addEventListener('click', () => {
        openLightbox(project.media, Number(card.dataset.modalMediaIdx || 0));
      });
    });

    body.querySelector('[data-modal-jump]')?.addEventListener('click', (e) => {
      const target = e.currentTarget.dataset.modalJump;
      document.getElementById('project-dialog')?.close();
      scrollToTarget(target);
    });
  }

  document.getElementById('project-dialog')?.showModal();
}

/* ==========================================================================
   4. FEATURED SCENES: EDIS, CRETA, RTR 310, VOLTIWATT
   ========================================================================== */
function initEdisSection() {
  const edis = getProject('edis');
  if (!edis) return;

  const tabsWrap = document.getElementById('edis-tabs');
  const panel = document.getElementById('edis-tab-panel');
  const stage = document.getElementById('edis-stage');
  const caption = document.getElementById('edis-caption');
  const cnt = document.getElementById('edis-cnt');
  const thumbs = document.getElementById('edis-thumbs');

  const renderTab = (key) => {
    const sub = edis.subpoints.find((s) => s.key === key) || edis.subpoints[0];
    if (!sub || !panel) return;
    panel.style.opacity = '0.4';
    window.setTimeout(() => {
      panel.innerHTML = `<h4>${esc(sub.title)}</h4><ul>${sub.points.map((pt) => `<li>${esc(pt)}</li>`).join('')}</ul>`;
      panel.style.opacity = '1';
    }, 90);
    tabsWrap?.querySelectorAll('.btn-if').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.edisTab === sub.key);
    });
  };

  const setEdisFrame = (idx, animate = true) => {
    state.edisIdx = ((idx % edis.media.length) + edis.media.length) % edis.media.length;
    const item = edis.media[state.edisIdx];
    swapStageMedia(stage, item, { animate });
    if (caption) caption.textContent = item.caption;
    if (cnt) cnt.textContent = `${state.edisIdx + 1} / ${edis.media.length}`;
    thumbs?.querySelectorAll('.thumb-btn').forEach((btn, i) => {
      btn.classList.toggle('is-active', i === state.edisIdx);
    });
  };

  renderThumbStrip(thumbs, edis.media, 0, 'data-edis-idx');
  thumbs?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-edis-idx]');
    if (btn) setEdisFrame(Number(btn.dataset.edisIdx), true);
  });

  tabsWrap?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-edis-tab]');
    if (btn) renderTab(btn.dataset.edisTab);
  });

  document.getElementById('edis-next-btn')?.addEventListener('click', () => setEdisFrame(state.edisIdx + 1, true));
  stage?.addEventListener('click', () => openLightbox(edis.media, state.edisIdx));
  document.getElementById('btn-edis-modal')?.addEventListener('click', () => openProjectModal('edis'));
  document.getElementById('btn-edis-cv')?.addEventListener('click', () => document.getElementById('cv-dialog')?.showModal());

  renderTab('patent');
  setEdisFrame(0, false);
}

function initCretaSection() {
  const creta = getProject('creta-lights');
  if (!creta) return;

  const stage = document.getElementById('creta-stage');
  const caption = document.getElementById('creta-caption');
  const chip = document.getElementById('creta-chip');
  const playBtn = document.getElementById('creta-play-circle');
  const thumbs = document.getElementById('creta-thumbs');

  const setCretaFrame = (idx, autoplayVideo = false, animate = true) => {
    state.cretaIdx = ((idx % creta.media.length) + creta.media.length) % creta.media.length;
    const item = creta.media[state.cretaIdx];
    const isVid = item.type === 'video';

    swapStageMedia(stage, item, { autoplay: isVid && autoplayVideo, animate });
    if (caption) caption.textContent = item.caption;
    if (chip) {
      chip.textContent = isVid
        ? `VIDEO CLIP · ${state.cretaIdx + 1} / ${creta.media.length}`
        : `MEDIA ${state.cretaIdx + 1} / ${creta.media.length} · 4 CLIPS`;
    }
    if (playBtn) playBtn.style.display = isVid && autoplayVideo ? 'none' : 'grid';

    thumbs?.querySelectorAll('.thumb-btn').forEach((btn, i) => {
      btn.classList.toggle('is-active', i === state.cretaIdx);
    });
  };

  renderThumbStrip(thumbs, creta.media, 0, 'data-creta-idx');
  thumbs?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-creta-idx]');
    if (!btn) return;
    const idx = Number(btn.dataset.cretaIdx);
    setCretaFrame(idx, creta.media[idx].type === 'video', true);
  });

  const playFirstClip = () => {
    const firstVideoIdx = creta.media.findIndex((m) => m.type === 'video');
    setCretaFrame(firstVideoIdx >= 0 ? firstVideoIdx : 0, true, true);
  };

  document.getElementById('btn-creta-video')?.addEventListener('click', playFirstClip);
  playBtn?.addEventListener('click', playFirstClip);
  stage?.addEventListener('click', () => {
    const item = creta.media[state.cretaIdx];
    if (item && item.type !== 'video') openLightbox(creta.media, state.cretaIdx);
  });
  document.getElementById('btn-creta-modal')?.addEventListener('click', () => openProjectModal('creta-lights'));

  setCretaFrame(0, false, false);
}

function initRtrSection() {
  const rtr = getProject('rtr310-rgb-lights');
  if (!rtr) return;

  const stage = document.getElementById('rtr-stage');
  const caption = document.getElementById('rtr-caption');
  const chip = document.getElementById('rtr-chip');
  const playBtn = document.getElementById('rtr-play-circle');
  const thumbs = document.getElementById('rtr-thumbs');

  const setRtrFrame = (idx, autoplayVideo = false, animate = true) => {
    state.rtrIdx = ((idx % rtr.media.length) + rtr.media.length) % rtr.media.length;
    const item = rtr.media[state.rtrIdx];
    const isVid = item.type === 'video';

    swapStageMedia(stage, item, { autoplay: isVid && autoplayVideo, animate });
    if (caption) caption.textContent = item.caption;
    if (chip) {
      chip.textContent = isVid
        ? `VIDEO CLIP · ${state.rtrIdx + 1} / ${rtr.media.length}`
        : `MEDIA ${state.rtrIdx + 1} / ${rtr.media.length} · 1 CLIP`;
    }
    if (playBtn) playBtn.style.display = isVid && autoplayVideo ? 'none' : 'grid';

    thumbs?.querySelectorAll('.thumb-btn').forEach((btn, i) => {
      btn.classList.toggle('is-active', i === state.rtrIdx);
    });
  };

  renderThumbStrip(thumbs, rtr.media, 0, 'data-rtr-idx');
  thumbs?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-rtr-idx]');
    if (!btn) return;
    const idx = Number(btn.dataset.rtrIdx);
    setRtrFrame(idx, rtr.media[idx].type === 'video', true);
  });

  const playBikeClip = () => {
    const firstVideoIdx = rtr.media.findIndex((m) => m.type === 'video');
    setRtrFrame(firstVideoIdx >= 0 ? firstVideoIdx : 0, true, true);
  };

  document.getElementById('btn-rtr-video')?.addEventListener('click', playBikeClip);
  playBtn?.addEventListener('click', playBikeClip);
  stage?.addEventListener('click', () => {
    const item = rtr.media[state.rtrIdx];
    if (item && item.type !== 'video') openLightbox(rtr.media, state.rtrIdx);
  });
  document.getElementById('btn-rtr-modal')?.addEventListener('click', () => openProjectModal('rtr310-rgb-lights'));
  setRtrFrame(0, false, false);
}

function initVoltiwattSection() {
  const voltiwatt = getProject('voltiwatt');
  if (!voltiwatt) return;

  const topFrame = document.getElementById('volt-frame-top');
  const topImg = topFrame?.querySelector('img');
  const topCap = document.getElementById('volt-top-cap');
  const thumbs = document.getElementById('volt-thumbs');
  const uiMedia = voltiwatt.media.slice(0, -1);

  const setVoltFrame = (idx) => {
    if (!uiMedia.length) return;
    state.voltIdx = ((idx % uiMedia.length) + uiMedia.length) % uiMedia.length;
    const item = uiMedia[state.voltIdx];
    if (topImg) {
      topImg.src = item.src;
      topImg.alt = item.caption;
    }
    if (topCap) topCap.textContent = item.caption.toUpperCase();
    thumbs?.querySelectorAll('.thumb-btn').forEach((btn, i) => {
      btn.classList.toggle('is-active', i === state.voltIdx);
    });
  };

  renderThumbStrip(thumbs, uiMedia, 0, 'data-volt-idx');
  thumbs?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-volt-idx]');
    if (btn) setVoltFrame(Number(btn.dataset.voltIdx));
  });

  document.getElementById('btn-voltiwatt-modal')?.addEventListener('click', () => openProjectModal('voltiwatt'));
  topFrame?.addEventListener('click', () => openLightbox(voltiwatt.media, state.voltIdx));
  document.getElementById('volt-frame-bot')?.addEventListener('click', () =>
    openLightbox(voltiwatt.media, voltiwatt.media.length - 1)
  );
  setVoltFrame(0);
}

/* ==========================================================================
   5. DEDICATED PROJECT SECTIONS ENGINE (SC 06 - SC 10) & SOFTWARE SPLIT (SC 11)
   ========================================================================== */
function initShowcaseSection(sectionEl) {
  const projId = sectionEl.dataset.project;
  const project = getProject(projId);
  if (!project) return;

  const summaryEl = sectionEl.querySelector('[data-proj-summary]');
  const pointsEl = sectionEl.querySelector('[data-proj-points]');
  const techEl = sectionEl.querySelector('[data-proj-tech]');
  const stageEl = sectionEl.querySelector('[data-stage]');
  const thumbsEl = sectionEl.querySelector('[data-thumbs]');
  const capEl = sectionEl.querySelector('[data-cap]');
  const chipEl = sectionEl.querySelector('[data-chip]');

  if (summaryEl) summaryEl.textContent = project.summary;
  if (pointsEl) {
    const pts = project.subpoints?.[0]?.points || [];
    pointsEl.innerHTML = pts.map((pt) => `<li>${esc(pt)}</li>`).join('');
  }
  if (techEl) {
    techEl.innerHTML = (project.tech || []).map((t) => `<span>${esc(t)}</span>`).join('');
  }

  let activeIdx = 0;
  const setFrame = (idx, animate = true) => {
    if (!project.media.length) return;
    activeIdx = ((idx % project.media.length) + project.media.length) % project.media.length;
    const item = project.media[activeIdx];
    swapStageMedia(stageEl, item, { animate });
    if (capEl) capEl.textContent = item.caption;
    if (chipEl) chipEl.textContent = `${activeIdx + 1} / ${project.media.length}`;
    thumbsEl?.querySelectorAll('.thumb-btn').forEach((btn, i) => {
      btn.classList.toggle('is-active', i === activeIdx);
    });
  };

  renderThumbStrip(thumbsEl, project.media, 0, 'data-case-idx');
  thumbsEl?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-case-idx]');
    if (btn) setFrame(Number(btn.dataset.caseIdx), true);
  });

  stageEl?.addEventListener('click', () => openLightbox(project.media, activeIdx));
  setFrame(0, false);
}

function initSoftwareSection() {
  const exp = getProject('expense-manager');
  if (exp) {
    document.getElementById('exp-stage-trigger')?.addEventListener('click', () => openLightbox(exp.media, 0));
  }

  document.querySelectorAll('[data-open-modal]').forEach((btn) => {
    btn.addEventListener('click', () => openProjectModal(btn.dataset.openModal));
  });

  // Live Carculator terminal sample cycle when #software is visible
  const term = document.getElementById('calc-terminal');
  const softSec = document.getElementById('software');
  if (term && softSec && document.documentElement.dataset.tier !== 'still') {
    window.setInterval(() => {
      if (!softSec.classList.contains('on')) return;
      state.cliIdx = (state.cliIdx + 1) % CLI_SAMPLES.length;
      term.style.opacity = '0.35';
      window.setTimeout(() => {
        term.textContent = CLI_SAMPLES[state.cliIdx];
        term.style.opacity = '1';
      }, 150);
    }, 3400);
  }
}

/* ==========================================================================
   6. THE RAIL (BOTTOM FILMSTRIP ABOVE CREDITS)
   ========================================================================== */
function initRailSection() {
  const rail = document.getElementById('rail-track');
  const projects = state.data?.projects || [];

  if (rail) {
    rail.innerHTML = projects
      .map((p) => {
        const thumbMedia = p.media.find((m) => m.type !== 'video') || p.media[0];
        const visual = thumbMedia
          ? `<img src="${esc(thumbMedia.src)}" alt="${esc(p.title)}" loading="eager" />`
          : `<div style="height:100%;display:grid;place-items:center;padding:12px;font-family:var(--font-mono);font-size:11px;color:var(--bmw-sky);background:#090c12;">MATLAB &rarr; PYTHON CLI</div>`;

        return `
          <button type="button" class="rcard" data-project-id="${esc(p.id)}">
            <div class="rcard__img">${visual}</div>
            <div class="rcard__body">
              <span class="rcard__kicker">${esc(p.categoryLabel.toUpperCase())} &middot; ${esc(p.year)}</span>
              <span class="rcard__title">${esc(p.title)}</span>
              <span class="rcard__meta">${p.media.length} media &middot; ${esc(p.status)}</span>
            </div>
          </button>`;
      })
      .join('');

    rail.addEventListener('click', (e) => {
      const card = e.target.closest('[data-project-id]');
      if (card) openProjectModal(card.dataset.projectId);
    });
  }

  document.getElementById('rail-prev')?.addEventListener('click', () => {
    rail?.scrollBy({ left: -360, behavior: 'smooth' });
  });
  document.getElementById('rail-next')?.addEventListener('click', () => {
    rail?.scrollBy({ left: 360, behavior: 'smooth' });
  });
}

/* ==========================================================================
   7. CREDITS, 4:5 VIEWFINDER BLUR-SETTLE & DIALOGS
   ========================================================================== */
function initCreditsAndDialogs() {
  const crawl = document.getElementById('credits-crawl');
  const pauseBtn = document.getElementById('btn-pause-roll');
  const vfImg = document.getElementById('vf-img');
  const vfLabel = document.getElementById('vf-label');
  const copyBtn = document.getElementById('btn-copy-email');

  pauseBtn?.addEventListener('click', () => {
    const paused = crawl?.classList.toggle('is-paused');
    if (pauseBtn) pauseBtn.textContent = paused ? 'RESUME ROLL' : 'PAUSE ROLL';
  });

  document.getElementById('btn-replay-roll')?.addEventListener('click', () => {
    if (!crawl) return;
    crawl.classList.remove('is-paused');
    if (pauseBtn) pauseBtn.textContent = 'PAUSE ROLL';
    crawl.style.animation = 'none';
    void crawl.offsetHeight;
    crawl.style.animation = '';
  });

  document.getElementById('btn-vf-cycle')?.addEventListener('click', () => {
    state.vfIdx = (state.vfIdx + 1) % VIEWFINDER_FRAMES.length;
    const frame = VIEWFINDER_FRAMES[state.vfIdx];
    if (vfImg) {
      vfImg.style.filter = 'blur(8px)';
      vfImg.style.transform = 'scale(1.04)';
      window.setTimeout(() => {
        vfImg.src = frame.src;
        vfImg.alt = frame.alt;
        if (vfLabel) vfLabel.textContent = frame.label;
        vfImg.style.filter = '';
        vfImg.style.transform = '';
      }, 130);
    }
  });

  copyBtn?.addEventListener('click', async () => {
    const email = state.data?.profile?.email || 'adwait.kokate24@pccoepune.org';
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      /* Ignore clipboard errors in non-secure contexts */
    }
    const prev = copyBtn.textContent;
    copyBtn.textContent = 'COPIED';
    window.setTimeout(() => {
      copyBtn.textContent = prev || 'COPY';
    }, 1600);
  });

  const openCv = () => document.getElementById('cv-dialog')?.showModal();
  document.getElementById('btn-cv-open')?.addEventListener('click', openCv);
  document.getElementById('btn-print-cv')?.addEventListener('click', openCv);
  document.getElementById('menu-open-cv')?.addEventListener('click', () => {
    document.getElementById('menu-dialog')?.close();
    openCv();
  });
  document.getElementById('btn-index-open')?.addEventListener('click', () => {
    document.getElementById('menu-dialog')?.showModal();
  });

  document.querySelectorAll('[data-close-dialog]').forEach((btn) => {
    btn.addEventListener('click', () => document.getElementById(btn.dataset.closeDialog)?.close());
  });

  document.querySelectorAll('dialog').forEach((dlg) => {
    dlg.addEventListener('click', (e) => {
      if (e.target === dlg) dlg.close();
    });
  });

  document.getElementById('lightbox-prev')?.addEventListener('click', () => {
    if (!state.lbItems.length) return;
    state.lbIdx = (state.lbIdx - 1 + state.lbItems.length) % state.lbItems.length;
    updateLightboxView();
  });

  document.getElementById('lightbox-next')?.addEventListener('click', () => {
    if (!state.lbItems.length) return;
    state.lbIdx = (state.lbIdx + 1) % state.lbItems.length;
    updateLightboxView();
  });

  document.addEventListener('keydown', (e) => {
    const lb = document.getElementById('lightbox-dialog');
    if (!lb?.open) return;
    if (e.key === 'ArrowLeft') {
      state.lbIdx = (state.lbIdx - 1 + state.lbItems.length) % state.lbItems.length;
      updateLightboxView();
    } else if (e.key === 'ArrowRight') {
      state.lbIdx = (state.lbIdx + 1) % state.lbItems.length;
      updateLightboxView();
    }
  });
}

/* ==========================================================================
   PRIVATE OWNER-ONLY ANALYTICS (OPTION 1)
   ========================================================================== */
/**
 * Injects GoatCounter (Public stats OFF) or Cloudflare Web Analytics only on
 * live hosts so local previews never pollute owner visitor counts.
 */
function initPrivateAnalytics() {
  const host = window.location.hostname;
  const isLocal = !host || host === 'localhost' || host === '127.0.0.1';
  if (isLocal) return;

  const gcCode = PRIVATE_ANALYTICS.goatcounterCode.trim();
  const cfToken = PRIVATE_ANALYTICS.cloudflareToken.trim();

  if (gcCode) {
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://gc.zgo.at/count.js';
    s.dataset.goatcounter = `https://${encodeURIComponent(gcCode)}.goatcounter.com/count`;
    document.head.appendChild(s);
    return;
  }

  if (cfToken) {
    const s = document.createElement('script');
    s.defer = true;
    s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    s.dataset.cfBeacon = JSON.stringify({ token: cfToken });
    document.head.appendChild(s);
  }
}

/* ==========================================================================
   BOOT
   ========================================================================== */
async function boot() {
  initPrivateAnalytics();
  initLeader();
  initScrollAndHud();

  try {
    const res = await fetch('data/portfolio.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    state.data = await res.json();

    initRtrSection();
    initCretaSection();
    initEdisSection();
    initVoltiwattSection();
    document.querySelectorAll('section.sc-case[data-project]').forEach(initShowcaseSection);
    initSoftwareSection();
    initRailSection();
    initCreditsAndDialogs();

    if (window.ScrollTrigger) {
      window.ScrollTrigger.refresh();
    }
  } catch (err) {
    console.error('Failed to boot portfolio showreel:', err);
  }
}

boot();
