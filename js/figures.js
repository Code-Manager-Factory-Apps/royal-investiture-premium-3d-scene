import * as THREE from 'three';

/**
 * Create a procedural woven fabric normal/roughness canvas texture
 * so suits and uniforms read as rich textile rather than flat plastic.
 */
function createFabricTexture(baseHex, accentHex, scale = 8) {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = accentHex;
  for (let y = 0; y < size; y += 4) {
    for (let x = (y % 8 === 0 ? 0 : 2); x < size; x += 4) {
      ctx.fillRect(x, y, 2, 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(scale, scale);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Create a tie texture with subtle diagonal blue/teal pattern.
 */
function createTieTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#1b476b';
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = '#3c7da6';
  ctx.lineWidth = 4;
  for (let i = -size; i < size * 2; i += 14) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + size, size);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Build an anatomically proportioned 5-finger hand.
 * Local origin is at the wrist; fingers extend along +Y, palm faces +Z or -Z depending on side.
 */
function createHand(skinMat, { isPinching = false, mirror = 1 } = {}) {
  const hand = new THREE.Group();

  // Palm
  const palmGeo = new THREE.BoxGeometry(0.036, 0.082, 0.072);
  const palm = new THREE.Mesh(palmGeo, skinMat);
  palm.position.set(0, 0.042, 0);
  // Round the palm slightly via scale
  palm.scale.set(0.85, 1.0, 0.96);
  hand.add(palm);

  // Knuckle bridge
  const knuckleGeo = new THREE.CapsuleGeometry(0.015, 0.048, 6, 10);
  const knuckles = new THREE.Mesh(knuckleGeo, skinMat);
  knuckles.rotation.x = Math.PI / 2;
  knuckles.position.set(0, 0.082, 0);
  hand.add(knuckles);

  // Four fingers (index, middle, ring, pinky)
  const fingerSpecs = [
    { z: 0.024, len: 0.072, r: 0.0078, curl: isPinching ? 0.55 : 0.25 },
    { z: 0.008, len: 0.078, r: 0.0080, curl: isPinching ? 0.65 : 0.28 },
    { z: -0.009, len: 0.072, r: 0.0075, curl: isPinching ? 0.85 : 0.32 },
    { z: -0.025, len: 0.058, r: 0.0066, curl: isPinching ? 0.95 : 0.36 },
  ];

  fingerSpecs.forEach((spec, idx) => {
    const fRoot = new THREE.Group();
    fRoot.position.set(0, 0.084, spec.z * mirror);
    fRoot.rotation.z = -spec.curl * 0.55;

    const seg1 = new THREE.Mesh(
      new THREE.CapsuleGeometry(spec.r, spec.len * 0.52, 6, 8),
      skinMat
    );
    seg1.position.set(0, spec.len * 0.28, 0);
    fRoot.add(seg1);

    const fMid = new THREE.Group();
    fMid.position.set(0, spec.len * 0.56, 0);
    fMid.rotation.z = -spec.curl * 0.65;
    const seg2 = new THREE.Mesh(
      new THREE.CapsuleGeometry(spec.r * 0.88, spec.len * 0.42, 6, 8),
      skinMat
    );
    seg2.position.set(0, spec.len * 0.22, 0);
    fMid.add(seg2);

    // Subtle tip
    if (isPinching && idx === 0) {
      fRoot.rotation.z = -0.35;
      fMid.rotation.z = -0.45;
    }

    fRoot.add(fMid);
    hand.add(fRoot);
  });

  // Thumb
  const thumbRoot = new THREE.Group();
  thumbRoot.position.set(0.012, 0.032, 0.034 * mirror);
  if (isPinching) {
    thumbRoot.rotation.x = -0.42 * mirror;
    thumbRoot.rotation.z = -0.25;
  } else {
    thumbRoot.rotation.x = -0.28 * mirror;
    thumbRoot.rotation.z = -0.32;
  }
  const thumbSeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.0085, 0.044, 6, 8), skinMat);
  thumbSeg.position.set(0, 0.025, 0);
  thumbRoot.add(thumbSeg);
  hand.add(thumbRoot);

  return hand;
}

/**
 * Build a sculpted human head (local origin at base of skull/top of neck).
 * Face looks along +X in local space.
 */
function createHead(skinMat, hairMat, options = {}) {
  const {
    hasBeard = false,
    hasGlasses = false,
    hairStyle = 'older',
    eyeColor = '#3a4b5c',
  } = options;

  const head = new THREE.Group();

  // Cranium
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.102, 28, 22), skinMat);
  cranium.scale.set(1.06, 1.16, 0.92);
  cranium.position.set(-0.005, 0.115, 0);
  head.add(cranium);

  // Jaw & chin
  const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.082, 22, 18), skinMat);
  jaw.scale.set(1.08, 0.92, 0.82);
  jaw.position.set(0.018, 0.058, 0);
  head.add(jaw);

  // Brow ridge
  const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.072, 6, 10), skinMat);
  brow.rotation.x = Math.PI / 2;
  brow.position.set(0.086, 0.128, 0);
  head.add(brow);

  // Nose bridge & tip
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.048, 12), skinMat);
  nose.rotation.z = -Math.PI / 2.25;
  nose.position.set(0.108, 0.095, 0);
  head.add(nose);

  // Ears
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 10), skinMat);
    ear.scale.set(0.45, 1.15, 0.65);
    ear.position.set(-0.012, 0.102, side * 0.092);
    head.add(ear);
  });

  // Eyes (sclera + iris)
  const scleraMat = new THREE.MeshStandardMaterial({ color: '#f3f1ed', roughness: 0.25 });
  const irisMat = new THREE.MeshStandardMaterial({ color: eyeColor, roughness: 0.2 });
  [-1, 1].forEach((side) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.011, 12, 10), scleraMat);
    eye.position.set(0.088, 0.114, side * 0.032);
    head.add(eye);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.006, 10, 8), irisMat);
    iris.position.set(0.096, 0.114, side * 0.032);
    head.add(iris);

    // Eyebrows
    const eb = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.006, 0.028), hairMat);
    eb.position.set(0.094, 0.132, side * 0.032);
    head.add(eb);
  });

  // Hair
  if (hairStyle === 'older') {
    // Swept-back grey-white hair leaving high forehead, covering sides and clean nape
    const topHair = new THREE.Mesh(new THREE.SphereGeometry(0.103, 24, 18), hairMat);
    topHair.scale.set(1.06, 1.04, 0.94);
    topHair.position.set(-0.018, 0.135, 0);
    head.add(topHair);

    const backHair = new THREE.Mesh(new THREE.SphereGeometry(0.088, 20, 16), hairMat);
    backHair.scale.set(0.9, 1.15, 0.92);
    backHair.position.set(-0.042, 0.095, 0);
    head.add(backHair);

    [-1, 1].forEach((side) => {
      const temple = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.055, 0.02), hairMat);
      temple.position.set(-0.025, 0.125, side * 0.082);
      head.add(temple);
    });
  } else {
    // Full dark swept-back hair
    const topHair = new THREE.Mesh(new THREE.SphereGeometry(0.108, 24, 18), hairMat);
    topHair.scale.set(1.12, 1.06, 0.96);
    topHair.position.set(-0.012, 0.145, 0);
    head.add(topHair);

    const quiff = new THREE.Mesh(new THREE.CapsuleGeometry(0.034, 0.07, 8, 12), hairMat);
    quiff.rotation.x = Math.PI / 2;
    quiff.rotation.y = 0.15;
    quiff.position.set(0.046, 0.195, 0);
    head.add(quiff);

    const backHair = new THREE.Mesh(new THREE.SphereGeometry(0.094, 20, 16), hairMat);
    backHair.scale.set(0.95, 1.18, 0.94);
    backHair.position.set(-0.042, 0.098, 0);
    head.add(backHair);
  }

  // Full dark beard
  if (hasBeard) {
    const chinBeard = new THREE.Mesh(new THREE.SphereGeometry(0.078, 20, 16), hairMat);
    chinBeard.scale.set(1.06, 0.96, 0.86);
    chinBeard.position.set(0.028, 0.042, 0);
    head.add(chinBeard);

    const stache = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.045, 6, 10), hairMat);
    stache.rotation.x = Math.PI / 2;
    stache.position.set(0.096, 0.066, 0);
    head.add(stache);

    [-1, 1].forEach((side) => {
      const sideburn = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.048, 6, 10), hairMat);
      sideburn.position.set(0.025, 0.072, side * 0.076);
      head.add(sideburn);
    });
  }

  // Glasses
  if (hasGlasses) {
    const frameMat = new THREE.MeshStandardMaterial({
      color: '#4f555e',
      metalness: 0.85,
      roughness: 0.25,
    });
    const lensMat = new THREE.MeshPhysicalMaterial({
      color: '#dce8f2',
      transparent: true,
      opacity: 0.24,
      roughness: 0.05,
      metalness: 0.1,
    });

    [-1, 1].forEach((side) => {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.019, 0.0022, 8, 20), frameMat);
      rim.rotation.y = Math.PI / 2;
      rim.position.set(0.112, 0.114, side * 0.033);
      head.add(rim);

      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.018, 18), lensMat);
      lens.rotation.y = Math.PI / 2;
      lens.position.set(0.112, 0.114, side * 0.033);
      head.add(lens);

      const templeArm = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.003, 0.003), frameMat);
      templeArm.position.set(0.05, 0.116, side * 0.054);
      templeArm.rotation.y = side * -0.18;
      head.add(templeArm);
    });

    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.003, 0.028), frameMat);
    bridge.position.set(0.114, 0.116, 0);
    head.add(bridge);
  }

  return head;
}

