import * as THREE from '/node_modules/three/build/three.module.js';

// ============================================================================
// LOCKED CANONICAL MODEL SHEET MODULE — "Jangan Kirim Video Itu" (MODUL 5)
// Shared by model_sheet.html AND index.html for 100% G7 consistency!
// Outline: #1A1A1A (6-8px), flat 2D cartoon inside 3D lit world.
// ZERO mouth animation! Hands ALWAYS have 5 fingers (G15).
// ============================================================================

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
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
  tex.needsUpdate = true;
  return { tex, cv, ctx };
}

// ---------- 5-FINGER CARTOON HAND HELPER (G15: ALWAYS 5 FINGERS!) ----------
export function drawFiveFingerHand(ctx, cx, cy, skin, scale = 1.0, side = 1, open = true) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(side * scale, scale);
  ctx.fillStyle = skin;
  ctx.strokeStyle = '#1A1A1A';
  ctx.lineWidth = 6.5;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  roundRect(ctx, -18, -14, 34, 28, 12);
  ctx.fill(); ctx.stroke();

  if (open) {
    const fingers = [
      { x: -20, y: -2, w: 10, h: 20, rot: -0.65 },
      { x: -13, y: 12, w: 9,  h: 22, rot: -0.18 },
      { x: -4,  y: 14, w: 9,  h: 25, rot: -0.04 },
      { x: 5,   y: 13, w: 9,  h: 23, rot:  0.08 },
      { x: 13,  y: 10, w: 8,  h: 19, rot:  0.22 },
    ];
    fingers.forEach((f) => {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rot);
      roundRect(ctx, -f.w / 2, 0, f.w, f.h, f.w * 0.48);
      ctx.fill(); ctx.stroke();
      ctx.restore();
    });
  } else {
    for (let i = 0; i < 4; i++) {
      roundRect(ctx, -15 + i * 8.5, 4, 8.5, 14, 4);
      ctx.fill(); ctx.stroke();
    }
    ctx.save();
    ctx.translate(-17, -2);
    ctx.rotate(-0.45);
    roundRect(ctx, -5, 0, 10, 17, 5);
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

const SKIN_MAP = {
  rio:   '#C68B59',
  salma: '#C99062',
  ayah:  '#B9794B',
  ibu:   '#C98F5C',
};

// ---------- SHARED FACE & EXPRESSION RENDERER (6 expressions, ZERO mouth animation!) ----------
// charId: 'rio' | 'salma' | 'ayah' | 'ibu'
export function drawCharacterHead(ctx, charId, opts = {}) {
  const { expr = 'netral', tears = 0, view = 'front', lookX = 0 } = opts;
  ctx.clearRect(0, 0, 384, 384);
  const cx = 192, cy = 216, r = charId === 'salma' ? 80 : 82;
  const skin = SKIN_MAP[charId];
  const outline = '#1A1A1A';
  const fShift = view === 'side' ? 34 : (view === 'three_quarter' ? 18 : lookX * 7);

  // Back hair tied / twin braids with red ribbons / bun
  if (charId === 'ibu') {
    ctx.fillStyle = '#23262E'; ctx.strokeStyle = outline; ctx.lineWidth = 9;
    const bx = view === 'side' ? cx - 86 : cx;
    const by = view === 'side' ? cy - 22 : cy - 88;
    ctx.beginPath(); ctx.arc(bx, by, 33, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (charId === 'rio') {
    // Tied shoulder-length hair behind head ("rambut sebahu diikat")
    ctx.fillStyle = '#1E2028'; ctx.strokeStyle = outline; ctx.lineWidth = 9;
    const tx = view === 'side' ? cx - 82 : cx + 36;
    const ty = view === 'side' ? cy + 8 : cy + 48;
    roundRect(ctx, tx - 22, ty - 28, 44, 72, 18); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#334155';
    roundRect(ctx, tx - 14, ty - 34, 28, 12, 6); ctx.fill(); ctx.stroke();
  } else if (charId === 'salma') {
    // Twin braids + red ribbons ("kepang dua berpita merah #D93025")
    const braids = view === 'side' ? [cx - 58] : [cx - 72, cx + 72];
    braids.forEach((bx) => {
      ctx.fillStyle = '#1E2028'; ctx.strokeStyle = outline; ctx.lineWidth = 8.5;
      for (let k = 0; k < 3; k++) {
        ctx.beginPath();
        ctx.ellipse(bx, cy + 28 + k * 28, 18 - k * 2, 17, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      }
      // Red ribbon bow #D93025
      ctx.fillStyle = '#D93025'; ctx.strokeStyle = outline; ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(bx, cy + 92); ctx.lineTo(bx - 18, cy + 82); ctx.lineTo(bx - 18, cy + 102); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bx, cy + 92); ctx.lineTo(bx + 18, cy + 82); ctx.lineTo(bx + 18, cy + 102); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(bx, cy + 92, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
  }

  if (view === 'back') {
    ctx.fillStyle = '#1E2028'; ctx.strokeStyle = outline; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(cx, cy, r + 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    return;
  }

  // Ears
  ctx.fillStyle = skin; ctx.strokeStyle = outline; ctx.lineWidth = 8;
  if (view !== 'side') {
    ctx.beginPath(); ctx.arc(cx - r + 2, cy + 6, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx + r - 2, cy + 6, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.arc(cx - 14, cy + 8, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }

  // Face circle
  ctx.fillStyle = skin; ctx.strokeStyle = outline; ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();

  // Warm flush for happy or crying states (non-excessive)
  if (expr === 'menangis' || expr === 'lega' || expr === 'senyum_tipis') {
    ctx.fillStyle = 'rgba(235, 118, 118, 0.22)';
    if (view !== 'side') {
      ctx.beginPath(); ctx.ellipse(cx - 42 + fShift * 0.4, cy + 20, 15, 9, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.beginPath(); ctx.ellipse(cx + 42 + fShift * 0.4, cy + 20, 15, 9, 0, 0, Math.PI * 2); ctx.fill();
  }

  // Top Hair
  ctx.strokeStyle = outline; ctx.lineWidth = 9;
  ctx.fillStyle = '#1E2028';
  if (charId === 'salma') {
    ctx.beginPath();
    ctx.arc(cx, cy - 10, r + 6, Math.PI * 0.98, Math.PI * 2.02);
    ctx.quadraticCurveTo(cx + 30, cy - 36, cx + fShift * 0.15, cy - 58);
    ctx.quadraticCurveTo(cx - 30, cy - 36, cx - r - 5, cy - 10);
    ctx.fill(); ctx.stroke();
  } else if (charId === 'rio') {
    ctx.beginPath();
    ctx.arc(cx, cy - 12, r + 6, Math.PI * 1.01, Math.PI * 1.99);
    ctx.lineTo(cx + 46, cy - 28); ctx.lineTo(cx + 12, cy - 54); ctx.lineTo(cx - 26, cy - 30);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (charId === 'ibu') {
    ctx.fillStyle = '#23262E';
    ctx.beginPath();
    ctx.arc(cx, cy - 14, r + 5, Math.PI * 1.0, Math.PI * 2.0);
    ctx.quadraticCurveTo(cx + 32, cy - 34, cx + fShift * 0.2, cy - 58);
    ctx.quadraticCurveTo(cx - 32, cy - 34, cx - r - 4, cy - 14);
    ctx.fill(); ctx.stroke();
  } else {
    // Ayah short hair
    ctx.fillStyle = '#23262E';
    ctx.beginPath();
    ctx.arc(cx, cy - 12, r + 4, Math.PI * 1.04, Math.PI * 1.96);
    ctx.quadraticCurveTo(cx, cy - 42, cx - r - 2, cy - 12);
    ctx.fill(); ctx.stroke();
  }

  // Eyes & eyebrows (ZERO mouth animation! Gentle sadness for Salma S3 without excess!)
  const ey = cy - 2;
  const exL = view === 'side' ? cx + 25 : cx - 28 + fShift;
  const exR = view === 'side' ? cx + 25 : cx + 28 + fShift;
  const drawLeft = view !== 'side';

  ctx.strokeStyle = outline; ctx.fillStyle = outline; ctx.lineCap = 'round';
  const drawOneEye = (ex) => {
    if (expr === 'lega' || expr === 'senyum_tipis') {
      ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(ex, ey + 9, 14, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    } else if (expr === 'kaget') {
      ctx.fillStyle = '#FFFFFF'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(ex, ey, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = outline;
      ctx.beginPath(); ctx.arc(ex + lookX * 2, ey, 6, 0, Math.PI * 2); ctx.fill();
    } else if (expr === 'menangis') {
      ctx.fillStyle = outline;
      ctx.beginPath(); ctx.arc(ex, ey + 2, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#E0F2FE';
      ctx.beginPath(); ctx.arc(ex - 3, ey - 1.5, 4, 0, Math.PI * 2); ctx.fill();
      if (tears > 0.15) {
        ctx.fillStyle = '#38BDF8';
        ctx.beginPath(); ctx.ellipse(ex, ey + 13, 10, 4, 0, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      ctx.fillStyle = outline;
      ctx.beginPath(); ctx.arc(ex, ey, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(ex - 2.6, ey - 2.6, 3.0, 0, Math.PI * 2); ctx.fill();
    }
  };
  if (drawLeft) drawOneEye(exL);
  drawOneEye(exR);

  // Eyebrows
  ctx.strokeStyle = outline; ctx.lineWidth = 7.5;
  const by = ey - 22;
  ctx.beginPath();
  if (expr === 'sedih' || expr === 'menangis') {
    if (drawLeft) { ctx.moveTo(exL - 15, by + 6); ctx.lineTo(exL + 13, by - 6); }
    ctx.moveTo(exR - 13, by - 6); ctx.lineTo(exR + 15, by + 6);
  } else if (expr === 'kaget') {
    if (drawLeft) { ctx.moveTo(exL - 15, by - 9); ctx.quadraticCurveTo(exL, by - 16, exL + 15, by - 9); }
    ctx.moveTo(exR - 15, by - 9); ctx.quadraticCurveTo(exR, by - 16, exR + 15, by - 9);
  } else if (expr === 'lega' || expr === 'senyum_tipis') {
    if (drawLeft) { ctx.moveTo(exL - 14, by - 2); ctx.quadraticCurveTo(exL, by - 8, exL + 14, by - 2); }
    ctx.moveTo(exR - 14, by - 2); ctx.quadraticCurveTo(exR, by - 8, exR + 14, by - 2);
  } else {
    if (drawLeft) { ctx.moveTo(exL - 14, by); ctx.lineTo(exL + 14, by); }
    ctx.moveTo(exR - 14, by); ctx.lineTo(exR + 14, by);
  }
  ctx.stroke();

  // Subtle mustache for Ayah
  if (charId === 'ayah') {
    ctx.fillStyle = '#1E2028';
    ctx.beginPath(); ctx.ellipse(cx + fShift * 0.75, cy + 26, 20, 6.5, 0, Math.PI, Math.PI * 2); ctx.fill();
  }

  // STATIC NEUTRAL CLOSED LINE MOUTH (NO MOUTH ANIMATION!)
  ctx.strokeStyle = outline; ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx - 12 + fShift * 0.6, cy + 40);
  ctx.lineTo(cx + 12 + fShift * 0.6, cy + 40);
  ctx.stroke();
}

// ---------- SHARED BODY RENDERERS ----------
export function drawRioBody(ctx, w, h, opts = {}) {
  const { view = 'front' } = opts;
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2, outline = '#1A1A1A';
  const hw = view === 'side' ? 76 : 108;

  // Blue jeans + casual sneakers
  const legPos = view === 'side' ? [cx] : [cx - 40, cx + 40];
  legPos.forEach((lx) => {
    ctx.fillStyle = '#3B5B8C'; ctx.strokeStyle = outline; ctx.lineWidth = 10;
    roundRect(ctx, lx - 24, h * 0.56, 48, h * 0.34, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#F8FAFC';
    roundRect(ctx, lx - 28, h * 0.89, 56, 24, 10); ctx.fill(); ctx.stroke();
  });

  // Army green hoodie #4F6B3A
  ctx.fillStyle = '#4F6B3A'; ctx.strokeStyle = outline; ctx.lineWidth = 10.5;
  roundRect(ctx, cx - hw * 0.92, h * 0.22, hw * 1.84, h * 0.38, 22); ctx.fill(); ctx.stroke();
  // Front pocket + hoodie strings
  ctx.fillStyle = '#3E552D'; ctx.lineWidth = 8;
  roundRect(ctx, cx - hw * 0.48, h * 0.43, hw * 0.96, h * 0.12, 12); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(cx - 18, h * 0.23); ctx.lineTo(cx - 18, h * 0.33); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 18, h * 0.23); ctx.lineTo(cx + 18, h * 0.33); ctx.stroke();

  // White earphones around neck ("earphone di leher")
  ctx.strokeStyle = '#F8FAFC'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(cx, h * 0.22, 38, 0.15, Math.PI - 0.15); ctx.stroke();
  ctx.strokeStyle = outline; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(cx, h * 0.22, 38, 0.25, Math.PI - 0.25); ctx.stroke();
  ctx.fillStyle = '#F8FAFC'; ctx.lineWidth = 5;
  roundRect(ctx, cx - 44, h * 0.25, 14, 22, 6); ctx.fill(); ctx.stroke();
  roundRect(ctx, cx + 30, h * 0.25, 14, 22, 6); ctx.fill(); ctx.stroke();
}

export function drawSalmaBody(ctx, w, h, opts = {}) {
  const { view = 'front' } = opts;
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2, outline = '#1A1A1A';
  const hw = view === 'side' ? 70 : 100;

  // Legs + school loafers
  const legPos = view === 'side' ? [cx] : [cx - 34, cx + 34];
  legPos.forEach((lx) => {
    ctx.fillStyle = '#C99062'; ctx.strokeStyle = outline; ctx.lineWidth = 9.5;
    roundRect(ctx, lx - 16, h * 0.72, 32, h * 0.18, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1E293B';
    roundRect(ctx, lx - 24, h * 0.89, 48, 22, 9); ctx.fill(); ctx.stroke();
  });

  // Gray pleated skirt ("rok abu")
  ctx.fillStyle = '#64748B'; ctx.strokeStyle = outline; ctx.lineWidth = 10.5;
  ctx.beginPath();
  ctx.moveTo(cx - hw * 0.78, h * 0.54);
  ctx.lineTo(cx + hw * 0.78, h * 0.54);
  ctx.lineTo(cx + hw * 1.02, h * 0.77);
  ctx.lineTo(cx - hw * 1.02, h * 0.77);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#475569'; ctx.lineWidth = 5;
  for (let px = cx - hw * 0.52; px <= cx + hw * 0.52; px += 34) {
    ctx.beginPath(); ctx.moveTo(px, h * 0.56); ctx.lineTo(px * 1.0, h * 0.75); ctx.stroke();
  }

  // White shirt + Navy vest ("kemeja putih, rompi navy #1F3C88")
  ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = outline; ctx.lineWidth = 10.5;
  roundRect(ctx, cx - hw * 0.86, h * 0.22, hw * 1.72, h * 0.35, 18); ctx.fill(); ctx.stroke();

  ctx.fillStyle = '#1F3C88'; ctx.strokeStyle = outline; ctx.lineWidth = 9.5;
  ctx.beginPath();
  ctx.moveTo(cx - hw * 0.80, h * 0.22);
  ctx.lineTo(cx - 24, h * 0.22);
  ctx.lineTo(cx, h * 0.33);
  ctx.lineTo(cx + 24, h * 0.22);
  ctx.lineTo(cx + hw * 0.80, h * 0.22);
  ctx.lineTo(cx + hw * 0.80, h * 0.56);
  ctx.lineTo(cx - hw * 0.80, h * 0.56);
  ctx.closePath(); ctx.fill(); ctx.stroke();
}

export function drawAyahBody(ctx, w, h, opts = {}) {
  const { view = 'front' } = opts;
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2, outline = '#1A1A1A';
  const hw = view === 'side' ? 86 : 128;

  // Dark home trousers + sandals
  const legPos = view === 'side' ? [cx] : [cx - 46, cx + 46];
  legPos.forEach((lx) => {
    ctx.fillStyle = '#334155'; ctx.strokeStyle = outline; ctx.lineWidth = 10;
    roundRect(ctx, lx - 26, h * 0.56, 52, h * 0.34, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1E293B';
    roundRect(ctx, lx - 28, h * 0.90, 56, 24, 10); ctx.fill(); ctx.stroke();
  });

  // Dark brown polo #6B4423 with collar + slight belly ("perut sedikit buncit")
  ctx.fillStyle = '#6B4423'; ctx.strokeStyle = outline; ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(cx - hw * 0.82, h * 0.22);
  ctx.lineTo(cx + hw * 0.82, h * 0.22);
  ctx.quadraticCurveTo(cx + hw * 1.12, h * 0.44, cx + hw * 0.92, h * 0.58);
  ctx.lineTo(cx - hw * 0.92, h * 0.58);
  ctx.quadraticCurveTo(cx - hw * 1.12, h * 0.44, cx - hw * 0.82, h * 0.22);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Polo collar & placket
  ctx.fillStyle = '#533319'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(cx - 32, h * 0.22); ctx.lineTo(cx, h * 0.30); ctx.lineTo(cx + 32, h * 0.22); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillRect(cx - 6, h * 0.29, 12, 42); ctx.strokeRect(cx - 6, h * 0.29, 12, 42);
}

export function drawIbuBody(ctx, w, h, opts = {}) {
  const { view = 'front' } = opts;
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2, outline = '#1A1A1A';
  const hw = view === 'side' ? 78 : 114;
  const legPos = view === 'side' ? [cx] : [cx - 40, cx + 40];
  legPos.forEach((lx) => {
    ctx.fillStyle = '#C98F5C'; ctx.strokeStyle = outline; ctx.lineWidth = 9;
    roundRect(ctx, lx - 16, h * 0.86, 32, 32, 8); ctx.fill(); ctx.stroke();
  });
  // Tosca daster #2AA198
  ctx.beginPath();
  ctx.moveTo(cx - hw * 0.80, h * 0.22);
  ctx.lineTo(cx + hw * 0.80, h * 0.22);
  ctx.quadraticCurveTo(cx + hw * 1.08, h * 0.60, cx + hw * 0.98, h * 0.89);
  ctx.lineTo(cx - hw * 0.98, h * 0.89);
  ctx.quadraticCurveTo(cx - hw * 1.08, h * 0.60, cx - hw * 0.80, h * 0.22);
  ctx.closePath();
  ctx.fillStyle = '#2AA198'; ctx.fill();
  ctx.strokeStyle = outline; ctx.lineWidth = 11; ctx.stroke();
  // Soft cream leaf motif
  ctx.fillStyle = '#CCFBF1';
  for (let fx = cx - 70; fx <= cx + 70; fx += 38) {
    for (let fy = h * 0.34; fy <= h * 0.80; fy += 54) {
      ctx.beginPath(); ctx.ellipse(fx, fy, 7, 4, 0.4, 0, Math.PI * 2); ctx.fill();
    }
  }
}

// ---------- 3D CHARACTER RIG FACTORY ----------
export function createCharacter(charId) {
  // Exact spec: Salma tinggi 85% Rio (1.68 * 0.85 = 1.43)
  const heights = { rio: 1.68, salma: 1.43, ayah: 1.68, ibu: 1.56 };
  const widths  = { rio: 0.96, salma: 0.90, ayah: 1.08, ibu: 1.00 };
  const sleeveCols = { rio: '#4F6B3A', salma: '#FFFFFF', ayah: '#6B4423', ibu: '#2AA198' };
  const h = heights[charId];
  const wScale = widths[charId];
  const skin = SKIN_MAP[charId];
  const root = new THREE.Group();

  const bodyCv = document.createElement('canvas'); bodyCv.width = 512; bodyCv.height = 768;
  const bodyCtx = bodyCv.getContext('2d');
  const bodyTex = new THREE.CanvasTexture(bodyCv); bodyTex.colorSpace = THREE.SRGBColorSpace;
  let lastBodyKey = '';
  function setBody(opts = {}) {
    const key = JSON.stringify(opts);
    if (key === lastBodyKey) return;
    lastBodyKey = key;
    if (charId === 'rio') drawRioBody(bodyCtx, 512, 768, opts);
    else if (charId === 'salma') drawSalmaBody(bodyCtx, 512, 768, opts);
    else if (charId === 'ayah') drawAyahBody(bodyCtx, 512, 768, opts);
    else drawIbuBody(bodyCtx, 512, 768, opts);
    bodyTex.needsUpdate = true;
  }
  setBody({});

  const bodyMat = new THREE.MeshStandardMaterial({
    map: bodyTex, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide,
    roughness: 0.78, emissive: new THREE.Color('#2d2938'), emissiveIntensity: 0.25,
  });
  const bodyMesh = new THREE.Mesh(new THREE.PlaneGeometry(h * 0.78 * wScale, h * 1.12), bodyMat);
  bodyMesh.position.y = h * 0.56; bodyMesh.castShadow = true; bodyMesh.receiveShadow = true;
  root.add(bodyMesh);

  const headCv = document.createElement('canvas'); headCv.width = 384; headCv.height = 384;
  const headCtx = headCv.getContext('2d');
  const headTex = new THREE.CanvasTexture(headCv); headTex.colorSpace = THREE.SRGBColorSpace;
  let lastFaceKey = '';
  function setFace(expr = 'netral', tears = 0, view = 'front', lookX = 0) {
    const tq = Math.round(tears * 12) / 12;
    const key = `${expr}|${tq}|${view}|${Math.round(lookX * 4)}`;
    if (key === lastFaceKey) return;
    lastFaceKey = key;
    drawCharacterHead(headCtx, charId, { expr, tears: tq, view, lookX });
    headTex.needsUpdate = true;
  }
  setFace('netral', 0, 'front', 0);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, h * 0.86, 0.045);
  const headMat = new THREE.MeshStandardMaterial({
    map: headTex, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide,
    roughness: 0.72, emissiveMap: headTex, emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0.44,
  });
  const headMesh = new THREE.Mesh(new THREE.PlaneGeometry(h * 0.45, h * 0.45), headMat);
  headMesh.position.y = h * 0.14; headMesh.castShadow = true;
  headPivot.add(headMesh);
  root.add(headPivot);

  function makeArm(side) {
    const piv = new THREE.Group();
    piv.position.set(side * h * 0.138 * wScale, h * 0.78, 0.065);
    const armCv = document.createElement('canvas'); armCv.width = 180; armCv.height = 420;
    const armCtx = armCv.getContext('2d');
    const armTex = new THREE.CanvasTexture(armCv); armTex.colorSpace = THREE.SRGBColorSpace;
    const sleeveCol = sleeveCols[charId];
    armCtx.clearRect(0, 0, 180, 420);
    armCtx.strokeStyle = '#1A1A1A'; armCtx.lineWidth = 10;
    // Rio hoodie and Salma white shirt have full long sleeves; Ayah/Ibu short sleeves
    if (charId === 'rio' || charId === 'salma') {
      armCtx.fillStyle = sleeveCol;
      roundRect(armCtx, 62, 16, 56, 300, 22); armCtx.fill(); armCtx.stroke();
    } else {
      armCtx.fillStyle = skin;
      roundRect(armCtx, 69, 130, 42, 190, 18); armCtx.fill(); armCtx.stroke();
      armCtx.fillStyle = sleeveCol;
      roundRect(armCtx, 58, 16, 64, 145, 22); armCtx.fill(); armCtx.stroke();
    }
    drawFiveFingerHand(armCtx, 90, 342, skin, 1.0, side, true);
    armTex.needsUpdate = true;
    const armMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(h * 0.19, h * 0.44),
      new THREE.MeshStandardMaterial({
        map: armTex, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide,
        roughness: 0.78, emissive: new THREE.Color('#2d2938'), emissiveIntensity: 0.25,
      })
    );
    armMesh.position.y = -h * 0.21;
    armMesh.castShadow = true;
    piv.add(armMesh);
    root.add(piv);
    return piv;
  }
  const armL = makeArm(-1);
  const armR = makeArm(1);

  return { root, bodyMesh, headPivot, headMesh, armL, armR, setFace, setBody, h };
}

// ============================================================================
// LOCKED CANONICAL PROPS (Modul 5: Kertas Pidato & HP Berbezel Multi-Layar)
// ============================================================================

export function makeSpeechPaper3D() {
  const { tex } = makeCanvasTex(512, 680, (c, w, h) => {
    c.fillStyle = '#FFFDF7'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#1A1A1A'; c.lineWidth = 14; c.strokeRect(7, 7, w - 14, h - 14);
    c.fillStyle = '#1E293B'; c.font = '800 32px Montserrat, Arial Black, sans-serif'; c.textAlign = 'center';
    c.fillText('PIDATO:', w / 2, 74);
    c.fillStyle = '#1F3C88'; c.font = '900 34px Montserrat, Arial Black, sans-serif';
    c.fillText('MASA DEPAN KITA', w / 2, 118);
    c.strokeStyle = '#94A3B8'; c.lineWidth = 4;
    for (let y = 168; y < 610; y += 44) {
      c.beginPath(); c.moveTo(46, y); c.lineTo(w - 46, y); c.stroke();
    }
    c.strokeStyle = '#334155'; c.lineWidth = 6;
    for (let k = 0; k < 6; k++) {
      const y = 160 + k * 44;
      c.beginPath(); c.moveTo(52, y); c.lineTo(k % 2 === 0 ? w - 65 : w - 125, y); c.stroke();
    }
  });
  const group = new THREE.Group();
  const sheet = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.32, 0.008),
    [
      new THREE.MeshStandardMaterial({ color: '#E2E8F0' }),
      new THREE.MeshStandardMaterial({ color: '#E2E8F0' }),
      new THREE.MeshStandardMaterial({ color: '#E2E8F0' }),
      new THREE.MeshStandardMaterial({ color: '#E2E8F0' }),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.72 }),
      new THREE.MeshStandardMaterial({ color: '#F8FAFC', roughness: 0.8 }),
    ]
  );
  sheet.castShadow = true;
  group.add(sheet);
  return group;
}

export function makePhoneBezel3D() {
  const cv = document.createElement('canvas'); cv.width = 560; cv.height = 1040;
  const ctx = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;

  let lastKey = '';
  function setScreen(mode = 'record', opts = {}) {
    const hlP = Math.round((opts.highlightP || 0) * 20) / 20;
    const showReplies = opts.showReplies ? 1 : 0;
    const deletedDone = opts.deletedDone ? 1 : 0;
    const key = `${mode}|${hlP}|${showReplies}|${deletedDone}`;
    if (key === lastKey) return;
    lastKey = key;

    const W = 560, H = 1040;
    ctx.clearRect(0, 0, W, H);
    // Phone outer metallic dark chassis + visible thick bezel
    ctx.fillStyle = '#0F172A';
    roundRect(ctx, 0, 0, W, H, 54); ctx.fill();
    ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 10; ctx.stroke();

    // Inner display frame (visible bezels top/bottom/sides!)
    const sx = 24, sy = 76, sw = W - 48, sh = H - 152;
    ctx.save();
    roundRect(ctx, sx, sy, sw, sh, 28); ctx.clip();

    if (mode === 'record') {
      // Camera recording Salma warm living room view
      ctx.fillStyle = '#334155'; ctx.fillRect(sx, sy, sw, sh);
      ctx.fillStyle = '#FDE68A'; ctx.fillRect(sx + 60, sy + 140, sw - 120, sh - 340);
      // Simple silhouette preview of Salma on viewfinder
      ctx.fillStyle = '#1F3C88'; roundRect(ctx, W / 2 - 55, sy + 330, 110, 180, 18); ctx.fill();
      ctx.fillStyle = '#C99062'; ctx.beginPath(); ctx.arc(W / 2, sy + 275, 44, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1E2028'; ctx.beginPath(); ctx.arc(W / 2, sy + 266, 46, Math.PI, Math.PI * 2); ctx.fill();
      // Viewfinder brackets + REC indicator
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 4;
      ctx.strokeRect(sx + 48, sy + 120, sw - 96, sh - 290);
      ctx.fillStyle = '#EF4444'; ctx.beginPath(); ctx.arc(sx + 74, sy + 64, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFFFF'; ctx.font = '900 28px Montserrat, Arial, sans-serif'; ctx.textAlign = 'left';
      ctx.fillText('REC  00:04', sx + 100, sy + 74);
      // Record stop button bottom
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(W / 2, sy + sh - 74, 42, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#EF4444'; ctx.beginPath(); ctx.arc(W / 2, sy + sh - 74, 24, 0, Math.PI * 2); ctx.fill();
    } else if (mode === 'group_laugh' || mode === 'group_apology') {
      // Chat wallpaper
      ctx.fillStyle = '#EFEAE2'; ctx.fillRect(sx, sy, sw, sh);
      // Chat header "GRUP KELUARGA"
      ctx.fillStyle = '#075E54'; ctx.fillRect(sx, sy, sw, 108);
      ctx.fillStyle = '#FFFFFF'; ctx.font = '900 32px Montserrat, Arial Black, sans-serif'; ctx.textAlign = 'left';
      ctx.fillText('GRUP KELUARGA', sx + 74, sy + 64);
      ctx.fillStyle = '#A7F3D0'; ctx.font = '700 20px Montserrat, Arial, sans-serif';
      ctx.fillText('Ayah, Ibu, Rio, Salma', sx + 74, sy + 92);
      ctx.fillStyle = '#34D399'; ctx.beginPath(); ctx.arc(sx + 40, sy + 68, 22, 0, Math.PI * 2); ctx.fill();

      if (mode === 'group_laugh') {
        // Rio sent video clip bubble
        ctx.fillStyle = '#DCF8C6'; ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 2;
        roundRect(ctx, sx + 92, sy + 138, sw - 118, 200, 18); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#075E54'; ctx.font = '800 20px Montserrat, Arial, sans-serif';
        ctx.fillText('Rio', sx + 112, sy + 166);
        ctx.fillStyle = '#334155'; roundRect(ctx, sx + 110, sy + 180, sw - 156, 134, 12); ctx.fill();
        ctx.fillStyle = '#1F3C88'; roundRect(ctx, W / 2 + 20, sy + 228, 50, 74, 8); ctx.fill();
        ctx.fillStyle = '#C99062'; ctx.beginPath(); ctx.arc(W / 2 + 45, sy + 210, 18, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFFFFF'; ctx.beginPath();
        ctx.moveTo(W / 2 + 22, sy + 230); ctx.lineTo(W / 2 + 64, sy + 248); ctx.lineTo(W / 2 + 22, sy + 266); ctx.closePath(); ctx.fill();

        // Ibu bubble
        ctx.fillStyle = '#FFFFFF';
        roundRect(ctx, sx + 26, sy + 368, sw - 86, 118, 18); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#0F766E'; ctx.font = '800 22px Montserrat, Arial, sans-serif';
        ctx.fillText('Ibu', sx + 48, sy + 402);
        ctx.fillStyle = '#111827'; ctx.font = '800 29px Montserrat, Arial, sans-serif';
        ctx.fillText('HAHAHA LUCU BANGET', sx + 48, sy + 448);

        // Ayah bubble
        ctx.fillStyle = '#FFFFFF';
        roundRect(ctx, sx + 26, sy + 514, sw - 54, 152, 18); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#92400E'; ctx.font = '800 22px Montserrat, Arial, sans-serif';
        ctx.fillText('Ayah', sx + 48, sy + 548);
        ctx.fillStyle = '#111827'; ctx.font = '800 27px Montserrat, Arial, sans-serif';
        ctx.fillText('WKWKWK TERUSKAN', sx + 48, sy + 592);
        ctx.fillText('KE NENEK', sx + 48, sy + 630);
      } else {
        // Rio apology bubble + animated yellow highlighter underline on "TOLONG JANGAN DITERUSKAN"
        ctx.fillStyle = '#DCF8C6'; ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 2;
        roundRect(ctx, sx + 24, sy + 132, sw - 48, 224, 18); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#075E54'; ctx.font = '800 21px Montserrat, Arial, sans-serif';
        ctx.fillText('Rio', sx + 44, sy + 162);

        // Yellow highlighter stroke (spidol kuning 46.0-47.2s)
        if (hlP > 0.01) {
          ctx.fillStyle = 'rgba(250, 204, 21, 0.88)';
          const hw = (sw - 102) * Math.min(1, hlP);
          roundRect(ctx, sx + 42, sy + 220, hw, 42, 8); ctx.fill();
        }

        ctx.fillStyle = '#0F172A'; ctx.font = '800 23px Montserrat, Arial, sans-serif';
        ctx.fillText('VIDEO ITU SUDAH KAKAK HAPUS.', sx + 44, sy + 200);
        ctx.fillText('TOLONG JANGAN DITERUSKAN.', sx + 44, sy + 250);
        ctx.fillText('MAAF.', sx + 44, sy + 300);

        if (showReplies) {
          // Ibu reply
          ctx.fillStyle = '#FFFFFF';
          roundRect(ctx, sx + 24, sy + 382, sw - 90, 114, 18); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#0F766E'; ctx.font = '800 21px Montserrat, Arial, sans-serif';
          ctx.fillText('Ibu', sx + 44, sy + 414);
          ctx.fillStyle = '#111827'; ctx.font = '800 28px Montserrat, Arial, sans-serif';
          ctx.fillText('MAAF YA, SALMA', sx + 44, sy + 462);

          // Ayah reply
          ctx.fillStyle = '#FFFFFF';
          roundRect(ctx, sx + 24, sy + 522, sw - 64, 120, 18); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#92400E'; ctx.font = '800 21px Montserrat, Arial, sans-serif';
          ctx.fillText('Ayah', sx + 44, sy + 554);
          ctx.fillStyle = '#111827'; ctx.font = '800 27px Montserrat, Arial, sans-serif';
          ctx.fillText('BAPAK JUGA MINTA MAAF', sx + 44, sy + 602);
        }
      }
    } else if (mode === 'delete_confirm') {
      ctx.fillStyle = '#1E293B'; ctx.fillRect(sx, sy, sw, sh);
      // Dim gallery card behind dialog
      ctx.fillStyle = '#0F172A'; roundRect(ctx, sx + 30, sy + 80, sw - 60, sh - 220, 20); ctx.fill();
      if (!deletedDone) {
        // Modal dialog "HAPUS VIDEO?" + button "HAPUS"
        ctx.fillStyle = '#FFFFFF'; roundRect(ctx, sx + 44, sy + 260, sw - 88, 320, 26); ctx.fill();
        ctx.fillStyle = '#0F172A'; ctx.font = '900 38px Montserrat, Arial Black, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('HAPUS VIDEO?', W / 2, sy + 360);
        ctx.fillStyle = '#475569'; ctx.font = '700 22px Montserrat, Arial, sans-serif';
        ctx.fillText('Video ini akan dihapus permanen.', W / 2, sy + 412);
        // HAPUS button
        ctx.fillStyle = '#DC2626'; roundRect(ctx, W / 2 - 135, sy + 462, 270, 82, 20); ctx.fill();
        ctx.fillStyle = '#FFFFFF'; ctx.font = '900 32px Montserrat, Arial Black, sans-serif';
        ctx.fillText('HAPUS', W / 2, sy + 515);
      } else {
        ctx.fillStyle = '#ECFDF5'; roundRect(ctx, sx + 44, sy + 270, sw - 88, 300, 26); ctx.fill();
        ctx.strokeStyle = '#16A34A'; ctx.lineWidth = 8; ctx.stroke();
        ctx.fillStyle = '#16A34A'; ctx.beginPath(); ctx.arc(W / 2, sy + 356, 44, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 9;
        ctx.beginPath(); ctx.moveTo(W / 2 - 20, sy + 356); ctx.lineTo(W / 2 - 4, sy + 374); ctx.lineTo(W / 2 + 24, sy + 338); ctx.stroke();
        ctx.fillStyle = '#065F46'; ctx.font = '900 34px Montserrat, Arial Black, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('VIDEO TERHAPUS', W / 2, sy + 460);
      }
    } else if (mode === 'deleted_notice') {
      ctx.fillStyle = '#F8FAFC'; ctx.fillRect(sx, sy, sw, sh);
      ctx.fillStyle = '#ECFDF5'; roundRect(ctx, sx + 38, sy + 240, sw - 76, 360, 28); ctx.fill();
      ctx.strokeStyle = '#16A34A'; ctx.lineWidth = 8; ctx.stroke();
      ctx.fillStyle = '#16A34A'; ctx.beginPath(); ctx.arc(W / 2, sy + 340, 48, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.moveTo(W / 2 - 22, sy + 340); ctx.lineTo(W / 2 - 5, sy + 360); ctx.lineTo(W / 2 + 26, sy + 322); ctx.stroke();
      ctx.fillStyle = '#065F46'; ctx.font = '900 36px Montserrat, Arial Black, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('VIDEO TERHAPUS', W / 2, sy + 465);
    }
    ctx.restore();

    // Speaker slit + bottom nav pill on bezel
    ctx.fillStyle = '#334155';
    roundRect(ctx, W / 2 - 46, 34, 92, 10, 5); ctx.fill();
    roundRect(ctx, W / 2 - 64, H - 38, 128, 10, 5); ctx.fill();

    tex.needsUpdate = true;
  }

  setScreen('record');

  // Back-of-phone texture for facedown S8/S9/S10 ("HP telungkup di meja kopi")
  const { tex: backTex } = makeCanvasTex(320, 600, (c, w, h) => {
    c.fillStyle = '#1E293B'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#0F172A'; c.lineWidth = 14; c.strokeRect(7, 7, w - 14, h - 14);
    // Camera bump top-left
    c.fillStyle = '#0F172A'; roundRect(c, 28, 28, 92, 110, 22); c.fill();
    c.strokeStyle = '#475569'; c.lineWidth = 4; c.stroke();
    c.fillStyle = '#020617';
    c.beginPath(); c.arc(58, 60, 15, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(58, 104, 15, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#FDE68A';
    c.beginPath(); c.arc(96, 82, 7, 0, Math.PI * 2); c.fill();
  });

  const group = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.21, 0.012),
    [
      new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.4 }),
      new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.4 }),
      new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.4 }),
      new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.4 }),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.22, emissiveMap: tex, emissive: '#ffffff', emissiveIntensity: 0.35 }),
      new THREE.MeshStandardMaterial({ map: backTex, roughness: 0.35 }),
    ]
  );
  body.castShadow = true;
  group.add(body);
  return { group, setScreen };
}
