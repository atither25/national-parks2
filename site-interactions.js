// Trail Scroll Progress Indicator & Page Entrance Microinteractions
(function() {
  'use strict';

  function initTrailProgress() {
    if (document.getElementById('trail-progress-container')) return;

    const container = document.createElement('div');
    container.id = 'trail-progress-container';
    container.className = 'trail-progress-container';
    container.setAttribute('aria-hidden', 'true');
    container.innerHTML = `
      <div class="trail-track">
        <div class="trail-fill" id="trail-fill"></div>
        <div class="trail-hiker" id="trail-hiker" title="Trail Progress">🥾</div>
      </div>
    `;
    document.body.appendChild(container);

    const fill = document.getElementById('trail-fill');
    const hiker = document.getElementById('trail-hiker');

    let ticking = false;

    function updateTrail() {
      const scrollY = window.pageYOffset || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(Math.max(scrollY / docHeight, 0), 1) : 0;
      const percent = (progress * 100).toFixed(2);

      if (fill) fill.style.width = percent + '%';
      if (hiker) hiker.style.left = percent + '%';

      ticking = false;
    }

    window.addEventListener('scroll', function() {
      if (!ticking) {
        window.requestAnimationFrame(updateTrail);
        ticking = true;
      }
    }, { passive: true });

    window.addEventListener('resize', updateTrail, { passive: true });
    updateTrail();
  }

  function initEntranceAnimations() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const selectors = [
      '.np-card',
      '.np-card-warm',
      '.np-field-note',
      '.np-stat-box',
      '.np-chart-container',
      '.np-page-header',
      '.np-explore-split',
      '.np-badge-grid'
    ];

    const targets = document.querySelectorAll(selectors.join(', '));

    targets.forEach((el, index) => {
      // Don't hide elements if JavaScript or IntersectionObserver is disabled/slow
      el.classList.add('np-reveal-item');
    });

    if (!('IntersectionObserver' in window)) {
      targets.forEach(el => el.classList.add('np-revealed'));
      return;
    }

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('np-revealed');
          obs.unobserve(entry.target);
        }
      });
    }, {
      rootMargin: '0px 0px -40px 0px',
      threshold: 0.05
    });

    targets.forEach(el => observer.observe(el));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      initTrailProgress();
      initEntranceAnimations();
    });
  } else {
    initTrailProgress();
    initEntranceAnimations();
  }
})();
