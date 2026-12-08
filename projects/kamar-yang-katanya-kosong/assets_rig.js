import * as THREE from '/node_modules/three/build/three.module.js';

// ============================================================================
// LOCKED CANONICAL MODEL SHEET MODULE — "Kamar Yang Katanya Kosong"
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

// ---------- SHARED FACE & EXPRESSION RENDERER (6 expressions, ZERO mouth animation!) ----------
// charId: 'nisa' | 'ibu'
// expr: 'netral' | 'senyum_tipis' | 'kaget' | 'sedih' | 'menangis' | 'lega'
// G14: Ibu NEVER looks angry/malicious — worried/soft brows only!
export function drawCharacterHead(ctx, charId, opts = {}) {
  const { expr = 'netral', tears = 0, view = 'front', lookX = 0 } = opts;
  ctx.clearRect(0, 0, 384, 384);
  const cx = 192, cy = 216, r = 82;
  const skin = '#C99062';
  const outline = '#1A1A1A';
  const fShift = view === 'side' ? 36 : (view === 'three_quarter' ? 18 : lookX * 7);

  // Back hair ponytail for Nisa OR outer hijab silhouette for Ibu
  if (charId === 'nisa') {
    const px = view === 'side' ? cx - 84 : (view === 'three_quarter' ? cx - 72 : cx - 64);
    ctx.fillStyle = '#1E2028'; ctx.strokeStyle = outline; ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(px + 12, cy - 16);
    ctx.quadraticCurveTo(px - 32, cy + 28, px - 12, cy + 88);
    ctx.quadraticCurveTo(px + 18, cy + 68, px + 22, cy + 4);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#4A6FA5'; // denim hair tie
    ctx.beginPath(); ctx.arc(px + 14, cy - 8, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else {
    // Maroon Hijab wrap ("hijab marun #7A2E3A") behind head & draping over shoulders
    ctx.fillStyle = '#7A2E3A'; ctx.strokeStyle = outline; ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(cx, cy - 4, r + 18, Math.PI * 0.92, Math.PI * 2.08);
    ctx.quadraticCurveTo(cx + r + 24, cy + 85, cx + r + 10, cy + 122);
    ctx.lineTo(cx - r - 10, cy + 122);
    ctx.quadraticCurveTo(cx - r - 24, cy + 85, cx - r - 18, cy + 10);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
  }

  if (view === 'back') {
    ctx.fillStyle = charId === 'ibu' ? '#7A2E3A' : '#1E2028';
    ctx.strokeStyle = outline; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(cx, cy, r + 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    return;
  }

  // Ears for Nisa (Ibu ears covered neatly by hijab!)
  if (charId === 'nisa') {
    ctx.fillStyle = skin; ctx.strokeStyle = outline; ctx.lineWidth = 8;
    if (view !== 'side') {
      ctx.beginPath(); ctx.arc(cx - r + 2, cy + 6, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx + r - 2, cy + 6, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(cx - 14, cy + 8, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  }

  // Face circle
  ctx.fillStyle = skin; ctx.strokeStyle = outline; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Warm cheek flush
  if (expr === 'menangis' || expr === 'lega' || expr === 'senyum_tipis') {
    ctx.fillStyle = 'rgba(235, 118, 118, 0.25)';
    if (view !== 'side') {
      ctx.beginPath(); ctx.ellipse(cx - 42 + fShift * 0.4, cy + 18, 15, 9, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.beginPath(); ctx.ellipse(cx + 42 + fShift * 0.4, cy + 18, 15, 9, 0, 0, Math.PI * 2); ctx.fill();
  }

  // Front hair / hijab inner frame
  if (charId === 'nisa') {
    ctx.fillStyle = '#1E2028'; ctx.strokeStyle = outline; ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(cx, cy - 14, r + 5, Math.PI * 1.0, Math.PI * 2.0);
    ctx.quadraticCurveTo(cx + 32, cy - 34, cx + fShift * 0.2, cy - 58);
    ctx.quadraticCurveTo(cx - 32, cy - 34, cx - r - 4, cy - 14);
    ctx.fill(); ctx.stroke();
  } else {
    // Maroon hijab top fold framing forehead
    ctx.fillStyle = '#7A2E3A'; ctx.strokeStyle = outline; ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(cx, cy - 6, r + 8, Math.PI * 1.04, Math.PI * 1.96);
    ctx.quadraticCurveTo(cx, cy - 42, cx - r - 6, cy - 6);
    ctx.fill(); ctx.stroke();
  }

  // Eyes & eyebrows (ZERO mouth animation!)
  const ey = cy - 2;
  const exL = view === 'side' ? cx + 25 : cx - 29 + fShift;
  const exR = view === 'side' ? cx + 25 : cx + 29 + fShift;
  const drawLeft = view !== 'side';

  ctx.strokeStyle = outline; ctx.fillStyle = outline; ctx.lineCap = 'round';
  const drawOneEye = (ex) => {
    if (expr === 'lega' || expr === 'senyum_tipis') {
      ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(ex, ey + 9, 14, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    } else if (expr === 'kaget') {
      ctx.fillStyle = '#FFFFFF'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(ex, ey, 15.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = outline;
      ctx.beginPath(); ctx.arc(ex + lookX * 2, ey, 6, 0, Math.PI * 2); ctx.fill();
    } else if (expr === 'menangis') {
      ctx.fillStyle = outline;
      ctx.beginPath(); ctx.arc(ex, ey + 2, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#E0F2FE';
      ctx.beginPath(); ctx.arc(ex - 3, ey - 1.5, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath(); ctx.ellipse(ex, ey + 12, 11.5, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = outline;
      ctx.beginPath(); ctx.arc(ex, ey, 9.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(ex - 2.6, ey - 2.6, 3.0, 0, Math.PI * 2); ctx.fill();
    }
  };
  if (drawLeft) drawOneEye(exL);
  drawOneEye(exR);

  // Ibu's thin reading glasses ("kacamata tipis")
  if (charId === 'ibu') {
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 4.2;
    if (drawLeft) {
      ctx.beginPath(); ctx.arc(exL, ey, 21, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(exL + 21, ey - 2); ctx.lineTo(exR - 21, ey - 2); ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(exR, ey, 21, 0, Math.PI * 2); ctx.stroke();
  }

  // Eyebrows (soft worried curve on Ibu/Nisa in sedih/kaget — never cruel villain slant!)
  ctx.strokeStyle = outline; ctx.lineWidth = 7.5;
  const by = ey - (charId === 'ibu' ? 27 : 22);
  ctx.beginPath();
  if (expr === 'sedih' || expr === 'menangis') {
    if (drawLeft) { ctx.moveTo(exL - 15, by + 6); ctx.lineTo(exL + 13, by - 7); }
    ctx.moveTo(exR - 13, by - 7); ctx.lineTo(exR + 15, by + 6);
  } else if (expr === 'kaget') {
    if (drawLeft) { ctx.moveTo(exL - 15, by - 10); ctx.quadraticCurveTo(exL, by - 17, exL + 15, by - 10); }
    ctx.moveTo(exR - 15, by - 10); ctx.quadraticCurveTo(exR, by - 17, exR + 15, by - 10);
  } else if (expr === 'lega' || expr === 'senyum_tipis') {
    if (drawLeft) { ctx.moveTo(exL - 14, by - 2); ctx.quadraticCurveTo(exL, by - 9, exL + 14, by - 2); }
    ctx.moveTo(exR - 14, by - 2); ctx.quadraticCurveTo(exR, by - 9, exR + 14, by - 2);
  } else {
    if (drawLeft) { ctx.moveTo(exL - 14, by); ctx.lineTo(exL + 14, by); }
    ctx.moveTo(exR - 14, by); ctx.lineTo(exR + 14, by);
  }
  ctx.stroke();

  // STATIC NEUTRAL CLOSED LINE MOUTH (NO MOUTH ANIMATION!)
  ctx.strokeStyle = outline; ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx - 12 + fShift * 0.6, cy + 40);
  ctx.lineTo(cx + 12 + fShift * 0.6, cy + 40);
  ctx.stroke();

  if (tears > 0.05 || expr === 'menangis') {
    const td = expr === 'menangis' ? Math.max(0.75, tears) : tears;
    ctx.fillStyle = '#60A5FA'; ctx.strokeStyle = '#1D4ED8'; ctx.lineWidth = 3;
    if (drawLeft) {
      ctx.beginPath(); ctx.ellipse(exL - 8, ey + 18 + td * 14, 5, 9, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.beginPath(); ctx.ellipse(exR + 8, ey + 18 + td * 14, 5, 9, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
}

// ---------- SHARED BODY RENDERERS ----------
export function drawNisaBody(ctx, w, h, opts = {}) {
  const { view = 'front', jacket = true, backpack = false } = opts;
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2, outline = '#1A1A1A';
  const hw = view === 'side' ? 72 : 104;

  // Gray backpack ("ransel abu") peeking cleanly at shoulders in S1-S3
  if (backpack) {
    ctx.fillStyle = '#64748B'; ctx.strokeStyle = outline; ctx.lineWidth = 10;
    roundRect(ctx, cx - hw * 1.15, h * 0.24, hw * 2.30, h * 0.34, 24);
    ctx.fill(); ctx.stroke();
  }

  // Denim jeans ("jins") + sneakers
  const legPos = view === 'side' ? [cx] : [cx - 40, cx + 40];
  legPos.forEach((lx) => {
    ctx.fillStyle = '#33527A'; ctx.strokeStyle = outline; ctx.lineWidth = 10;
    roundRect(ctx, lx - 22, h * 0.56, 44, h * 0.35, 12);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#F8FAFC';
    roundRect(ctx, lx - 27, h * 0.89, 54, 26, 11);
    ctx.fill(); ctx.stroke();
  });

  // White moon graphic tee ("kaus putih bergambar bulan")
  ctx.fillStyle = '#F8FAFC'; ctx.strokeStyle = outline; ctx.lineWidth = 10;
  roundRect(ctx, cx - hw * 0.82, h * 0.21, hw * 1.64, h * 0.39, 20);
  ctx.fill(); ctx.stroke();

  // Golden crescent moon emblem on chest
  ctx.fillStyle = '#FACC15'; ctx.strokeStyle = '#B45309'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(cx, h * 0.36, 20, Math.PI * 0.35, Math.PI * 1.65);
  ctx.arc(cx + 8, h * 0.36, 15, Math.PI * 1.55, Math.PI * 0.45, true);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Blue denim jacket outer panels ("jaket jeans biru #4A6FA5")
  if (jacket) {
    ctx.fillStyle = '#4A6FA5'; ctx.strokeStyle = outline; ctx.lineWidth = 10.5;
    roundRect(ctx, cx - hw * 0.98, h * 0.22, hw * 0.62, h * 0.39, 16);
    ctx.fill(); ctx.stroke();
    roundRect(ctx, cx + hw * 0.36, h * 0.22, hw * 0.62, h * 0.39, 16);
    ctx.fill(); ctx.stroke();
    if (view === 'back') {
      roundRect(ctx, cx - hw * 0.98, h * 0.22, hw * 1.96, h * 0.39, 16);
      ctx.fill(); ctx.stroke();
    }
  }

  // Backpack straps
  if (backpack) {
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 14;
    ctx.beginPath(); ctx.moveTo(cx - 56, h * 0.22); ctx.lineTo(cx - 48, h * 0.56); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 56, h * 0.22); ctx.lineTo(cx + 48, h * 0.56); ctx.stroke();
  }
}

export function drawIbuBody(ctx, w, h, opts = {}) {
  const { view = 'front' } = opts;
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2, outline = '#1A1A1A';
  const hw = view === 'side' ? 84 : 126;

  // Slippers
  const legPos = view === 'side' ? [cx] : [cx - 42, cx + 42];
  legPos.forEach((lx) => {
    ctx.fillStyle = '#5C3D24'; ctx.strokeStyle = outline; ctx.lineWidth = 10;
    roundRect(ctx, lx - 26, h * 0.88, 52, 24, 10);
    ctx.fill(); ctx.stroke();
  });

  // Brown batik daster ("daster batik cokelat #8B5E3C")
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - hw * 0.80, h * 0.23);
  ctx.lineTo(cx + hw * 0.80, h * 0.23);
  ctx.quadraticCurveTo(cx + hw * 1.12, h * 0.60, cx + hw * 1.02, h * 0.90);
  ctx.lineTo(cx - hw * 1.02, h * 0.90);
  ctx.quadraticCurveTo(cx - hw * 1.12, h * 0.60, cx - hw * 0.80, h * 0.23);
  ctx.closePath();
  ctx.fillStyle = '#8B5E3C'; ctx.fill();
  ctx.save(); ctx.clip();
  // Subtle cream/gold batik diamond pattern
  ctx.strokeStyle = '#D9B99B'; ctx.lineWidth = 4;
  for (let fx = cx - 120; fx <= cx + 120; fx += 44) {
    for (let fy = h * 0.30; fy <= h * 0.86; fy += 48) {
      ctx.beginPath();
      ctx.moveTo(fx, fy - 12); ctx.lineTo(fx + 12, fy); ctx.lineTo(fx, fy + 12); ctx.lineTo(fx - 12, fy); ctx.closePath();
      ctx.stroke();
    }
  }
  ctx.restore();
  ctx.strokeStyle = outline; ctx.lineWidth = 11; ctx.stroke();
  ctx.restore();

  // Maroon hijab drape over chest + yellow measuring tape around neck ("pita ukur kuning di leher")
  ctx.fillStyle = '#7A2E3A'; ctx.strokeStyle = outline; ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(cx - 88, h * 0.18);
  ctx.quadraticCurveTo(cx, h * 0.36, cx + 88, h * 0.18);
  ctx.lineTo(cx + 70, h * 0.36);
  ctx.quadraticCurveTo(cx, h * 0.44, cx - 70, h * 0.36);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  // Yellow measuring tape draping down chest with black tick marks!
  ctx.strokeStyle = outline; ctx.lineWidth = 22; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx - 32, h * 0.22); ctx.lineTo(cx - 26, h * 0.56); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 32, h * 0.22); ctx.lineTo(cx + 26, h * 0.56); ctx.stroke();
  ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 14;
  ctx.beginPath(); ctx.moveTo(cx - 32, h * 0.22); ctx.lineTo(cx - 26, h * 0.56); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 32, h * 0.22); ctx.lineTo(cx + 26, h * 0.56); ctx.stroke();
  ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 3;
  for (let ty = h * 0.26; ty <= h * 0.53; ty += 16) {
    ctx.beginPath(); ctx.moveTo(cx - 32, ty); ctx.lineTo(cx - 23, ty); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 23, ty); ctx.lineTo(cx + 32, ty); ctx.stroke();
  }
}

// ---------- 3D CHARACTER RIG FACTORY ----------
export function createCharacter(charId) {
  const heights = { nisa: 1.62, ibu: 1.56 };
  const widths  = { nisa: 0.90, ibu: 1.06 };
  const h = heights[charId];
  const wScale = widths[charId];
  const skin = '#C99062';
  const root = new THREE.Group();

  const bodyCv = document.createElement('canvas'); bodyCv.width = 512; bodyCv.height = 768;
  const bodyCtx = bodyCv.getContext('2d');
  const bodyTex = new THREE.CanvasTexture(bodyCv); bodyTex.colorSpace = THREE.SRGBColorSpace;
  let lastBodyKey = '';
  function setBody(opts = {}) {
    const key = JSON.stringify(opts);
    if (key === lastBodyKey) return;
    lastBodyKey = key;
    if (charId === 'nisa') drawNisaBody(bodyCtx, 512, 768, opts);
    else drawIbuBody(bodyCtx, 512, 768, opts);
    bodyTex.needsUpdate = true;
  }
  setBody({});

  const emissiveCol = charId === 'nisa' ? '#1f324d' : '#4a1d24';
  const bodyMat = new THREE.MeshStandardMaterial({
    map: bodyTex, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide,
    roughness: 0.78, emissive: new THREE.Color(emissiveCol), emissiveIntensity: 0.24,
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
    roughness: 0.72, emissiveMap: headTex, emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0.42,
  });
  const headMesh = new THREE.Mesh(new THREE.PlaneGeometry(h * 0.45, h * 0.45), headMat);
  headMesh.position.y = h * 0.14; headMesh.castShadow = true;
  headPivot.add(headMesh);
  root.add(headPivot);

  function makeArm(side) {
    const piv = new THREE.Group();
    piv.position.set(side * h * 0.165 * wScale, h * 0.78, 0.065);
    const armCv = document.createElement('canvas'); armCv.width = 180; armCv.height = 420;
    const armCtx = armCv.getContext('2d');
    const armTex = new THREE.CanvasTexture(armCv); armTex.colorSpace = THREE.SRGBColorSpace;
    const sleeveCol = charId === 'nisa' ? '#4A6FA5' : '#8B5E3C';
    armCtx.lineCap = 'round';
    if (charId === 'nisa') {
      armCtx.strokeStyle = '#1A1A1A'; armCtx.lineWidth = 44;
      armCtx.beginPath(); armCtx.moveTo(90, 46); armCtx.lineTo(90, 315); armCtx.stroke();
      armCtx.strokeStyle = sleeveCol; armCtx.lineWidth = 28;
      armCtx.beginPath(); armCtx.moveTo(90, 46); armCtx.lineTo(90, 315); armCtx.stroke();
    } else {
      armCtx.strokeStyle = '#1A1A1A'; armCtx.lineWidth = 40;
      armCtx.beginPath(); armCtx.moveTo(90, 145); armCtx.lineTo(90, 315); armCtx.stroke();
      armCtx.strokeStyle = skin; armCtx.lineWidth = 24;
      armCtx.beginPath(); armCtx.moveTo(90, 145); armCtx.lineTo(90, 315); armCtx.stroke();
      armCtx.strokeStyle = '#1A1A1A'; armCtx.lineWidth = 48;
      armCtx.beginPath(); armCtx.moveTo(90, 46); armCtx.lineTo(90, 165); armCtx.stroke();
      armCtx.strokeStyle = sleeveCol; armCtx.lineWidth = 32;
      armCtx.beginPath(); armCtx.moveTo(90, 46); armCtx.lineTo(90, 165); armCtx.stroke();
      // Wrist pin cushion ("bantalan jarum di pergelangan") on Ibu's right wrist (side === 1)
      if (side === 1) {
        armCtx.fillStyle = '#DC2626'; armCtx.strokeStyle = '#1A1A1A'; armCtx.lineWidth = 5;
        armCtx.beginPath(); armCtx.arc(90, 295, 17, 0, Math.PI * 2); armCtx.fill(); armCtx.stroke();
        armCtx.strokeStyle = '#E2E8F0'; armCtx.lineWidth = 3;
        armCtx.beginPath(); armCtx.moveTo(76, 282); armCtx.lineTo(84, 292); armCtx.stroke();
        armCtx.beginPath(); armCtx.moveTo(104, 282); armCtx.lineTo(96, 292); armCtx.stroke();
      }
    }
    drawFiveFingerHand(armCtx, 90, 342, skin, 1.05, side, true);
    armTex.needsUpdate = true;

    const mat = new THREE.MeshStandardMaterial({
      map: armTex, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.8,
      emissive: new THREE.Color('#252d38'), emissiveIntensity: 0.24,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(h * 0.21, h * 0.46), mat);
    mesh.position.y = -h * 0.17; mesh.castShadow = true;
    piv.add(mesh);
    return piv;
  }
  const armL = makeArm(-1);
  const armR = makeArm(1);
  root.add(armL, armR);

  const bubbleAnchor = new THREE.Object3D();
  bubbleAnchor.position.set(0, h * 1.24, 0.08);
  root.add(bubbleAnchor);

  return { root, bodyMesh, headPivot, headMesh, armL, armR, bubbleAnchor, setFace, setBody, height: h };
}

// ============================================================================
// LOCKED CANONICAL 3D PROPS ("Kamar Yang Katanya Kosong")
// ============================================================================

// 1. Koper Merah Nisa (#C0392B) dengan roda & pegangan tarik
export function makeRedSuitcase3D() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.58, 0.24),
    new THREE.MeshStandardMaterial({ color: '#C0392B', roughness: 0.38 })
  );
  body.position.y = 0.34; body.castShadow = true;
  const strap = new THREE.Mesh(
    new THREE.BoxGeometry(0.43, 0.06, 0.25),
    new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.5 })
  );
  strap.position.y = 0.34;
  const handle = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.24, 0.04),
    new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.3, metalness: 0.5 })
  );
  handle.position.y = 0.72;
  g.add(body, strap, handle);
  for (const wx of [-0.14, 0.14]) {
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.05, 12), new THREE.MeshStandardMaterial({ color: '#0F172A' }));
    wh.rotation.z = Math.PI / 2; wh.position.set(wx, 0.04, 0); g.add(wh);
  }
  return g;
}

// 2. Mesin Jahit Hitam-Emas di Meja Kayu + Tutup Keras
export function makeSewingMachine3D() {
  const g = new THREE.Group();
  const blackMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.25, metalness: 0.65 });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#FACC15', roughness: 0.28, metalness: 0.7 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.06, 0.28), blackMat);
  base.position.y = 0.03; base.castShadow = true;
  const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.24, 0.14), blackMat);
  pillar.position.set(0.18, 0.16, 0);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.09, 0.12), blackMat);
  arm.position.set(0.02, 0.27, 0);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.15, 0.11), blackMat);
  head.position.set(-0.16, 0.22, 0);
  const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 18), goldMat);
  wheel.rotation.z = Math.PI / 2; wheel.position.set(0.28, 0.24, 0);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.02, 0.13), goldMat);
  trim.position.set(0.02, 0.27, 0);

  // Hinged Hard Cover (closed gently in S3!)
  const cover = new THREE.Mesh(
    new THREE.BoxGeometry(0.60, 0.36, 0.32),
    new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.45 })
  );
  cover.position.set(0, 0.18, 0); cover.visible = false;

  g.add(base, pillar, arm, head, wheel, trim, cover);
  return { group: g, cover };
}

