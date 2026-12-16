/* Portfolyo etkileşimi — çerçeve yok, bağımlılık yok.
   Kural: dil ve tema tercihi hatırlanır; hareket prefers-reduced-motion'a uyar. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  /* ----------------------------------------------------------- 1. tema */
  var themeBtn = document.getElementById('theme');

  function paintTheme(mode) {
    root.setAttribute('data-theme', mode);
    var en = root.getAttribute('lang') === 'en';
    if (themeBtn) {
      themeBtn.setAttribute('aria-pressed', mode === 'light' ? 'true' : 'false');
      themeBtn.textContent = mode === 'light' ? (en ? 'GRAPHITE' : 'GRAFİT') : (en ? 'PAPER' : 'KÂĞIT');
      themeBtn.setAttribute('aria-label', en ? 'Switch theme' : 'Temayı değiştir');
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', mode === 'light' ? '#F4F5F3' : '#1C2126');
  }

  var savedTheme = store.get('hk-theme');
  paintTheme(savedTheme === 'light' ? 'light' : 'dark');

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      paintTheme(next);
      store.set('hk-theme', next);
    });
  }

  /* ------------------------------------------------------------- 2. dil */
  var langBtn = document.getElementById('lang');
  var titles = {
    tr: 'Hüseyin Karaoğlu — Kritik Altyapı ve Veri Merkezi Yöneticisi',
    en: 'Hüseyin Karaoğlu — Critical Infrastructure & Data Centre Manager'
  };

  function paintLang(lang) {
    root.setAttribute('lang', lang);
    document.title = titles[lang] || titles.tr;
    var en = lang === 'en';
    var nav = document.querySelector('[data-nav-label]');
    if (nav) nav.setAttribute('aria-label', en ? 'Sections' : 'Bölümler');
    var skip = document.querySelector('.skip');
    if (skip) skip.textContent = en ? 'Skip to content' : 'İçeriğe geç';
    if (langBtn) {
      langBtn.textContent = lang === 'tr' ? 'EN' : 'TR';
      langBtn.setAttribute('aria-label', lang === 'tr' ? 'Switch to English' : 'Türkçeye geç');
      langBtn.setAttribute('aria-pressed', lang === 'en' ? 'true' : 'false');
    }
    paintTheme(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark');
  }

  var savedLang = store.get('hk-lang') === 'en' ? 'en' : 'tr';
  paintLang(savedLang);

  if (langBtn) {
    langBtn.addEventListener('click', function () {
      var next = root.getAttribute('lang') === 'tr' ? 'en' : 'tr';
      paintLang(next);
      store.set('hk-lang', next);
    });
  }

  /* --------------------------------------------- 3. görünürlük animasyonu */
  var revealables = document.querySelectorAll('[data-reveal]');

  if (!('IntersectionObserver' in window) || reduce.matches) {
    Array.prototype.forEach.call(revealables, function (el) { el.classList.add('is-in'); });
    var fill = document.getElementById('spineFill');
    if (fill) fill.style.width = '100%';
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.15 });
    Array.prototype.forEach.call(revealables, function (el) { io.observe(el); });

    /* omurga dolum çizgisi — bölüm ekranda ilerledikçe dolar */
    var spine = document.querySelector('.spine');
    var fillEl = document.getElementById('spineFill');
    if (spine && fillEl) {
      var onScroll = function () {
        var r = spine.getBoundingClientRect();
        var vh = window.innerHeight;
        var p = (vh * 0.85 - r.top) / (r.height + vh * 0.35);
        p = Math.max(0, Math.min(1, p));
        fillEl.style.width = (p * 100).toFixed(1) + '%';
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll, { passive: true });
      onScroll();
    }
  }

  /* --------------------------------------------------- 4. aktif bölüm */
  var links = document.querySelectorAll('.nav a');
  var sections = [];

  Array.prototype.forEach.call(links, function (a) {
    var id = a.getAttribute('href');
    if (id && id.indexOf('#') === 0) {
      var el = document.querySelector(id);
      if (el) sections.push({ el: el, a: a });
    }
  });

  if (sections.length && 'IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var item = sections.filter(function (s) { return s.el === entry.target; })[0];
        if (!item) return;
        if (entry.isIntersecting) {
          Array.prototype.forEach.call(links, function (a) { a.removeAttribute('aria-current'); });
          item.a.setAttribute('aria-current', 'true');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { spy.observe(s.el); });
  }
})();
