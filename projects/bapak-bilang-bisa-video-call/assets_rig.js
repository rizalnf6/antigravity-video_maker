import * as THREE from '/node_modules/three/build/three.module.js';

// ============================================================================
// LOCKED CANONICAL MODEL SHEET MODULE — "Bapak Bilang Bisa Video Call"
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
// charId: 'bapak' | 'rani'
// expr: 'netral' | 'senyum_tipis' | 'kaget' | 'sedih' | 'menangis' | 'lega'
export function drawCharacterHead(ctx, charId, opts = {}) {
  const { expr = 'netral', tears = 0, view = 'front', lookX = 0 } = opts;
  ctx.clearRect(0, 0, 384, 384);
  const cx = 192, cy = 216, r = 82;
  const skin = charId === 'bapak' ? '#B9794B' : '#C99062';
  const outline = '#1A1A1A';
  const fShift = view === 'side' ? 36 : (view === 'three_quarter' ? 18 : lookX * 7);

  // Rani's shoulder-length black hair back layer ("rambut hitam sebahu")
  if (charId === 'rani') {
    ctx.fillStyle = '#1E2028'; ctx.strokeStyle = outline; ctx.lineWidth = 9.5;
    ctx.beginPath();
    if (view === 'side') {
      ctx.moveTo(cx - 10, cy - 86);
      ctx.quadraticCurveTo(cx - 88, cy - 60, cx - 76, cy + 92);
      ctx.quadraticCurveTo(cx - 28, cy + 106, cx + 10, cy + 84);
      ctx.lineTo(cx + 10, cy - 50);
    } else {
      ctx.moveTo(cx - 84, cy - 18);
      ctx.quadraticCurveTo(cx - 98, cy + 52, cx - 84, cy + 108);
      ctx.quadraticCurveTo(cx - 42, cy + 114, cx, cy + 92);
      ctx.quadraticCurveTo(cx + 42, cy + 114, cx + 84, cy + 108);
      ctx.quadraticCurveTo(cx + 98, cy + 52, cx + 84, cy - 18);
      ctx.arc(cx, cy - 14, 86, 0, Math.PI, true);
    }
    ctx.closePath();
    ctx.fill(); ctx.stroke();
  }

  if (view === 'back') {
    ctx.fillStyle = '#1E2028'; ctx.strokeStyle = outline; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(cx, cy, r + 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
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
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Warm flush
  if (expr === 'menangis' || expr === 'lega' || expr === 'senyum_tipis') {
    ctx.fillStyle = 'rgba(235, 118, 118, 0.25)';
    if (view !== 'side') {
      ctx.beginPath(); ctx.ellipse(cx - 42 + fShift * 0.4, cy + 18, 15, 9, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.beginPath(); ctx.ellipse(cx + 42 + fShift * 0.4, cy + 18, 15, 9, 0, 0, Math.PI * 2); ctx.fill();
  }

  // Hair front + headwear
  if (charId === 'bapak') {
    // Graying temples ("uban tipis di pelipis")
    ctx.fillStyle = '#9CA3AF'; ctx.strokeStyle = outline; ctx.lineWidth = 7;
    if (view !== 'side') {
      ctx.beginPath(); ctx.ellipse(cx - r + 10, cy - 18, 10, 15, 0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.beginPath(); ctx.ellipse(cx + r - 10, cy - 18, 10, 15, -0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Peci hitam ("peci hitam")
    ctx.fillStyle = '#181A20'; ctx.strokeStyle = outline; ctx.lineWidth = 9.5;
    roundRect(ctx, cx - 76, cy - 118, 152, 66, 16);
    ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx - 64, cy - 102); ctx.lineTo(cx + 64, cy - 102); ctx.stroke();
  } else {
    // Rani bangs + white hair clip ("rambut hitam sebahu dengan jepit putih")
    ctx.fillStyle = '#1E2028'; ctx.strokeStyle = outline; ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(cx, cy - 14, r + 5, Math.PI * 1.0, Math.PI * 2.0);
    ctx.quadraticCurveTo(cx + 34, cy - 32, cx + fShift * 0.25, cy - 58);
    ctx.quadraticCurveTo(cx - 34, cy - 32, cx - r - 4, cy - 14);
    ctx.fill(); ctx.stroke();

    // White hair clip on upper left/right side
    ctx.save();
    const clipX = view === 'side' ? cx + 32 : cx + 44 + fShift * 0.2;
    ctx.translate(clipX, cy - 48);
    ctx.rotate(0.32);
    ctx.fillStyle = '#F8FAFC'; ctx.strokeStyle = outline; ctx.lineWidth = 6;
    roundRect(ctx, -18, -7, 36, 14, 7);
    ctx.fill(); ctx.stroke();
    ctx.restore();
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

  // Bapak's thin round glasses ("kacamata bulat tipis")
  if (charId === 'bapak') {
    ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 4.6;
    if (drawLeft) {
      ctx.beginPath(); ctx.arc(exL, ey, 22, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(exL + 22, ey - 2); ctx.lineTo(exR - 22, ey - 2); ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(exR, ey, 22, 0, Math.PI * 2); ctx.stroke();
  }

  // Eyebrows
  ctx.strokeStyle = outline; ctx.lineWidth = 7.5;
  const by = ey - (charId === 'bapak' ? 28 : 22);
  ctx.beginPath();
  if (expr === 'sedih' || expr === 'menangis') {
    if (drawLeft) { ctx.moveTo(exL - 15, by + 6); ctx.lineTo(exL + 13, by - 7); }
    ctx.moveTo(exR - 13, by - 7); ctx.lineTo(exR + 15, by + 6);
  } else if (expr === 'kaget') {
    if (drawLeft) { ctx.moveTo(exL - 15, by - 10); ctx.quadraticCurveTo(exL, by - 18, exL + 15, by - 10); }
    ctx.moveTo(exR - 15, by - 10); ctx.quadraticCurveTo(exR, by - 18, exR + 15, by - 10);
  } else if (expr === 'lega' || expr === 'senyum_tipis') {
    if (drawLeft) { ctx.moveTo(exL - 14, by - 2); ctx.quadraticCurveTo(exL, by - 9, exL + 14, by - 2); }
    ctx.moveTo(exR - 14, by - 2); ctx.quadraticCurveTo(exR, by - 9, exR + 14, by - 2);
  } else {
    if (drawLeft) { ctx.moveTo(exL - 14, by); ctx.lineTo(exL + 14, by); }
    ctx.moveTo(exR - 14, by); ctx.lineTo(exR + 14, by);
  }
  ctx.stroke();

  // Gentle nose dot/curve for Bapak (relevant in S2!) & subtle mustache
  if (charId === 'bapak') {
    ctx.strokeStyle = outline; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx + fShift * 0.85, cy + 16, 7, 0.2, Math.PI * 0.8); ctx.stroke();
    ctx.fillStyle = '#374151';
    ctx.beginPath(); ctx.ellipse(cx + fShift * 0.75, cy + 28, 16, 5.5, 0, Math.PI, Math.PI * 2); ctx.fill();
  }

  // STATIC NEUTRAL CLOSED LINE MOUTH (NO MOUTH ANIMATION!)
  ctx.strokeStyle = outline; ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx - 12 + fShift * 0.6, cy + 40);
  ctx.lineTo(cx + 12 + fShift * 0.6, cy + 40);
  ctx.stroke();

  // Tears / happy tears (S2 & S7!)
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
export function drawBapakBody(ctx, w, h, opts = {}) {
  const { view = 'front', posture = 'slump' } = opts;
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2, outline = '#1A1A1A';
  const hw = view === 'side' ? 74 : 114;

  // Thin legs + flip-flops ("sandal jepit")
  const legPos = view === 'side' ? [cx - 8] : [cx - 46, cx + 46];
  legPos.forEach((lx) => {
    ctx.fillStyle = '#B9794B'; ctx.strokeStyle = outline; ctx.lineWidth = 10;
    roundRect(ctx, lx - 14, h * 0.78, 28, h * 0.14, 10);
    ctx.fill(); ctx.stroke();
    // Sandal jepit strap + sole
    ctx.fillStyle = '#1E3A8A';
    roundRect(ctx, lx - 24, h * 0.90, 48, 20, 9);
    ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#F8FAFC'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(lx - 14, h * 0.91); ctx.lineTo(lx, h * 0.89); ctx.lineTo(lx + 14, h * 0.91); ctx.stroke();
  });

  // Sarung kotak cokelat #8B5E3C ("sarung kotak cokelat #8B5E3C")
  ctx.save();
  roundRect(ctx, cx - hw * 0.94, h * 0.56, hw * 1.88, h * 0.26, 14);
  ctx.fillStyle = '#8B5E3C'; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.strokeStyle = '#5C3D24'; ctx.lineWidth = 8;
  for (let gx = cx - 140; gx <= cx + 140; gx += 32) {
    ctx.beginPath(); ctx.moveTo(gx, h * 0.55); ctx.lineTo(gx, h * 0.85); ctx.stroke();
  }
  for (let gy = h * 0.57; gy <= h * 0.83; gy += 32) {
    ctx.beginPath(); ctx.moveTo(cx - 140, gy); ctx.lineTo(cx + 140, gy); ctx.stroke();
  }
  ctx.strokeStyle = '#D9B99B'; ctx.lineWidth = 3;
  for (let gx = cx - 124; gx <= cx + 140; gx += 64) {
    ctx.beginPath(); ctx.moveTo(gx, h * 0.55); ctx.lineTo(gx, h * 0.85); ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = outline; ctx.lineWidth = 11; ctx.stroke();
  ctx.restore();

  // Dull off-white koko shirt ("kemeja koko putih kusam")
  const topY = posture === 'upright' ? h * 0.21 : h * 0.23;
  ctx.fillStyle = '#E5E1D5'; ctx.strokeStyle = outline; ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(cx - hw * 0.85, topY + (posture === 'slump' ? 12 : 0));
  ctx.quadraticCurveTo(cx, topY - 12, cx + hw * 0.85, topY + (posture === 'slump' ? 12 : 0));
  ctx.lineTo(cx + hw * 0.92, h * 0.58);
  ctx.lineTo(cx - hw * 0.92, h * 0.58);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  // Koko collar + button placket
  ctx.strokeStyle = outline; ctx.lineWidth = 7;
  ctx.fillStyle = '#D6D1C2';
  roundRect(ctx, cx - 26, topY - 10, 52, 24, 6);
  ctx.fill(); ctx.stroke();
  roundRect(ctx, cx - 12, topY + 14, 24, 98, 6);
  ctx.fill(); ctx.stroke();
}

export function drawRaniBody(ctx, w, h, opts = {}) {
  const { view = 'front', seated = false } = opts;
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2, outline = '#1A1A1A';
  const hw = view === 'side' ? 72 : 106;

  // Dark casual pants + house slippers / socks
  const legPos = view === 'side' ? [cx] : [cx - 40, cx + 40];
  legPos.forEach((lx) => {
    ctx.fillStyle = '#312E42'; ctx.strokeStyle = outline; ctx.lineWidth = 10;
    roundRect(ctx, lx - 22, h * 0.56, 44, seated ? h * 0.22 : h * 0.34, 12);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#E2DDF5';
    roundRect(ctx, lx - 26, seated ? h * 0.76 : h * 0.88, 52, 24, 10);
    ctx.fill(); ctx.stroke();
  });

  // White inner tee ("kaus putih")
  ctx.fillStyle = '#F8FAFC'; ctx.strokeStyle = outline; ctx.lineWidth = 10;
  roundRect(ctx, cx - hw * 0.78, h * 0.21, hw * 1.56, h * 0.39, 20);
  ctx.fill(); ctx.stroke();

  // Lavender cardigan outer panels ("kardigan lavender #9B8FD6")
  ctx.fillStyle = '#9B8FD6'; ctx.strokeStyle = outline; ctx.lineWidth = 10.5;
  roundRect(ctx, cx - hw * 0.96, h * 0.22, hw * 0.66, h * 0.40, 18);
  ctx.fill(); ctx.stroke();
  roundRect(ctx, cx + hw * 0.30, h * 0.22, hw * 0.66, h * 0.40, 18);
  ctx.fill(); ctx.stroke();
  if (view === 'back') {
    roundRect(ctx, cx - hw * 0.96, h * 0.22, hw * 1.92, h * 0.40, 18);
    ctx.fill(); ctx.stroke();
  }
}

// ---------- 3D CHARACTER RIG FACTORY ----------
export function createCharacter(charId) {
  const heights = { bapak: 1.66, rani: 1.62 };
  const widths  = { bapak: 0.94, rani: 0.92 };
  const h = heights[charId];
  const wScale = widths[charId];
  const skin = charId === 'bapak' ? '#B9794B' : '#C99062';
  const root = new THREE.Group();

  const bodyCv = document.createElement('canvas'); bodyCv.width = 512; bodyCv.height = 768;
  const bodyCtx = bodyCv.getContext('2d');
  const bodyTex = new THREE.CanvasTexture(bodyCv); bodyTex.colorSpace = THREE.SRGBColorSpace;
  let lastBodyKey = '';
  function setBody(opts = {}) {
    const key = JSON.stringify(opts);
    if (key === lastBodyKey) return;
    lastBodyKey = key;
    if (charId === 'bapak') drawBapakBody(bodyCtx, 512, 768, opts);
    else drawRaniBody(bodyCtx, 512, 768, opts);
    bodyTex.needsUpdate = true;
  }
  setBody({});

  const emissiveCol = charId === 'bapak' ? '#3d2d20' : '#352b52';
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
    const sleeveCol = charId === 'bapak' ? '#E5E1D5' : '#9B8FD6';
    armCtx.lineCap = 'round';
    armCtx.strokeStyle = '#1A1A1A'; armCtx.lineWidth = 44;
    armCtx.beginPath(); armCtx.moveTo(90, 46); armCtx.lineTo(90, 315); armCtx.stroke();
    armCtx.strokeStyle = sleeveCol; armCtx.lineWidth = 28;
    armCtx.beginPath(); armCtx.moveTo(90, 46); armCtx.lineTo(90, 315); armCtx.stroke();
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
// LOCKED CANONICAL 3D PROPS ("Bapak Bilang Bisa Video Call")
// ============================================================================

// 1. HP Berbezel (Bapak = biru tua, Rani = putih) + layar Canvas dinamis sesuai shot!
export function makeBezeledPhone3D(caseColor = '#1E3A8A') {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.86, 0.036),
    new THREE.MeshStandardMaterial({ color: caseColor, roughness: 0.35, metalness: 0.15 })
  );
  body.castShadow = true;

  // Dark screen bezel frame around screen
  const bezel = new THREE.Mesh(
    new THREE.BoxGeometry(0.43, 0.83, 0.040),
    new THREE.MeshStandardMaterial({ color: '#0F172A', roughness: 0.25 })
  );
  // Camera notch + speaker pill
  const notch = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.022, 0.044),
    new THREE.MeshStandardMaterial({ color: '#020617', roughness: 0.2 })
  );
  notch.position.set(0, 0.38, 0.002);

  const scv = document.createElement('canvas'); scv.width = 400; scv.height = 760;
  const sctx = scv.getContext('2d');
  const stex = new THREE.CanvasTexture(scv); stex.colorSpace = THREE.SRGBColorSpace;
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.38, 0.74),
    new THREE.MeshBasicMaterial({ map: stex })
  );
  screen.position.z = 0.022;

  let lastMode = '';
  function drawScreen(mode, extra = 0) {
    const key = `${mode}|${Math.round(extra * 10)}`;
    if (key === lastMode) return;
    lastMode = key;
    const w = 400, h = 760;
    sctx.clearRect(0, 0, w, h);

    if (mode === 's1_ceiling') {
      // Exact match L1 wooden plank ceiling + incandescent bulb + half of Bapak's forehead!
      sctx.fillStyle = '#8C6239'; sctx.fillRect(0, 0, w, h);
      sctx.strokeStyle = '#5C3D24'; sctx.lineWidth = 6;
      for (let py = 48; py < h; py += 68) {
        sctx.beginPath(); sctx.moveTo(0, py); sctx.lineTo(w, py); sctx.stroke();
      }
      // Warm incandescent light bulb on ceiling
      const gr = sctx.createRadialGradient(200, 210, 12, 200, 210, 165);
      gr.addColorStop(0, 'rgba(255, 248, 210, 0.98)');
      gr.addColorStop(0.35, 'rgba(253, 224, 71, 0.55)');
      gr.addColorStop(1, 'rgba(253, 224, 71, 0)');
      sctx.fillStyle = gr; sctx.fillRect(0, 0, w, h);
      sctx.fillStyle = '#FEF08A'; sctx.strokeStyle = '#1A1A1A'; sctx.lineWidth = 5;
      sctx.beginPath(); sctx.arc(200, 210, 28, 0, Math.PI * 2); sctx.fill(); sctx.stroke();
      // Half of Bapak's forehead + peci edge peeking ONLY at bottom (NEVER filling screen!)
      sctx.fillStyle = '#B9794B'; sctx.strokeStyle = '#1A1A1A'; sctx.lineWidth = 8;
      sctx.beginPath(); sctx.arc(215, 790, 130, Math.PI * 1.05, Math.PI * 1.95); sctx.fill(); sctx.stroke();
      sctx.fillStyle = '#181A20';
      roundRect(sctx, 115, 702, 200, 62, 16); sctx.fill(); sctx.stroke();
    } else if (mode === 's2_nose_glasses') {
      // Half glasses & nose + ceiling edge peeking at top (NOT filling whole face!)
      sctx.fillStyle = '#B8D4C0'; sctx.fillRect(0, 0, w, h);
      sctx.fillStyle = '#8C6239'; sctx.fillRect(0, 0, w, 190);
      // Warm bulb reflection in upper corner
      sctx.fillStyle = '#FEF08A'; sctx.beginPath(); sctx.arc(330, 85, 22, 0, Math.PI * 2); sctx.fill();
      // Bapak zoomed lower-corner nose + half round glasses
      sctx.fillStyle = '#B9794B'; sctx.strokeStyle = '#1A1A1A'; sctx.lineWidth = 8;
      sctx.beginPath(); sctx.arc(170, 560, 155, 0, Math.PI * 2); sctx.fill(); sctx.stroke();
      sctx.strokeStyle = '#1E293B'; sctx.lineWidth = 8;
      sctx.beginPath(); sctx.arc(225, 455, 58, 0, Math.PI * 2); sctx.stroke();
      sctx.strokeStyle = '#1A1A1A'; sctx.lineWidth = 7;
      sctx.beginPath(); sctx.arc(195, 560, 18, 0.2, Math.PI * 0.8); sctx.stroke();
    } else if (mode === 's4_floor') {
      // Showing floor tiles because HP leaning on biscuit tin is too low!
      sctx.fillStyle = '#C9BBA3'; sctx.fillRect(0, 0, w, h);
      sctx.strokeStyle = '#8C7E68'; sctx.lineWidth = 4;
      for (let gx = 0; gx <= w; gx += 100) { sctx.beginPath(); sctx.moveTo(gx, 0); sctx.lineTo(gx, h); sctx.stroke(); }
      for (let gy = 0; gy <= h; gy += 120) { sctx.beginPath(); sctx.moveTo(0, gy); sctx.lineTo(w, gy); sctx.stroke(); }
      // Bottom corner of brown sarung + sandal tip
      sctx.fillStyle = '#8B5E3C'; sctx.fillRect(220, 0, 180, 180);
    } else if (mode === 'call_ui_0001' || mode === 'call_ui') {
      // Crisp Dark Call UI matching exact wording "VIDEO CALL" / "BAPAK" / "00:01"
      sctx.fillStyle = '#0F172A'; sctx.fillRect(0, 0, w, h);
      const gr = sctx.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#1E293B'); gr.addColorStop(1, '#0F172A');
      sctx.fillStyle = gr; sctx.fillRect(0, 0, w, h);
      // Avatar badge
      sctx.fillStyle = '#B8D4C0'; sctx.strokeStyle = '#94A3B8'; sctx.lineWidth = 6;
      sctx.beginPath(); sctx.arc(200, 230, 84, 0, Math.PI * 2); sctx.fill(); sctx.stroke();
      sctx.fillStyle = '#B9794B'; sctx.beginPath(); sctx.arc(200, 240, 46, 0, Math.PI * 2); sctx.fill();
      sctx.fillStyle = '#181A20'; roundRect(sctx, 158, 174, 84, 34, 8); sctx.fill();

      sctx.fillStyle = '#93C5FD'; sctx.textAlign = 'center';
      sctx.font = '800 32px Montserrat, Arial Black, sans-serif';
      sctx.fillText('VIDEO CALL', 200, 385);
      sctx.fillStyle = '#FFFFFF';
      sctx.font = '900 54px Montserrat, Arial Black, sans-serif';
      sctx.fillText('BAPAK', 200, 456);
      if (mode === 'call_ui_0001') {
        sctx.fillStyle = '#4ADE80';
        sctx.font = '800 40px Montserrat, Arial Black, sans-serif';
        sctx.fillText('00:01', 200, 520);
      }
      // Hangup / video icons bar
      sctx.fillStyle = '#EF4444';
      sctx.beginPath(); sctx.arc(200, 645, 38, 0, Math.PI * 2); sctx.fill();
      sctx.fillStyle = '#FFFFFF';
      roundRect(sctx, 180, 639, 40, 12, 6); sctx.fill();
    } else if (mode === 's7_s8_bapak_full') {
      // Bapak full neat torso in L1 with mint wall, peci, glasses, 2 glasses of tea, thumb up!
      sctx.fillStyle = '#B8D4C0'; sctx.fillRect(0, 0, w, h);
      sctx.fillStyle = '#8C6239'; sctx.fillRect(0, 0, w, 90);
      // Table + lace tablecloth
      sctx.fillStyle = '#F8FAFC'; sctx.fillRect(0, 540, w, 220);
      // Framed photo behind
      sctx.fillStyle = '#78350F'; sctx.fillRect(270, 150, 74, 96);
      sctx.fillStyle = '#9B8FD6'; sctx.fillRect(280, 162, 54, 72);
      // Bapak torso & face neatly framed (not oversized!)
      sctx.fillStyle = '#E5E1D5'; sctx.strokeStyle = '#1A1A1A'; sctx.lineWidth = 8;
      roundRect(sctx, 118, 345, 164, 210, 22); sctx.fill(); sctx.stroke();
      sctx.fillStyle = '#B9794B';
      sctx.beginPath(); sctx.arc(200, 275, 58, 0, Math.PI * 2); sctx.fill(); sctx.stroke();
      sctx.fillStyle = '#181A20';
      roundRect(sctx, 148, 195, 104, 46, 10); sctx.fill(); sctx.stroke();
      // Glasses + happy curved eyes
      sctx.strokeStyle = '#1E293B'; sctx.lineWidth = 4;
      sctx.beginPath(); sctx.arc(178, 274, 16, 0, Math.PI * 2); sctx.stroke();
      sctx.beginPath(); sctx.arc(222, 274, 16, 0, Math.PI * 2); sctx.stroke();
      sctx.strokeStyle = '#1A1A1A'; sctx.lineWidth = 5;
      sctx.beginPath(); sctx.arc(178, 280, 9, Math.PI * 1.15, Math.PI * 1.85); sctx.stroke();
      sctx.beginPath(); sctx.arc(222, 280, 9, Math.PI * 1.15, Math.PI * 1.85); sctx.stroke();
      // Two clear tea glasses on table
      for (const gx of [125, 275]) {
        sctx.fillStyle = 'rgba(224,242,254,0.85)'; sctx.strokeStyle = '#1A1A1A'; sctx.lineWidth = 5;
        roundRect(sctx, gx - 24, 565, 48, 72, 6); sctx.fill(); sctx.stroke();
        sctx.fillStyle = '#D97706'; sctx.fillRect(gx - 20, 592, 40, 41);
      }
      // Soft collar + subtle steam wisps on table tea glasses!
      sctx.fillStyle = '#D6D1C2'; roundRect(sctx, 174, 340, 52, 22, 6); sctx.fill(); sctx.stroke();
      sctx.strokeStyle = 'rgba(255,255,255,0.75)'; sctx.lineWidth = 5;
      for (const gx of [125, 275]) {
        sctx.beginPath(); sctx.moveTo(gx, 555); sctx.quadraticCurveTo(gx - 12, 535, gx + 4, 515); sctx.stroke();
      }
      // Thumb up gesture
      sctx.fillStyle = '#B9794B'; sctx.strokeStyle = '#1A1A1A'; sctx.lineWidth = 5;
      roundRect(sctx, 295, 435, 34, 42, 10); sctx.fill(); sctx.stroke();
      roundRect(sctx, 304, 404, 16, 36, 7); sctx.fill(); sctx.stroke();
    } else if (mode === 's8_bapak_drink' || mode === 's5_setup_preview') {
      sctx.fillStyle = '#B8D4C0'; sctx.fillRect(0, 0, w, h);
      sctx.fillStyle = '#8C6239'; sctx.fillRect(0, 0, w, 90);
      sctx.fillStyle = '#F8FAFC'; sctx.fillRect(0, 540, w, 220);
      sctx.fillStyle = '#78350F'; sctx.fillRect(270, 150, 74, 96);
      sctx.fillStyle = '#9B8FD6'; sctx.fillRect(280, 162, 54, 72);
      sctx.fillStyle = '#E5E1D5'; sctx.strokeStyle = '#1A1A1A'; sctx.lineWidth = 8;
      roundRect(sctx, 118, 345, 164, 210, 22); sctx.fill(); sctx.stroke();
      sctx.fillStyle = '#D6D1C2'; roundRect(sctx, 174, 340, 52, 22, 6); sctx.fill(); sctx.stroke();
      sctx.fillStyle = '#B9794B';
      sctx.beginPath(); sctx.arc(200, 275, 58, 0, Math.PI * 2); sctx.fill(); sctx.stroke();
      sctx.fillStyle = '#181A20';
      roundRect(sctx, 148, 195, 104, 46, 10); sctx.fill(); sctx.stroke();
      sctx.strokeStyle = '#1E293B'; sctx.lineWidth = 4;
      sctx.beginPath(); sctx.arc(178, 274, 16, 0, Math.PI * 2); sctx.stroke();
      sctx.beginPath(); sctx.arc(222, 274, 16, 0, Math.PI * 2); sctx.stroke();
      sctx.strokeStyle = '#1A1A1A'; sctx.lineWidth = 5;
      if (mode === 's8_bapak_drink') {
        sctx.beginPath(); sctx.arc(178, 280, 9, Math.PI * 1.15, Math.PI * 1.85); sctx.stroke();
        sctx.beginPath(); sctx.arc(222, 280, 9, Math.PI * 1.15, Math.PI * 1.85); sctx.stroke();
        // Bapak raising glass toward camera!
        sctx.fillStyle = 'rgba(224,242,254,0.88)'; sctx.strokeStyle = '#1A1A1A'; sctx.lineWidth = 5;
        roundRect(sctx, 265, 390, 52, 76, 8); sctx.fill(); sctx.stroke();
        sctx.fillStyle = '#D97706'; sctx.fillRect(269, 418, 44, 44);
      } else {
        sctx.beginPath(); sctx.arc(178, 274, 5, 0, Math.PI * 2); sctx.fill();
        sctx.beginPath(); sctx.arc(222, 274, 5, 0, Math.PI * 2); sctx.fill();
        sctx.strokeStyle = '#38BDF8'; sctx.lineWidth = 3;
        sctx.strokeRect(110, 185, 180, 180); // camera alignment test grid!
      }
    }

    // Standard bottom video call controls overlay (except bare floor preview)
    if (mode !== 's4_floor' && mode !== 'call_ui' && mode !== 'call_ui_0001') {
      sctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      roundRect(sctx, 28, h - 88, w - 56, 62, 31); sctx.fill();
      sctx.fillStyle = '#EF4444';
      sctx.beginPath(); sctx.arc(200, h - 57, 22, 0, Math.PI * 2); sctx.fill();
      sctx.fillStyle = '#38BDF8';
      sctx.beginPath(); sctx.arc(110, h - 57, 16, 0, Math.PI * 2); sctx.fill();
      sctx.fillStyle = '#94A3B8';
      sctx.beginPath(); sctx.arc(290, h - 57, 16, 0, Math.PI * 2); sctx.fill();
    }
    stex.needsUpdate = true;
  }
  drawScreen('s1_ceiling');

  g.add(body, bezel, notch, screen);
  return { group: g, drawScreen };
}

// 2. Kertas Catatan Tulisan Tangan ("CARA VIDEO CALL / 1. TEKAN GAMBAR KAMERA / 2. HP DITEGAKKAN / 3. JARI JANGAN DI LENSA")
export function makeHandwrittenNote3D() {
  const g = new THREE.Group();
  const tex = makeCanvasTex(860, 620, (ctx, w, h) => {
    ctx.fillStyle = '#FFFBEB'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#D1D5DB'; ctx.lineWidth = 4;
    for (let ly = 135; ly < h - 40; ly += 84) {
      ctx.beginPath(); ctx.moveTo(40, ly); ctx.lineTo(w - 40, ly); ctx.stroke();
    }
    ctx.strokeStyle = '#FCA5A5'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(96, 20); ctx.lineTo(96, h - 20); ctx.stroke();
    ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 10; ctx.strokeRect(5, 5, w - 10, h - 10);

    ctx.fillStyle = '#0F172A'; ctx.textAlign = 'left';
    ctx.font = '900 54px Montserrat, Arial Black, sans-serif';
    ctx.fillText('CARA VIDEO CALL', 124, 108);

    ctx.font = '800 36px Montserrat, Arial Black, sans-serif';
    ctx.fillText('1. TEKAN GAMBAR KAMERA', 120, 212);
    ctx.fillText('2. HP DITEGAKKAN', 120, 304);
    ctx.fillText('3. JARI JANGAN DI LENSA', 120, 398);

    // Small hand-drawn camera icon doodle cleanly separated to the right
    ctx.strokeStyle = '#1E40AF'; ctx.lineWidth = 5;
    roundRect(ctx, 764, 174, 62, 42, 8); ctx.stroke();
    ctx.beginPath(); ctx.arc(795, 195, 11, 0, Math.PI * 2); ctx.stroke();
  }).tex;

  const paper = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 0.66, 0.012),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 })
  );
  paper.castShadow = true;

  const hlCv = document.createElement('canvas'); hlCv.width = 860; hlCv.height = 620;
  const hlCtx = hlCv.getContext('2d');
  const hlTex = new THREE.CanvasTexture(hlCv); hlTex.colorSpace = THREE.SRGBColorSpace;
  function updateUnderline(prog) {
    hlCtx.clearRect(0, 0, 860, 620);
    if (prog <= 0.01) { hlTex.needsUpdate = true; return; }
    hlCtx.strokeStyle = 'rgba(234, 179, 8, 0.96)';
    hlCtx.lineWidth = 18; hlCtx.lineCap = 'round';
    hlCtx.beginPath();
    hlCtx.moveTo(116, 326);
    hlCtx.lineTo(116 + 448 * Math.min(1, prog), 324);
    hlCtx.stroke();
    hlTex.needsUpdate = true;
  }
  const hlMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.92, 0.66),
    new THREE.MeshBasicMaterial({ map: hlTex, transparent: true, depthWrite: false })
  );
  hlMesh.position.z = 0.009;
  g.add(paper, hlMesh);
  return { group: g, updateUnderline };
}

