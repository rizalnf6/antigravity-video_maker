import * as THREE from '/node_modules/three/build/three.module.js';

// ============================================================================
// LOCKED CANONICAL MODEL SHEET MODULE — "Kursi Plastik di Depan Rumah" (MODUL 6)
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
  kakek: '#B9794B',
  aldi:  '#C99062',
};

// ---------- SHARED FACE & EXPRESSION RENDERER (6 expressions, ZERO mouth animation!) ----------
// charId: 'kakek' | 'aldi'
export function drawCharacterHead(ctx, charId, opts = {}) {
  const { expr = 'netral', tears = 0, view = 'front', lookX = 0 } = opts;
  ctx.clearRect(0, 0, 384, 384);
  const cx = 192, cy = 218, r = charId === 'aldi' ? 78 : 82;
  const skin = SKIN_MAP[charId];
  const outline = '#1A1A1A';
  const fShift = view === 'side' ? 34 : (view === 'three_quarter' ? 18 : lookX * 7);

  if (view === 'back') {
    ctx.fillStyle = charId === 'kakek' ? '#1E2028' : '#D93025';
    ctx.strokeStyle = outline; ctx.lineWidth = 10;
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

  // Warm cheek tint when happy
  if (expr === 'lega' || expr === 'senyum_tipis' || expr === 'menangis') {
    ctx.fillStyle = 'rgba(235, 118, 118, 0.22)';
    if (view !== 'side') {
      ctx.beginPath(); ctx.ellipse(cx - 40 + fShift * 0.4, cy + 18, 14, 8, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.beginPath(); ctx.ellipse(cx + 40 + fShift * 0.4, cy + 18, 14, 8, 0, 0, Math.PI * 2); ctx.fill();
  }

  // Hair / Peci / SD Red Cap
  ctx.strokeStyle = outline; ctx.lineWidth = 9;
  if (charId === 'kakek') {
    // Silver-gray side hair & faded black peci ("peci hitam kusam")
    ctx.fillStyle = '#CBD5E1';
    ctx.beginPath();
    ctx.arc(cx, cy - 8, r + 3, Math.PI * 1.05, Math.PI * 1.95);
    ctx.fill(); ctx.stroke();
    // Faded black peci
    ctx.fillStyle = '#272932'; ctx.strokeStyle = outline; ctx.lineWidth = 9.5;
    roundRect(ctx, cx - 72, cy - r - 30, 144, 62, 16);
    ctx.fill(); ctx.stroke();
  } else {
    // Aldi: short black cropped hair ("rambut cepak") + Red elementary cap ("topi merah sekolah")
    ctx.fillStyle = '#1E2028';
    ctx.beginPath();
    ctx.arc(cx, cy - 8, r + 4, Math.PI * 1.02, Math.PI * 1.98);
    ctx.fill(); ctx.stroke();
    // Red cap crown
    ctx.fillStyle = '#D93025'; ctx.strokeStyle = outline; ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(cx, cy - 18, r + 8, Math.PI * 1.02, Math.PI * 1.98);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Cap visor brim & white SD patch
    ctx.fillStyle = '#B91C1C';
    roundRect(ctx, cx - r - 8 + fShift * 0.5, cy - 28, r * 2 + 16, 20, 9); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(cx - 18 + fShift * 0.3, cy - 72, 36, 20);
  }

  // Eyes & Eyebrows (ZERO mouth animation! Soft restrained tear shimmer for Kakek S8!)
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
      // Gentle glistening eyes ("mata berkaca" — NOT exaggerated crying!)
      ctx.fillStyle = outline;
      ctx.beginPath(); ctx.arc(ex, ey + 2, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#E0F2FE';
      ctx.beginPath(); ctx.arc(ex - 3, ey - 1.5, 4, 0, Math.PI * 2); ctx.fill();
      if (tears > 0.15) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.85)';
        ctx.beginPath(); ctx.ellipse(ex, ey + 12, 9.5, 3.6, 0, 0, Math.PI * 2); ctx.fill();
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

  // White eyebrows for Kakek ("alis putih"), dark for Aldi
  ctx.strokeStyle = charId === 'kakek' ? '#F8FAFC' : outline;
  ctx.lineWidth = charId === 'kakek' ? 9 : 7.5;
  const by = ey - 22;
  ctx.beginPath();
  if (expr === 'sedih' || expr === 'menangis') {
    if (drawLeft) { ctx.moveTo(exL - 15, by + 5); ctx.lineTo(exL + 13, by - 5); }
    ctx.moveTo(exR - 13, by - 5); ctx.lineTo(exR + 15, by + 5);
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

  // White mustache for Kakek ("kumis dan alis putih")
  if (charId === 'kakek') {
    ctx.fillStyle = '#F8FAFC'; ctx.strokeStyle = outline; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.ellipse(cx + fShift * 0.75, cy + 25, 24, 8, 0, Math.PI, Math.PI * 2); ctx.fill(); ctx.stroke();
  }

  // STATIC NEUTRAL CLOSED LINE MOUTH (NO MOUTH ANIMATION!)
  ctx.strokeStyle = outline; ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx - 12 + fShift * 0.6, cy + 40);
  ctx.lineTo(cx + 12 + fShift * 0.6, cy + 40);
  ctx.stroke();
}

// ---------- SHARED BODY RENDERERS ----------
export function drawKakekBody(ctx, w, h, opts = {}) {
  const { view = 'front' } = opts;
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2, outline = '#1A1A1A';
  const hw = view === 'side' ? 70 : 96; // thin frail elder ("tinggi, kurus")

  // Legs + sandals ("sandal jepit")
  const legPos = view === 'side' ? [cx] : [cx - 38, cx + 38];
  legPos.forEach((lx) => {
    ctx.fillStyle = '#B9794B'; ctx.strokeStyle = outline; ctx.lineWidth = 9.5;
    roundRect(ctx, lx - 14, h * 0.80, 28, h * 0.12, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#334155';
    roundRect(ctx, lx - 24, h * 0.90, 48, 22, 9); ctx.fill(); ctx.stroke();
  });

  // Dark green plaid sarung ("sarung kotak hijau tua #3A5F4B")
  ctx.save();
  roundRect(ctx, cx - hw * 0.92, h * 0.54, hw * 1.84, h * 0.30, 14);
  ctx.fillStyle = '#3A5F4B'; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.strokeStyle = '#254032'; ctx.lineWidth = 9;
  for (let gx = cx - 140; gx <= cx + 140; gx += 32) { ctx.beginPath(); ctx.moveTo(gx, h * 0.52); ctx.lineTo(gx, h * 0.86); ctx.stroke(); }
  for (let gy = h * 0.56; gy <= h * 0.85; gy += 30) { ctx.beginPath(); ctx.moveTo(cx - 140, gy); ctx.lineTo(cx + 140, gy); ctx.stroke(); }
  ctx.strokeStyle = '#86EFAC'; ctx.lineWidth = 2.5;
  for (let gx = cx - 124; gx <= cx + 140; gx += 64) { ctx.beginPath(); ctx.moveTo(gx, h * 0.52); ctx.lineTo(gx, h * 0.86); ctx.stroke(); }
  ctx.restore();
  ctx.strokeStyle = outline; ctx.lineWidth = 10.5; ctx.stroke();
  ctx.restore();

  // White oblong undershirt ("kaus oblong putih")
  ctx.fillStyle = '#F8FAFC'; ctx.strokeStyle = outline; ctx.lineWidth = 10.5;
  roundRect(ctx, cx - hw * 0.84, h * 0.22, hw * 1.68, h * 0.35, 22); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(cx, h * 0.23, 24, 0.1, Math.PI - 0.1); ctx.stroke();
}

export function drawAldiBody(ctx, w, h, opts = {}) {
  const { view = 'front', withBackpackStraps = true } = opts;
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2, outline = '#1A1A1A';
  const hw = view === 'side' ? 72 : 98;

  // Bare calves + black school shoes + white socks
  const legPos = view === 'side' ? [cx] : [cx - 35, cx + 35];
  legPos.forEach((lx) => {
    ctx.fillStyle = '#C99062'; ctx.strokeStyle = outline; ctx.lineWidth = 9.5;
    roundRect(ctx, lx - 15, h * 0.70, 30, h * 0.14, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    roundRect(ctx, lx - 16, h * 0.82, 32, h * 0.08, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1E293B';
    roundRect(ctx, lx - 24, h * 0.89, 48, 22, 9); ctx.fill(); ctx.stroke();
  });

  // Red elementary shorts ("seragam SD merah-putih")
  ctx.fillStyle = '#D93025'; ctx.strokeStyle = outline; ctx.lineWidth = 10;
  roundRect(ctx, cx - hw * 0.86, h * 0.54, hw * 1.72, h * 0.19, 14); ctx.fill(); ctx.stroke();

  // White SD shirt + red tie + orange backpack straps (#F28C28)
  ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = outline; ctx.lineWidth = 10;
  roundRect(ctx, cx - hw * 0.86, h * 0.22, hw * 1.72, h * 0.34, 18); ctx.fill(); ctx.stroke();
  // Red tie
  ctx.fillStyle = '#D93025'; ctx.lineWidth = 5.5;
  ctx.beginPath(); ctx.moveTo(cx - 10, h * 0.23); ctx.lineTo(cx + 10, h * 0.23); ctx.lineTo(cx + 14, h * 0.42); ctx.lineTo(cx, h * 0.48); ctx.lineTo(cx - 14, h * 0.42); ctx.closePath(); ctx.fill(); ctx.stroke();

  if (withBackpackStraps && view !== 'side') {
    ctx.fillStyle = '#F28C28'; ctx.strokeStyle = outline; ctx.lineWidth = 5;
    roundRect(ctx, cx - hw * 0.62, h * 0.22, 18, h * 0.30, 7); ctx.fill(); ctx.stroke();
    roundRect(ctx, cx + hw * 0.62 - 18, h * 0.22, 18, h * 0.30, 7); ctx.fill(); ctx.stroke();
  }
}

// ---------- 3D CHARACTER RIG FACTORY ----------
export function createCharacter(charId) {
  const heights = { kakek: 1.66, aldi: 1.34 };
  const widths  = { kakek: 0.88, aldi: 0.94 };
  const sleeveCols = { kakek: '#F8FAFC', aldi: '#FFFFFF' };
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
    if (charId === 'kakek') drawKakekBody(bodyCtx, 512, 768, opts);
    else drawAldiBody(bodyCtx, 512, 768, opts);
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
    piv.position.set(side * h * 0.135 * wScale, h * 0.78, 0.065);
    const armCv = document.createElement('canvas'); armCv.width = 180; armCv.height = 420;
    const armCtx = armCv.getContext('2d');
    const armTex = new THREE.CanvasTexture(armCv); armTex.colorSpace = THREE.SRGBColorSpace;
    const sleeveCol = sleeveCols[charId];
    armCtx.clearRect(0, 0, 180, 420);
    armCtx.strokeStyle = '#1A1A1A'; armCtx.lineWidth = 10;
    // Short sleeve white tees for both Kakek & Aldi
    armCtx.fillStyle = skin;
    roundRect(armCtx, 69, 130, 42, 190, 18); armCtx.fill(); armCtx.stroke();
    armCtx.fillStyle = sleeveCol;
    roundRect(armCtx, 58, 16, 64, 145, 22); armCtx.fill(); armCtx.stroke();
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
// LOCKED CANONICAL PROPS (Modul 6: 2 Identical Red Plastic Chairs, Analog Clock,
// Handwritten Schedule Note + Yellow Marker Circle, Cane, Tea Glasses, Cracker Jar, Orange Backpack)
// ============================================================================

export function makeRedPlasticChair3D() {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: '#D93025', roughness: 0.42 });
  // Seat
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.05, 0.44), mat);
  seat.position.y = 0.43; seat.castShadow = true; seat.receiveShadow = true;
  // Slatted backrest
  const backTop = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.05), mat);
  backTop.position.set(0, 0.79, -0.20); backTop.castShadow = true;
  [-0.17, 0, 0.17].forEach((bx) => {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.36, 0.04), mat);
    slat.position.set(bx, 0.61, -0.20); slat.castShadow = true; g.add(slat);
  });
  // Armrests (classic Indonesian plastic terrace chair!)
  [-0.22, 0.22].forEach((ax) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.42), mat);
    arm.position.set(ax, 0.61, -0.01); arm.castShadow = true; g.add(arm);
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.18, 0.05), mat);
    post.position.set(ax, 0.52, 0.17); g.add(post);
  });
  // 4 Legs
  [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.018, 0.43, 10), mat);
    leg.position.set(lx, 0.215, lz); leg.castShadow = true; g.add(leg);
  });
  g.add(seat, backTop);
  return g;
}

