'use strict';

/* ============================================================
   THREE.JS — HERO 3D PARTICLE SCENE (DESKTOP & MOBILE)
   ============================================================ */
(function initThree() {
  if (typeof THREE === 'undefined') return;

  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;

  function getViewport() {
    return {
      w: window.innerWidth,
      h: window.innerHeight,
      isMobile: window.innerWidth <= 768
    };
  }

  let vp = getViewport();

  /* Renderer */
  const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance'
  });
  renderer.setSize(vp.w, vp.h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);

  /* Scene & camera */
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, vp.w / vp.h, 0.1, 100);
  camera.position.z = vp.isMobile ? 6 : 5;

  /* Helper to create soft circular glowing particle texture */
  function createGlowTexture() {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d');
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.25, 'rgba(140, 180, 255, 0.9)');
    grad.addColorStop(0.6, 'rgba(91, 124, 250, 0.35)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

  const particleTexture = createGlowTexture();

  /* ---- Particle Cloud ---- */
  const COUNT = vp.isMobile ? 1800 : 2800;
  const positions = new Float32Array(COUNT * 3);
  const colors = new Float32Array(COUNT * 3);

  const palette = [
    new THREE.Color('#5B7CFA'),
    new THREE.Color('#7B96FF'),
    new THREE.Color('#F2B84B'),
    new THREE.Color('#EDEEF0'),
    new THREE.Color('#3B5BDB')
  ];

  for (let i = 0; i < COUNT; i++) {
    const i3 = i * 3;
    const spreadX = vp.isMobile ? 4.5 : 8.5;
    const spreadY = vp.isMobile ? 6.5 : 6.0;
    const spreadZ = 6.0;

    positions[i3]     = (Math.random() - 0.5) * spreadX * 2;
    positions[i3 + 1] = (Math.random() - 0.5) * spreadY * 2;
    positions[i3 + 2] = (Math.random() - 0.5) * spreadZ * 2;

    const col = palette[Math.floor(Math.random() * palette.length)];
    colors[i3]     = col.r;
    colors[i3 + 1] = col.g;
    colors[i3 + 2] = col.b;
  }

  const ptGeo = new THREE.BufferGeometry();
  ptGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  ptGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const ptMat = new THREE.PointsMaterial({
    size: vp.isMobile ? 0.09 : 0.055,
    map: particleTexture,
    vertexColors: true,
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true
  });

  const particles = new THREE.Points(ptGeo, ptMat);
  scene.add(particles);

  /* ---- Wireframe 3D shapes ---- */
  const torusGeo = new THREE.TorusGeometry(vp.isMobile ? 1.6 : 2.4, 0.45, 12, 36);
  const torusMat = new THREE.MeshBasicMaterial({
    color: 0x5B7CFA,
    wireframe: true,
    transparent: true,
    opacity: 0.08
  });
  const torus = new THREE.Mesh(torusGeo, torusMat);
  torus.position.set(vp.isMobile ? 1.0 : 3.8, -0.8, -3.5);
  scene.add(torus);

  const icoGeo = new THREE.IcosahedronGeometry(vp.isMobile ? 1.1 : 1.5, 1);
  const icoMat = new THREE.MeshBasicMaterial({
    color: 0xF2B84B,
    wireframe: true,
    transparent: true,
    opacity: 0.09
  });
  const ico = new THREE.Mesh(icoGeo, icoMat);
  ico.position.set(vp.isMobile ? -1.2 : -4.2, 1.4, -3.5);
  scene.add(ico);

  /* ---- Interactive Coordinates ---- */
  const target = { x: 0, y: 0 };
  const smooth = { x: 0, y: 0 };

  function handlePointer(clientX, clientY) {
    target.x = (clientX / window.innerWidth - 0.5) * 3.2;
    target.y = -(clientY / window.innerHeight - 0.5) * 3.2;
  }

  // Desktop Mouse
  window.addEventListener('mousemove', e => handlePointer(e.clientX, e.clientY), { passive: true });

  // Mobile Touch Move & Tap
  window.addEventListener('touchstart', e => {
    if (e.touches.length > 0) handlePointer(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });

  window.addEventListener('touchmove', e => {
    if (e.touches.length > 0) handlePointer(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });

  // Mobile Gyroscope Tilt with iOS Permission Request
  function handleOrientation(e) {
    if (e.gamma !== null && e.beta !== null) {
      // Gamma is left/right tilt [-90 to 90]
      // Beta is front/back tilt [-180 to 180]
      const gx = Math.max(-1.5, Math.min(1.5, e.gamma / 25));
      const gy = Math.max(-1.5, Math.min(1.5, (e.beta - 45) / 25));
      target.x = gx * 2.5;
      target.y = gy * 2.5;
    }
  }

  function enableOrientation() {
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      DeviceOrientationEvent.requestPermission()
        .then(state => {
          if (state === 'granted') {
            window.addEventListener('deviceorientation', handleOrientation, { passive: true });
          }
        })
        .catch(() => {});
    } else if (window.DeviceOrientationEvent) {
      window.addEventListener('deviceorientation', handleOrientation, { passive: true });
    }
  }

  if (window.DeviceOrientationEvent) {
    window.addEventListener('deviceorientation', handleOrientation, { passive: true });
  }
  window.addEventListener('touchstart', enableOrientation, { once: true, passive: true });
  window.addEventListener('click', enableOrientation, { once: true, passive: true });

  /* ---- Window Resize ---- */
  window.addEventListener('resize', () => {
    vp = getViewport();
    renderer.setSize(vp.w, vp.h);
    camera.aspect = vp.w / vp.h;
    camera.position.z = vp.isMobile ? 6 : 5;
    camera.updateProjectionMatrix();
    ptMat.size = vp.isMobile ? 0.09 : 0.055;
  });

  /* ---- Render Loop with continuous organic 3D flow & Interactive Tilt ---- */
  function animate() {
    requestAnimationFrame(animate);

    const time = performance.now() * 0.001;

    smooth.x += (target.x - smooth.x) * 0.07;
    smooth.y += (target.y - smooth.y) * 0.07;

    // Organic rotation + dynamic left/right interactive tilt
    particles.rotation.y = time * 0.04 + smooth.x * 0.65;
    particles.rotation.x = Math.sin(time * 0.25) * 0.12 + smooth.y * 0.45;
    particles.rotation.z = Math.cos(time * 0.2) * 0.06;

    torus.rotation.x = time * 0.12 + smooth.y * 0.35;
    torus.rotation.y = time * 0.10 + smooth.x * 0.45;

    ico.rotation.x = time * 0.16 + smooth.y * 0.3;
    ico.rotation.z = time * 0.14 + smooth.x * 0.35;

    // 3D Camera parallax shift (tilts left/right with phone gesture)
    camera.position.x = smooth.x * (vp.isMobile ? 0.9 : 0.5);
    camera.position.y = smooth.y * (vp.isMobile ? 0.7 : 0.3);
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
  }

  animate();
})();


