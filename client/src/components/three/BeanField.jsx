import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { getBeanGeometry } from './geometries';
import { getBeanMaterial } from './materials';

const dummy = new THREE.Object3D();
const tmp = new THREE.Vector3();

/**
 * Instanced cloud of roasted beans orbiting a centre. Beans drift, spin and
 * are gently pushed away from the pointer (projected onto z = 0).
 */
export default function BeanField({
  count = 36,
  radius = [2.4, 5.5],
  height = 3.2,
  scale = [0.12, 0.26],
  speed = 0.06,
  repel = true,
  detail = 'mid',
  progressRef,
  seed = 1,
}) {
  const ref = useRef();
  const { pointer, viewport } = useThree();

  const beans = useMemo(() => {
    let s = seed * 9301;
    const rand = () => {
      s = (s * 9301 + 49297) % 233280;
      return s / 233280;
    };
    return Array.from({ length: count }, () => {
      const r = THREE.MathUtils.lerp(radius[0], radius[1], Math.pow(rand(), 0.8));
      return {
        r,
        a: rand() * Math.PI * 2,
        y: (rand() - 0.5) * height,
        z: (rand() - 0.5) * 2.2,
        s: THREE.MathUtils.lerp(scale[0], scale[1], rand()),
        rot: new THREE.Euler(rand() * 6, rand() * 6, rand() * 6),
        spin: new THREE.Vector3((rand() - 0.5) * 0.8, (rand() - 0.5) * 0.8, (rand() - 0.5) * 0.4),
        bob: rand() * Math.PI * 2,
        off: new THREE.Vector3(),
      };
    });
  }, [count, radius, height, scale, seed]);

  useLayoutEffect(() => {
    ref.current.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const p = progressRef?.current ?? 0;
    const px = (pointer.x * viewport.width) / 2;
    const py = (pointer.y * viewport.height) / 2;
    const dt = Math.min(delta, 0.05);
    beans.forEach((b, i) => {
      const a = b.a + t * speed * (1.4 - b.r / radius[1]) + p * 1.2;
      const x = Math.cos(a) * b.r;
      const z = Math.sin(a) * b.r * 0.45 + b.z;
      const y = b.y + Math.sin(t * 0.6 + b.bob) * 0.12 + p * (b.y > 0 ? 1.5 : -1.5);
      if (repel) {
        tmp.set(x - px, y - py, 0);
        const d = tmp.length();
        const force = Math.max(0, 1.4 - d) * 0.9;
        b.off.lerp(tmp.normalize().multiplyScalar(force), 1 - Math.exp(-dt * 4));
      }
      dummy.position.set(x + b.off.x, y + b.off.y, z);
      dummy.rotation.set(b.rot.x + t * b.spin.x, b.rot.y + t * b.spin.y, b.rot.z + t * b.spin.z);
      dummy.scale.setScalar(b.s);
      dummy.updateMatrix();
      ref.current.setMatrixAt(i, dummy.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={ref} args={[getBeanGeometry(detail), getBeanMaterial('roast'), count]} castShadow frustumCulled={false} />;
}
