import { useState } from 'react';
import type { FC } from 'react';
import { Html } from '@react-three/drei';
import type { Room3DConfig } from '../../types/room3d';
import { RoomProps } from './RoomProps';

interface Room3DProps {
  room: Room3DConfig;
  isSelected: boolean;
  onSelect: (roomId: string) => void;
  elevationOffset?: number;
}

export const Room3D: FC<Room3DProps> = ({
  room,
  isSelected,
  onSelect,
  elevationOffset = 0,
}) => {
  const [hovered, setHovered] = useState(false);
  const [width, , depth] = room.dimensions;
  const [x, y, z] = room.position;

  const wallHeight = room.wallHeight ?? 1.5;
  const wallThickness = room.wallThickness ?? 0.15;
  const wallColor = room.wallColor ?? '#334155';
  const openWalls = room.openWalls ?? [];

  const isNorthOpen = openWalls.includes('north');
  const isSouthOpen = openWalls.includes('south');
  const isEastOpen = openWalls.includes('east');
  const isWestOpen = openWalls.includes('west');

  // Interactive floor color and glow
  const floorBaseColor = isSelected
    ? '#0284c7'
    : hovered
    ? '#1e3a5f'
    : room.color || '#1e293b';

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
          emissive={isSelected ? '#38bdf8' : hovered ? '#0284c7' : '#000000'}
          emissiveIntensity={isSelected ? 0.6 : hovered ? 0.35 : 0}
          roughness={0.3}
          metalness={0.1}
        />
      </mesh>

      {/* Subtle Floor Border Trim */}
      <mesh position={[0, 0.082, 0]}>
        <boxGeometry args={[width + 0.02, 0.01, depth + 0.02]} />
        <meshStandardMaterial
          color={isSelected ? '#38bdf8' : '#0f172a'}
          wireframe={true}
        />
      </mesh>

      {/* 2. Parametric Modular Walls (Cutaway style for 3D visibility) */}
      {/* North Wall */}
      {!isNorthOpen && (
        <mesh
          position={[0, wallHeight / 2 + 0.08, -depth / 2 + wallThickness / 2]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[width, wallHeight, wallThickness]} />
          <meshStandardMaterial
            color={wallColor}
            roughness={0.6}
            metalness={0.1}
          />
        </mesh>
      )}

      {/* South Wall */}
      {!isSouthOpen && (
        <mesh
          position={[0, wallHeight / 2 + 0.08, depth / 2 - wallThickness / 2]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[width, wallHeight, wallThickness]} />
          <meshStandardMaterial
            color={wallColor}
            roughness={0.6}
            metalness={0.1}
          />
        </mesh>
      )}

      {/* East Wall */}
      {!isEastOpen && (
        <mesh
          position={[width / 2 - wallThickness / 2, wallHeight / 2 + 0.08, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[wallThickness, wallHeight, depth]} />
          <meshStandardMaterial
            color={wallColor}
            roughness={0.6}
            metalness={0.1}
          />
        </mesh>
      )}

      {/* West Wall */}
      {!isWestOpen && (
        <mesh
          position={[-width / 2 + wallThickness / 2, wallHeight / 2 + 0.08, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[wallThickness, wallHeight, depth]} />
          <meshStandardMaterial
            color={wallColor}
            roughness={0.6}
            metalness={0.1}
          />
        </mesh>
      )}

      {/* 3. Procedural Interior Furniture & Props */}
      <group position={[0, 0.08, 0]}>
        <RoomProps
          type={room.type}
          width={width}
          depth={depth}
          isSelected={isSelected}
        />
      </group>

      {/* 4. In-Scene 3D Floating Room Badge */}
      <Html
        position={[0, wallHeight + 0.5, 0]}
        center
        distanceFactor={20}
        zIndexRange={[100, 0]}
      >
        <div
          onClick={(e) => {
            e.stopPropagation();
            onSelect(room.id);
          }}
          style={{
            cursor: 'pointer',
            userSelect: 'none',
            whiteSpace: 'nowrap',
            padding: '4px 10px',
            borderRadius: '6px',
            fontSize: '11px',
            fontWeight: 700,
            letterSpacing: '0.05em',
            textTransform: 'uppercase',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
            transform: isSelected
              ? 'scale(1.15) translateY(-4px)'
              : hovered
              ? 'scale(1.08)'
              : 'scale(1.0)',
            background: isSelected
              ? 'rgba(14, 165, 233, 0.95)'
              : hovered
              ? 'rgba(30, 41, 59, 0.95)'
              : 'rgba(15, 23, 42, 0.85)',
            color: isSelected ? '#030712' : '#f8fafc',
            border: isSelected
              ? '1.5px solid #38bdf8'
              : hovered
              ? '1.5px solid #64748b'
              : '1px solid rgba(71, 85, 105, 0.5)',
            boxShadow: isSelected
              ? '0 0 15px rgba(56, 189, 248, 0.6), 0 4px 10px rgba(0,0,0,0.5)'
              : '0 4px 6px -1px rgba(0,0,0,0.4)',
            backdropFilter: 'blur(8px)',
          }}
        >
          {/* Active status indicator dot */}
          <span
            style={{
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              background: isSelected
                ? '#030712'
                : room.telemetry.lightsActive
                ? '#10b981'
                : '#94a3b8',
              boxShadow: room.telemetry.lightsActive
                ? '0 0 6px #10b981'
                : 'none',
            }}
          />
          <span>{room.name}</span>
          <span
            style={{
              opacity: 0.85,
              fontSize: '10px',
              fontWeight: 500,
              paddingLeft: '4px',
              borderLeft: isSelected
                ? '1px solid rgba(0,0,0,0.2)'
                : '1px solid rgba(255,255,255,0.2)',
            }}
          >
            {room.telemetry.temperature}°C
          </span>
        </div>
      </Html>
    </group>
  );
};
