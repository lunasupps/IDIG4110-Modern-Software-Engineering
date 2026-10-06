import { useState } from 'react';
import type { FC } from 'react';
import { Html } from '@react-three/drei';
import type { Room3DConfig } from '../../../types/room3d';
import { RoomProps } from '../RoomProps/RoomProps';
import './Room3D.css';

interface Room3DProps {
  room: Room3DConfig;
  isSelected: boolean;
  onSelect: (roomId: string) => void;
  elevationOffset?: number;
  showBadge?: boolean;
}

export const Room3D: FC<Room3DProps> = ({
  room,
  isSelected,
  onSelect,
  elevationOffset = 0,
  showBadge = true,
}) => {
  const [hovered, setHovered] = useState(false);
  const [width, , depth] = room.dimensions;
  const [x, y, z] = room.position;

  const wallHeight = room.wallHeight ?? 1.5;
  const wallThickness = room.wallThickness ?? 0.14;
  const wallColor = room.wallColor ?? '#ffffff';
  const openWalls = room.openWalls ?? [];

  const isNorthOpen = openWalls.includes('north');
  const isSouthOpen = openWalls.includes('south');
  const isEastOpen = openWalls.includes('east');
  const isWestOpen = openWalls.includes('west');

  // Interactive floor color and emissive glow
  const floorBaseColor = isSelected
    ? '#10b981'
    : hovered
    ? '#a7f3d0'
    : room.color || '#e8dfd8';

  return (
    <group position={[x, y + elevationOffset, z]}>
      {/* 1. Interactive Floor Plate */}
      <mesh
        position={[0, 0.04, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(room.id);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[width, 0.08, depth]} />
        <meshStandardMaterial
          color={floorBaseColor}
          emissive={isSelected ? '#059669' : hovered ? '#10b981' : '#000000'}
          emissiveIntensity={isSelected ? 0.45 : hovered ? 0.25 : 0}
          roughness={0.4}
          metalness={0.05}
        />
      </mesh>

      {/* Subtle Architectural Perimeter Floor Base Rim */}
      <mesh position={[0, 0.082, 0]}>
        <boxGeometry args={[width + 0.015, 0.008, depth + 0.015]} />
        <meshStandardMaterial
          color={isSelected ? '#059669' : '#cbd5e1'}
          wireframe={true}
        />
      </mesh>

      {/* 2. Parametric Architectural Cutaway Walls */}
      {/* North Wall */}
      {!isNorthOpen && (
        <group position={[0, wallHeight / 2 + 0.08, -depth / 2 + wallThickness / 2]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[width, wallHeight, wallThickness]} />
            <meshStandardMaterial color={wallColor} roughness={0.7} />
          </mesh>
          {/* Dark Charcoal Top Trim / Window frame accent */}
          <mesh position={[0, wallHeight / 2, 0]}>
            <boxGeometry args={[width, 0.02, wallThickness + 0.01]} />
            <meshStandardMaterial color="#334155" roughness={0.5} />
          </mesh>
        </group>
      )}

      {/* South Wall */}
      {!isSouthOpen && (
        <group position={[0, wallHeight / 2 + 0.08, depth / 2 - wallThickness / 2]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[width, wallHeight, wallThickness]} />
            <meshStandardMaterial color={wallColor} roughness={0.7} />
          </mesh>
          <mesh position={[0, wallHeight / 2, 0]}>
            <boxGeometry args={[width, 0.02, wallThickness + 0.01]} />
            <meshStandardMaterial color="#334155" roughness={0.5} />
          </mesh>
        </group>
      )}

      {/* East Wall */}
      {!isEastOpen && (
        <group position={[width / 2 - wallThickness / 2, wallHeight / 2 + 0.08, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[wallThickness, wallHeight, depth]} />
            <meshStandardMaterial color={wallColor} roughness={0.7} />
          </mesh>
          <mesh position={[0, wallHeight / 2, 0]}>
            <boxGeometry args={[wallThickness + 0.01, 0.02, depth]} />
            <meshStandardMaterial color="#334155" roughness={0.5} />
          </mesh>
        </group>
      )}

      {/* West Wall */}
      {!isWestOpen && (
        <group position={[-width / 2 + wallThickness / 2, wallHeight / 2 + 0.08, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[wallThickness, wallHeight, depth]} />
            <meshStandardMaterial color={wallColor} roughness={0.7} />
          </mesh>
          <mesh position={[0, wallHeight / 2, 0]}>
            <boxGeometry args={[wallThickness + 0.01, 0.02, depth]} />
            <meshStandardMaterial color="#334155" roughness={0.5} />
          </mesh>
        </group>
      )}

      {/* 3. Interior Procedural Furniture Props */}
      <RoomProps
        type={room.type}
        width={width}
        depth={depth}
      />

      {/* 4. In-Scene 3D Floating HTML Badge */}
      {showBadge && (
        <Html
          position={[0, wallHeight * 0.65, 0]}
          center
          distanceFactor={14}
          zIndexRange={[100, 0]}
        >
          <div
            className={`room-3d-badge ${
              isSelected ? 'selected' : hovered ? 'hovered' : 'default'
            }`}
          >
            <span>{room.name}</span>
            <span
              className={`text-[9px] px-1 py-0.2 rounded font-mono ${
                isSelected
                  ? 'bg-emerald-900/60 text-emerald-100'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {room.telemetry.temperature.toFixed(0)}°C
            </span>
          </div>
        </Html>
      )}
    </group>
  );
};
