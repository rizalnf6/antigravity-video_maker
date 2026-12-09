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
  cv.width = w;
  cv.height = h;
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

  // Palm
  ctx.beginPath();
  ctx.ellipse(0, 0, 17, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 5 clear fingers (thumb + index, middle, ring, pinky)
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
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.strokeStyle = skin;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  ctx.restore();
}

// Expressions locked: 'netral' | 'senyum_tipis' | 'kaget' | 'sedih' | 'menangis' | 'lega'
export function drawFaceCanvas(ctx, w, h, cfg) {
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2, cy = h / 2 + 10;
  const rx = 104, ry = 100;
  const { skin, isIbu = false, expr = 'netral', tears = false, view = 'front', lookX = 0 } = cfg;
  const eyeShift = (view === 'side' ? 28 : view === 'three_quarter' ? 12 : 0) + lookX * 7;
  const outline = '#1A1A1A';

  ctx.strokeStyle = outline;
  ctx.lineWidth = 10;

  // Low bun behind head for Ibu
  if (isIbu) {
    ctx.fillStyle = '#181C24';
    const bunX = view === 'side' ? cx - 96 : cx - 44;
    const bunY = cy + 36;
    ctx.beginPath();
    ctx.arc(bunX, bunY, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Ears (side hidden for pure side facing right, otherwise both ears)
  ctx.fillStyle = skin;
  if (view !== 'side') {
    ctx.beginPath(); ctx.ellipse(cx - rx + 2, cy + 6, 15, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.beginPath(); ctx.ellipse(cx + rx - 2, cy + 6, 15, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Head circle
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Hair cap
  ctx.fillStyle = '#181C24';
  if (isIbu) {
    // Low parted hair cap
    ctx.beginPath();
    ctx.arc(cx, cy - 10, rx + 4, Math.PI * 0.96, Math.PI * 2.04);
    ctx.quadraticCurveTo(cx + 35, cy - 68, cx + 6, cy - 52);
    ctx.quadraticCurveTo(cx - 42, cy - 66, cx - rx - 4, cy - 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // Dika: cepak hitam dengan SATU jambul khas di depan
    ctx.beginPath();
    ctx.arc(cx, cy - 12, rx + 3, Math.PI * 0.98, Math.PI * 2.02);
    ctx.quadraticCurveTo(cx + 34, cy - 58, cx + 12, cy - 50);
    // Single signature jambul lock
    ctx.quadraticCurveTo(cx + 18, cy - 92, cx - 22, cy - 82);
    ctx.quadraticCurveTo(cx - 4, cy - 52, cx - rx - 3, cy - 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Little top jambul tuft silhouette
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy - ry + 2);
    ctx.quadraticCurveTo(cx + 10, cy - ry - 26, cx + 28, cy - ry + 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Eyes (Zero mouth animation; static relaxed neutral line)
  const exL = view === 'side' ? cx + 18 : cx - 34 + eyeShift * 0.65;
  const exR = view === 'side' ? cx + 62 : cx + 34 + eyeShift * 0.65;
  const ey = cy - 4;
  const eyesList = view === 'side' ? [exR] : [exL, exR];

  eyesList.forEach((ex) => {
    if (expr === 'lega' || expr === 'senyum_tipis') {
      // Warm happy curved crescent eyes
      ctx.strokeStyle = outline;
      ctx.lineWidth = 8.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(ex, ey + 6, expr === 'lega' ? 16 : 14, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    } else if (expr === 'kaget') {
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = outline;
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(ex, ey, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#111827';
      ctx.beginPath(); ctx.arc(ex + lookX * 2, ey, 7.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(ex + 3, ey - 3, 2.8, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = outline;
      ctx.lineWidth = 6.5;
      ctx.beginPath(); ctx.ellipse(ex, ey, 14, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#111827';
      ctx.beginPath(); ctx.arc(ex + lookX * 3, ey + (expr === 'sedih' ? 2 : 0), 7.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(ex + 2.5, ey - 3.5, 2.6, 0, Math.PI * 2); ctx.fill();
    }
  });

  // Expressive Brows (CRITICAL for G13 zero mouth animation!)
  ctx.strokeStyle = outline;
  ctx.lineWidth = 7.5;
  ctx.lineCap = 'round';
  eyesList.forEach((ex, idx) => {
    const sideSign = view === 'side' ? 1 : (idx === 0 ? -1 : 1);
    ctx.beginPath();
    if (expr === 'kaget') {
      ctx.moveTo(ex - 16, ey - 28); ctx.quadraticCurveTo(ex, ey - 36, ex + 16, ey - 28);
    } else if (expr === 'sedih' || expr === 'menangis') {
      ctx.moveTo(ex - 14 * sideSign, ey - 17); ctx.lineTo(ex + 14 * sideSign, ey - 24);
    } else if (expr === 'lega' || expr === 'senyum_tipis') {
      ctx.moveTo(ex - 14, ey - 21); ctx.quadraticCurveTo(ex, ey - 26, ex + 14, ey - 21);
    } else {
      ctx.moveTo(ex - 14, ey - 22); ctx.lineTo(ex + 14, ey - 22);
    }
    ctx.stroke();
  });

  // Tears for 'menangis' or tears===true
  if (tears || expr === 'menangis') {
    ctx.fillStyle = '#38BDF8';
    ctx.strokeStyle = '#0284C7';
    ctx.lineWidth = 3.5;
    eyesList.forEach((ex) => {
      ctx.beginPath();
      ctx.ellipse(ex + 4, ey + 21, 7.5, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  }

  // Soft blush on warm smile/tasting moments
  if (expr === 'lega' || expr === 'senyum_tipis') {
    ctx.fillStyle = 'rgba(244, 114, 182, 0.25)';
    eyesList.forEach((ex) => {
      ctx.beginPath(); ctx.ellipse(ex, ey + 24, 15, 8, 0, 0, Math.PI * 2); ctx.fill();
    });
  }

  // Static neutral mouth line (ZERO animation per G13)
  ctx.strokeStyle = outline;
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  const mx = view === 'side' ? cx + 44 : cx + eyeShift * 0.4;
  ctx.beginPath();
  ctx.moveTo(mx - 14, cy + 44);
  ctx.lineTo(mx + 14, cy + 44);
  ctx.stroke();
}

export function drawIbuBody(ctx, w, h, opts = {}) {
  const { view = 'front' } = opts;
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2, outline = '#1A1A1A';
  const hw = view === 'side' ? 76 : 104;

  // Feet & Brown Sandals ("sandal cokelat")
  const feet = view === 'side' ? [cx] : [cx - 34, cx + 34];
  feet.forEach((fx) => {
    ctx.fillStyle = '#B9794B'; ctx.strokeStyle = outline; ctx.lineWidth = 9;
    roundRect(ctx, fx - 14, h * 0.84, 28, h * 0.06, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#6B4423';
    roundRect(ctx, fx - 22, h * 0.89, 44, 22, 10); ctx.fill(); ctx.stroke();
  });

  // Neck connecting head & shoulders seamlessly (zero floating gap!)
  ctx.fillStyle = '#B9794B'; ctx.strokeStyle = outline; ctx.lineWidth = 8.5;
  roundRect(ctx, cx - 22, h * 0.05, 44, h * 0.20, 10); ctx.fill(); ctx.stroke();

  // Daster Hijau Sage #748B66 ("daster hijau sage #748B66")
  ctx.fillStyle = '#748B66'; ctx.strokeStyle = outline; ctx.lineWidth = 10.5;
  ctx.beginPath();
  ctx.moveTo(cx - hw * 0.86, h * 0.22);
  ctx.lineTo(cx + hw * 0.86, h * 0.22);
  ctx.lineTo(cx + hw * 0.96, h * 0.86);
  ctx.lineTo(cx - hw * 0.96, h * 0.86);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Subtle cream neck trim
  ctx.strokeStyle = '#E8DFCA'; ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, h * 0.22, 28, 0.1, Math.PI - 0.1);
  ctx.stroke();

  // Celemek Krem #D8C3A5 ("celemek krem #D8C3A5")
  const apW = view === 'side' ? 78 : 118;
  ctx.fillStyle = '#D8C3A5'; ctx.strokeStyle = outline; ctx.lineWidth = 9;
  roundRect(ctx, cx - apW / 2, h * 0.30, apW, h * 0.44, 14);
  ctx.fill();
  ctx.stroke();

  // Apron neck strap & pocket
  ctx.strokeStyle = '#1A1A1A'; ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.moveTo(cx - apW * 0.34, h * 0.30); ctx.lineTo(cx - apW * 0.22, h * 0.22);
  ctx.moveTo(cx + apW * 0.34, h * 0.30); ctx.lineTo(cx + apW * 0.22, h * 0.22);
  ctx.stroke();
  ctx.fillStyle = '#C9B190';
  roundRect(ctx, cx - apW * 0.28, h * 0.50, apW * 0.56, 44, 8);
  ctx.fill(); ctx.stroke();
}

export function drawDikaBody(ctx, w, h, opts = {}) {
  const { view = 'front', bag = false } = opts;
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2, outline = '#1A1A1A';
  const hw = view === 'side' ? 68 : 96;

  // Legs & Abu Pants ("celana abu") + home shoes
  const legPos = view === 'side' ? [cx] : [cx - 34, cx + 34];
  legPos.forEach((lx) => {
    ctx.fillStyle = '#64748B'; ctx.strokeStyle = outline; ctx.lineWidth = 10;
    roundRect(ctx, lx - 22, h * 0.55, 44, h * 0.34, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#334155';
    roundRect(ctx, lx - 24, h * 0.89, 48, 22, 10); ctx.fill(); ctx.stroke();
  });

  // Neck connecting head & shoulders seamlessly (zero floating gap!)
  ctx.fillStyle = '#C99062'; ctx.strokeStyle = outline; ctx.lineWidth = 8.5;
  roundRect(ctx, cx - 20, h * 0.05, 40, h * 0.20, 10); ctx.fill(); ctx.stroke();

  // Kaus Biru Pudar #547CA6 ("kaus biru pudar #547CA6")
  ctx.fillStyle = '#547CA6'; ctx.strokeStyle = outline; ctx.lineWidth = 10.5;
  roundRect(ctx, cx - hw * 0.88, h * 0.22, hw * 1.76, h * 0.36, 18);
  ctx.fill();
  ctx.stroke();

  // Collar detail
  ctx.strokeStyle = '#3B5C80'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(cx, h * 0.22, 26, 0.15, Math.PI - 0.15); ctx.stroke();

  // Tas Sekolah Merah Bata #A85442 ONLY when bag===true (S3)
  if (bag) {
    ctx.fillStyle = '#A85442'; ctx.strokeStyle = outline; ctx.lineWidth = 9;
    if (view === 'side') {
      roundRect(ctx, cx - hw - 36, h * 0.24, 52, 124, 14); ctx.fill(); ctx.stroke();
    } else {
      // Shoulder strap across chest + side backpack peek
      ctx.strokeStyle = '#8C4333'; ctx.lineWidth = 14;
      ctx.beginPath(); ctx.moveTo(cx - hw * 0.62, h * 0.22); ctx.lineTo(cx - hw * 0.58, h * 0.52); ctx.stroke();
      ctx.fillStyle = '#A85442'; ctx.strokeStyle = outline; ctx.lineWidth = 9;
      roundRect(ctx, cx - hw * 1.05, h * 0.26, 44, 118, 12); ctx.fill(); ctx.stroke();
    }
  }
}

function makeLimbGroup(color, skin, len, dir = 1, sleeveColor = null) {
  const g = new THREE.Group();
  const { tex } = makeCanvasTex(96, 220, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = color; ctx.strokeStyle = '#1A1A1A'; ctx.lineWidth = 10;
    roundRect(ctx, 26, 12, w - 52, h - 66, 20); ctx.fill(); ctx.stroke();
    if (sleeveColor) {
      ctx.fillStyle = sleeveColor;
      roundRect(ctx, 24, 10, w - 48, 86, 18); ctx.fill(); ctx.stroke();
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
    ibu:  { h: 1.56, skin: '#B9794B', isIbu: true,  sleeve: '#748B66', drawBody: drawIbuBody },
    dika: { h: 1.46, skin: '#C99062', isIbu: false, sleeve: '#547CA6', drawBody: drawDikaBody },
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

  setBody({ view: 'front', bag: false });
  setFace('netral', false, 'front', 0);
  return { root, bodyMesh, headPivot, headMesh, armL, armR, setFace, setBody, h: sp.h };
}

// ============================================================================
// LOCKED CANONICAL PROPS 3D
// ============================================================================

export function makePlate3D(color = '#6096BA', rimColor = '#1E40AF') {
  const g = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.11, 0.032, 28),
    new THREE.MeshStandardMaterial({ color, roughness: 0.32 })
  );
  base.castShadow = true; base.receiveShadow = true;
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.155, 0.011, 10, 32),
    new THREE.MeshStandardMaterial({ color: rimColor, roughness: 0.35 })
  );
  rim.rotation.x = Math.PI / 2; rim.position.y = 0.014;
  const rice = new THREE.Mesh(
    new THREE.SphereGeometry(0.068, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
    new THREE.MeshStandardMaterial({ color: '#FFFDF7', roughness: 0.72 })
  );
  rice.scale.set(1.0, 0.62, 1.0); rice.position.set(-0.045, 0.014, 0.02);

  // Spinach serving group (bayam hijau di kuah bening)
  const spinachGrp = new THREE.Group();
  const broth = new THREE.Mesh(
    new THREE.CylinderGeometry(0.072, 0.068, 0.012, 18),
    new THREE.MeshStandardMaterial({ color: '#D9F99D', transparent: true, opacity: 0.72, roughness: 0.25 })
  );
  spinachGrp.add(broth);
  [[-0.02, 0.01, -0.01], [0.025, 0.014, 0.02], [-0.01, 0.016, 0.028], [0.018, 0.012, -0.022]].forEach(([lx, ly, lz]) => {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), new THREE.MeshStandardMaterial({ color: '#15803D', roughness: 0.65 }));
    leaf.scale.set(1.2, 0.4, 0.85); leaf.position.set(lx, ly, lz);
    spinachGrp.add(leaf);
  });
  spinachGrp.position.set(0.045, 0.016, -0.015);
  spinachGrp.visible = false;

  g.add(base, rim, rice, spinachGrp);
  return { group: g, spinachGrp };
}

// One Whole Fried Chicken Drumstick + Thigh Connected ("paha atas dan bawah tersambung")
// Supports state transitions: 'full' | 'pinched' (crisp skin gap missing S4-S7) | 'split' (divided at joint!)
export function makeChickenLeg3D() {
  const g = new THREE.Group();
  const meatMat = new THREE.MeshStandardMaterial({ color: '#C67D34', roughness: 0.58 });
  const skinMat = new THREE.MeshStandardMaterial({ color: '#E5A952', roughness: 0.42 });
  const underSkinMat = new THREE.MeshStandardMaterial({ color: '#FDE68A', roughness: 0.62 });
  const boneMat = new THREE.MeshStandardMaterial({ color: '#FFFBEB', roughness: 0.50 });

  // Upper thigh (paha atas, crispest skin piece!)
  const upperGrp = new THREE.Group();
  const thighBody = new THREE.Mesh(new THREE.SphereGeometry(0.042, 16, 12), meatMat);
  thighBody.scale.set(1.35, 0.72, 1.05); thighBody.castShadow = true;
  const crispSkinFull = new THREE.Mesh(new THREE.SphereGeometry(0.043, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), skinMat);
  crispSkinFull.scale.set(1.28, 0.45, 0.96); crispSkinFull.position.y = 0.018;
  // Smaller skin pieces for continuous pinched & half-returned states
  const pinchedPatch = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 8), underSkinMat);
  pinchedPatch.scale.set(1.1, 0.32, 0.9); pinchedPatch.position.set(0.015, 0.024, 0);
  pinchedPatch.visible = false;

  upperGrp.add(thighBody, crispSkinFull, pinchedPatch);
  upperGrp.position.set(-0.024, 0.022, 0);

  // Lower drumstick (paha bawah)
  const lowerGrp = new THREE.Group();
  const drum = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, 0.056, 8, 14), meatMat);
  drum.rotation.z = Math.PI / 2; drum.castShadow = true;
  const bone = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.012, 0.036, 10), boneMat);
  bone.rotation.z = Math.PI / 2; bone.position.x = 0.052;
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 10), boneMat);
  knob.position.x = 0.070;
  lowerGrp.add(drum, bone, knob);
  lowerGrp.position.set(0.028, 0.018, 0);

  // Small detached crisp skin bite (placed near edge of plate or returned in S9!)
  const crispBite = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), skinMat);
  crispBite.scale.set(1.3, 0.5, 1.1);
  crispBite.visible = false;

  g.add(upperGrp, lowerGrp, crispBite);

  function setSkinState(state = 'full') {
    if (state === 'full') {
      crispSkinFull.visible = true;
      crispSkinFull.scale.set(1.28, 0.45, 0.96);
      pinchedPatch.visible = false;
    } else if (state === 'pinched') {
      crispSkinFull.visible = true;
      crispSkinFull.scale.set(1.02, 0.42, 0.85);
      pinchedPatch.visible = true;
    } else if (state === 'half_skin') {
      crispSkinFull.visible = true;
      crispSkinFull.scale.set(0.75, 0.40, 0.72);
      pinchedPatch.visible = true;
    }
  }

  return { group: g, upperGrp, lowerGrp, crispBite, setSkinState };
}

export function makeTudungSaji3D() {
  const g = new THREE.Group();
  const { tex } = makeCanvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#D2A66E'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#9C713E'; c.lineWidth = 6;
    for (let y = 0; y < h; y += 22) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    for (let x = 0; x < w; x += 26) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
  });
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.52),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.78, side: THREE.DoubleSide })
  );
  dome.scale.set(1.0, 0.72, 1.0); dome.castShadow = true;
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.238, 0.012, 8, 28),
    new THREE.MeshStandardMaterial({ color: '#784F2A', roughness: 0.72 })
  );
  rim.rotation.x = Math.PI / 2;
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 12), new THREE.MeshStandardMaterial({ color: '#784F2A' }));
  knob.position.y = 0.175;
  g.add(dome, rim, knob);
  return g;
}

