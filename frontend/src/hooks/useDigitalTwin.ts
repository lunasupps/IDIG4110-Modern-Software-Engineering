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
      // Send over WebSocket -> Controller -> Mosquitto MQTT
      digitalTwinService.sendDeviceCommand({
        id: deviceId,
        value,
        ...extra,
      });

      // Optimistically update local rooms state
      setRooms((prevRooms) =>
        prevRooms.map((room) => {
          const hasDevice = room.telemetry.devices.some((d) => d.id === deviceId);
          if (!hasDevice) return room;

          const updatedDevices: DeviceItem[] = room.telemetry.devices.map((device) => {
            if (device.id !== deviceId) return device;

            const nextIsOn = typeof value === 'boolean' ? value : device.isOn;
            let nextDesc = device.stateDescription;

            if (typeof value === 'boolean') {
              if (device.type === 'lights') {
                nextDesc = value ? 'On · Brightness 70%' : 'Off';
              } else if (device.type === 'climate') {
                nextDesc = value ? 'Heating · Target 22°C' : 'Standby / Eco';
              } else if (device.type === 'blinds') {
                nextDesc = value ? 'Open · 100%' : '60% open · Auto off';
              } else if (device.type === 'lock') {
                nextDesc = value ? 'Locked · Secure' : 'Unlocked';
              } else {
                nextDesc = value ? 'Active' : 'Standby';
              }
            }

            return {
              ...device,
              isOn: nextIsOn,
              value: typeof value === 'number' || typeof value === 'string' ? value : device.value,
              stateDescription: nextDesc,
            };
          });

          const isAnyLightOn = updatedDevices.some((d) => d.type === 'lights' && d.isOn);
          const isAnyHvacOn = updatedDevices.some((d) => d.type === 'climate' && d.isOn);
          const deltaPower = (isAnyLightOn ? 60 : 0) + (isAnyHvacOn ? 250 : 0) + 110;

          return {
            ...room,
            telemetry: {
              ...room.telemetry,
              lightsActive: isAnyLightOn,
              hvacActive: isAnyHvacOn,
              powerUsage: deltaPower,
              currentDrawKw: deltaPower / 1000,
              devices: updatedDevices,
            },
          };
        })
      );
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

// Helper to synchronize Digital Twin state updates from MQTT/WS with Room 3D configs
export function applyTwinStateToRooms(
  currentRooms: Room3DConfig[],
  twinState: HomeTwinState
): Room3DConfig[] {
  return currentRooms.map((room) => {
    let updatedTemp = room.telemetry.temperature;
    let updatedHumidity = room.telemetry.humidity;
    let updatedPowerKw = room.telemetry.currentDrawKw;

    const updatedDevices: DeviceItem[] = room.telemetry.devices.map((device) => {
      const liveDevice = twinState[device.id];
      if (!liveDevice) return device;

      const isOn =
        typeof liveDevice.value === 'boolean'
          ? liveDevice.value
          : typeof liveDevice.value === 'number'
            ? liveDevice.value > 0
            : liveDevice.value === 'true' || liveDevice.value === 'on';

      let stateDesc = device.stateDescription;
      if (typeof liveDevice.value === 'boolean') {
        stateDesc = liveDevice.value ? 'Active · Online' : 'Standby / Off';
      } else if (typeof liveDevice.value === 'number') {
        stateDesc = `${liveDevice.value}${liveDevice.unit || ''}`;
      }

      return {
        ...device,
        isOn,
        value: liveDevice.value,
        stateDescription: stateDesc,
        statusText: isOn ? 'Online' : 'Standby',
      };
    });

    // Check for room-level sensors matching room id (e.g. "living_temp", "living_humidity")
    for (const [key, dev] of Object.entries(twinState)) {
      if (dev.room === room.id || key.startsWith(room.id)) {
        if (typeof dev.value === 'number') {
          if (dev.type === 'climate' || dev.unit === '°C' || key.includes('temp')) {
            updatedTemp = dev.value;
          } else if (dev.unit === '%' || key.includes('humidity')) {
            updatedHumidity = dev.value;
          }
        }
        if (dev.powerKw !== undefined && typeof dev.powerKw === 'number') {
          updatedPowerKw = dev.powerKw;
        }
      }
    }

    const isAnyLightOn = updatedDevices.some((d) => d.type === 'lights' && d.isOn);
    const isAnyHvacOn = updatedDevices.some((d) => d.type === 'climate' && d.isOn);

    return {
      ...room,
      telemetry: {
        ...room.telemetry,
        temperature: updatedTemp,
        humidity: updatedHumidity,
        lightsActive: isAnyLightOn,
        hvacActive: isAnyHvacOn,
        currentDrawKw: updatedPowerKw,
        powerUsage: Math.round(updatedPowerKw * 1000),
        devices: updatedDevices,
      },
    };
  });
}