// 3. Teko Enamel Putih Bergaris Biru
export function makeEnamelTeapot3D() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.19, 0.30, 20),
    new THREE.MeshStandardMaterial({ color: '#F8FAFC', roughness: 0.25 })
  );
  body.position.y = 0.15; body.castShadow = true;
  const stripe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.172, 0.176, 0.045, 20),
    new THREE.MeshStandardMaterial({ color: '#1D4ED8', roughness: 0.3 })
  );
  stripe.position.y = 0.24;
  const lid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.16, 0.04, 20),
    new THREE.MeshStandardMaterial({ color: '#1D4ED8', roughness: 0.3 })
  );
  lid.position.y = 0.32;
  const spout = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.045, 0.16, 12),
    new THREE.MeshStandardMaterial({ color: '#F8FAFC', roughness: 0.25 })
  );
  spout.position.set(0.18, 0.20, 0); spout.rotation.z = -0.75;
  g.add(body, stripe, lid, spout);
  return g;
}

// 4. Gelas Kaca Bening isi Teh + Level Dinamis
export function makeGlassTeaCup3D() {
  const g = new THREE.Group();
  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.078, 0.065, 0.16, 16),
    new THREE.MeshStandardMaterial({ color: '#E0F2FE', transparent: true, opacity: 0.45, roughness: 0.15 })
  );
  glass.position.y = 0.08; glass.castShadow = true;
  const tea = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.058, 0.10, 16),
    new THREE.MeshStandardMaterial({ color: '#B45309', roughness: 0.25 })
  );
  tea.position.y = 0.058;
  g.add(glass, tea);
  return { group: g, tea };
}