export function makeAnalogClock3D() {
  const cv = document.createElement('canvas'); cv.width = 384; cv.height = 384;
  const ctx = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;

  let lastT = '';
  function setTime(hour24, min) {
    const key = `${hour24}:${Math.round(min)}`;
    if (key === lastT) return;
    lastT = key;
    const cx = 192, cy = 192, r = 170;
    ctx.clearRect(0, 0, 384, 384);
    ctx.fillStyle = '#FFFBEB'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#451A03'; ctx.lineWidth = 18; ctx.stroke();

    // Clear 12 hour numerals & tick marks for easy readability!
    ctx.fillStyle = '#1E293B'; ctx.font = '900 28px Montserrat, Arial, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let h = 1; h <= 12; h++) {
      const a = (h / 12) * Math.PI * 2 - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * (r - 20), cy + Math.sin(a) * (r - 20));
      ctx.lineTo(cx + Math.cos(a) * (r - 8), cy + Math.sin(a) * (r - 8));
      ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 5; ctx.stroke();
      if (h % 3 === 0 || h === 2 || h === 8 || h === 11) {
        ctx.fillText(String(h), cx + Math.cos(a) * (r - 44), cy + Math.sin(a) * (r - 44));
      }
    }

    // Hour hand + Minute hand (thick crisp contrast!)
    const hAngle = (((hour24 % 12) + min / 60) / 12) * Math.PI * 2 - Math.PI / 2;
    const mAngle = (min / 60) * Math.PI * 2 - Math.PI / 2;
    ctx.strokeStyle = '#0F172A'; ctx.lineCap = 'round';
    ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(hAngle) * 86, cy + Math.sin(hAngle) * 86); ctx.stroke();
    ctx.lineWidth = 9;  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(mAngle) * 126, cy + Math.sin(mAngle) * 126); ctx.stroke();
    ctx.fillStyle = '#DC2626'; ctx.beginPath(); ctx.arc(cx, cy, 11, 0, Math.PI * 2); ctx.fill();
    tex.needsUpdate = true;
  }
  setTime(14, 40);

  const g = new THREE.Group();
  const face = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.05, 32),
    [
      new THREE.MeshStandardMaterial({ color: '#451A03', roughness: 0.5 }),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45, emissiveMap: tex, emissive: '#ffffff', emissiveIntensity: 0.22 }),
      new THREE.MeshStandardMaterial({ color: '#451A03' }),
    ]
  );
  face.rotation.x = Math.PI / 2;
  g.add(face);
  return { group: g, setTime };
}

