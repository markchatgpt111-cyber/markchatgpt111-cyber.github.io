import * as THREE from 'three';

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ─── 1. Lenis Smooth Scroll ─── */
let lenis = null;
if (!reduceMotion && finePointer && window.Lenis) {
  lenis = new window.Lenis({ lerp: 0.09, duration: 1.1, smoothWheel: true });
  const loop = (t) => { lenis.raf(t); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
}

document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (!id || id.length < 2) return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    closeDrawer();
    if (lenis) lenis.scrollTo(target, { offset: -72 });
    else target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  });
});

/* ─── 2. Header, Drawer, Scroll Line, Manifesto & Parallax ─── */
const header = document.querySelector('[data-header]');
const scrollLine = document.querySelector('.scroll-line');
const panoramaImg = document.querySelector('[data-parallax] img');
const burger = document.querySelector('[data-burger]');
const drawer = document.querySelector('[data-drawer]');

function closeDrawer() {
  drawer?.classList.remove('is-open');
  drawer?.setAttribute('aria-hidden', 'true');
  burger?.setAttribute('aria-expanded', 'false');
}
burger?.addEventListener('click', () => {
  const open = !drawer.classList.contains('is-open');
  drawer.classList.toggle('is-open', open);
  drawer.setAttribute('aria-hidden', String(!open));
  burger.setAttribute('aria-expanded', String(open));
});

const manifestoEl = document.querySelector('[data-manifesto]');
let manifestoWords = [];
if (manifestoEl) {
  const words = manifestoEl.textContent.trim().split(/\s+/);
  manifestoEl.innerHTML = words.map((w) => `<span class="mw">${w}</span>`).join(' ');
  manifestoWords = [...manifestoEl.querySelectorAll('.mw')];
}

let ticking = false;
const onScroll = () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    ticking = false;
    header?.classList.toggle('is-stuck', window.scrollY > 30);
    const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (scrollLine) scrollLine.style.transform = `scaleX(${Math.min(1, window.scrollY / maxS)})`;

    if (!reduceMotion && panoramaImg) {
      const r = panoramaImg.parentElement.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) {
        const p = (r.top + r.height / 2) / window.innerHeight - 0.5;
        panoramaImg.style.transform = `translateY(${(p * -34).toFixed(1)}px)`;
      }
    }

    if (manifestoEl && manifestoWords.length) {
      const r = manifestoEl.getBoundingClientRect();
      const prog = reduceMotion ? 1 : Math.min(1, Math.max(0, (window.innerHeight * 0.85 - r.top) / (window.innerHeight * 0.5)));
      const lit = Math.round(prog * manifestoWords.length);
      manifestoWords.forEach((span, idx) => span.classList.toggle('is-lit', idx < lit));
    }
  });
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ─── 3. Reveals & Counters ─── */
if (!reduceMotion && 'IntersectionObserver' in window) {
  const revObs = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) { e.target.classList.add('is-in'); revObs.unobserve(e.target); }
    }
  }, { threshold: 0.08 });
  document.querySelectorAll('[data-reveal]').forEach((el) => {
    if (el.getBoundingClientRect().top > window.innerHeight * 0.95) {
      el.classList.add('reveal-init');
      revObs.observe(el);
    }
  });

  const cntObs = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const el = e.target;
      const target = Number(el.dataset.count || 0);
      const suffix = el.dataset.suffix || '';
      const start = performance.now();
      const step = (now) => {
        const p = Math.min(1, (now - start) / 1100);
        el.textContent = `${Math.round(target * (1 - Math.pow(1 - p, 3)))}${suffix}`;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      cntObs.unobserve(el);
    }
  }, { threshold: 0.4 });
  document.querySelectorAll('[data-count]').forEach((el) => cntObs.observe(el));
}

