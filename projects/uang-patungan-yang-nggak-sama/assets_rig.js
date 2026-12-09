import * as THREE from '/node_modules/three/build/three.module.js';

// ============================================================================
// LOCKED CANONICAL MODEL SHEET MODULE — "Uang Patungan yang Nggak Sama" (MODUL 8)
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

const SKIN_MAP = {
  bagas: '#C68B59',
  ayu:   '#C99062',
  tara:  '#C99062',
  ibu:   '#C68B59',
};

// ---------- SHARED FACE & EXPRESSION RENDERER (6 expressions, ZERO mouth animation!) ----------
// charId: 'bagas' | 'ayu' | 'tara' | 'ibu'
export function drawCharacterHead(ctx, charId, opts = {}) {
  const { expr = 'netral', tears = 0, view = 'front', lookX = 0, flour = false } = opts;
  ctx.clearRect(0, 0, 384, 384);
  const cx = 192, cy = 216, r = charId === 'tara' ? 80 : 82;
  const skin = SKIN_MAP[charId];
  const outline = '#1A1A1A';
  const fShift = view === 'side' ? 34 : (view === 'three_quarter' ? 18 : lookX * 7);

  // Hijab drape (Ayu) or hair bun (Ibu) or short hair back (Tara)
  if (charId === 'ayu') {
    // Cream pastel hijab #E6D5B8
    ctx.fillStyle = '#E6D5B8'; ctx.strokeStyle = outline; ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(cx, cy - 4, r + 18, Math.PI * 0.92, Math.PI * 2.08);
    ctx.quadraticCurveTo(cx + r + 24, cy + 85, cx + r + 10, cy + 124);
    ctx.lineTo(cx - r - 10, cy + 124);
    ctx.quadraticCurveTo(cx - r - 24, cy + 85, cx - r - 18, cy + 10);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
  } else if (charId === 'ibu') {
    // Hair bun ("rambut disanggul")
    ctx.fillStyle = '#23262E'; ctx.strokeStyle = outline; ctx.lineWidth = 9;
    const bx = view === 'side' ? cx - 84 : cx;
    const by = view === 'side' ? cy - 22 : cy - 88;
    ctx.beginPath(); ctx.arc(bx, by, 32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }

  if (view === 'back') {
    ctx.fillStyle = charId === 'ayu' ? '#E6D5B8' : '#1E2028';
    ctx.strokeStyle = outline; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(cx, cy, r + 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    return;
  }

  // Ears (covered for Ayu)
  if (charId !== 'ayu') {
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
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();

  // Warm flush
  if (expr === 'menangis' || expr === 'lega' || expr === 'senyum_tipis') {
    ctx.fillStyle = 'rgba(235, 118, 118, 0.22)';
    if (view !== 'side') {
      ctx.beginPath(); ctx.ellipse(cx - 42 + fShift * 0.4, cy + 18, 15, 9, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.beginPath(); ctx.ellipse(cx + 42 + fShift * 0.4, cy + 18, 15, 9, 0, 0, Math.PI * 2); ctx.fill();
  }

  // Cute white flour smudge on Tara's cheek in kitchen S3-S6 ("tepung di pipi")
  if (charId === 'tara' && flour) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath(); ctx.ellipse(cx + 46 + fShift * 0.4, cy + 18, 14, 8, -0.25, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 34 + fShift * 0.4, cy + 28, 5, 0, Math.PI * 2); ctx.fill();
  }

  // Top Hair / Hijab Top
  ctx.strokeStyle = outline; ctx.lineWidth = 9;
  if (charId === 'ayu') {
    ctx.fillStyle = '#E6D5B8';
    ctx.beginPath();
    ctx.arc(cx, cy - 6, r + 8, Math.PI * 1.04, Math.PI * 1.96);
    ctx.quadraticCurveTo(cx, cy - 42, cx - r - 6, cy - 6);
    ctx.fill(); ctx.stroke();
  } else if (charId === 'tara') {
    // Short bob hair with bangs ("rambut pendek berponi")
    ctx.fillStyle = '#1E2028';
    ctx.beginPath();
    ctx.arc(cx, cy - 10, r + 7, Math.PI * 0.96, Math.PI * 2.04);
    ctx.lineTo(cx + r - 8, cy - 26);
    // Clean straight bangs clear above eyebrows!
    ctx.lineTo(cx + 26, cy - 38); ctx.lineTo(cx, cy - 28); ctx.lineTo(cx - 28, cy - 38);
    ctx.lineTo(cx - r + 8, cy - 26);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else {
    // Bagas short hair & Ibu front bun hair
    ctx.fillStyle = '#1E2028';
    ctx.beginPath();
    ctx.arc(cx, cy - 12, r + 4, Math.PI * 1.04, Math.PI * 1.96);
    ctx.quadraticCurveTo(cx, cy - 42, cx - r - 2, cy - 12);
    ctx.fill(); ctx.stroke();
  }

  // Eyes & eyebrows (ZERO mouth animation!)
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
      ctx.beginPath(); ctx.arc(ex, ey, 15.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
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

  // Glasses for Ibu ("kacamata")
  if (charId === 'ibu') {
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 4.6;
    if (drawLeft) {
      ctx.beginPath(); ctx.arc(exL, ey, 22, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(exL + 22, ey - 2); ctx.lineTo(exR - 22, ey - 2); ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(exR, ey, 22, 0, Math.PI * 2); ctx.stroke();
  }

  // Eyebrows
  ctx.strokeStyle = outline; ctx.lineWidth = 7.5;
  const by = ey - (charId === 'ibu' ? 28 : 22);
  ctx.beginPath();
  if (expr === 'sedih' || expr === 'menangis') {
    if (drawLeft) { ctx.moveTo(exL - 15, by + 5); ctx.lineTo(exL + 13, by - 5); }
    ctx.moveTo(exR - 13, by - 5); ctx.lineTo(exR + 15, by + 5);
  } else if (expr === 'kaget') {
    if (drawLeft) { ctx.moveTo(exL - 15, by - 9); ctx.quadraticCurveTo(exL, by - 16, exL + 15, by - 9); }
    ctx.moveTo(exR - 15, by - 9); ctx.quadraticCurveTo(exR, by - 16, exR + 15, by - 9);
  } else if (expr === 'tegas') {
    // Focused calculating furrowed brows for Bagas (non-evil G14!)
    if (drawLeft) { ctx.moveTo(exL - 14, by - 4); ctx.lineTo(exL + 14, by + 4); }
    ctx.moveTo(exR - 14, by + 4); ctx.lineTo(exR + 14, by - 4);
  } else if (expr === 'lega' || expr === 'senyum_tipis') {
    if (drawLeft) { ctx.moveTo(exL - 14, by - 2); ctx.quadraticCurveTo(exL, by - 8, exL + 14, by - 2); }
    ctx.moveTo(exR - 14, by - 2); ctx.quadraticCurveTo(exR, by - 8, exR + 14, by - 2);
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
}

// ---------- SHARED BODY RENDERERS ----------
export function drawBagasBody(ctx, w, h, opts = {}) {
  const { view = 'front', bag = false } = opts;
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2, outline = '#1A1A1A';
  const hw = view === 'side' ? 76 : 106;

  const legPos = view === 'side' ? [cx] : [cx - 40, cx + 40];
  legPos.forEach((lx) => {
    ctx.fillStyle = '#1E293B'; ctx.strokeStyle = outline; ctx.lineWidth = 10;
    roundRect(ctx, lx - 24, h * 0.56, 48, h * 0.34, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0F172A';
    roundRect(ctx, lx - 27, h * 0.89, 54, 24, 10); ctx.fill(); ctx.stroke();
  });

  // Blue plaid shirt #2E5AA8 ("kemeja kotak-kotak biru #2E5AA8")
  ctx.save();
  roundRect(ctx, cx - hw * 0.90, h * 0.22, hw * 1.80, h * 0.36, 18);
  ctx.fillStyle = '#2E5AA8'; ctx.fill();
  ctx.strokeStyle = outline; ctx.lineWidth = 10.5; ctx.stroke();
  ctx.save(); ctx.clip();
  ctx.strokeStyle = '#1D3E78'; ctx.lineWidth = 8;
  for (let gx = cx - 120; gx <= cx + 120; gx += 32) { ctx.beginPath(); ctx.moveTo(gx, h * 0.20); ctx.lineTo(gx, h * 0.60); ctx.stroke(); }
  for (let gy = h * 0.22; gy <= h * 0.60; gy += 32) { ctx.beginPath(); ctx.moveTo(cx - 120, gy); ctx.lineTo(cx + 120, gy); ctx.stroke(); }
  ctx.restore();
  ctx.restore();

  // Gray laptop bag strap & bag at hip when returning late S3/S5/S6 ("tas laptop abu")
  if (bag) {
    ctx.strokeStyle = '#64748B'; ctx.lineWidth = 12;
    ctx.beginPath(); ctx.moveTo(cx - hw * 0.65, h * 0.22); ctx.lineTo(cx + hw * 0.72, h * 0.54); ctx.stroke();
    ctx.fillStyle = '#94A3B8'; ctx.strokeStyle = outline; ctx.lineWidth = 9;
    roundRect(ctx, cx + hw * 0.44, h * 0.48, 86, 108, 12); ctx.fill(); ctx.stroke();
  }
}

export function drawAyuBody(ctx, w, h, opts = {}) {
  const { view = 'front' } = opts;
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2, outline = '#1A1A1A';
  const hw = view === 'side' ? 74 : 102;

  const legPos = view === 'side' ? [cx] : [cx - 34, cx + 34];
  legPos.forEach((lx) => {
    ctx.fillStyle = '#334155'; ctx.strokeStyle = outline; ctx.lineWidth = 9;
    roundRect(ctx, lx - 16, h * 0.87, 32, 26, 8); ctx.fill(); ctx.stroke();
  });

  // Gray long skirt ("rok panjang abu")
  ctx.fillStyle = '#64748B'; ctx.strokeStyle = outline; ctx.lineWidth = 10.5;
  ctx.beginPath();
  ctx.moveTo(cx - hw * 0.80, h * 0.54);
  ctx.lineTo(cx + hw * 0.80, h * 0.54);
  ctx.lineTo(cx + hw * 0.96, h * 0.89);
  ctx.lineTo(cx - hw * 0.96, h * 0.89);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Mint green sweater #A8D5BA ("sweater hijau mint #A8D5BA")
  ctx.fillStyle = '#A8D5BA'; ctx.strokeStyle = outline; ctx.lineWidth = 10.5;
  roundRect(ctx, cx - hw * 0.88, h * 0.22, hw * 1.76, h * 0.35, 22); ctx.fill(); ctx.stroke();
  // Pastel cream hijab chest drape #E6D5B8
  ctx.fillStyle = '#E6D5B8'; ctx.strokeStyle = outline; ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(cx - 66, h * 0.19); ctx.lineTo(cx, h * 0.36); ctx.lineTo(cx + 66, h * 0.19);
  ctx.closePath(); ctx.fill(); ctx.stroke();
}

export function drawTaraBody(ctx, w, h, opts = {}) {
  const { view = 'front', apron = false } = opts;
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2, outline = '#1A1A1A';
  const hw = view === 'side' ? 70 : 96;

  const legPos = view === 'side' ? [cx] : [cx - 34, cx + 34];
  legPos.forEach((lx) => {
    ctx.fillStyle = '#334155'; ctx.strokeStyle = outline; ctx.lineWidth = 9.5;
    roundRect(ctx, lx - 22, h * 0.56, 44, h * 0.34, 11); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#F8FAFC';
    roundRect(ctx, lx - 24, h * 0.89, 48, 22, 9); ctx.fill(); ctx.stroke();
  });

  // White inner tee + light blue denim jacket ("jaket jeans biru muda, kaus putih")
  ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = outline; ctx.lineWidth = 10;
  roundRect(ctx, cx - hw * 0.86, h * 0.22, hw * 1.72, h * 0.35, 18); ctx.fill(); ctx.stroke();

  ctx.fillStyle = '#60A5FA'; ctx.strokeStyle = outline; ctx.lineWidth = 9.5;
  roundRect(ctx, cx - hw * 0.88, h * 0.22, 46, h * 0.35, 14); ctx.fill(); ctx.stroke();
  roundRect(ctx, cx + hw * 0.88 - 46, h * 0.22, 46, h * 0.35, 14); ctx.fill(); ctx.stroke();

  // Pink floral apron in kitchen S3-S6 ("celemek bunga merah muda saat di dapur")
  if (apron) {
    ctx.save();
    roundRect(ctx, cx - hw * 0.68, h * 0.32, hw * 1.36, h * 0.38, 12);
    ctx.fillStyle = '#F472B6'; ctx.fill();
    ctx.strokeStyle = outline; ctx.lineWidth = 9; ctx.stroke();
    ctx.save(); ctx.clip();
    ctx.fillStyle = '#FFF1F2';
    for (let fx = cx - 48; fx <= cx + 48; fx += 34) {
      for (let fy = h * 0.38; fy <= h * 0.64; fy += 38) {
        ctx.beginPath(); ctx.arc(fx, fy, 8, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
    ctx.restore();
  }
}

export function drawIbuBody(ctx, w, h, opts = {}) {
  const { view = 'front' } = opts;
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2, outline = '#1A1A1A';
  const hw = view === 'side' ? 76 : 108;

  const legPos = view === 'side' ? [cx] : [cx - 38, cx + 38];
  legPos.forEach((lx) => {
    ctx.fillStyle = '#C68B59'; ctx.strokeStyle = outline; ctx.lineWidth = 9;
    roundRect(ctx, lx - 15, h * 0.85, 30, 32, 8); ctx.fill(); ctx.stroke();
  });

  // Purple daster #8E6BB5 ("daster ungu #8E6BB5")
  ctx.beginPath();
  ctx.moveTo(cx - hw * 0.80, h * 0.22);
  ctx.lineTo(cx + hw * 0.80, h * 0.22);
  ctx.quadraticCurveTo(cx + hw * 1.08, h * 0.60, cx + hw * 0.98, h * 0.89);
  ctx.lineTo(cx - hw * 0.98, h * 0.89);
  ctx.quadraticCurveTo(cx - hw * 1.08, h * 0.60, cx - hw * 0.80, h * 0.22);
  ctx.closePath();
  ctx.fillStyle = '#8E6BB5'; ctx.fill();
  ctx.strokeStyle = outline; ctx.lineWidth = 10.5; ctx.stroke();

  ctx.fillStyle = '#F3E8FF';
  for (let fx = cx - 64; fx <= cx + 64; fx += 34) {
    for (let fy = h * 0.34; fy <= h * 0.78; fy += 52) {
      ctx.beginPath(); ctx.arc(fx, fy, 5.5, 0, Math.PI * 2); ctx.fill();
    }
  }
}

// ---------- 3D CHARACTER RIG FACTORY ----------
export function createCharacter(charId) {
  const heights = { bagas: 1.72, ayu: 1.58, tara: 1.44, ibu: 1.54 };
  const widths  = { bagas: 1.00, ayu: 0.96, tara: 0.92, ibu: 1.00 };
  const sleeveCols = { bagas: '#2E5AA8', ayu: '#A8D5BA', tara: '#60A5FA', ibu: '#8E6BB5' };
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
    if (charId === 'bagas') drawBagasBody(bodyCtx, 512, 768, opts);
    else if (charId === 'ayu') drawAyuBody(bodyCtx, 512, 768, opts);
    else if (charId === 'tara') drawTaraBody(bodyCtx, 512, 768, opts);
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
  function setFace(expr = 'netral', tears = 0, view = 'front', lookX = 0, flour = false) {
    const tq = Math.round(tears * 12) / 12;
    const key = `${expr}|${tq}|${view}|${Math.round(lookX * 4)}|${flour ? 1 : 0}`;
    if (key === lastFaceKey) return;
    lastFaceKey = key;
    drawCharacterHead(headCtx, charId, { expr, tears: tq, view, lookX, flour });
    headTex.needsUpdate = true;
  }
  setFace('netral', 0, 'front', 0, false);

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
    piv.position.set(side * h * 0.136 * wScale, h * 0.78, 0.065);
    const armCv = document.createElement('canvas'); armCv.width = 180; armCv.height = 420;
    const armCtx = armCv.getContext('2d');
    const armTex = new THREE.CanvasTexture(armCv); armTex.colorSpace = THREE.SRGBColorSpace;
    const sleeveCol = sleeveCols[charId];
    armCtx.clearRect(0, 0, 180, 420);
    armCtx.strokeStyle = '#1A1A1A'; armCtx.lineWidth = 10;
    if (charId !== 'ibu') {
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
// LOCKED CANONICAL PROPS (Modul 8: Phone Bezel, Recipe Book, Receipt, Big Chart, Pandan Cake, Burned Cake Bin)
// ============================================================================

export function makeContributionPhone3D() {
  const cv = document.createElement('canvas'); cv.width = 560; cv.height = 1040;
  const ctx = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;

  let lastKey = '';
  function setCircle(circleP = 0) {
    const qp = Math.round(circleP * 20) / 20;
    const key = String(qp);
    if (key === lastKey) return;
    lastKey = key;

    const W = 560, H = 1040;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#0F172A'; roundRect(ctx, 0, 0, W, H, 54); ctx.fill();
    ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 10; ctx.stroke();

    const sx = 24, sy = 76, sw = W - 48, sh = H - 152;
    ctx.save();
    roundRect(ctx, sx, sy, sw, sh, 28); ctx.clip();
    ctx.fillStyle = '#F8FAFC'; ctx.fillRect(sx, sy, sw, sh);

    // Header bar
    ctx.fillStyle = '#1E3A8A'; ctx.fillRect(sx, sy, sw, 118);
    ctx.fillStyle = '#FFFFFF'; ctx.font = '900 30px Montserrat, Arial Black, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('PATUNGAN KEJUTAN IBU', W / 2, sy + 72);

    const rows = [
      ['BAGAS', 'Rp500.000', '#2E5AA8'],
      ['AYU',   'Rp300.000', '#10B981'],
      ['TARA',  'Rp50.000',  '#F43F5E'],
    ];
    rows.forEach(([nm, amt, col], idx) => {
      const ry = sy + 180 + idx * 160;
      ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 4;
      roundRect(ctx, sx + 28, ry, sw - 56, 128, 20); ctx.fill(); ctx.stroke();
      ctx.fillStyle = col; roundRect(ctx, sx + 28, ry, 18, 128, 8); ctx.fill();
      ctx.fillStyle = '#0F172A'; ctx.font = '900 32px Montserrat, Arial, sans-serif'; ctx.textAlign = 'left';
      ctx.fillText(nm, sx + 68, ry + 75);
      ctx.textAlign = 'right';
      ctx.fillText(amt, sx + sw - 54, ry + 75);
    });

    // Red 2D marker circling "TARA Rp50.000" ("spidol merah 2D melingkari TARA Rp50.000")
    if (qp > 0.01) {
      ctx.strokeStyle = '#EF4444'; ctx.lineWidth = 14; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.ellipse(W / 2, sy + 564, 224, 72, -0.02, -Math.PI * 0.4, -Math.PI * 0.4 + Math.PI * 2.1 * Math.min(1, qp));
      ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = '#334155'; roundRect(ctx, W / 2 - 46, 34, 92, 10, 5); ctx.fill();
    roundRect(ctx, W / 2 - 64, H - 38, 128, 10, 5); ctx.fill();
    tex.needsUpdate = true;
  }
  setCircle(1.0);

  const group = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.21, 0.012),
    [
      new THREE.MeshStandardMaterial({ color: '#1E293B' }),
      new THREE.MeshStandardMaterial({ color: '#1E293B' }),
      new THREE.MeshStandardMaterial({ color: '#1E293B' }),
      new THREE.MeshStandardMaterial({ color: '#1E293B' }),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.22, emissiveMap: tex, emissive: '#ffffff', emissiveIntensity: 0.35 }),
      new THREE.MeshStandardMaterial({ color: '#1E293B' }),
    ]
  );
  body.castShadow = true;
  group.add(body);
  return { group, setCircle };
}

export function makeRecipeBook3D() {
  const cv = document.createElement('canvas'); cv.width = 640; cv.height = 480;
  const ctx = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;

  let lastP = -1;
  function setHighlight(hlP = 0) {
    const qp = Math.round(hlP * 20) / 20;
    if (qp === lastP) return;
    lastP = qp;

    const W = 640, H = 480;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#FFFBEB'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#78350F'; ctx.lineWidth = 14; ctx.strokeRect(7, 7, W - 14, H - 14);
    ctx.strokeStyle = '#93C5FD'; ctx.lineWidth = 3;
    for (let y = 130; y < 440; y += 52) { ctx.beginPath(); ctx.moveTo(28, y); ctx.lineTo(W - 28, y); ctx.stroke(); }

    ctx.fillStyle = '#166534'; ctx.font = '900 42px Montserrat, Arial Black, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('BOLU PANDAN IBU', W / 2, 110);
    ctx.fillStyle = '#1E293B'; ctx.font = '800 34px Montserrat, Arial, sans-serif';
    ctx.fillText('5 TELUR, 200 GR GULA', W / 2, 224);
    ctx.fillStyle = '#B91C1C'; ctx.font = '900 38px Montserrat, Arial Black, sans-serif';
    ctx.fillText('JANGAN PELIT TELUR!', W / 2, 344);

    if (qp > 0.01) {
      ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 14; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.ellipse(W / 2, 330, 265, 48, -0.02, -Math.PI * 0.4, -Math.PI * 0.4 + Math.PI * 2.1 * Math.min(1, qp));
      ctx.stroke();
    }
    tex.needsUpdate = true;
  }
  setHighlight(0);

  const g = new THREE.Group();
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.32, 0.02),
    [
      new THREE.MeshStandardMaterial({ color: '#78350F' }),
      new THREE.MeshStandardMaterial({ color: '#78350F' }),
      new THREE.MeshStandardMaterial({ color: '#78350F' }),
      new THREE.MeshStandardMaterial({ color: '#78350F' }),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, emissiveMap: tex, emissive: '#ffffff', emissiveIntensity: 0.25 }),
      new THREE.MeshStandardMaterial({ color: '#78350F' }),
    ]
  );
  board.castShadow = true;
  g.add(board);
  return { group: g, setHighlight };
}

export function makeReceipt3D() {
  const cv = document.createElement('canvas'); cv.width = 520; cv.height = 680;
  const ctx = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;

  let lastP = -1;
  function setHighlight(hlP = 0) {
    const qp = Math.round(hlP * 20) / 20;
    if (qp === lastP) return;
    lastP = qp;

    const W = 520, H = 680;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 10; ctx.strokeRect(5, 5, W - 10, H - 10);

    ctx.fillStyle = '#0F172A'; ctx.font = '900 32px Montserrat, Arial Black, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('STRUK BELANJA', W / 2, 72);
    ctx.strokeStyle = '#64748B'; ctx.setLineDash([10, 8]); ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(36, 102); ctx.lineTo(W - 36, 102); ctx.stroke();
    ctx.setLineDash([]);

    ctx.font = '700 28px Montserrat, Arial, sans-serif'; ctx.textAlign = 'left';
    ['TEPUNG', 'TELUR', 'GULA', 'PANDAN', 'KRIM', 'KOTAK KUE'].forEach((item, idx) => {
      ctx.fillText(`• ${item}`, 48, 165 + idx * 54);
    });
    ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(36, 495); ctx.lineTo(W - 36, 495); ctx.stroke();

    ctx.fillStyle = '#B91C1C'; ctx.font = '900 40px Montserrat, Arial Black, sans-serif'; ctx.textAlign = 'center';
    const rText = 'TOTAL Rp186.000';
    ctx.fillText(rText, W / 2, 578);

    if (qp > 0.01) {
      const tw = ctx.measureText(rText).width;
      const pw = ctx.measureText('TOTAL ').width;
      const aw = ctx.measureText('Rp186.000').width;
      const cxA = (W / 2 - tw / 2) + pw + aw / 2;
      ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 14; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.ellipse(cxA, 564, aw * 0.60, 44, -0.02, -Math.PI * 0.4, -Math.PI * 0.4 + Math.PI * 2.1 * Math.min(1, qp));
      ctx.stroke();
    }
    tex.needsUpdate = true;
  }
  setHighlight(0);

  const g = new THREE.Group();
  const sheet = new THREE.Mesh(
    new THREE.PlaneGeometry(0.32, 0.42),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.65, emissiveMap: tex, emissive: '#ffffff', emissiveIntensity: 0.28 })
  );
  sheet.castShadow = true;
  g.add(sheet);
  return { group: g, setHighlight };
}

export function makeContributionChart3D() {
  const cv = document.createElement('canvas'); cv.width = 720; cv.height = 560;
  const ctx = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;

  let lastP = -1;
  function setHighlight(hlP = 0) {
    const qp = Math.round(hlP * 20) / 20;
    if (qp === lastP) return;
    lastP = qp;

    const W = 720, H = 560;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#FFFDF7'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 12; ctx.strokeRect(6, 6, W - 12, H - 12);

    ctx.fillStyle = '#1E3A8A'; ctx.font = '900 38px Montserrat, Arial Black, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('PATUNGAN KEMAMPUAN', W / 2, 74);
    ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(32, 100); ctx.lineTo(W - 32, 100); ctx.stroke();

    ctx.textAlign = 'left'; ctx.fillStyle = '#0F172A';
    ctx.font = '800 25px Montserrat, Arial, sans-serif';
    ctx.fillText('BAGAS: Rp500.000 - TEMPAT & DEKOR', 34, 174);
    ctx.fillText('AYU:   Rp300.000 - MAKAN & HADIAH', 34, 250);
    ctx.fillText('TARA:  Rp50.000 + KUE - KUE & UNDANGAN', 34, 326);

    ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(32, 390); ctx.lineTo(W - 32, 390); ctx.stroke();

    ctx.fillStyle = '#166534'; ctx.font = '900 36px Montserrat, Arial Black, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('TOTAL: Rp1.036.000', W / 2, 474);

    // Yellow marker circling "KUE" ("spidol kuning melingkari KUE" 54.0-55.2s!)
    if (qp > 0.01) {
      ctx.font = '800 25px Montserrat, Arial, sans-serif';
      const prefixW = ctx.measureText('TARA:  Rp50.000 + ').width;
      const kueW = ctx.measureText('KUE').width;
      ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 11; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.ellipse(34 + prefixW + kueW * 0.5, 317, kueW * 0.72, 26, -0.03, -Math.PI * 0.4, -Math.PI * 0.4 + Math.PI * 2.1 * Math.min(1, qp));
      ctx.stroke();
    }
    tex.needsUpdate = true;
  }
  setHighlight(0);

  const g = new THREE.Group();
  const sheet = new THREE.Mesh(
    new THREE.PlaneGeometry(0.62, 0.48),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.65, emissiveMap: tex, emissive: '#ffffff', emissiveIntensity: 0.28 })
  );
  sheet.castShadow = true;
  g.add(sheet);
  return { group: g, setHighlight };
}

export function makePandanCake3D() {
  const g = new THREE.Group();
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.025, 22), new THREE.MeshStandardMaterial({ color: '#FFFFFF' }));
  plate.position.y = 0.0125;
  const sponge = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.11, 22), new THREE.MeshStandardMaterial({ color: '#4ADE80', roughness: 0.65 }));
  sponge.position.y = 0.075; sponge.castShadow = true;
  const cream = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.032, 22), new THREE.MeshStandardMaterial({ color: '#FFFBEB', roughness: 0.35 }));
  cream.position.y = 0.14;
  // Lit candles ("lilin menyala" S8-S10)
  const flames = [];
  [-0.05, 0, 0.05].forEach((cx) => {
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.08, 8), new THREE.MeshStandardMaterial({ color: '#F472B6' }));
    stick.position.set(cx, 0.19, 0);
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), new THREE.MeshBasicMaterial({ color: '#FACC15' }));
    fl.scale.set(0.8, 1.5, 0.8); fl.position.set(cx, 0.245, 0);
    g.add(stick, fl); flames.push(fl);
  });
  g.add(plate, sponge, cream);
  return { group: g, flames };
}

export function makeBurnedCakeTrash3D() {
  const g = new THREE.Group();
  const bin = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.16, 0.34, 18), new THREE.MeshStandardMaterial({ color: '#64748B', roughness: 0.6 }));
  bin.position.y = 0.17; bin.castShadow = true;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.02, 8, 22), new THREE.MeshStandardMaterial({ color: '#334155' }));
  rim.rotation.x = Math.PI / 2; rim.position.y = 0.34;
  // Stylized cartoon charred-brown sponge cake (clean, NOT disgusting!)
  const burntCake = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.10, 18), new THREE.MeshStandardMaterial({ color: '#292524', roughness: 0.9 }));
  burntCake.position.set(0.02, 0.35, 0); burntCake.rotation.z = 0.32;
  g.add(bin, rim, burntCake);
  return g;
}