/* ============================================================
   TYPED TEXT
   ============================================================ */
(function initTyped() {
  const el = document.getElementById('typed-text');
  if (!el) return;

  const phrases = [
    'role_target > Software Engineer',
    'role_target > Full-Stack Web Developer',
    'role_target > React & Node.js Engineer',
    'role_target > SQL & Supabase Architect',
    'role_target > AI & Deep Learning Systems',
    'role_target > Open to SDE Opportunities',
  ];

  let pi = 0, ci = 0, del = false;

  function tick() {
    const phrase = phrases[pi];
    if (del) {
      ci--;
      el.textContent = phrase.slice(0, ci);
      if (ci === 0) {
        del = false;
        pi  = (pi + 1) % phrases.length;
        setTimeout(tick, 380);
        return;
      }
      setTimeout(tick, 34);
    } else {
      ci++;
      el.textContent = phrase.slice(0, ci);
      if (ci === phrase.length) {
        setTimeout(() => { del = true; tick(); }, 2300);
        return;
      }
      setTimeout(tick, 62);
    }
  }

  setTimeout(tick, 700);
})();


/* ============================================================
   GSAP SCROLL ANIMATIONS (PROGRESSIVE ENHANCEMENT)
   ============================================================ */
if (typeof gsap !== 'undefined') {
  if (typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
  }

  /* --- Hero entrance --- */
  gsap.from('.hero-h1 .word', {
    y: 30,
    duration: 0.8,
    stagger: 0.08,
    ease: 'power2.out',
    delay: 0.1
  });

  gsap.from(['.hero-sub', '.hero-pitch', '.hero-actions'], {
    y: 20,
    duration: 0.7,
    stagger: 0.1,
    ease: 'power2.out',
    delay: 0.3
  });

  gsap.from('.stat-strip', {
    y: 15,
    duration: 0.6,
    ease: 'power2.out',
    delay: 0.5
  });

  /* --- Count-up stats --- */
  document.querySelectorAll('[data-count]').forEach(el => {
    const target = parseInt(el.dataset.count, 10);
    if (typeof ScrollTrigger !== 'undefined') {
      ScrollTrigger.create({
        trigger: el,
        start: 'top 95%',
        once: true,
        onEnter() {
          gsap.to({ val: 0 }, {
            val: target,
            duration: 1.5,
            ease: 'power2.out',
            onUpdate() {
              el.textContent = Math.round(this.targets()[0].val);
            },
            onComplete() {
              el.textContent = target;
            },
          });
        },
      });
    }
  });

  /* --- Generic section reveals --- */
  if (typeof ScrollTrigger !== 'undefined') {
    gsap.utils.toArray('.gsap-reveal').forEach(el => {
      gsap.from(el, {
        y: 20,
        duration: 0.6,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 95%',
          toggleActions: 'play none none none',
        },
      });
    });
  }
}


/* ============================================================
   CUSTOM CURSOR (DESKTOP MOUSE ONLY - NEVER SHOWN ON TOUCH)
   ============================================================ */
