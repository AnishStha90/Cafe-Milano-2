import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { usePalette } from '../palette';
import CoffeeCup from '../CoffeeCup';
import EspressoStation from '../EspressoStation';
import Grinder from '../Grinder';
import Particles from '../Particles';
import Glow from './Glow';

const { damp } = THREE.MathUtils;

function canvasTexture(w, h, draw, repeat) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...repeat);
  }
  t.anisotropy = 8;
  return t;
}

function useMaterials(pal) {
  return useMemo(() => {
    const planks = canvasTexture(512, 512, (ctx, w, h) => {
      for (let i = 0; i < 8; i++) {
        const shade = 30 + Math.random() * 18;
        ctx.fillStyle = `rgb(${shade + 26},${shade + 10},${shade})`;
        ctx.fillRect(0, (i * h) / 8, w, h / 8 - 2);
        for (let k = 0; k < 40; k++) {
          ctx.strokeStyle = `rgba(0,0,0,${Math.random() * 0.15})`;
          ctx.beginPath();
          const y = (i * h) / 8 + Math.random() * (h / 8);
          ctx.moveTo(0, y);
          ctx.bezierCurveTo(w * 0.3, y + 3, w * 0.6, y - 3, w, y);
          ctx.stroke();
        }
      }
    }, [3, 6]);
    const plaster = canvasTexture(256, 256, (ctx, w, h) => {
      ctx.fillStyle = pal.plaster;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 2400; i++) {
        ctx.fillStyle = `rgba(${Math.random() > 0.5 ? '255,230,200' : '0,0,0'},${Math.random() * 0.05})`;
        ctx.fillRect(Math.random() * w, Math.random() * h, 3, 3);
      }
    }, [4, 2]);
    const slats = canvasTexture(512, 128, (ctx, w, h) => {
      ctx.fillStyle = '#3a2014';
      ctx.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 16) {
        ctx.fillStyle = `rgb(${92 + Math.random() * 20},${52 + Math.random() * 10},${30})`;
        ctx.fillRect(x, 0, 12, h);
      }
    }, [4, 1]);
    const sign = canvasTexture(1024, 256, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.font = '700 120px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = '#ff4a3a';
      ctx.shadowBlur = 30;
      ctx.fillStyle = '#ffd9d0';
      ctx.fillText('COMING SOON', w / 2, h / 2);
    });
    return {
      floor: new THREE.MeshStandardMaterial({ map: planks, roughness: 0.55, color: '#9a7a66' }),
      wall: new THREE.MeshStandardMaterial({ map: plaster, roughness: 0.95, color: pal.wall }),
      counterFront: new THREE.MeshStandardMaterial({ map: slats, roughness: 0.6 }),
      counterTop: new THREE.MeshPhysicalMaterial({ color: '#efe6d8', roughness: 0.25, clearcoat: 0.6 }),
      shelf: new THREE.MeshStandardMaterial({ color: '#4a2a1a', roughness: 0.6 }),
      brass: new THREE.MeshStandardMaterial({ color: '#c99a5a', metalness: 1, roughness: 0.3 }),
      shade: new THREE.MeshStandardMaterial({ color: '#21140f', roughness: 0.4, metalness: 0.4, side: THREE.DoubleSide }),
      bulb: new THREE.MeshBasicMaterial({ color: '#ffd7a0', toneMapped: false }),
      sign: new THREE.MeshBasicMaterial({ map: sign, transparent: true, toneMapped: false }),
      green: new THREE.MeshStandardMaterial({ color: '#1f5a2c', roughness: 0.7 }),
    };
  }, [pal]);
}

function Pendant({ position, m }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.2, 0]} material={m.shade}>
        <cylinderGeometry args={[0.008, 0.008, 2.4, 6]} />
      </mesh>
      <mesh material={m.shade}>
        <coneGeometry args={[0.32, 0.36, 32, 1, true]} />
      </mesh>
      <mesh position={[0, -0.12, 0]} material={m.bulb}>
        <sphereGeometry args={[0.09, 16, 12]} />
      </mesh>
      <pointLight position={[0, -0.3, 0]} intensity={7} distance={5} color="#ffc98a" decay={2} />
      <Glow position={[0, -0.15, 0.05]} size={1.4} color="#ffb870" opacity={0.6} />
    </group>
  );
}

const BAG_COLORS = ['#E71917', '#159C32', '#B87943', '#713A20', '#C99A5A', '#21140F'];

/**
 * Concept visualisation of the upcoming Experience Center interior:
 * tasting counter, espresso bar, retail shelf, pendant lights and a neon sign.
 * Not the final design — clearly labelled as a concept in the UI.
 */
