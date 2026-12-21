import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import * as THREE from 'three';
import { useInView } from '../../hooks/useInView';
import { deviceTier, hasWebGL } from '../../utils/webgl';

// Rendered after the scene inside Suspense, so it only runs once the scene's
// code and assets are ready. Waits a couple of frames (shader compile happens
// on the first one) before reporting that the scene is visible.
function FirstFrame({ onReady }) {
  const frames = useRef(0);
  useFrame(() => {
    frames.current += 1;
    if (frames.current === 2) onReady();
  });
  return null;
}

/**
 * Shared WebGL wrapper:
 * - shows `fallback` when WebGL is unavailable,
 * - shows `poster` (a still of the scene) instantly and cross-fades to the
 *   live scene once its first frames have rendered, so the section is never blank,
 * - mounts well before the scene scrolls into view and pauses rendering offscreen,
 * - adapts pixel ratio to device tier and measured performance,
 * - disposes the renderer on unmount.
 */
export default function SceneCanvas({
  children,
  fallback = null,
  poster = null,
  className = '',
  camera = { position: [0, 0, 8], fov: 35 },
  shadows = false,
  label = 'Decorative 3D coffee scene',
  eager = false,
  mountMargin = '1500px',
  onCreated,
  style,
}) {
  // Two observers: a wide one to mount (download, build and compile) the scene
  // ahead of time, and a tight one to decide when it actually renders.
  const [mountRef, nearView] = useInView({ rootMargin: mountMargin });
  const [ref, inView] = useInView({ rootMargin: '200px' });
  const [mounted, setMounted] = useState(eager);
  const [ready, setReady] = useState(false);
  const [supported] = useState(() => (typeof window === 'undefined' ? false : hasWebGL()));
  const tier = typeof window === 'undefined' ? 'high' : deviceTier();
  const maxDpr = tier === 'high' ? 1.75 : tier === 'mid' ? 1.4 : 1.25;
  const [dpr, setDpr] = useState(Math.min(maxDpr, typeof window !== 'undefined' ? window.devicePixelRatio : 1));

  useEffect(() => {
    if (nearView) setMounted(true);
  }, [nearView]);

  const setRefs = (el) => {
    mountRef.current = el;
    ref.current = el;
  };

  // Until the first frame is drawn, render even when slightly offscreen so the
  // scene is warm by the time it scrolls in.
  const frameloop = inView || (mounted && !ready) ? 'always' : 'never';

  return (
    <div ref={setRefs} className={className} style={style} role="img" aria-label={label}>
      {!supported ? (
        fallback
      ) : (
        <>
          {poster && (
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ease-out ${ready ? 'opacity-0' : 'opacity-100'}`}
            >
              {poster}
            </div>
          )}
          {mounted && (
            <Canvas
              dpr={dpr}
              frameloop={frameloop}
              shadows={shadows}
              camera={camera}
              className={`transition-opacity duration-700 ease-out ${ready || !poster ? 'opacity-100' : 'opacity-0'}`}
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
              <Suspense fallback={null}>
                {children}
                {!ready && <FirstFrame onReady={() => setReady(true)} />}
              </Suspense>
            </Canvas>
          )}
        </>
      )}
    </div>
  );
}
