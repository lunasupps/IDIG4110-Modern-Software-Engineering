import { useEffect, useState, useCallback, useRef } from 'react';
import {
  digitalTwinService,
  type HomeTwinState,
  type TwinDeviceState,
} from '../services/digitalTwinService';
import type { Room3DConfig, DeviceItem, ChaosScenario, ActiveChaosMap } from '../types/room3d';

export function useDigitalTwin(initialRooms: Room3DConfig[]) {
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [twinState, setTwinState] = useState<HomeTwinState>({});
  const [activeChaos, setActiveChaos] = useState<Record<string, ChaosScenario>>({});
  const [rooms, setRooms] = useState<Room3DConfig[]>(initialRooms);

  const twinStateRef = useRef<HomeTwinState>({});
  const activeChaosRef = useRef<Record<string, ChaosScenario>>({});

  useEffect(() => {
    twinStateRef.current = twinState;
  }, [twinState]);

  useEffect(() => {
    activeChaosRef.current = activeChaos;
  }, [activeChaos]);

  useEffect(() => {
    digitalTwinService.connect();

    const unsubConn = digitalTwinService.onConnectionChange((connected) => {
      setIsConnected(connected);
    });

    const unsubState = digitalTwinService.onStateUpdate((newState) => {
      twinStateRef.current = newState;
      setTwinState(newState);
      setRooms((prevRooms) => applyTwinStateToRooms(prevRooms, newState, activeChaosRef.current));
    });

    const unsubChaos = digitalTwinService.onChaosUpdate((chaosMap: ActiveChaosMap) => {
      const parsed: Record<string, ChaosScenario> = {};
      for (const [room, info] of Object.entries(chaosMap)) {
        if (!info) continue;
        if (typeof info === 'string') {
          parsed[room] = info as ChaosScenario;
        } else if (typeof info === 'object' && info.scenario) {
          parsed[room] = info.scenario;
        }
      }
      activeChaosRef.current = parsed;
      setActiveChaos(parsed);
      setRooms((prevRooms) => applyTwinStateToRooms(prevRooms, twinStateRef.current, parsed));
    });

    return () => {
      unsubConn();
      unsubState();
      unsubChaos();
    };
  }, []);

  const sendCommand = useCallback(
    (deviceId: string, value: boolean | number | string, extra?: Partial<TwinDeviceState>) => {
      // 1. Send over WebSocket -> Controller -> Mosquitto MQTT
      digitalTwinService.sendDeviceCommand({
        id: deviceId,
        value,
        ...extra,
      });

      // 2. Optimistically update local twinState map
      setTwinState((prev) => {
        const existing = prev[deviceId];
        const nextState: TwinDeviceState = {
          id: deviceId,
          name: extra?.name || existing?.name || deviceId,
          type: extra?.type || existing?.type || 'switch',
          room: extra?.room || existing?.room || 'general',
          value,
          unit: extra?.unit || existing?.unit,
          powerKw: typeof extra?.powerKw === 'number' ? extra?.powerKw : existing?.powerKw,
          stateDescription: extra?.stateDescription || existing?.stateDescription,
          statusText: extra?.statusText || existing?.statusText,
          isInteractive: extra?.isInteractive ?? existing?.isInteractive ?? true,
          lastUpdated: Date.now(),
        };

        const updatedTwin = { ...prev, [deviceId]: nextState };
        // Apply to rooms as well
        setRooms((prevRooms) => applyTwinStateToRooms(prevRooms, updatedTwin, activeChaos));
        return updatedTwin;
      });
    },
    [activeChaos]
  );

  const triggerChaos = useCallback((room: string, scenario: ChaosScenario) => {
    if (!scenario) return;
    digitalTwinService.sendChaosEvent('start', room, scenario);
    setActiveChaos((prev) => {
      const next = { ...prev, [room]: scenario };
      setRooms((prevRooms) => applyTwinStateToRooms(prevRooms, twinState, next));
      return next;
    });
  }, [twinState]);

  const stopChaos = useCallback((room: string) => {
    digitalTwinService.sendChaosEvent('stop', room);
    setActiveChaos((prev) => {
      const next = { ...prev };
      delete next[room];
      setRooms((prevRooms) => applyTwinStateToRooms(prevRooms, twinState, next));
      return next;
    });
  }, [twinState]);

  const resetAllChaos = useCallback(() => {
    digitalTwinService.sendChaosEvent('reset');
    setActiveChaos({});
    setRooms((prevRooms) => applyTwinStateToRooms(prevRooms, twinState, {}));
  }, [twinState]);

  return {
    isConnected,
    twinState,
    activeChaos,
    rooms,
    setRooms,
    sendCommand,
    triggerChaos,
    stopChaos,
    resetAllChaos,
  };
}

