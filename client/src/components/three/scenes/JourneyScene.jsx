import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { usePalette } from '../palette';
import CoffeeBean from '../CoffeeBean';
import CoffeeCup from '../CoffeeCup';
import Grinder from '../Grinder';
import EspressoStation from '../EspressoStation';
import Particles from '../Particles';
import StudioLights from '../StudioLights';
import Glow from './Glow';
import { getBeanGeometry } from '../geometries';
import { getBeanMaterial, getSoftDotTexture } from '../materials';
import { BRAND } from '../../../config/site';

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const range = (s, a, b) => ease(clamp01((s - a) / (b - a)));
const lerp = THREE.MathUtils.lerp;
const dummy = new THREE.Object3D();

// Camera keyframes per scene: [x, y, z, lookY]
const CAM = [
  [0, 0, 6, 0],
  [0, 0.3, 8.5, 0],
  [0, 0.6, 9, 0.2],
  [0, 0.4, 8, 0.2],
  [0, -0.1, 5.6, -0.6],
  [0, 0.4, 8.6, 0.2],
];

/**
 * Scroll-scrubbed story in six scenes:
 * bean → many beans → grinder → espresso extraction → cup fills → brand reveal.
 * `progressRef` (0..1) comes from GSAP ScrollTrigger.
 */
