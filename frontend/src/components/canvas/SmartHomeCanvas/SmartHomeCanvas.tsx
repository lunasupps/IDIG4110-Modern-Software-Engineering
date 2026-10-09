import { Suspense, forwardRef, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, ContactShadows } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { ChaosScenario, Room3DConfig } from '../../../types/room3d';
import { Room3D } from '../Room3D/Room3D';
import { LightingRig } from '../LightingRig/LightingRig';

interface SmartHomeCanvasProps {
  activeFloor: number | 'all';
  selectedRoomId: string | null;
  roomsData: Room3DConfig[];
  onSelectRoom: (roomId: string) => void;
  activeScenario?: ChaosScenario;
}

export const SmartHomeCanvas = forwardRef<OrbitControlsImpl, SmartHomeCanvasProps>(
  ({ activeFloor, selectedRoomId, roomsData, onSelectRoom, activeScenario }, ref) => {
    const containerRef = useRef<HTMLDivElement>(null);

    // Filter rooms for current floor or all floors
    const visibleRooms = roomsData.filter((r) => {
      if (activeFloor === 'all') return true;
      return r.floor === activeFloor;
    });

    // Elevation calculation for exploded stacked 3D view
    const getElevationOffset = (floor: number): number => {
      if (activeFloor !== 'all') return 0;
      if (floor === -1) return 0;
      if (floor === 1) return 3.8;
      if (floor === 2) return 7.6;
      return 0;
    };

    const getCursorClass = () => {
      if (!activeScenario) return 'cursor-grab active:cursor-grabbing';
      switch (activeScenario) {
        case 'fire':
          return 'cursor-chaos-fire';
        case 'breakIn':
          return 'cursor-chaos-breakIn';
        case 'powerOutage':
          return 'cursor-chaos-powerOutage';
        case 'gasLeak':
          return 'cursor-chaos-gasLeak';
        default:
          return 'cursor-crosshair';
      }
    };

    return (
      <div
        ref={containerRef}
        className={`w-full h-full relative outline-none ${getCursorClass()}`}
      >
        <Canvas
          camera={{ position: [14, 15, 17], fov: 38 }}
          shadows
          className="w-full h-full"
          gl={{ antialias: true, alpha: true }}
        >
          {/* Studio Lights */}
          <LightingRig />

          <Suspense fallback={null}>
            <group position={[0, 0, 0]}>
              {/* Foundation Plinth Base under the home */}
              <mesh position={[0, -0.15, 0]} receiveShadow>
                <boxGeometry args={[12.6, 0.3, 11.2]} />
                <meshStandardMaterial color="#f1f5f9" roughness={0.8} />
              </mesh>

              {/* Render Procedural 3D Rooms */}
              {visibleRooms.map((room) => (
                <Room3D
                  key={room.id}
                  room={room}
                  isSelected={room.id === selectedRoomId}
                  onSelect={onSelectRoom}
                  elevationOffset={getElevationOffset(room.floor)}
                  portal={containerRef as React.RefObject<HTMLElement>}
                />
              ))}

              {/* Soft Ambient Contact Shadow under building */}
              <ContactShadows
                position={[0, -0.31, 0]}
                opacity={0.4}
                scale={28}
                blur={2.0}
                far={10}
                color="#64748b"
              />
            </group>
          </Suspense>

          {/* Interactive Pan, Zoom, and Rotate Orbit Controls */}
          <OrbitControls
            ref={ref}
            makeDefault
            enableDamping
            dampingFactor={0.06}
            maxPolarAngle={Math.PI / 2.1}
            minDistance={6}
            maxDistance={48}
          />
        </Canvas>
      </div>
    );
  }
);

SmartHomeCanvas.displayName = 'SmartHomeCanvas';
