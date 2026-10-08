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

export type WSMessageType =
  | 'STATE_UPDATE'
  | 'DEVICE_COMMAND'
  | 'GET_STATE'
  | 'GET_ROOM_STATE'
  | 'TELEMETRY_IN';

export interface WSMessage {
  type: WSMessageType;
  room?: string;
  payload?: HomeTwinState | DeviceState | ReadingPayload | Record<string, unknown>;
}