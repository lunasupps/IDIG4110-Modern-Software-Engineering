import { Suspense, useRef, useState } from 'react';
import type { FC } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid, ContactShadows } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { Room3D } from './Room3D';
import { FLOORS, ROOMS } from '../../config/houseLayout';
import type { Room3DConfig } from '../../types/room3d';

export interface SmartHomeCanvasProps {
  initialFloor?: number | 'all';
  initialSelectedRoomId?: string | null;
  onRoomSelect?: (room: Room3DConfig | null) => void;
}

export const SmartHomeCanvas: FC<SmartHomeCanvasProps> = ({
  initialFloor = 1,
  initialSelectedRoomId = null,
  onRoomSelect,
}) => {
  const [activeFloor, setActiveFloor] = useState<number | 'all'>(initialFloor);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(initialSelectedRoomId);
  const [roomsData, setRoomsData] = useState<Room3DConfig[]>(ROOMS);
  const controlsRef = useRef<OrbitControlsImpl>(null);

  const selectedRoom = roomsData.find((r) => r.id === selectedRoomId) || null;

  const handleSelectRoom = (roomId: string) => {
    const nextId = selectedRoomId === roomId ? null : roomId;
    setSelectedRoomId(nextId);
    const found = nextId ? roomsData.find((r) => r.id === nextId) || null : null;
    onRoomSelect?.(found);
  };

  const handleToggleLights = (roomId: string) => {
    setRoomsData((prev) =>
      prev.map((r) =>
        r.id === roomId
          ? {
              ...r,
              telemetry: {
                ...r.telemetry,
                lightsActive: !r.telemetry.lightsActive,
                powerUsage: r.telemetry.lightsActive
                  ? Math.max(0, r.telemetry.powerUsage - 60)
                  : r.telemetry.powerUsage + 60,
              },
            }
          : r
      )
    );
  };

  const handleToggleHvac = (roomId: string) => {
    setRoomsData((prev) =>
      prev.map((r) =>
        r.id === roomId
          ? {
              ...r,
              telemetry: {
                ...r.telemetry,
                hvacActive: !r.telemetry.hvacActive,
                powerUsage: r.telemetry.hvacActive
                  ? Math.max(0, r.telemetry.powerUsage - 250)
                  : r.telemetry.powerUsage + 250,
              },
            }
          : r
      )
    );
  };

  // Camera presets
  const setCameraView = (view: 'iso' | 'top' | 'front') => {
    if (!controlsRef.current) return;
    const controls = controlsRef.current;
    if (view === 'iso') {
      controls.object.position.set(14, 14, 16);
      controls.target.set(0, 0, 0);
    } else if (view === 'top') {
      controls.object.position.set(0, 22, 0.01);
      controls.target.set(0, 0, 0);
    } else if (view === 'front') {
      controls.object.position.set(0, 6, 20);
      controls.target.set(0, 1, 0);
    }
    controls.update();
  };

  // Filter rooms according to active floor
  const visibleRooms = roomsData.filter((r) => {
    if (activeFloor === 'all') return true;
    return r.floor === activeFloor;
  });

  // Calculate elevation offset for exploded view
  const getElevationOffset = (floor: number): number => {
    if (activeFloor !== 'all') return 0;
    if (floor === -1) return 0;
    if (floor === 1) return 4.0;
    if (floor === 2) return 8.0;
    return 0;
  };

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', background: '#090d16', overflow: 'hidden' }}>
      {/* 3D WebGL Canvas */}
      <Canvas
        camera={{ position: [14, 13, 16], fov: 42 }}
        shadows
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
        style={{ width: '100%', height: '100%' }}
        onPointerMissed={(e) => {
          if (e.type === 'click') {
            setSelectedRoomId(null);
            onRoomSelect?.(null);
          }
        }}
      >
        {/* Ambient & Studio Lights */}
        <ambientLight intensity={0.65} />
        <hemisphereLight args={['#bae6fd', '#0f172a', 0.5]} />
        <directionalLight
          position={[12, 18, 10]}
          intensity={1.4}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-far={50}
          shadow-camera-left={-12}
          shadow-camera-right={12}
          shadow-camera-top={12}
          shadow-camera-bottom={-12}
          shadow-bias={-0.0001}
        />
        <pointLight position={[-10, 8, -10]} intensity={0.4} color="#38bdf8" />

        <Suspense fallback={null}>
          {/* Ground Grid */}
          <Grid
            position={[0, -0.01, 0]}
            infiniteGrid
            cellSize={1}
            sectionSize={4}
            fadeDistance={35}
            cellColor="#1e293b"
            sectionColor="#334155"
          />

          {/* Contact Shadows for realism */}
          <ContactShadows
            position={[0, -0.02, 0]}
            opacity={0.6}
            scale={35}
            blur={1.5}
            far={10}
            color="#000000"
          />

          {/* Foundation Slab */}
          <mesh position={[0, -0.15, 0]} receiveShadow>
            <boxGeometry args={[12.5, 0.25, 11]} />
            <meshStandardMaterial color="#0b1120" roughness={0.8} />
          </mesh>

          {/* Render Rooms */}
          <group position={[0, 0, 0]}>
            {visibleRooms.map((room) => (
              <Room3D
                key={room.id}
                room={room}
                isSelected={room.id === selectedRoomId}
                onSelect={handleSelectRoom}
                elevationOffset={getElevationOffset(room.floor)}
              />
            ))}
          </group>
        </Suspense>

        {/* Orbit Controls with Damping */}
        <OrbitControls
          ref={controlsRef}
          makeDefault
          enableDamping
          dampingFactor={0.05}
          maxPolarAngle={Math.PI / 2.05}
          minDistance={4}
          maxDistance={45}
        />
      </Canvas>

      {/* Top HUD: Title & Quick Controls */}
      <div
        style={{
          position: 'absolute',
          top: 16,
          left: 16,
          right: 16,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          pointerEvents: 'none',
        }}
      >
        {/* Title Badge */}
        <div
          style={{
            pointerEvents: 'auto',
            background: 'rgba(15, 23, 42, 0.85)',
            border: '1px solid rgba(51, 65, 85, 0.6)',
            borderRadius: '10px',
            padding: '10px 16px',
            backdropFilter: 'blur(10px)',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.4)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: '#10b981',
                boxShadow: '0 0 8px #10b981',
              }}
            />
            <h1
              style={{
                margin: 0,
                fontSize: '14px',
                fontWeight: 700,
                letterSpacing: '0.05em',
                color: '#f8fafc',
                textTransform: 'uppercase',
              }}
            >
              3D Smart Home Digital Twin
            </h1>
          </div>
          <p style={{ margin: '3px 0 0', fontSize: '11px', color: '#94a3b8' }}>
            Interactive procedural architecture with real-time telemetry
          </p>
        </div>

        {/* Camera Presets */}
        <div
          style={{
            pointerEvents: 'auto',
            display: 'flex',
            gap: '6px',
            background: 'rgba(15, 23, 42, 0.85)',
            border: '1px solid rgba(51, 65, 85, 0.6)',
            borderRadius: '10px',
            padding: '6px',
            backdropFilter: 'blur(10px)',
          }}
        >
          <button
            type="button"
            onClick={() => setCameraView('iso')}
            style={{
              background: 'rgba(30, 41, 59, 0.6)',
              border: '1px solid rgba(71, 85, 105, 0.4)',
              color: '#cbd5e1',
              padding: '6px 10px',
              borderRadius: '6px',
              fontSize: '11px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            Isometric
          </button>
          <button
            type="button"
            onClick={() => setCameraView('top')}
            style={{
              background: 'rgba(30, 41, 59, 0.6)',
              border: '1px solid rgba(71, 85, 105, 0.4)',
              color: '#cbd5e1',
              padding: '6px 10px',
              borderRadius: '6px',
              fontSize: '11px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            Top-Down
          </button>
          <button
            type="button"
            onClick={() => setCameraView('front')}
            style={{
              background: 'rgba(30, 41, 59, 0.6)',
              border: '1px solid rgba(71, 85, 105, 0.4)',
              color: '#cbd5e1',
              padding: '6px 10px',
              borderRadius: '6px',
              fontSize: '11px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            Front View
          </button>
        </div>
      </div>

      {/* Bottom Center: Floor Level Switcher */}
      <div
        style={{
          position: 'absolute',
          bottom: 24,
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          gap: '8px',
          background: 'rgba(15, 23, 42, 0.9)',
          border: '1px solid rgba(51, 65, 85, 0.8)',
          borderRadius: '12px',
          padding: '6px 10px',
          backdropFilter: 'blur(12px)',
          boxShadow: '0 8px 30px rgba(0, 0, 0, 0.6)',
          zIndex: 10,
        }}
      >
        {FLOORS.map((floor) => {
          const isActive = activeFloor === floor.id;
          return (
            <button
              key={floor.id}
              type="button"
              onClick={() => setActiveFloor(floor.id)}
              style={{
                background: isActive ? '#0284c7' : 'transparent',
                color: isActive ? '#ffffff' : '#94a3b8',
                border: isActive
                  ? '1px solid #38bdf8'
                  : '1px solid transparent',
                borderRadius: '8px',
                padding: '8px 14px',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: isActive ? '0 0 12px rgba(2, 132, 199, 0.5)' : 'none',
              }}
            >
              <span>{floor.shortName}</span>
              <span
                style={{
                  fontSize: '10px',
                  opacity: 0.75,
                  padding: '2px 5px',
                  borderRadius: '4px',
                  background: isActive
                    ? 'rgba(0,0,0,0.25)'
                    : 'rgba(255,255,255,0.06)',
                }}
              >
                {floor.id === -1 ? 'B' : `L${floor.id}`}
              </span>
            </button>
          );
        })}

        {/* Exploded / All Floors View Toggle */}
        <button
          type="button"
          onClick={() => setActiveFloor('all')}
          style={{
            background: activeFloor === 'all' ? '#8b5cf6' : 'transparent',
            color: activeFloor === 'all' ? '#ffffff' : '#94a3b8',
            border:
              activeFloor === 'all'
                ? '1px solid #c084fc'
                : '1px solid transparent',
            borderRadius: '8px',
            padding: '8px 14px',
            fontSize: '12px',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
            boxShadow:
              activeFloor === 'all'
                ? '0 0 12px rgba(139, 92, 246, 0.5)'
                : 'none',
          }}
        >
          <span>ALL FLOORS</span>
          <span
            style={{
              fontSize: '10px',
              opacity: 0.75,
              padding: '2px 5px',
              borderRadius: '4px',
              background:
                activeFloor === 'all'
                  ? 'rgba(0,0,0,0.25)'
                  : 'rgba(255,255,255,0.06)',
            }}
          >
            3D STACK
          </span>
        </button>
      </div>

      {/* Right Floating Panel: Room Details Inspector (when room is selected) */}
      {selectedRoom && (
        <div
          style={{
            position: 'absolute',
            top: 80,
            right: 20,
            width: 320,
            background: 'rgba(15, 23, 42, 0.92)',
            border: '1px solid rgba(56, 189, 248, 0.5)',
            borderRadius: '14px',
            padding: '18px',
            backdropFilter: 'blur(16px)',
            boxShadow:
              '0 12px 40px rgba(0, 0, 0, 0.6), 0 0 20px rgba(56, 189, 248, 0.15)',
            color: '#f8fafc',
            zIndex: 20,
            animation: 'fadeIn 0.2s ease-out',
          }}
        >
          {/* Header */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              marginBottom: '12px',
              borderBottom: '1px solid rgba(51, 65, 85, 0.6)',
              paddingBottom: '12px',
            }}
          >
            <div>
              <div
                style={{
                  fontSize: '10px',
                  fontWeight: 700,
                  color: '#38bdf8',
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                }}
              >
                Floor {selectedRoom.floor === -1 ? 'Sub -1 (Basement)' : selectedRoom.floor} • Room Telemetry
              </div>
              <h2
                style={{
                  margin: '4px 0 0',
                  fontSize: '18px',
                  fontWeight: 700,
                  color: '#ffffff',
                }}
              >
                {selectedRoom.name}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => handleSelectRoom(selectedRoom.id)}
              style={{
                background: 'rgba(51, 65, 85, 0.5)',
                border: 'none',
                color: '#94a3b8',
                borderRadius: '6px',
                width: '26px',
                height: '26px',
                cursor: 'pointer',
                fontSize: '14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              ✕
            </button>
          </div>

          {/* Description */}
          {selectedRoom.description && (
            <p
              style={{
                fontSize: '12px',
                lineHeight: 1.4,
                color: '#cbd5e1',
                margin: '0 0 14px',
              }}
            >
              {selectedRoom.description}
            </p>
          )}

          {/* Metrics Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '8px',
              marginBottom: '14px',
            }}
          >
            {/* Temperature */}
            <div
              style={{
                background: 'rgba(30, 41, 59, 0.6)',
                border: '1px solid rgba(51, 65, 85, 0.5)',
                borderRadius: '8px',
                padding: '10px',
              }}
            >
              <div style={{ fontSize: '10px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 600 }}>
                Temperature
              </div>
              <div style={{ fontSize: '18px', fontWeight: 700, color: '#f8fafc', marginTop: '2px' }}>
                {selectedRoom.telemetry.temperature}°C
              </div>
            </div>

            {/* Humidity */}
            <div
              style={{
                background: 'rgba(30, 41, 59, 0.6)',
                border: '1px solid rgba(51, 65, 85, 0.5)',
                borderRadius: '8px',
                padding: '10px',
              }}
            >
              <div style={{ fontSize: '10px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 600 }}>
                Humidity
              </div>
              <div style={{ fontSize: '18px', fontWeight: 700, color: '#f8fafc', marginTop: '2px' }}>
                {selectedRoom.telemetry.humidity}%
              </div>
            </div>

            {/* Power Usage */}
            <div
              style={{
                background: 'rgba(30, 41, 59, 0.6)',
                border: '1px solid rgba(51, 65, 85, 0.5)',
                borderRadius: '8px',
                padding: '10px',
              }}
            >
              <div style={{ fontSize: '10px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 600 }}>
                Power Draw
              </div>
              <div style={{ fontSize: '18px', fontWeight: 700, color: '#38bdf8', marginTop: '2px' }}>
                {selectedRoom.telemetry.powerUsage} W
              </div>
            </div>

            {/* Occupants */}
            <div
              style={{
                background: 'rgba(30, 41, 59, 0.6)',
                border: '1px solid rgba(51, 65, 85, 0.5)',
                borderRadius: '8px',
                padding: '10px',
              }}
            >
              <div style={{ fontSize: '10px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 600 }}>
                Occupancy
              </div>
              <div style={{ fontSize: '18px', fontWeight: 700, color: '#10b981', marginTop: '2px' }}>
                {selectedRoom.telemetry.occupancy} {selectedRoom.telemetry.occupancy === 1 ? 'person' : 'people'}
              </div>
            </div>
          </div>

          {/* Dimensions */}
          <div
            style={{
              background: 'rgba(30, 41, 59, 0.4)',
              border: '1px solid rgba(51, 65, 85, 0.3)',
              borderRadius: '8px',
              padding: '8px 12px',
              fontSize: '11px',
              color: '#94a3b8',
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: '14px',
            }}
          >
            <span>Dimensions:</span>
            <span style={{ color: '#e2e8f0', fontWeight: 600 }}>
              {selectedRoom.dimensions[0]}m × {selectedRoom.dimensions[2]}m (
              {(selectedRoom.dimensions[0] * selectedRoom.dimensions[2]).toFixed(1)} m²)
            </span>
          </div>

          {/* Quick Actuator Actions */}
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              onClick={() => handleToggleLights(selectedRoom.id)}
              style={{
                flex: 1,
                padding: '8px',
                borderRadius: '6px',
                border: '1px solid',
                borderColor: selectedRoom.telemetry.lightsActive
                  ? '#10b981'
                  : 'rgba(71, 85, 105, 0.6)',
                background: selectedRoom.telemetry.lightsActive
                  ? 'rgba(16, 185, 129, 0.15)'
                  : 'rgba(30, 41, 59, 0.5)',
                color: selectedRoom.telemetry.lightsActive
                  ? '#10b981'
                  : '#94a3b8',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              {selectedRoom.telemetry.lightsActive ? '💡 LIGHTS ON' : '💡 LIGHTS OFF'}
            </button>
            <button
              type="button"
              onClick={() => handleToggleHvac(selectedRoom.id)}
              style={{
                flex: 1,
                padding: '8px',
                borderRadius: '6px',
                border: '1px solid',
                borderColor: selectedRoom.telemetry.hvacActive
                  ? '#38bdf8'
                  : 'rgba(71, 85, 105, 0.6)',
                background: selectedRoom.telemetry.hvacActive
                  ? 'rgba(56, 189, 248, 0.15)'
                  : 'rgba(30, 41, 59, 0.5)',
                color: selectedRoom.telemetry.hvacActive
                  ? '#38bdf8'
                  : '#94a3b8',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              {selectedRoom.telemetry.hvacActive ? '❄️ HVAC ON' : '❄️ HVAC OFF'}
            </button>
          </div>
        </div>
      )}

      {/* Navigation Helper Hint (Bottom Left) */}
      <div
        style={{
          position: 'absolute',
          bottom: 20,
          left: 20,
          background: 'rgba(15, 23, 42, 0.75)',
          border: '1px solid rgba(51, 65, 85, 0.4)',
          borderRadius: '8px',
          padding: '6px 12px',
          fontSize: '11px',
          color: '#64748b',
          backdropFilter: 'blur(8px)',
          pointerEvents: 'none',
        }}
      >
        <span>Rotate: Left Click + Drag</span> • <span>Pan: Right Click + Drag</span> • <span>Zoom: Scroll</span> • <span>Select: Click Room</span>
      </div>
    </div>
  );
};
