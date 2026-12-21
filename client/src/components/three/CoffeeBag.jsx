import { forwardRef, useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { getBagGeometry } from './geometries';
import { BRAND } from '../../config/site';

let logoImgPromise;
function loadLogo() {
  if (!logoImgPromise) {
    logoImgPromise = new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = BRAND.logoPng;
    });
  }
  return logoImgPromise;
}

function drawLabel(ctx, w, h, { name, roast, accent, logo, demo }) {
  ctx.clearRect(0, 0, w, h);
  // Matte espresso paper
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#2a1a12');
  bg.addColorStop(1, '#140c08');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  // Accent band
  ctx.fillStyle = accent;
  ctx.fillRect(0, h * 0.64, w, h * 0.15);
  // Cream label panel
  ctx.fillStyle = '#f6efe4';
  const px = w * 0.08;
  const pw = w * 0.84;
  ctx.fillRect(px, h * 0.06, pw, h * 0.52);
  if (logo) {
    // Fit the logo in the space above the product name, keeping its proportions.
    const lh = Math.min(h * 0.205, (pw * 0.92) / BRAND.logoRatio);
    const lw = lh * BRAND.logoRatio;
    ctx.drawImage(logo, px + (pw - lw) / 2, h * 0.085, lw, lh);
  }
  ctx.fillStyle = '#21140f';
  ctx.textAlign = 'center';
  ctx.font = `700 ${Math.round(w * 0.072)}px "Space Grotesk", sans-serif`;
  const words = String(name || '').toUpperCase().split(' ');
  const lines = [];
  let cur = '';
  words.forEach((wd) => {
    const test = cur ? `${cur} ${wd}` : wd;
    if (ctx.measureText(test).width > pw * 0.88 && cur) {
      lines.push(cur);
      cur = wd;
    } else cur = test;
  });
  if (cur) lines.push(cur);
  lines.slice(0, 2).forEach((l, i) => ctx.fillText(l, w / 2, h * 0.36 + i * w * 0.082));
  ctx.font = `500 ${Math.round(w * 0.034)}px "Space Grotesk", sans-serif`;
  ctx.fillStyle = '#713a20';
  ctx.fillText(`${(roast || 'Roast').toUpperCase()} ROAST`, w / 2, h * 0.54);
  ctx.fillStyle = '#ffffff';
  ctx.font = `600 ${Math.round(w * 0.038)}px "Space Grotesk", sans-serif`;
  ctx.fillText('100% NEPALESE COFFEE', w / 2, h * 0.73);
  if (demo) {
    ctx.fillStyle = 'rgba(246,239,228,0.55)';
    ctx.font = `500 ${Math.round(w * 0.028)}px "Space Grotesk", sans-serif`;
    ctx.fillText('DEMONSTRATION PACKAGING', w / 2, h * 0.9);
  }
}

/** Stand-up coffee bag with a canvas-drawn label using the real logo. */
const CoffeeBag = forwardRef(function CoffeeBag({ name = 'Cafe Milano', roast = 'Medium', accent = '#E71917', demo = true, ...props }, ref) {
  const [logo, setLogo] = useState(null);
  useEffect(() => {
    let alive = true;
    loadLogo().then((img) => alive && setLogo(img));
    return () => {
      alive = false;
    };
  }, []);

  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 720;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }, []);

  useEffect(() => {
    const ctx = texture.image.getContext('2d');
    const draw = () => {
      drawLabel(ctx, texture.image.width, texture.image.height, { name, roast, accent, logo, demo });
      texture.needsUpdate = true;
    };
    draw();
    document.fonts?.ready.then(draw);
  }, [texture, name, roast, accent, logo, demo]);

  useEffect(() => () => texture.dispose(), [texture]);

  const bagMat = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: '#1d120d', roughness: 0.62, sheen: 0.6, sheenColor: new THREE.Color(accent), clearcoat: 0.2 }),
    [accent]
  );
  const labelMat = useMemo(() => new THREE.MeshPhysicalMaterial({ map: texture, roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.4 }), [texture]);
  useEffect(
    () => () => {
      bagMat.dispose();
      labelMat.dispose();
    },
    [bagMat, labelMat]
  );

  return (
    <group ref={ref} {...props}>
      <mesh geometry={getBagGeometry()} material={bagMat} castShadow receiveShadow />
      {/* Front label, curved to follow the pillowed face */}
      <mesh position={[0, -0.3, -2.6]} material={labelMat}>
        <cylinderGeometry args={[3, 3, 1.46, 48, 1, true, -0.2167, 0.4333]} />
      </mesh>
      {/* One-way valve */}
      <mesh position={[0, 0.72, 0.3]} rotation={[Math.PI / 2 - 0.35, 0, 0]}>
        <cylinderGeometry args={[0.09, 0.09, 0.03, 32]} />
        <meshStandardMaterial color="#3a2a22" roughness={0.4} metalness={0.2} />
      </mesh>
      {/* Top seal */}
      <mesh position={[0, 1.1, 0]} castShadow>
        <boxGeometry args={[1.62, 0.16, 0.08]} />
        <meshStandardMaterial color={accent} roughness={0.5} />
      </mesh>
    </group>
  );
});

export default CoffeeBag;