/* ─── 4. Hero Steam Canvas (Lightweight 60 FPS) ─── */
const steamCanvas = document.getElementById('steam-canvas');
if (steamCanvas && !reduceMotion) {
  const ctx = steamCanvas.getContext('2d');
  let W = 0, H = 0;
  const resizeSteam = () => { W = steamCanvas.width = steamCanvas.clientWidth; H = steamCanvas.height = steamCanvas.clientHeight; };
  resizeSteam();
  window.addEventListener('resize', resizeSteam);

  const puffs = Array.from({ length: 18 }, () => ({
    x: 0.70 + Math.random() * 0.22,
    y: 0.56 + Math.random() * 0.42,
    r: 55 + Math.random() * 95,
    vy: 0.00042 + Math.random() * 0.00048,
    alpha: 0.022 + Math.random() * 0.036,
    phase: Math.random() * Math.PI * 2,
  }));

  let active = true;
  new IntersectionObserver(([e]) => { active = e.isIntersecting; }).observe(steamCanvas);

  const tickSteam = (t) => {
    if (active && !document.hidden) {
      ctx.clearRect(0, 0, W, H);
      for (const p of puffs) {
        p.y -= p.vy;
        p.x += Math.sin(t * 0.0005 + p.phase) * 0.00014;
        if (p.y < 0.14) { p.y = 0.88 + Math.random() * 0.12; p.x = 0.70 + Math.random() * 0.22; }
        const fade = Math.sin(Math.min(1, Math.max(0, (p.y - 0.14) / 0.76)) * Math.PI);
        const gx = p.x * W, gy = p.y * H;
        const grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, p.r);
        grad.addColorStop(0, `rgba(255, 226, 190, ${(p.alpha * fade).toFixed(4)})`);
        grad.addColorStop(1, 'rgba(255, 226, 190, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(gx, gy, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    requestAnimationFrame(tickSteam);
  };
  requestAnimationFrame(tickSteam);
}

/* ─── 5. OPTIMIZED 60 FPS STUDIO 3D SAUNA MODEL (Zero shadowMap/transmission lag, zero black crush) ─── */
const WOODS = {
  cedar:  { c1: '#a86239', c2: '#824624', bench1: '#c68150', bench2: '#9c5d33', price: 485000, days: '16–20 дней', rate: 41000 },
  thermo: { c1: '#6e452e', c2: '#4d2d1c', bench1: '#86573b', bench2: '#633d27', price: 520000, days: '18–22 дня',  rate: 44000 },
  linden: { c1: '#dec096', c2: '#be9a6c', bench1: '#ecd2ad', bench2: '#cfa97b', price: 395000, days: '14–18 дней', rate: 33000 },
  alder:  { c1: '#be7a4e', c2: '#945934', bench1: '#d49367', bench2: '#aa6c44', price: 440000, days: '15–19 дней', rate: 37000 },
};

const LIGHTS = {
  amber:  { led: 0xffb866, intensity: 2.2, hemi: 0.95, key: 1.05, bg: 0x2b221c },
  warm:   { led: 0xff8b42, intensity: 2.0, hemi: 0.72, key: 0.78, bg: 0x221a15 },
  bright: { led: 0xffd7a8, intensity: 1.6, hemi: 1.25, key: 1.35, bg: 0x352b23 },
};

function makeWoodTexture(hex1, hex2, slats = 11) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  const h = c.height / slats;
  for (let i = 0; i < slats; i++) {
    const grad = g.createLinearGradient(0, i * h, c.width, (i + 1) * h);
    grad.addColorStop(0, i % 2 === 0 ? hex1 : hex2);
    grad.addColorStop(0.55, hex1);
    grad.addColorStop(1, hex2);
    g.fillStyle = grad;
    g.fillRect(0, i * h, c.width, h - 1.5);
    g.fillStyle = 'rgba(255, 240, 220, 0.06)';
    g.fillRect(0, i * h + 1, c.width, 1.5);
    g.fillStyle = 'rgba(25, 14, 8, 0.1)';
    for (let k = 0; k < 4; k++) g.fillRect(0, i * h + (k + 1) * (h / 5), c.width, 1);
    g.fillStyle = 'rgba(20, 12, 7, 0.42)';
    g.fillRect(0, (i + 1) * h - 1.5, c.width, 1.5);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function makeFloorTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#3d3732';
  g.fillRect(0, 0, 256, 256);
  g.strokeStyle = 'rgba(18,15,12,0.55)';
  g.lineWidth = 2;
  for (let i = 0; i <= 256; i += 64) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke();
    g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function makePuffTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const rad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  rad.addColorStop(0, 'rgba(255, 236, 214, 0.85)');
  rad.addColorStop(0.5, 'rgba(255, 228, 198, 0.25)');
  rad.addColorStop(1, 'rgba(255, 228, 198, 0)');
  g.fillStyle = rad;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

function initSauna3D() {
  const canvas = document.getElementById('sauna-3d');
  if (!canvas) return;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch { return; }

  // Capped DPR 1.5 + zero heavy shadowMap/transmission passes => rock-solid 60 FPS
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 40);
  camera.position.set(-4.15, 2.55, 4.75);
  camera.lookAt(0.15, 0.78, -0.05);

  const root = new THREE.Group();
  root.position.set(0.1, -0.22, 0);
  scene.add(root);

  // Clean lightweight PBR materials (well-lit warm stone, zero pure black crush)
  const wallMat = new THREE.MeshStandardMaterial({ map: makeWoodTexture(WOODS.cedar.c1, WOODS.cedar.c2, 12), roughness: 0.55, metalness: 0.03 });
  const benchMat = new THREE.MeshStandardMaterial({ map: makeWoodTexture(WOODS.cedar.bench1, WOODS.cedar.bench2, 6), roughness: 0.42, metalness: 0.03 });
  const floorMat = new THREE.MeshStandardMaterial({ map: makeFloorTexture(), roughness: 0.78, metalness: 0.05 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x4b443e, roughness: 0.82, metalness: 0.06 });
  const plinthMat = new THREE.MeshStandardMaterial({ color: 0x2a231e, roughness: 0.72, metalness: 0.08 });
  const stoveMat = new THREE.MeshStandardMaterial({ color: 0x353230, roughness: 0.46, metalness: 0.55 });
  const copperMat = new THREE.MeshStandardMaterial({ color: 0xc9834b, roughness: 0.32, metalness: 0.75 });
  const linenMat = new THREE.MeshStandardMaterial({ color: 0xdfd4c5, roughness: 0.9, metalness: 0.0 });
  const ledMat = new THREE.MeshBasicMaterial({ color: 0xffd7a3 });
  const saltMat = new THREE.MeshStandardMaterial({ color: 0xffa778, emissive: 0xff6e32, emissiveIntensity: 1.25, roughness: 0.36 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x9c826c, transparent: true, opacity: 0.16, roughness: 0.12, metalness: 0.2 });

  const addBox = (w, h, d, x, y, z, mat, parent = root) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };

  // Architectural plinth & warm stone tile floor
  addBox(3.72, 0.12, 3.22, 0, -0.14, 0, plinthMat);
  addBox(3.52, 0.08, 3.02, 0, -0.04, 0, floorMat);

  // Room walls + ceiling frame (clean cutaway, ZERO overlapping faces / ZERO Z-fighting)
  addBox(3.52, 2.34, 0.12, 0, 1.17, -1.45, wallMat);        // Back wall (z: -1.51..-1.39)
  addBox(0.12, 2.34, 2.90, 1.70, 1.17, 0.06, wallMat);      // Right wall (z: -1.39..+1.51)
  addBox(0.12, 2.34, 1.44, -1.70, 1.17, -0.67, stoneMat);   // Left warm slate wall (z: -1.39..+0.05)
  addBox(3.52, 0.09, 3.02, 0, 2.385, 0, wallMat);           // Ceiling slab (y: 2.34..2.43)
  addBox(0.03, 2.26, 1.34, -1.70, 1.17, 0.74, glassMat);    // Frameless bronze glass (z: +0.07..+1.41)

  // Sculpted two-tier floating L-shaped benches (slatted bars look crisp & refined!)
  for (let i = 0; i < 6; i++) {
    addBox(2.58, 0.075, 0.095, 0.36, 0.92, -1.32 + i * 0.112, benchMat);
  }
  addBox(2.58, 0.11, 0.04, 0.36, 0.89, -0.70, benchMat); // Front fascia upper
  for (let i = 0; i < 5; i++) {
    addBox(2.38, 0.075, 0.095, 0.44, 0.48, -0.66 + i * 0.112, benchMat);
  }
  addBox(2.38, 0.11, 0.04, 0.44, 0.45, -0.15, benchMat); // Front fascia lower

  // Right wing floating bench
  for (let i = 0; i < 6; i++) {
    addBox(0.095, 0.075, 1.66, 1.56 - i * 0.112, 0.92, 0.14, benchMat);
  }
  addBox(0.04, 0.11, 1.66, 0.96, 0.89, 0.14, benchMat);

  // Ergonomic backrest slats (back + right)
  for (let i = 0; i < 3; i++) {
    addBox(2.22, 0.075, 0.032, 0.50, 1.24 + i * 0.115, -1.36, benchMat);
    addBox(0.032, 0.075, 1.62, 1.61, 1.24 + i * 0.115, 0.14, benchMat);
  }

  // Hidden linear LED bars
  addBox(2.18, 0.022, 0.018, 0.50, 1.56, -1.37, ledMat);
  addBox(2.48, 0.02, 0.022, 0.36, 0.82, -0.73, ledMat);
  addBox(2.30, 0.02, 0.022, 0.44, 0.38, -0.18, ledMat);
  addBox(0.018, 0.022, 1.58, 1.62, 1.56, 0.14, ledMat);

  // Backlit Himalayan salt brick panel
  const saltGroup = new THREE.Group();
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 3; c++) {
      addBox(0.20, 0.14, 0.04, -0.96 + c * 0.215, 0.94 + r * 0.155, -1.36, saltMat, saltGroup);
    }
  }
  root.add(saltGroup);

  // Sauna stove with volcanic stones + warm ember glow (never black)
  const stove = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.29, 0.84, 24), stoveMat);
  stove.position.set(-1.16, 0.42, -0.78);
  root.add(stove);
  const stoveRing = new THREE.Mesh(new THREE.TorusGeometry(0.275, 0.014, 10, 28), copperMat);
  stoveRing.rotation.x = Math.PI / 2;
  stoveRing.position.set(-1.16, 0.82, -0.78);
  root.add(stoveRing);
  const emberMat = new THREE.MeshStandardMaterial({ color: 0xff7b33, emissive: 0xff5a18, emissiveIntensity: 1.5, roughness: 0.4 });
  const firebox = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.03), emberMat);
  firebox.position.set(-0.98, 0.28, -0.58);
  firebox.rotation.y = Math.PI / 4;
  root.add(firebox);
  const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 1.52, 18), stoveMat);
  chimney.position.set(-1.16, 1.58, -0.78);
  root.add(chimney);

  const stoneGeo = new THREE.DodecahedronGeometry(0.06, 0);
  for (let i = 0; i < 18; i++) {
    const ang = i * 1.25;
    const rad = 0.04 + (i % 4) * 0.048;
    const st = new THREE.Mesh(stoneGeo, stoneMat);
    st.position.set(-1.16 + Math.cos(ang) * rad, 0.86 + (i % 3) * 0.028, -0.78 + Math.sin(ang) * rad);
    st.scale.set(1.15, 0.72, 0.95);
    st.rotation.set(i * 0.6, i, 0);
    root.add(st);
  }

  // Wooden bucket with copper hoops + folded linen towel + wooden headrest
  const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.105, 0.21, 20), wallMat);
  bucket.position.set(0.84, 1.06, -0.96);
  root.add(bucket);
  const hoop1 = new THREE.Mesh(new THREE.TorusGeometry(0.122, 0.008, 8, 22), copperMat);
  hoop1.rotation.x = Math.PI / 2; hoop1.position.set(0.84, 1.11, -0.96);
  root.add(hoop1);
  const hoop2 = new THREE.Mesh(new THREE.TorusGeometry(0.112, 0.008, 8, 22), copperMat);
  hoop2.rotation.x = Math.PI / 2; hoop2.position.set(0.84, 1.01, -0.96);
  root.add(hoop2);
  addBox(0.36, 0.045, 0.26, 0.28, 0.98, -0.96, linenMat);
  addBox(0.28, 0.06, 0.34, 1.28, 0.99, 0.42, benchMat);

  // Soft radial 3D steam puffs
  const steamGeo = new THREE.BufferGeometry();
  const steamCount = 28;
  const steamPos = new Float32Array(steamCount * 3);
  const steamSpeed = new Float32Array(steamCount);
  for (let i = 0; i < steamCount; i++) {
    steamPos[i * 3] = -1.16 + (Math.random() - 0.5) * 0.3;
    steamPos[i * 3 + 1] = 0.96 + Math.random() * 1.1;
    steamPos[i * 3 + 2] = -0.78 + (Math.random() - 0.5) * 0.3;
    steamSpeed[i] = 0.2 + Math.random() * 0.22;
  }
  steamGeo.setAttribute('position', new THREE.BufferAttribute(steamPos, 3));
  const steamMat = new THREE.PointsMaterial({ color: 0xffe9d2, map: makePuffTexture(), size: 0.38, transparent: true, opacity: 0.28, depthWrite: false });
  const steamPts = new THREE.Points(steamGeo, steamMat);
  root.add(steamPts);

  // Balanced, fast, warm studio lighting (zero shadowMap overhead, zero black corners!)
  const hemi = new THREE.HemisphereLight(0xfff1df, 0x5c4636, LIGHTS.amber.hemi);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xfff0dc, LIGHTS.amber.key);
  key.position.set(-4.0, 5.5, 4.5);
  scene.add(key);
  const ledLight1 = new THREE.PointLight(LIGHTS.amber.led, LIGHTS.amber.intensity, 6.2);
  ledLight1.position.set(0.45, 1.5, -0.65);
  root.add(ledLight1);
  const ledLight2 = new THREE.PointLight(0xff8c42, 1.2, 4.2);
  ledLight2.position.set(-0.95, 1.15, -0.72);
  root.add(ledLight2);

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  new ResizeObserver(resize).observe(canvas);

  let targetY = -0.14, targetX = 0.04, rotY = -0.14, rotX = 0.04;
  let dragging = false, px = 0, py = 0, lastTouch = 0;
  canvas.addEventListener('pointerdown', (e) => {
    dragging = true; px = e.clientX; py = e.clientY; lastTouch = performance.now();
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    targetY = Math.max(-0.58, Math.min(0.42, targetY + (e.clientX - px) * 0.0065));
    targetX = Math.max(-0.24, Math.min(0.28, targetX + (e.clientY - py) * 0.0045));
    px = e.clientX; py = e.clientY; lastTouch = performance.now();
  });
  canvas.addEventListener('pointerup', () => { dragging = false; });
  canvas.addEventListener('pointercancel', () => { dragging = false; });

  document.querySelector('[data-3d-reset]')?.addEventListener('click', () => {
    targetY = -0.14; targetX = 0.04;
  });

  const state = { wood: 'cedar', light: 'amber', salt: true, steam: true };
  const priceEl = document.querySelector('[data-3d-price]');
  const daysEl = document.querySelector('[data-3d-days]');

  const sync3DUI = () => {
    const w = WOODS[state.wood];
    const extra = state.salt ? 65000 : 0;
    if (priceEl) priceEl.textContent = `от ${(w.price + extra).toLocaleString('ru-RU')} ₽`;
    if (daysEl) daysEl.textContent = w.days;
  };

  document.querySelectorAll('[data-wood]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-wood]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      state.wood = btn.dataset.wood;
      const w = WOODS[state.wood];
      wallMat.map?.dispose(); benchMat.map?.dispose();
      wallMat.map = makeWoodTexture(w.c1, w.c2, 12);
      benchMat.map = makeWoodTexture(w.bench1, w.bench2, 6);
      wallMat.needsUpdate = benchMat.needsUpdate = true;
      sync3DUI();
    });
  });

  document.querySelectorAll('[data-light]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-light]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      state.light = btn.dataset.light;
      const l = LIGHTS[state.light];
      ledLight1.color.setHex(l.led);
      ledLight1.intensity = l.intensity;
      hemi.intensity = l.hemi;
      key.intensity = l.key;
      ledMat.color.setHex(l.led);
    });
  });

  document.querySelector('[data-opt-salt]')?.addEventListener('change', (e) => {
    state.salt = e.target.checked;
    saltGroup.visible = state.salt;
    sync3DUI();
  });
  document.querySelector('[data-opt-steam]')?.addEventListener('change', (e) => {
    state.steam = e.target.checked;
    steamPts.visible = state.steam;
  });

  document.querySelector('[data-apply-3d]')?.addEventListener('click', () => {
    document.querySelector(`[data-calc-wood] [data-val="${state.wood}"]`)?.click();
    const saltBox = document.querySelector('[data-extra="salt"]');
    if (saltBox) { saltBox.checked = state.salt; saltBox.dispatchEvent(new Event('change')); }
  });

  sync3DUI();

  let visible = true, last = performance.now();
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);

  const animate = (now) => {
    requestAnimationFrame(animate);
    if (!visible || document.hidden) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    if (!dragging && !reduceMotion && now - lastTouch > 2500) {
      targetY = -0.14 + Math.sin(now * 0.00042) * 0.2;
    }
    rotY += (targetY - rotY) * Math.min(1, dt * 6);
    rotX += (targetX - rotX) * Math.min(1, dt * 6);
    root.rotation.y = rotY;
    root.rotation.x = rotX;

    if (state.steam && !reduceMotion) {
      const pos = steamGeo.attributes.position.array;
      for (let i = 0; i < steamCount; i++) {
        pos[i * 3 + 1] += steamSpeed[i] * dt;
        pos[i * 3] += Math.sin(now * 0.001 + i) * 0.001;
        if (pos[i * 3 + 1] > 2.15) {
          pos[i * 3 + 1] = 0.94;
          pos[i * 3] = -1.16 + (Math.random() - 0.5) * 0.28;
        }
      }
      steamGeo.attributes.position.needsUpdate = true;
    }

    renderer.render(scene, camera);
  };
  requestAnimationFrame(animate);
}
initSauna3D();

