import * as THREE from 'three';

function createCarpetTexture() {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#8b352c';
  ctx.fillRect(0, 0, size, size);

  // Subtle woven medallion pattern
  ctx.strokeStyle = 'rgba(212, 175, 100, 0.22)';
  ctx.lineWidth = 2;
  for (let y = 0; y < size; y += 32) {
    for (let x = 0; x < size; x += 32) {
      ctx.strokeRect(x + 4, y + 4, 24, 24);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWoodTexture() {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#a47449';
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = '#7e5531';
  ctx.lineWidth = 2;
  for (let y = 0; y < size; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCartouche(goldMat) {
  const g = new THREE.Group();
  g.name = 'PalaceCartouche';

  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.042, 14, 36), goldMat);
  outerRing.scale.set(0.86, 1.18, 1);
  g.add(outerRing);

  const innerMedallion = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.035, 28), goldMat);
  innerMedallion.rotation.x = Math.PI / 2;
  innerMedallion.scale.set(0.84, 1.14, 1);
  g.add(innerMedallion);

  // Crown & scroll flourishes
  const crown = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.16, 12), goldMat);
  crown.position.set(0, 0.56, 0.02);
  g.add(crown);

  [-1, 1].forEach((side) => {
    const scroll = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.026, 10, 20, Math.PI * 1.4), goldMat);
    scroll.position.set(side * 0.36, 0.12, 0.02);
    scroll.rotation.z = side * 0.4;
    g.add(scroll);
  });

  return g;
}

function createChandelier(goldMat) {
  const g = new THREE.Group();
  g.name = 'PalaceChandelier';

  const bulbMat = new THREE.MeshStandardMaterial({
    color: '#fff2cc',
    emissive: '#ffbe55',
    emissiveIntensity: 2.2,
    roughness: 0.2,
  });

  // Suspension rod
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.15, 10), goldMat);
  rod.position.set(0, 0.55, 0);
  g.add(rod);

  // Central stem
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.55, 16), goldMat);
  g.add(stem);

  // Two tiers of arms + glowing candle bulbs
  [
    { y: -0.14, radius: 0.44, count: 8 },
    { y: 0.14, radius: 0.28, count: 6 },
  ].forEach((tier) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(tier.radius, 0.018, 8, 28), goldMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, tier.y, 0);
    g.add(ring);

    for (let i = 0; i < tier.count; i++) {
      const a = (i / tier.count) * Math.PI * 2;
      const x = Math.cos(a) * tier.radius;
      const z = Math.sin(a) * tier.radius;

      const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.09, 8), bulbMat);
      candle.position.set(x, tier.y + 0.06, z);
      g.add(candle);

      const flame = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), bulbMat);
      flame.position.set(x, tier.y + 0.12, z);
      g.add(flame);
    }
  });

  return g;
}

function createOrchestraGroup(goldMat) {
  const g = new THREE.Group();
  g.name = 'SeatedOrchestra';

  const darkCoatMat = new THREE.MeshStandardMaterial({ color: '#171920', roughness: 0.72 });
  const skinMat = new THREE.MeshStandardMaterial({ color: '#e2baa2', roughness: 0.55 });
  const hairMat = new THREE.MeshStandardMaterial({ color: '#2b221e', roughness: 0.8 });
  const sheetMat = new THREE.MeshStandardMaterial({ color: '#f7f5ee', roughness: 0.65 });
  const woodInstMat = new THREE.MeshStandardMaterial({ color: '#783b1c', roughness: 0.4 });

  // 3 seated musicians
  const positions = [
    { x: -0.45, z: -0.15, ry: 0.35 },
    { x: 0.0, z: 0.05, ry: 0.2 },
    { x: 0.42, z: -0.2, ry: 0.1 },
  ];

  positions.forEach((pos) => {
    const m = new THREE.Group();
    m.position.set(pos.x, 0, pos.z);
    m.rotation.y = pos.ry;

    // Gilded chair
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.42), goldMat);
    seat.position.set(0, 0.44, 0);
    m.add(seat);

    const back = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.48, 0.04), goldMat);
    back.position.set(0, 0.70, -0.19);
    m.add(back);

    [-1, 1].forEach((sx) => {
      [-1, 1].forEach((sz) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.015, 0.44, 8), goldMat);
        leg.position.set(sx * 0.18, 0.22, sz * 0.18);
        m.add(leg);
      });
    });

    // Seated musician body
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.13, 0.48, 14), darkCoatMat);
    torso.position.set(0, 0.72, -0.02);
    m.add(torso);

    const thighs = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.34), darkCoatMat);
    thighs.position.set(0, 0.50, 0.12);
    m.add(thighs);

    const shins = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.44, 0.12), darkCoatMat);
    shins.position.set(0, 0.22, 0.24);
    m.add(shins);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 14), skinMat);
    head.position.set(0, 1.07, 0.02);
    m.add(head);

    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.098, 14, 12), hairMat);
    hair.position.set(0, 1.10, -0.01);
    m.add(hair);

    // Violin/instrument held in front
    const inst = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.32), woodInstMat);
    inst.position.set(0.08, 0.88, 0.18);
    inst.rotation.y = 0.4;
    m.add(inst);

    g.add(m);
  });

  // White sheet-music stand in front
  const stand = new THREE.Group();
  stand.position.set(0.18, 0, 0.58);
  stand.rotation.y = 0.32;

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 1.05, 8), darkCoatMat);
  pole.position.set(0, 0.52, 0);
  stand.add(pole);

  const desk = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.32, 0.02), sheetMat);
  desk.position.set(0, 1.06, 0.03);
  desk.rotation.x = -0.45;
  stand.add(desk);

  g.add(stand);
  return g;
}

