import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { usePalette } from './palette';
import { getSoftDotTexture } from './materials';

/** Floating coffee dust / aroma particles with depth-based softness. */
export default function Particles({ count = 400, spread = [14, 9, 8], color, size = 0.06, speed = 0.15, opacity = 0.7 }) {
  const pal = usePalette();
  const ref = useRef();
  const { positions, seeds } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * spread[0];
      positions[i * 3 + 1] = (Math.random() - 0.5) * spread[1];
      positions[i * 3 + 2] = (Math.random() - 0.5) * spread[2];
      seeds[i] = Math.random();
    }
    return { positions, seeds };
  }, [count, spread]);

  useFrame((state, delta) => {
    const pos = ref.current.geometry.attributes.position;
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    for (let i = 0; i < count; i++) {
      let y = pos.getY(i) + dt * speed * (0.3 + seeds[i]);
      if (y > spread[1] / 2) y = -spread[1] / 2;
      pos.setY(i, y);
      pos.setX(i, pos.getX(i) + Math.sin(t * 0.3 + seeds[i] * 20) * dt * 0.05);
    }
    pos.needsUpdate = true;
  });

  return (
    <points ref={ref} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={getSoftDotTexture()}
        color={color || pal.particles}
        size={size}
        sizeAttenuation
        transparent
        opacity={opacity}
        depthWrite={false}
        blending={pal.glowBlending}
      />
    </points>
  );
}
