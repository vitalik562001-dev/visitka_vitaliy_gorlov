(function () {
  var root = document.documentElement;
  root.classList.add('motion-ready');
  var targets = document.querySelectorAll('main > section, .hero, footer');
  targets.forEach(function (el, i) {
    el.classList.add('motion-reveal');
    el.style.setProperty('--reveal-order', Math.min(i % 4, 3));
  });

  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -7% 0px' });
    targets.forEach(function (el) { observer.observe(el); });
  } else {
    targets.forEach(function (el) { el.classList.add('is-visible'); });
  }

  var ticking = false;
  function updateProgress() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    root.style.setProperty('--page-progress', max > 0 ? (window.scrollY / max) * 100 + '%' : '0%');
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { window.requestAnimationFrame(updateProgress); ticking = true; }
  }, { passive: true });
  updateProgress();
}());
