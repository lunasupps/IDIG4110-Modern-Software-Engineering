import type { FC } from 'react';
import './LightingRig.css';

export const LightingRig: FC = () => {
  return (
    <>
      {/* 1. Global Ambient Light for clean Scandinavian illumination */}
      <ambientLight intensity={0.9} color="#ffffff" />

      {/* 2. Main Sun / Key Light with Shadow Mapping */}
      <directionalLight
        position={[14, 22, 12]}
        intensity={1.2}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={60}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-bias={-0.0001}
      />

      {/* 3. Soft Opposite Fill Light to eliminate harsh black shadows */}
      <directionalLight position={[-12, 12, -10]} intensity={0.4} color="#f1f5f9" />

      {/* 4. Subtle Top Down Studio Light */}
      <pointLight position={[0, 15, 0]} intensity={0.3} color="#ffffff" />
    </>
  );
};
