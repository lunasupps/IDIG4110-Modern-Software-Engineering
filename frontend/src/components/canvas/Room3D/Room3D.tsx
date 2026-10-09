import { useState } from 'react';
import type { FC, RefObject } from 'react';
import { DoubleSide } from 'three';
import { Html } from '@react-three/drei';
import { Flame, ShieldAlert, Zap, Wind } from 'lucide-react';
import type { Room3DConfig } from '../../../types/room3d';
import { RoomProps } from '../RoomProps/RoomProps';

interface Room3DProps {
  room: Room3DConfig;
  isSelected: boolean;
  onSelect: (roomId: string) => void;
  elevationOffset?: number;
  showBadge?: boolean;
  portal?: RefObject<HTMLElement>;
}

export const Room3D: FC<Room3DProps> = ({
  room,
  isSelected,
  onSelect,
  elevationOffset = 0,
  showBadge = true,
  portal,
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

  const activeChaos = room.activeChaos || room.telemetry.activeChaos;

  // Interactive floor color and emissive glow
  const floorBaseColor = isSelected
    ? '#10b981'
    : hovered
    ? '#a7f3d0'
    : activeChaos === 'fire'
    ? '#7f1d1d'
    : activeChaos === 'powerOutage'
    ? '#334155'
    : activeChaos === 'breakIn'
    ? '#881337'
    : activeChaos === 'gasLeak'
    ? '#14532d'
    : room.color || '#e8dfd8';

  const floorEmissive = isSelected
    ? '#059669'
    : hovered
    ? '#10b981'
    : activeChaos === 'fire'
    ? '#ef4444'
    : activeChaos === 'breakIn'
    ? '#dc2626'
    : activeChaos === 'gasLeak'
    ? '#22c55e'
    : '#000000';

  const floorEmissiveIntensity = isSelected
    ? 0.45
    : hovered
    ? 0.25
    : activeChaos === 'fire'
    ? 0.85
    : activeChaos === 'breakIn'
    ? 0.7
    : activeChaos === 'gasLeak'
    ? 0.5
    : 0;

  const isBalcony = room.type === 'balcony';
  const badgeElevation = isBalcony ? 1.25 : wallHeight + 0.35;
  const hitboxHeight = wallHeight + 0.6;

  return (
    <group position={[x, y + elevationOffset, z]}>
      {/* 0. Invisible Room Hitbox Volume for Continuous, Flicker-Free Pointer Tracking */}
      <mesh
        position={[0, hitboxHeight / 2, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(room.id);
        }}
        onPointerEnter={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerLeave={() => {
          setHovered(false);
        }}
      >
        <boxGeometry args={[width, hitboxHeight, depth]} />
        <meshBasicMaterial
          transparent
          opacity={0}
          depthWrite={false}
          side={DoubleSide}
        />
      </mesh>

      {/* 1. Interactive Floor Plate */}
      <mesh
        position={[0, 0.04, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(room.id);
        }}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[width, 0.08, depth]} />
        <meshStandardMaterial
          color={floorBaseColor}
          emissive={floorEmissive}
          emissiveIntensity={floorEmissiveIntensity}
          roughness={0.4}
          metalness={0.05}
        />
      </mesh>

      {/* 2. Architectural Walls or Balustrade Railings */}
      {isBalcony ? (
        /* Glass Balustrade Railings for Balcony / Terrace */
        <group position={[0, 0.08, 0]}>
          {/* North Glass Railing */}
          {!isNorthOpen && (
            <group position={[0, 0.45, -depth / 2 + 0.03]}>
              <mesh position={[0, 0, 0]}>
                <boxGeometry args={[width - 0.06, 0.85, 0.03]} />
                <meshStandardMaterial color="#94a3b8" transparent opacity={0.35} roughness={0.1} />
              </mesh>
              <mesh position={[0, 0.44, 0]}>
                <boxGeometry args={[width, 0.04, 0.06]} />
                <meshStandardMaterial color="#ffffff" roughness={0.3} metalness={0.6} />
              </mesh>
            </group>
          )}
          {/* South Glass Railing */}
          {!isSouthOpen && (
            <group position={[0, 0.45, depth / 2 - 0.03]}>
              <mesh position={[0, 0, 0]}>
                <boxGeometry args={[width - 0.06, 0.85, 0.03]} />
                <meshStandardMaterial color="#94a3b8" transparent opacity={0.35} roughness={0.1} />
              </mesh>
              <mesh position={[0, 0.44, 0]}>
                <boxGeometry args={[width, 0.04, 0.06]} />
                <meshStandardMaterial color="#ffffff" roughness={0.3} metalness={0.6} />
              </mesh>
            </group>
          )}
          {/* East Glass Railing */}
          {!isEastOpen && (
            <group position={[width / 2 - 0.03, 0.45, 0]}>
              <mesh position={[0, 0, 0]}>
                <boxGeometry args={[0.03, 0.85, depth - 0.06]} />
                <meshStandardMaterial color="#94a3b8" transparent opacity={0.35} roughness={0.1} />
              </mesh>
              <mesh position={[0, 0.44, 0]}>
                <boxGeometry args={[0.06, 0.04, depth]} />
                <meshStandardMaterial color="#ffffff" roughness={0.3} metalness={0.6} />
              </mesh>
            </group>
          )}
          {/* West Glass Railing */}
          {!isWestOpen && (
            <group position={[-width / 2 + 0.03, 0.45, 0]}>
              <mesh position={[0, 0, 0]}>
                <boxGeometry args={[0.03, 0.85, depth - 0.06]} />
                <meshStandardMaterial color="#94a3b8" transparent opacity={0.35} roughness={0.1} />
              </mesh>
              <mesh position={[0, 0.44, 0]}>
                <boxGeometry args={[0.06, 0.04, depth]} />
                <meshStandardMaterial color="#ffffff" roughness={0.3} metalness={0.6} />
              </mesh>
            </group>
          )}
        </group>
      ) : (
        /* Standard Parametric Architectural Cutaway Walls */
        <group>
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
        </group>
      )}

      {/* 3. Interior Procedural Furniture Props */}
      <RoomProps
        type={room.type}
        roomId={room.id}
        floor={room.floor}
        width={width}
        depth={depth}
        telemetry={room.telemetry}
      />

      {/* Dynamic Chaos Emergency Lighting in Scene */}
      {activeChaos === 'fire' && (
        <pointLight
          position={[0, 0.75, 0]}
          color="#ff4500"
          intensity={2.8}
          distance={Math.max(width, depth) * 1.6}
          decay={2}
        />
      )}
      {activeChaos === 'breakIn' && (
        <pointLight
          position={[0, 0.75, 0]}
          color="#ef4444"
          intensity={2.0}
          distance={Math.max(width, depth) * 1.4}
          decay={2}
        />
      )}
      {activeChaos === 'gasLeak' && (
        <pointLight
          position={[0, 0.75, 0]}
          color="#22c55e"
          intensity={1.5}
          distance={Math.max(width, depth) * 1.3}
          decay={2}
        />
      )}

      {/* 4. In-Scene 3D Floating HTML Badge */}
      {showBadge && (
        <Html
          portal={portal}
          position={[0, badgeElevation, 0]}
          center
          distanceFactor={14}
          wrapperClass="pointer-events-none select-none"
          style={{ pointerEvents: 'none' }}
        >
          <div
            className={`pointer-events-none select-none rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide capitalize flex items-center gap-1.5 transition-all duration-200 whitespace-nowrap shadow-sm ${
              activeChaos === 'fire'
                ? 'bg-rose-950/95 text-rose-100 border-[2px] border-rose-500 scale-110 shadow-lg shadow-rose-600/40 animate-pulse'
                : activeChaos === 'breakIn'
                ? 'bg-red-950/95 text-red-100 border-[2px] border-red-500 scale-110 shadow-lg shadow-red-600/40 animate-pulse'
                : activeChaos === 'powerOutage'
                ? 'bg-slate-900/95 text-amber-200 border-[2px] border-amber-500 scale-105 shadow-md'
                : activeChaos === 'gasLeak'
                ? 'bg-emerald-950/95 text-emerald-100 border-[2px] border-emerald-500 scale-110 shadow-lg shadow-emerald-600/40 animate-pulse'
                : isSelected
                ? 'bg-emerald-800 text-white border-[1.5px] border-emerald-400 scale-110 shadow-lg shadow-emerald-600/30'
                : hovered
                ? 'bg-emerald-600 text-white border-[1.5px] border-emerald-200 scale-105'
                : 'bg-white/95 backdrop-blur-xs text-slate-700 border border-slate-200'
            }`}
          >
            {/* Chaos Icon next to room label when under active chaos */}
            {activeChaos === 'fire' && (
              <Flame className="w-3.5 h-3.5 text-orange-400 stroke-[2.5] fill-orange-400/30 animate-bounce" />
            )}
            {activeChaos === 'breakIn' && (
              <ShieldAlert className="w-3.5 h-3.5 text-red-400 stroke-[2.5] animate-pulse" />
            )}
            {activeChaos === 'powerOutage' && (
              <Zap className="w-3.5 h-3.5 text-amber-400 stroke-[2.5] fill-amber-400" />
            )}
            {activeChaos === 'gasLeak' && (
              <Wind className="w-3.5 h-3.5 text-emerald-400 stroke-[2.5] animate-pulse" />
            )}

            <span>{room.name}</span>
            <span
              className={`text-[9px] px-1 py-0.5 rounded font-mono ${
                activeChaos === 'fire'
                  ? 'bg-rose-600 text-white font-bold animate-pulse'
                  : activeChaos === 'breakIn'
                  ? 'bg-red-600 text-white font-bold animate-pulse'
                  : activeChaos === 'powerOutage'
                  ? 'bg-amber-900/60 text-amber-200 font-bold'
                  : activeChaos === 'gasLeak'
                  ? 'bg-emerald-700 text-white font-bold'
                  : isSelected
                  ? 'bg-emerald-900/60 text-emerald-100'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {room.telemetry.temperature.toFixed(1)}°C
            </span>
          </div>
        </Html>
      )}
    </group>
  );
};
