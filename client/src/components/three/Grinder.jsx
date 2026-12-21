import { forwardRef, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getMetalMaterial } from './materials';

/** Stylised burr grinder: glass hopper, espresso body with red ring, spout. */
const Grinder = forwardRef(function Grinder({ spinning = true, ...props }, ref) {
  const burr = useRef();
  const hopperGeo = useMemo(() => {
    const pts = [
      [0.22, 0],
      [0.24, 0.05],
      [0.62, 0.62],
      [0.66, 0.7],
      [0.64, 0.72],
      [0.6, 0.66],
      [0.2, 0.06],
    ].map(([r, y]) => new THREE.Vector2(r, y));
    return new THREE.LatheGeometry(pts, 64);
  }, []);
  const glass = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: '#f6efe4', roughness: 0.05, transmission: 0.85, thickness: 0.2, transparent: true, opacity: 0.55, ior: 1.4 }),
    []
  );
  const body = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#21140f', roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.2 }), []);
  const red = useMemo(() => new THREE.MeshStandardMaterial({ color: '#e71917', roughness: 0.35 }), []);
  const chrome = getMetalMaterial('#d8d2cc', 0.18);

  useFrame((_, dt) => {
    if (spinning && burr.current) burr.current.rotation.y += dt * 4;
  });

  return (
    <group ref={ref} {...props}>
      <mesh position={[0, 0, 0]} material={body} castShadow receiveShadow>
        <boxGeometry args={[1.1, 0.12, 1.1]} />
      </mesh>
      <mesh position={[0, 0.85, 0]} material={body} castShadow>
        <cylinderGeometry args={[0.42, 0.5, 1.5, 48]} />
      </mesh>
      <mesh position={[0, 1.42, 0]} material={red}>
        <cylinderGeometry args={[0.435, 0.435, 0.06, 48]} />
      </mesh>
      <mesh ref={burr} position={[0, 1.55, 0]} material={chrome} castShadow>
        <cylinderGeometry args={[0.3, 0.34, 0.16, 12]} />
      </mesh>
      <mesh position={[0, 1.6, 0]} geometry={hopperGeo} material={glass} />
      {/* Spout and dosing cup */}
      <mesh position={[0, 0.7, 0.48]} rotation={[0.5, 0, 0]} material={chrome}>
        <cylinderGeometry args={[0.07, 0.09, 0.3, 24]} />
      </mesh>
      <mesh position={[0, 0.26, 0.55]} material={chrome} castShadow>
        <cylinderGeometry args={[0.2, 0.17, 0.2, 32, 1, true]} />
      </mesh>
    </group>
  );
});

export default Grinder;
