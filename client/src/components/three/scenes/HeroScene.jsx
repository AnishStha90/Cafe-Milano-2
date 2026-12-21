import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { usePalette } from '../palette';
import CoffeeCup from '../CoffeeCup';
import CoffeeBean from '../CoffeeBean';
import BeanField from '../BeanField';
import Particles from '../Particles';
import Droplets from '../Droplets';
import StudioLights from '../StudioLights';
import Glow from './Glow';

const { damp } = THREE.MathUtils;

/**
 * Hero: a floating ceramic cup surrounded by roasted beans, droplets and
 * coffee dust. Reacts to the pointer; `progressRef` (0..1) is the hero's
 * scroll progress; `startedRef` flips true when the preloader finishes.
 */
export default function HeroScene({ progressRef, startedRef, mobile = false, reduced = false }) {
  const pal = usePalette();
  const rig = useRef();
  const cup = useRef();
  const field = useRef();
  const heroBeans = useRef();
  const intro = useRef(0);
  const { camera, pointer, size } = useThree();
  const portrait = size.width < size.height;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const started = startedRef?.current ?? true;
    if (started) intro.current = reduced ? 1 : Math.min(1, intro.current + dt / 2.2);
    const e = 1 - Math.pow(1 - intro.current, 4);
    const p = progressRef?.current ?? 0;
    const t = state.clock.elapsedTime;

    // Camera: subtle dolly + drop on scroll, pointer parallax.
    const px = reduced ? 0 : pointer.x;
    const py = reduced ? 0 : pointer.y;
    camera.position.x = damp(camera.position.x, px * 0.6, 3, dt);
    camera.position.y = damp(camera.position.y, py * 0.35 - p * 1.2, 3, dt);
    camera.position.z = damp(camera.position.z, (portrait ? 10.5 : 8.2) - p * 2.2, 3, dt);
    camera.lookAt(0, -p * 0.6, 0);

    if (rig.current) {
      rig.current.rotation.y = damp(rig.current.rotation.y, px * 0.25, 2.5, dt);
      rig.current.rotation.x = damp(rig.current.rotation.x, -py * 0.12, 2.5, dt);
    }
    if (cup.current) {
      const baseX = portrait ? 0.15 : 2.35;
      const baseY = portrait ? 1.55 : -0.35;
      cup.current.position.x = baseX;
      cup.current.position.y = THREE.MathUtils.lerp(-5, baseY, e) + Math.sin(t * 0.8) * 0.08 * (reduced ? 0 : 1) - p * 0.4;
      cup.current.rotation.y = -0.6 + (1 - e) * 2.4 + p * Math.PI * 0.9 + t * 0.05 * (reduced ? 0 : 1);
      cup.current.rotation.x = 0.42 + p * 0.25;
      cup.current.rotation.z = -0.08 + Math.sin(t * 0.5) * 0.02;
      cup.current.scale.setScalar(THREE.MathUtils.lerp(0.6, portrait ? 0.72 : 0.8, e));
    }
    if (field.current) {
      const fe = Math.max(0, Math.min(1, (intro.current - 0.15) / 0.85));
      field.current.scale.setScalar(THREE.MathUtils.lerp(0.001, 1, 1 - Math.pow(1 - fe, 3)) * (1 + p * 0.35));
    }
    if (heroBeans.current) {
      heroBeans.current.children.forEach((b, i) => {
        b.rotation.x = t * (0.2 + i * 0.05) + i;
        b.rotation.y = t * (0.15 + i * 0.03) + i * 2;
        b.position.y = b.userData.y + Math.sin(t * 0.7 + i) * 0.15 - p * (i % 2 ? 1.5 : -1.2);
      });
      heroBeans.current.scale.setScalar(e);
    }
  });

  const counts = mobile ? { beans: 14, dust: 160, drops: 6 } : { beans: 34, dust: 520, drops: 14 };

  return (
    <>
      <color attach="background" args={[pal.bg]} />
      <fog attach="fog" args={[pal.bg, 7, 17]} />
      <StudioLights shadows={!mobile} />
      <Glow position={[portrait ? 0 : 2.4, portrait ? 1.6 : -0.2, -4]} size={portrait ? 9 : 11} color="#b87943" opacity={0.42} />
      <Glow position={[-4, 2.5, -6]} size={8} color="#e71917" opacity={0.08} />
      <group ref={rig}>
        <CoffeeCup ref={cup} />
        <group ref={field} position={[portrait ? 0 : 2.0, portrait ? 1.2 : 0, 0]}>
          <BeanField count={counts.beans} radius={portrait ? [1.8, 4.2] : [2.2, 6.2]} height={portrait ? 6 : 4.4} detail={mobile ? 'low' : 'mid'} progressRef={progressRef} repel={!mobile} />
        </group>
        {/* A few hero beans with full detail close to camera for depth */}
        <group ref={heroBeans}>
          {[
            [-3.4, 1.6, 1.5, 0.42],
            [portrait ? 1.6 : 4.4, 2.1, 0.8, 0.34],
            [portrait ? -1.4 : -1.2, -2.4, 2.2, 0.3],
            [portrait ? 1.8 : 3.6, -2.2, 1.8, 0.4],
          ].map(([x, y, z, s], i) => (
            <CoffeeBean key={i} detail={mobile ? 'mid' : 'high'} position={[x, y, z]} scale={s} userData={{ y }} />
          ))}
        </group>
        <Droplets count={counts.drops} area={portrait ? [4, 7, 3] : [10, 5, 3]} />
      </group>
      <Particles count={counts.dust} spread={[16, 10, 8]} size={mobile ? 0.07 : 0.055} />
    </>
  );
}
