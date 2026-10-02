export interface RoomNode {
  id: string;
  name: string;
  floor?: number | string;
  status: string; // e.g. "LIGHTS ON", "LIGHTS OFF", or API status
  powerActive?: boolean;
  hvacActive?: boolean;
  lockStatus?: "LCK" | "UNL" | string;
  highlightCoordinates?: {
    top: string;
    left: string;
    width: string;
    height: string;
  };
}

export interface FloorLevel {
  id: number | string;
  name: string;
  imageSrc: string;
}

export interface SystemRule {
  id: string;
  name: string;
  trigger: string;
  active: boolean;
}

export interface TelemetryMetric {
  label: string;
  value: string | number;
  unit?: string;
}

export interface RoomTelemetry {
  powerDraw?: TelemetryMetric;
  airQuality?: TelemetryMetric;
  hvacState?: TelemetryMetric;
  occupants?: TelemetryMetric;
}

export interface SubArrayMetric {
  id: string;
  label: string;
  value: string | number;
  unit?: string;
}

export type EventSeverity = "locks" | "hvac" | "sensors" | "power" | "warning" | "info" | "error";

export interface EventLogItem {
  id: string;
  timestamp: string;
  category: string;
  message: string;
  severity?: EventSeverity;
}

export interface HotkeyItem {
  key: string;
  label: string;
}

export interface ChaosScenarioItem {
  id: string;
  name: string;
  icon: "fire" | "lock" | "bolt" | "biohazard" | "shield";
  active?: boolean;
}

export interface DigitalTwinState {
  title?: string;
  subtitle?: string;
  connectionStatus?: string;
  isConnected?: boolean;
  renderMode?: string;
  floor?: string | number;
  floors?: FloorLevel[];
  selectedRoomId?: string;
  rooms?: RoomNode[];
  systemRules?: SystemRule[];
  telemetry?: RoomTelemetry;
  subArrayStatus?: SubArrayMetric[];
  eventLogs?: EventLogItem[];
  hotkeys?: HotkeyItem[];
  chaosScenarios?: ChaosScenarioItem[];
  floorplanImageSrc?: string;
}
