import { Fragment } from 'react';
import type { FC } from 'react';
import type { Room3DConfig } from '../../../types/room3d';
import './RoomProps.css';

interface RoomPropsProps {
  type: Room3DConfig['type'];
  width: number;
  depth: number;
}

export const RoomProps: FC<RoomPropsProps> = ({ type, width, depth }) => {
  const lightWood = '#cbb89d';
  const darkWood = '#8b6f4e';
  const sofaCream = '#f5f0e8';
  const sofaAccent = '#5b6b55'; // Olive green armchair
  const porcelain = '#ffffff';
  const metalTrim = '#64748b';

  switch (type) {
    case 'bedroom':
      return (
        <group position={[0, 0, 0]}>
          {/* Bed Frame & Headboard */}
          <mesh position={[0, 0.15, -depth * 0.15]} castShadow receiveShadow>
            <boxGeometry args={[width * 0.52, 0.25, depth * 0.55]} />
            <meshStandardMaterial color={lightWood} roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.45, -depth * 0.4]} castShadow receiveShadow>
            <boxGeometry args={[width * 0.52, 0.45, 0.1]} />
            <meshStandardMaterial color={lightWood} roughness={0.7} />
          </mesh>

          {/* Plush Mattress & White Bedding */}
          <mesh position={[0, 0.32, -depth * 0.13]} castShadow receiveShadow>
            <boxGeometry args={[width * 0.48, 0.18, depth * 0.5]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.9} />
          </mesh>

          {/* Pillows */}
          <mesh position={[-width * 0.13, 0.43, -depth * 0.3]} castShadow>
            <boxGeometry args={[width * 0.18, 0.08, depth * 0.12]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.8} />
          </mesh>
          <mesh position={[width * 0.13, 0.43, -depth * 0.3]} castShadow>
            <boxGeometry args={[width * 0.18, 0.08, depth * 0.12]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.8} />
          </mesh>

          {/* Duvet & Warm Throw Accent */}
          <mesh position={[0, 0.38, 0]} castShadow>
            <boxGeometry args={[width * 0.49, 0.07, depth * 0.28]} />
            <meshStandardMaterial color="#ece5dc" roughness={0.85} />
          </mesh>

          {/* Nightstands */}
          <mesh position={[-width * 0.33, 0.16, -depth * 0.32]} castShadow receiveShadow>
            <boxGeometry args={[0.55, 0.32, 0.45]} />
            <meshStandardMaterial color={lightWood} roughness={0.6} />
          </mesh>
          <mesh position={[width * 0.33, 0.16, -depth * 0.32]} castShadow receiveShadow>
            <boxGeometry args={[0.55, 0.32, 0.45]} />
            <meshStandardMaterial color={lightWood} roughness={0.6} />
          </mesh>
        </group>
      );

    case 'living':
      return (
        <group position={[0, 0, 0]}>
          {/* L-Shaped Sectional Modern Sofa */}
          {/* Main sofa section */}
          <mesh position={[-width * 0.05, 0.2, depth * 0.18]} castShadow receiveShadow>
            <boxGeometry args={[width * 0.58, 0.35, depth * 0.32]} />
            <meshStandardMaterial color={sofaCream} roughness={0.85} />
          </mesh>
          {/* Sofa Backrest */}
          <mesh position={[-width * 0.05, 0.42, depth * 0.3]} castShadow>
            <boxGeometry args={[width * 0.58, 0.3, 0.15]} />
            <meshStandardMaterial color={sofaCream} roughness={0.85} />
          </mesh>
          {/* L-extension cushion */}
          <mesh position={[width * 0.16, 0.2, depth * 0.02]} castShadow receiveShadow>
            <boxGeometry args={[width * 0.2, 0.35, depth * 0.35]} />
            <meshStandardMaterial color={sofaCream} roughness={0.85} />
          </mesh>

          {/* Accent Olive Armchair */}
          <mesh position={[width * 0.25, 0.22, -depth * 0.2]} castShadow receiveShadow>
            <boxGeometry args={[0.75, 0.38, 0.75]} />
            <meshStandardMaterial color={sofaAccent} roughness={0.8} />
          </mesh>
          <mesh position={[width * 0.25, 0.45, -depth * 0.3]} castShadow>
            <boxGeometry args={[0.75, 0.3, 0.15]} />
            <meshStandardMaterial color={sofaAccent} roughness={0.8} />
          </mesh>

          {/* Round / Soft Wooden Coffee Table */}
          <mesh position={[-width * 0.08, 0.14, -depth * 0.05]} castShadow receiveShadow>
            <cylinderGeometry args={[0.45, 0.45, 0.22, 24]} />
            <meshStandardMaterial color={lightWood} roughness={0.6} />
          </mesh>

          {/* Low Modern TV Credenza & TV Screen */}
          <mesh position={[-width * 0.05, 0.15, -depth * 0.38]} castShadow receiveShadow>
            <boxGeometry args={[width * 0.65, 0.25, 0.25]} />
            <meshStandardMaterial color={darkWood} roughness={0.5} />
          </mesh>
          <mesh position={[-width * 0.05, 0.5, -depth * 0.4]} castShadow>
            <boxGeometry args={[width * 0.45, 0.45, 0.04]} />
            <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.5} />
          </mesh>

          {/* Subtle Textured Area Rug */}
          <mesh position={[-width * 0.02, 0.015, depth * 0.05]} receiveShadow>
            <boxGeometry args={[width * 0.75, 0.01, depth * 0.65]} />
            <meshStandardMaterial color="#ebe6de" roughness={0.95} />
          </mesh>
        </group>
      );

    case 'kitchen':
      return (
        <group position={[0, 0, 0]}>
          {/* Back Wall Kitchen Cabinetry */}
          <mesh position={[0, 0.42, -depth * 0.38]} castShadow receiveShadow>
            <boxGeometry args={[width * 0.85, 0.82, 0.65]} />
            <meshStandardMaterial color="#ffffff" roughness={0.3} />
          </mesh>
          {/* Wooden Countertop */}
          <mesh position={[0, 0.84, -depth * 0.38]} castShadow receiveShadow>
            <boxGeometry args={[width * 0.86, 0.04, 0.68]} />
            <meshStandardMaterial color={lightWood} roughness={0.5} />
          </mesh>

          {/* Cooktop & Extractor */}
          <mesh position={[-width * 0.18, 0.87, -depth * 0.38]} castShadow>
            <boxGeometry args={[0.85, 0.02, 0.5]} />
            <meshStandardMaterial color="#1e293b" roughness={0.1} />
          </mesh>

          {/* Kitchen Island with Breakfast Bar */}
          <mesh position={[0, 0.42, depth * 0.08]} castShadow receiveShadow>
            <boxGeometry args={[width * 0.5, 0.82, depth * 0.28]} />
            <meshStandardMaterial color="#ffffff" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.84, depth * 0.08]} castShadow receiveShadow>
            <boxGeometry args={[width * 0.54, 0.04, depth * 0.32]} />
            <meshStandardMaterial color={lightWood} roughness={0.5} />
          </mesh>

          {/* Island Stools */}
          <mesh position={[-width * 0.12, 0.3, depth * 0.3]} castShadow>
            <cylinderGeometry args={[0.18, 0.18, 0.55, 16]} />
            <meshStandardMaterial color={darkWood} />
          </mesh>
          <mesh position={[width * 0.12, 0.3, depth * 0.3]} castShadow>
            <cylinderGeometry args={[0.18, 0.18, 0.55, 16]} />
            <meshStandardMaterial color={darkWood} />
          </mesh>
        </group>
      );

    case 'dining':
      return (
        <group position={[0, 0, 0]}>
          {/* Scandinavian Oak Dining Table */}
          <mesh position={[0, 0.38, 0]} castShadow receiveShadow>
            <boxGeometry args={[width * 0.62, 0.05, depth * 0.45]} />
            <meshStandardMaterial color={lightWood} roughness={0.6} />
          </mesh>
          {/* Table Legs */}
          <mesh position={[-width * 0.26, 0.18, -depth * 0.18]} castShadow>
            <cylinderGeometry args={[0.04, 0.04, 0.35, 8]} />
            <meshStandardMaterial color={darkWood} />
          </mesh>
          <mesh position={[width * 0.26, 0.18, -depth * 0.18]} castShadow>
            <cylinderGeometry args={[0.04, 0.04, 0.35, 8]} />
            <meshStandardMaterial color={darkWood} />
          </mesh>
          <mesh position={[-width * 0.26, 0.18, depth * 0.18]} castShadow>
            <cylinderGeometry args={[0.04, 0.04, 0.35, 8]} />
            <meshStandardMaterial color={darkWood} />
          </mesh>
          <mesh position={[width * 0.26, 0.18, depth * 0.18]} castShadow>
            <cylinderGeometry args={[0.04, 0.04, 0.35, 8]} />
            <meshStandardMaterial color={darkWood} />
          </mesh>

          {/* Dining Chairs */}
          {[-0.18, 0, 0.18].map((offset, i) => (
            <Fragment key={i}>
              <mesh position={[width * offset, 0.24, -depth * 0.3]} castShadow>
                <boxGeometry args={[0.35, 0.04, 0.35]} />
                <meshStandardMaterial color={lightWood} />
              </mesh>
              <mesh position={[width * offset, 0.42, -depth * 0.36]} castShadow>
                <boxGeometry args={[0.35, 0.32, 0.04]} />
                <meshStandardMaterial color={lightWood} />
              </mesh>
              <mesh position={[width * offset, 0.24, depth * 0.3]} castShadow>
                <boxGeometry args={[0.35, 0.04, 0.35]} />
                <meshStandardMaterial color={lightWood} />
              </mesh>
              <mesh position={[width * offset, 0.42, depth * 0.36]} castShadow>
                <boxGeometry args={[0.35, 0.32, 0.04]} />
                <meshStandardMaterial color={lightWood} />
              </mesh>
            </Fragment>
          ))}
        </group>
      );

    case 'bathroom':
      return (
        <group position={[0, 0, 0]}>
          {/* Glass Shower Enclosure */}
          <mesh position={[-width * 0.28, 0.75, -depth * 0.2]} castShadow receiveShadow>
            <boxGeometry args={[width * 0.36, 1.4, depth * 0.45]} />
            <meshStandardMaterial
              color="#e0f2fe"
              transparent={true}
              opacity={0.35}
              roughness={0.1}
            />
          </mesh>
          {/* Shower Tray */}
          <mesh position={[-width * 0.28, 0.04, -depth * 0.2]} receiveShadow>
            <boxGeometry args={[width * 0.38, 0.06, depth * 0.47]} />
            <meshStandardMaterial color={porcelain} roughness={0.2} />
          </mesh>

          {/* Double Vanity Vanity Unit */}
          <mesh position={[width * 0.22, 0.4, -depth * 0.25]} castShadow receiveShadow>
            <boxGeometry args={[width * 0.42, 0.75, 0.55]} />
            <meshStandardMaterial color={lightWood} roughness={0.6} />
          </mesh>
          <mesh position={[width * 0.22, 0.8, -depth * 0.25]} castShadow>
            <boxGeometry args={[width * 0.44, 0.06, 0.58]} />
            <meshStandardMaterial color={porcelain} roughness={0.2} />
          </mesh>

          {/* Toilet */}
          <mesh position={[width * 0.25, 0.25, depth * 0.25]} castShadow receiveShadow>
            <boxGeometry args={[0.42, 0.45, 0.6]} />
            <meshStandardMaterial color={porcelain} roughness={0.2} />
          </mesh>
        </group>
      );

    case 'office':
      return (
        <group position={[0, 0, 0]}>
          {/* Modern Minimalist Desk */}
          <mesh position={[0, 0.38, -depth * 0.2]} castShadow receiveShadow>
            <boxGeometry args={[width * 0.68, 0.05, depth * 0.4]} />
            <meshStandardMaterial color={lightWood} roughness={0.6} />
          </mesh>
          {/* Dual Monitor Display */}
          <mesh position={[-0.3, 0.65, -depth * 0.28]} castShadow>
            <boxGeometry args={[0.55, 0.35, 0.03]} />
            <meshStandardMaterial color="#0f172a" roughness={0.2} />
          </mesh>
          <mesh position={[0.3, 0.65, -depth * 0.28]} castShadow>
            <boxGeometry args={[0.55, 0.35, 0.03]} />
            <meshStandardMaterial color="#0f172a" roughness={0.2} />
          </mesh>
          {/* Ergonomic Office Chair */}
          <mesh position={[0, 0.3, depth * 0.1]} castShadow>
            <cylinderGeometry args={[0.22, 0.22, 0.45, 16]} />
            <meshStandardMaterial color="#334155" roughness={0.8} />
          </mesh>
        </group>
      );

    case 'garage':
      return (
        <group position={[0, 0, 0]}>
          {/* EV Charging Wall Box */}
          <mesh position={[-width * 0.42, 0.7, 0]} castShadow>
            <boxGeometry args={[0.15, 0.55, 0.35]} />
            <meshStandardMaterial color="#059669" roughness={0.4} />
          </mesh>
          {/* Tool Racks & Storage Shelving */}
          <mesh position={[0, 0.65, -depth * 0.38]} castShadow receiveShadow>
            <boxGeometry args={[width * 0.75, 1.2, 0.45]} />
            <meshStandardMaterial color={metalTrim} roughness={0.6} />
          </mesh>
        </group>
      );

    case 'workshop':
      return (
        <group position={[0, 0, 0]}>
          {/* Sturdy Heavy-duty Workbench */}
          <mesh position={[0, 0.45, -depth * 0.25]} castShadow receiveShadow>
            <boxGeometry args={[width * 0.75, 0.85, 0.85]} />
            <meshStandardMaterial color={darkWood} roughness={0.8} />
          </mesh>
        </group>
      );

    case 'utility':
      return (
        <group position={[0, 0, 0]}>
          {/* Central HVAC Heat Pump Unit */}
          <mesh position={[-width * 0.2, 0.75, -depth * 0.2]} castShadow receiveShadow>
            <boxGeometry args={[1.0, 1.45, 0.85]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.4} />
          </mesh>
          {/* Hot Water Cylinder Boiler */}
          <mesh position={[width * 0.25, 0.75, -depth * 0.2]} castShadow receiveShadow>
            <cylinderGeometry args={[0.4, 0.4, 1.4, 24]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.3} metalness={0.4} />
          </mesh>
        </group>
      );

    case 'storage':
      return (
        <group position={[0, 0, 0]}>
          {/* Storage Racks */}
          <mesh position={[-width * 0.25, 0.6, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.5, 1.15, depth * 0.7]} />
            <meshStandardMaterial color={metalTrim} roughness={0.7} />
          </mesh>
          <mesh position={[width * 0.25, 0.6, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.5, 1.15, depth * 0.7]} />
            <meshStandardMaterial color={metalTrim} roughness={0.7} />
          </mesh>
        </group>
      );

    case 'entrance':
      return (
        <group position={[0, 0, 0]}>
          {/* Entry Console & Coat Rack */}
          <mesh position={[-width * 0.3, 0.4, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.35, 0.75, depth * 0.55]} />
            <meshStandardMaterial color={lightWood} roughness={0.6} />
          </mesh>
          {/* Mirror Accent */}
          <mesh position={[-width * 0.32, 1.0, 0]}>
            <boxGeometry args={[0.04, 0.45, depth * 0.45]} />
            <meshStandardMaterial color="#f1f5f9" roughness={0.1} metalness={0.8} />
          </mesh>
        </group>
      );

    case 'balcony':
      return (
        <group position={[0, 0, 0]}>
          {/* Outdoor Patio Set */}
          <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.3, 0.3, 0.45, 16]} />
            <meshStandardMaterial color="#78716c" roughness={0.8} />
          </mesh>
        </group>
      );

    default:
      return null;
  }
};