// 5. Kaleng Biskuit Bundar Merah
export function makeBiscuitTin3D() {
  const g = new THREE.Group();
  const tin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.17, 24),
    new THREE.MeshStandardMaterial({ color: '#DC2626', roughness: 0.3, metalness: 0.35 })
  );
  tin.position.y = 0.085; tin.castShadow = true;
  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(0.244, 0.244, 0.04, 24),
    new THREE.MeshStandardMaterial({ color: '#FACC15', roughness: 0.3, metalness: 0.5 })
  );
  band.position.y = 0.145;
  g.add(tin, band);
  return g;
}

// 6. Tumpukan Koran
export function makeNewspaperStack3D() {
  const g = new THREE.Group();
  const stack = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.13, 0.28),
    new THREE.MeshStandardMaterial({ color: '#CBD5E1', roughness: 0.88 })
  );
  stack.position.y = 0.065; stack.castShadow = true;
  const topPrint = makeCanvasTex(256, 180, (ctx, w, h) => {
    ctx.fillStyle = '#E2E8F0'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#334155'; ctx.fillRect(18, 18, w - 36, 26);
    ctx.fillStyle = '#64748B';
    for (let y = 62; y < h - 20; y += 18) ctx.fillRect(18, y, w - 36, 8);
  }).tex;
  const top = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.26), new THREE.MeshBasicMaterial({ map: topPrint }));
  top.rotation.x = -Math.PI / 2; top.position.y = 0.132;
  g.add(stack, top);
  return g;
}