function createGuest(outfitColor, hasSequins = false) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: outfitColor,
    roughness: hasSequins ? 0.32 : 0.72,
    metalness: hasSequins ? 0.48 : 0.05,
  });
  const skinMat = new THREE.MeshStandardMaterial({ color: '#d8ad92', roughness: 0.58 });
  const hairMat = new THREE.MeshStandardMaterial({ color: '#241c18', roughness: 0.8 });

  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.21, 0.96, 18), mat);
  skirt.scale.set(0.85, 1, 1.1);
  skirt.position.set(0, 0.48, 0);
  g.add(skirt);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.132, 0.44, 18), mat);
  torso.scale.set(1.08, 1, 0.78);
  torso.position.set(0, 1.18, 0);
  g.add(torso);

  const upperChest = new THREE.Mesh(new THREE.SphereGeometry(0.148, 18, 14), mat);
  upperChest.scale.set(1.08, 0.62, 0.78);
  upperChest.position.set(0, 1.37, 0);
  g.add(upperChest);

  const shoulders = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.26, 8, 12), mat);
  shoulders.rotation.z = Math.PI / 2;
  shoulders.position.set(0, 1.39, 0);
  g.add(shoulders);

  [-1, 1].forEach((side) => {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.44, 6, 10), mat);
    arm.position.set(side * 0.175, 1.14, 0.01);
    arm.rotation.z = side * -0.06;
    g.add(arm);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 8), skinMat);
    hand.position.set(side * 0.19, 0.89, 0.015);
    g.add(hand);
  });

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.052, 0.08, 12), skinMat);
  neck.position.set(0, 1.44, 0);
  g.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.092, 16, 14), skinMat);
  head.position.set(0, 1.54, 0);
  g.add(head);

  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.098, 14, 12), hairMat);
  hair.position.set(0, 1.56, -0.012);
  g.add(hair);

  return g;
}

