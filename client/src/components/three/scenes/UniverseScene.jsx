import { useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { usePalette } from '../palette';
import CoffeeBean from '../CoffeeBean';
import CoffeeCup from '../CoffeeCup';
import CoffeeBag from '../CoffeeBag';
import Grinder from '../Grinder';
import EspressoStation from '../EspressoStation';
import Particles from '../Particles';
import StudioLights from '../StudioLights';
import Glow from './Glow';
import { getSoftDotTexture } from '../materials';

const { damp } = THREE.MathUtils;
const RADIUS = 5;
export const STATION_COUNT = 5;
const stationPos = (i) => {
  const a = (i / STATION_COUNT) * Math.PI * 2;
  return new THREE.Vector3(Math.sin(a) * RADIUS, 0, Math.cos(a) * RADIUS);
};

function Station({ index, active, onSelect, children, y = 0, scale = 1 }) {
  const ref = useRef();
  const [hover, setHover] = useState(false);
  const pos = useMemo(() => stationPos(index), [index]);
  const angle = (index / STATION_COUNT) * Math.PI * 2;

  useFrame((state, dt) => {
    const g = ref.current;
    const target = (hover ? 1.08 : 1) * scale * (active ? 1 : 0.85);
    g.scale.setScalar(damp(g.scale.x, target, 6, dt));
    g.position.y = y + Math.sin(state.clock.elapsedTime * 0.8 + index) * 0.08;
    g.rotation.y = angle + (active ? state.clock.elapsedTime * 0.25 : 0);
  });

  return (
    <group position={pos}>
      <group
        ref={ref}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHover(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHover(false);
          document.body.style.cursor = '';
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(index);
        }}
      >
        {children}
      </group>
      <Glow position={[0, 0.4, -1.5]} rotation={[0, angle, 0]} size={4} opacity={active ? 0.45 : 0.15} />
    </group>
  );
}

function BeanHeap() {
  const beans = useMemo(
    () => [
      [0, 0, 0, 0.42],
      [0.55, -0.2, 0.2, 0.36],
      [-0.5, -0.25, 0.1, 0.38],
      [0.2, 0.45, -0.2, 0.34],
      [-0.3, 0.35, 0.35, 0.3],
      [0.1, -0.5, 0.45, 0.32],
      [-0.1, 0.1, -0.5, 0.33],
    ],
    []
  );
  const group = useRef();
  useFrame((state) => {
    group.current.children.forEach((b, i) => {
      b.rotation.x = i * 1.3 + state.clock.elapsedTime * 0.15;
      b.rotation.z = i * 0.7;
    });
  });
  return (
    <group ref={group} position={[0, 0.3, 0]}>
      {beans.map(([x, y, z, s], i) => (
        <CoffeeBean key={i} position={[x, y, z]} scale={s} detail="high" />
      ))}
    </group>
  );
}

function AromaSpiral({ count = 220 }) {
  const ref = useRef();
  const base = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const t = i / count;
      arr[i * 3] = t;
      arr[i * 3 + 1] = Math.random();
      arr[i * 3 + 2] = Math.random();
    }
    return arr;
  }, [count]);
  const positions = useMemo(() => new Float32Array(count * 3), [count]);
  useFrame((state) => {
    const time = state.clock.elapsedTime;
    for (let i = 0; i < count; i++) {
      const t = (base[i * 3] + time * 0.06) % 1;
      const a = t * Math.PI * 6 + base[i * 3 + 1] * 0.6;
      const r = 0.25 + t * 0.9 + base[i * 3 + 2] * 0.15;
      positions[i * 3] = Math.cos(a) * r;
      positions[i * 3 + 1] = 1.2 + t * 2.4;
      positions[i * 3 + 2] = Math.sin(a) * r;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial map={getSoftDotTexture()} color="#c99a5a" size={0.09} transparent opacity={0.8} depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

/**
 * Five interactive stations on a ring telling the coffee story:
 * Selection, Preparation, Aroma, Brewing, Experience.
 * `active` is the focused station; `scrollRef` adds a subtle orbit drift.
 */
export default function UniverseScene({ active, onSelect, scrollRef, mobile }) {
  const pal = usePalette();
  const { camera, pointer } = useThree();
  const look = useRef(new THREE.Vector3());
  const flow = useRef(1);
  const key = useRef();

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = stationPos(active);
    const dir = p.clone().normalize();
    const drift = ((scrollRef?.current ?? 0.5) - 0.5) * 0.5;
    const side = new THREE.Vector3(dir.z, 0, -dir.x);
    const dist = mobile ? 7.4 : 5.6;
    const target = p
      .clone()
      .add(dir.multiplyScalar(dist))
      .add(side.multiplyScalar(drift * 2 + pointer.x * 0.4))
      .add(new THREE.Vector3(0, 1.1 + pointer.y * 0.3, 0));
    camera.position.x = damp(camera.position.x, target.x, 2.2, dt);
    camera.position.y = damp(camera.position.y, target.y, 2.2, dt);
    camera.position.z = damp(camera.position.z, target.z, 2.2, dt);
    look.current.x = damp(look.current.x, p.x, 3, dt);
    look.current.y = damp(look.current.y, 0.6, 3, dt);
    look.current.z = damp(look.current.z, p.z, 3, dt);
    camera.lookAt(look.current);
    if (key.current) {
      key.current.position.x = damp(key.current.position.x, p.x * 1.3 + 1, 3, dt);
      key.current.position.z = damp(key.current.position.z, p.z * 1.3 + 1, 3, dt);
    }
  });

  return (
    <>
      <color attach="background" args={[pal.universeBg]} />
      <fog attach="fog" args={[pal.universeBg, ...pal.universeFog]} />
      <StudioLights shadows={false} />
      <hemisphereLight args={pal.hemi} />
      <pointLight ref={key} position={[0, 3.2, 7]} intensity={45} distance={12} color="#ffdcb8" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.05, 0]} receiveShadow>
        <circleGeometry args={[14, 64]} />
        <meshStandardMaterial color={pal.floor} roughness={0.9} />
      </mesh>
      <Station index={0} active={active === 0} onSelect={onSelect}>
        <BeanHeap />
      </Station>
      <Station index={1} active={active === 1} onSelect={onSelect} y={-1} scale={0.85}>
        <Grinder />
      </Station>
      <Station index={2} active={active === 2} onSelect={onSelect} y={-0.9}>
        <CoffeeCup saucer={false} steam={false} scale={0.8} />
        <AromaSpiral count={mobile ? 120 : 240} />
      </Station>
      <Station index={3} active={active === 3} onSelect={onSelect} y={-0.2} scale={0.9}>
        <EspressoStation position={[0, 1.2, 0]} flowRef={flow} streamLength={1.25} />
        <CoffeeCup saucer={false} steam={false} scale={0.42} position={[0, -0.75, 0]} />
      </Station>
      <Station index={4} active={active === 4} onSelect={onSelect} y={-0.2}>
        <CoffeeBag position={[-0.45, 0.4, -0.2]} rotation={[0, 0.3, 0]} scale={0.8} name="Cafe Milano" roast="Signature" />
        <CoffeeCup position={[0.85, -0.7, 0.4]} scale={0.45} steam={false} />
      </Station>
      <Particles count={mobile ? 120 : 300} spread={[20, 8, 20]} size={0.05} opacity={0.5} />
    </>
  );
}
