import { useMemo } from 'react';
import * as THREE from 'three';
import { usePalette } from '../palette';

/** Additive radial glow plane used for atmospheric light behind objects. */
export default function Glow({ color = '#b87943', size = 8, opacity = 0.55, ...props }) {
  const pal = usePalette();
  const mat = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.3, 'rgba(255,255,255,0.35)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(c);
    return new THREE.MeshBasicMaterial({ map: tex, color, transparent: true, opacity: opacity * pal.glowScale, depthWrite: false, blending: pal.glowBlending });
  }, [color, opacity, pal]);
  return (
    <mesh material={mat} {...props}>
      <planeGeometry args={[size, size]} />
    </mesh>
  );
}