/**
 * Build Figure A: Uniformed Man (Left, facing +X).
 * Total height ~1.76 m, standing solidly on Y=0.
 */
function createUniformedFigure() {
  const fig = new THREE.Group();
  fig.name = 'FigureA_Uniformed';

  const navyTex = createFabricTexture('#121824', '#1a2335', 10);
  const navyMat = new THREE.MeshStandardMaterial({
    map: navyTex,
    roughness: 0.68,
    metalness: 0.08,
  });
  const velvetMat = new THREE.MeshStandardMaterial({
    color: '#0e121b',
    roughness: 0.9,
    metalness: 0.02,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: '#d8b24c',
    metalness: 0.88,
    roughness: 0.24,
  });
  const redStripeMat = new THREE.MeshStandardMaterial({
    color: '#7c141c',
    roughness: 0.52,
    metalness: 0.08,
  });
  const shirtMat = new THREE.MeshStandardMaterial({ color: '#f2f3f5', roughness: 0.5 });
  const skinMat = new THREE.MeshStandardMaterial({ color: '#e5bca6', roughness: 0.56 });
  const hairMat = new THREE.MeshStandardMaterial({ color: '#d5d5d8', roughness: 0.72 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: '#111113', roughness: 0.22, metalness: 0.15 });

  // Legs & Trousers (full length, Y=0 to Y=0.88)
  [-1, 1].forEach((side) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.052, 0.82, 16), navyMat);
    leg.position.set(0, 0.45, side * 0.092);
    fig.add(leg);

    // Side seam stripe
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.78, 0.012), redStripeMat);
    stripe.position.set(0, 0.45, side * 0.148);
    fig.add(stripe);

    // Dress shoe
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.062, 0.096), shoeMat);
    shoe.position.set(0.045, 0.031, side * 0.092);
    fig.add(shoe);

    const toe = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 10), shoeMat);
    toe.scale.set(1.3, 0.65, 1.0);
    toe.position.set(0.145, 0.028, side * 0.092);
    fig.add(toe);
  });

  // Knee-length Tunic Skirt (Y=0.48 to Y=0.98)
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.225, 0.52, 24), navyMat);
  skirt.scale.set(0.84, 1, 1.12);
  skirt.position.set(0, 0.73, 0);
  fig.add(skirt);

  // Gold trim along tunic skirt hem & front edge
  const hemTrim = new THREE.Mesh(new THREE.TorusGeometry(0.224, 0.008, 8, 32), goldMat);
  hemTrim.rotation.x = Math.PI / 2;
  hemTrim.scale.set(0.84, 1.12, 1);
  hemTrim.position.set(0, 0.475, 0);
  fig.add(hemTrim);

  // Upper Torso / Tunic (Y=0.96 to Y=1.42) + Rounded Chest/Shoulder Dome
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.182, 0.162, 0.46, 24), navyMat);
  torso.scale.set(0.80, 1, 1.14);
  torso.position.set(0, 1.19, 0);
  fig.add(torso);

  const upperChest = new THREE.Mesh(new THREE.SphereGeometry(0.184, 24, 18), navyMat);
  upperChest.scale.set(0.80, 0.56, 1.14);
  upperChest.position.set(0, 1.40, 0);
  fig.add(upperChest);

  // Ceremonial gold front buttons
  for (let b = 0; b < 5; b++) {
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.009, 10, 8), goldMat);
    btn.position.set(0.146 - b * 0.003, 1.37 - b * 0.072, 0);
    fig.add(btn);
  }

  // Broad Shoulders
  const shoulders = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.34, 10, 16), navyMat);
  shoulders.rotation.x = Math.PI / 2;
  shoulders.position.set(0, 1.40, 0);
  fig.add(shoulders);

  // High Standing Collar with gold trim
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.085, 0.07, 20), velvetMat);
  collar.position.set(0.015, 1.485, 0);
  fig.add(collar);

  const collarTrim = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.0055, 8, 24), goldMat);
  collarTrim.rotation.x = Math.PI / 2;
  collarTrim.position.set(0.015, 1.515, 0);
  fig.add(collarTrim);

  // Neck & Head (inclined slightly forward looking at insignia)
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.062, 0.08, 16), skinMat);
  neck.position.set(0.025, 1.53, 0);
  neck.rotation.z = -0.12;
  fig.add(neck);

  const head = createHead(skinMat, hairMat, {
    hasBeard: false,
    hasGlasses: false,
    hairStyle: 'older',
    eyeColor: '#4b5d6b',
  });
  head.position.set(0.036, 1.545, 0);
  head.rotation.z = -0.18; // Head inclined toward the pinning hand & insignia
  fig.add(head);

  // Wide Gold Belt with Dark-Red Stripes (Y=0.97, proud of tunic waist to avoid z-fighting)
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.178, 0.178, 0.076, 28), goldMat);
  belt.scale.set(0.82, 1, 1.15);
  belt.position.set(0, 0.97, 0);
  fig.add(belt);

  [-0.017, 0.017].forEach((dy) => {
    const rStripe = new THREE.Mesh(new THREE.CylinderGeometry(0.183, 0.183, 0.014, 28), redStripeMat);
    rStripe.scale.set(0.82, 1, 1.15);
    rStripe.position.set(0, 0.97 + dy, 0);
    fig.add(rStripe);
  });

  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.08, 0.07), goldMat);
  buckle.position.set(0.146, 0.97, 0);
  fig.add(buckle);

  // Gold Epaulettes with Crown Emblem on both shoulders (camera sees +Z right shoulder)
  [-1, 1].forEach((side) => {
    const ep = new THREE.Group();
    ep.position.set(0.005, 1.475, side * 0.195);
    ep.rotation.x = side * 0.18;

    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.018, 0.135), goldMat);
    ep.add(pad);

    const fringe = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.022, 14), goldMat);
    fringe.position.set(0, -0.002, side * 0.055);
    ep.add(fringe);

    // Miniature crown emblem
    const crownBase = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.013, 0.018, 10), goldMat);
    crownBase.position.set(0, 0.016, 0);
    ep.add(crownBase);

    fig.add(ep);
  });

  // Braided Gold Aiguillette / Sash Cord draped neatly along right shoulder (+Z) and chest
  const cordCurve1 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.02, 1.46, 0.175),
    new THREE.Vector3(0.105, 1.33, 0.175),
    new THREE.Vector3(0.128, 1.20, 0.135),
    new THREE.Vector3(0.06, 1.14, 0.165),
    new THREE.Vector3(-0.02, 1.25, 0.185),
    new THREE.Vector3(-0.01, 1.45, 0.175),
  ]);
  const cord1 = new THREE.Mesh(new THREE.TubeGeometry(cordCurve1, 42, 0.012, 10, false), goldMat);
  fig.add(cord1);

  const cordCurve2 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.04, 1.45, 0.155),
    new THREE.Vector3(0.135, 1.34, 0.085),
    new THREE.Vector3(0.145, 1.24, 0.03),
    new THREE.Vector3(0.125, 1.18, -0.01),
  ]);
  const cord2 = new THREE.Mesh(new THREE.TubeGeometry(cordCurve2, 28, 0.010, 8, false), goldMat);
  fig.add(cord2);

  // Small gold winged badge on right upper arm/shoulder
  const wingBadge = new THREE.Group();
  wingBadge.position.set(0.02, 1.35, 0.232);
  const badgeCore = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8), goldMat);
  const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.01, 0.008), goldMat);
  wingL.position.set(-0.02, 0.004, 0);
  wingL.rotation.z = 0.2;
  const wingR = wingL.clone();
  wingR.position.set(0.02, 0.004, 0);
  wingR.rotation.z = -0.2;
  wingBadge.add(badgeCore, wingL, wingR);
  fig.add(wingBadge);

  // Left Arm (far side, relaxed at side)
  const leftArm = new THREE.Group();
  leftArm.position.set(0, 1.40, -0.215);
  const lUpper = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.24, 8, 12), navyMat);
  lUpper.position.set(0.02, -0.14, 0);
  lUpper.rotation.z = 0.08;
  leftArm.add(lUpper);

  const lFore = new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.24, 8, 12), navyMat);
  lFore.position.set(0.05, -0.39, 0);
  lFore.rotation.z = 0.14;
  leftArm.add(lFore);

  const lCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.025, 14), shirtMat);
  lCuff.position.set(0.072, -0.52, 0);
  leftArm.add(lCuff);

  const lHand = createHand(skinMat, { isPinching: false, mirror: -1 });
  lHand.position.set(0.076, -0.53, 0);
  lHand.rotation.z = Math.PI;
  leftArm.add(lHand);
  fig.add(leftArm);

  // Right Arm (camera side +Z, extended forward pinning the insignia!)
  const rightArm = new THREE.Group();
  rightArm.position.set(0.01, 1.39, 0.215);

  // Upper arm descending slightly forward
  const rUpper = new THREE.Mesh(new THREE.CapsuleGeometry(0.056, 0.24, 10, 14), navyMat);
  rUpper.position.set(0.075, -0.11, -0.01);
  rUpper.rotation.z = 0.56;
  rightArm.add(rUpper);

  // Forearm extending horizontally toward Figure B's chest
  const rFore = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.23, 10, 14), navyMat);
  rFore.position.set(0.285, -0.16, -0.06);
  rFore.rotation.z = 1.48;
  rFore.rotation.y = 0.22;
  rightArm.add(rFore);

  // Velvet cuff + crisp white shirt cuff
  const rVelvetCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.049, 0.075, 16), velvetMat);
  rVelvetCuff.rotation.z = Math.PI / 2;
  rVelvetCuff.rotation.y = 0.22;
  rVelvetCuff.position.set(0.37, -0.15, -0.085);
  rightArm.add(rVelvetCuff);

  const rWhiteCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.025, 16), shirtMat);
  rWhiteCuff.rotation.z = Math.PI / 2;
  rWhiteCuff.rotation.y = 0.22;
  rWhiteCuff.position.set(0.415, -0.148, -0.095);
  rightArm.add(rWhiteCuff);

  // Pinning hand (fingers pinching the insignia at Figure B's chest)
  const rHand = createHand(skinMat, { isPinching: true, mirror: 1 });
  rHand.position.set(0.425, -0.145, -0.10);
  rHand.rotation.z = -Math.PI / 2 + 0.12;
  rHand.rotation.y = 0.22;
  rightArm.add(rHand);

  fig.add(rightArm);

  return fig;
}