export function makeSpinachPot3D() {
  const g = new THREE.Group();
  const metalMat = new THREE.MeshStandardMaterial({ color: '#CBD5E1', metalness: 0.55, roughness: 0.35 });
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.125, 0.14, 24), metalMat);
  pot.position.y = 0.07; pot.castShadow = true;
  const handleL = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.008, 8, 16, Math.PI), metalMat);
  handleL.rotation.z = Math.PI / 2; handleL.position.set(-0.15, 0.10, 0);
  const handleR = handleL.clone();
  handleR.rotation.z = -Math.PI / 2; handleR.position.set(0.15, 0.10, 0);

  const soup = new THREE.Mesh(
    new THREE.CircleGeometry(0.132, 22),
    new THREE.MeshStandardMaterial({ color: '#ECFCCB', roughness: 0.25 })
  );
  soup.rotation.x = -Math.PI / 2; soup.position.y = 0.12;
  g.add(pot, handleL, handleR, soup);

  [[-0.04, 0.02], [0.03, -0.04], [0.05, 0.03], [-0.05, -0.03], [0, 0]].forEach(([lx, lz]) => {
    const lf = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), new THREE.MeshStandardMaterial({ color: '#15803D', roughness: 0.65 }));
    lf.scale.set(1.2, 0.35, 0.9); lf.position.set(lx, 0.124, lz);
    g.add(lf);
  });

  // Centong ladle resting in pot
  const ladle = new THREE.Group();
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.22, 8), metalMat);
  rod.position.y = 0.10;
  const cup = new THREE.Mesh(new THREE.SphereGeometry(0.030, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), metalMat);
  cup.rotation.x = Math.PI;
  ladle.add(rod, cup);
  ladle.position.set(0.04, 0.11, 0); ladle.rotation.z = -0.35;
  g.add(ladle);
  return { group: g, ladle };
}