(function initCursor() {
  const dot  = document.getElementById('cursor-dot');
  const ring = document.getElementById('cursor-ring');
  if (!dot || !ring) return;

  const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!hasFinePointer) return;

  let mx = -200, my = -200;
  let rx = -200, ry = -200;
  let activated = false;

  window.addEventListener('mousemove', e => {
    if (!activated) {
      activated = true;
      document.body.classList.add('custom-cursor-active');
    }
    mx = e.clientX;
    my = e.clientY;
  }, { passive: true });

  function lerp(a, b, t) { return a + (b - a) * t; }

  (function loop() {
    if (activated) {
      dot.style.transform  = `translate(${mx - 4}px,${my - 4}px)`;
      rx = lerp(rx, mx, 0.12);
      ry = lerp(ry, my, 0.12);
      ring.style.transform = `translate(${rx - 20}px,${ry - 20}px)`;
    }
    requestAnimationFrame(loop);
  })();

  document.querySelectorAll('a, button, .tilt-card, input, textarea').forEach(el => {
    el.addEventListener('mouseenter', () => ring.classList.add('hover'));
    el.addEventListener('mouseleave', () => ring.classList.remove('hover'));
  });
})();


/* ============================================================
   3D CARD TILT (DESKTOP MOUSE + MOBILE TOUCH)
   ============================================================ */
document.querySelectorAll('.tilt-card').forEach(card => {
  const shine = document.createElement('div');
  shine.className = 'card-shine';
  card.appendChild(shine);

  function applyTilt(clientX, clientY) {
    const r  = card.getBoundingClientRect();
    const x  = clientX - r.left;
    const y  = clientY - r.top;
    const cx = r.width  / 2;
    const cy = r.height / 2;

    const rotX = ((y - cy) / cy) * -8;
    const rotY = ((x - cx) / cx) *  8;

    card.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateZ(8px)`;
    shine.style.background =
      `radial-gradient(circle at ${(x / r.width) * 100}% ${(y / r.height) * 100}%,
        rgba(255,255,255,0.08) 0%, transparent 55%)`;
  }

  function resetTilt() {
    card.style.transform   = 'perspective(900px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
    shine.style.background = 'transparent';
  }

  // Mouse Move
  card.addEventListener('mousemove', e => applyTilt(e.clientX, e.clientY));
  card.addEventListener('mouseleave', resetTilt);

  // Mobile Touch
  card.addEventListener('touchmove', e => {
    if (e.touches.length > 0) {
      applyTilt(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });

  card.addEventListener('touchend', () => setTimeout(resetTilt, 400));
});


/* ============================================================
   SCROLL — HEADER & ACTIVE NAV
   ============================================================ */
const header   = document.getElementById('siteHeader');
const navLinks = document.querySelectorAll('[data-nav]');
const sections = document.querySelectorAll('main section[id]');

function onScroll() {
  header.classList.toggle('scrolled', window.scrollY > 8);

  let current = '';
  sections.forEach(sec => {
    const r = sec.getBoundingClientRect();
    if (r.top <= 120 && r.bottom >= 120) current = sec.id;
  });

  navLinks.forEach(link => {
    link.classList.toggle('active', link.getAttribute('href') === '#' + current);
  });
}

window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* Mobile nav toggle */
const navToggle = document.getElementById('navToggle');
if (navToggle) {
  navToggle.addEventListener('click', () => header.classList.toggle('open'));
  navLinks.forEach(link => link.addEventListener('click', () => header.classList.remove('open')));
}


/* ============================================================
   EMAIL COPY & TOAST NOTIFICATION
   ============================================================ */
function showToast(message) {
  let toast = document.getElementById('portfolio-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'portfolio-toast';
    toast.style.cssText = `
      position: fixed;
      bottom: 28px;
      left: 50%;
      transform: translateX(-50%) translateY(30px);
      background: rgba(15, 23, 42, 0.94);
      color: #EDEEF0;
      border: 1px solid rgba(91, 124, 250, 0.4);
      box-shadow: 0 10px 35px rgba(0, 0, 0, 0.5), 0 0 20px rgba(91, 124, 250, 0.25);
      padding: 12px 24px;
      border-radius: 30px;
      font-family: 'JetBrains Mono', monospace;
      font-size: 13px;
      z-index: 10000;
      opacity: 0;
      pointer-events: none;
      transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
      display: flex;
      align-items: center;
      gap: 10px;
      white-space: nowrap;
    `;
    document.body.appendChild(toast);
  }

  toast.innerHTML = `<span style="color:#F2B84B; font-weight:700;">✓</span> ` + message;
  toast.style.opacity = '1';
  toast.style.transform = 'translateX(-50%) translateY(0)';

  clearTimeout(toast._timeout);
  toast._timeout = setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(-50%) translateY(20px)';
  }, 3200);
}

document.querySelectorAll('.email-link').forEach(link => {
  link.addEventListener('click', (e) => {
    const email = 'apurvgoel68@gmail.com';
    if (navigator.clipboard) {
      navigator.clipboard.writeText(email).catch(() => {});
    }
    showToast('Copied ' + email + ' to clipboard!');
  });
});
