/* =============================================================
   INVITATIONAL — app logic
   ============================================================= */
(function () {
  'use strict';

  var DESIGN_W = 1813;
  var $  = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ----------------------------------------------------------- *
   *  Design unit — keeps the 1813px canvas proportional to the
   *  viewport, matching how the source design scales.
   * ----------------------------------------------------------- */
  var mqMobile = window.matchMedia('(max-width: 900px)');

  function setUnit() {
    if (mqMobile.matches) {
      document.documentElement.style.removeProperty('--u');
      return;
    }
    var w = document.documentElement.clientWidth;
    document.documentElement.style.setProperty('--u', (w / DESIGN_W) + 'px');
  }
  setUnit();
  window.addEventListener('resize', setUnit);
  if (mqMobile.addEventListener) mqMobile.addEventListener('change', setUnit);

  /* ----------------------------------------------------------- *
   *  Data
   * ----------------------------------------------------------- */
  var MATCHES = [
    { event: 'THE FINALS - OPENING CIRCUIT - AMERICAS', date: 'AUGUST 21ST',    time: '10:00 AM CT' },
    { event: 'RAINBOW SIX SIEGE - SEASON 0 - EMEA',     date: 'SEPTEMBER 1ST',  time: '3:00 AM CT'  },
    { event: 'RAINBOW SIX SIEGE - SEASON 0 - EMEA',     date: 'SEPTEMBER 1ST',  time: '3:00 AM CT'  },
    { event: 'OVERWATCH - SEASON 0 - APAC',             date: 'SEPTEMBER 9TH',  time: '7:00 PM CT'  },
    { event: 'MARVEL RIVALS - OPENING CIRCUIT - EMEA',  date: 'SEPTEMBER 14TH', time: '11:30 AM CT' },
    { event: 'HALO - SEASON 0 - AMERICAS',              date: 'SEPTEMBER 22ND', time: '2:00 PM CT'  }
  ];

  /* Panel geometry lifted from the source design (1813px canvas).
     Each panel is a parallelogram slanting 130.56px over its 614.4px
     height; `w` is the width of its bounding box. */
  var SLANT = 130.56;
  var PANEL_H = 614.4;
  var GAMES = [
    { name: 'HALO INFINITE',     img: 'assets/game-halo-infinite.png', w: 469.985, imgW: 1093.6, imgX: -311.8 },
    { name: 'THE FINALS',        img: 'assets/game-the-finals.png',    w: 447.899, imgW: 1093.6, imgX: -322.8 },
    { name: 'RAINBOW SIX SIEGE', img: 'assets/game-rainbow-six.png',   w: 469.985, imgW: 1093.6, imgX: -311.8 },
    { name: 'FORTNITE',          img: 'assets/game-fortnite.png',      w: 443.482, imgW: 1093.6, imgX: -325.0 },
    { name: 'HALO',              img: 'assets/game-halo.png',          w: 469.985, imgW: 1093.6, imgX: -311.8 },
    { name: 'VALORANT',          img: 'assets/game-fortnite.png',      w: 469.985, imgW: 1093.6, imgX: -311.8 },
    { name: 'OVERWATCH',         img: 'assets/overwatch.png',          w: 447.899, imgW: 1093.6, imgX: -322.8 },
    { name: 'MARVEL RIVALS',     img: 'assets/marvel-rivals.png',      w: 469.985, imgW: 1093.6, imgX: -311.8 }
  ];

  var U = function (n) { return 'calc(' + n + ' * var(--u))'; };

  /* ----------------------------------------------------------- *
   *  Upcoming matches
   * ----------------------------------------------------------- */
  var matchTrack = $('#matchTrack');

  MATCHES.forEach(function (m) {
    var el = document.createElement('article');
    el.className = 'match';
    el.innerHTML =
      '<img class="match__liquid" src="assets/team-liquid.png" alt="Team Liquid">' +
      '<p class="match__vs">VS</p>' +
      '<img class="match__mibr" src="assets/mibr.png" alt="MIBR">' +
      '<p class="match__teams">TEAM LIQUID<br>VERSUS MBR</p>' +
      '<span class="match__rule"></span>' +
      '<p class="match__event">' + m.event + '</p>' +
      '<p class="match__date">' + m.date + '</p>' +
      '<p class="match__time">' + m.time + '</p>';
    matchTrack.appendChild(el);
  });

  /* ----------------------------------------------------------- *
   *  Games strip
   * ----------------------------------------------------------- */
  var strip = $('#gameStrip');
  var inner = document.createElement('div');
  inner.className = 'gamestrip__inner';

  /* In the source design the first panel's frame starts at x=19.74 while the
     strip itself is clipped from x=223.5, so panel one enters mid-slant. */
  var STRIP_X = 223.5;
  var FIRST_PANEL_X = 19.7431;
  var x = FIRST_PANEL_X - STRIP_X;

  GAMES.forEach(function (g) {
    var a = document.createElement('a');
    a.className = 'gpanel';
    a.href = '#games';
    a.setAttribute('aria-label', g.name);
    a.style.left = U(x);
    a.style.width = U(g.w);
    /* parallelogram: top edge starts SLANT px right of the bottom edge */
    a.style.clipPath =
      'polygon(' + U(SLANT) + ' 0, ' + U(g.w) + ' 0, ' +
      U(g.w - SLANT) + ' ' + U(PANEL_H) + ', 0 ' + U(PANEL_H) + ')';

    var img = document.createElement('img');
    img.className = 'gpanel__img';
    img.src = g.img;
    img.alt = '';
    img.loading = 'lazy';
    img.style.left = U(g.imgX);
    img.style.width = U(g.imgW);

    var name = document.createElement('span');
    name.className = 'gpanel__name';
    name.textContent = g.name;

    a.appendChild(img);
    a.appendChild(name);
    inner.appendChild(a);

    /* consecutive panels tile edge to edge along their slanted seam */
    x += g.w - SLANT - 2;
  });

  inner.style.width = U(x + SLANT + 40 - (FIRST_PANEL_X - STRIP_X));
  strip.appendChild(inner);

  $$('.gpanel').forEach(function (p) {
    p.addEventListener('click', function (e) {
      e.preventDefault();
      toast('Opening ' + p.getAttribute('aria-label') + ' page');
    });
  });

  /* ----------------------------------------------------------- *
   *  Wheel → horizontal scroll (the design labels both strips
   *  "SCROLL WHEEL")
   * ----------------------------------------------------------- */
  function wheelScroll(el, speed) {
    el.addEventListener('wheel', function (e) {
      if (e.ctrlKey) return;
      var d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      var max = el.scrollWidth - el.clientWidth;
      if (max <= 1) return;
      /* let the page take over once the strip is at either end */
      var atStart = el.scrollLeft <= 0 && d < 0;
      var atEnd = el.scrollLeft >= max - 1 && d > 0;
      if (atStart || atEnd) return;
      e.preventDefault();
      el.scrollLeft += d * speed;
    }, { passive: false });

    el.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { el.scrollLeft += 300; e.preventDefault(); }
      if (e.key === 'ArrowLeft')  { el.scrollLeft -= 300; e.preventDefault(); }
    });
  }
  wheelScroll(matchTrack, 1.1);
  wheelScroll(strip, 1.3);

  /* drag-to-scroll for both strips */
  function dragScroll(el) {
    var down = false, startX = 0, startL = 0, moved = false;
    el.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'touch') return;
      down = true; moved = false;
      startX = e.clientX; startL = el.scrollLeft;
      el.style.cursor = 'grabbing';
    });
    window.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - startX;
      if (Math.abs(dx) > 4) moved = true;
      el.scrollLeft = startL - dx;
    });
    window.addEventListener('pointerup', function () {
      down = false; el.style.cursor = '';
    });
    el.addEventListener('click', function (e) {
      if (moved) { e.preventDefault(); e.stopPropagation(); }
    }, true);
  }
  dragScroll(matchTrack);
  dragScroll(strip);

  /* ----------------------------------------------------------- *
   *  Hero slideshow
   * ----------------------------------------------------------- */
  var slides = $$('.hero-photo');
  var dots = $$('.hero-dot');
  var current = 0;
  var timer;

  function goTo(i) {
    current = (i + slides.length) % slides.length;
    slides.forEach(function (s, n) { s.classList.toggle('is-active', n === current); });
    dots.forEach(function (d, n) {
      d.classList.toggle('is-active', n === current);
      d.setAttribute('aria-selected', n === current ? 'true' : 'false');
    });
  }

  function play() {
    stop();
    timer = setInterval(function () { goTo(current + 1); }, 6000);
  }
  function stop() { if (timer) clearInterval(timer); }

  dots.forEach(function (d) {
    d.addEventListener('click', function () {
      goTo(parseInt(d.dataset.slide, 10));
      play();
    });
  });

  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) play();
  document.addEventListener('visibilitychange', function () {
    document.hidden ? stop() : play();
  });

  /* ----------------------------------------------------------- *
   *  Language menu
   * ----------------------------------------------------------- */
  var langBtn = $('#langBtn');
  var langMenu = $('#langMenu');

  function closeLang() {
    langMenu.hidden = true;
    langBtn.setAttribute('aria-expanded', 'false');
  }

  langBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    var open = langMenu.hidden;
    langMenu.hidden = !open;
    langBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  $$('#langMenu li').forEach(function (li) {
    function pick() {
      $$('#langMenu li').forEach(function (o) { o.setAttribute('aria-selected', 'false'); });
      li.setAttribute('aria-selected', 'true');
      $('.pill--lang .pill__label').textContent = li.textContent;
      closeLang();
    }
    li.addEventListener('click', pick);
    li.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
  });

  document.addEventListener('click', closeLang);

  /* ----------------------------------------------------------- *
   *  Search
   * ----------------------------------------------------------- */
  $('#searchForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var q = $('#searchInput').value.trim();
    toast(q ? 'Searching for “' + q + '”' : 'Type something to search');
  });

  /* ----------------------------------------------------------- *
   *  Modal
   * ----------------------------------------------------------- */
  var modal = $('#modal');
  var lastFocus = null;

  function openModal(kind, label) {
    lastFocus = document.activeElement;
    if (kind === 'register') {
      $('#modalTitle').textContent = 'REGISTER';
      $('#modalBody').textContent = 'Entry for ' + label + ' — $50 entry fee, $1,500 prize pool. Sign in to complete registration.';
    } else {
      $('#modalTitle').textContent = 'SIGN IN';
      $('#modalBody').textContent = 'Sign in to register for tournaments, follow teams and save your schedule.';
    }
    modal.hidden = false;
    $('#mEmail').focus();
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }

  $$('[data-modal]').forEach(function (b) {
    b.addEventListener('click', function () {
      openModal(b.dataset.modal, b.dataset.tournament || '');
    });
  });
  $$('[data-close]').forEach(function (b) { b.addEventListener('click', closeModal); });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (!modal.hidden) closeModal();
    closeLang();
  });

  /* keep tab focus inside the dialog */
  modal.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;
    var f = $$('button, input', modal).filter(function (n) { return n.offsetParent !== null; });
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  $('#modalForm').addEventListener('submit', function (e) {
    e.preventDefault();
    closeModal();
    toast('Welcome back');
  });

  /* ----------------------------------------------------------- *
   *  Nav — smooth scroll + current-section highlight
   * ----------------------------------------------------------- */
  var navLinks = $$('.mainnav__link');
  var burger = $('#burger');
  var mainnav = $('.mainnav');

  burger.addEventListener('click', function () {
    var open = mainnav.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  navLinks.forEach(function (a) {
    a.addEventListener('click', function (e) {
      var target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      mainnav.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
      history.replaceState(null, '', a.getAttribute('href'));
    });
  });

  var sections = navLinks
    .map(function (a) { return document.querySelector(a.getAttribute('href')); })
    .filter(Boolean);

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) {
          a.classList.toggle('is-current', a.getAttribute('href') === '#' + en.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { io.observe(s); });
  }

  /* ----------------------------------------------------------- *
   *  Toast
   * ----------------------------------------------------------- */
  var toastEl = $('#toast');
  var toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2600);
  }

  /* register / footer links that go nowhere yet */
  $$('.fcol a').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      toast(a.textContent + ' — coming soon');
    });
  });
})();