/* ─── 6. Projects Filter & Modal ─── */
const PROJECT_DATA = {
  lahta: {
    badge: 'Частная парная',
    title: 'Лахтинские бани',
    img: './assets/project-cedar.jpg',
    desc: 'Частная парная в загородном доме с панорамным окном в хвойный лес. Стены обшиты отборным кедром и липой, собраны парящие двухуровневые полки со скрытой подсветкой и приточной вентиляцией.',
    specs: [['Площадь', '14 м²'], ['Древесина', 'Кедр и липа'], ['Срок работ', '18 дней'], ['Бюджет под ключ', '540 000 ₽']],
  },
  mytishi: {
    badge: 'Банный комплекс',
    title: 'Мытищинские бани',
    img: './assets/project-complex.jpg',
    desc: 'Отделка действующего банного комплекса: три парные с усиленными полками под высокую нагрузку, комната отдыха, дровяные печи с жадеитом и принудительной вентиляцией.',
    specs: [['Площадь', '68 м² (3 зала)'], ['Древесина', 'Ольха и кедр'], ['Срок работ', '28 дней'], ['Формат', 'Сеть бань под ключ']],
  },
  thermo: {
    badge: 'Премиум',
    title: 'Парная из термоосины',
    img: './assets/project-thermo.jpg',
    desc: 'Парная в тёплых шоколадных тонах термоосины. Печная зона облицована колотым сланцем, смонтированы широкие полки и мягкий скрытый свет.',
    specs: [['Площадь', '16 м²'], ['Древесина', 'Термоосина'], ['Срок работ', '21 день'], ['Бюджет под ключ', '640 000 ₽']],
  },
};

