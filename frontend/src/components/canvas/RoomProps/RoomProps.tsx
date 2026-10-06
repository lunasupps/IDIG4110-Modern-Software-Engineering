import { Fragment } from 'react';
import type { FC } from 'react';
import type { Room3DConfig, RoomTelemetry } from '../../../types/room3d';
import './RoomProps.css';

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

  // Specific room customizations matching Sims 4 floors
  if (roomId === 'basement_spa') {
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
              emissiveIntensity={0.25}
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
              emissiveIntensity={0.3}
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
      </group>
    );
  }

  if (roomId === 'basement_bedroom') {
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
              color={isLightActive ? '#fef08a' : '#cbd5e1'}
              emissive={isLightActive ? '#fde047' : '#000000'}
              emissiveIntensity={isLightActive ? 0.6 : 0}
            />
          </mesh>
          {isLightActive && (
            <pointLight position={[-1.2, 0.5, 0.7]} color="#fef08a" intensity={1.5} distance={2.5} decay={2} />
          )}

          <mesh position={[1.2, 0.18, 0.7]} castShadow receiveShadow>
            <boxGeometry args={[0.45, 0.36, 0.4]} />
            <meshStandardMaterial color={darkWood} roughness={0.6} />
          </mesh>
          <mesh position={[1.2, 0.42, 0.7]} castShadow>
            <cylinderGeometry args={[0.08, 0.12, 0.16, 12]} />
            <meshStandardMaterial
              color={isLightActive ? '#fef08a' : '#cbd5e1'}
              emissive={isLightActive ? '#fde047' : '#000000'}
              emissiveIntensity={isLightActive ? 0.6 : 0}
            />
          </mesh>
          {isLightActive && (
            <pointLight position={[1.2, 0.5, 0.7]} color="#fef08a" intensity={1.5} distance={2.5} decay={2} />
          )}
        </group>

        {/* 2. Study Workstation Desk with Ergonomic Chair on South-East Corner */}
        <group position={[width * 0.28, 0, depth * 0.2]}>
          {/* Desk Top & Metal Legs */}
          <mesh position={[0, 0.38, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.2, 0.04, 0.65]} />
            <meshStandardMaterial color={lightWood} roughness={0.5} />
          </mesh>
          <mesh position={[-0.52, 0.18, 0]} castShadow>
            <boxGeometry args={[0.05, 0.36, 0.6]} />
            <meshStandardMaterial color={metalBlack} />
          </mesh>
          <mesh position={[0.52, 0.18, 0]} castShadow>
            <boxGeometry args={[0.05, 0.36, 0.6]} />
            <meshStandardMaterial color={metalBlack} />
          </mesh>

          {/* Computer Display & Keyboard */}
          <mesh position={[0, 0.58, -0.15]} castShadow>
            <boxGeometry args={[0.55, 0.32, 0.03]} />
            <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.7} />
          </mesh>
          <mesh position={[0, 0.41, 0.1]}>
            <boxGeometry args={[0.35, 0.015, 0.12]} />
            <meshStandardMaterial color="#334155" />
          </mesh>

          {/* Modern Ergonomic Mesh Office Chair */}
          <group position={[0, 0.28, 0.45]}>
            <mesh position={[0, 0, 0]} castShadow>
              <cylinderGeometry args={[0.22, 0.22, 0.08, 16]} />
              <meshStandardMaterial color={mossGreen} roughness={0.7} />
            </mesh>
            <mesh position={[0, 0.25, 0.18]} castShadow>
              <boxGeometry args={[0.42, 0.38, 0.06]} />
              <meshStandardMaterial color={slateDark} roughness={0.8} />
            </mesh>
            <mesh position={[0, -0.16, 0]} castShadow>
              <cylinderGeometry args={[0.04, 0.22, 0.24, 5]} />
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
      </group>
    );
  }

  if (roomId === 'basement_lounge') {
    return (
      <group position={[0, 0, 0]}>
        {/* 1. Staircase in South-West Corner ascending to Floor 1 */}
        <group position={[-width * 0.26, 0, depth * 0.26]}>
          {/* Stair Steps */}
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
              emissiveIntensity={0.5}
              roughness={0.2}
            />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.08, 0, 0.05]}>
            <circleGeometry args={[0.18, 24]} />
            <meshStandardMaterial color="#334155" roughness={0.8} />
          </mesh>
        </group>

        {/* 3. Ambient Sconce Wall Fixtures */}
        <mesh position={[width * 0.35, 0.8, -depth * 0.46]}>
          <cylinderGeometry args={[0.05, 0.05, 0.12, 12]} />
          <meshStandardMaterial color="#fef08a" emissive="#fde047" emissiveIntensity={0.6} />
        </mesh>
        <mesh position={[-width * 0.35, 0.8, -depth * 0.46]}>
          <cylinderGeometry args={[0.05, 0.05, 0.12, 12]} />
          <meshStandardMaterial color="#fef08a" emissive="#fde047" emissiveIntensity={0.6} />
        </mesh>
      </group>
    );
  }

  switch (type) {
    case 'garage':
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
        </group>
      );

    case 'entrance':
      return (
        <group position={[0, 0, 0]}>
          {/* 1. Dark Slate Entry Welcome Mat */}
          <mesh position={[0, 0.045, -depth * 0.15]} receiveShadow>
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
              <meshStandardMaterial color="#f8fafc" roughness={0.1} metalness={0.8} />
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
        </group>
      );

    case 'kitchen':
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
            {/* Stainless Steel Overhead Range Hood */}
            <mesh position={[0, 1.45, -0.05]} castShadow>
              <boxGeometry args={[0.95, 0.3, 0.5]} />
              <meshStandardMaterial color={metalChrome} metalness={0.85} roughness={0.2} />
            </mesh>
            <mesh position={[0, 1.8, -0.1]} castShadow>
              <cylinderGeometry args={[0.14, 0.14, 0.5, 16]} />
              <meshStandardMaterial color={metalChrome} metalness={0.85} roughness={0.2} />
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
            <mesh position={[0, 0.015, 0]} receiveShadow>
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
            {/* Center Island Candle / Pendant accent */}
            <mesh position={[0, 0.95, 0]}>
              <cylinderGeometry args={[0.06, 0.06, 0.15, 12]} />
              <meshStandardMaterial color="#fef08a" emissive="#fde047" emissiveIntensity={0.5} />
            </mesh>
          </group>
        </group>
      );

    case 'living':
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

          {/* 2. Large Light Area Rug & Low Marble Coffee Table */}
          <group position={[0, 0, -depth * 0.02]}>
            <mesh position={[0, 0.015, 0]} receiveShadow>
              <boxGeometry args={[width * 0.78, 0.01, depth * 0.48]} />
              <meshStandardMaterial color="#ebe6de" roughness={0.95} />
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

          {/* 5. Standing Floor Lamp with Dynamic Physical Light Source & Plant */}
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
              <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.15} />
            </mesh>

            {/* Conical Lamp Shade */}
            <mesh position={[0, 1.48, 0]} castShadow>
              <cylinderGeometry args={[0.14, 0.24, 0.28, 24, 1, true]} />
              <meshStandardMaterial
                color={isLightActive ? '#fef08a' : '#e2e8f0'}
                emissive={isLightActive ? '#fde047' : '#000000'}
                emissiveIntensity={isLightActive ? 1.4 : 0}
                roughness={0.5}
                side={2}
              />
            </mesh>

            {/* Glowing Bulb Mesh */}
            <mesh position={[0, 1.42, 0]}>
              <sphereGeometry args={[0.06, 16, 16]} />
              <meshStandardMaterial
                color={isLightActive ? '#ffffff' : '#94a3b8'}
                emissive={isLightActive ? '#fffbeb' : '#000000'}
                emissiveIntensity={isLightActive ? 2.5 : 0}
                roughness={0.1}
              />
            </mesh>

            {/* Physical 3D Point Light Source */}
            <pointLight
              position={[0, 1.42, 0]}
              color="#fef08a"
              intensity={isLightActive ? 6.5 : 0}
              distance={5.0}
              decay={2}
              castShadow={false}
            />

            {/* Soft Warm Floor Glow Disk under Lamp */}
            {isLightActive && (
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
        </group>
      );

    case 'dining':
      return (
        <group position={[0, 0, 0]}>
          {/* 1. North Half: 6-Seater Scandinavian Dining Table on Light Rug */}
          <group position={[0, 0, -depth * 0.2]}>
            {/* Dining Rug */}
            <mesh position={[0, 0.015, 0]} receiveShadow>
              <boxGeometry args={[width * 0.82, 0.01, 1.8]} />
              <meshStandardMaterial color="#f1f5f9" roughness={0.9} />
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
            {/* Chandelier / Centerpiece on Table */}
            <mesh position={[0, 0.52, 0]}>
              <cylinderGeometry args={[0.05, 0.05, 0.12, 12]} />
              <meshStandardMaterial color="#fef08a" emissive="#fde047" emissiveIntensity={0.6} />
            </mesh>
          </group>

          {/* 2. South-East Corner: Reading Nook with Caramel Leather Armchair & Ottoman */}
          <group position={[width * 0.28, 0, depth * 0.28]}>
            {/* Round Dark Area Rug */}
            <mesh position={[0, 0.015, 0]} receiveShadow>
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
          </group>

          {/* 3. South-West Corner: Full Staircase to Upper Floor & Basement Opening */}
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

    case 'bedroom':
      return (
        <group position={[0, 0, 0]}>
          {/* Distinctive Maroon & Beige Geometric Wave Pattern Rug */}
          <group position={[0, 0.015, depth * 0.05]}>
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
                color={isLightActive ? '#fef08a' : '#cbd5e1'}
                emissive={isLightActive ? '#fde047' : '#000000'}
                emissiveIntensity={isLightActive ? 0.6 : 0}
              />
            </mesh>
            {isLightActive && (
              <pointLight position={[-1.3, 0.5, 0.7]} color="#fef08a" intensity={1.5} distance={2.5} decay={2} />
            )}

            <mesh position={[1.3, 0.18, 0.7]} castShadow receiveShadow>
              <boxGeometry args={[0.48, 0.34, 0.42]} />
              <meshStandardMaterial color={lightWood} roughness={0.6} />
            </mesh>
            <mesh position={[1.3, 0.42, 0.7]} castShadow>
              <cylinderGeometry args={[0.08, 0.12, 0.16, 12]} />
              <meshStandardMaterial
                color={isLightActive ? '#fef08a' : '#cbd5e1'}
                emissive={isLightActive ? '#fde047' : '#000000'}
                emissiveIntensity={isLightActive ? 0.6 : 0}
              />
            </mesh>
            {isLightActive && (
              <pointLight position={[1.3, 0.5, 0.7]} color="#fef08a" intensity={1.5} distance={2.5} decay={2} />
            )}
          </group>

          {/* Full-width Wardrobe Closet on North Wall */}
          <mesh position={[0, 0.75, -depth * 0.38]} castShadow receiveShadow>
            <boxGeometry args={[width * 0.75, 1.45, 0.55]} />
            <meshStandardMaterial color={darkWood} roughness={0.6} />
          </mesh>
        </group>
      );

    case 'bathroom':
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
                emissiveIntensity={0.3}
                roughness={0.05}
                metalness={0.8}
              />
            </mesh>
          </group>
        </group>
      );

    case 'office':
      return (
        <group position={[0, 0, 0]}>
          {/* ========================================================
              1. NORTH ZONE: Media Lounge (Armchairs, Rug, TV Console)
             ======================================================== */}
          {/* Olive Green Carpet */}
          <mesh position={[0, 0.045, -depth * 0.2]} receiveShadow>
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

          {/* Floor Standing Brass Reading Lamp */}
          <group position={[width * 0.36, 0, -depth * 0.28]}>
            <mesh position={[0, 0.6, 0]} castShadow>
              <cylinderGeometry args={[0.015, 0.015, 1.2, 8]} />
              <meshStandardMaterial color={metalChrome} metalness={0.9} roughness={0.1} />
            </mesh>
            <mesh position={[0, 1.22, 0]} castShadow>
              <cylinderGeometry args={[0.1, 0.18, 0.18, 16]} />
              <meshStandardMaterial
                color={isLightActive ? '#fef08a' : '#cbd5e1'}
                emissive={isLightActive ? '#fde047' : '#000000'}
                emissiveIntensity={isLightActive ? 0.8 : 0}
              />
            </mesh>
            {isLightActive && (
              <pointLight position={[0, 1.25, 0]} color="#fef08a" intensity={3.5} distance={3.5} decay={2} />
            )}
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

    case 'balcony':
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

          {/* Center Low Coffee Table with Wine & Glasses */}
          <mesh position={[0, 0.15, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.4, 0.22, 0.6]} />
            <meshStandardMaterial color={lightWood} roughness={0.5} />
          </mesh>

          {/* Corner Planter Boxes with Lush Trees */}
          {[-width * 0.4, width * 0.4].map((px, i) =>
            [-depth * 0.4, depth * 0.4].map((pz, j) => (
              <group key={`${i}-${j}`} position={[px, 0, pz]}>
                <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
                  <boxGeometry args={[0.45, 0.4, 0.45]} />
                  <meshStandardMaterial color="#334155" roughness={0.7} />
                </mesh>
                <mesh position={[0, 0.55, 0]} castShadow>
                  <sphereGeometry args={[0.26, 12, 12]} />
                  <meshStandardMaterial color="#15803d" roughness={0.9} />
                </mesh>
              </group>
            ))
          )}
        </group>
      );

    default:
      return null;
  }
};