// 3. Manekin Putih Tanpa Wajah + Baju Setengah Jadi + Kertas Datar "UNTUK NISA - TAHUN BARU"
export function makeMannequin3D() {
  const g = new THREE.Group();
  const standMat = new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.4, metalness: 0.5 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: '#F8FAFC', roughness: 0.5 });

  const standBase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.04, 18), standMat);
  standBase.position.y = 0.02;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.90, 12), standMat);
  pole.position.y = 0.45;
  // Faceless white torso + featureless white neck cap (NO face!)
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.58, 18), whiteMat);
  torso.position.y = 1.12; torso.castShadow = true;
  const neckCap = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.12, 14), whiteMat);
  neckCap.position.y = 1.46;

  // Half-finished lavender/coral dress pinned on torso
  const dress = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.24, 0.44, 18),
    new THREE.MeshStandardMaterial({ color: '#F472B6', roughness: 0.72 })
  );
  dress.position.y = 1.06;

  // Flat, uncreased paper tag ("UNTUK NISA - TAHUN BARU") on front of garment!
  const tagTex = makeCanvasTex(720, 420, (ctx, w, h) => {
    ctx.fillStyle = '#FFFBEB'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#B45309'; ctx.lineWidth = 10; ctx.strokeRect(6, 6, w - 12, h - 12);
    ctx.fillStyle = '#0F172A'; ctx.textAlign = 'center';
    ctx.font = '900 74px Montserrat, Arial Black, sans-serif';
    ctx.fillText('UNTUK NISA', w / 2, 195);
    ctx.font = '800 54px Montserrat, Arial Black, sans-serif';
    ctx.fillText('TAHUN BARU', w / 2, 290);
  }).tex;
  const tagMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.40, 0.23, 0.014),
    new THREE.MeshStandardMaterial({ map: tagTex, roughness: 0.65 })
  );
  tagMesh.position.set(0, 1.10, 0.22);

  const hlCv = document.createElement('canvas'); hlCv.width = 720; hlCv.height = 420;
  const hlCtx = hlCv.getContext('2d');
  const hlTex = new THREE.CanvasTexture(hlCv); hlTex.colorSpace = THREE.SRGBColorSpace;
  function updateTagCircle(prog) {
    hlCtx.clearRect(0, 0, 720, 420);
    if (prog <= 0.01) { hlTex.needsUpdate = true; return; }
    hlCtx.strokeStyle = 'rgba(234, 179, 8, 0.96)';
    hlCtx.lineWidth = 22; hlCtx.lineCap = 'round';
    hlCtx.beginPath();
    // Circles "NISA" cleanly on "UNTUK NISA"
    hlCtx.ellipse(516, 172, 120, 54, -0.02, -Math.PI * 0.85, -Math.PI * 0.85 + Math.PI * 2.08 * Math.min(1, prog));
    hlCtx.stroke(); hlTex.needsUpdate = true;
  }
  const hlPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.40, 0.23),
    new THREE.MeshBasicMaterial({ map: hlTex, transparent: true, depthWrite: false })
  );
  hlPlane.position.set(0, 1.10, 0.232);

  g.add(standBase, pole, torso, neckCap, dress, tagMesh, hlPlane);
  return { group: g, tagMesh, updateTagCircle };
}

