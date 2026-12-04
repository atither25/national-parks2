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
      if (hiker) {
        hiker.style.left = percent + '%';
        // Subtly hide hiker when at the very top of the trail
        hiker.style.opacity = progress > 0.005 ? '1' : '0';
      }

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
      '.np-page-header',
      '.np-card',
      '.np-card-warm',
      '.np-field-note',
      '.np-stat-box',
      '.np-chart-container',
      '.np-explore-split',
      '.np-badge-grid',
      'main section h2',
      '.callout'
    ];

    const targets = document.querySelectorAll(selectors.join(', '));

    if (!('IntersectionObserver' in window)) {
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
      rootMargin: '0px 0px -20px 0px',
      threshold: 0.05
    });

    targets.forEach(el => observer.observe(el));
  }

  function initStatCounters() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const statElements = document.querySelectorAll('.np-stat-value');
    if (!statElements.length || !('IntersectionObserver' in window)) {
      return;
    }

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          obs.unobserve(el);

          const rawText = el.textContent.trim();
          // Match numbers with possible decimals and suffixes e.g., "87", "3.2B", "14.2M", "100%", "26"
          const match = rawText.match(/^([^\d]*)([\d,.]+)(.*)$/);
          if (!match) return;

          const prefix = match[1] || '';
          const numStr = match[2].replace(/,/g, '');
          const suffix = match[3] || '';
          const targetNum = parseFloat(numStr);
          if (isNaN(targetNum)) return;

          const hasDecimals = numStr.includes('.');
          const decimalPlaces = hasDecimals ? (numStr.split('.')[1] || '').length : 0;
          const duration = 1200; // ms
          const startTime = performance.now();

          function animate(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            // Ease-out cubic
            const easeProgress = 1 - Math.pow(1 - progress, 3);
            const currentNum = targetNum * easeProgress;

            let displayNum = hasDecimals 
              ? currentNum.toFixed(decimalPlaces) 
              : Math.round(currentNum).toLocaleString();

            el.textContent = `${prefix}${displayNum}${suffix}`;

            if (progress < 1) {
              requestAnimationFrame(animate);
            } else {
              el.textContent = rawText; // Ensure exact final text
            }
          }

          requestAnimationFrame(animate);
        }
      });
    }, {
      rootMargin: '0px 0px -10px 0px',
      threshold: 0.1
    });

    statElements.forEach(el => observer.observe(el));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      initTrailProgress();
      initEntranceAnimations();
      initStatCounters();
    });
  } else {
    initTrailProgress();
    initEntranceAnimations();
    initStatCounters();
  }
})();
