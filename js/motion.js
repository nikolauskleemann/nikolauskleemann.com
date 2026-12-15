/* Website 3.0 · Bewegungsschicht (GSAP, ScrollTrigger, SplitText, Lenis).
   Alles hier ist Zusatz: Ohne dieses Skript oder bei "Bewegung reduzieren" bleibt die Seite vollständig und still. */
(function () {
  // Vorschau: ?hero=licht | reel | still
  var hero = document.querySelector('.hero');
  var q = new URLSearchParams(location.search).get('hero');
  if (hero && q) hero.dataset.hero = q;

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Akt 1: der Saal bewegt sich. Video nur auf großen Bildschirmen, ohne Datensparmodus, ohne "Bewegung reduzieren".
  var video = hero && hero.querySelector('.hero__video');
  var saveData = navigator.connection && navigator.connection.saveData;
  if (video && hero.dataset.hero === 'video' && !reduce && !saveData && window.matchMedia('(min-width: 48rem)').matches) {
    var pause = hero.querySelector('.hero__pause');
    video.src = video.dataset.src;
    video.addEventListener('playing', function () { video.classList.add('is-playing'); if (pause) pause.hidden = false; }, { once: true });
    video.play().catch(function () {});
    if (pause) pause.addEventListener('click', function () {
      var on = !video.paused;
      if (on) video.pause(); else video.play();
      pause.setAttribute('aria-pressed', on ? 'true' : 'false');
      pause.textContent = on ? pause.dataset.play : pause.dataset.pause;
    });
  }

  // ProvenExpert-Siegel: im Hero steht die Bewertung schon, das schwebende Siegel erscheint erst danach.
  if (hero && hero.hasAttribute('data-hero') && 'IntersectionObserver' in window) {
    var heroVisible = true, seal = null;
    var applySeal = function () { if (seal) seal.classList.toggle('pe-hide-in-hero', heroVisible); };
    var findSeal = function () {
      var el = document.querySelector('.pe-scoreText');
      while (el && el !== document.body) {
        if (getComputedStyle(el).position === 'fixed') { seal = el; applySeal(); return true; }
        el = el.parentElement;
      }
      return false;
    };
    if (!findSeal()) {
      var mo = new MutationObserver(function () { if (findSeal()) mo.disconnect(); });
      mo.observe(document.body, { childList: true, subtree: true });
      setTimeout(function () { mo.disconnect(); }, 20000);
    }
    new IntersectionObserver(function (e) { heroVisible = e[0].isIntersecting; applySeal(); }, { threshold: 0.15 }).observe(hero);
  }

  if (reduce || !window.gsap) return;
  var hasSplit = typeof SplitText !== 'undefined';
  gsap.registerPlugin.apply(gsap, hasSplit ? [ScrollTrigger, SplitText] : [ScrollTrigger]);

  // Weiches Scrollen
  if (window.Lenis) {
    var lenis = new Lenis({ duration: 1.1, anchors: { offset: -80 } });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  // Akt 1: der Kernsatz baut sich Zeile für Zeile auf
  var h1 = document.querySelector('.hero h1');
  if (h1 && hasSplit) {
    document.fonts.ready.then(function () {
      var split = SplitText.create(h1, { type: 'lines', mask: 'lines', linesClass: 'split-line' });
      var tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
      tl.from(split.lines, { yPercent: 110, duration: 1.1, stagger: 0.16 })
        .from('.hero .lead', { opacity: 0, y: 16, duration: 0.8 }, '-=0.6')
        .from('.hero__actions, .hero__proof', { opacity: 0, y: 16, duration: 0.8, stagger: 0.1 }, '-=0.5');
    });
  }

  // Akt 3: die Keynotes stehen still, während sie durchwechseln
  var section = document.getElementById('keynote');
  var stage = section && section.querySelector('.kn-stage');
  var mm = gsap.matchMedia();
  mm.add('(min-width: 60.01rem)', function () {
    if (!stage) return;
    var items = gsap.utils.toArray(stage.querySelectorAll('.keynote'));
    var visual = document.createElement('div');
    visual.className = 'kn-visual';
    visual.setAttribute('aria-hidden', 'true');
    items.forEach(function (li) { var im = new Image(); im.src = li.dataset.img; im.alt = ''; visual.appendChild(im); });
    var count = document.createElement('div');
    count.className = 'kn-count';
    count.innerHTML = items.map(function () { return '<i><b></b></i>'; }).join('');
    visual.appendChild(count);
    stage.prepend(visual);
    section.classList.add('is-pinned');
    var pics = visual.querySelectorAll('img');
    var bars = count.querySelectorAll('b');

    var tl = gsap.timeline({
      scrollTrigger: { trigger: stage, pin: stage, start: 'top top+=' + 112, end: '+=' + (items.length * 80) + '%', scrub: 0.6 }
    });
    items.forEach(function (li, i) {
      tl.to(bars[i], { scaleX: 1, duration: 1, ease: 'none' }, i);
      if (i === items.length - 1) return;
      tl.to(li, { opacity: 0, y: -40, duration: 0.3 }, i + 0.7)
        .fromTo(items[i + 1], { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.3 }, i + 0.85)
        .to(pics[i], { opacity: 0, scale: 1.06, duration: 0.4 }, i + 0.7)
        .fromTo(pics[i + 1], { opacity: 0, scale: 1.06 }, { opacity: 1, scale: 1, duration: 0.4 }, i + 0.75);
    });
    // Tastatur: Fokus auf eine Keynote springt zu ihrer Stelle
    return function () { visual.remove(); section.classList.remove('is-pinned'); };
  });

  // Akt 4: Stimmen und Formate kommen ruhig herein (einmal, ohne Rückweg)
  gsap.utils.toArray('.voice, .formats tbody tr, .occasion').forEach(function (el) {
    gsap.from(el, { opacity: 0, y: 24, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });
})();
