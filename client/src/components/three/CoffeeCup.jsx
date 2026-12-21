import { forwardRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { getCupGeometry, getHandleGeometry, getSaucerGeometry } from './geometries';
import { createCremaMaterial, getCeramicMaterial } from './materials';
import Steam from './Steam';

/**
 * Ceramic cup + saucer with animated crema. `fillRef` (0..1) controls the
 * liquid level for the espresso-pour scene.
 */
const CoffeeCup = forwardRef(function CoffeeCup(
  { color = '#f6efe4', accent = '#e71917', saucer = true, steam = true, fillRef, liquid = true, ...props },
  ref
) {
  const crema = useMemo(() => createCremaMaterial(), []);
  const ceramic = getCeramicMaterial(color);
  const band = getCeramicMaterial(accent);

  useFrame((state) => {
    crema.uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    <group ref={ref} {...props}>
      <group position={[0, saucer ? 0.1 : 0, 0]}>
        <mesh geometry={getCupGeometry()} material={ceramic} castShadow receiveShadow />
        <mesh geometry={getHandleGeometry()} material={ceramic} castShadow />
        {/* Thin brand-coloured ring near the base */}
        <mesh position={[0, 0.11, 0]} rotation={[Math.PI / 2, 0, 0]} material={band}>
          <torusGeometry args={[0.47, 0.012, 8, 96]} />
        </mesh>
        {liquid && <Liquid crema={crema} fillRef={fillRef} />}
        {steam && <Steam position={[0, 1.15, 0]} />}
      </group>
      {saucer && <mesh geometry={getSaucerGeometry()} material={ceramic} receiveShadow castShadow />}
    </group>
  );
});

function Liquid({ crema, fillRef }) {
  const meshRef = useMemo(() => ({ current: null }), []);
  useFrame(() => {
    if (!meshRef.current) return;
    const f = fillRef ? fillRef.current : 1;
    const y = 0.22 + 0.8 * f;
    const r = 0.44 + (0.93 - 0.44) * Math.pow(f, 0.62);
    meshRef.current.position.y = y;
    meshRef.current.scale.setScalar(Math.max(0.001, r));
    meshRef.current.visible = f > 0.01;
    crema.uniforms.uLevel.value = Math.min(1, f * 1.3);
  });
  return (
    <mesh ref={(m) => (meshRef.current = m)} rotation={[-Math.PI / 2, 0, 0]} material={crema}>
      <circleGeometry args={[1, 64]} />
    </mesh>
  );
}

export default CoffeeCup;
