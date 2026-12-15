/* =============================================
   PostHog Website-Analyse (EU-Server)
   Wird NUR geladen, wenn im HubSpot-Cookie-Banner
   „Analyse“ erlaubt wurde. Widerruf stoppt die Erfassung.
   ============================================= */
(function () {
  var PH_KEY = 'phc_rhVWNdSGSXvdjmfNC6at37QVvwQuhBxgo4j5X7qWR8Hp';
  var PH_HOST = 'https://eu.i.posthog.com';
  var loaded = false;

  function loadPostHog() {
    if (loaded) {
      if (window.posthog && window.posthog.opt_in_capturing) window.posthog.opt_in_capturing();
      return;
    }
    loaded = true;
    !function(t,e){var o,n,p,r;e.__SV||(window.posthog&&window.posthog.__loaded)||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="capture identify alias people.set people.set_once set_config register register_once unregister opt_out_capturing has_opted_out_capturing opt_in_capturing reset isFeatureEnabled onFeatureFlags getFeatureFlag getFeatureFlagPayload reloadFeatureFlags group getActiveMatchingSurveys getSurveys onSessionId".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
    window.posthog.init(PH_KEY, {
      api_host: PH_HOST,
      person_profiles: 'identified_only',
      capture_pageview: true,
      capture_pageleave: true,
      autocapture: true,
      disable_session_recording: true,
      disable_surveys: true,
      loaded: function (ph) {
        // Falls früher widerrufen und jetzt wieder zugestimmt wurde
        if (ph.has_opted_out_capturing()) ph.opt_in_capturing();
        ph.register({ sprache: (document.documentElement.lang || 'de').slice(0, 2) });
      }
    });
  }

  function stopPostHog() {
    if (loaded && window.posthog && window.posthog.opt_out_capturing) window.posthog.opt_out_capturing();
  }

  var _hsp = window._hsp = window._hsp || [];
  _hsp.push(['addPrivacyConsentListener', function (consent) {
    var ok = consent && (consent.allowed || (consent.categories && consent.categories.analytics));
    if (ok) loadPostHog(); else stopPostHog();
  }]);
})();

// Eigene Ereignisse: werden nur gesendet, wenn PostHog nach Zustimmung geladen ist
function nkTrack(name, props) {
  if (window.posthog && window.posthog.__loaded && !window.posthog.has_opted_out_capturing()) {
    window.posthog.capture(name, props || {});
  }
}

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

  // --- ProvenExpert: Bewertung in der Beweisleiste live aus dem Siegel übernehmen ---
  // Das Siegel (proseal-v2.js) lädt die aktuellen Werte von ProvenExpert, ganz ohne API-Schlüssel.
  // Klappt das nicht (z. B. Werbeblocker), bleibt der fest eingetragene Stand im HTML stehen.
  const peRating = document.getElementById('peRating');
  if (peRating && 'MutationObserver' in window) {
    const peEN = (document.documentElement.lang || '').toLowerCase().startsWith('en');
    const readSeal = () => {
      const scoreEl = document.querySelector('.pe-scoreText');
      const countEl = document.querySelector('.pe-front-coloredBar, .pe-mobileBar');
      if (!scoreEl || !countEl) return false;
      const s = (scoreEl.textContent.match(/(\d+[.,]\d+)/) || [])[1];
      const n = parseInt((countEl.textContent.match(/(\d+)/) || [])[1], 10);
      const v = s ? parseFloat(s.replace(',', '.')) : NaN;
      if (!(v > 0 && v <= 5) || !(n > 0)) return false;
      let f = v.toFixed(2);
      if (f.endsWith('0')) f = f.slice(0, -1);
      peRating.textContent = peEN
        ? f + ' out of 5 from ' + n + ' reviews'
        : f.replace('.', ',') + ' von 5 aus ' + n + ' Bewertungen';
      return true;
    };
    if (!readSeal()) {
      const peObs = new MutationObserver(() => { if (readSeal()) peObs.disconnect(); });
      peObs.observe(document.body, { childList: true, subtree: true });
      setTimeout(() => peObs.disconnect(), 20000);
    }
  }

  // --- Mail/WhatsApp erst im Browser zusammensetzen (Schutz vor Spam-Crawlern) ---
  document.querySelectorAll('a.js-mail').forEach(a => {
    const addr = a.dataset.u + '@' + a.dataset.d;
    a.href = 'mailto:' + addr;
    a.textContent = addr;
    a.addEventListener('click', () => nkTrack('kontakt_klick', { kanal: 'email' }));
  });
  document.querySelectorAll('a.js-wa').forEach(a => {
    const n = a.dataset.n.split('').reverse().join('');
    a.href = 'https://wa.me/' + n;
    a.target = '_blank';
    a.rel = 'noopener';
    a.addEventListener('click', () => nkTrack('kontakt_klick', { kanal: 'whatsapp' }));
    a.textContent = (a.dataset.pre || '') + '+' + n.slice(0, 2) + ' ' + n.slice(2, 6) + ' ' + n.slice(6);
  });

  // --- Speaker-Reel: YouTube wird erst nach Klick geladen (Datenschutz) ---
  document.querySelectorAll('.reel[data-video]').forEach(reel => {
    const poster = reel.querySelector('.reel__poster');
    if (!poster) return;
    poster.addEventListener('click', () => {
      nkTrack('reel_gestartet');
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
    let started = false;
    form.addEventListener('focusin', () => {
      if (!started) { started = true; nkTrack('formular_begonnen'); }
    });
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
          const fd = new FormData(form);
          nkTrack('anfrage_gesendet', {
            interesse: fd.get('interesse') || '',
            budget: fd.get('budget') || '',
            quelle: fd.get('quelle') || ''
          });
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
