/* =============================================
   NIKOLAUS KLEEMANN - Main JavaScript
   ============================================= */
document.addEventListener('DOMContentLoaded', () => {
  // --- Mobile Menu Toggle ---
  const menuToggle = document.getElementById('menuToggle');
  const mainNav = document.getElementById('mainNav');
  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', () => {
      menuToggle.classList.toggle('active');
      mainNav.classList.toggle('open');
      document.body.style.overflow = mainNav.classList.contains('open') ? 'hidden' : '';
    });
    mainNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        menuToggle.classList.remove('active');
        mainNav.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  // --- Header scroll effect ---
  const header = document.getElementById('header');
  if (header) {
    const onScroll = () => {
      header.classList.toggle('scrolled', window.scrollY > 20);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // --- Fade-in on scroll (Intersection Observer) ---
  const fadeElements = document.querySelectorAll('.fade-in');
  if (fadeElements.length > 0 && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.15,
      rootMargin: '0px 0px -40px 0px'
    });
    fadeElements.forEach((el, i) => {
      el.style.transitionDelay = `${i % 3 * 0.1}s`;
      observer.observe(el);
    });
  } else {
    fadeElements.forEach(el => el.classList.add('visible'));
  }

  // --- Smooth scroll for anchor links ---
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // --- Mail/WhatsApp erst im Browser zusammensetzen (Schutz vor Spam-Crawlern) ---
  document.querySelectorAll('a.js-mail').forEach(a => {
    const addr = a.dataset.u + '@' + a.dataset.d;
    a.href = 'mailto:' + addr;
    a.textContent = addr;
  });
  document.querySelectorAll('a.js-wa').forEach(a => {
    const n = a.dataset.n.split('').reverse().join('');
    a.href = 'https://wa.me/' + n;
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = (a.dataset.pre || '') + '+' + n.slice(0, 2) + ' ' + n.slice(2, 6) + ' ' + n.slice(6);
  });

  // --- Speaker-Reel: YouTube wird erst nach Klick geladen (Datenschutz) ---
  document.querySelectorAll('.reel[data-video]').forEach(reel => {
    const poster = reel.querySelector('.reel__poster');
    if (!poster) return;
    poster.addEventListener('click', () => {
      const iframe = document.createElement('iframe');
      iframe.src = 'https://www.youtube-nocookie.com/embed/' + reel.dataset.video + '?autoplay=1&rel=0';
      iframe.title = 'Speaker-Reel Nikolaus Kleemann';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      iframe.allowFullscreen = true;
      reel.innerHTML = '';
      reel.appendChild(iframe);
    });
  });

  // --- Contact form handling (Web3Forms) ---
  const form = document.getElementById('contactForm');
  const isEN = (document.documentElement.lang || '').toLowerCase().startsWith('en');
  const T = isEN
    ? { sending: 'Sending...', sent: 'Sent!', error: 'Error – please try again' }
    : { sending: 'Wird gesendet...', sent: 'Gesendet!', error: 'Fehler – bitte erneut versuchen' };
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = form.querySelector('button[type="submit"]');
      const originalText = btn.textContent;
      btn.textContent = T.sending;
      btn.disabled = true;

      try {
        const response = await fetch(form.action, {
          method: 'POST',
          body: new FormData(form),
          headers: { 'Accept': 'application/json' }
        });

        if (response.ok) {
          const success = document.getElementById('formSuccess');
          if (success) {
            form.reset();
            form.style.display = 'none';
            success.classList.add('is-visible');
            success.focus();
            return;
          }
          btn.textContent = T.sent;
          btn.style.background = '#28a745';
          btn.style.borderColor = '#28a745';
          form.reset();
          setTimeout(() => {
            btn.textContent = originalText;
            btn.style.background = '';
            btn.style.borderColor = '';
            btn.disabled = false;
          }, 2500);
        } else {
          throw new Error('Fehler beim Senden');
        }
      } catch (err) {
        btn.textContent = T.error;
        btn.style.background = '#dc3545';
        setTimeout(() => {
          btn.textContent = originalText;
          btn.style.background = '';
          btn.disabled = false;
        }, 3000);
      }
    });
  }
});