export function buildPalaceRoomGroup() {
  const room = new THREE.Group();
  room.name = 'PalaceStateRoom';

  const W = 8.6;
  const D = 7.6;
  const H = 4.4;
  const ZC = -0.4; // Room center Z

  const creamMat = new THREE.MeshStandardMaterial({ color: '#e5d8c2', roughness: 0.78 });
  const panelMat = new THREE.MeshStandardMaterial({ color: '#ede2cf', roughness: 0.72 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: '#cfa84e',
    metalness: 0.82,
    roughness: 0.28,
  });
  const velvetMat = new THREE.MeshStandardMaterial({
    color: '#6e0e18',
    roughness: 0.88,
    metalness: 0.04,
  });

  // 1. Wood Floor Border & Warm Red/Terracotta Carpet
  const woodFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(W, D),
    new THREE.MeshStandardMaterial({ map: createWoodTexture(), roughness: 0.42 })
  );
  woodFloor.rotation.x = -Math.PI / 2;
  woodFloor.position.set(0, 0, ZC);
  woodFloor.receiveShadow = true;
  room.add(woodFloor);

  const carpet = new THREE.Mesh(
    new THREE.PlaneGeometry(W - 1.8, D - 1.8),
    new THREE.MeshStandardMaterial({ map: createCarpetTexture(), roughness: 0.9 })
  );
  carpet.rotation.x = -Math.PI / 2;
  carpet.position.set(0, 0.004, ZC);
  carpet.receiveShadow = true;
  room.add(carpet);

  // 2. Closed Walls (Rear, Front, Left, Right) + Coffered Ceiling
  const wallSpecs = [
    { w: W, h: H, pos: [0, H / 2, ZC - D / 2], ry: 0 }, // Rear
    { w: W, h: H, pos: [0, H / 2, ZC + D / 2], ry: Math.PI }, // Front
    { w: D, h: H, pos: [-W / 2, H / 2, ZC], ry: Math.PI / 2 }, // Left
    { w: D, h: H, pos: [W / 2, H / 2, ZC], ry: -Math.PI / 2 }, // Right
  ];

  wallSpecs.forEach((ws) => {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(ws.w, ws.h), creamMat);
    wall.position.set(...ws.pos);
    wall.rotation.y = ws.ry;
    wall.receiveShadow = true;
    room.add(wall);
  });

  // Ceiling
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(W, D), creamMat);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, H, ZC);
  room.add(ceiling);

  // Gilded Cornice & Dado Rail around all 4 walls
  [0.95, H - 0.14].forEach((yLevel) => {
    const trimRear = new THREE.Mesh(new THREE.BoxGeometry(W, 0.12, 0.08), goldMat);
    trimRear.position.set(0, yLevel, ZC - D / 2 + 0.04);
    const trimFront = trimRear.clone();
    trimFront.position.set(0, yLevel, ZC + D / 2 - 0.04);
    const trimLeft = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, D), goldMat);
    trimLeft.position.set(-W / 2 + 0.04, yLevel, ZC);
    const trimRight = trimLeft.clone();
    trimRight.position.set(W / 2 - 0.04, yLevel, ZC);
    room.add(trimRear, trimFront, trimLeft, trimRight);
  });

  // Tall Gilded Wall Panelling & Pilasters on Rear Wall
  const rearZ = ZC - D / 2;
  [-3.2, -1.6, 0, 1.6, 3.2].forEach((px) => {
    // Cream recessed panel + gold frame
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.25, 2.8, 0.05), goldMat);
    frame.position.set(px, 2.5, rearZ + 0.03);
    const inner = new THREE.Mesh(new THREE.BoxGeometry(1.12, 2.66, 0.06), panelMat);
    inner.position.set(px, 2.5, rearZ + 0.035);
    room.add(frame, inner);
  });

  [-2.4, -0.8, 0.8, 2.4].forEach((px) => {
    const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.22, H - 0.2, 0.14), creamMat);
    pilaster.position.set(px, H / 2, rearZ + 0.07);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.18), goldMat);
    cap.position.set(px, H - 0.25, rearZ + 0.08);
    room.add(pilaster, cap);
  });

  // Ornate Carved Gold Cartouche on Rear Wall behind the two figures
  const cartouche = createCartouche(goldMat);
  cartouche.position.set(0, 2.05, rearZ + 0.12);
  room.add(cartouche);

  // 3. Deep Red Velvet Curtain / Backdrop on the Right
  const curtainGroup = new THREE.Group();
  curtainGroup.name = 'RedVelvetBackdrop';
  curtainGroup.position.set(2.55, 0, -2.55);
  curtainGroup.rotation.y = -0.35;

  for (let i = 0; i < 9; i++) {
    const pleat = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.9, 14), velvetMat);
    pleat.position.set((i - 4) * 0.24, 1.95, (i % 2) * 0.05);
    pleat.castShadow = true;
    pleat.receiveShadow = true;
    curtainGroup.add(pleat);
  }
  const valance = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.28, 0.26), goldMat);
  valance.position.set(0, 3.92, 0.05);
  curtainGroup.add(valance);
  room.add(curtainGroup);

  // 4. Warm Glowing Chandelier & Seated Orchestra on the Left
  const chandelier = createChandelier(goldMat);
  chandelier.position.set(-1.65, 2.75, -2.10);
  room.add(chandelier);

  const orchestra = createOrchestraGroup(goldMat);
  orchestra.position.set(-2.05, 0, -2.35);
  room.add(orchestra);

  // 5. Background Guests (dark robes center-back; wine-coloured sequinned outfits right-back)
  const guardGuest = createGuest('#181a24', false);
  guardGuest.position.set(-0.55, 0, -2.65);
  room.add(guardGuest);

  const wineGuest1 = createGuest('#4d152a', true);
  wineGuest1.position.set(1.95, 0, -2.45);
  wineGuest1.rotation.y = -0.35;
  room.add(wineGuest1);

  const wineGuest2 = createGuest('#5c1b33', true);
  wineGuest2.position.set(2.55, 0, -2.15);
  wineGuest2.rotation.y = -0.45;
  room.add(wineGuest2);

  return room;
}