export const ROOM_ORDER_IDS = [
  'basement_spa',
  'basement_guest',
  'basement_lounge',
  'entrance',
  'living',
  'kitchen',
  'dining',
  'garage',
  'master_bedroom',
  'bathroom',
  'balcony',
  'office',
];

export const getRoomForDeviceId = (deviceId: string | number): string | undefined => {
  const num = typeof deviceId === 'number' ? deviceId : parseInt(String(deviceId), 10);
  if (!isNaN(num) && num >= 1 && num <= 100) {
    const idx = (num - 1) % ROOM_ORDER_IDS.length;
    return ROOM_ORDER_IDS[idx];
  }
  return undefined;
};

const isMatchingRoom = (devRoom?: string, roomId?: string) => {
  if (!devRoom || !roomId) return false;
  const d = devRoom.toLowerCase().trim();
  const r = roomId.toLowerCase().trim();
  if (d === r) return true;
  if ((r === 'master_bath' || r === 'bathroom') && (d === 'bathroom' || d === 'master_bath')) return true;
  if ((r === 'bedroom_master' || r === 'master_bedroom') && (d === 'master_bedroom' || d === 'bedroom_master')) return true;
  if ((r === 'basement_bedroom' || r === 'basement_guest' || r === 'guest') && (d === 'basement_guest' || d === 'basement_bedroom' || d === 'guest')) return true;
  if ((r === 'basement_spa' || r === 'spa') && (d === 'basement_spa' || d === 'spa')) return true;
  if ((r === 'office' || r === 'lounge' || r === 'upper_lounge') && (d === 'office' || d === 'lounge' || d === 'upper_lounge')) return true;
  if ((r === 'dining' || r === 'dining_room') && (d === 'dining' || d === 'dining_room')) return true;
  if ((r === 'living' || r === 'living_room') && (d === 'living' || d === 'living_room')) return true;
  return (r === 'balcony' || r === 'terrace') && (d === 'balcony' || d === 'terrace');
};

