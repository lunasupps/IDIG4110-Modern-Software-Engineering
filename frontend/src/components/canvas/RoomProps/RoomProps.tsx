import { Fragment } from 'react';
import type { FC } from 'react';
import type { Room3DConfig, RoomTelemetry } from '../../../types/room3d';

interface RoomPropsProps {
  type: Room3DConfig['type'];
  roomId?: string;
  floor?: number;
  width: number;
  depth: number;
  telemetry?: RoomTelemetry;
}

export const RoomProps: FC<RoomPropsProps> = ({ type, roomId, width, depth, telemetry }) => {
  const isLightActive = telemetry?.lightsActive ?? true;
  const lightWood = '#cbb89d';
  const warmOak = '#d4a373';
  const darkWood = '#5c4033';
  const leatherCaramel = '#c27b38';
  const mossGreen = '#4a5d43';
  const oliveFabric = '#556b4f';
  const slateDark = '#1e293b';
  const porcelain = '#ffffff';
  const metalChrome = '#94a3b8';
  const metalBlack = '#0f172a';
  const warmGold = '#d4af37';

  // ========================================================
  // ROOM 1: BASEMENT SPA & BATH (Floor -1)
  // Device: spa_lights (Mood LED downlights)
  // ========================================================
  if (roomId === 'basement_spa' || roomId?.includes('spa')) {
    const isSpaLightOn =
      telemetry?.devices?.find((d) => d.id === 'spa_lights' || (d.room?.includes('spa') && d.type === 'lights'))
        ?.isOn ?? isLightActive;

    return (
      <group position={[0, 0, 0]}>
        {/* 1. Corner Jacuzzi Hot Tub in North-East corner */}
        <group position={[width * 0.25, 0, -depth * 0.24]}>
          {/* Outer Corner Platform Step */}
          <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.5, 0.44, 1.5]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.3} />
          </mesh>
          {/* Recessed Basin / Rim */}
          <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.65, 0.55, 0.05, 24]} />
            <meshStandardMaterial color={porcelain} roughness={0.1} />
          </mesh>
          {/* Water Surface with Soft Ambient Glow */}
          <mesh position={[0, 0.42, 0]}>
            <cylinderGeometry args={[0.6, 0.6, 0.02, 24]} />
            <meshStandardMaterial
              color="#0284c7"
              transparent
              opacity={0.8}
              roughness={0.1}
              emissive="#0284c7"
              emissiveIntensity={isSpaLightOn ? 0.35 : 0.05}
            />
          </mesh>
          {/* Chrome Mixer & Hydrotherapy Faucet */}
          <mesh position={[0.45, 0.52, -0.45]} castShadow>
            <cylinderGeometry args={[0.03, 0.03, 0.16, 12]} />
            <meshStandardMaterial color={metalChrome} metalness={0.9} roughness={0.1} />
          </mesh>
        </group>

        {/* 2. Modern Wall-Hung Toilet on North Wall */}
        <group position={[-width * 0.1, 0, -depth * 0.38]}>
          <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.4, 0.45, 0.55]} />
            <meshStandardMaterial color={porcelain} roughness={0.15} />
          </mesh>
          <mesh position={[0, 0.6, -0.22]} castShadow>
            <boxGeometry args={[0.45, 0.4, 0.1]} />
            <meshStandardMaterial color={porcelain} roughness={0.15} />
          </mesh>
          {/* Chrome Dual Flush Plate */}
          <mesh position={[0, 0.82, -0.25]}>
            <boxGeometry args={[0.18, 0.12, 0.02]} />
            <meshStandardMaterial color={metalChrome} metalness={0.9} roughness={0.1} />
          </mesh>
        </group>

        {/* 3. Double Floating Vanity with Sinks & LED Mirror on East Wall */}
        <group position={[width * 0.36, 0, depth * 0.12]}>
          {/* Vanity Counter */}
          <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.65, 0.4, 1.4]} />
            <meshStandardMaterial color={darkWood} roughness={0.6} />
          </mesh>
          {/* White Stone Countertop */}
          <mesh position={[0, 0.63, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.68, 0.04, 1.45]} />
            <meshStandardMaterial color={porcelain} roughness={0.2} />
          </mesh>
          {/* Vessel Sink */}
          <mesh position={[0, 0.7, 0]} castShadow>
            <cylinderGeometry args={[0.22, 0.18, 0.12, 20]} />
            <meshStandardMaterial color={porcelain} roughness={0.1} />
          </mesh>
          {/* Faucet */}
          <mesh position={[0.22, 0.8, 0]} castShadow>
            <boxGeometry args={[0.04, 0.16, 0.04]} />
            <meshStandardMaterial color={metalChrome} metalness={0.9} roughness={0.1} />
          </mesh>
          {/* LED Backlit Mirror */}
          <mesh position={[0.3, 1.15, 0]}>
            <boxGeometry args={[0.02, 0.7, 1.3]} />
            <meshStandardMaterial
              color="#e0f2fe"
              emissive="#38bdf8"
              emissiveIntensity={isSpaLightOn ? 0.6 : 0.05}
              roughness={0.05}
              metalness={0.8}
            />
          </mesh>
        </group>

        {/* 4. Tall Linen Shelves / Storage on West Wall */}
        <group position={[-width * 0.38, 0, 0]}>
          <mesh position={[0, 0.65, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.5, 1.3, 1.2]} />
            <meshStandardMaterial color="#475569" roughness={0.7} />
          </mesh>
          {/* Folded Spa Towels */}
          <mesh position={[0, 0.48, 0.2]} castShadow>
            <boxGeometry args={[0.38, 0.15, 0.4]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.75, -0.2]} castShadow>
            <boxGeometry args={[0.38, 0.15, 0.4]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.9} />
          </mesh>
        </group>

        {/* 5. Mood LED Downlights on Ceiling (4x recessed spots) */}
        {[-width * 0.25, width * 0.25].map((sx, i) =>
          [-depth * 0.25, depth * 0.25].map((sz, j) => (
            <group key={`spa-spot-${i}-${j}`} position={[sx, 1.35, sz]}>
              <mesh>
                <cylinderGeometry args={[0.09, 0.09, 0.02, 16]} />
                <meshStandardMaterial color={metalBlack} metalness={0.8} roughness={0.3} />
              </mesh>
              <mesh position={[0, -0.01, 0]}>
                <cylinderGeometry args={[0.07, 0.07, 0.01, 16]} />
                <meshStandardMaterial
                  color={isSpaLightOn ? '#e0f2fe' : '#64748b'}
                  emissive={isSpaLightOn ? '#38bdf8' : '#000000'}
                  emissiveIntensity={isSpaLightOn ? 2.0 : 0}
                />
              </mesh>
            </group>
          ))
        )}

        {/* Physical 3D Point Light for Spa Ambient Lighting */}
        <pointLight
          position={[0, 1.3, 0]}
          color="#38bdf8"
          intensity={isSpaLightOn ? 5.5 : 0}
          distance={5.5}
          decay={2}
        />
      </group>
    );
  }

  // ========================================================
  // ROOM 2: BASEMENT GUEST SUITE / STUDIO (Floor -1)
  // Device: guest_lights (Recessed Spotlights, Studio Lighting)
  // ========================================================
  if (roomId === 'basement_bedroom' || roomId === 'basement_guest' || roomId?.includes('guest')) {
    const isGuestLightOn =
      telemetry?.devices?.find(
        (d) =>
          d.id === 'guest_lights' ||
          (d.room?.includes('guest') && d.type === 'lights') ||
          (d.room === 'basement_bedroom' && d.type === 'lights')
      )?.isOn ?? isLightActive;

    return (
      <group position={[0, 0, 0]}>
        {/* 1. Modern Double Bed on South Wall */}
        <group position={[-width * 0.12, 0, depth * 0.2]}>
          {/* Bed Base & Dark Headboard */}
          <mesh position={[0, 0.15, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.8, 0.25, 2.0]} />
            <meshStandardMaterial color={slateDark} roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.55, 1.0]} castShadow receiveShadow>
            <boxGeometry args={[1.9, 0.65, 0.1]} />
            <meshStandardMaterial color={slateDark} roughness={0.6} />
          </mesh>
          {/* Mattress */}
          <mesh position={[0, 0.32, -0.05]} castShadow receiveShadow>
            <boxGeometry args={[1.7, 0.18, 1.9]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.8} />
          </mesh>
          {/* Pillows */}
          <mesh position={[-0.45, 0.44, 0.65]} castShadow>
            <boxGeometry args={[0.6, 0.1, 0.35]} />
            <meshStandardMaterial color="#475569" roughness={0.8} />
          </mesh>
          <mesh position={[0.45, 0.44, 0.65]} castShadow>
            <boxGeometry args={[0.6, 0.1, 0.35]} />
            <meshStandardMaterial color="#475569" roughness={0.8} />
          </mesh>
          {/* Dark Duvet Throw */}
          <mesh position={[0, 0.38, -0.3]} castShadow>
            <boxGeometry args={[1.72, 0.08, 1.1]} />
            <meshStandardMaterial color="#334155" roughness={0.85} />
          </mesh>

          {/* Bedside Tables & Lamps */}
          <mesh position={[-1.2, 0.18, 0.7]} castShadow receiveShadow>
            <boxGeometry args={[0.45, 0.36, 0.4]} />
            <meshStandardMaterial color={darkWood} roughness={0.6} />
          </mesh>
          <mesh position={[-1.2, 0.42, 0.7]} castShadow>
            <cylinderGeometry args={[0.08, 0.12, 0.16, 12]} />
            <meshStandardMaterial
              color={isGuestLightOn ? '#fef08a' : '#cbd5e1'}
              emissive={isGuestLightOn ? '#fde047' : '#000000'}
              emissiveIntensity={isGuestLightOn ? 1.5 : 0}
            />
          </mesh>
          <pointLight
            position={[-1.2, 0.5, 0.7]}
            color="#fef08a"
            intensity={isGuestLightOn ? 2.5 : 0}
            distance={2.5}
            decay={2}
          />

          <mesh position={[1.2, 0.18, 0.7]} castShadow receiveShadow>
            <boxGeometry args={[0.45, 0.36, 0.4]} />
            <meshStandardMaterial color={darkWood} roughness={0.6} />
          </mesh>
          <mesh position={[1.2, 0.42, 0.7]} castShadow>
            <cylinderGeometry args={[0.08, 0.12, 0.16, 12]} />
            <meshStandardMaterial
              color={isGuestLightOn ? '#fef08a' : '#cbd5e1'}
              emissive={isGuestLightOn ? '#fde047' : '#000000'}
              emissiveIntensity={isGuestLightOn ? 1.5 : 0}
            />
          </mesh>
          <pointLight
            position={[1.2, 0.5, 0.7]}
            color="#fef08a"
            intensity={isGuestLightOn ? 2.5 : 0}
            distance={2.5}
            decay={2}
          />
        </group>

        {/* 2. Study Workstation on East Wall */}
        <group position={[width * 0.38, 0, -depth * 0.05]}>
          {/* Desk */}
          <mesh position={[0, 0.38, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.65, 0.72, 1.4]} />
            <meshStandardMaterial color={warmOak} roughness={0.6} />
          </mesh>
          {/* Dual Monitors */}
          <mesh position={[0, 0.88, -0.32]} castShadow>
            <boxGeometry args={[0.04, 0.28, 0.45]} />
            <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.7} />
          </mesh>
          <mesh position={[-0.025, 0.88, -0.32]}>
            <boxGeometry args={[0.01, 0.25, 0.42]} />
            <meshStandardMaterial
              color="#e0f2fe"
              emissive="#38bdf8"
              emissiveIntensity={isLightActive ? 0.4 : 0.05}
            />
          </mesh>
          <mesh position={[0, 0.88, 0.22]} castShadow>
            <boxGeometry args={[0.04, 0.28, 0.45]} />
            <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.7} />
          </mesh>
          <mesh position={[-0.025, 0.88, 0.22]}>
            <boxGeometry args={[0.01, 0.25, 0.42]} />
            <meshStandardMaterial
              color="#e0f2fe"
              emissive="#38bdf8"
              emissiveIntensity={isLightActive ? 0.4 : 0.05}
            />
          </mesh>
          {/* Keyboard & Mouse */}
          <mesh position={[-0.12, 0.75, 0]}>
            <boxGeometry args={[0.16, 0.01, 0.42]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
          {/* Workstation Task Desk Lamp */}
          <group position={[-0.15, 0.75, -0.55]}>
            <mesh position={[0, 0.01, 0]} castShadow>
              <cylinderGeometry args={[0.07, 0.07, 0.02, 16]} />
              <meshStandardMaterial color={metalBlack} metalness={0.8} />
            </mesh>
            <mesh position={[0, 0.15, 0]} castShadow>
              <cylinderGeometry args={[0.01, 0.01, 0.28, 8]} />
              <meshStandardMaterial color={warmGold} metalness={0.9} />
            </mesh>
            <mesh position={[0.04, 0.28, 0]} rotation={[0, 0, -Math.PI / 4]} castShadow>
              <cylinderGeometry args={[0.03, 0.07, 0.1, 16, 1, true]} />
              <meshStandardMaterial color={metalBlack} metalness={0.8} side={2} />
            </mesh>
            <mesh position={[0.05, 0.27, 0]}>
              <sphereGeometry args={[0.025, 12, 12]} />
              <meshStandardMaterial
                color={isGuestLightOn ? '#ffffff' : '#94a3b8'}
                emissive={isGuestLightOn ? '#fde047' : '#000000'}
                emissiveIntensity={isGuestLightOn ? 2.5 : 0}
              />
            </mesh>
            <pointLight
              position={[0.05, 0.27, 0]}
              color="#fef08a"
              intensity={isGuestLightOn ? 3.0 : 0}
              distance={3.0}
              decay={2}
            />
          </group>
          {/* Office Chair */}
          <group position={[-0.55, 0, 0]}>
            <mesh position={[0, 0.26, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.44, 0.08, 0.44]} />
              <meshStandardMaterial color="#1e293b" roughness={0.8} />
            </mesh>
            <mesh position={[0.2, 0.52, 0]} castShadow>
              <boxGeometry args={[0.06, 0.45, 0.42]} />
              <meshStandardMaterial color="#1e293b" roughness={0.8} />
            </mesh>
            <mesh position={[0, 0.12, 0]} castShadow>
              <cylinderGeometry args={[0.04, 0.04, 0.22, 8]} />
              <meshStandardMaterial color={metalChrome} metalness={0.8} />
            </mesh>
          </group>
        </group>

        {/* 3. North Wall Wardrobe & TV Console */}
        <group position={[0, 0, -depth * 0.38]}>
          <mesh position={[-0.8, 0.7, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.4, 1.4, 0.55]} />
            <meshStandardMaterial color={darkWood} roughness={0.6} />
          </mesh>
          {/* TV Unit on North Wall */}
          <mesh position={[0.7, 0.7, 0]} castShadow>
            <boxGeometry args={[1.0, 0.55, 0.04]} />
            <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.8} />
          </mesh>
        </group>

        {/* 4. Overhead Recessed Ceiling Spotlights */}
        {[-0.8, 0, 0.8].map((rx, idx) => (
          <group key={`g-spot-${idx}`} position={[rx, 1.35, 0]}>
            <mesh>
              <cylinderGeometry args={[0.08, 0.08, 0.02, 16]} />
              <meshStandardMaterial color={metalChrome} metalness={0.8} roughness={0.2} />
            </mesh>
            <mesh position={[0, -0.01, 0]}>
              <cylinderGeometry args={[0.06, 0.06, 0.01, 16]} />
              <meshStandardMaterial
                color={isGuestLightOn ? '#fef08a' : '#94a3b8'}
                emissive={isGuestLightOn ? '#fde047' : '#000000'}
                emissiveIntensity={isGuestLightOn ? 2.0 : 0}
              />
            </mesh>
          </group>
        ))}

        {/* Dynamic Overhead Point Light */}
        <pointLight
          position={[0, 1.3, 0]}
          color="#fef08a"
          intensity={isGuestLightOn ? 4.5 : 0}
          distance={5.0}
          decay={2}
        />
      </group>
    );
  }

  // ========================================================
  // ROOM 3: BASEMENT LOUNGE (Floor -1)
  // Device: basement_lounge_lights (Ambient Cove & Ceiling LED)
  // ========================================================
  if (roomId === 'basement_lounge' || type === 'workshop') {
    const isBasementLoungeLightOn =
      telemetry?.devices?.find(
        (d) =>
          d.id === 'basement_lounge_lights' ||
          (d.room?.includes('lounge') && d.type === 'lights') ||
          (d.room === 'basement_lounge' && d.type === 'lights')
      )?.isOn ?? isLightActive;

    return (
      <group position={[0, 0, 0]}>
        {/* 1. Staircase in South-West Corner ascending to Floor 1 */}
        <group position={[-width * 0.26, 0, depth * 0.26]}>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((step) => (
            <mesh
              key={step}
              position={[0, step * 0.16 + 0.08, step * -0.22]}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[1.1, 0.14, 0.24]} />
              <meshStandardMaterial color={warmOak} roughness={0.6} />
            </mesh>
          ))}
          {/* Glass Safety Railing along the side */}
          <mesh position={[0.56, 0.8, -0.8]} castShadow>
            <boxGeometry args={[0.03, 0.9, 1.8]} />
            <meshStandardMaterial color="#94a3b8" transparent opacity={0.35} roughness={0.1} />
          </mesh>
          <mesh position={[0.56, 1.25, -0.8]} castShadow>
            <boxGeometry args={[0.05, 0.05, 1.8]} />
            <meshStandardMaterial color={metalBlack} metalness={0.8} />
          </mesh>
        </group>

        {/* 2. Center Glowing Moon Art Floor Feature */}
        <group position={[width * 0.18, 0.02, -depth * 0.05]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.3, 0.42, 32]} />
            <meshStandardMaterial
              color="#fde047"
              emissive="#fde047"
              emissiveIntensity={isBasementLoungeLightOn ? 0.7 : 0.1}
              roughness={0.2}
            />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.08, 0, 0.05]}>
            <circleGeometry args={[0.18, 24]} />
            <meshStandardMaterial color="#334155" roughness={0.8} />
          </mesh>
        </group>

        {/* 3. Ambient Sconce Wall Fixtures */}
        <group position={[width * 0.35, 0.8, -depth * 0.46]}>
          <mesh>
            <cylinderGeometry args={[0.05, 0.05, 0.12, 12]} />
            <meshStandardMaterial
              color={isBasementLoungeLightOn ? '#fef08a' : '#cbd5e1'}
              emissive={isBasementLoungeLightOn ? '#fde047' : '#000000'}
              emissiveIntensity={isBasementLoungeLightOn ? 1.5 : 0}
            />
          </mesh>
          <pointLight
            position={[0, 0, 0.1]}
            color="#fde047"
            intensity={isBasementLoungeLightOn ? 2.5 : 0}
            distance={2.5}
            decay={2}
          />
        </group>
        <group position={[-width * 0.35, 0.8, -depth * 0.46]}>
          <mesh>
            <cylinderGeometry args={[0.05, 0.05, 0.12, 12]} />
            <meshStandardMaterial
              color={isBasementLoungeLightOn ? '#fef08a' : '#cbd5e1'}
              emissive={isBasementLoungeLightOn ? '#fde047' : '#000000'}
              emissiveIntensity={isBasementLoungeLightOn ? 1.5 : 0}
            />
          </mesh>
          <pointLight
            position={[0, 0, 0.1]}
            color="#fde047"
            intensity={isBasementLoungeLightOn ? 2.5 : 0}
            distance={2.5}
            decay={2}
          />
        </group>

        {/* 4. Ceiling Cove & Ambient LED Track */}
        <group position={[width * 0.15, 1.35, -depth * 0.05]}>
          <mesh>
            <boxGeometry args={[width * 0.55, 0.03, 0.06]} />
            <meshStandardMaterial
              color={isBasementLoungeLightOn ? '#fef08a' : '#475569'}
              emissive={isBasementLoungeLightOn ? '#fde047' : '#000000'}
              emissiveIntensity={isBasementLoungeLightOn ? 2.0 : 0}
            />
          </mesh>
        </group>

        {/* Physical 3D Point Light for Cinema Warmth */}
        <pointLight
          position={[width * 0.15, 1.25, -depth * 0.05]}
          color="#fde047"
          intensity={isBasementLoungeLightOn ? 5.5 : 0}
          distance={5.5}
          decay={2}
        />
      </group>
    );
  }

  // ========================================================
  // ROOM 4: GARAGE (Floor 1)
  // Device: garage_lights (Overhead batten lights)
  // ========================================================
  if (roomId === 'garage' || type === 'garage') {
    const isGarageLightOn =
      telemetry?.devices?.find((d) => d.id === 'garage_lights' || (d.room === 'garage' && d.type === 'lights'))
        ?.isOn ?? (telemetry ? telemetry.lightsActive : false);

    return (
      <group position={[0, 0, 0]}>
        {/* Sleek Modern Luxury Car Parked in Center */}
        <group position={[0, 0.12, 0]}>
          {/* Chassis & Body */}
          <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.55, 0.38, 3.2]} />
            <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.2} />
          </mesh>
          {/* Cabin & Tinted Windows */}
          <mesh position={[0, 0.52, -0.15]} castShadow>
            <boxGeometry args={[1.35, 0.32, 1.8]} />
            <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.1} />
          </mesh>
          {/* Headlights (Warm/Cool LED Glow) */}
          <mesh position={[-0.55, 0.24, -1.61]}>
            <boxGeometry args={[0.25, 0.1, 0.02]} />
            <meshStandardMaterial color="#e0f2fe" emissive="#38bdf8" emissiveIntensity={0.6} />
          </mesh>
          <mesh position={[0.55, 0.24, -1.61]}>
            <boxGeometry args={[0.25, 0.1, 0.02]} />
            <meshStandardMaterial color="#e0f2fe" emissive="#38bdf8" emissiveIntensity={0.6} />
          </mesh>
          {/* Red Taillights */}
          <mesh position={[-0.55, 0.24, 1.61]}>
            <boxGeometry args={[0.25, 0.08, 0.02]} />
            <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.5} />
          </mesh>
          <mesh position={[0.55, 0.24, 1.61]}>
            <boxGeometry args={[0.25, 0.08, 0.02]} />
            <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.5} />
          </mesh>
          {/* 4 Rubber Wheels */}
          {[-0.8, 0.8].map((wx, i) =>
            [-0.95, 0.95].map((wz, j) => (
              <mesh
                key={`${i}-${j}`}
                position={[wx, 0.14, wz]}
                rotation={[0, 0, Math.PI / 2]}
                castShadow
              >
                <cylinderGeometry args={[0.24, 0.24, 0.18, 16]} />
                <meshStandardMaterial color="#0f172a" roughness={0.9} />
              </mesh>
            ))
          )}
        </group>

        {/* West Wall Long Workbench with Basin */}
        <group position={[-width * 0.42, 0, 0]}>
          <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.38, 0.75, depth * 0.65]} />
            <meshStandardMaterial color="#475569" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.79, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.42, 0.04, depth * 0.68]} />
            <meshStandardMaterial color={metalChrome} metalness={0.7} roughness={0.3} />
          </mesh>
        </group>

        {/* North Wall EV Charger Box */}
        <group position={[width * 0.38, 0.65, -depth * 0.46]}>
          <mesh castShadow>
            <boxGeometry args={[0.28, 0.45, 0.12]} />
            <meshStandardMaterial color="#0f172a" roughness={0.3} />
          </mesh>
          {/* Green Status LED */}
          <mesh position={[0, 0.08, 0.07]}>
            <sphereGeometry args={[0.03, 12, 12]} />
            <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={0.8} />
          </mesh>
        </group>

        {/* Overhead Linear LED Batten Light Fixtures (2x Industrial Strips) */}
        {[-0.6, 0.6].map((bx, idx) => (
          <group key={`batten-${idx}`} position={[bx, 1.38, 0]}>
            {/* White Aluminum Casing */}
            <mesh position={[0, 0.02, 0]}>
              <boxGeometry args={[0.18, 0.04, depth * 0.65]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.4} />
            </mesh>
            {/* Luminous Frosted Diffuser */}
            <mesh position={[0, -0.01, 0]}>
              <boxGeometry args={[0.14, 0.02, depth * 0.62]} />
              <meshStandardMaterial
                color={isGarageLightOn ? '#ffffff' : '#94a3b8'}
                emissive={isGarageLightOn ? '#f8fafc' : '#000000'}
                emissiveIntensity={isGarageLightOn ? 2.5 : 0}
              />
            </mesh>
          </group>
        ))}

        {/* Physical 3D Point Light for Garage Illumination */}
        <pointLight
          position={[0, 1.32, -depth * 0.1]}
          color="#f8fafc"
          intensity={isGarageLightOn ? 6.0 : 0}
          distance={6.0}
          decay={2}
        />
        <pointLight
          position={[0, 1.32, depth * 0.25]}
          color="#f8fafc"
          intensity={isGarageLightOn ? 4.5 : 0}
          distance={5.0}
          decay={2}
        />
      </group>
    );
  }

  // ========================================================
  // ROOM 5: ENTRANCE & FOYER (Floor 1)
  // Device: entrance_lights (Foyer Lighting)
  // ========================================================
  if (roomId === 'entrance' || type === 'entrance') {
    const isEntranceLightOn =
      telemetry?.devices?.find((d) => d.id === 'entrance_lights' || (d.room === 'entrance' && d.type === 'lights'))
        ?.isOn ?? isLightActive;

    return (
      <group position={[0, 0, 0]}>
        {/* 1. Dark Slate Entry Welcome Mat */}
        <mesh position={[0, 0.085, -depth * 0.15]} receiveShadow>
          <boxGeometry args={[width * 0.7, 0.01, depth * 0.4]} />
          <meshStandardMaterial color="#334155" roughness={0.9} />
        </mesh>

        {/* 2. Slim Entryway Console Table with Mirror */}
        <group position={[-width * 0.35, 0, 0]}>
          <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.25, 0.75, depth * 0.55]} />
            <meshStandardMaterial color={darkWood} roughness={0.6} />
          </mesh>
          {/* Mirror with Backlight */}
          <mesh position={[-0.1, 1.0, 0]}>
            <boxGeometry args={[0.02, 0.45, depth * 0.45]} />
            <meshStandardMaterial
              color="#f8fafc"
              emissive={isEntranceLightOn ? '#fde047' : '#000000'}
              emissiveIntensity={isEntranceLightOn ? 0.3 : 0}
              roughness={0.1}
              metalness={0.8}
            />
          </mesh>
        </group>

        {/* 3. Smart Touchscreen Security Intercom Terminal */}
        <group position={[width * 0.45, 0.95, -depth * 0.1]}>
          <mesh castShadow>
            <boxGeometry args={[0.03, 0.22, 0.16]} />
            <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.7} />
          </mesh>
          <mesh position={[-0.018, 0, 0]}>
            <boxGeometry args={[0.01, 0.18, 0.12]} />
            <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={0.6} />
          </mesh>
        </group>

        {/* 4. Low Entry Shoe Bench on South Side */}
        <mesh position={[0, 0.22, depth * 0.25]} castShadow receiveShadow>
          <boxGeometry args={[width * 0.65, 0.38, 0.35]} />
          <meshStandardMaterial color={lightWood} roughness={0.5} />
        </mesh>

        {/* 5. Designer Foyer Geometric Pendant Chandelier */}
        <group position={[0, 1.35, 0]}>
          {/* Ceiling Canopy & Suspension Rod */}
          <mesh position={[0, 0.05, 0]}>
            <cylinderGeometry args={[0.08, 0.08, 0.02, 16]} />
            <meshStandardMaterial color={warmGold} metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh position={[0, -0.06, 0]}>
            <cylinderGeometry args={[0.01, 0.01, 0.2, 8]} />
            <meshStandardMaterial color={warmGold} metalness={0.9} roughness={0.2} />
          </mesh>
          {/* Geometric Black Outer Ring */}
          <mesh position={[0, -0.18, 0]} rotation={[0, 0, Math.PI / 4]}>
            <torusGeometry args={[0.16, 0.015, 8, 24]} />
            <meshStandardMaterial color={metalBlack} metalness={0.8} />
          </mesh>
          {/* Glowing Spherical Diffuser Globe */}
          <mesh position={[0, -0.18, 0]}>
            <sphereGeometry args={[0.09, 16, 16]} />
            <meshStandardMaterial
              color={isEntranceLightOn ? '#ffffff' : '#cbd5e1'}
              emissive={isEntranceLightOn ? '#fde047' : '#000000'}
              emissiveIntensity={isEntranceLightOn ? 2.5 : 0}
              roughness={0.1}
            />
          </mesh>
          {/* Dynamic Physical Point Light */}
          <pointLight
            position={[0, -0.18, 0]}
            color="#fef08a"
            intensity={isEntranceLightOn ? 5.5 : 0}
            distance={4.5}
            decay={2}
          />
        </group>
      </group>
    );
  }

  // ========================================================
  // ROOM 6: KITCHEN & DINING (Floor 1)
  // Device: kitchen_lights (Island & Recessed LEDs)
  // ========================================================
  if (roomId === 'kitchen' || type === 'kitchen') {
    const isKitchenLightOn =
      telemetry?.devices?.find((d) => d.id === 'kitchen_lights' || (d.room === 'kitchen' && d.type === 'lights'))
        ?.isOn ?? isLightActive;

    return (
      <group position={[0, 0, 0]}>
        {/* 1. North Wall: Induction Range & Stainless Exhaust Hood */}
        <group position={[0, 0, -depth * 0.38]}>
          {/* Base Cabinet */}
          <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
            <boxGeometry args={[width * 0.88, 0.8, 0.65]} />
            <meshStandardMaterial color={darkWood} roughness={0.6} />
          </mesh>
          {/* White Marble Countertop */}
          <mesh position={[0, 0.84, 0]} castShadow receiveShadow>
            <boxGeometry args={[width * 0.9, 0.04, 0.68]} />
            <meshStandardMaterial color={porcelain} roughness={0.2} />
          </mesh>
          {/* Induction Cooktop Surface */}
          <mesh position={[0, 0.87, 0]} castShadow>
            <boxGeometry args={[0.9, 0.02, 0.5]} />
            <meshStandardMaterial color="#0f172a" roughness={0.1} metalness={0.5} />
          </mesh>
          {/* Stainless Steel Overhead Range Hood with Task Light Strip */}
          <mesh position={[0, 1.45, -0.05]} castShadow>
            <boxGeometry args={[0.95, 0.3, 0.5]} />
            <meshStandardMaterial color={metalChrome} metalness={0.85} roughness={0.2} />
          </mesh>
          <mesh position={[0, 1.8, -0.1]} castShadow>
            <cylinderGeometry args={[0.14, 0.14, 0.5, 16]} />
            <meshStandardMaterial color={metalChrome} metalness={0.85} roughness={0.2} />
          </mesh>
          {/* Under-Hood Task Light Strip */}
          <mesh position={[0, 1.28, -0.05]}>
            <boxGeometry args={[0.75, 0.02, 0.1]} />
            <meshStandardMaterial
              color={isKitchenLightOn ? '#ffffff' : '#94a3b8'}
              emissive={isKitchenLightOn ? '#fef08a' : '#000000'}
              emissiveIntensity={isKitchenLightOn ? 2.0 : 0}
            />
          </mesh>
        </group>

        {/* 2. East Wall: Sink & Tall Refrigerator Tower */}
        <group position={[width * 0.38, 0, 0]}>
          {/* Counter with Sink */}
          <mesh position={[0, 0.42, 0.2]} castShadow receiveShadow>
            <boxGeometry args={[0.65, 0.8, depth * 0.5]} />
            <meshStandardMaterial color={darkWood} roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.84, 0.2]} castShadow receiveShadow>
            <boxGeometry args={[0.68, 0.04, depth * 0.52]} />
            <meshStandardMaterial color={porcelain} roughness={0.2} />
          </mesh>
          {/* Stainless Steel Tall Refrigerator */}
          <mesh position={[0, 0.95, -depth * 0.2]} castShadow receiveShadow>
            <boxGeometry args={[0.7, 1.85, 0.75]} />
            <meshStandardMaterial color="#64748b" metalness={0.7} roughness={0.3} />
          </mesh>
        </group>

        {/* 3. Center Dark Rug with Square Wooden Prep Island */}
        <group position={[-width * 0.06, 0, depth * 0.1]}>
          {/* Dark Accent Rug */}
          <mesh position={[0, 0.085, 0]} receiveShadow>
            <boxGeometry args={[1.8, 0.01, 1.8]} />
            <meshStandardMaterial color="#334155" roughness={0.9} />
          </mesh>
          {/* Prep Island Block */}
          <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.2, 0.82, 1.2]} />
            <meshStandardMaterial color={warmOak} roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.85, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.3, 0.05, 1.3]} />
            <meshStandardMaterial color={lightWood} roughness={0.4} />
          </mesh>

          {/* Trio of Modern Scandinavian Island Drop Pendant Lights */}
          {[-0.35, 0, 0.35].map((px, i) => (
            <group key={`k-pendant-${i}`} position={[px, 1.35, 0]}>
              {/* Suspension Cord */}
              <mesh position={[0, 0.05, 0]}>
                <cylinderGeometry args={[0.005, 0.005, 0.25, 6]} />
                <meshStandardMaterial color={metalBlack} metalness={0.9} />
              </mesh>
              {/* Brass Conical Shade */}
              <mesh position={[0, -0.08, 0]} castShadow>
                <cylinderGeometry args={[0.03, 0.09, 0.12, 16, 1, true]} />
                <meshStandardMaterial color={warmGold} metalness={0.8} roughness={0.2} side={2} />
              </mesh>
              {/* Glowing Bulb */}
              <mesh position={[0, -0.11, 0]}>
                <sphereGeometry args={[0.035, 12, 12]} />
                <meshStandardMaterial
                  color={isKitchenLightOn ? '#ffffff' : '#94a3b8'}
                  emissive={isKitchenLightOn ? '#fffbeb' : '#000000'}
                  emissiveIntensity={isKitchenLightOn ? 2.5 : 0}
                  roughness={0.1}
                />
              </mesh>
            </group>
          ))}

          {/* Physical Point Light above Kitchen Island */}
          <pointLight
            position={[0, 1.2, 0]}
            color="#fef08a"
            intensity={isKitchenLightOn ? 6.5 : 0}
            distance={5.5}
            decay={2}
          />
        </group>
      </group>
    );
  }

  // ========================================================
  // ROOM 7: GREAT ROOM / LIVING ROOM (Floor 1)
  // Device: living_lights (Floor lamp & lights)
  // ========================================================
  if (roomId === 'living' || type === 'living') {
    const isLivingLightOn =
      telemetry?.devices?.find((d) => d.id === 'living_lights' || (d.room === 'living' && d.type === 'lights'))
        ?.isOn ?? isLightActive;

    return (
      <group position={[0, 0, 0]}>
        {/* 1. Large Moss Green Modern 3-Seater Sofa on South Wall */}
        <group position={[0, 0, depth * 0.28]}>
          {/* Sofa Seat Cushion */}
          <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
            <boxGeometry args={[width * 0.75, 0.36, 0.85]} />
            <meshStandardMaterial color={mossGreen} roughness={0.8} />
          </mesh>
          {/* Sofa Backrest */}
          <mesh position={[0, 0.52, 0.36]} castShadow>
            <boxGeometry args={[width * 0.75, 0.42, 0.22]} />
            <meshStandardMaterial color={mossGreen} roughness={0.8} />
          </mesh>
          {/* Left Armrest */}
          <mesh position={[-width * 0.36, 0.38, 0]} castShadow>
            <boxGeometry args={[0.18, 0.36, 0.85]} />
            <meshStandardMaterial color={mossGreen} roughness={0.8} />
          </mesh>
          {/* Right Armrest */}
          <mesh position={[width * 0.36, 0.38, 0]} castShadow>
            <boxGeometry args={[0.18, 0.36, 0.85]} />
            <meshStandardMaterial color={mossGreen} roughness={0.8} />
          </mesh>
        </group>

        {/* 2. Large Contrasting Area Rug & Low Marble Coffee Table */}
        <group position={[0, 0, -depth * 0.02]}>
          <mesh position={[0, 0.085, 0]} receiveShadow>
            <boxGeometry args={[width * 0.78, 0.01, depth * 0.48]} />
            <meshStandardMaterial color="#334155" roughness={0.95} />
          </mesh>
          <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.2, 0.22, 0.65]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.28, 0]}>
            <cylinderGeometry args={[0.06, 0.06, 0.08, 12]} />
            <meshStandardMaterial color={oliveFabric} />
          </mesh>
        </group>

        {/* 3. North Wall: Low Wooden Media Credenza & Wide TV Screen */}
        <group position={[0, 0, -depth * 0.38]}>
          <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
            <boxGeometry args={[width * 0.7, 0.3, 0.4]} />
            <meshStandardMaterial color={darkWood} roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.62, 0]} castShadow>
            <boxGeometry args={[width * 0.58, 0.55, 0.04]} />
            <meshStandardMaterial color="#0f172a" roughness={0.15} metalness={0.8} />
          </mesh>
        </group>

        {/* 4. South-East Corner Low Built-In Wooden Storage Bench */}
        <mesh position={[width * 0.32, 0.18, depth * 0.36]} castShadow receiveShadow>
          <boxGeometry args={[0.8, 0.32, 0.7]} />
          <meshStandardMaterial color={warmOak} roughness={0.6} />
        </mesh>

        {/* 5. Standing Floor Lamp with Dynamic Physical Light Source */}
        <group position={[-width * 0.38, 0, -depth * 0.25]}>
          {/* Circular Metal Base Platter */}
          <mesh position={[0, 0.02, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.18, 0.2, 0.04, 24]} />
            <meshStandardMaterial color={metalBlack} metalness={0.8} roughness={0.25} />
          </mesh>

          {/* Vertical Stand Pole */}
          <mesh position={[0, 0.7, 0]} castShadow>
            <cylinderGeometry args={[0.018, 0.018, 1.36, 16]} />
            <meshStandardMaterial color={metalBlack} metalness={0.8} roughness={0.25} />
          </mesh>

          {/* Brass Neck Fitting & Fixture */}
          <mesh position={[0, 1.37, 0]} castShadow>
            <cylinderGeometry args={[0.028, 0.028, 0.06, 16]} />
            <meshStandardMaterial color={warmGold} metalness={0.9} roughness={0.15} />
          </mesh>

          {/* Conical Lamp Shade */}
          <mesh position={[0, 1.48, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.24, 0.28, 24, 1, true]} />
            <meshStandardMaterial
              color={isLivingLightOn ? '#fef08a' : '#e2e8f0'}
              emissive={isLivingLightOn ? '#fde047' : '#000000'}
              emissiveIntensity={isLivingLightOn ? 1.4 : 0}
              roughness={0.5}
              side={2}
            />
          </mesh>

          {/* Glowing Bulb Mesh */}
          <mesh position={[0, 1.42, 0]}>
            <sphereGeometry args={[0.06, 16, 16]} />
            <meshStandardMaterial
              color={isLivingLightOn ? '#ffffff' : '#94a3b8'}
              emissive={isLivingLightOn ? '#fffbeb' : '#000000'}
              emissiveIntensity={isLivingLightOn ? 2.5 : 0}
              roughness={0.1}
            />
          </mesh>

          {/* Physical 3D Point Light Source for Floor Lamp */}
          <pointLight
            position={[0, 1.42, 0]}
            color="#fef08a"
            intensity={isLivingLightOn ? 5.5 : 0}
            distance={5.0}
            decay={2}
            castShadow={false}
          />

          {/* Soft Warm Floor Glow Disk under Lamp */}
          {isLivingLightOn && (
            <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.7, 24]} />
              <meshBasicMaterial
                color="#fef08a"
                transparent
                opacity={0.18}
                depthWrite={false}
              />
            </mesh>
          )}
        </group>

        {/* 6. Main Ceiling Recessed Downlight Fixtures (4x ceiling spots across living zone) */}
        {[-width * 0.2, width * 0.2].map((lx, i) =>
          [-depth * 0.2, depth * 0.2].map((lz, j) => (
            <group key={`living-spot-${i}-${j}`} position={[lx, 1.38, lz]}>
              <mesh>
                <cylinderGeometry args={[0.08, 0.08, 0.02, 16]} />
                <meshStandardMaterial color={metalChrome} metalness={0.8} roughness={0.2} />
              </mesh>
              <mesh position={[0, -0.01, 0]}>
                <cylinderGeometry args={[0.06, 0.06, 0.01, 16]} />
                <meshStandardMaterial
                  color={isLivingLightOn ? '#ffffff' : '#cbd5e1'}
                  emissive={isLivingLightOn ? '#fef08a' : '#000000'}
                  emissiveIntensity={isLivingLightOn ? 2.2 : 0}
                />
              </mesh>
            </group>
          ))
        )}

        {/* Central Ceiling Ambient Point Light for Main Fixtures */}
        <pointLight
          position={[0, 1.32, 0]}
          color="#fef08a"
          intensity={isLivingLightOn ? 5.0 : 0}
          distance={5.5}
          decay={2}
        />
      </group>
    );
  }

  // ========================================================
  // ROOM 8: DINING & GREAT ROOM (Floor 1)
  // Device: dining_chandelier, dining_nook_lamp
  // ========================================================
  if (roomId === 'dining' || type === 'dining') {
    const isChandelierOn =
      telemetry?.devices?.find((d) => d.id === 'dining_chandelier' || d.id === 'dining_lights')?.isOn ?? isLightActive;
    const isNookLampOn =
      telemetry?.devices?.find(
        (d) =>
          d.id === 'dining_nook_lamp' ||
          d.id === 'dining_credenza_lights' ||
          d.id.includes('lamp') ||
          d.id.includes('credenza')
      )?.isOn ?? isLightActive;

    return (
      <group position={[0, 0, 0]}>
        {/* 1. North Half: 6-Seater Scandinavian Dining Table on Contrasting Area Rug */}
        <group position={[0, 0, -depth * 0.2]}>
          {/* Dining Rug */}
          <mesh position={[0, 0.085, 0]} receiveShadow>
            <boxGeometry args={[width * 0.82, 0.01, 1.8]} />
            <meshStandardMaterial color="#1e293b" roughness={0.9} />
          </mesh>
          {/* Table Surface & Legs */}
          <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.0, 0.05, 0.95]} />
            <meshStandardMaterial color={lightWood} roughness={0.5} />
          </mesh>
          {[-0.85, 0.85].map((tx, i) =>
            [-0.38, 0.38].map((tz, j) => (
              <mesh key={`${i}-${j}`} position={[tx, 0.2, tz]} castShadow>
                <cylinderGeometry args={[0.035, 0.035, 0.4, 8]} />
                <meshStandardMaterial color={darkWood} />
              </mesh>
            ))
          )}
          {/* 6 Curved Dining Chairs (Yellow/Cream fabric) */}
          {[-0.6, 0, 0.6].map((cx, i) => (
            <Fragment key={i}>
              {/* North side chair */}
              <group position={[cx, 0, -0.65]}>
                <mesh position={[0, 0.24, 0]} castShadow>
                  <boxGeometry args={[0.38, 0.05, 0.38]} />
                  <meshStandardMaterial color="#fef08a" roughness={0.7} />
                </mesh>
                <mesh position={[0, 0.44, -0.16]} castShadow>
                  <boxGeometry args={[0.38, 0.35, 0.04]} />
                  <meshStandardMaterial color="#fef08a" roughness={0.7} />
                </mesh>
                <mesh position={[0, 0.12, 0]} castShadow>
                  <cylinderGeometry args={[0.02, 0.02, 0.22, 6]} />
                  <meshStandardMaterial color={darkWood} />
                </mesh>
              </group>
              {/* South side chair */}
              <group position={[cx, 0, 0.65]}>
                <mesh position={[0, 0.24, 0]} castShadow>
                  <boxGeometry args={[0.38, 0.05, 0.38]} />
                  <meshStandardMaterial color="#fef08a" roughness={0.7} />
                </mesh>
                <mesh position={[0, 0.44, 0.16]} castShadow>
                  <boxGeometry args={[0.38, 0.35, 0.04]} />
                  <meshStandardMaterial color="#fef08a" roughness={0.7} />
                </mesh>
                <mesh position={[0, 0.12, 0]} castShadow>
                  <cylinderGeometry args={[0.02, 0.02, 0.22, 6]} />
                  <meshStandardMaterial color={darkWood} />
                </mesh>
              </group>
            </Fragment>
          ))}

          {/* Scandinavian Dining Chandelier / Centerpiece with Dynamic Lighting */}
          <group position={[0, 1.35, 0]}>
            {/* Brass Canopy */}
            <mesh position={[0, 0.05, 0]}>
              <cylinderGeometry args={[0.1, 0.1, 0.02, 16]} />
              <meshStandardMaterial color={warmGold} metalness={0.9} roughness={0.2} />
            </mesh>
            {/* Chandelier Stem */}
            <mesh position={[0, -0.08, 0]}>
              <cylinderGeometry args={[0.012, 0.012, 0.24, 8]} />
              <meshStandardMaterial color={warmGold} metalness={0.9} roughness={0.2} />
            </mesh>
            {/* Chandelier Horizontal Arms */}
            <mesh position={[0, -0.18, 0]}>
              <boxGeometry args={[0.9, 0.02, 0.02]} />
              <meshStandardMaterial color={warmGold} metalness={0.9} roughness={0.2} />
            </mesh>
            {/* 3 Glowing Frosted Globes */}
            {[-0.38, 0, 0.38].map((gx, idx) => (
              <mesh key={`dg-${idx}`} position={[gx, -0.22, 0]}>
                <sphereGeometry args={[0.07, 16, 16]} />
                <meshStandardMaterial
                  color={isChandelierOn ? '#ffffff' : '#cbd5e1'}
                  emissive={isChandelierOn ? '#fde047' : '#000000'}
                  emissiveIntensity={isChandelierOn ? 2.5 : 0}
                  roughness={0.1}
                />
              </mesh>
            ))}
            {/* Physical 3D Point Light for Dining Illumination */}
            <pointLight
              position={[0, -0.22, 0]}
              color="#fef08a"
              intensity={isChandelierOn ? 5.5 : 0}
              distance={5.0}
              decay={2}
            />
          </group>
        </group>

        {/* 2. South-East Corner: Reading Nook with Caramel Leather Armchair & Ottoman */}
        <group position={[width * 0.28, 0, depth * 0.28]}>
          {/* Round Dark Area Rug */}
          <mesh position={[0, 0.085, 0]} receiveShadow>
            <cylinderGeometry args={[0.7, 0.7, 0.01, 24]} />
            <meshStandardMaterial color="#334155" roughness={0.9} />
          </mesh>
          {/* Caramel Leather Armchair */}
          <group position={[0, 0, 0]} rotation={[0, -0.6, 0]}>
            <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.65, 0.32, 0.65]} />
              <meshStandardMaterial color={leatherCaramel} roughness={0.6} />
            </mesh>
            <mesh position={[0, 0.52, 0.28]} castShadow>
              <boxGeometry args={[0.65, 0.45, 0.14]} />
              <meshStandardMaterial color={leatherCaramel} roughness={0.6} />
            </mesh>
            {/* Ottoman Footrest */}
            <mesh position={[0, 0.18, -0.55]} castShadow receiveShadow>
              <boxGeometry args={[0.45, 0.24, 0.4]} />
              <meshStandardMaterial color={leatherCaramel} roughness={0.6} />
            </mesh>
          </group>

          {/* Reading Nook Standing Floor Lamp with Dynamic Lighting */}
          <group position={[0.45, 0, 0.25]}>
            <mesh position={[0, 0.02, 0]} castShadow>
              <cylinderGeometry args={[0.12, 0.14, 0.03, 16]} />
              <meshStandardMaterial color={metalBlack} metalness={0.8} />
            </mesh>
            <mesh position={[0, 0.6, 0]} castShadow>
              <cylinderGeometry args={[0.012, 0.012, 1.2, 8]} />
              <meshStandardMaterial color={metalBlack} metalness={0.8} />
            </mesh>
            <mesh position={[0, 1.2, 0]} castShadow>
              <cylinderGeometry args={[0.1, 0.16, 0.2, 16]} />
              <meshStandardMaterial
                color={isNookLampOn ? '#fef08a' : '#cbd5e1'}
                emissive={isNookLampOn ? '#fde047' : '#000000'}
                emissiveIntensity={isNookLampOn ? 1.5 : 0}
              />
            </mesh>
            <pointLight
              position={[0, 1.22, 0]}
              color="#fef08a"
              intensity={isNookLampOn ? 3.5 : 0}
              distance={3.5}
              decay={2}
            />
          </group>
        </group>

        {/* 3. South-West Corner: Full Staircase to Upper Floor & Basement Opening (Aligned with Top & Bottom Floors) */}
        <group position={[-width * 0.26, 0, depth * 0.26]}>
          {/* Wooden Steps */}
          {[0, 1, 2, 3, 4, 5, 6, 7].map((step) => (
            <mesh
              key={step}
              position={[0, step * 0.16 + 0.08, step * -0.22]}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[1.1, 0.14, 0.24]} />
              <meshStandardMaterial color={warmOak} roughness={0.6} />
            </mesh>
          ))}
          {/* Glass Balustrade & Black Handrail */}
          <mesh position={[0.56, 0.8, -0.8]} castShadow>
            <boxGeometry args={[0.03, 0.9, 1.8]} />
            <meshStandardMaterial color="#94a3b8" transparent opacity={0.35} roughness={0.1} />
          </mesh>
          <mesh position={[0.56, 1.25, -0.8]} castShadow>
            <boxGeometry args={[0.05, 0.05, 1.8]} />
            <meshStandardMaterial color={metalBlack} metalness={0.8} />
          </mesh>
        </group>
      </group>
    );
  }

  // ========================================================
  // ROOM 9: ROOFTOP SKY TERRACE & BALCONY (Floor 2)
  // Device: balcony_lights (Terrace Deck Sconces & Strip)
  // ========================================================
  if (roomId === 'balcony' || roomId === 'terrace' || type === 'balcony') {
    const isBalconyLightOn =
      telemetry?.devices?.find(
        (d) =>
          d.id === 'balcony_lights' ||
          (d.room?.includes('balcony') && d.type === 'lights') ||
          (d.room?.includes('terrace') && d.type === 'lights')
      )?.isOn ?? isLightActive;

    return (
      <group position={[0, 0, 0]}>
        {/* Sky Terrace with Dual Facing Outdoor Sectional Sofas */}
        {/* North Outdoor Sofa */}
        <group position={[0, 0, -depth * 0.22]}>
          <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
            <boxGeometry args={[width * 0.72, 0.32, 0.75]} />
            <meshStandardMaterial color="#475569" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.46, -0.3]} castShadow>
            <boxGeometry args={[width * 0.72, 0.35, 0.15]} />
            <meshStandardMaterial color="#475569" roughness={0.85} />
          </mesh>
        </group>

        {/* South Outdoor Sofa */}
        <group position={[0, 0, depth * 0.22]}>
          <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
            <boxGeometry args={[width * 0.72, 0.32, 0.75]} />
            <meshStandardMaterial color="#475569" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.46, 0.3]} castShadow>
            <boxGeometry args={[width * 0.72, 0.35, 0.15]} />
            <meshStandardMaterial color="#475569" roughness={0.85} />
          </mesh>
        </group>

        {/* Center Low Coffee Table with Hurricane Lantern */}
        <group position={[0, 0, 0]}>
          <mesh position={[0, 0.15, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.4, 0.22, 0.6]} />
            <meshStandardMaterial color={lightWood} roughness={0.5} />
          </mesh>
          {/* Table Hurricane Lantern */}
          <mesh position={[0, 0.32, 0]}>
            <cylinderGeometry args={[0.06, 0.06, 0.12, 12]} />
            <meshStandardMaterial
              color={isBalconyLightOn ? '#fef08a' : '#cbd5e1'}
              emissive={isBalconyLightOn ? '#fde047' : '#000000'}
              emissiveIntensity={isBalconyLightOn ? 1.5 : 0}
            />
          </mesh>
        </group>

        {/* Corner Planter Boxes with Lush Trees & Architectural LED Bollard Lights */}
        {[-width * 0.4, width * 0.4].map((px, i) =>
          [-depth * 0.4, depth * 0.4].map((pz, j) => (
            <group key={`terrace-planter-${i}-${j}`} position={[px, 0, pz]}>
              <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
                <boxGeometry args={[0.45, 0.4, 0.45]} />
                <meshStandardMaterial color="#334155" roughness={0.7} />
              </mesh>
              <mesh position={[0, 0.55, 0]} castShadow>
                <sphereGeometry args={[0.26, 12, 12]} />
                <meshStandardMaterial color="#15803d" roughness={0.9} />
              </mesh>
              {/* LED Bollard Light on Inner Side */}
              <group position={[px < 0 ? 0.32 : -0.32, 0, pz < 0 ? 0.32 : -0.32]}>
                <mesh position={[0, 0.16, 0]} castShadow>
                  <cylinderGeometry args={[0.035, 0.035, 0.32, 12]} />
                  <meshStandardMaterial color={metalBlack} metalness={0.8} />
                </mesh>
                <mesh position={[0, 0.33, 0]}>
                  <cylinderGeometry args={[0.032, 0.032, 0.04, 12]} />
                  <meshStandardMaterial
                    color={isBalconyLightOn ? '#fef08a' : '#475569'}
                    emissive={isBalconyLightOn ? '#fde047' : '#000000'}
                    emissiveIntensity={isBalconyLightOn ? 2.0 : 0}
                  />
                </mesh>
              </group>
            </group>
          ))
        )}

        {/* Perimeter Deck Mood LED Strip along Railing */}
        <mesh position={[0, 0.02, depth * 0.48]}>
          <boxGeometry args={[width * 0.9, 0.02, 0.03]} />
          <meshStandardMaterial
            color={isBalconyLightOn ? '#38bdf8' : '#334155'}
            emissive={isBalconyLightOn ? '#38bdf8' : '#000000'}
            emissiveIntensity={isBalconyLightOn ? 1.5 : 0}
          />
        </mesh>

        {/* Dynamic Outdoor Ambient Point Light */}
        <pointLight
          position={[0, 0.85, 0]}
          color="#fde047"
          intensity={isBalconyLightOn ? 5.0 : 0}
          distance={5.5}
          decay={2}
        />
      </group>
    );
  }

  // ========================================================
  // ROOM 10: MASTER BATHROOM (Floor 2)
  // Device: bath_lights (Mirror LED & Downlights)
  // ========================================================
  if (roomId === 'master_bath' || roomId === 'bathroom') {
    const isBathLightOn =
      telemetry?.devices?.find(
        (d) =>
          d.id === 'bath_lights' ||
          d.id === 'bathroom_lights' ||
          (d.room?.includes('bath') && d.type === 'lights')
      )?.isOn ?? isLightActive;

    return (
      <group position={[0, 0, 0]}>
        {/* 1. Walk-in Rainfall Glass Shower on West Side */}
        <group position={[-width * 0.28, 0, 0]}>
          <mesh position={[0, 0.75, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.1, 1.45, depth * 0.75]} />
            <meshStandardMaterial color="#e0f2fe" transparent opacity={0.35} roughness={0.1} />
          </mesh>
          {/* Chrome Shower Head */}
          <mesh position={[0, 1.35, -depth * 0.3]} castShadow>
            <cylinderGeometry args={[0.12, 0.12, 0.03, 16]} />
            <meshStandardMaterial color={metalChrome} metalness={0.9} roughness={0.1} />
          </mesh>
          {/* Shower Recessed Spotlight */}
          <mesh position={[0, 1.44, 0]}>
            <cylinderGeometry args={[0.07, 0.07, 0.02, 16]} />
            <meshStandardMaterial
              color={isBathLightOn ? '#e0f2fe' : '#64748b'}
              emissive={isBathLightOn ? '#38bdf8' : '#000000'}
              emissiveIntensity={isBathLightOn ? 2.0 : 0}
            />
          </mesh>
          <pointLight
            position={[0, 1.35, 0]}
            color="#e0f2fe"
            intensity={isBathLightOn ? 3.5 : 0}
            distance={3.5}
            decay={2}
          />
        </group>

        {/* 2. Modern Toilet in Center Nook */}
        <group position={[0, 0, depth * 0.15]}>
          <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.4, 0.45, 0.55]} />
            <meshStandardMaterial color={porcelain} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.55, 0.22]} castShadow>
            <boxGeometry args={[0.42, 0.35, 0.1]} />
            <meshStandardMaterial color={porcelain} roughness={0.2} />
          </mesh>
        </group>

        {/* 3. Long Floating Double Vanity with LED Backlit Mirror on East Side */}
        <group position={[width * 0.28, 0, 0]}>
          <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.65, 0.42, depth * 0.75]} />
            <meshStandardMaterial color={lightWood} roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.64, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.68, 0.04, depth * 0.78]} />
            <meshStandardMaterial color={porcelain} roughness={0.2} />
          </mesh>
          {/* Sinks */}
          <mesh position={[0, 0.7, -0.35]} castShadow>
            <cylinderGeometry args={[0.18, 0.14, 0.1, 16]} />
            <meshStandardMaterial color={porcelain} roughness={0.1} />
          </mesh>
          <mesh position={[0, 0.7, 0.35]} castShadow>
            <cylinderGeometry args={[0.18, 0.14, 0.1, 16]} />
            <meshStandardMaterial color={porcelain} roughness={0.1} />
          </mesh>
          {/* LED Mirror */}
          <mesh position={[0.32, 1.15, 0]}>
            <boxGeometry args={[0.02, 0.7, depth * 0.7]} />
            <meshStandardMaterial
              color="#e0f2fe"
              emissive="#38bdf8"
              emissiveIntensity={isBathLightOn ? 0.6 : 0.05}
              roughness={0.05}
              metalness={0.8}
            />
          </mesh>

          {/* Vanity Vertical Glass Wall Sconces (North & South of Mirror) */}
          {[-depth * 0.38, depth * 0.38].map((sz, idx) => (
            <group key={`v-sconce-${idx}`} position={[0.3, 1.15, sz]}>
              <mesh position={[0, 0, 0]}>
                <boxGeometry args={[0.02, 0.3, 0.06]} />
                <meshStandardMaterial
                  color={isBathLightOn ? '#fef08a' : '#cbd5e1'}
                  emissive={isBathLightOn ? '#fde047' : '#000000'}
                  emissiveIntensity={isBathLightOn ? 2.0 : 0}
                />
              </mesh>
            </group>
          ))}

          {/* Dynamic Vanity Point Light */}
          <pointLight
            position={[0.1, 1.25, 0]}
            color="#fef08a"
            intensity={isBathLightOn ? 5.5 : 0}
            distance={5.0}
            decay={2}
          />
        </group>
      </group>
    );
  }

  // ========================================================
  // ROOM 11: MASTER BEDROOM SUITE (Floor 2)
  // Device: master_lights (Bedside & Cove Lighting)
  // ========================================================
  if (roomId === 'master_bedroom' || roomId === 'bedroom_master') {
    const isMasterLightOn =
      telemetry?.devices?.find(
        (d) =>
          d.id === 'master_lights' ||
          (d.room?.includes('master') && d.type === 'lights') ||
          (d.room === 'master_bedroom' && d.type === 'lights')
      )?.isOn ?? (telemetry ? telemetry.lightsActive : false);

    return (
      <group position={[0, 0, 0]}>
        {/* Distinctive Maroon & Beige Geometric Wave Pattern Rug */}
        <group position={[0, 0.085, depth * 0.05]}>
          <mesh receiveShadow>
            <boxGeometry args={[width * 0.8, 0.01, depth * 0.65]} />
            <meshStandardMaterial color="#881337" roughness={0.85} />
          </mesh>
          {/* Geometric Accent Stripes */}
          <mesh position={[0, 0.002, 0]} receiveShadow>
            <boxGeometry args={[width * 0.72, 0.01, depth * 0.28]} />
            <meshStandardMaterial color="#f5f0e8" roughness={0.9} />
          </mesh>
        </group>

        {/* King Size Master Bed on South Wall */}
        <group position={[0, 0, depth * 0.18]}>
          {/* Headboard & Frame */}
          <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.0, 0.26, 2.1]} />
            <meshStandardMaterial color={darkWood} roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.58, 1.0]} castShadow receiveShadow>
            <boxGeometry args={[2.1, 0.7, 0.1]} />
            <meshStandardMaterial color={darkWood} roughness={0.6} />
          </mesh>
          {/* Mattress & Pillows */}
          <mesh position={[0, 0.35, -0.05]} castShadow receiveShadow>
            <boxGeometry args={[1.9, 0.2, 2.0]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.9} />
          </mesh>
          <mesh position={[-0.5, 0.48, 0.65]} castShadow>
            <boxGeometry args={[0.65, 0.1, 0.35]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.8} />
          </mesh>
          <mesh position={[0.5, 0.48, 0.65]} castShadow>
            <boxGeometry args={[0.65, 0.1, 0.35]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.8} />
          </mesh>

          {/* Nightstands & Bedside Lamps */}
          <mesh position={[-1.3, 0.18, 0.7]} castShadow receiveShadow>
            <boxGeometry args={[0.48, 0.34, 0.42]} />
            <meshStandardMaterial color={lightWood} roughness={0.6} />
          </mesh>
          <mesh position={[-1.3, 0.42, 0.7]} castShadow>
            <cylinderGeometry args={[0.08, 0.12, 0.16, 12]} />
            <meshStandardMaterial
              color={isMasterLightOn ? '#fef08a' : '#cbd5e1'}
              emissive={isMasterLightOn ? '#fde047' : '#000000'}
              emissiveIntensity={isMasterLightOn ? 1.5 : 0}
            />
          </mesh>
          <pointLight
            position={[-1.3, 0.5, 0.7]}
            color="#fef08a"
            intensity={isMasterLightOn ? 3.0 : 0}
            distance={2.5}
            decay={2}
          />

          <mesh position={[1.3, 0.18, 0.7]} castShadow receiveShadow>
            <boxGeometry args={[0.48, 0.34, 0.42]} />
            <meshStandardMaterial color={lightWood} roughness={0.6} />
          </mesh>
          <mesh position={[1.3, 0.42, 0.7]} castShadow>
            <cylinderGeometry args={[0.08, 0.12, 0.16, 12]} />
            <meshStandardMaterial
              color={isMasterLightOn ? '#fef08a' : '#cbd5e1'}
              emissive={isMasterLightOn ? '#fde047' : '#000000'}
              emissiveIntensity={isMasterLightOn ? 1.5 : 0}
            />
          </mesh>
          <pointLight
            position={[1.3, 0.5, 0.7]}
            color="#fef08a"
            intensity={isMasterLightOn ? 3.0 : 0}
            distance={2.5}
            decay={2}
          />
        </group>

        {/* Full-width Wardrobe Closet on North Wall */}
        <mesh position={[0, 0.75, -depth * 0.38]} castShadow receiveShadow>
          <boxGeometry args={[width * 0.75, 1.45, 0.55]} />
          <meshStandardMaterial color={darkWood} roughness={0.6} />
        </mesh>

        {/* Ceiling Cove LED Lighting Strip along North Wardrobe Wall */}
        <group position={[0, 1.4, -depth * 0.38]}>
          <mesh>
            <boxGeometry args={[width * 0.72, 0.02, 0.04]} />
            <meshStandardMaterial
              color={isMasterLightOn ? '#fef08a' : '#475569'}
              emissive={isMasterLightOn ? '#fde047' : '#000000'}
              emissiveIntensity={isMasterLightOn ? 1.8 : 0}
            />
          </mesh>
        </group>

        {/* Dynamic Overhead Ambient Bedroom Light */}
        <pointLight
          position={[0, 1.35, 0]}
          color="#fef08a"
          intensity={isMasterLightOn ? 4.5 : 0}
          distance={4.5}
          decay={2}
        />
      </group>
    );
  }

  // ========================================================
  // ROOM 12: UPPER LOUNGE & LANDING (Floor 2)
  // Devices: lounge_lights (Lounge Pendant & Strip), landing_lights (Stairwell Chandelier & Sconces)
  // ========================================================
  if (roomId === 'office' || type === 'office') {
    const isLoungeLightOn =
      telemetry?.devices?.find((d) => d.id === 'lounge_lights')?.isOn ?? isLightActive;
    const isLandingLightOn =
      telemetry?.devices?.find((d) => d.id === 'landing_lights')?.isOn ?? isLightActive;

    return (
      <group position={[0, 0, 0]}>
        {/* ========================================================
            1. NORTH ZONE: Media Lounge (Armchairs, Rug, TV Console)
           ======================================================== */}
        {/* Olive Green Carpet */}
        <mesh position={[0, 0.085, -depth * 0.2]} receiveShadow>
          <boxGeometry args={[width * 0.75, 0.01, depth * 0.42]} />
          <meshStandardMaterial color="#4d5d43" roughness={0.9} />
        </mesh>

        {/* Two Modern Sage Armchairs Facing North */}
        {[-0.6, 0.6].map((ax, i) => (
          <group key={i} position={[ax, 0, -depth * 0.12]}>
            <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.65, 0.32, 0.65]} />
              <meshStandardMaterial color={oliveFabric} roughness={0.8} />
            </mesh>
            <mesh position={[0, 0.48, 0.28]} castShadow>
              <boxGeometry args={[0.65, 0.4, 0.14]} />
              <meshStandardMaterial color={oliveFabric} roughness={0.8} />
            </mesh>
          </group>
        ))}

        {/* North Wall: Low Media TV Console & Wall-Mounted Screen */}
        <mesh position={[0, 0.2, -depth * 0.44]} castShadow receiveShadow>
          <boxGeometry args={[width * 0.55, 0.32, 0.32]} />
          <meshStandardMaterial color={darkWood} roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.7, -depth * 0.47]} castShadow>
          <boxGeometry args={[width * 0.48, 0.48, 0.03]} />
          <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.7} />
        </mesh>

        {/* Floor Standing Brass Reading Lamp (Lounge Zone) */}
        <group position={[width * 0.36, 0, -depth * 0.28]}>
          <mesh position={[0, 0.6, 0]} castShadow>
            <cylinderGeometry args={[0.015, 0.015, 1.2, 8]} />
            <meshStandardMaterial color={warmGold} metalness={0.9} roughness={0.1} />
          </mesh>
          <mesh position={[0, 1.22, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.18, 0.18, 16]} />
            <meshStandardMaterial
              color={isLoungeLightOn ? '#fef08a' : '#cbd5e1'}
              emissive={isLoungeLightOn ? '#fde047' : '#000000'}
              emissiveIntensity={isLoungeLightOn ? 1.5 : 0}
            />
          </mesh>
          <pointLight
            position={[0, 1.25, 0]}
            color="#fef08a"
            intensity={isLoungeLightOn ? 4.5 : 0}
            distance={4.0}
            decay={2}
          />
        </group>

        {/* ========================================================
            2. SOUTH-WEST ZONE: Stairwell Opening & Glass Balustrades
           ======================================================== */}
        <group position={[-width * 0.26, 0, depth * 0.26]}>
          {/* Stairwell Floor Opening Well */}
          <mesh position={[0, 0.045, 0]} receiveShadow>
            <boxGeometry args={[1.3, 0.015, 1.8]} />
            <meshStandardMaterial color="#1e293b" roughness={0.9} />
          </mesh>

          {/* Top Landing Wood Step */}
          <mesh position={[0, 0.07, 0.75]} castShadow receiveShadow>
            <boxGeometry args={[1.25, 0.06, 0.25]} />
            <meshStandardMaterial color={lightWood} roughness={0.5} />
          </mesh>

          {/* North Glass Safety Balustrade */}
          <group position={[0, 0.45, -0.92]}>
            <mesh>
              <boxGeometry args={[1.26, 0.85, 0.02]} />
              <meshStandardMaterial color="#94a3b8" transparent opacity={0.35} roughness={0.1} />
            </mesh>
            <mesh position={[0, 0.44, 0]}>
              <boxGeometry args={[1.3, 0.03, 0.04]} />
              <meshStandardMaterial color="#ffffff" metalness={0.6} roughness={0.3} />
            </mesh>
          </group>

          {/* East Glass Safety Balustrade */}
          <group position={[0.64, 0.45, 0]}>
            <mesh>
              <boxGeometry args={[0.02, 0.85, 1.82]} />
              <meshStandardMaterial color="#94a3b8" transparent opacity={0.35} roughness={0.1} />
            </mesh>
            <mesh position={[0, 0.44, 0]}>
              <boxGeometry args={[0.04, 0.03, 1.86]} />
              <meshStandardMaterial color="#ffffff" metalness={0.6} roughness={0.3} />
            </mesh>
          </group>

          {/* Stairwell Chandelier & Gallery Pendant Cluster */}
          <group position={[0, 1.35, 0]}>
            <mesh position={[0, 0.05, 0]}>
              <cylinderGeometry args={[0.1, 0.1, 0.02, 16]} />
              <meshStandardMaterial color={warmGold} metalness={0.9} roughness={0.2} />
            </mesh>
            {/* 3 Cascading Glass Crystal Pendants */}
            {[
              { pos: [-0.12, -0.15, -0.1], r: 0.055 },
              { pos: [0.12, -0.22, 0.08], r: 0.065 },
              { pos: [0, -0.3, -0.05], r: 0.075 },
            ].map((p, idx) => (
              <group key={`stair-p-${idx}`} position={p.pos as [number, number, number]}>
                <mesh position={[0, 0.1, 0]}>
                  <cylinderGeometry args={[0.004, 0.004, 0.2, 6]} />
                  <meshStandardMaterial color={warmGold} metalness={0.9} />
                </mesh>
                <mesh>
                  <sphereGeometry args={[p.r, 16, 16]} />
                  <meshStandardMaterial
                    color={isLandingLightOn ? '#ffffff' : '#cbd5e1'}
                    emissive={isLandingLightOn ? '#fffbeb' : '#000000'}
                    emissiveIntensity={isLandingLightOn ? 2.5 : 0}
                    roughness={0.1}
                  />
                </mesh>
              </group>
            ))}
            {/* Dynamic Physical Light over Stairwell */}
            <pointLight
              position={[0, -0.15, 0]}
              color="#fef08a"
              intensity={isLandingLightOn ? 5.0 : 0}
              distance={5.0}
              decay={2}
            />
          </group>
        </group>

        {/* ========================================================
            3. SOUTH-EAST ZONE: Gallery Landing Accent & Armchair
           ======================================================== */}
        <group position={[width * 0.26, 0, depth * 0.26]}>
          {/* Gallery Leather Chair */}
          <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.65, 0.3, 0.65]} />
            <meshStandardMaterial color={leatherCaramel} roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.45, 0.28]} castShadow>
            <boxGeometry args={[0.65, 0.38, 0.12]} />
            <meshStandardMaterial color={leatherCaramel} roughness={0.7} />
          </mesh>
          {/* Small Side Table */}
          <mesh position={[-0.45, 0.18, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.18, 0.18, 0.36, 16]} />
            <meshStandardMaterial color={lightWood} roughness={0.5} />
          </mesh>
          {/* East Wall Art Frame */}
          <mesh position={[width * 0.22, 0.9, 0]} castShadow>
            <boxGeometry args={[0.02, 0.65, 0.85]} />
            <meshStandardMaterial color="#0f172a" roughness={0.4} />
          </mesh>
        </group>
      </group>
    );
  }

  return null;
};
