export interface RoomTelemetry {
  temperature: number; // in °C
  humidity: number; // in %
  powerUsage: number; // in W
  lightsActive: boolean;
  hvacActive: boolean;
  occupancy: number;
}

export interface Room3DConfig {
  id: string;
  name: string;
  floor: number; // -1, 1, 2
  position: [number, number, number]; // [x, y, z] in meters
  dimensions: [number, number, number]; // [width, height, depth] in meters
  color: string;
  wallColor?: string;
  wallHeight?: number;
  wallThickness?: number;
  openWalls?: ('north' | 'south' | 'east' | 'west')[];
  type:
    | 'living'
    | 'kitchen'
    | 'dining'
    | 'bedroom'
    | 'bathroom'
    | 'garage'
    | 'entrance'
    | 'office'
    | 'balcony'
    | 'utility'
    | 'storage'
    | 'workshop';
  description?: string;
  telemetry: RoomTelemetry;
}

export interface FloorLevelConfig {
  id: number;
  name: string;
  shortName: string;
  elevation: number;
  description: string;
}
