/* ============================================================
   Efraim Gomes · Fotografia — interactions
   ============================================================ */
(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* -------------------------------------------------------
     Data
  ------------------------------------------------------- */
  const GALLERY = [
    { src: 'assets/img/gallery/gestante-04.jpg',    cat: 'Gestante',    w: 1404, h: 1871 },
    { src: 'assets/img/gallery/infantil-01.jpg',    cat: 'Infantil',    w: 1452, h: 1936 },
    { src: 'assets/img/gallery/retrato-01.jpg',     cat: 'Retrato',     w: 1440, h: 1800 },
    { src: 'assets/img/gallery/gestante-03.jpg',    cat: 'Gestante',    w: 1365, h: 1819 },
    { src: 'assets/img/gallery/quinze-01.jpg',      cat: '15 Anos',     w: 1080, h: 1349 },
    { src: 'assets/img/gallery/familia-01.jpg',     cat: 'Família',     w: 1432, h: 1909 },
    { src: 'assets/img/gallery/gestante-06.jpg',    cat: 'Gestante',    w: 1080, h: 1349 },
    { src: 'assets/img/gallery/publicidade-02.webp',cat: 'Publicidade', w: 1080, h: 1350 },
    { src: 'assets/img/gallery/casais-01.jpg',      cat: 'Casais',      w: 1392, h: 1667 },
    { src: 'assets/img/gallery/gestante-01.jpg',    cat: 'Gestante',    w: 1572, h: 2096 },
    { src: 'assets/img/gallery/infantil-02.jpg',    cat: 'Infantil',    w: 1365, h: 1365 },
    { src: 'assets/img/gallery/retrato-02.jpg',     cat: 'Retrato',     w: 1440, h: 1800 },
    { src: 'assets/img/gallery/familia-02.webp',    cat: 'Família',     w: 1080, h: 1350 },
    { src: 'assets/img/gallery/gestante-02.jpg',    cat: 'Gestante',    w: 1365, h: 1820 },
    { src: 'assets/img/gallery/infantil-03.webp',   cat: 'Newborn',     w: 1080, h: 1350 },
    { src: 'assets/img/gallery/publicidade-01.webp',cat: 'Publicidade', w: 1080, h: 1353 },
    { src: 'assets/img/gallery/gestante-05.jpg',    cat: 'Gestante',    w: 1080, h: 1363 },
  ];

  const SPECIALTIES = [
    { title: 'Gestante',            meta: 'Maternidade & a espera',        img: 'assets/img/gallery/gestante-04.jpg' },
    { title: 'Newborn & Infantil',  meta: 'Recém-nascido · smash the cake', img: 'assets/img/gallery/infantil-01.jpg' },
    { title: 'Família',             meta: 'Laços que permanecem',           img: 'assets/img/gallery/familia-01.jpg' },
    { title: '15 Anos',             meta: 'O grande dia dela',              img: 'assets/img/gallery/quinze-01.jpg' },
    { title: 'Ensaios & Retratos',  meta: 'Personal & branding',            img: 'assets/img/gallery/retrato-01.jpg' },
    { title: 'Publicidade',         meta: 'Produto & marcas',               img: 'assets/img/gallery/publicidade-02.webp' },
  ];

  /* -------------------------------------------------------
     Year
  ------------------------------------------------------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* -------------------------------------------------------
     Nav — scrolled state + mobile menu
  ------------------------------------------------------- */
  const nav = document.getElementById('nav');
  const navToggle = document.getElementById('navToggle');
  const navMobile = document.getElementById('navMobile');

  function setNavState() {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  }
  setNavState();

  navToggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  });
  navMobile.querySelectorAll('a').forEach((a) =>
    a.addEventListener('click', () => {
      nav.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    })
  );

  /* -------------------------------------------------------
     Reveal on scroll
  ------------------------------------------------------- */
  const revealObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          obs.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
  );
  document.querySelectorAll('[data-reveal]').forEach((el) => revealObserver.observe(el));

  const tileReveal = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          obs.unobserve(e.target);
        }
      });
    },
    { threshold: 0.06, rootMargin: '0px 0px -4% 0px' }
  );

  /* -------------------------------------------------------
     Specialties cards
  ------------------------------------------------------- */
  const cardsEl = document.getElementById('cards');
  if (cardsEl) {
    SPECIALTIES.forEach((s) => {
      const a = document.createElement('a');
      a.className = 'card';
      a.href = '#galeria';
      a.setAttribute('data-reveal', '');
      a.innerHTML =
        '<img src="' + s.img + '" alt="Especialidade: ' + s.title + '" loading="lazy" decoding="async">' +
        '<div class="card__body">' +
          '<h3 class="card__title">' + s.title + '</h3>' +
          '<p class="card__meta">' + s.meta + '</p>' +
        '</div>';
      cardsEl.appendChild(a);
      revealObserver.observe(a);
    });
  }

  /* -------------------------------------------------------
     Masonry gallery + infinite scroll
  ------------------------------------------------------- */
  const masonry = document.getElementById('masonry');
  const sentinel = document.getElementById('sentinel');

  let cols = [];
  let colWeights = [];
  let colCount = 0;
  let rendered = [];
  let order = [];
  let lastIndex = -1;

  const colsForWidth = (w) => (w >= 1200 ? 4 : w >= 820 ? 3 : 2);

  function buildColumns(n) {
    masonry.innerHTML = '';
    cols = [];
    colWeights = [];
    for (let i = 0; i < n; i++) {
      const c = document.createElement('div');
      c.className = 'masonry__col';
      masonry.appendChild(c);
      cols.push(c);
      colWeights.push(0);
    }
    colCount = n;
  }

  function shortestCol() {
    let idx = 0;
    for (let i = 1; i < colWeights.length; i++) {
      if (colWeights[i] < colWeights[idx]) idx = i;
    }
    return idx;
  }

  function makeTile(item, index) {
    const t = document.createElement('button');
    t.type = 'button';
    t.className = 'tile';
    t.dataset.index = index;
    t.setAttribute('aria-label', 'Ampliar foto — ' + item.cat);
    t.innerHTML =
      '<img src="' + item.src + '" alt="Ensaio ' + item.cat + ' por Efraim Gomes" ' +
      'width="' + item.w + '" height="' + item.h + '" loading="lazy" decoding="async">' +
      '<span class="tile__overlay"><span class="tile__cat">' + item.cat + '</span></span>';
    return t;
  }

  function appendItem(item, instant) {
    const index = rendered.length;
    rendered.push(item);
    const ci = shortestCol();
    const tile = makeTile(item, index);
    cols[ci].appendChild(tile);
    colWeights[ci] += item.h / item.w + 0.08; // aspect ratio + gap approximation
    if (instant || reduceMotion) {
      tile.classList.add('in');
    } else {
      tileReveal.observe(tile);
    }
  }

  function refillShuffled() {
    const idxs = GALLERY.map((_, i) => i);
    for (let i = idxs.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [idxs[i], idxs[j]] = [idxs[j], idxs[i]];
    }
    if (idxs[0] === lastIndex && idxs.length > 1) [idxs[0], idxs[1]] = [idxs[1], idxs[0]];
    order.push.apply(order, idxs);
  }

  function nextItem() {
    if (order.length === 0) refillShuffled();
    const i = order.shift();
    lastIndex = i;
    return GALLERY[i];
  }

  // Generous cap so the gallery feels endless, yet the sections below it
  // (Sobre, Contato, rodapé) always stay reachable — no infinite-scroll trap.
  const MAX_TILES = Math.max(GALLERY.length * 3, 24);
  let filling = false;
  let sentinelObs = null;

  function seed(count) {
    for (let k = 0; k < count && rendered.length < MAX_TILES; k++) appendItem(nextItem(), false);
  }

  function galleryDone() {
    if (sentinelObs) sentinelObs.disconnect();
    sentinel.classList.remove('loading');
    sentinel.classList.add('done');
  }

  // Fill across animation frames until the sentinel sits comfortably below the
  // viewport, or the cap is reached. Depth-capped so it can never run away.
  function loadMore(depth) {
    depth = depth || 0;
    filling = true;
    const batch = colCount * 2;
    for (let k = 0; k < batch && rendered.length < MAX_TILES; k++) appendItem(nextItem(), false);
    if (rendered.length >= MAX_TILES) {
      filling = false;
      galleryDone();
      return;
    }
    if (depth < 12 && sentinel.getBoundingClientRect().top < window.innerHeight + 700) {
      window.requestAnimationFrame(function () { loadMore(depth + 1); });
    } else {
      filling = false;
      sentinel.classList.remove('loading');
    }
  }

  function topUp() {
    if (!filling && rendered.length < MAX_TILES &&
        sentinel.getBoundingClientRect().top < window.innerHeight + 700) {
      sentinel.classList.add('loading');
      loadMore(0);
    }
  }

  function redistribute(n) {
    const items = rendered.slice();
    rendered = [];
    buildColumns(n);
    items.forEach((it) => appendItem(it, true));
  }

  if (masonry && sentinel) {
    order = GALLERY.map((_, i) => i);   // curated first pass; shuffles afterwards
    buildColumns(colsForWidth(window.innerWidth));
    seed(colCount * 3);                 // never leave the gallery empty

    sentinelObs = new IntersectionObserver(
      (entries) => { if (entries[0].isIntersecting) topUp(); },
      { rootMargin: '700px 0px' }
    );
    sentinelObs.observe(sentinel);
  }

  /* -------------------------------------------------------
     Lightbox
  ------------------------------------------------------- */
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  const lbCap = document.getElementById('lbCap');
  let lbIndex = 0;

  function updateLb() {
    const it = rendered[lbIndex];
    if (!it) return;
    lbImg.src = it.src;
    lbImg.alt = 'Ensaio ' + it.cat + ' por Efraim Gomes';
    lbCap.textContent = it.cat;
  }
  function openLb(i) {
    lbIndex = i;
    updateLb();
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeLb() {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  function moveLb(d) {
    lbIndex = (lbIndex + d + rendered.length) % rendered.length;
    updateLb();
  }

  if (masonry) {
    masonry.addEventListener('click', (e) => {
      const tile = e.target.closest('.tile');
      if (!tile) return;
      openLb(parseInt(tile.dataset.index, 10));
    });
  }
  if (lightbox) {
    document.getElementById('lbClose').addEventListener('click', closeLb);
    document.getElementById('lbPrev').addEventListener('click', () => moveLb(-1));
    document.getElementById('lbNext').addEventListener('click', () => moveLb(1));
    lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLb(); });
    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') closeLb();
      else if (e.key === 'ArrowLeft') moveLb(-1);
      else if (e.key === 'ArrowRight') moveLb(1);
    });
  }

  /* -------------------------------------------------------
     Parallax + scroll handling (rAF-throttled)
  ------------------------------------------------------- */
  const parallaxEls = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
  const rotatableCamera = document.querySelector('[data-rotate-scroll]');
  let ticking = false;

  function onScroll() {
    setNavState();
    if (!reduceMotion) {
      const vh = window.innerHeight;
      
      if (rotatableCamera) {
        const modelViewer = rotatableCamera.querySelector('model-viewer');
        if (modelViewer) {
          // Rotação relativa à posição da própria seção na tela (não ao scroll
          // total da página) — assim a câmera fica de frente (0deg) exatamente
          // quando centralizada na viewport, e gira suavemente para os lados
          // conforme o usuário entra/sai da seção, em vez de acumular um ângulo
          // gigante herdado do scroll do hero acima.
          const rect = rotatableCamera.getBoundingClientRect();
          const elementCenter = rect.top + rect.height / 2;
          const offset = elementCenter - vh / 2;
          const progress = clamp(offset / vh, -1, 1);
          const theta = -progress * 45;
          modelViewer.setAttribute('camera-orbit', `${theta.toFixed(1)}deg 80deg auto`);
        }
      }
      parallaxEls.forEach((el) => {
        const speed = parseFloat(el.dataset.parallax) || 0.2;
        if (el.classList.contains('hero__media')) {
          const target = el.querySelector('.hero__img');
          const h = el.offsetHeight || vh;
          const progress = clamp(window.scrollY / h, 0, 1);
          target.style.transform = 'translate3d(0,' + (progress * h * 0.16).toFixed(1) + 'px,0)';
        } else {
          const target = el.querySelector('img') || el;
          const rect = el.getBoundingClientRect();
          const center = rect.top + rect.height / 2;
          const p = clamp((vh / 2 - center) / vh, -1, 1);
          target.style.transform = 'translate3d(0,' + (p * speed * 280).toFixed(1) + 'px,0)';
        }
      });
    }
    ticking = false;
  }

  function requestScroll() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScroll);
    }
  }
  window.addEventListener('scroll', requestScroll, { passive: true });
  onScroll();

  /* -------------------------------------------------------
     Resize — recolumn + refill
  ------------------------------------------------------- */
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      if (masonry) {
        const n = colsForWidth(window.innerWidth);
        if (n !== colCount) redistribute(n);
        topUp();
      }
      if (window.innerWidth > 720) {
        nav.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
      onScroll();
    }, 200);
  });
})();
