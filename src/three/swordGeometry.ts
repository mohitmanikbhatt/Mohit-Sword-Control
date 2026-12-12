import * as THREE from 'three';

/**
 * Builds a low-poly Classical Immortal Jian (青霜仙剑) BufferGeometry oriented along +Y.
 * Vertex attributes:
 *  - position: 3D vertex coordinates (tip at +1.22, pommel at -0.36)
 *  - uv: (u = 0..1 edge-to-center indicator, v = 0..1 hilt-to-tip progress)
 */
export function createSwordGeometry(): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];

  const pushTri = (
    a: [number, number, number],
    b: [number, number, number],
    c: [number, number, number],
    uva: [number, number],
    uvb: [number, number],
    uvc: [number, number]
  ) => {
    positions.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    uvs.push(uva[0], uva[1], uvb[0], uvb[1], uvc[0], uvc[1]);
  };

  const addDiamondRing = (
    y0: number,
    rx0: number,
    rz0: number,
    y1: number,
    rx1: number,
    rz1: number,
    v0: number,
    v1: number
  ) => {
    const p0: [number, number, number][] = [
      [0, y0, rz0],
      [rx0, y0, 0],
      [0, y0, -rz0],
      [-rx0, y0, 0],
    ];
    const p1: [number, number, number][] = [
      [0, y1, rz1],
      [rx1, y1, 0],
      [0, y1, -rz1],
      [-rx1, y1, 0],
    ];
    const uVals = [1.0, 0.1, 1.0, 0.1];

    for (let i = 0; i < 4; i++) {
      const next = (i + 1) % 4;
      pushTri(p0[i], p0[next], p1[next], [uVals[i], v0], [uVals[next], v0], [uVals[next], v1]);
      pushTri(p0[i], p1[next], p1[i], [uVals[i], v0], [uVals[next], v1], [uVals[i], v1]);
    }
  };

  // 1. Classical Jian double-edged tip: y = 0.48 -> 1.22
  const tip: [number, number, number] = [0, 1.22, 0];
  const mid: [number, number, number][] = [
    [0, 0.48, 0.028],
    [0.068, 0.48, 0],
    [0, 0.48, -0.028],
    [-0.068, 0.48, 0],
  ];
  const midU = [1.0, 0.08, 1.0, 0.08];
  for (let i = 0; i < 4; i++) {
    const next = (i + 1) % 4;
    pushTri(mid[i], mid[next], tip, [midU[i], 0.58], [midU[next], 0.58], [1.0, 1.0]);
  }

  // 2. Straight, slightly flared Jian blade body: y = 0.05 -> 0.48
  addDiamondRing(0.05, 0.056, 0.022, 0.48, 0.068, 0.028, 0.28, 0.58);

  // 3. Lotus-style Jian crossguard: y = -0.03 -> 0.05
  addDiamondRing(-0.03, 0.14, 0.028, 0.015, 0.185, 0.032, 0.22, 0.26);
  addDiamondRing(0.015, 0.185, 0.032, 0.05, 0.065, 0.024, 0.26, 0.28);

  // 4. Classical Jian grip: y = -0.29 -> -0.03
  addDiamondRing(-0.29, 0.026, 0.022, -0.03, 0.034, 0.026, 0.06, 0.22);

  // 5. Faceted lotus pommel: y = -0.36 -> -0.29
  addDiamondRing(-0.36, 0.012, 0.012, -0.29, 0.042, 0.032, 0.0, 0.06);

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.computeVertexNormals();
  return geometry;
}