document.querySelectorAll('[data-filter]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-filter]').forEach((b) => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    const f = btn.dataset.filter;
    document.querySelectorAll('.pcard').forEach((c) => {
      const cats = (c.dataset.cat || '').split(' ');
      c.classList.toggle('is-hidden', f !== 'all' && !cats.includes(f));
    });
  });
});

const modal = document.querySelector('[data-modal]');
document.querySelectorAll('[data-project-id]').forEach((card) => {
  card.addEventListener('click', () => {
    const d = PROJECT_DATA[card.dataset.projectId];
    if (!d || !modal) return;
    modal.querySelector('[data-modal-img]').src = d.img;
    modal.querySelector('[data-modal-img]').alt = d.title;
    modal.querySelector('[data-modal-badge]').textContent = d.badge;
    modal.querySelector('[data-modal-title]').textContent = d.title;
    modal.querySelector('[data-modal-desc]').textContent = d.desc;
    modal.querySelector('[data-modal-specs]').innerHTML = d.specs.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
    modal.showModal();
  });
});
modal?.querySelector('[data-modal-close]')?.addEventListener('click', () => modal.close());
modal?.querySelector('[data-modal-cta]')?.addEventListener('click', () => modal.close());
modal?.addEventListener('click', (e) => { if (e.target === modal) modal.close(); });

