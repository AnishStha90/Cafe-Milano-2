import * as THREE from 'three';

const cache = new Map();
const memo = (key, make) => {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key);
};

const smooth = (e0, e1, x) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

/**
 * Procedural roasted coffee bean. Long axis = Y, flat face = +Z with an
 * S-shaped centre crease. Vertex colours darken the crease and add a
 * lighter chaff line along its centre.
 */
export function getBeanGeometry(detail = 'high') {
  return memo(`bean-${detail}`, () => {
    const [ws, hs] = detail === 'high' ? [72, 56] : detail === 'mid' ? [40, 30] : [22, 16];
    const geo = new THREE.SphereGeometry(1, ws, hs);
    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const v = new THREE.Vector3();
    const base = new THREE.Color('#ffffff');
    const crease = new THREE.Color('#2a120a');
    const chaff = new THREE.Color('#d9a46a');
    const c = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      let { x, y, z } = v;
      // Asymmetric ellipsoid with a slightly fuller back.
      x *= 0.72;
      y *= 1.0;
      z *= z > 0 ? 0.36 : 0.56;
      // Gentle organic irregularity.
      x *= 1 + 0.03 * Math.sin(y * 5.1 + 1.3);
      z *= 1 + 0.04 * Math.sin(y * 3.7);

      const taper = Math.sqrt(Math.max(0, 1 - v.y * v.y));
      const xc = 0.085 * Math.sin(y * 2.8) * taper;
      const d = Math.abs(x - xc);
      const ends = smooth(0.98, 0.7, Math.abs(v.y));
      let groove = 0;
      if (v.z > 0) {
        groove = Math.exp(-((d / 0.085) ** 2)) * ends;
        z -= 0.24 * groove * taper;
        // Raised lips either side of the crease.
        z += 0.035 * Math.exp(-(((d - 0.14) / 0.07) ** 2)) * ends * taper;
      }
      pos.setXYZ(i, x, y, z);

      c.copy(base);
      if (groove > 0.02) {
        c.lerp(crease, Math.min(1, groove * 1.25));
        const line = Math.exp(-((d / 0.022) ** 2)) * ends;
        c.lerp(chaff, line * 0.75);
      }
      colors.set([c.r, c.g, c.b], i * 3);
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  });
}

/** Cappuccino-style cup body made with a lathe profile (outer + inner wall). */
export function getCupGeometry() {
  return memo('cup', () => {
    const pts = [];
    const outer = [
      [0, 0],
      [0.38, 0],
      [0.42, 0.015],
      [0.44, 0.05],
      [0.46, 0.09],
    ];
    outer.forEach(([r, y]) => pts.push(new THREE.Vector2(r, y)));
    // Outer belly curve to rim.
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const r = 0.48 + (1.0 - 0.48) * Math.pow(Math.sin((t * Math.PI) / 2), 1.25);
      const y = 0.1 + t * 0.98;
      pts.push(new THREE.Vector2(r, y));
    }
    // Rounded rim.
    pts.push(new THREE.Vector2(1.012, 1.1), new THREE.Vector2(1.0, 1.118), new THREE.Vector2(0.975, 1.115), new THREE.Vector2(0.958, 1.095));
    // Inner wall back down.
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const r = 0.955 - (0.955 - 0.42) * Math.pow(t, 1.6);
      const y = 1.085 - t * 0.9;
      pts.push(new THREE.Vector2(r, y));
    }
    pts.push(new THREE.Vector2(0.2, 0.17), new THREE.Vector2(0, 0.165));
    return new THREE.LatheGeometry(pts, 112);
  });
}

export function getSaucerGeometry() {
  return memo('saucer', () => {
    const p = [
      [0, 0],
      [0.62, 0],
      [0.66, 0.02],
      [0.7, 0.05],
      [1.1, 0.07],
      [1.5, 0.13],
      [1.66, 0.2],
      [1.69, 0.225],
      [1.66, 0.235],
      [1.5, 0.17],
      [1.1, 0.11],
      [0.72, 0.095],
      [0.55, 0.1],
      [0, 0.1],
    ].map(([r, y]) => new THREE.Vector2(r, y));
    return new THREE.LatheGeometry(p, 112);
  });
}

export function getHandleGeometry() {
  return memo('handle', () => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.9, 0.95, 0),
      new THREE.Vector3(1.22, 0.98, 0),
      new THREE.Vector3(1.42, 0.82, 0),
      new THREE.Vector3(1.38, 0.55, 0),
      new THREE.Vector3(1.12, 0.36, 0),
      new THREE.Vector3(0.78, 0.3, 0),
    ]);
    const geo = new THREE.TubeGeometry(curve, 64, 0.072, 20, false);
    geo.scale(1, 1, 1.35);
    return geo;
  });
}

/** Stand-up coffee bag silhouette: rounded box, slightly pillowed. */
export function getBagGeometry() {
  return memo('bag', () => {
    const geo = new THREE.BoxGeometry(1.6, 2.3, 0.62, 24, 32, 10);
    const pos = geo.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const ny = (v.y + 1.15) / 2.3; // 0 bottom .. 1 top
      // Pinch toward the top seal and pillow the faces.
      const pinch = THREE.MathUtils.lerp(1, 0.18, Math.pow(Math.max(0, ny - 0.72) / 0.28, 1.6));
      const pillow = 1 + 0.12 * Math.cos((v.x / 0.8) * (Math.PI / 2)) * Math.sin(ny * Math.PI);
      v.z *= pinch * pillow;
      // Round the vertical edges.
      const edge = Math.abs(v.x) / 0.8;
      if (edge > 0.82) v.z *= 1 - Math.pow((edge - 0.82) / 0.18, 2) * 0.7;
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    return geo;
  });
}

export function disposeGeometryCache() {
  cache.forEach((g) => g.dispose());
  cache.clear();
}