/**
 * Build Figure B: Recipient in Blue Three-Piece Suit (Right, facing -X).
 * Total height ~1.83 m, standing solidly on Y=0.
 */
function createRecipientFigure() {
  const fig = new THREE.Group();
  fig.name = 'FigureB_Recipient';

  const suitTex = createFabricTexture('#234268', '#2e527f', 12);
  const suitMat = new THREE.MeshStandardMaterial({
    map: suitTex,
    roughness: 0.72,
    metalness: 0.06,
  });
  const waistcoatMat = new THREE.MeshStandardMaterial({
    color: '#1e3a5c',
    roughness: 0.7,
  });
  const shirtMat = new THREE.MeshStandardMaterial({ color: '#eff2f6', roughness: 0.45 });
  const tieMat = new THREE.MeshStandardMaterial({ map: createTieTexture(), roughness: 0.42 });
  const skinMat = new THREE.MeshStandardMaterial({ color: '#c89270', roughness: 0.54 });
  const hairMat = new THREE.MeshStandardMaterial({ color: '#1b1715', roughness: 0.78 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: '#141212', roughness: 0.25, metalness: 0.12 });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#d8b452', metalness: 0.9, roughness: 0.2 });

  // Trousers & Shoes (Y=0 to Y=0.92)
  [-1, 1].forEach((side) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.054, 0.88, 16), suitMat);
    leg.position.set(0, 0.47, side * 0.095);
    fig.add(leg);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.062, 0.096), shoeMat);
    shoe.position.set(-0.045, 0.031, side * 0.095);
    fig.add(shoe);

    const toe = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 10), shoeMat);
    toe.scale.set(1.3, 0.65, 1.0);
    toe.position.set(-0.145, 0.028, side * 0.095);
    fig.add(toe);
  });

  // Suit Jacket Torso (Y=0.72 to Y=1.48) with tailored chest & shoulders
  const jacket = new THREE.Mesh(new THREE.CylinderGeometry(0.178, 0.166, 0.72, 24), suitMat);
  jacket.scale.set(0.78, 1, 1.14);
  jacket.position.set(0, 1.09, 0);
  fig.add(jacket);

  const upperChest = new THREE.Mesh(new THREE.SphereGeometry(0.185, 22, 16), suitMat);
  upperChest.scale.set(0.78, 0.65, 1.15);
  upperChest.position.set(0, 1.41, 0);
  fig.add(upperChest);

  // Shoulders
  const shoulders = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.33, 10, 16), suitMat);
  shoulders.rotation.x = Math.PI / 2;
  shoulders.position.set(0, 1.44, 0);
  fig.add(shoulders);

  // Waistcoat & Shirt V-front (recessed cleanly into chest contour, facing -X)
  const waistcoat = new THREE.Mesh(new THREE.CylinderGeometry(0.142, 0.136, 0.30, 16, 1, false, -0.45, 0.9), waistcoatMat);
  waistcoat.rotation.y = -Math.PI / 2;
  waistcoat.scale.set(1.0, 1.0, 0.95);
  waistcoat.position.set(-0.005, 1.24, 0);
  fig.add(waistcoat);

  const shirtFront = new THREE.Mesh(new THREE.CylinderGeometry(0.144, 0.140, 0.16, 16, 1, false, -0.32, 0.64), shirtMat);
  shirtFront.rotation.y = -Math.PI / 2;
  shirtFront.scale.set(1.0, 1.0, 0.95);
  shirtFront.position.set(-0.005, 1.39, 0);
  fig.add(shirtFront);

  // Tie
  const tie = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.22, 0.034), tieMat);
  tie.position.set(-0.142, 1.33, 0);
  fig.add(tie);

  // Jacket Lapels
  [-1, 1].forEach((side) => {
    const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.25, 0.044), suitMat);
    lapel.position.set(-0.132, 1.32, side * 0.056);
    lapel.rotation.x = side * -0.22;
    fig.add(lapel);
  });

  // Shirt Collar & Neck & Head (facing -X -> rotate Y by PI)
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.076, 0.055, 18), shirtMat);
  collar.position.set(-0.01, 1.505, 0);
  fig.add(collar);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.062, 0.085, 16), skinMat);
  neck.position.set(-0.015, 1.55, 0);
  fig.add(neck);

  const head = createHead(skinMat, hairMat, {
    hasBeard: true,
    hasGlasses: true,
    hairStyle: 'modern',
    eyeColor: '#2a1f1a',
  });
  head.position.set(-0.02, 1.565, 0);
  head.rotation.y = Math.PI; // Facing -X toward Figure A
  fig.add(head);

  // Arms relaxed at sides with white cuffs & hands
  [-1, 1].forEach((side) => {
    const arm = new THREE.Group();
    arm.position.set(0, 1.43, side * 0.215);

    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.26, 8, 12), suitMat);
    upper.position.set(0, -0.15, 0);
    arm.add(upper);

    const fore = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.25, 8, 12), suitMat);
    fore.position.set(-0.015, -0.42, 0);
    fore.rotation.z = -0.05;
    arm.add(fore);

    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.040, 0.040, 0.026, 14), shirtMat);
    cuff.position.set(-0.022, -0.56, 0);
    arm.add(cuff);

    const hand = createHand(skinMat, { isPinching: false, mirror: side });
    hand.position.set(-0.024, -0.57, 0);
    hand.rotation.z = Math.PI;
    hand.rotation.y = Math.PI;
    arm.add(hand);

    fig.add(arm);
  });

  // Insignia being pinned at upper chest near lapel (facing -X)
  const insignia = new THREE.Group();
  insignia.name = 'Insignia_Medal';
  insignia.position.set(-0.162, 1.295, 0.042);

  const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.028, 0.022), new THREE.MeshStandardMaterial({
    color: '#7a1922',
    roughness: 0.45,
  }));
  const star = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.008, 8), goldMat);
  star.rotation.z = Math.PI / 2;
  star.position.set(-0.004, -0.012, 0);
  insignia.add(ribbon, star);
  fig.add(insignia);

  return fig;
}

export function buildFiguresGroup() {
  const group = new THREE.Group();
  group.name = 'RoyalInvestitureFigures';

  const figA = createUniformedFigure();
  figA.position.set(-0.34, 0, 0);

  const figB = createRecipientFigure();
  figB.position.set(0.34, 0, 0);

  group.add(figA, figB);

  group.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  return group;
}
