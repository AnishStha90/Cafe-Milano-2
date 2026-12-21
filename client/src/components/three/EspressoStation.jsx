import { forwardRef, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getMetalMaterial } from './materials';

const streamMat = () =>
  new THREE.ShaderMaterial({
    transparent: true,
    uniforms: { uTime: { value: 0 }, uFlow: { value: 1 } },
    vertexShader: /* glsl */ `
      varying vec2 vUv; uniform float uTime;
      void main() {
        vUv = uv;
        vec3 p = position;
        float w = sin(uv.y * 30.0 - uTime * 12.0) * 0.08 + 1.0;
        p.xz *= w * mix(1.0, 0.65, uv.y);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec2 vUv; uniform float uTime; uniform float uFlow;
      void main() {
        float bands = 0.5 + 0.5 * sin(vUv.y * 40.0 + uTime * 14.0);
        vec3 a = vec3(0.16, 0.07, 0.03);
        vec3 b = vec3(0.62, 0.36, 0.17);
        vec3 col = mix(a, b, bands * 0.45 + (1.0 - vUv.y) * 0.25);
        float edge = 1.0 - smoothstep(uFlow - 0.02, uFlow, 1.0 - vUv.y);
        gl_FragColor = vec4(col, edge);
        #include <colorspace_fragment>
      }
    `,
  });

/**
 * Espresso group head + portafilter with an animated twin stream.
 * `flowRef` (0..1) controls how far the stream has travelled.
 */
const EspressoStation = forwardRef(function EspressoStation({ flowRef, streamLength = 1.4, ...props }, ref) {
  const mats = useMemo(() => [streamMat(), streamMat()], []);
  const groupRef = useRef();
  const chrome = getMetalMaterial('#d8d2cc', 0.16);
  const dark = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#21140f', roughness: 0.3, clearcoat: 1 }), []);
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ color: '#713a20', roughness: 0.55 }), []);

  useFrame((state) => {
    const f = flowRef ? flowRef.current : 1;
    mats.forEach((m) => {
      m.uniforms.uTime.value = state.clock.elapsedTime;
      m.uniforms.uFlow.value = f;
    });
    if (groupRef.current) groupRef.current.visible = f > 0.001;
  });

  return (
    <group ref={ref} {...props}>
      {/* Machine head */}
      <mesh position={[0, 0.55, -0.35]} material={dark} castShadow>
        <boxGeometry args={[1.5, 0.9, 1.1]} />
      </mesh>
      <mesh position={[0, 0.05, 0]} material={chrome} castShadow>
        <cylinderGeometry args={[0.36, 0.4, 0.22, 48]} />
      </mesh>
      {/* Portafilter basket and handle */}
      <mesh position={[0, -0.12, 0]} material={chrome} castShadow>
        <cylinderGeometry args={[0.38, 0.3, 0.16, 48]} />
      </mesh>
      <mesh position={[0.75, -0.14, 0.15]} rotation={[0, -0.2, Math.PI / 2 - 0.08]} material={wood} castShadow>
        <capsuleGeometry args={[0.07, 0.8, 8, 16]} />
      </mesh>
      <mesh position={[0, -0.24, 0]} material={chrome}>
        <cylinderGeometry args={[0.08, 0.06, 0.1, 24]} />
      </mesh>
      <group ref={groupRef}>
        {[-0.045, 0.045].map((x, i) => (
          <mesh key={i} position={[x, -0.29 - streamLength / 2, 0]} material={mats[i]}>
            <cylinderGeometry args={[0.018, 0.012, streamLength, 12, 32, true]} />
          </mesh>
        ))}
      </group>
    </group>
  );
});

export default EspressoStation;