// Helper to synchronize Digital Twin state updates from MQTT/WS with Room 3D configs
export function applyTwinStateToRooms(
  currentRooms: Room3DConfig[],
  twinState: HomeTwinState,
  chaosMap?: Record<string, ChaosScenario>
): Room3DConfig[] {
  return currentRooms.map((room) => {
    let updatedTemp = room.telemetry.temperature;
    let updatedHumidity = room.telemetry.humidity;

    const roomChaos =
      chaosMap?.[room.id] ||
      chaosMap?.[room.name.toLowerCase()] ||
      (chaosMap ? Object.entries(chaosMap).find(([k]) => isMatchingRoom(k, room.id))?.[1] : null) ||
      null;

    // Map existing devices and update from twinState
    const updatedDevices: DeviceItem[] = room.telemetry.devices.map((device) => {
      const liveDevice = twinState[device.id];
      if (!liveDevice) return device;

      const isOn =
        typeof liveDevice.value === 'boolean'
          ? liveDevice.value
          : typeof liveDevice.value === 'number'
            ? liveDevice.value > 0
            : liveDevice.value === 'true' || liveDevice.value === 'on';

      let stateDesc = liveDevice.stateDescription || device.stateDescription;
      if (!liveDevice.stateDescription) {
        if (typeof liveDevice.value === 'boolean') {
          if (device.type === 'lights') {
            stateDesc = liveDevice.value ? 'On · Active' : 'Off';
          } else if (device.type === 'climate') {
            stateDesc = liveDevice.value ? 'Active · Target set' : 'Standby / Eco';
          } else if (device.type === 'blinds') {
            stateDesc = liveDevice.value ? 'Open · 100%' : 'Closed';
          } else if (device.type === 'lock') {
            stateDesc = liveDevice.value ? 'Locked · Secure' : 'Unlocked';
          } else {
            stateDesc = liveDevice.value ? 'Active' : 'Standby';
          }
        } else if (typeof liveDevice.value === 'number') {
          stateDesc = `${liveDevice.value}${liveDevice.unit || ''}`;
        }
      }

      return {
        ...device,
        name: liveDevice.name || device.name,
        type: liveDevice.type || device.type,
        room: liveDevice.room || device.room || room.id,
        isOn,
        value: liveDevice.value,
        unit: liveDevice.unit || device.unit,
        powerKw: typeof liveDevice.powerKw === 'number' ? liveDevice.powerKw : device.powerKw,
        stateDescription: stateDesc,
        statusText: liveDevice.statusText || (isOn ? 'Online' : 'Standby'),
        isInteractive: liveDevice.isInteractive ?? device.isInteractive ?? true,
        lastUpdated: liveDevice.lastUpdated || device.lastUpdated,
      };
    });

    // Check for any newly added devices for this room from twinState that aren't in devices list
    for (const [deviceId, liveDev] of Object.entries(twinState)) {
      const mappedRoom = getRoomForDeviceId(deviceId) || getRoomForDeviceId(liveDev.id);
      const isRoomMatch =
        isMatchingRoom(liveDev.room, room.id) ||
        mappedRoom === room.id ||
        liveDev.room?.toLowerCase() === room.name.toLowerCase();

      if (isRoomMatch) {
        const alreadyExists = updatedDevices.some((d) => d.id === deviceId);
        // Exclude dedicated room temperature/humidity sensors from the device toggle list if they are raw sensors
        const isEnvSensor =
          deviceId === `${room.id}_temp` ||
          deviceId === `${room.id}_humidity` ||
          deviceId.endsWith('_temp') ||
          deviceId.endsWith('_humidity') ||
          ((liveDev.type === 'sensor' || liveDev.type === 'temperature' || liveDev.type === 'climate') &&
            !liveDev.isInteractive &&
            (liveDev.unit === '°C' || liveDev.unit === '%'));

        if (!alreadyExists && !isEnvSensor) {
          const isOn =
            typeof liveDev.value === 'boolean'
              ? liveDev.value
              : typeof liveDev.value === 'number'
                ? liveDev.value > 0
                : liveDev.value === 'true' || liveDev.value === 'on';

          updatedDevices.push({
            id: deviceId,
            name: liveDev.name || deviceId,
            type: liveDev.type || 'sensor',
            room: room.id,
            isOn,
            value: liveDev.value,
            unit: liveDev.unit,
            powerKw: liveDev.powerKw,
            stateDescription: liveDev.stateDescription || (isOn ? 'Online' : 'Standby'),
            statusText: liveDev.statusText || (isOn ? 'Online' : 'Standby'),
            isInteractive: liveDev.isInteractive ?? (typeof liveDev.value === 'boolean'),
            lastUpdated: liveDev.lastUpdated,
          });
        }
      }
    }

    // Check for room-level temperature and humidity matching room id or mapped device id
    let roomTempSensorValue: number | undefined;
    let roomHumSensorValue: number | undefined;

    for (const [key, dev] of Object.entries(twinState)) {
      const mappedRoom = getRoomForDeviceId(key) || getRoomForDeviceId(dev.id);
      const isRoomMatch =
        isMatchingRoom(dev.room, room.id) ||
        mappedRoom === room.id ||
        key.startsWith(room.id) ||
        key.startsWith(room.id.replace('basement_', ''));

      if (isRoomMatch) {
        if (typeof dev.value === 'number') {
          if (
            key.includes('temp') ||
            dev.type === 'temperature' ||
            dev.unit === '°C' ||
            (!dev.isInteractive && dev.type === 'climate')
          ) {
            roomTempSensorValue = dev.value;
          }

          if (key.includes('humidity') || (!dev.isInteractive && dev.unit === '%')) {
            roomHumSensorValue = dev.value;
          } else if (dev.unit === '%' && roomHumSensorValue === undefined) {
            roomHumSensorValue = dev.value;
          }
        }
      }
    }

    if (roomTempSensorValue !== undefined) {
      updatedTemp = roomTempSensorValue;
    }
    if (roomHumSensorValue !== undefined) {
      updatedHumidity = roomHumSensorValue;
    }

    // Calculate dynamic power usage based on all active devices
    let calculatedPowerKw = 0;
    for (const d of updatedDevices) {
      if (d.isOn !== false && typeof d.powerKw === 'number') {
        calculatedPowerKw += d.powerKw;
      }
    }

    // Temperature status descriptor
    let tempStatus: string;
    if (updatedTemp >= 35) {
      tempStatus = 'Critical High';
    } else if (updatedTemp > 24) {
      tempStatus = 'Warm';
    } else if (updatedTemp < 18) {
      tempStatus = 'Cool';
    } else {
      tempStatus = room.telemetry.tempStatus || 'Comfortable';
    }

    // Humidity status descriptor
    let humidityStatus: string;
    if (updatedHumidity > 60) {
      humidityStatus = 'Humid';
    } else if (updatedHumidity < 35) {
      humidityStatus = 'Dry';
    } else {
      humidityStatus = room.telemetry.humidityStatus || 'Optimal range';
    }

    const isAnyLightOn = updatedDevices.some((d) => d.type === 'lights' && d.isOn);
    const isAnyHvacOn = updatedDevices.some((d) => d.type === 'climate' && d.isOn);

    return {
      ...room,
      activeChaos: roomChaos,
      telemetry: {
        ...room.telemetry,
        activeChaos: roomChaos,
        temperature: updatedTemp,
        tempStatus,
        humidity: updatedHumidity,
        humidityStatus,
        lightsActive: isAnyLightOn,
        hvacActive: isAnyHvacOn,
        currentDrawKw: parseFloat(calculatedPowerKw.toFixed(2)),
        powerUsage: Math.round(calculatedPowerKw * 1000),
        devices: updatedDevices,
      },
    };
  });
}