export function makeScheduleNote3D() {
  const cv = document.createElement('canvas'); cv.width = 640; cv.height = 460;
  const ctx = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;

  let lastP = -1;
  function setHighlightCircle(circleP = 0) {
    const qp = Math.round(circleP * 24) / 24;
    if (qp === lastP) return;
    lastP = qp;

    const W = 640, H = 460;
    ctx.clearRect(0, 0, W, H);
    // Slightly aged cream lined paper
    ctx.fillStyle = '#FEF9C3'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#1A1A1A'; ctx.lineWidth = 10; ctx.strokeRect(5, 5, W - 10, H - 10);

    // Subtle ruled lines
    ctx.strokeStyle = '#BAE6FD'; ctx.lineWidth = 3;
    for (let y = 120; y < 410; y += 54) { ctx.beginPath(); ctx.moveTo(28, y); ctx.lineTo(W - 28, y); ctx.stroke(); }

    // Semi-transparent tape ONLY at the 2 top corners (NEVER covering the text!)
    ctx.fillStyle = 'rgba(226, 232, 240, 0.85)'; ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 2;
    ctx.save(); ctx.translate(54, 24); ctx.rotate(-0.45); ctx.fillRect(-36, -14, 72, 28); ctx.strokeRect(-36, -14, 72, 28); ctx.restore();
    ctx.save(); ctx.translate(W - 54, 24); ctx.rotate(0.45); ctx.fillRect(-36, -14, 72, 28); ctx.strokeRect(-36, -14, 72, 28); ctx.restore();

    // Clear handwritten text ("JADWAL PULANG ALDI" / "SENIN - JUMAT: 14.45")
    ctx.fillStyle = '#1E293B'; ctx.textAlign = 'center';
    ctx.font = '900 44px Montserrat, Arial Black, sans-serif';
    ctx.fillText('JADWAL PULANG ALDI', W / 2, 160);
    ctx.font = '800 42px Montserrat, Arial Black, sans-serif';
    ctx.fillStyle = '#0F172A';
    ctx.fillText('SENIN - JUMAT:', W / 2 - 86, 282);
    ctx.fillStyle = '#B91C1C'; ctx.font = '900 54px Montserrat, Arial Black, sans-serif';
    ctx.fillText('14.45', W / 2 + 165, 286);

    // Animated yellow marker circling "14.45" on S5 (34.0-35.2s!)
    if (qp > 0.01) {
      ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 14; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.ellipse(W / 2 + 165, 268, 108, 52, -0.05, -Math.PI * 0.4, -Math.PI * 0.4 + Math.PI * 2.1 * Math.min(1, qp));
      ctx.stroke();
    }
    tex.needsUpdate = true;
  }
  setHighlightCircle(0);

  const g = new THREE.Group();
  const sheet = new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 0.30),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.72, emissiveMap: tex, emissive: '#ffffff', emissiveIntensity: 0.28 })
  );
  sheet.castShadow = true;
  g.add(sheet);
  return { group: g, setHighlightCircle };
}

