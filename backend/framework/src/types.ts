export interface DeviceState {
  id: string;
  name: string;
  type:
    | 'sensor'
    | 'thermostat'
    | 'light'
    | 'lights'
    | 'switch'
    | 'power'
    | 'climate'
    | 'blinds'
    | 'motion'
    | 'smoke'
    | 'lock'
    | string;
  room: string;
  value: number | boolean | string;
  unit?: string;
  powerKw?: number;
  stateDescription?: string;
  statusText?: string;
  isInteractive?: boolean;
  lastUpdated: number;
}

export interface ReadingPayload {
  device_id?: number | string;
  deviceId?: number | string;
  id?: string;
  kind?: string;
  type?: string;
  room?: string;
  name?: string;
  value?: number | boolean | string;
  power_kw?: number;
  powerKw?: number;
  unit?: string;
  stateDescription?: string;
  statusText?: string;
  isInteractive?: boolean;
  timestamp?: string | number;
}

export interface HomeTwinState {
  [deviceId: string]: DeviceState;
}

export type ChaosScenario = 'fire' | 'breakIn' | 'powerOutage' | 'gasLeak' | null;

export interface ActiveChaosEvent {
  room: string;
  scenario: NonNullable<ChaosScenario>;
  startedAt: number;
  currentTemp?: number;
  currentHumidity?: number;
  step?: number;
}

export interface ChaosEventPayload {
  action: 'start' | 'stop' | 'reset';
  room?: string;
  scenario?: ChaosScenario;
}

export type WSMessageType =
  | 'STATE_UPDATE'
  | 'DEVICE_COMMAND'
  | 'GET_STATE'
  | 'GET_ROOM_STATE'
  | 'TELEMETRY_IN'
  | 'CHAOS_EVENT'
  | 'CHAOS_STATE';

export interface WSMessage {
  type: WSMessageType;
  room?: string;
  chaos?: Record<string, ActiveChaosEvent | ChaosScenario>;
  payload?:
    | HomeTwinState
    | DeviceState
    | ReadingPayload
    | ChaosEventPayload
    | Record<string, unknown>;
}