export function makeUntukDikaCard3D() {
  const { tex } = makeCanvasTex(640, 420, (c, w, h) => {
    c.fillStyle = '#FFFFFF';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#1E293B';
    c.lineWidth = 10;
    c.strokeRect(5, 5, w - 10, h - 10);
    // ONLY "UNTUK DIKA" in bold black marker! Zero extra text per MODUL!
    c.fillStyle = '#0F172A';
    c.font = '900 84px Montserrat, Arial Black, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('UNTUK DIKA', w / 2, h / 2);
  });
  const card = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.30, 0.008),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.65, emissiveMap: tex, emissive: '#FFFFFF', emissiveIntensity: 0.24 })
  );
  card.castShadow = true;
  return card;
}

export function makeUtensil3D(type = 'spoon') {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: '#E2E8F0', metalness: 0.55, roughness: 0.30 });
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.005, 0.16), mat);
  g.add(shaft);
  if (type === 'spoon') {
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.020, 10, 8), mat);
    head.scale.set(0.85, 0.3, 1.3); head.position.z = -0.088;
    g.add(head);
  } else {
    [-0.010, 0, 0.010].forEach((tx) => {
      const tine = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.004, 0.036), mat);
      tine.position.set(tx, 0, -0.092);
      g.add(tine);
    });
  }
  return g;
}

export function makeBrickSchoolBag3D() {
  const g = new THREE.Group();
  const bagMat = new THREE.MeshStandardMaterial({ color: '#A85442', roughness: 0.72 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.38, 0.16), bagMat);
  body.position.y = 0.19; body.castShadow = true;
  const flap = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.14, 0.17), new THREE.MeshStandardMaterial({ color: '#8C4333', roughness: 0.74 }));
  flap.position.set(0, 0.28, 0.01);
  g.add(body, flap);
  return g;
}