// 4. Kardus Cokelat "BARANG NISA - JANGAN DIBUANG" + Isi (Piala, Boneka Kelinci, Buku Harian Bergembok)
export function makeMemoryBox3D() {
  const g = new THREE.Group();
  const cardMat = new THREE.MeshStandardMaterial({ color: '#B48454', roughness: 0.85 });

  const boxTex = makeCanvasTex(760, 420, (ctx, w, h) => {
    ctx.fillStyle = '#C49566'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#FFFBEB'; roundRect(ctx, 36, 48, w - 72, h - 96, 18); ctx.fill();
    ctx.strokeStyle = '#1A1A1A'; ctx.lineWidth = 8; ctx.stroke();
    ctx.fillStyle = '#111827'; ctx.textAlign = 'center';
    ctx.font = '900 62px Montserrat, Arial Black, sans-serif';
    ctx.fillText('BARANG NISA -', w / 2, 180);
    ctx.font = '900 58px Montserrat, Arial Black, sans-serif';
    ctx.fillText('JANGAN DIBUANG', w / 2, 276);
  }).tex;

  const base = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.36, 0.46),
    [cardMat, cardMat, cardMat, cardMat, new THREE.MeshStandardMaterial({ map: boxTex, roughness: 0.8 }), cardMat]
  );
  base.position.y = 0.18; base.castShadow = true;

  // Open flaps + contents inside
  const flapL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.02, 0.44), cardMat);
  flapL.position.set(-0.42, 0.42, 0); flapL.rotation.z = 0.55;
  const flapR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.02, 0.44), cardMat);
  flapR.position.set(0.42, 0.42, 0); flapR.rotation.z = -0.55;

  // Small gold trophy
  const trophy = new THREE.Group();
  const tCup = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.02, 0.14, 14), new THREE.MeshStandardMaterial({ color: '#FACC15', metalness: 0.7, roughness: 0.25 }));
  tCup.position.y = 0.09;
  const tBase = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.08), new THREE.MeshStandardMaterial({ color: '#475569' }));
  trophy.add(tCup, tBase); trophy.position.set(-0.18, 0.36, 0);

  // Cute white bunny plush
  const bunny = new THREE.Group();
  const bBody = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 12), new THREE.MeshStandardMaterial({ color: '#F8FAFC', roughness: 0.9 }));
  const ear1 = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.14, 8), new THREE.MeshStandardMaterial({ color: '#FBCFE8' }));
  ear1.position.set(-0.03, 0.12, 0); ear1.rotation.z = 0.18;
  const ear2 = ear1.clone(); ear2.position.set(0.03, 0.12, 0); ear2.rotation.z = -0.18;
  bunny.add(bBody, ear1, ear2); bunny.position.set(0.02, 0.38, 0.02);

  // Padlocked diary
  const diary = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.20, 0.05), new THREE.MeshStandardMaterial({ color: '#EC4899', roughness: 0.6 }));
  diary.position.set(0.20, 0.40, 0); diary.rotation.set(0.2, 0, -0.2);
  const lock = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 0.02), new THREE.MeshStandardMaterial({ color: '#FACC15', metalness: 0.7 }));
  lock.position.set(0.18, 0.40, 0.035);

  const hlCv = document.createElement('canvas'); hlCv.width = 760; hlCv.height = 420;
  const hlCtx = hlCv.getContext('2d');
  const hlTex = new THREE.CanvasTexture(hlCv); hlTex.colorSpace = THREE.SRGBColorSpace;
  function updateBoxCircle(prog) {
    hlCtx.clearRect(0, 0, 760, 420);
    if (prog <= 0.01) { hlTex.needsUpdate = true; return; }
    hlCtx.strokeStyle = 'rgba(234, 179, 8, 0.96)';
    hlCtx.lineWidth = 22; hlCtx.lineCap = 'round';
    hlCtx.beginPath();
    hlCtx.ellipse(380, 258, 336, 58, -0.01, -Math.PI * 0.85, -Math.PI * 0.85 + Math.PI * 2.08 * Math.min(1, prog));
    hlCtx.stroke(); hlTex.needsUpdate = true;
  }
  const hlPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.68, 0.36),
    new THREE.MeshBasicMaterial({ map: hlTex, transparent: true, depthWrite: false })
  );
  hlPlane.position.set(0, 0.18, 0.236);

  g.add(base, flapL, flapR, trophy, bunny, diary, lock, hlPlane);
  return { group: g, bunny, updateBoxCircle };
}

