// Development-only tool used to pre-render still images of the 3D scenes
// (WebGL fallbacks, gallery and story placeholders). Not part of the build.
// Usage: http://localhost:5173/render.html?shot=gallery-01
import { useEffect, useMemo, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import '../styles/index.css';
import HeroScene from '../components/three/scenes/HeroScene';
import UniverseScene from '../components/three/scenes/UniverseScene';
import JourneyScene from '../components/three/scenes/JourneyScene';
import ProductScene from '../components/three/scenes/ProductScene';
import ExperienceScene from '../components/three/scenes/ExperienceScene';
import CoffeeBean from '../components/three/CoffeeBean';
import CoffeeCup from '../components/three/CoffeeCup';
import CoffeeBag from '../components/three/CoffeeBag';
import BeanField from '../components/three/BeanField';
import Grinder from '../components/three/Grinder';
import EspressoStation from '../components/three/EspressoStation';
import StudioLights from '../components/three/StudioLights';
import Particles from '../components/three/Particles';
import Droplets from '../components/three/Droplets';
import Glow from '../components/three/scenes/Glow';
import { StaticTheme } from '../context/ThemeContext';

const params = new URLSearchParams(location.search);
const shot = params.get('shot') || 'hero';
// ?theme=dark renders the dark-theme version of a still.
const theme = params.get('theme') === 'dark' ? 'dark' : 'light';
const ref = (v) => ({ current: v });

function Cam({ position, look = [0, 0, 0], fov }) {
  const { camera } = useThree();
  useFrame(() => {
    camera.position.set(...position);
    if (fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    camera.lookAt(...look);
  });
  return null;
}

function Bg({ color = '#120c09', fog = [6, 18] }) {
  return (
    <>
      <color attach="background" args={[color]} />
      <fog attach="fog" args={[color, ...fog]} />
    </>
  );
}

function Heap({ n = 70, spread = 2.6 }) {
  const beans = useMemo(() => Array.from({ length: n }, () => [
    (Math.random() - 0.5) * spread * 2,
    Math.random() * Math.random() * 1.1 - 1,
    (Math.random() - 0.5) * spread,
    0.22 + Math.random() * 0.08,
    [Math.random() * 6, Math.random() * 6, Math.random() * 6],
  ]), [n, spread]);
  return beans.map(([x, y, z, s, r], i) => <CoffeeBean key={i} position={[x, y, z]} scale={s} rotation={r} />);
}

const SHOTS = {
  hero: () => <HeroScene progressRef={ref(0)} startedRef={ref(true)} reduced />,
  'hero-mobile': () => <HeroScene progressRef={ref(0)} startedRef={ref(true)} reduced mobile />,
  universe: () => <UniverseScene active={0} onSelect={() => {}} scrollRef={ref(0.5)} />,
  journey: () => <JourneyScene progressRef={ref(0.97)} />,
  'gallery-01': () => (
    <>
      <Bg />
      <StudioLights />
      <Heap n={80} />
      <Cam position={[0.5, 1.8, 4.2]} look={[0, -0.6, 0]} />
    </>
  ),
  'gallery-02': () => (
    <>
      <Bg />
      <StudioLights />
      <Glow position={[0, 0, -3]} size={8} opacity={0.4} />
      <EspressoStation position={[0, 1.5, 0]} flowRef={ref(1)} streamLength={1.7} />
      <CoffeeCup position={[0, -1.4, 0]} scale={0.6} fillRef={ref(0.7)} steam={false} />
      <Cam position={[1.6, 0.6, 4.4]} look={[0, 0.3, 0]} />
    </>
  ),
  'gallery-03': () => (
    <>
      <Bg />
      <StudioLights />
      <Glow position={[0, 0, -3]} size={6} opacity={0.45} />
      <CoffeeBean scale={1.3} rotation={[0.5, 0.6, 0.3]} />
      <Particles count={200} size={0.04} />
      <Cam position={[0, 0, 4.6]} />
    </>
  ),
  'gallery-04': () => (
    <>
      <Bg />
      <ProductScene product={{ _id: 'x', name: 'Signature Espresso Blend', roastLevel: 'Dark', accentColor: '#E71917', isDemo: true }} />
      <Cam position={[0.6, 0.3, 6.4]} />
    </>
  ),
  'gallery-05': () => (
    <>
      <Bg color="#21140f" />
      <StudioLights />
      <Glow position={[-1.5, 0.8, -2]} size={6} color="#e71917" opacity={0.5} />
      <Glow position={[1.6, -0.8, -2]} size={6} color="#159c32" opacity={0.4} />
      <BeanField count={40} radius={[0.6, 3]} height={3} repel={false} speed={0} />
      <Cam position={[0, 0, 7]} />
    </>
  ),
  'gallery-06': () => <ExperienceScene still />,
  'gallery-07': () => (
    <>
      <Bg />
      <StudioLights />
      <CoffeeCup rotation={[0.9, 0.4, 0]} />
      <Cam position={[0, 2.8, 3.6]} look={[0, 0.5, 0]} />
    </>
  ),
  'gallery-08': () => (
    <>
      <Bg />
      <StudioLights />
      <BeanField count={60} radius={[0.5, 6]} height={3.5} repel={false} speed={0} seed={5} detail="high" />
      <Droplets count={18} area={[10, 4, 3]} />
      <Cam position={[1.2, 0.3, 4.2]} look={[1.2, 0, 0]} />
    </>
  ),
  'story-01': () => (
    <>
      <Bg />
      <StudioLights />
      <Glow position={[0, 0, -3]} size={8} opacity={0.4} />
      <CoffeeBean scale={0.9} rotation={[1.1, 0.2, 0.5]} position={[0.4, 0.2, 0]} />
      <CoffeeBean scale={0.5} rotation={[0.2, 1.6, 0.2]} position={[-1.4, -0.9, -0.8]} />
      <Particles count={260} size={0.05} />
      <Cam position={[0, 0, 5.4]} />
    </>
  ),
  'story-02': () => (
    <>
      <Bg />
      <StudioLights />
      <Grinder position={[0, -1.5, 0]} rotation={[0, -0.4, 0]} />
      <Heap n={24} spread={1.2} />
      <Cam position={[2.4, 1.2, 5.8]} look={[0, 0, 0]} />
    </>
  ),
  'story-03': () => (
    <>
      <Bg />
      <StudioLights />
      {[-2.4, 0, 2.4].map((x, i) => (
        <CoffeeCup key={x} position={[x, -0.8, -Math.abs(x) * 0.4]} scale={0.75} accent={['#E71917', '#159C32', '#B87943'][i]} rotation={[0.35, -0.4 + i * 0.4, 0]} steam={false} />
      ))}
      <Cam position={[0, 1.8, 9.6]} look={[0, -0.4, 0]} />
    </>
  ),
  'story-04': () => <ExperienceScene still />,
  'ec-01': () => <ExperienceScene still />,
  'ec-02': () => <ExperienceScene still />,
  'ec-03': () => <ExperienceScene still />,
  product: () => (
    <>
      <Bg />
      <StudioLights />
      <CoffeeBag name="Cafe Milano" roast="Signature" />
      <Cam position={[0, 0, 5.5]} />
    </>
  ),
};

const EC_CAMS = {
  'gallery-06': { position: [-1.5, 1.9, 6.5], look: [0.5, 1.2, -1] },
  'story-04': { position: [2.5, 1.6, 5.6], look: [0.5, 1.2, -1] },
  'ec-01': { position: [0, 2.1, 7.2], look: [0, 1.3, -1] },
  'ec-02': { position: [3.6, 1.5, 3.4], look: [0, 1.1, -0.6] },
  'ec-03': { position: [-4.6, 1.4, 4.6], look: [-2.6, 0.9, 0] },
};

// Match the cameras the live sections use, so posters line up with the 3D scene.
const BASE_CAMS = {
  hero: { position: [0, 0, 8.2], fov: 35 },
  'hero-mobile': { position: [0, 0, 8.2], fov: 35 },
  universe: { position: [0, 1.2, 10.6], fov: 38 },
  journey: { position: [0, 0, 6], fov: 36 },
};

function Ready() {
  const frames = useRef(0);
  useFrame(() => {
    frames.current += 1;
    if (frames.current === 45) window.__ready = true;
  });
  return null;
}

function Studio() {
  useEffect(() => {
    document.fonts?.ready.then(() => (window.__fonts = true));
  }, []);
  const Scene = SHOTS[shot];
  const ec = EC_CAMS[shot];
  return (
    <Canvas
      dpr={1}
      gl={{ preserveDrawingBuffer: true, antialias: true }}
      camera={BASE_CAMS[shot] || { position: [0, 0, 8], fov: 35 }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
      }}
    >
      <Scene />
      {ec && <Cam {...ec} fov={45} />}
      <Ready />
    </Canvas>
  );
}

createRoot(document.getElementById('root')).render(
  <StaticTheme theme={theme}>
    <Studio />
  </StaticTheme>
);
