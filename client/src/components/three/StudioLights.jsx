import { usePalette } from './palette';
import { Environment, Lightformer } from '@react-three/drei';

/**
 * Warm cinematic lighting: key spot, caramel rim, red accent and an
 * environment built from light-formers (no HDR download required).
 */
export default function StudioLights({ accent = '#e71917', intensity = 1, shadows = true }) {
  const pal = usePalette();
  return (
    <>
      <ambientLight intensity={pal.ambient * intensity} color="#f6efe4" />
      <spotLight
        position={[4, 6, 5]}
        angle={0.5}
        penumbra={0.9}
        intensity={90 * intensity}
        color="#ffe2c2"
        castShadow={shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
      />
      <pointLight position={[-5, 1.5, -3]} intensity={30 * intensity} color="#c99a5a" distance={14} />
      <pointLight position={[6, -4, -2]} intensity={6 * intensity} color={accent} distance={12} />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2.2} color="#ffe4c8" position={[0, 5, -6]} scale={[10, 3, 1]} />
        <Lightformer form="rect" intensity={1.4} color="#c99a5a" position={[-6, 1, 0]} rotation-y={Math.PI / 2} scale={[8, 4, 1]} />
        <Lightformer form="rect" intensity={0.35} color={accent} position={[6, -1, 0]} rotation-y={-Math.PI / 2} scale={[6, 3, 1]} />
        <Lightformer form="ring" intensity={1.5} color="#fff6ea" position={[2, 3, 6]} scale={2} />
      </Environment>
    </>
  );
}
