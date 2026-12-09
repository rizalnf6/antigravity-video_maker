import * as THREE from '/node_modules/three/build/three.module.js';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function makeCanvasTex(w, h, drawFn) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d');
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return { tex, cv, ctx };
}

export function drawFiveFingerHand(ctx, cx, cy, skin, dir = 1, scale = 1.0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(dir * scale, scale);
  ctx.fillStyle = skin;
  ctx.strokeStyle = '#1A1A1A';
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.beginPath();
  ctx.ellipse(0, 0, 17, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const fingers = [
    [-14, -6, -24, -14, 5.2],
    [-8, -12, -11, -27, 4.8],
    [-1, -14, -1, -30, 5.0],
    [7, -12, 8, -27, 4.7],
    [13, -7, 17, -21, 4.3],
  ];
  for (const [x1, y1, x2, y2, lw] of fingers) {
    ctx.strokeStyle = '#1A1A1A';
    ctx.lineWidth = lw + 5.5;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.strokeStyle = skin;
    ctx.lineWidth = lw;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  }
  ctx.restore();
}

export function drawFaceCanvas(ctx, w, h, cfg) {
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2, cy = h / 2 + 10;
  const rx = 102, ry = 98;
  const { skin, isIbu = false, expr = 'netral', tears = false, view = 'front', lookX = 0 } = cfg;
  const eyeShift = (view === 'side' ? 28 : view === 'three_quarter' ? 12 : 0) + lookX * 7;
  const outline = '#1A1A1A';

  ctx.strokeStyle = outline;
  ctx.lineWidth = 10;

  if (isIbu) {
    // Disanggul rapi (bun higher/mid back)
    ctx.fillStyle = '#181C24';
    const bunX = view === 'side' ? cx - 94 : cx - 34;
    const bunY = cy - 42;
    ctx.beginPath(); ctx.arc(bunX, bunY, 42, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else {
    // Naya: rambut sebahu diikat rendah (low ponytail behind nape)
    ctx.fillStyle = '#181C24';
    const tailX = view === 'side' ? cx - 92 : cx - 44;
    ctx.beginPath(); ctx.ellipse(tailX, cy + 52, 26, 48, 0.16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#587DA2';
    ctx.beginPath(); ctx.arc(tailX + 8, cy + 20, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }

  // Ears
  ctx.fillStyle = skin;
  if (view !== 'side') {
    ctx.beginPath(); ctx.ellipse(cx - rx + 2, cy + 6, 15, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.beginPath(); ctx.ellipse(cx + rx - 2, cy + 6, 15, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Head
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Hair cap (NO dangling locks crossing eye!)
  ctx.fillStyle = '#181C24';
  ctx.beginPath();
  ctx.arc(cx, cy - 10, rx + 4, Math.PI * 0.96, Math.PI * 2.04);
  if (isIbu) {
    ctx.quadraticCurveTo(cx + 35, cy - 66, cx + 6, cy - 52);
    ctx.quadraticCurveTo(cx - 42, cy - 66, cx - rx - 4, cy - 10);
  } else {
    ctx.quadraticCurveTo(cx + 32, cy - 58, cx + 8, cy - 46);
    ctx.quadraticCurveTo(cx - 32, cy - 62, cx - rx - 4, cy - 10);
  }
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Eyes
  const exL = view === 'side' ? cx + 18 : cx - 34 + eyeShift * 0.65;
  const exR = view === 'side' ? cx + 62 : cx + 34 + eyeShift * 0.65;
  const ey = cy - 4;
  const eyesList = view === 'side' ? [exR] : [exL, exR];

  eyesList.forEach((ex) => {
    if (expr === 'lega' || expr === 'senyum_tipis') {
      ctx.strokeStyle = outline; ctx.lineWidth = 8.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(ex, ey + 6, expr === 'lega' ? 16 : 14, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    } else if (expr === 'kaget') {
      ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = outline; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(ex, ey, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#111827'; ctx.beginPath(); ctx.arc(ex + lookX * 2, ey, 7.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(ex + 3, ey - 3, 2.8, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = outline; ctx.lineWidth = 6.5;
      ctx.beginPath(); ctx.ellipse(ex, ey, 14, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#111827'; ctx.beginPath(); ctx.arc(ex + lookX * 3, ey + (expr === 'sedih' ? 2 : 0), 7.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(ex + 2.5, ey - 3.5, 2.6, 0, Math.PI * 2); ctx.fill();
    }
  });

  // Brows
  ctx.strokeStyle = outline; ctx.lineWidth = 7.5; ctx.lineCap = 'round';
  eyesList.forEach((ex, idx) => {
    const sideSign = view === 'side' ? 1 : (idx === 0 ? -1 : 1);
    ctx.beginPath();
    if (expr === 'kaget') {
      ctx.moveTo(ex - 16, ey - 28); ctx.quadraticCurveTo(ex, ey - 36, ex + 16, ey - 28);
    } else if (expr === 'sedih' || expr === 'menangis') {
      // Worried/sad brows: inner corner HIGH (-25), outer corner LOW (-16)
      ctx.moveTo(ex - 14 * sideSign, ey - 25); ctx.lineTo(ex + 14 * sideSign, ey - 16);
    } else if (expr === 'tegas') {
      // Stern/strict brows: inner corner LOW (-16), outer corner HIGH (-25)
      ctx.moveTo(ex - 14 * sideSign, ey - 16); ctx.lineTo(ex + 14 * sideSign, ey - 25);
    } else if (expr === 'lega' || expr === 'senyum_tipis') {
      ctx.moveTo(ex - 14, ey - 21); ctx.quadraticCurveTo(ex, ey - 26, ex + 14, ey - 21);
    } else {
      ctx.moveTo(ex - 14, ey - 22); ctx.lineTo(ex + 14, ey - 22);
    }
    ctx.stroke();
  });

  if (tears || expr === 'menangis') {
    ctx.fillStyle = '#38BDF8'; ctx.strokeStyle = '#0284C7'; ctx.lineWidth = 3.5;
    eyesList.forEach((ex) => {
      ctx.beginPath(); ctx.ellipse(ex + 4, ey + 21, 7.5, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
  }

  // Static neutral mouth line (ZERO animation per G13)
  ctx.strokeStyle = outline; ctx.lineWidth = 6.5; ctx.lineCap = 'round';
  const mx = view === 'side' ? cx + 44 : cx + eyeShift * 0.4;
  ctx.beginPath(); ctx.moveTo(mx - 14, cy + 44); ctx.lineTo(mx + 14, cy + 44); ctx.stroke();
}

export function drawNayaBody(ctx, w, h, opts = {}) {
  const { view = 'front' } = opts;
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2, outline = '#1A1A1A';
  const hw = view === 'side' ? 68 : 96;

  // Seamless neck connecting head & shoulders
  ctx.fillStyle = '#C99062'; ctx.strokeStyle = outline; ctx.lineWidth = 8.5;
  roundRect(ctx, cx - 20, h * 0.05, 40, h * 0.20, 10); ctx.fill(); ctx.stroke();

  // Gray pants #64748B + dark shoes
  const legPos = view === 'side' ? [cx] : [cx - 34, cx + 34];
  legPos.forEach((lx) => {
    ctx.fillStyle = '#64748B'; ctx.strokeStyle = outline; ctx.lineWidth = 10;
    roundRect(ctx, lx - 22, h * 0.55, 44, h * 0.34, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#334155';
    roundRect(ctx, lx - 24, h * 0.89, 48, 22, 10); ctx.fill(); ctx.stroke();
  });

  // Kaus Biru Pudar #587DA2
  ctx.fillStyle = '#587DA2'; ctx.strokeStyle = outline; ctx.lineWidth = 10.5;
  roundRect(ctx, cx - hw * 0.88, h * 0.22, hw * 1.76, h * 0.36, 18); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#3E5B78'; ctx.lineWidth = 5.5;
  ctx.beginPath(); ctx.arc(cx, h * 0.22, 26, 0.15, Math.PI - 0.15); ctx.stroke();
}

export function drawIbuBody(ctx, w, h, opts = {}) {
  const { view = 'front', apron = false } = opts;
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2, outline = '#1A1A1A';
  const hw = view === 'side' ? 74 : 102;

  // Seamless neck
  ctx.fillStyle = '#B9794B'; ctx.strokeStyle = outline; ctx.lineWidth = 8.5;
  roundRect(ctx, cx - 22, h * 0.05, 44, h * 0.20, 10); ctx.fill(); ctx.stroke();

  // Shoes
  const feet = view === 'side' ? [cx] : [cx - 32, cx + 32];
  feet.forEach((fx) => {
    ctx.fillStyle = '#B9794B'; ctx.strokeStyle = outline; ctx.lineWidth = 8.5;
    roundRect(ctx, fx - 14, h * 0.85, 28, h * 0.05, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1E293B';
    roundRect(ctx, fx - 22, h * 0.89, 44, 22, 10); ctx.fill(); ctx.stroke();
  });

  // Rok Gelap #1E293B
  ctx.fillStyle = '#1E293B'; ctx.strokeStyle = outline; ctx.lineWidth = 10.5;
  ctx.beginPath();
  ctx.moveTo(cx - hw * 0.80, h * 0.54);
  ctx.lineTo(cx + hw * 0.80, h * 0.54);
  ctx.lineTo(cx + hw * 0.94, h * 0.87);
  ctx.lineTo(cx - hw * 0.94, h * 0.87);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Blus Terakota #AC5946
  ctx.fillStyle = '#AC5946'; ctx.strokeStyle = outline; ctx.lineWidth = 10.5;
  roundRect(ctx, cx - hw * 0.88, h * 0.22, hw * 1.76, h * 0.35, 20); ctx.fill(); ctx.stroke();

  // Celemek Krem (#E6D5B8) ONLY saat di dapur / malam (apron===true)
  if (apron) {
    const apW = view === 'side' ? 76 : 114;
    ctx.fillStyle = '#E6D5B8'; ctx.strokeStyle = outline; ctx.lineWidth = 8.5;
    roundRect(ctx, cx - apW / 2, h * 0.30, apW, h * 0.44, 14); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = outline; ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(cx - apW * 0.34, h * 0.30); ctx.lineTo(cx - apW * 0.22, h * 0.22);
    ctx.moveTo(cx + apW * 0.34, h * 0.30); ctx.lineTo(cx + apW * 0.22, h * 0.22);
    ctx.stroke();
    ctx.fillStyle = '#D1BE9B';
    roundRect(ctx, cx - apW * 0.26, h * 0.50, apW * 0.52, 42, 8); ctx.fill(); ctx.stroke();
  }
}

function makeLimbGroup(color, skin, len, dir = 1, sleeveColor = null) {
  const g = new THREE.Group();
  const { tex } = makeCanvasTex(96, 220, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = sleeveColor || color; ctx.strokeStyle = '#1A1A1A'; ctx.lineWidth = 10;
    roundRect(ctx, 26, 12, w - 52, h - 66, 20); ctx.fill(); ctx.stroke();
    if (sleeveColor) {
      // Lower forearm skin cleanly inside sleeve!
      ctx.fillStyle = skin;
      roundRect(ctx, 28, 92, w - 56, h - 146, 16); ctx.fill(); ctx.stroke();
    }
    drawFiveFingerHand(ctx, w / 2, h - 34, skin, dir, 0.92);
  });
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(len * 0.44, len),
    new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.1, roughness: 0.65, side: THREE.DoubleSide })
  );
  m.position.y = -len / 2 + 0.04;
  m.castShadow = true;
  g.add(m);
  return g;
}

export function createCharacter(charId) {
  const specs = {
    naya: { h: 1.54, skin: '#C99062', isIbu: false, sleeve: '#587DA2', drawBody: drawNayaBody },
    ibu:  { h: 1.58, skin: '#B9794B', isIbu: true,  sleeve: '#AC5946', drawBody: drawIbuBody },
  };
  const sp = specs[charId];
  const root = new THREE.Group();

  const bodyW = sp.h * 0.42;
  const bodyH = sp.h * 0.72;
  const bodyCv = document.createElement('canvas'); bodyCv.width = 400; bodyCv.height = 560;
  const bodyCtx = bodyCv.getContext('2d');
  const bodyTex = new THREE.CanvasTexture(bodyCv); bodyTex.colorSpace = THREE.SRGBColorSpace; bodyTex.anisotropy = 8;
  const bodyMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(bodyW, bodyH),
    new THREE.MeshStandardMaterial({ map: bodyTex, transparent: true, alphaTest: 0.1, roughness: 0.7, side: THREE.DoubleSide })
  );
  bodyMesh.position.y = bodyH * 0.48;
  bodyMesh.castShadow = true;
  root.add(bodyMesh);

  const armLen = sp.h * 0.34;
  const armL = makeLimbGroup(sp.skin, sp.skin, armLen, -1, sp.sleeve);
  armL.position.set(-bodyW * 0.34, sp.h * 0.535, 0.015);
  const armR = makeLimbGroup(sp.skin, sp.skin, armLen, 1, sp.sleeve);
  armR.position.set(bodyW * 0.34, sp.h * 0.535, 0.015);
  root.add(armL, armR);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, sp.h * 0.585, 0.025);
  const headCv = document.createElement('canvas'); headCv.width = 320; headCv.height = 320;
  const headCtx = headCv.getContext('2d');
  const headTex = new THREE.CanvasTexture(headCv); headTex.colorSpace = THREE.SRGBColorSpace; headTex.anisotropy = 8;
  const headSize = sp.h * 0.36;
  const headMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(headSize, headSize),
    new THREE.MeshStandardMaterial({ map: headTex, transparent: true, alphaTest: 0.1, roughness: 0.65, side: THREE.DoubleSide })
  );
  headMesh.position.y = headSize * 0.44;
  headMesh.castShadow = true;
  headPivot.add(headMesh);
  root.add(headPivot);

  let lastFaceKey = '';
  let lastBodyKey = '';

  function setBody(opts = {}) {
    const key = JSON.stringify(opts);
    if (key === lastBodyKey) return;
    lastBodyKey = key;
    sp.drawBody(bodyCtx, bodyCv.width, bodyCv.height, opts);
    bodyTex.needsUpdate = true;
  }

  function setFace(expr = 'netral', tears = false, view = 'front', lookX = 0) {
    const qx = Math.round(lookX * 10) / 10;
    const key = `${expr}|${tears}|${view}|${qx}`;
    if (key === lastFaceKey) return;
    lastFaceKey = key;
    drawFaceCanvas(headCtx, headCv.width, headCv.height, {
      skin: sp.skin, isIbu: sp.isIbu, expr, tears, view, lookX: qx,
    });
    headTex.needsUpdate = true;
  }

  setBody({ view: 'front', apron: false });
  setFace('netral', false, 'front', 0);
  return { root, bodyMesh, headPivot, headMesh, armL, armR, setFace, setBody, h: sp.h };
}

// ============================================================================
// LOCKED CANONICAL PROPS 3D
// ============================================================================

export function makeGreenDiary3D() {
  const g = new THREE.Group();
  const { tex } = makeCanvasTex(512, 680, (c, w, h) => {
    c.fillStyle = '#2E6B4F'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#1B4332'; c.lineWidth = 14; c.strokeRect(7, 7, w - 14, h - 14);
    // Spine shadow bar
    c.fillStyle = '#1E4D38'; c.fillRect(0, 0, 44, h);
    // Label patch shifted cleanly left of elastic band so ALL letters "BUKU NAYA" read 100% unobstructed
    c.fillStyle = '#FFFBEB'; roundRect(c, 54, 150, w - 134, 175, 16); c.fill();
    c.strokeStyle = '#1A1A1A'; c.lineWidth = 6; c.stroke();
    c.fillStyle = '#111827'; c.font = '900 48px Montserrat, Arial Black, sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('BUKU NAYA', 54 + (w - 134) / 2, 238);
  });
  const cover = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.37, 0.028),
    [
      new THREE.MeshStandardMaterial({ color: '#FFFBEB', roughness: 0.8 }), // right pages
      new THREE.MeshStandardMaterial({ color: '#1E4D38', roughness: 0.7 }), // left spine
      new THREE.MeshStandardMaterial({ color: '#FFFBEB', roughness: 0.8 }), // top pages
      new THREE.MeshStandardMaterial({ color: '#FFFBEB', roughness: 0.8 }), // bottom pages
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.62, emissiveMap: tex, emissive: '#FFFFFF', emissiveIntensity: 0.16 }), // front
      new THREE.MeshStandardMaterial({ color: '#2E6B4F', roughness: 0.7 }), // back
    ]
  );
  cover.castShadow = true;
  // Elastic band strap ("dengan karet penutup") removable/slidable in S2
  const strap = new THREE.Mesh(
    new THREE.BoxGeometry(0.022, 0.382, 0.036),
    new THREE.MeshStandardMaterial({ color: '#18181B', roughness: 0.6 })
  );
  strap.position.set(0.114, 0, 0);
  g.add(cover, strap);
  return { group: g, strap };
}

export function makeApplePlate3D() {
  const g = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.155, 0.105, 0.032, 28),
    new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.25 })
  );
  base.castShadow = true; base.receiveShadow = true;
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.152, 0.012, 10, 32),
    new THREE.MeshStandardMaterial({ color: '#2563EB', roughness: 0.30 })
  );
  rim.rotation.x = Math.PI / 2; rim.position.y = 0.014;

  const slices = [];
  const fleshMat = new THREE.MeshStandardMaterial({ color: '#FEF9C3', roughness: 0.45 });
  const peelMat  = new THREE.MeshStandardMaterial({ color: '#DC2626', roughness: 0.35 });
  const coords = [
    [-0.045, 0.022, -0.02, 0.2],
    [0.038,  0.022, -0.03, -0.4],
    [-0.020, 0.022, 0.042, 0.9],
    [0.045,  0.022, 0.034, -0.8],
    [0.002,  0.032, 0.005, 0.1],
  ];
  coords.forEach(([sx, sy, sz, ry]) => {
    const sl = new THREE.Group();
    const flesh = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10, 0, Math.PI), fleshMat);
    flesh.scale.set(1.2, 0.52, 0.72);
    const peel = new THREE.Mesh(new THREE.TorusGeometry(0.030, 0.006, 6, 14, Math.PI), peelMat);
    peel.rotation.x = -Math.PI / 2; peel.position.z = 0.002;
    sl.add(flesh, peel);
    sl.position.set(sx, sy, sz);
    sl.rotation.y = ry;
    g.add(sl);
    slices.push(sl);
  });

  function setAppleState(mode = 'fresh') {
    if (mode === 'empty') {
      slices.forEach((s) => { s.visible = false; });
    } else if (mode === 'oxidized') {
      // S10: "Apelnya sudah agak cokelat"
      fleshMat.color.set('#D9A066');
      slices.forEach((s) => { s.visible = true; });
    } else {
      fleshMat.color.set('#FEF9C3');
      slices.forEach((s) => { s.visible = true; });
    }
  }

  g.add(base, rim);
  return { group: g, slices, setAppleState };
}

export function makeSmallFork3D() {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: '#E2E8F0', metalness: 0.6, roughness: 0.25 });
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.010, 0.004, 0.14), mat);
  g.add(shaft);
  [-0.008, 0, 0.008].forEach((tx) => {
    const t = new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.003, 0.030), mat);
    t.position.set(tx, 0, -0.082);
    g.add(t);
  });
  return g;
}

export function makeCuttingBoardKitchenProps3D() {
  const g = new THREE.Group();
  const board = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.022, 0.22), new THREE.MeshStandardMaterial({ color: '#B07D4F', roughness: 0.72 }));
  const knife = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.006, 0.032), new THREE.MeshStandardMaterial({ color: '#CBD5E1', metalness: 0.65, roughness: 0.25 }));
  knife.position.set(0.02, 0.016, 0.02); knife.rotation.y = 0.25;
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.014, 0.024), new THREE.MeshStandardMaterial({ color: '#1E293B' }));
  handle.position.set(-0.08, 0.016, 0.045); handle.rotation.y = 0.25;
  g.add(board, knife, handle);
  return g;
}
