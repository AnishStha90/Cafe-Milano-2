import { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/** Soft rising steam made from a few billboard planes with a noise shader. */
export default function Steam({ count = 3, height = 1.8, width = 0.9, opacity = 0.12, ...props }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { uTime: { value: 0 }, uOpacity: { value: opacity }, uSeed: { value: 0 } },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          uniform float uTime; uniform float uSeed;
          void main() {
            vUv = uv;
            vec3 p = position;
            p.x += sin(uv.y * 4.0 + uTime * 0.8 + uSeed) * 0.12 * uv.y;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          varying vec2 vUv;
          uniform float uTime; uniform float uOpacity; uniform float uSeed;
          float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
          float noise(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); vec2 u = f*f*(3.0-2.0*f);
            return mix(mix(hash(i), hash(i+vec2(1,0)), u.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), u.x), u.y); }
          void main() {
            vec2 uv = vUv;
            float n = noise(vec2(uv.x * 3.0 + uSeed, uv.y * 2.5 - uTime * 0.35));
            n += 0.5 * noise(vec2(uv.x * 6.0, uv.y * 5.0 - uTime * 0.6 + uSeed));
            float mask = smoothstep(0.0, 0.25, uv.y) * smoothstep(1.0, 0.45, uv.y);
            mask *= smoothstep(0.5, 0.15, abs(uv.x - 0.5 + sin(uv.y * 3.0 + uTime * 0.4 + uSeed) * 0.12));
            float a = smoothstep(0.55, 1.2, n) * mask * uOpacity;
            gl_FragColor = vec4(vec3(1.0, 0.96, 0.9), a);
          }
        `,
      }),
    [opacity]
  );
  const instances = useMemo(() => Array.from({ length: count }, (_, i) => {
    const m = material.clone();
    m.uniforms.uSeed.value = i * 3.7;
    return m;
  }), [count, material]);

  useFrame((state) => {
    instances.forEach((m) => {
      m.uniforms.uTime.value = state.clock.elapsedTime;
    });
  });

  return (
    <group {...props}>
      {instances.map((m, i) => (
        <mesh key={i} material={m} position={[(i - (count - 1) / 2) * 0.18, height / 2, i * 0.02]} rotation={[0, (i - 1) * 0.5, 0]}>
          <planeGeometry args={[width, height, 1, 16]} />
        </mesh>
      ))}
    </group>
  );
}