// 5. Lemari Kayu Berlaci + Laci Paling Bawah "LACI NISA"
export function makeCabinetDrawer3D() {
  const g = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: '#784826', roughness: 0.72 });
  const frontMat = new THREE.MeshStandardMaterial({ color: '#925d36', roughness: 0.68 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(1.10, 1.55, 0.56), woodMat);
  body.position.y = 0.775; body.castShadow = true; body.receiveShadow = true;

  // Upper 2 drawer panels
  for (const dy of [1.22, 0.78]) {
    const dp = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.34, 0.04), frontMat);
    dp.position.set(0, dy, 0.28); g.add(dp);
  }

  // Pullable bottom drawer with "LACI NISA" crisp paper label!
  const bottomDrawer = new THREE.Group();
  bottomDrawer.position.set(0, 0.30, 0.28);
  const dBox = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.38, 0.42), frontMat);
  dBox.position.z = -0.18;

  const labelTex = makeCanvasTex(640, 240, (ctx, w, h) => {
    ctx.fillStyle = '#FFFBEB'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#1A1A1A'; ctx.lineWidth = 10; ctx.strokeRect(6, 6, w - 12, h - 12);
    ctx.fillStyle = '#111827'; ctx.textAlign = 'center';
    ctx.font = '900 92px Montserrat, Arial Black, sans-serif';
    ctx.fillText('LACI NISA', w / 2, 154);
  }).tex;
  const labelMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.76, 0.28),
    new THREE.MeshBasicMaterial({ map: labelTex })
  );
  labelMesh.position.set(0, 0, 0.036);

  const hlCv = document.createElement('canvas'); hlCv.width = 640; hlCv.height = 240;
  const hlCtx = hlCv.getContext('2d');
  const hlTex = new THREE.CanvasTexture(hlCv); hlTex.colorSpace = THREE.SRGBColorSpace;
  function updateDrawerCircle(prog) {
    hlCtx.clearRect(0, 0, 640, 240);
    if (prog <= 0.01) { hlTex.needsUpdate = true; return; }
    hlCtx.strokeStyle = 'rgba(234, 179, 8, 0.96)';
    hlCtx.lineWidth = 20; hlCtx.lineCap = 'round';
    hlCtx.beginPath();
    hlCtx.ellipse(320, 120, 275, 76, -0.01, -Math.PI * 0.85, -Math.PI * 0.85 + Math.PI * 2.08 * Math.min(1, prog));
    hlCtx.stroke(); hlTex.needsUpdate = true;
  }
  const hlPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.76, 0.28),
    new THREE.MeshBasicMaterial({ map: hlTex, transparent: true, depthWrite: false })
  );
  hlPlane.position.set(0, 0, 0.042);

  // Folded cozy pajamas + blanket inside drawer!
  const pajama = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.28), new THREE.MeshStandardMaterial({ color: '#93C5FD', roughness: 0.85 }));
  pajama.position.set(-0.22, 0.12, -0.14);
  const blanket = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 0.28), new THREE.MeshStandardMaterial({ color: '#FCA5A5', roughness: 0.88 }));
  blanket.position.set(0.22, 0.12, -0.14);

  bottomDrawer.add(dBox, labelMesh, hlPlane, pajama, blanket);
  g.add(body, bottomDrawer);
  return { group: g, bottomDrawer, updateDrawerCircle };
}