/* ─── 7. Estimate Calculator ─── */
const calcForm = document.querySelector('[data-calc]');
if (calcForm) {
  const cState = { type: 'private', area: 12, wood: 'cedar' };
  const areaInput = document.getElementById('area-range');
  const areaOut = calcForm.querySelector('[data-area-out]');
  const totalOut = calcForm.querySelector('[data-calc-total]');
  const daysOut = calcForm.querySelector('[data-calc-days]');

  const recalc = () => {
    const mult = cState.type === 'complex' ? 1.12 : cState.type === 'spa' ? 1.22 : 1;
    let base = cState.area * WOODS[cState.wood].rate * mult;
    if (calcForm.querySelector('[data-extra="led"]')?.checked) base += 42000;
    if (calcForm.querySelector('[data-extra="salt"]')?.checked) base += 65000;
    if (calcForm.querySelector('[data-extra="stove"]')?.checked) base += 135000;
    if (calcForm.querySelector('[data-extra="window"]')?.checked) base += 95000;

    const lo = Math.round(base / 5000) * 5000;
    const hi = Math.round((base * 1.12) / 5000) * 5000;
    const minDays = Math.min(30, Math.max(14, Math.round(11 + cState.area * 0.42)));
    const maxDays = Math.min(35, minDays + 5);
    areaOut.textContent = `${cState.area} м²`;
    totalOut.textContent = `${lo.toLocaleString('ru-RU')} — ${hi.toLocaleString('ru-RU')} ₽`;
    daysOut.textContent = `${minDays}–${maxDays} дней`;
  };

  areaInput?.addEventListener('input', () => { cState.area = Number(areaInput.value); recalc(); });
  calcForm.querySelectorAll('[data-calc-type] .chip-btn').forEach((b) => b.addEventListener('click', () => {
    calcForm.querySelectorAll('[data-calc-type] .chip-btn').forEach((x) => x.classList.remove('is-active'));
    b.classList.add('is-active'); cState.type = b.dataset.val; recalc();
  }));
  calcForm.querySelectorAll('[data-calc-wood] .chip-btn').forEach((b) => b.addEventListener('click', () => {
    calcForm.querySelectorAll('[data-calc-wood] .chip-btn').forEach((x) => x.classList.remove('is-active'));
    b.classList.add('is-active'); cState.wood = b.dataset.val; recalc();
  }));
  calcForm.querySelectorAll('[data-extra]').forEach((cb) => cb.addEventListener('change', recalc));
  recalc();

  calcForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const status = calcForm.querySelector('[data-form-status]');
    const name = calcForm.querySelector('input[name="name"]')?.value.trim() || 'Спасибо';
    status.textContent = `${name}, заявка получена. Подготовим смету (${totalOut.textContent}) и перезвоним в течение 20 минут.`;
    calcForm.reset();
    recalc();
  });
}
