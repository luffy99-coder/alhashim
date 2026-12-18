/* AL-HASHIM - main.js : animations et interactions */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var touch = window.matchMedia('(hover: none)').matches;

  /* Preloader */
  function hidePreloader() {
    var p = document.getElementById('preloader');
    if (p) p.classList.add('done');
  }
  window.addEventListener('load', function () { setTimeout(hidePreloader, 600); });
  setTimeout(hidePreloader, 4000);

  /* Annee du footer */
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  /* Header, barre de progression */
  var header = document.getElementById('header');
  var bar = document.getElementById('progress');
  function onScroll() {
    var st = window.scrollY || document.documentElement.scrollTop;
    var h = document.documentElement.scrollHeight - window.innerHeight;
    if (header) header.classList.toggle('scrolled', st > 40);
    if (bar && h > 0) bar.style.width = (st / h * 100) + '%';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Menu mobile */
  var burger = document.getElementById('burger');
  var links = document.getElementById('navLinks');
  if (burger && links) {
    burger.addEventListener('click', function () {
      var open = burger.classList.toggle('open');
      links.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
    });
    links.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        burger.classList.remove('open');
        links.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });
  }

  /* Fermer le menu avec Echap */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && burger && burger.classList.contains('open')) burger.click();
  });

  /* Apparitions au scroll */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* Compteurs animes */
  function format(n, el) {
    if (el.dataset.plain) return String(n);
    if (el.dataset.sep) return n.toLocaleString('fr-FR').replace(/\u202f|\u00a0/g, ' ');
    return String(n);
  }
  function countUp(el) {
    var target = parseInt(el.dataset.count, 10) || 0;
    var suffix = el.dataset.suffix || '';
    if (reduce) { el.textContent = format(target, el) + suffix; return; }
    var dur = 1800, t0 = null;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1);
      var e = 1 - Math.pow(1 - p, 4);
      el.textContent = format(Math.round(target * e), el) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { countUp(en.target); co.unobserve(en.target); }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { co.observe(el); });
  } else {
    counters.forEach(countUp);
  }

  /* Cartes metiers : retournement au toucher / clavier */
  document.querySelectorAll('.flip').forEach(function (card) {
    function toggle() {
      var willOpen = !card.classList.contains('open');
      document.querySelectorAll('.flip.open').forEach(function (c) { c.classList.remove('open'); });
      if (willOpen) card.classList.add('open');
    }
    card.addEventListener('click', function () { if (window.matchMedia('(hover: none)').matches) toggle(); });
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
    });
  });

  /* Inclinaison 3D des cartes (souris) */
  if (!touch && !reduce) {
    document.querySelectorAll('[data-tilt]').forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var yy = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = 'perspective(900px) rotateY(' + (x * 14) + 'deg) rotateX(' + (-yy * 14) + 'deg) translateY(-6px)';
      });
      card.addEventListener('mouseleave', function () { card.style.transform = ''; });
    });
  }

  /* Curseur lumineux */
  var glow = document.getElementById('cursorGlow');
  if (glow && !touch && !reduce) {
    var gx = 0, gy = 0, cx = 0, cy = 0;
    window.addEventListener('mousemove', function (e) {
      gx = e.clientX; gy = e.clientY; glow.classList.add('on');
    });
    (function loop() {
      cx += (gx - cx) * 0.12; cy += (gy - cy) * 0.12;
      glow.style.left = cx + 'px'; glow.style.top = cy + 'px';
      requestAnimationFrame(loop);
    })();
  }

  /* Parallaxe douce du hero (partagee avec la 3D) */
  window.ALH = window.ALH || {};
  window.ALH.pointer = { x: 0, y: 0 };
  window.addEventListener('mousemove', function (e) {
    window.ALH.pointer.x = (e.clientX / window.innerWidth - 0.5) * 2;
    window.ALH.pointer.y = (e.clientY / window.innerHeight - 0.5) * 2;
  });
  window.addEventListener('deviceorientation', function (e) {
    if (e.gamma == null) return;
    window.ALH.pointer.x = Math.max(-1, Math.min(1, e.gamma / 30));
    window.ALH.pointer.y = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
  });
})();