export function makeBambooCane3D() {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: '#B4823E', roughness: 0.55 });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.015, 0.88, 10), mat);
  shaft.position.y = 0.44; shaft.castShadow = true;
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.017, 10, 16, Math.PI), mat);
  handle.position.set(0.055, 0.88, 0);
  g.add(shaft, handle);
  return g;
}

export function makeTeaGlass3D() {
  const g = new THREE.Group();
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.034, 0.11, 14), new THREE.MeshStandardMaterial({ color: '#E0F2FE', transparent: true, opacity: 0.65, roughness: 0.15 }));
  glass.position.y = 0.055;
  const tea = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.032, 0.075, 14), new THREE.MeshStandardMaterial({ color: '#B45309', roughness: 0.2 }));
  tea.position.y = 0.042;
  g.add(glass, tea);
  return g;
}

export function makeCrackersJar3D() {
  const g = new THREE.Group();
  const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.18, 16), new THREE.MeshStandardMaterial({ color: '#E2E8F0', transparent: true, opacity: 0.55 }));
  jar.position.y = 0.09;
  const kerupuk = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), new THREE.MeshStandardMaterial({ color: '#FEF08A', roughness: 0.85 }));
  kerupuk.position.y = 0.07;
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.096, 0.096, 0.03, 16), new THREE.MeshStandardMaterial({ color: '#2563EB', roughness: 0.35 }));
  lid.position.y = 0.19;
  g.add(jar, kerupuk, lid);
  return g;
}

export function makeOrangeBackpack3D() {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: '#F28C28', roughness: 0.65 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.30, 0.14), mat);
  body.position.y = 0.15; body.castShadow = true;
  const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.04), new THREE.MeshStandardMaterial({ color: '#D97706', roughness: 0.65 }));
  pocket.position.set(0, 0.10, 0.08);
  g.add(body, pocket);
  return g;
}

export function makeShoppingBag3D() {
  const g = new THREE.Group();
  const bag = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.10), new THREE.MeshStandardMaterial({ color: '#F8FAFC', roughness: 0.5 }));
  bag.position.y = 0.11; bag.castShadow = true;
  const veggie = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), new THREE.MeshStandardMaterial({ color: '#16A34A' }));
  veggie.position.set(0.02, 0.22, 0);
  g.add(bag, veggie);
  return g;
}
