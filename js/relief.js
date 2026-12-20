import * as THREE from 'three';

/**
 * Build a high-subdivision depth-displaced Three.js mesh from the real
 * estimate-depth map (assets/depth-clean.png) and cleaned photo (assets/reference.jpg),
 * with clamped border vertices and a solid side skirt + backing plate.
 */
export async function buildDepthReliefGroup() {
  const group = new THREE.Group();
  group.name = 'DepthReliefMesh';

  const loadImage = (src) =>
    new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });

  const [colorImg, depthImg] = await Promise.all([
    loadImage('assets/reference.jpg'),
    loadImage('assets/depth-clean.png'),
  ]);

  // Sample depth pixels onto an offscreen canvas
  const dw = depthImg.width;
  const dh = depthImg.height;
  const dCanvas = document.createElement('canvas');
  dCanvas.width = dw;
  dCanvas.height = dh;
  const dCtx = dCanvas.getContext('2d');
  dCtx.drawImage(depthImg, 0, 0);
  const depthPixels = dCtx.getImageData(0, 0, dw, dh).data;

  const colorTex = new THREE.Texture(colorImg);
  colorTex.colorSpace = THREE.SRGBColorSpace;
  colorTex.needsUpdate = true;

  const width = 1.95;
  const height = width * (colorImg.height / colorImg.width);
  const segX = 192;
  const segY = 216;
  const maxRelief = 0.48;
  const skirtBackZ = -0.14;

  const frontGeo = new THREE.PlaneGeometry(width, height, segX, segY);
  const pos = frontGeo.attributes.position;
  const uv = frontGeo.attributes.uv;

  for (let i = 0; i < pos.count; i++) {
    const u = uv.getX(i);
    const v = uv.getY(i);
    const px = Math.min(dw - 1, Math.max(0, Math.floor(u * (dw - 1))));
    const py = Math.min(dh - 1, Math.max(0, Math.floor((1 - v) * (dh - 1))));
    const dVal = depthPixels[(py * dw + px) * 4] / 255;

    // Smoothly clamp border to z=0 so the relief meets its side skirt cleanly
    const edgeDist = Math.min(u, 1 - u, v, 1 - v);
    const borderClamp = Math.min(1, edgeDist / 0.028);
    pos.setZ(i, dVal * maxRelief * borderClamp);
  }
  frontGeo.computeVertexNormals();

  const reliefMat = new THREE.MeshStandardMaterial({
    map: colorTex,
    roughness: 0.62,
    metalness: 0.06,
  });

  const reliefMesh = new THREE.Mesh(frontGeo, reliefMat);
  reliefMesh.position.set(0, height / 2 + 0.18, 0);
  reliefMesh.castShadow = true;
  reliefMesh.receiveShadow = true;
  group.add(reliefMesh);

  // Solid side skirt & back plate around the clamped border
  const frameMat = new THREE.MeshStandardMaterial({
    color: '#1f1a15',
    roughness: 0.55,
    metalness: 0.25,
  });
  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: '#cfa84e',
    metalness: 0.85,
    roughness: 0.26,
  });

  const depthThickness = Math.abs(skirtBackZ);
  const backSlab = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.02, height + 0.02, depthThickness),
    frameMat
  );
  backSlab.position.set(0, height / 2 + 0.18, skirtBackZ / 2);
  group.add(backSlab);

  // Subtle gold gallery bezel around the relief perimeter
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(width + 0.06, 0.03, depthThickness + 0.03), goldTrimMat);
  topBar.position.set(0, height + 0.195, skirtBackZ / 2);
  const botBar = topBar.clone();
  botBar.position.set(0, 0.165, skirtBackZ / 2);
  const leftBar = new THREE.Mesh(new THREE.BoxGeometry(0.03, height + 0.06, depthThickness + 0.03), goldTrimMat);
  leftBar.position.set(-width / 2 - 0.015, height / 2 + 0.18, skirtBackZ / 2);
  const rightBar = leftBar.clone();
  rightBar.position.set(width / 2 + 0.015, height / 2 + 0.18, skirtBackZ / 2);
  group.add(topBar, botBar, leftBar, rightBar);

  return group;
}
