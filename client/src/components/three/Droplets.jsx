import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getEspressoMaterial } from './materials';

const dummy = new THREE.Object3D();
const geo = new THREE.SphereGeometry(1, 24, 16);

/** Glossy espresso droplets suspended in the air, slowly tumbling. */
export default function Droplets({ count = 14, area = [7, 4, 3] }) {
  const ref = useRef();
  const drops = useMemo(
    () =>
      Array.from({ length: count }, () => ({
        p: new THREE.Vector3((Math.random() - 0.5) * area[0], (Math.random() - 0.5) * area[1], (Math.random() - 0.5) * area[2]),
        s: 0.03 + Math.random() * 0.07,
        ph: Math.random() * Math.PI * 2,
      })),
    [count, area]
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    drops.forEach((d, i) => {
      dummy.position.set(d.p.x + Math.sin(t * 0.4 + d.ph) * 0.15, d.p.y + Math.sin(t * 0.7 + d.ph) * 0.2, d.p.z);
      const wobble = 1 + Math.sin(t * 2 + d.ph) * 0.08;
      dummy.scale.set(d.s * wobble, d.s * 1.25, d.s / wobble);
      dummy.rotation.set(0, 0, Math.sin(t + d.ph) * 0.3);
      dummy.updateMatrix();
      ref.current.setMatrixAt(i, dummy.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={ref} args={[geo, getEspressoMaterial(), count]} frustumCulled={false} />;
}
