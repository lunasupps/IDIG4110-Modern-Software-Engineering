export interface DeviceState {
  id: string;
  name: string;
  type: 'sensor' | 'thermostat' | 'light' | 'switch';
  room: string;
  value: number | boolean | string;
  unit?: string;
  lastUpdated: number;
}

export interface HomeTwinState {
  [deviceId: string]: DeviceState;
}

export type WSMessageType = | 'STATE_UPDATE' 
  | 'DEVICE_COMMAND' 
  | 'GET_STATE' 
  | 'GET_ROOM_STATE' 
  | 'TELEMETRY_IN';

export interface WSMessage {
  type: WSMessageType;
  room?: string;
  payload: HomeTwinState | DeviceState;
}