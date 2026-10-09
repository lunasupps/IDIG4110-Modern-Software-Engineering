export interface DeviceItem {
  id: string;
  name: string;
  type: 'lights' | 'climate' | 'blinds' | 'motion' | 'smoke' | 'power' | 'lock' | 'sensor' | 'thermostat' | string;
  stateDescription?: string;
  isOn?: boolean;
  statusText?: string;
  value?: string | number | boolean;
  unit?: string;
  powerKw?: number;
  room?: string;
  isInteractive?: boolean;
  lastUpdated?: number;
}

export interface RoomTelemetry {
  temperature: number; // in °C
  tempStatus?: string; // e.g. "Comfortable"
  humidity: number; // in %
  humidityStatus?: string; // e.g. "Optimal range"
  currentDrawKw: number; // in kW (e.g. 0.42)
  powerUsage: number; // in W (e.g. 420)
  lightsActive: boolean;
  hvacActive: boolean;
  occupancy: number;
  devices: DeviceItem[];
  activeChaos?: ChaosScenario;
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
  activeChaos?: ChaosScenario;
}

export interface FloorLevelConfig {
  id: number;
  name: string;
  shortName: string;
  elevation: number;
  description: string;
}

export type ChaosScenario = 'fire' | 'breakIn' | 'powerOutage' | 'gasLeak' | null;

export interface ActiveChaosInfo {
  room: string;
  scenario: NonNullable<ChaosScenario>;
  startedAt?: number;
  currentTemp?: number;
  currentHumidity?: number;
}

export type ActiveChaosMap = Record<string, ActiveChaosInfo | ChaosScenario>;