// 7. Mug Putih Rani
export function makeWhiteMug3D() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.070, 0.15, 16),
    new THREE.MeshStandardMaterial({ color: '#F8FAFC', roughness: 0.3 })
  );
  body.position.y = 0.075; body.castShadow = true;
  const handle = new THREE.Mesh(
    new THREE.TorusGeometry(0.042, 0.012, 8, 16, Math.PI),
    new THREE.MeshStandardMaterial({ color: '#F8FAFC', roughness: 0.3 })
  );
  handle.rotation.z = -Math.PI / 2; handle.position.set(0.075, 0.075, 0);
  g.add(body, handle);
  return g;
}

// 8. Foto Rani Berbingkai di Dinding L1
export function makeFramedPhoto3D() {
  const g = new THREE.Group();
  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.72, 0.04),
    new THREE.MeshStandardMaterial({ color: '#78350F', roughness: 0.6 })
  );
  const photoTex = makeCanvasTex(280, 360, (ctx, w, h) => {
    ctx.fillStyle = '#E0E7FF'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#9B8FD6'; roundRect(ctx, 76, 220, 128, 140, 20); ctx.fill();
    ctx.fillStyle = '#1E2028'; ctx.beginPath(); ctx.arc(140, 142, 64, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillRect(76, 140, 128, 86);
    ctx.fillStyle = '#C99062'; ctx.strokeStyle = '#1A1A1A'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(140, 152, 48, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1E2028'; ctx.beginPath(); ctx.arc(140, 134, 48, Math.PI, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#1A1A1A'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(122, 154, 7, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    ctx.beginPath(); ctx.arc(158, 154, 7, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  }).tex;
  const photo = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.58), new THREE.MeshBasicMaterial({ map: photoTex }));
  photo.position.z = 0.022;
  g.add(frame, photo);
  return g;
}

// 9. Jam Dinding Bulat (CircleGeometry planar +Z agar angka 12/3/6/9 selalu presisi!)
export function makeWallClock3D() {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 512;
  const ctx = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  let lastKey = '';
  function setTime(hours, minutes) {
    const k = `${Math.floor(hours)}:${Math.floor(minutes)}`;
    if (k === lastKey) return;
    lastKey = k;
    ctx.clearRect(0, 0, 512, 512);
    ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 22;
    ctx.beginPath(); ctx.arc(256, 256, 232, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      ctx.strokeStyle = '#334155'; ctx.lineWidth = i % 3 === 0 ? 10 : 5;
      ctx.beginPath();
      ctx.moveTo(256 + Math.cos(a) * 184, 256 + Math.sin(a) * 184);
      ctx.lineTo(256 + Math.cos(a) * 212, 256 + Math.sin(a) * 212);
      ctx.stroke();
    }
    ctx.fillStyle = '#0F172A'; ctx.font = '900 40px Montserrat, Arial Black, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('12', 256, 92); ctx.fillText('3', 420, 256);
    ctx.fillText('6', 256, 420); ctx.fillText('9', 92, 256);

    const ha = (((hours % 12) + minutes / 60) / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 18; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(256, 256);
    ctx.lineTo(256 + Math.cos(ha) * 116, 256 + Math.sin(ha) * 116); ctx.stroke();

    const ma = ((minutes % 60) / 60) * Math.PI * 2 - Math.PI / 2;
    ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 11;
    ctx.beginPath(); ctx.moveTo(256, 256);
    ctx.lineTo(256 + Math.cos(ma) * 168, 256 + Math.sin(ma) * 168); ctx.stroke();

    ctx.fillStyle = '#0F172A'; ctx.beginPath(); ctx.arc(256, 256, 14, 0, Math.PI * 2); ctx.fill();
    tex.needsUpdate = true;
  }
  setTime(19, 30);
  const group = new THREE.Group();
  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.40, 0.40, 0.06, 32),
    new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.45 })
  );
  rim.rotation.x = Math.PI / 2;
  const face = new THREE.Mesh(
    new THREE.CircleGeometry(0.38, 32),
    new THREE.MeshBasicMaterial({ map: tex })
  );
  face.position.z = 0.032;
  group.add(rim, face);
  return { mesh: group, setTime };
}

// 10. Spidol Kuning 3D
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