export default function ExperienceScene({ progressRef, mobile, still }) {
  const pal = usePalette();
  const m = useMaterials(pal);
  const { camera, pointer, size } = useThree();
  const portrait = size.width < size.height;
  const look = useRef(new THREE.Vector3(0, 1.1, -1));

  useFrame((state, delta) => {
    if (still) return;
    const dt = Math.min(delta, 0.05);
    const p = progressRef?.current ?? 0.5;
    const tx = THREE.MathUtils.lerp(-2.2, 2.2, p) + pointer.x * 0.4;
    const tz = (portrait ? 9 : 6.6) - p * 1.2;
    camera.position.x = damp(camera.position.x, tx, 2, dt);
    camera.position.y = damp(camera.position.y, 1.75 + pointer.y * 0.2, 2, dt);
    camera.position.z = damp(camera.position.z, tz, 2, dt);
    look.current.x = damp(look.current.x, tx * 0.35, 2, dt);
    camera.lookAt(look.current);
  });

  const bags = useMemo(() => {
    const arr = [];
    for (let row = 0; row < 3; row++)
      for (let i = 0; i < 7; i++) arr.push({ x: -2.6 + i * 0.42 + (row % 2) * 0.1, y: 1.55 + row * 0.62, c: BAG_COLORS[(i + row * 2) % BAG_COLORS.length] });
    return arr;
  }, []);

  return (
    <>
      <color attach="background" args={[pal.experienceBg]} />
      <fog attach="fog" args={[pal.experienceBg, 8, 20]} />
      <ambientLight intensity={pal.ecAmbient[0]} color={pal.ecAmbient[1]} />
      <hemisphereLight args={pal.ecHemi} />
      <spotLight position={[0, 5, 4]} angle={0.7} penumbra={1} intensity={40} color="#ffdcb5" />

      {/* Room */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={m.floor} receiveShadow>
        <planeGeometry args={[20, 14]} />
      </mesh>
      <mesh position={[0, 3, -3.2]} material={m.wall}>
        <planeGeometry args={[20, 6]} />
      </mesh>
      <mesh position={[-7, 3, 1]} rotation={[0, Math.PI / 2, 0]} material={m.wall}>
        <planeGeometry args={[12, 6]} />
      </mesh>

      {/* Retail shelf with coffee bags */}
      <group position={[-2.2, 0, -3.05]}>
        {[1.25, 1.87, 2.49, 3.11].map((y) => (
          <mesh key={y} position={[-1.35, y, 0.15]} material={m.shelf}>
            <boxGeometry args={[3.4, 0.05, 0.35]} />
          </mesh>
        ))}
        {bags.map((b, i) => (
          <mesh key={i} position={[b.x, b.y - 0.02, 0.18]}>
            <boxGeometry args={[0.3, 0.5, 0.16]} />
            <meshStandardMaterial color={b.c} roughness={0.55} />
          </mesh>
        ))}
      </group>

      {/* Neon sign */}
      <mesh position={[2.6, 3.3, -3.15]} material={m.sign}>
        <planeGeometry args={[3.6, 0.9]} />
      </mesh>
      <pointLight position={[2.6, 3.3, -2.6]} intensity={4} distance={4} color="#ff4a3a" />

      {/* Plants */}
      {[-5.5, 5.8].map((x) => (
        <group key={x} position={[x, 0, -2.4]}>
          <mesh position={[0, 0.35, 0]} material={m.shade}>
            <cylinderGeometry args={[0.35, 0.28, 0.7, 24]} />
          </mesh>
          {Array.from({ length: 9 }).map((_, i) => (
            <mesh key={i} position={[Math.sin(i * 2.4) * 0.25, 1.1 + (i % 3) * 0.25, Math.cos(i * 2.4) * 0.25]} rotation={[Math.sin(i) * 0.6, i, Math.cos(i) * 0.5]} material={m.green}>
              <sphereGeometry args={[0.32, 10, 8]} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Bar counter */}
      <group position={[1.4, 0, -0.6]}>
        <mesh position={[0, 0.5, 0]} material={m.counterFront} castShadow>
          <boxGeometry args={[6.4, 1, 0.9]} />
        </mesh>
        <mesh position={[0, 1.03, 0]} material={m.counterTop} castShadow receiveShadow>
          <boxGeometry args={[6.6, 0.06, 1.05]} />
        </mesh>
        <mesh position={[0, 0.06, 0.48]} material={m.brass}>
          <boxGeometry args={[6.4, 0.04, 0.04]} />
        </mesh>
        <EspressoStation position={[-1.4, 1.62, -0.1]} scale={0.55} streamLength={0.5} />
        <Grinder position={[-0.2, 1.06, -0.15]} scale={0.32} spinning={false} />
        {[0.8, 1.3, 1.8, 2.4].map((x, i) => (
          <CoffeeCup key={x} position={[x, 1.06, 0.15]} scale={0.14} steam={i === 1 && !mobile} accent={i % 2 ? '#159C32' : '#E71917'} />
        ))}
      </group>

      {/* Stools */}
      {[-0.4, 0.9, 2.2, 3.5].map((x) => (
        <group key={x} position={[x, 0, 0.55]}>
          <mesh position={[0, 0.72, 0]} material={m.shelf}>
            <cylinderGeometry args={[0.22, 0.22, 0.06, 24]} />
          </mesh>
          <mesh position={[0, 0.36, 0]} material={m.brass}>
            <cylinderGeometry args={[0.025, 0.04, 0.72, 8]} />
          </mesh>
          <mesh position={[0, 0.02, 0]} material={m.brass}>
            <cylinderGeometry args={[0.18, 0.2, 0.03, 24]} />
          </mesh>
        </group>
      ))}

      {/* Tasting table */}
      <group position={[-3.2, 0, 1.2]}>
        <mesh position={[0, 0.75, 0]} material={m.counterTop}>
          <cylinderGeometry args={[0.8, 0.8, 0.05, 48]} />
        </mesh>
        <mesh position={[0, 0.37, 0]} material={m.shade}>
          <cylinderGeometry args={[0.06, 0.25, 0.74, 16]} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <CoffeeCup key={i} position={[Math.cos(i * 2.1) * 0.4, 0.78, Math.sin(i * 2.1) * 0.4]} scale={0.13} saucer steam={false} />
        ))}
      </group>

      {[-3.2, -0.2, 1.4, 3.0].map((x, i) => (
        <Pendant key={x} position={[x, 2.75 + (i % 2) * 0.15, i === 0 ? 1.2 : -0.6]} m={m} />
      ))}
      <Particles count={mobile ? 60 : 160} spread={[12, 5, 8]} size={0.03} opacity={0.4} color="#ffd9a8" speed={0.05} />
    </>
  );
}
