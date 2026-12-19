(function () {
  var root = document.documentElement;
  var particleCanvas = document.createElement('canvas');
  particleCanvas.className = 'particle-field';
  particleCanvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(particleCanvas);
  var particleContext = particleCanvas.getContext('2d');
  var particles = [];
  var particleWidth = 0;
  var particleHeight = 0;
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function resizeParticles() {
    var ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    particleWidth = window.innerWidth;
    particleHeight = window.innerHeight;
    particleCanvas.width = Math.round(particleWidth * ratio);
    particleCanvas.height = Math.round(particleHeight * ratio);
    particleCanvas.style.width = particleWidth + 'px';
    particleCanvas.style.height = particleHeight + 'px';
    particleContext.setTransform(ratio, 0, 0, ratio, 0, 0);
    var count = Math.min(54, Math.max(24, Math.round(particleWidth * particleHeight / 26000)));
    particles = Array.from({ length: count }, function () {
      return { x: Math.random() * particleWidth, y: Math.random() * particleHeight,
        r: .6 + Math.random() * 1.5, v: .12 + Math.random() * .28,
        phase: Math.random() * Math.PI * 2 };
    });
  }

  var particleFrame = 0;
  function drawParticles() {
    particleFrame = 0;
    particleContext.clearRect(0, 0, particleWidth, particleHeight);
    particles.forEach(function (p) {
      p.y -= p.v;
      p.x += Math.sin(p.phase) * .12;
      p.phase += .008;
      if (p.y < -4) { p.y = particleHeight + 4; p.x = Math.random() * particleWidth; }
      particleContext.beginPath();
      particleContext.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      particleContext.fillStyle = 'rgba(125,198,255,' + (.18 + (Math.sin(p.phase) + 1) * .2) + ')';
      particleContext.shadowColor = 'rgba(35,145,255,.55)';
      particleContext.shadowBlur = 7;
      particleContext.fill();
    });
    particleContext.shadowBlur = 0;
    if (!reducedMotion && !document.hidden) particleFrame = window.requestAnimationFrame(drawParticles);
  }
  resizeParticles();
  drawParticles();
  window.addEventListener('resize', resizeParticles, { passive: true });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { if (particleFrame) window.cancelAnimationFrame(particleFrame); particleFrame = 0; }
    else if (!reducedMotion && !particleFrame) particleFrame = window.requestAnimationFrame(drawParticles);
  });
  root.classList.add('motion-ready');
  var targets = document.querySelectorAll('main > section, footer');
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
    var center = window.innerHeight * 0.52;
    document.querySelectorAll('main > section').forEach(function (el) {
      var rect = el.getBoundingClientRect();
      var distance = Math.abs((rect.top + rect.height * 0.5) - center) / (window.innerHeight * 1.15);
      var proximity = Math.max(0, 1 - distance);
      el.style.setProperty('--scene-scale', (0.78 + proximity * 0.24).toFixed(3));
      el.style.setProperty('--scene-depth', (proximity * 90 - 24).toFixed(0) + 'px');
      el.style.setProperty('--scene-light', (proximity * 0.22).toFixed(3));
    });
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { window.requestAnimationFrame(updateProgress); ticking = true; }
  }, { passive: true });
  window.addEventListener('resize', updateProgress);
  updateProgress();

  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var mouseX = window.innerWidth * 0.5;
    var mouseY = window.innerHeight * 0.4;
    var targetMouseX = mouseX;
    var targetMouseY = mouseY;
    var glowFrame = 0;
    function moveGlow() {
      mouseX += (targetMouseX - mouseX) * 0.12;
      mouseY += (targetMouseY - mouseY) * 0.12;
      root.style.setProperty('--mouse-x', mouseX.toFixed(1) + 'px');
      root.style.setProperty('--mouse-y', mouseY.toFixed(1) + 'px');
      if (Math.abs(targetMouseX - mouseX) + Math.abs(targetMouseY - mouseY) > 0.5) {
        glowFrame = window.requestAnimationFrame(moveGlow);
      } else glowFrame = 0;
    }
    var depthItems = document.querySelectorAll('.work-card, .genre, .editor, .social, .about-photo, .contact-photo');
    depthItems.forEach(function (item) {
      item.addEventListener('pointermove', function (event) {
        var rect = item.getBoundingClientRect();
        var x = (event.clientX - rect.left) / rect.width - 0.5;
        var y = (event.clientY - rect.top) / rect.height - 0.5;
        item.style.setProperty('--tilt-x', (-y * 3) + 'deg');
        item.style.setProperty('--tilt-y', (x * 3) + 'deg');
      });
      item.addEventListener('pointerleave', function () {
        item.style.setProperty('--tilt-x', '0deg');
        item.style.setProperty('--tilt-y', '0deg');
      });
    });

    window.addEventListener('pointermove', function (event) {
      root.style.setProperty('--pointer-x', ((event.clientX / window.innerWidth) - 0.5).toFixed(3));
      root.style.setProperty('--pointer-y', ((event.clientY / window.innerHeight) - 0.5).toFixed(3));
      targetMouseX = event.clientX;
      targetMouseY = event.clientY;
      if (!glowFrame) glowFrame = window.requestAnimationFrame(moveGlow);
    }, { passive: true });
  }
}());
