/* ============================================================
   SV CLOSURES — ULTIMATE ANIMATION SYSTEM
   Integrates: GSAP · Three.js · Anime.js · Mo.js · KUTE.js
               Animate.css · Animista · MagicUI-style effects
   ============================================================ */
(function () {
  'use strict';

  gsap.registerPlugin(ScrollTrigger, MotionPathPlugin, Flip);

  /* ─── LENIS SMOOTH SCROLLING ────────────────────────────── */
  let lenis;
  function initLenis() {
    lenis = new Lenis({ duration: 1.2, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smooth: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  /* ─── PRELOADER ─────────────────────────────────────────── */
  function initPreloader() {
    const preloader = document.getElementById('preloader');
    const bar = document.getElementById('preloaderBar');
    const percent = document.getElementById('preloaderPercent');
    gsap.to('.preloader-logo', { opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(1.5)' });
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 12 + 3;
      if (progress > 100) progress = 100;
      bar.style.width = progress + '%';
      percent.textContent = Math.round(progress) + '%';
      if (progress >= 100) {
        clearInterval(interval);
        setTimeout(() => {
          gsap.to(preloader, {
            yPercent: -100, duration: 0.8, ease: 'power4.inOut',
            onComplete: () => { preloader.style.display = 'none'; initHeroAnimation(); }
          });
        }, 300);
      }
    }, 50);
  }

  /* ─── CURSOR TRAIL ──────────────────────────────────────── */
  function initCursorTrail() {
    if (window.innerWidth < 768) return;
    const dot = document.getElementById('cursorDot');
    const ring = document.getElementById('cursorRing');
    const trailContainer = document.getElementById('cursorTrail');
    const TRAIL_COUNT = 12;
    const trailDots = [];
    for (let i = 0; i < TRAIL_COUNT; i++) {
      const d = document.createElement('div');
      d.className = 'trail-dot';
      trailContainer.appendChild(d);
      trailDots.push({ el: d, x: 0, y: 0 });
    }
    let mouseX = 0, mouseY = 0;
    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX; mouseY = e.clientY;
      gsap.to(dot, { x: mouseX, y: mouseY, duration: 0.1 });
      gsap.to(ring, { x: mouseX, y: mouseY, duration: 0.25, ease: 'power2.out' });
    });
    function updateTrail() {
      let prevX = mouseX, prevY = mouseY;
      trailDots.forEach((td, i) => {
        td.x += (prevX - td.x) * (0.3 - i * 0.018);
        td.y += (prevY - td.y) * (0.3 - i * 0.018);
        td.el.style.left = td.x + 'px';
        td.el.style.top = td.y + 'px';
        td.el.style.opacity = (1 - i / TRAIL_COUNT) * 0.5;
        td.el.style.transform = 'scale(' + (1 - i * 0.06) + ')';
        prevX = td.x; prevY = td.y;
      });
      requestAnimationFrame(updateTrail);
    }
    updateTrail();
    const hoverables = document.querySelectorAll('a,button,.product-card,.adv-card,.stat-card,.bento-item,.flip-card');
    hoverables.forEach(el => {
      el.addEventListener('mouseenter', () => ring.classList.add('hover'));
      el.addEventListener('mouseleave', () => ring.classList.remove('hover'));
    });
  }

  /* ─── THREE.JS 3D BACKGROUND ────────────────────────────── */
  function initThreeBackground() {
    if (typeof THREE === 'undefined' || window.innerWidth < 768) return;
    const container = document.getElementById('threeBg');
    if (!container) return;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.clientHeight, 0.1, 1000);
    camera.position.z = 5;
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // Floating geometries
    const geomMat = new THREE.MeshStandardMaterial({ color: 0xD62828, wireframe: true, transparent: true, opacity: 0.2 });
    const torus = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.4, 16, 50), geomMat);
    torus.position.set(2.5, 0.5, -2);
    scene.add(torus);

    const ico = new THREE.Mesh(new THREE.IcosahedronGeometry(0.8, 0), geomMat.clone());
    ico.material.color.setHex(0xFF4D4D);
    ico.position.set(-2.5, -1, -1.5);
    scene.add(ico);

    const oct = new THREE.Mesh(new THREE.OctahedronGeometry(0.5, 0), geomMat.clone());
    oct.material.color.setHex(0xB51F1F);
    oct.position.set(0, 2, -3);
    scene.add(oct);

    // Particle field
    const particleGeo = new THREE.BufferGeometry();
    const particleCount = 120;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i++) positions[i] = (Math.random() - 0.5) * 15;
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({ color: 0xD62828, size: 0.03, transparent: true, opacity: 0.4 });
    scene.add(new THREE.Points(particleGeo, particleMat));

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    const pointLight = new THREE.PointLight(0xD62828, 0.8, 10);
    pointLight.position.set(3, 3, 3);
    scene.add(ambientLight, pointLight);

    let scrollY = 0;
    window.addEventListener('scroll', () => { scrollY = window.scrollY; }, { passive: true });
    function animate() {
      if (container.dataset.visible === 'false') {
        requestAnimationFrame(animate);
        return;
      }
      requestAnimationFrame(animate);
      torus.rotation.x += 0.003;
      torus.rotation.y += 0.005;
      ico.rotation.x -= 0.004;
      ico.rotation.z += 0.003;
      oct.rotation.y += 0.006;
      oct.rotation.x -= 0.002;
      camera.position.y = -scrollY * 0.001;
      renderer.render(scene, camera);
    }
    animate();

    const obs = new IntersectionObserver((entries) => {
      container.dataset.visible = entries[0].isIntersecting;
    }, { threshold: 0 });
    obs.observe(container);

    window.addEventListener('resize', () => {
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    }, { passive: true });
  }

  /* ─── CANVAS PARTICLES ──────────────────────────────────── */
  function initCanvasParticles() {
    const canvas = document.getElementById('heroCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let w, h, particles = [];
    function resize() { w = canvas.width = canvas.offsetWidth; h = canvas.height = canvas.offsetHeight; }
    resize(); window.addEventListener('resize', resize);
    for (let i = 0; i < 50; i++) {
      particles.push({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3, r: Math.random() * 2 + 0.5, alpha: Math.random() * 0.12 + 0.02 });
    }
    function draw() {
      if (canvas.dataset.visible === 'false') {
        requestAnimationFrame(draw);
        return;
      }
      ctx.clearRect(0, 0, w, h);
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = w; if (p.x > w) p.x = 0;
        if (p.y < 0) p.y = h; if (p.y > h) p.y = 0;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(214,40,40,' + p.alpha + ')'; ctx.fill();
      });
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x, dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 100) {
            ctx.beginPath(); ctx.moveTo(particles[i].x, particles[i].y); ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = 'rgba(214,40,40,' + (0.03 * (1 - dist / 100)) + ')'; ctx.lineWidth = 0.5; ctx.stroke();
          }
        }
      }
      requestAnimationFrame(draw);
    }
    draw();

    const obs = new IntersectionObserver((entries) => {
      canvas.dataset.visible = entries[0].isIntersecting;
    }, { threshold: 0 });
    obs.observe(canvas);
  }

  /* ─── SCROLL PROGRESS ───────────────────────────────────── */
  function initScrollProgress() {
    const bar = document.getElementById('scrollProgress');
    window.addEventListener('scroll', () => { bar.style.width = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100 + '%'; });
  }

  /* ─── STICKY HEADER ─────────────────────────────────────── */
  function initStickyHeader() {
    const header = document.getElementById('header');
    ScrollTrigger.create({ start: 80, onUpdate: (self) => header.classList.toggle('scrolled', self.scroll() > 80) });
  }

  /* ─── MOBILE MENU ───────────────────────────────────────── */
  function initMobileMenu() {
    const hamburger = document.getElementById('hamburger');
    const menu = document.getElementById('mobileMenu');
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active'); menu.classList.toggle('open');
      document.body.style.overflow = menu.classList.contains('open') ? 'hidden' : '';
    });
    menu.querySelectorAll('.mobile-nav-link, .mobile-nav-cta').forEach(l => l.addEventListener('click', () => {
      hamburger.classList.remove('active'); menu.classList.remove('open'); document.body.style.overflow = '';
    }));
  }

  /* ─── HERO ANIMATION (GSAP Keyframes) ───────────────────── */
  function initHeroAnimation() {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.to('.title-word', {
      keyframes: [
        { y: '50%', opacity: 0, duration: 0 },
        { y: '0%', opacity: 1, duration: 0.6, ease: 'back.out(1.4)' },
        { scale: 1, duration: 0.2 }
      ],
      stagger: 0.08
    })
      .to('.hero-label', { opacity: 1, y: 0, duration: 0.6 }, '-=0.5')
      .to('.hero-subtitle', { opacity: 1, y: 0, duration: 0.7 }, '-=0.3')
      .to('.hero-cta-group', { opacity: 1, y: 0, duration: 0.6 }, '-=0.3')
      .to('.hero-contact-strip', { opacity: 1, y: 0, duration: 0.5 }, '-=0.2');

    // Advanced Character Animation for Hero Title
    document.querySelectorAll('.title-word').forEach(word => {
      const chars = word.textContent.split('');
      word.innerHTML = chars.map(c => `<span class="char-line"><span class="char-item">${c === ' ' ? '&nbsp;' : c}</span></span>`).join('');
    });

    gsap.to('.char-item', {
      y: '0%',
      duration: 1,
      stagger: 0.02,
      ease: 'expo.out',
      delay: 0.5
    });

    gsap.to('.shape-1', { y: -80, scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 } });
    gsap.to('.shape-2', { y: -50, x: 30, scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 } });
  }







  /* ─── ANIME.JS STAGGER REVEALS ──────────────────────────── */
  function initAnimeStagger() {
    if (typeof anime === 'undefined') return;

    // Anime.js on stat cards
    ScrollTrigger.create({
      trigger: '.stats', start: 'top 80%', once: true,
      onEnter: () => {
        anime({ targets: '.stat-card', scale: [0.5, 1], opacity: [0, 1], delay: anime.stagger(150, { start: 100 }), duration: 800, easing: 'easeOutElastic(1, .6)' });
      }
    });
  }

  /* ─── MO.JS BURST ON CLICK ──────────────────────────────── */
  function initMojsBurst() {
    if (typeof mojs === 'undefined') return;
    document.addEventListener('click', function (e) {
      const burst = new mojs.Burst({
        parent: '#mojsBurst',
        left: e.clientX, top: e.clientY,
        radius: { 0: 80 },
        count: 8,
        children: {
          shape: 'circle',
          radius: { 6: 0 },
          fill: ['#D62828', '#FF4D4D', '#B51F1F', '#FFD700'],
          duration: 700,
          easing: 'cubic.out',
          delay: 'stagger(0, 50)'
        }
      });
      burst.play();

      // Ring burst
      const ring = new mojs.Shape({
        parent: '#mojsBurst',
        left: e.clientX, top: e.clientY,
        shape: 'circle',
        fill: 'none',
        stroke: '#D62828',
        strokeWidth: { 3: 0 },
        radius: { 0: 50 },
        opacity: { 0.6: 0 },
        duration: 600,
        easing: 'cubic.out'
      });
      ring.play();
    });
  }



  /* ─── ANIMATE.CSS UTILITY ───────────────────────────────── */
  function initAnimateCSS() {
    // Add animate.css classes on scroll
    const animateMap = [
      { selector: '.footer-brand', classes: 'animate__animated animate__fadeInLeft' },
      { selector: '.footer-contact', classes: 'animate__animated animate__fadeInUp' },
      { selector: '.footer-links', classes: 'animate__animated animate__fadeInRight' },
    ];
    animateMap.forEach(({ selector, classes }) => {
      const el = document.querySelector(selector);
      if (!el) return;
      ScrollTrigger.create({
        trigger: el, start: 'top 85%', once: true,
        onEnter: () => el.classList.add(...classes.split(' '))
      });
    });

    // Nav CTA infinite attention
    const navCta = document.querySelector('.nav-cta');
    if (navCta) {
      setInterval(() => {
        navCta.classList.add('animate__animated', 'animate__pulse');
        setTimeout(() => navCta.classList.remove('animate__animated', 'animate__pulse'), 1000);
      }, 5000);
    }
  }

  /* ─── SCROLL REVEALS ────────────────────────────────────── */
  function initScrollReveals() {
    document.querySelectorAll('.reveal-group').forEach(group => {
      gsap.fromTo(group.children, { opacity: 0, y: 40 }, {
        opacity: 1, y: 0, duration: 0.9, stagger: 0.15, ease: 'power3.out',
        scrollTrigger: { trigger: group, start: 'top 85%', toggleActions: 'play none none none' },
        clearProps: "transform"
      });
    });

    // Stagger reveal for bento items
    gsap.fromTo('.bento-item', { opacity: 0, y: 50, scale: 0.9 }, {
      opacity: 1, y: 0, scale: 1, duration: 0.8, stagger: { amount: 0.5, grid: [4, 2], from: 'center' },
      scrollTrigger: { trigger: '#bento', start: 'top 75%' },
      clearProps: "transform"
    });

    // Stagger reveal for advantage cards
    gsap.fromTo('.adv-card', { opacity: 0, x: 100 }, {
      opacity: 1, x: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out',
      scrollTrigger: { trigger: '#advantages', start: 'top 80%' },
      clearProps: "transform"
    });

    // Stagger reveal for auto-generated cards
    gsap.fromTo('.auto-card', { opacity: 0, y: 30 }, {
      opacity: 1, y: 0, duration: 0.6, stagger: 0.1, ease: 'power2.out',
      scrollTrigger: { trigger: '#autoProducts', start: 'top 85%' },
      clearProps: "transform"
    });

    document.querySelectorAll('.split-text').forEach(text => {
      const words = text.textContent.split(' ');
      text.innerHTML = words.map(w => '<span class="sw"><span class="sw-inner">' + w + '</span></span>').join(' ');
      gsap.set(text.querySelectorAll('.sw'), { overflow: 'hidden', display: 'inline-block' });
      gsap.set(text.querySelectorAll('.sw-inner'), { display: 'inline-block', y: '100%' });
      gsap.to(text.querySelectorAll('.sw-inner'), {
        y: 0, duration: 0.7, stagger: 0.06, ease: 'power3.out',
        scrollTrigger: { trigger: text, start: 'top 85%', toggleActions: 'play none none none' }
      });
    });
    document.querySelectorAll('.section-line').forEach(line => {
      gsap.fromTo(line, { scaleX: 0 }, {
        scaleX: 1, duration: 0.8, ease: 'power3.out',
        scrollTrigger: { trigger: line, start: 'top 85%', toggleActions: 'play none none none' }
      });
    });
  }

  /* ─── COUNTERS ──────────────────────────────────────────── */
  function initCounters() {
    document.querySelectorAll('.stat-number').forEach(num => {
      const target = parseInt(num.getAttribute('data-target'));
      gsap.fromTo(num, { textContent: 0 }, {
        textContent: target, duration: 2, ease: 'power2.out', snap: { textContent: 1 },
        scrollTrigger: { trigger: num, start: 'top 85%', toggleActions: 'play none none none' }
      });
    });
  }

  /* ─── BENTO GALLERY (Scrub) ─────────────────────────────── */
  function initBentoGallery() {
    // The main reveal is handled in initScrollReveals() using stagger.
    // Individual item scrubs are removed for performance.
  }

  /* ─── HORIZONTAL SCROLL (Panel Overscroll) ──────────────── */
  function initHorizontalScroll() {
    const section = document.getElementById('advantages');
    const wrapper = document.getElementById('advantagesWrapper');
    const track = document.getElementById('advantagesTrack');
    if (!track || !wrapper || !section) return;
    const totalScrollWidth = track.scrollWidth - wrapper.clientWidth;
    gsap.to(track, {
      x: -totalScrollWidth, ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: () => '+=' + totalScrollWidth,
        scrub: true,
        pin: true,
        anticipatePin: 1,
        invalidateOnRefresh: true
      }
    });
  }

  /* ─── PRODUCT CARDS + 3D TILT ───────────────────────────── */
  function initProductCards() {
    function animateVisibleCards() {
      const panel = document.querySelector('.product-panel.active');
      if (!panel) return;
      gsap.fromTo(panel.querySelectorAll('.product-card'), { opacity: 0, y: 50, scale: 0.95 },
        { opacity: 1, y: 0, scale: 1, duration: 0.7, stagger: 0.12, ease: 'power3.out' });
    }
    ScrollTrigger.create({ trigger: '#products', start: 'top 70%', onEnter: animateVisibleCards, once: true });
    if (window.innerWidth >= 768) {
      document.querySelectorAll('.product-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
          const r = card.getBoundingClientRect();
          gsap.to(card, { rotateX: ((e.clientY - r.top) / r.height - 0.5) * -8, rotateY: ((e.clientX - r.left) / r.width - 0.5) * 8, transformPerspective: 800, duration: 0.4, ease: 'power2.out' });
        });
        card.addEventListener('mouseleave', () => gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.6, ease: 'power3.out' }));
      });
    }
  }

  /* ─── PRODUCT TABS ──────────────────────────────────────── */
  function initProductTabs() {
    const tabs = document.querySelectorAll('.product-tab');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const target = tab.getAttribute('data-tab');
        const current = document.querySelector('.product-panel.active');
        const next = document.getElementById('panel-' + target);

        if (current === next) return;

        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        // Capture State for Flip
        const state = Flip.getState('.product-card');

        // Toggle visibility
        current.classList.remove('active');
        next.classList.add('active');

        // Animate with Flip
        Flip.from(state, {
          duration: 0.6,
          ease: 'power3.inOut',
          stagger: 0.06,
          scale: true,
          opacity: true,
          onComplete: () => ScrollTrigger.refresh()
        });
      });
    });
  }

  /* ─── ACCORDIONS ────────────────────────────────────────── */
  function initAccordions() {
    document.querySelectorAll('.accordion-trigger').forEach(trigger => {
      trigger.addEventListener('click', () => {
        const content = trigger.nextElementSibling;
        const isOpen = trigger.classList.contains('open');
        if (isOpen) {
          trigger.classList.remove('open');
          gsap.to(content, { maxHeight: 0, opacity: 0, duration: 0.4, ease: 'power2.inOut', onComplete: () => content.classList.remove('open') });
        } else {
          trigger.classList.add('open'); content.classList.add('open');
          gsap.fromTo(content, { maxHeight: 0, opacity: 0 }, { maxHeight: content.scrollHeight + 20, opacity: 1, duration: 0.5, ease: 'power3.out' });
        }
      });
    });
  }

  /* ─── FLIP CAROUSEL ─────────────────────────────────────── */
  function initFlipCarousel() {
    const track = document.getElementById('flipCarouselTrack');
    const prevBtn = document.getElementById('flipPrev');
    const nextBtn = document.getElementById('flipNext');
    if (!track || !prevBtn || !nextBtn) return;
    const cards = track.querySelectorAll('.flip-card');
    const cardW = 244; let pos = 0;
    const maxPos = Math.max(0, cards.length * cardW - track.clientWidth);
    // Anime.js reveal
    if (typeof anime !== 'undefined') {
      ScrollTrigger.create({
        trigger: '#flipCarousel', start: 'top 75%', once: true,
        onEnter: () => { anime({ targets: '.flip-card', rotateY: [-90, 0], opacity: [0, 1], delay: anime.stagger(120), duration: 900, easing: 'easeOutBack' }); }
      });
    }
    nextBtn.addEventListener('click', () => { pos = Math.min(pos + cardW, maxPos); gsap.to(track, { x: -pos, duration: 0.6, ease: 'power3.out' }); });
    prevBtn.addEventListener('click', () => { pos = Math.max(pos - cardW, 0); gsap.to(track, { x: -pos, duration: 0.6, ease: 'power3.out' }); });
  }

  /* ─── MAGNETIC BUTTONS ──────────────────────────────────── */
  function initMagneticButtons() {
    if (window.innerWidth < 768) return;
    document.querySelectorAll('.magnetic-btn').forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const r = btn.getBoundingClientRect();
        gsap.to(btn, { x: (e.clientX - r.left - r.width / 2) * 0.25, y: (e.clientY - r.top - r.height / 2) * 0.25, duration: 0.3, ease: 'power2.out' });
      });
      btn.addEventListener('mouseleave', () => gsap.to(btn, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.5)' }));
    });
  }

  /* ─── BUTTON RIPPLE ─────────────────────────────────────── */
  function initRipple() {
    document.querySelectorAll('.btn,.nav-cta,.mobile-nav-cta,.flip-prev,.flip-next').forEach(btn => {
      btn.addEventListener('click', function (e) {
        const ripple = document.createElement('span');
        ripple.classList.add('btn-ripple');
        const r = this.getBoundingClientRect();
        ripple.style.left = (e.clientX - r.left) + 'px'; ripple.style.top = (e.clientY - r.top) + 'px';
        ripple.style.animation = 'ripple 0.6s ease-out';
        this.appendChild(ripple); setTimeout(() => ripple.remove(), 600);
      });
      btn.addEventListener('mousedown', () => gsap.to(btn, { scale: 0.96, duration: 0.1 }));
      btn.addEventListener('mouseup', () => gsap.to(btn, { scale: 1, duration: 0.2, ease: 'back.out(2)' }));
    });
  }

  /* ─── FOOTER BOUNCE ─────────────────────────────────────── */
  function initFooterBounce() {
    gsap.fromTo('.footer-grid > div', { opacity: 0, y: 60 }, {
      opacity: 1, y: 0, duration: 1, stagger: 0.2, ease: 'bounce.out',
      scrollTrigger: { trigger: '.footer', start: 'top 80%', toggleActions: 'play none none none' }
    });
    gsap.fromTo('.footer-bottom', { opacity: 0, y: 20 }, {
      opacity: 1, y: 0, duration: 0.6, ease: 'back.out(1.5)',
      scrollTrigger: { trigger: '.footer-bottom', start: 'top 95%', toggleActions: 'play none none none' }
    });
  }

  /* ─── ADVANCED EXTRAS ──────────────────────────────────── */
  function initAdvancedExtras() {
    // 1. Mouse Spotlight Tracking with Rect Caching
    document.querySelectorAll('.glass-spotlight').forEach(section => {
      let rect;
      section.addEventListener('mouseenter', () => { rect = section.getBoundingClientRect(); });
      section.addEventListener('mousemove', e => {
        if (!rect) rect = section.getBoundingClientRect();
        section.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
        section.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
      });
    });

    // 3. 3D Perspective Tilt on Cards with Rect Caching
    const cards = document.querySelectorAll('.auto-card, .adv-card, .product-card, .bento-item');
    cards.forEach(card => {
      let rect;
      card.addEventListener('mouseenter', () => { rect = card.getBoundingClientRect(); });
      card.addEventListener('mousemove', e => {
        if (!rect) rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = (y - centerY) / 8;
        const rotateY = (centerX - x) / 8;

        gsap.to(card, {
          rotateX: rotateX,
          rotateY: rotateY,
          duration: 0.4,
          ease: 'power2.out',
          transformPerspective: 1000,
          overwrite: 'auto'
        });
      });

      card.addEventListener('mouseleave', () => {
        gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.6, ease: 'power3.out', overwrite: 'auto' });
      });
    });

    // 4. Glitch Effect for Section Titles
    document.querySelectorAll('.section-title').forEach(title => {
      title.addEventListener('mouseenter', () => {
        gsap.to(title, { skewX: gsap.utils.random(-8, 8), duration: 0.1, repeat: 3, yoyo: true, onComplete: () => gsap.set(title, { skewX: 0 }) });
      });
    });
  }

  /* ─── AUTO-GENERATED SVG BORDER PRODUCTS ────────────────── */
  function initAutoProducts() {
    const grid = document.getElementById('autoProductGrid');
    if (!grid) return;

    // Scanned images array
    const images = [
      "handle.png",
      "sv-24mm-cap-rigid-screw.png",
      "sv-25mm-flip-top-cap.png",
      "sv-32mm-cap.png",
      "sv-42mm-cap-crimp-on.png",
      "sv-42mm-cap.png",
      "sv-57mm-cap-rigid-screw.png",
      "sv-57mm-cap.png",
      "sv-63mm-cap-crimp-on.png",
      "sv-67mm-cap.png"
    ];

    images.forEach(img => {
      // Format product name (remove .png, remove 'sv-', replace dashes with spaces, capitalize)
      let name = img.replace('.png', '').replace(/^sv-/, '').replace(/-/g, ' ');
      name = name.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

      const card = document.createElement('div');
      card.className = 'auto-card';

      card.innerHTML = `
        <svg class="auto-card-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
           <rect x="2" y="2" width="96" height="96" rx="8" ry="8" class="border-rect" vector-effect="non-scaling-stroke"></rect>
        </svg>
        <img src="images/${img}" alt="${name}" class="auto-card-img" loading="lazy">
        <h3 class="auto-card-title">${name}</h3>
      `;
      grid.appendChild(card);
    });

    // IntersectionObserver + GSAP Stroke animation on scroll
    const rects = document.querySelectorAll('.auto-card .border-rect');

    rects.forEach(rect => {
      const length = rect.getTotalLength() || 400;
      rect.style.strokeDasharray = length;
      rect.style.strokeDashoffset = length; // Hidden initially
      rect.dataset.length = length;
    });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const card = entry.target;
          const rect = card.querySelector('.border-rect');

          gsap.to(rect, {
            strokeDashoffset: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: card,
              start: 'top 85%',
              end: 'bottom 40%',
              scrub: 1
            }
          });
          observer.unobserve(card);
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('.auto-card').forEach(card => observer.observe(card));
  }

  /* ─── SMOOTH NAV ────────────────────────────────────────── */
  function initSmoothNav() {
    document.querySelectorAll('a[href^="#"]').forEach(link => {
      link.addEventListener('click', e => {
        const target = document.querySelector(link.getAttribute('href'));
        if (target) { e.preventDefault(); if (lenis) lenis.scrollTo(target, { offset: -80 }); else window.scrollTo({ top: target.offsetTop - 80, behavior: 'smooth' }); }
      });
    });
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');
    window.addEventListener('scroll', () => {
      let current = '';
      sections.forEach(s => { if (window.scrollY >= s.offsetTop - 120) current = s.id; });
      navLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + current));
    });
  }

  /* ─── INIT ──────────────────────────────────────────────── */
  function init() {
    initLenis();
    initPreloader();
    initCursorTrail();
    initThreeBackground();
    initCanvasParticles();
    initScrollProgress();
    initStickyHeader();
    initMobileMenu();



    initAnimeStagger();
    initMojsBurst();

    initAnimateCSS();
    initScrollReveals();
    initCounters();
    initBentoGallery();
    initHorizontalScroll();
    initAutoProducts();
    initProductCards();
    initProductTabs();
    initAccordions();
    initFlipCarousel();
    initAdvancedExtras();
    initMagneticButtons();
    initRipple();
    initFooterBounce();
    initSmoothNav();
    ScrollTrigger.refresh();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
