import * as THREE from 'three';

let noiseTex;
/** Tileable fine noise used for bean surface bump and ceramic micro-texture. */
export function getNoiseTexture() {
  if (noiseTex) return noiseTex;
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(size, size);
  // Value noise with a few octaves, wrapped for tiling.
  const grid = (n) => {
    const g = new Float32Array(n * n);
    for (let i = 0; i < g.length; i++) g[i] = Math.random();
    return g;
  };
  const octaves = [8, 16, 32, 64].map((n) => ({ n, g: grid(n) }));
  const sample = ({ n, g }, x, y) => {
    const fx = (x / size) * n;
    const fy = (y / size) * n;
    const x0 = Math.floor(fx) % n;
    const y0 = Math.floor(fy) % n;
    const x1 = (x0 + 1) % n;
    const y1 = (y0 + 1) % n;
    const sx = fx - Math.floor(fx);
    const sy = fy - Math.floor(fy);
    const a = g[y0 * n + x0] + (g[y0 * n + x1] - g[y0 * n + x0]) * sx;
    const b = g[y1 * n + x0] + (g[y1 * n + x1] - g[y1 * n + x0]) * sx;
    return a + (b - a) * sy;
  };
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let v = 0;
      let amp = 0.5;
      for (const o of octaves) {
        v += sample(o, x, y) * amp;
        amp *= 0.55;
      }
      const c = Math.min(255, Math.max(0, v * 255));
      const i = (y * size + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = c;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  noiseTex = new THREE.CanvasTexture(canvas);
  noiseTex.wrapS = noiseTex.wrapT = THREE.RepeatWrapping;
  noiseTex.repeat.set(2, 3);
  return noiseTex;
}

const mats = {};

export function getBeanMaterial(variant = 'roast') {
  if (mats[`bean-${variant}`]) return mats[`bean-${variant}`];
  const color = { roast: '#5b2c16', dark: '#3a1a0d', light: '#7a4224' }[variant] || '#5b2c16';
  const m = new THREE.MeshPhysicalMaterial({
    color,
    vertexColors: true,
    roughness: 0.38,
    metalness: 0,
    clearcoat: 0.65,
    clearcoatRoughness: 0.32,
    sheen: 0.5,
    sheenColor: new THREE.Color('#c99a5a'),
    sheenRoughness: 0.6,
    bumpMap: getNoiseTexture(),
    bumpScale: 1.4,
  });
  mats[`bean-${variant}`] = m;
  return m;
}

export function getCeramicMaterial(color = '#f6efe4') {
  const key = `ceramic-${color}`;
  if (mats[key]) return mats[key];
  mats[key] = new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.22,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    sheen: 0.2,
    sheenColor: new THREE.Color('#ffffff'),
  });
  return mats[key];
}

export function getMetalMaterial(color = '#c9c2bb', roughness = 0.25) {
  const key = `metal-${color}-${roughness}`;
  if (mats[key]) return mats[key];
  mats[key] = new THREE.MeshStandardMaterial({ color, metalness: 1, roughness });
  return mats[key];
}

export function getEspressoMaterial() {
  if (mats.espresso) return mats.espresso;
  mats.espresso = new THREE.MeshPhysicalMaterial({
    color: '#2a1209',
    roughness: 0.08,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    transmission: 0,
    sheen: 0.4,
    sheenColor: new THREE.Color('#b87943'),
  });
  return mats.espresso;
}

/** Animated crema surface (unlit shader with fake specular). */
export function createCremaMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uLevel: { value: 1 } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uLevel;
      varying vec2 vUv;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p); vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
      }
      float fbm(vec2 p) {
        float v = 0.0; float a = 0.5;
        for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
        return v;
      }
      void main() {
        vec2 p = vUv - 0.5;
        float r = length(p) * 2.0;
        float ang = atan(p.y, p.x);
        vec2 swirl = vec2(cos(ang + r * 3.2 + uTime * 0.12), sin(ang + r * 3.2 + uTime * 0.12)) * r;
        float n = fbm(swirl * 3.0 + uTime * 0.03);
        vec3 deep = vec3(0.16, 0.07, 0.03);
        vec3 crema = vec3(0.52, 0.29, 0.13);
        vec3 foam = vec3(0.86, 0.68, 0.47);
        vec3 col = mix(crema, deep, smoothstep(0.55, 1.0, r) * 0.85);
        col = mix(col, foam, smoothstep(0.55, 0.75, n) * (1.0 - r) * 0.9);
        col *= 0.85 + n * 0.3;
        // Heart-like latte pattern hint near centre.
        float heart = smoothstep(0.32, 0.28, length(vec2(p.x * 1.2, p.y - 0.05 + abs(p.x) * 0.6)));
        col = mix(col, foam, heart * 0.55);
        // Fake specular highlight.
        float spec = smoothstep(0.18, 0.0, length(p - vec2(-0.18, 0.2)));
        col += spec * 0.25;
        col = mix(deep * 0.6, col, uLevel);
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
}

let softDot;
export function getSoftDotTexture() {
  if (softDot) return softDot;
  const s = 64;
  const c = document.createElement('canvas');
  c.width = c.height = s;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.55)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  softDot = new THREE.CanvasTexture(c);
  return softDot;
}
