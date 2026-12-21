import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import CoffeeBag from '../CoffeeBag';
import CoffeeBean from '../CoffeeBean';
import BeanField from '../BeanField';
import StudioLights from '../StudioLights';
import Glow from './Glow';

const { damp } = THREE.MathUtils;

/** Rotating product packaging with orbiting beans and accent-tinted light. */
export default function ProductScene({ product, mobile, dragRef, background = null }) {
  const bag = useRef();
  const spin = useRef({ base: 0, lastKey: null });
  const { pointer, size } = useThree();
  const portrait = size.width < size.height * 0.9;
  const accent = product?.accentColor || '#E71917';

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (spin.current.lastKey !== product?._id) {
      spin.current.lastKey = product?._id;
      spin.current.base += Math.PI * 2;
    }
    const drag = dragRef?.current ?? 0;
    const target = spin.current.base + drag + Math.sin(state.clock.elapsedTime * 0.4) * 0.35 + pointer.x * 0.3;
    bag.current.rotation.y = damp(bag.current.rotation.y, target, 3, dt);
    bag.current.rotation.x = damp(bag.current.rotation.x, -pointer.y * 0.1, 3, dt);
    bag.current.position.y = Math.sin(state.clock.elapsedTime * 0.9) * 0.06 + 0.1;
  });

  return (
    <>
      {background && <color attach="background" args={[background]} />}
      <StudioLights accent={accent} shadows={false} />
      <Glow position={[0, 0.2, -3]} size={7} color={accent} opacity={0.3} />
      <CoffeeBag ref={bag} name={product?.name} roast={product?.roastLevel} accent={accent} demo={product?.isDemo} scale={portrait ? 0.9 : 1.25} />
      <group position={[0, 0, 0]}>
        <BeanField count={mobile ? 10 : 18} radius={[1.8, 3]} height={2.6} scale={[0.1, 0.18]} speed={0.12} repel={false} detail="mid" seed={3} />
      </group>
      <CoffeeBean position={[1.25, -1.35, 0.9]} scale={0.22} rotation={[1.2, 0.4, 0.2]} />
      <CoffeeBean position={[-1.1, -1.42, 0.7]} scale={0.2} rotation={[0.2, 1.4, 1.1]} />
      <ContactShadows position={[0, -1.55, 0]} opacity={0.55} scale={6} blur={2.6} far={3} color="#000000" />
    </>
  );
}
