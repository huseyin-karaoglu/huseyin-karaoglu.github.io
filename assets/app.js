// Hüseyin Karaoğlu — hareket katmanı. Bağımlılık yok; azaltılmış harekette susar.
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;

  const selector = [
    '.block__head',
    '.row',
    '.decision',
    '.job',
    '.shot',
    '.proof__col',
    '.lab article',
    '.faq details',
    '.contact > *'
  ].join(',');

  const nodes = [...document.querySelectorAll(selector)];
  nodes.forEach((el) => {
    el.classList.add('reveal');
    const parent = el.parentElement;
    const siblings = parent ? [...parent.children].filter((c) => c.matches(selector)) : [];
    const index = Math.max(0, siblings.indexOf(el));
    el.style.transitionDelay = `${Math.min(index, 5) * 45}ms`;
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in');
      io.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });

  nodes.forEach((node) => io.observe(node));

  // Emniyet: gözlemci gecikirse görünür alandaki öğeleri hemen aç.
  let ticking = false;
  const revealVisible = () => {
    const vh = window.innerHeight;
    nodes.forEach((el) => {
      if (el.classList.contains('in')) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.94 && rect.bottom > 0) el.classList.add('in');
    });
  };
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { revealVisible(); ticking = false; });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  revealVisible();

  const counters = [...document.querySelectorAll('[data-count]')];
  const animate = (el) => {
    const target = Number(el.dataset.count);
    if (!Number.isFinite(target)) return;
    const suffix = el.dataset.suffix || '';
    const start = performance.now();
    const duration = 850;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = `${Math.round(target * eased)}${suffix}`;
      if (t < 1) requestAnimationFrame(tick);
      else el.textContent = `${target}${suffix}`;
    };
    requestAnimationFrame(tick);
  };

  const stats = document.querySelector('.stats');
  if (stats && counters.length) {
    const counterObserver = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      counters.forEach(animate);
      counterObserver.disconnect();
    }, { threshold: 0.4 });
    counterObserver.observe(stats);
  }
})();
