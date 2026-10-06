import { Fragment } from 'react';
import type { FC } from 'react';
import type { Room3DConfig } from '../../types/room3d';

interface RoomPropsProps {
  type: Room3DConfig['type'];
  width: number;
  depth: number;
  isSelected?: boolean;
}

export const RoomProps: FC<RoomPropsProps> = ({ type, width, depth, isSelected }) => {
  const accentColor = isSelected ? '#38bdf8' : '#64748b';
  const woodColor = '#78350f';
  const metalColor = '#475569';
  const fabricColor = '#3b82f6';

  switch (type) {
    case 'bedroom':
      return (
        <group position={[0, 0, 0]}>
          {/* Bed Base */}
          <mesh position={[0, 0.2, -depth * 0.15]}>
            <boxGeometry args={[width * 0.5, 0.35, depth * 0.55]} />
            <meshStandardMaterial color="#1e1b4b" roughness={0.6} />
          </mesh>
          {/* Mattress */}
          <mesh position={[0, 0.42, -depth * 0.15]}>
            <boxGeometry args={[width * 0.46, 0.15, depth * 0.5]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.9} />
          </mesh>
          {/* Pillows */}
          <mesh position={[-width * 0.12, 0.52, -depth * 0.32]}>
            <boxGeometry args={[width * 0.18, 0.08, depth * 0.12]} />
            <meshStandardMaterial color="#cbd5e1" />
          </mesh>
          <mesh position={[width * 0.12, 0.52, -depth * 0.32]}>
            <boxGeometry args={[width * 0.18, 0.08, depth * 0.12]} />
            <meshStandardMaterial color="#cbd5e1" />
          </mesh>
          {/* Blanket Accent */}
          <mesh position={[0, 0.48, 0]}>
            <boxGeometry args={[width * 0.47, 0.08, depth * 0.25]} />
            <meshStandardMaterial color={fabricColor} />
          </mesh>
          {/* Nightstands */}
          <mesh position={[-width * 0.32, 0.2, -depth * 0.32]}>
            <boxGeometry args={[0.5, 0.4, 0.5]} />
            <meshStandardMaterial color={woodColor} />
          </mesh>
          <mesh position={[width * 0.32, 0.2, -depth * 0.32]}>
            <boxGeometry args={[0.5, 0.4, 0.5]} />
            <meshStandardMaterial color={woodColor} />
          </mesh>
        </group>
      );

    case 'living':
      return (
        <group position={[0, 0, 0]}>
          {/* Main Sofa */}
          <mesh position={[0, 0.25, depth * 0.2]}>
            <boxGeometry args={[width * 0.65, 0.4, depth * 0.3]} />
            <meshStandardMaterial color="#334155" roughness={0.8} />
          </mesh>
          {/* Sofa Backrest */}
          <mesh position={[0, 0.5, depth * 0.32]}>
            <boxGeometry args={[width * 0.65, 0.3, 0.2]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
          {/* Coffee Table */}
          <mesh position={[0, 0.18, -depth * 0.1]}>
            <boxGeometry args={[width * 0.35, 0.25, depth * 0.2]} />
            <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.2} />
          </mesh>
          {/* TV Unit & Screen */}
          <mesh position={[0, 0.2, -depth * 0.4]}>
            <boxGeometry args={[width * 0.6, 0.3, 0.25]} />
            <meshStandardMaterial color="#090d16" />
          </mesh>
          <mesh position={[0, 0.6, -depth * 0.42]}>
            <boxGeometry args={[width * 0.45, 0.45, 0.05]} />
            <meshStandardMaterial color="#020617" emissive={accentColor} emissiveIntensity={0.15} />
          </mesh>
          {/* Rug */}
          <mesh position={[0, 0.02, 0]}>
            <boxGeometry args={[width * 0.75, 0.01, depth * 0.6]} />
            <meshStandardMaterial color="#475569" roughness={1} />
          </mesh>
        </group>
      );

    case 'kitchen':
      return (
        <group position={[0, 0, 0]}>
          {/* Counter along back wall */}
          <mesh position={[0, 0.45, -depth * 0.35]}>
            <boxGeometry args={[width * 0.8, 0.85, 0.7]} />
            <meshStandardMaterial color="#0f172a" roughness={0.2} />
          </mesh>
          {/* Induction Cooktop */}
          <mesh position={[-width * 0.15, 0.89, -depth * 0.35]}>
            <boxGeometry args={[0.9, 0.02, 0.55]} />
            <meshStandardMaterial color="#020617" roughness={0.1} />
          </mesh>
          {/* Kitchen Island */}
          <mesh position={[0, 0.45, depth * 0.1]}>
            <boxGeometry args={[width * 0.5, 0.85, depth * 0.28]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
          <mesh position={[0, 0.89, depth * 0.1]}>
            <boxGeometry args={[width * 0.54, 0.04, depth * 0.32]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.1} />
          </mesh>
          {/* Fridge */}
          <mesh position={[width * 0.35, 0.9, -depth * 0.25]}>
            <boxGeometry args={[0.7, 1.7, 0.7]} />
            <meshStandardMaterial color="#64748b" metalness={0.8} roughness={0.3} />
          </mesh>
        </group>
      );

    case 'dining':
      return (
        <group position={[0, 0, 0]}>
          {/* Table Top */}
          <mesh position={[0, 0.65, 0]}>
            <boxGeometry args={[width * 0.5, 0.06, depth * 0.45]} />
            <meshStandardMaterial color={woodColor} roughness={0.4} />
          </mesh>
          {/* Table Legs */}
          <mesh position={[-width * 0.2, 0.32, -depth * 0.18]}>
            <boxGeometry args={[0.08, 0.64, 0.08]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          <mesh position={[width * 0.2, 0.32, -depth * 0.18]}>
            <boxGeometry args={[0.08, 0.64, 0.08]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          <mesh position={[-width * 0.2, 0.32, depth * 0.18]}>
            <boxGeometry args={[0.08, 0.64, 0.08]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          <mesh position={[width * 0.2, 0.32, depth * 0.18]}>
            <boxGeometry args={[0.08, 0.64, 0.08]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          {/* Chairs */}
          {[-width * 0.15, width * 0.15].map((x, idx) => (
            <Fragment key={idx}>
              <mesh position={[x, 0.35, -depth * 0.3]}>
                <boxGeometry args={[0.4, 0.45, 0.4]} />
                <meshStandardMaterial color="#334155" />
              </mesh>
              <mesh position={[x, 0.35, depth * 0.3]}>
                <boxGeometry args={[0.4, 0.45, 0.4]} />
                <meshStandardMaterial color="#334155" />
              </mesh>
            </Fragment>
          ))}
        </group>
      );

    case 'bathroom':
      return (
        <group position={[0, 0, 0]}>
          {/* Vanity */}
          <mesh position={[-width * 0.25, 0.4, -depth * 0.25]}>
            <boxGeometry args={[width * 0.35, 0.75, 0.6]} />
            <meshStandardMaterial color="#f1f5f9" roughness={0.2} />
          </mesh>
          {/* Mirror */}
          <mesh position={[-width * 0.25, 1.0, -depth * 0.42]}>
            <boxGeometry args={[width * 0.3, 0.5, 0.02]} />
            <meshStandardMaterial color="#e0f2fe" metalness={0.9} roughness={0.1} />
          </mesh>
          {/* Glass Shower Enclosure */}
          <mesh position={[width * 0.25, 0.7, -depth * 0.15]}>
            <boxGeometry args={[width * 0.35, 1.35, depth * 0.45]} />
            <meshStandardMaterial color="#38bdf8" transparent opacity={0.35} roughness={0.1} />
          </mesh>
          {/* Bathtub */}
          <mesh position={[0, 0.25, depth * 0.25]}>
            <boxGeometry args={[width * 0.6, 0.45, 0.8]} />
            <meshStandardMaterial color="#ffffff" roughness={0.2} />
          </mesh>
        </group>
      );

    case 'garage':
      return (
        <group position={[0, 0, 0]}>
          {/* EV Vehicle Abstract Silhouette */}
          <mesh position={[0, 0.4, 0]}>
            <boxGeometry args={[width * 0.55, 0.6, depth * 0.7]} />
            <meshStandardMaterial color="#0284c7" metalness={0.7} roughness={0.3} />
          </mesh>
          {/* Cabin */}
          <mesh position={[0, 0.8, -0.1]}>
            <boxGeometry args={[width * 0.45, 0.4, depth * 0.4]} />
            <meshStandardMaterial color="#0f172a" roughness={0.1} />
          </mesh>
          {/* EV Charger Wall Box */}
          <mesh position={[-width * 0.42, 0.8, 0]}>
            <boxGeometry args={[0.15, 0.4, 0.3]} />
            <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={0.4} />
          </mesh>
        </group>
      );

    case 'office':
      return (
        <group position={[0, 0, 0]}>
          {/* Standing Desk */}
          <mesh position={[0, 0.55, -depth * 0.2]}>
            <boxGeometry args={[width * 0.65, 0.05, 0.7]} />
            <meshStandardMaterial color={woodColor} />
          </mesh>
          {/* Desk Legs */}
          <mesh position={[-width * 0.28, 0.28, -depth * 0.2]}>
            <boxGeometry args={[0.08, 0.55, 0.5]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          <mesh position={[width * 0.28, 0.28, -depth * 0.2]}>
            <boxGeometry args={[0.08, 0.55, 0.5]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          {/* Dual Monitors */}
          <mesh position={[-0.35, 0.8, -depth * 0.25]}>
            <boxGeometry args={[0.55, 0.35, 0.05]} />
            <meshStandardMaterial color="#020617" emissive="#38bdf8" emissiveIntensity={0.2} />
          </mesh>
          <mesh position={[0.35, 0.8, -depth * 0.25]}>
            <boxGeometry args={[0.55, 0.35, 0.05]} />
            <meshStandardMaterial color="#020617" emissive="#38bdf8" emissiveIntensity={0.2} />
          </mesh>
          {/* Office Chair */}
          <mesh position={[0, 0.4, depth * 0.15]}>
            <boxGeometry args={[0.45, 0.45, 0.45]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
        </group>
      );

    case 'utility':
      return (
        <group position={[0, 0, 0]}>
          {/* Water Boiler / Cylinder */}
          <mesh position={[-width * 0.25, 0.65, -depth * 0.2]}>
            <cylinderGeometry args={[0.35, 0.35, 1.2, 16]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.3} />
          </mesh>
          {/* HVAC Heat Pump Unit */}
          <mesh position={[width * 0.2, 0.55, -depth * 0.15]}>
            <boxGeometry args={[1.2, 1.0, 0.8]} />
            <meshStandardMaterial color={metalColor} metalness={0.6} roughness={0.4} />
          </mesh>
          {/* Electrical Panel */}
          <mesh position={[-width * 0.42, 0.8, depth * 0.2]}>
            <boxGeometry args={[0.1, 0.7, 0.5]} />
            <meshStandardMaterial color="#3b82f6" emissive="#3b82f6" emissiveIntensity={0.3} />
          </mesh>
        </group>
      );

    case 'workshop':
      return (
        <group position={[0, 0, 0]}>
          {/* Long Workbench */}
          <mesh position={[0, 0.45, -depth * 0.25]}>
            <boxGeometry args={[width * 0.6, 0.85, 0.8]} />
            <meshStandardMaterial color={woodColor} roughness={0.6} />
          </mesh>
          {/* 3D Printer / Tech station */}
          <mesh position={[-width * 0.2, 0.98, -depth * 0.25]}>
            <boxGeometry args={[0.5, 0.4, 0.5]} />
            <meshStandardMaterial color="#06b6d4" emissive="#06b6d4" emissiveIntensity={0.3} />
          </mesh>
          {/* Tool Cabinet */}
          <mesh position={[width * 0.35, 0.6, 0]}>
            <boxGeometry args={[0.7, 1.1, 0.6]} />
            <meshStandardMaterial color="#dc2626" metalness={0.5} roughness={0.5} />
          </mesh>
        </group>
      );

    case 'storage':
      return (
        <group position={[0, 0, 0]}>
          {/* Storage Racks */}
          <mesh position={[-width * 0.25, 0.6, 0]}>
            <boxGeometry args={[0.6, 1.1, depth * 0.7]} />
            <meshStandardMaterial color={metalColor} wireframe={false} />
          </mesh>
          {/* Storage Boxes */}
          <mesh position={[width * 0.2, 0.3, -depth * 0.2]}>
            <boxGeometry args={[0.6, 0.5, 0.6]} />
            <meshStandardMaterial color="#b45309" />
          </mesh>
          <mesh position={[width * 0.2, 0.3, depth * 0.2]}>
            <boxGeometry args={[0.55, 0.5, 0.55]} />
            <meshStandardMaterial color="#92400e" />
          </mesh>
        </group>
      );

    case 'balcony':
      return (
        <group position={[0, 0, 0]}>
          {/* Outdoor Lounger */}
          <mesh position={[0, 0.2, 0]}>
            <boxGeometry args={[width * 0.6, 0.2, depth * 0.5]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
        </group>
      );

    default:
      return null;
  }
};
