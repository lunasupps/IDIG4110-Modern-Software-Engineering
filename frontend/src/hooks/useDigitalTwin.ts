import { useEffect, useState, useCallback } from 'react';
import {
  digitalTwinService,
  type HomeTwinState,
  type TwinDeviceState,
} from '../services/digitalTwinService';
import type { Room3DConfig, DeviceItem } from '../types/room3d';

export function useDigitalTwin(initialRooms: Room3DConfig[]) {
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [twinState, setTwinState] = useState<HomeTwinState>({});
  const [rooms, setRooms] = useState<Room3DConfig[]>(initialRooms);

  useEffect(() => {
    digitalTwinService.connect();

    const unsubConn = digitalTwinService.onConnectionChange((connected) => {
      setIsConnected(connected);
    });

    const unsubState = digitalTwinService.onStateUpdate((newState) => {
      setTwinState(newState);
      setRooms((prevRooms) => applyTwinStateToRooms(prevRooms, newState));
    });

    return () => {
      unsubConn();
      unsubState();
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
        setRooms((prevRooms) => applyTwinStateToRooms(prevRooms, updatedTwin));
        return updatedTwin;
      });
    },
    []
  );

  return {
    isConnected,
    twinState,
    rooms,
    setRooms,
    sendCommand,
  };
}

const isMatchingRoom = (devRoom?: string, roomId?: string) => {
  if (!devRoom || !roomId) return false;
  const d = devRoom.toLowerCase();
  const r = roomId.toLowerCase();
  if (d === r) return true;
  if ((r === 'master_bath' || r === 'bathroom') && (d === 'bathroom' || d === 'master_bath')) return true;
  if ((r === 'bedroom_master' || r === 'master_bedroom') && (d === 'master_bedroom' || d === 'bedroom_master')) return true;
  if ((r === 'basement_bedroom' || r === 'basement_guest') && (d === 'basement_guest' || d === 'basement_bedroom')) return true;
  return (r === 'balcony' || r === 'terrace') && (d === 'balcony' || d === 'terrace');
};

// Helper to synchronize Digital Twin state updates from MQTT/WS with Room 3D configs
export function applyTwinStateToRooms(
  currentRooms: Room3DConfig[],
  twinState: HomeTwinState
): Room3DConfig[] {
  return currentRooms.map((room) => {
    let updatedTemp = room.telemetry.temperature;
    let updatedHumidity = room.telemetry.humidity;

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
      if (isMatchingRoom(liveDev.room, room.id) || liveDev.room?.toLowerCase() === room.name.toLowerCase()) {
        const alreadyExists = updatedDevices.some((d) => d.id === deviceId);
        // Exclude dedicated room temperature/humidity sensors from the device toggle list if they are raw sensors
        const isEnvSensor =
          deviceId === `${room.id}_temp` ||
          deviceId === `${room.id}_humidity` ||
          (liveDev.type === 'sensor' && !liveDev.isInteractive && (liveDev.unit === '°C' || liveDev.unit === '%'));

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

    // Check for room-level temperature and humidity matching room id
    for (const [key, dev] of Object.entries(twinState)) {
      if (isMatchingRoom(dev.room, room.id) || key.startsWith(room.id)) {
        if (typeof dev.value === 'number') {
          if (dev.type === 'climate' || dev.unit === '°C' || key.includes('temp')) {
            updatedTemp = dev.value;
          } else if (dev.unit === '%' || key.includes('humidity')) {
            updatedHumidity = dev.value;
          }
        }
      }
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
      telemetry: {
        ...room.telemetry,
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
