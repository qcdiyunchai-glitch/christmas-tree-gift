import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { PerspectiveCamera } from '@react-three/drei';
import { Bloom, EffectComposer, ToneMapping, Vignette } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import ChristmasTree from './TreeSystem';
import WishSystem from './WishSystem';
import Snow from './Snow';
import CameraRig from './CameraRig';
import SceneFallback from './SceneFallback';
import { COLORS } from '../constants';

function FirstFrame({ onFrame }: { onFrame: () => void }) {
  const requested = useRef<number | null>(null);

  useFrame(() => {
    if (requested.current === null) requested.current = requestAnimationFrame(onFrame);
  });

  useEffect(() => () => {
    if (requested.current !== null) cancelAnimationFrame(requested.current);
    requested.current = null;
  }, []);

  return null;
}

export default function Scene() {
  const [rendered, setRendered] = useState(false);

  return (
    <>
      {!rendered && <SceneFallback />}
      <div className="tree-canvas" data-ready={rendered}>
        <Canvas
          dpr={[1, 1.5]}
          gl={{
            antialias: false,
            powerPreference: 'high-performance',
            alpha: false,
            stencil: false,
            depth: true,
          }}
        >
          <color attach="background" args={[COLORS.background]} />
          <PerspectiveCamera makeDefault position={[0, 6, 46]} fov={40} />
          <CameraRig />
          <ambientLight intensity={0.1} color="#330011" />
          <spotLight position={[20, 30, 10]} angle={0.5} penumbra={1} intensity={2} color="#fff0f5" />
          <pointLight position={[-10, 5, -10]} intensity={1.5} color="#ffaa00" />

          <group position={[0, -2, 0]}>
            <ChristmasTree />
            <WishSystem />
          </group>
          <Snow />

          <EffectComposer enableNormalPass={false}>
            <Bloom luminanceThreshold={0.2} mipmapBlur intensity={1.2} radius={0.6} levels={8} />
            <Vignette eskil={false} offset={0.1} darkness={1} />
            <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          </EffectComposer>
          <FirstFrame onFrame={() => setRendered(true)} />
        </Canvas>
      </div>
    </>
  );
}