export default function JourneyScene({ progressRef, mobile }) {
  const pal = usePalette();
  const { camera, size } = useThree();
  const portrait = size.width < size.height;
  const heroBean = useRef();
  const cluster = useRef();
  const grinder = useRef();
  const station = useRef();
  const cup = useRef();
  const logo = useRef();
  const grounds = useRef();
  const flow = useRef(0);
  const fill = useRef(0);
  const look = useRef(new THREE.Vector3());
  const logoTex = useTexture(pal.dark ? BRAND.logoDarkPng : BRAND.logoPng);
  logoTex.colorSpace = THREE.SRGBColorSpace;

  const N = mobile ? 36 : 64;
  const beans = useMemo(
    () =>
      Array.from({ length: N }, (_, i) => {
        const phi = Math.acos(1 - (2 * (i + 0.5)) / N);
        const theta = Math.PI * (1 + Math.sqrt(5)) * i;
        const r = 1.3 + Math.random() * 0.9;
        return {
          heap: new THREE.Vector3(Math.sin(phi) * Math.cos(theta) * r * 1.4, Math.cos(phi) * r * 0.9, Math.sin(phi) * Math.sin(theta) * r),
          rot: new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6),
          s: 0.16 + Math.random() * 0.1,
          delay: Math.random() * 0.35,
        };
      }),
    [N]
  );

  const G = mobile ? 90 : 180;
  const groundsData = useMemo(() => {
    const pos = new Float32Array(G * 3);
    const seed = new Float32Array(G);
    for (let i = 0; i < G; i++) seed[i] = Math.random();
    return { pos, seed };
  }, [G]);

  const grinderBase = useMemo(() => new THREE.Vector3(0, -1.6, 0), []);
  const hopperTop = useMemo(() => new THREE.Vector3(0, 0.55, 0), []);

  useFrame((state) => {
    const p = progressRef.current ?? 0;
    const S = p * 5;
    const t = state.clock.elapsedTime;

    // Camera between keyframes.
    const k = Math.min(4, Math.floor(S));
    const kt = ease(clamp01(S - k));
    const a = CAM[k];
    const b = CAM[k + 1];
    const zMul = portrait ? 1.45 : 1;
    camera.position.set(lerp(a[0], b[0], kt) + Math.sin(t * 0.2) * 0.15, lerp(a[1], b[1], kt), lerp(a[2], b[2], kt) * zMul);
    look.current.set(0, lerp(a[3], b[3], kt), 0);
    camera.lookAt(look.current);

    // Scene 1: single bean.
    const beanOut = range(S, 0.75, 1.35);
    heroBean.current.visible = beanOut < 1;
    heroBean.current.scale.setScalar(lerp(1.35, 0.2, beanOut));
    heroBean.current.rotation.set(0.35 + S * 2, Math.sin(t * 0.5) * 0.7 + S * 3, 0.25);

    // Scene 2–3: bean multiplies, then pours into the grinder.
    const spread = range(S, 0.8, 1.7);
    const fall = range(S, 1.75, 2.65);
    cluster.current.visible = spread > 0.001 && fall < 0.999;
    beans.forEach((bn, i) => {
      const local = clamp01((fall - bn.delay) / (1 - bn.delay * 0.9));
      const heapPos = dummy.position.copy(bn.heap).multiplyScalar(spread);
      const target = hopperTop;
      heapPos.lerp(target, ease(local));
      dummy.position.y += Math.sin(t * 0.8 + i) * 0.05 * (1 - local);
      dummy.rotation.set(bn.rot.x + t * 0.3, bn.rot.y + t * 0.2 + local * 4, bn.rot.z);
      dummy.scale.setScalar(bn.s * spread * (1 - local * 0.85));
      dummy.updateMatrix();
      cluster.current.setMatrixAt(i, dummy.matrix);
    });
    cluster.current.instanceMatrix.needsUpdate = true;

    const gIn = range(S, 1.45, 1.95);
    const gOut = range(S, 2.75, 3.2);
    grinder.current.visible = gIn > 0 && gOut < 1;
    grinder.current.position.set(lerp(0, portrait ? -5 : -8, gOut), lerp(-7, grinderBase.y, gIn), 0);
    grinder.current.rotation.y = -0.5 + gIn * 0.6 + t * 0.05;

    // Ground coffee falling from the spout.
    const emit = S > 2.1 && S < 3.0 ? 1 : 0;
    const gp = groundsData.pos;
    for (let i = 0; i < G; i++) {
      const life = (t * 0.6 + groundsData.seed[i]) % 1;
      gp[i * 3] = grinder.current.position.x + (groundsData.seed[i] - 0.5) * 0.12 * (1 + life);
      gp[i * 3 + 1] = grinder.current.position.y + 0.65 - life * 0.45;
      gp[i * 3 + 2] = 0.48 + Math.sin(i) * 0.05;
    }
    grounds.current.geometry.attributes.position.needsUpdate = true;
    grounds.current.material.opacity = emit * 0.9;

    // Scene 4: espresso extraction.
    const sIn = range(S, 2.85, 3.4);
    const sOut = range(S, 4.35, 4.85);
    station.current.visible = sIn > 0 && sOut < 1;
    station.current.position.set(0, lerp(7, 1.35, sIn) + sOut * 6, 0);
    flow.current = range(S, 3.3, 3.6) * (1 - clamp01((S - 4.2) / 0.15));

    // Scene 5: espresso fills the cup. Scene 6: cup takes centre stage.
    const cIn = range(S, 2.95, 3.45);
    const center = range(S, 4.35, 4.9);
    cup.current.visible = cIn > 0;
    fill.current = range(S, 3.5, 4.25);
    cup.current.position.set(0, lerp(-7, -1.55, cIn) + center * (portrait ? -0.1 : 0.15), 0);
    cup.current.scale.setScalar(lerp(0.65, 1.0, center));
    cup.current.rotation.set(lerp(0.12, 0.42, center), -0.6 + center * 0.8 + t * 0.08 * center, 0);

    // Brand reveal.
    const reveal = range(S, 4.45, 4.95);
    logo.current.visible = reveal > 0.01;
    logo.current.material.opacity = reveal;
    logo.current.position.set(0, (portrait ? 2.1 : 1.75) + (1 - reveal) * 0.4, -0.8);
  });

  const logoW = portrait ? 2.5 : 2.9;

  return (
    <>
      <color attach="background" args={[pal.bg]} />
      <fog attach="fog" args={[pal.bg, 6, 18]} />
      <StudioLights shadows={false} />
      <Glow position={[0, 0, -4]} size={12} opacity={0.35} />
      <CoffeeBean ref={heroBean} detail="high" />
      <instancedMesh ref={cluster} args={[getBeanGeometry(mobile ? 'low' : 'mid'), getBeanMaterial('roast'), N]} frustumCulled={false} />
      <Grinder ref={grinder} />
      <points ref={grounds} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[groundsData.pos, 3]} />
        </bufferGeometry>
        <pointsMaterial map={getSoftDotTexture()} color="#5a2e17" size={0.06} transparent depthWrite={false} />
      </points>
      <EspressoStation ref={station} flowRef={flow} streamLength={2.1} />
      <CoffeeCup ref={cup} fillRef={fill} steam />
      <mesh ref={logo}>
        <planeGeometry args={[logoW, logoW / BRAND.logoRatio]} />
        <meshBasicMaterial map={logoTex} transparent opacity={0} depthWrite={false} toneMapped={false} fog={false} />
      </mesh>
      <Particles count={mobile ? 120 : 280} spread={[14, 10, 8]} size={0.05} opacity={0.5} />
    </>
  );
}