// 6. Gulungan Kain Warna-Warni + Spidol Kuning
export function makeFabricRolls3D() {
  const g = new THREE.Group();
  const rack = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.35, 0.35), new THREE.MeshStandardMaterial({ color: '#6D4C3D', roughness: 0.8 }));
  rack.position.y = 0.675;
  const cols = ['#F472B6', '#38BDF8', '#FACC15', '#34D399', '#A78BFA'];
  cols.forEach((c, i) => {
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.28, 12), new THREE.MeshStandardMaterial({ color: c, roughness: 0.75 }));
    roll.rotation.x = Math.PI / 2;
    roll.position.set(-0.36 + i * 0.18, 1.05 - (i % 2) * 0.36, 0.14);
    g.add(roll);
  });
  g.add(rack);
  return g;
}

export function makeYellowMarker3D() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.038, 0.42, 14), new THREE.MeshStandardMaterial({ color: '#FACC15', roughness: 0.35 }));
  body.position.y = 0.26;
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.036, 0.06, 14), new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.4 }));
  collar.position.y = 0.04;
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.06, 10), new THREE.MeshBasicMaterial({ color: '#FEF08A' }));
  tip.rotation.x = Math.PI; tip.position.y = -0.005;
  g.add(body, collar, tip);
  g.rotation.set(0.55, 0, -0.35);
  return g;
}
