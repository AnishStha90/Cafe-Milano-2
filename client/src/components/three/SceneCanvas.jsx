import { Suspense, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import * as THREE from 'three';
import { useInView } from '../../hooks/useInView';
import { deviceTier, hasWebGL } from '../../utils/webgl';

/**
 * Shared WebGL wrapper:
 * - shows `fallback` when WebGL is unavailable,
 * - mounts lazily when near the viewport and pauses rendering offscreen,
 * - adapts pixel ratio to device tier and measured performance,
 * - disposes the renderer on unmount.
 */
export default function SceneCanvas({
  children,
  fallback = null,
  className = '',
  camera = { position: [0, 0, 8], fov: 35 },
  shadows = false,
  label = 'Decorative 3D coffee scene',
  eager = false,
  onCreated,
  style,
}) {
  const [ref, inView] = useInView({ rootMargin: '300px' });
  const [mounted, setMounted] = useState(eager);
  const [supported] = useState(() => (typeof window === 'undefined' ? false : hasWebGL()));
  const tier = typeof window === 'undefined' ? 'high' : deviceTier();
  const maxDpr = tier === 'high' ? 1.75 : tier === 'mid' ? 1.4 : 1.25;
  const [dpr, setDpr] = useState(Math.min(maxDpr, typeof window !== 'undefined' ? window.devicePixelRatio : 1));

  useEffect(() => {
    if (inView) setMounted(true);
  }, [inView]);

  return (
    <div ref={ref} className={className} style={style} role="img" aria-label={label}>
      {!supported
        ? fallback
        : mounted && (
            <Canvas
              dpr={dpr}
              frameloop={inView ? 'always' : 'never'}
              shadows={shadows}
              camera={camera}
              gl={{ antialias: tier !== 'low', powerPreference: 'high-performance', alpha: true, preserveDrawingBuffer: false }}
              onCreated={(state) => {
                state.gl.toneMapping = THREE.ACESFilmicToneMapping;
                state.gl.toneMappingExposure = 1.05;
                onCreated?.(state);
              }}
            >
              <PerformanceMonitor
                onDecline={() => setDpr((d) => Math.max(1, d - 0.25))}
                onIncline={() => setDpr((d) => Math.min(maxDpr, d + 0.25))}
              />
              <Suspense fallback={null}>{children}</Suspense>
            </Canvas>
          )}
    </div>
  );
}
