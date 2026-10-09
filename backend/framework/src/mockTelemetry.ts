import fs from 'fs';
import path from 'path';
import mqtt from 'mqtt';
import { DeviceState } from './types';

const brokerUrl = process.env.MQTT_BROKER_URL || 'mqtt://localhost:1883';
console.log(`Mock Telemetry: Connecting to Mosquitto MQTT broker at ${brokerUrl}...`);

const client = mqtt.connect(brokerUrl, {
  reconnectPeriod: 2000,
});

// Load devices catalog from initialState.json
const initialStatePath = path.join(__dirname, 'initialState.json');
let devicesMap: Record<string, DeviceState> = {};
const activeChaosRooms: Set<string> = new Set();

const normalizeRoom = (room: string): string => {
  const r = room.toLowerCase().trim();
  if (r === 'master_bath' || r === 'bathroom') return 'bathroom';
  if (r === 'bedroom_master' || r === 'master_bedroom') return 'master_bedroom';
  if (r === 'basement_bedroom' || r === 'basement_guest' || r === 'guest') return 'basement_guest';
  if (r === 'basement_spa' || r === 'spa') return 'basement_spa';
  if (r === 'balcony' || r === 'terrace') return 'balcony';
  if (r === 'office' || r === 'lounge') return 'office';
  return r;
};

try {
  if (fs.existsSync(initialStatePath)) {
    const rawData = fs.readFileSync(initialStatePath, 'utf-8');
    devicesMap = JSON.parse(rawData);
    console.log(`Mock Telemetry: Loaded ${Object.keys(devicesMap).length} devices from initialState.json`);
  }
} catch (err) {
  console.warn('Mock Telemetry: Could not load initialState.json, using defaults.', err);
}

client.on('connect', () => {
  console.log('Mock Telemetry: Connected to Mosquitto MQTT Broker!');
  console.log('Mock Telemetry: Starting periodic sensor publishing on home/sensors/<device_id>...');

  // Subscribe to commands and chaos bus
  client.subscribe(['home/commands/#', 'home/chaos/#'], (err) => {
    if (err) {
      console.error('Mock Telemetry: Failed to subscribe to topics:', err);
    } else {
      console.log('Mock Telemetry: Subscribed to home/commands/# and home/chaos/#');
    }
  });

  // 1. Publish all initial devices
  for (const [id, device] of Object.entries(devicesMap)) {
    const topic = `home/sensors/${id}`;
    client.publish(
      topic,
      JSON.stringify({
        ...device,
        lastUpdated: Date.now(),
      }),
      { qos: 1 }
    );
  }

  // 2. Periodic telemetry updates (simulating dynamic live fluctuations across rooms)
  setInterval(() => {
    // A. Temperature and Humidity drift across all 12 rooms
    const tempSensors = [
      { id: 'spa_temp', base: 23.5, room: 'basement_spa', name: 'Spa Temperature Sensor' },
      { id: 'guest_temp', base: 21.0, room: 'basement_guest', name: 'Guest Suite Temp Sensor' },
      { id: 'basement_temp', base: 20.8, room: 'basement_lounge', name: 'Basement Lounge Temp' },
      { id: 'entrance_temp', base: 19.5, room: 'entrance', name: 'Entrance Hall Temp' },
      { id: 'living_temp', base: 21.4, room: 'living', name: 'Living Room Temp Sensor' },
      { id: 'kitchen_temp', base: 21.6, room: 'kitchen', name: 'Kitchen Temp Sensor' },
      { id: 'dining_temp', base: 21.2, room: 'dining', name: 'Dining Room Temp Sensor' },
      { id: 'garage_temp', base: 18.2, room: 'garage', name: 'Garage Temp Sensor' },
      { id: 'master_temp', base: 20.0, room: 'master_bedroom', name: 'Master Bedroom Temp' },
      { id: 'bathroom_temp', base: 23.5, room: 'bathroom', name: 'Master Bath Temp Sensor' },
      { id: 'balcony_temp', base: 18.0, room: 'balcony', name: 'Terrace Temp Sensor' },
      { id: 'office_temp', base: 21.0, room: 'office', name: 'Upper Lounge Temp' },
    ];

    for (const sensor of tempSensors) {
      if (activeChaosRooms.has(normalizeRoom(sensor.room))) {
        continue;
      }
      const offset = (Math.random() - 0.5) * 0.6;
      const currentTemp = parseFloat((sensor.base + offset).toFixed(1));
      const payload: DeviceState = {
        id: sensor.id,
        name: sensor.name,
        type: 'climate',
        room: sensor.room,
        value: currentTemp,
        unit: '°C',
        stateDescription: `${currentTemp}°C`,
        isInteractive: false,
        lastUpdated: Date.now(),
      };
      devicesMap[sensor.id] = payload;
      client.publish(`home/sensors/${sensor.id}`, JSON.stringify(payload));
    }

    const humiditySensors = [
      { id: 'spa_humidity', base: 58, room: 'basement_spa', name: 'Spa Humidity Sensor' },
      { id: 'guest_humidity', base: 46, room: 'basement_guest', name: 'Guest Suite Humidity' },
      { id: 'basement_humidity', base: 48, room: 'basement_lounge', name: 'Basement Lounge Humidity' },
      { id: 'entrance_humidity', base: 42, room: 'entrance', name: 'Entrance Humidity' },
      { id: 'living_humidity', base: 45, room: 'living', name: 'Living Room Humidity' },
      { id: 'kitchen_humidity', base: 45, room: 'kitchen', name: 'Kitchen Humidity' },
      { id: 'dining_humidity', base: 44, room: 'dining', name: 'Dining Room Humidity' },
      { id: 'garage_humidity', base: 50, room: 'garage', name: 'Garage Humidity' },
      { id: 'master_humidity', base: 42, room: 'master_bedroom', name: 'Master Bedroom Humidity' },
      { id: 'bathroom_humidity', base: 62, room: 'bathroom', name: 'Master Bath Humidity' },
      { id: 'balcony_humidity', base: 58, room: 'balcony', name: 'Terrace Humidity' },
      { id: 'office_humidity', base: 41, room: 'office', name: 'Upper Lounge Humidity' },
    ];

    for (const sensor of humiditySensors) {
      if (activeChaosRooms.has(normalizeRoom(sensor.room))) {
        continue;
      }
      const humOffset = Math.round((Math.random() - 0.5) * 4);
      const currentHum = Math.max(30, Math.min(85, sensor.base + humOffset));
      const payload: DeviceState = {
        id: sensor.id,
        name: sensor.name,
        type: 'sensor',
        room: sensor.room,
        value: currentHum,
        unit: '%',
        stateDescription: `${currentHum}%`,
        isInteractive: false,
        lastUpdated: Date.now(),
      };
      devicesMap[sensor.id] = payload;
      client.publish(`home/sensors/${sensor.id}`, JSON.stringify(payload));
    }

    // B. Power load fluctuations for active appliances
    if (devicesMap['spa_jacuzzi'] && devicesMap['spa_jacuzzi'].value !== false) {
      const spaPower = parseFloat((1.85 + (Math.random() - 0.5) * 0.15).toFixed(2));
      devicesMap['spa_jacuzzi'].powerKw = spaPower;
      client.publish('home/sensors/spa_jacuzzi', JSON.stringify({
        ...devicesMap['spa_jacuzzi'],
        powerKw: spaPower,
        lastUpdated: Date.now(),
      }));
    }

    if (devicesMap['garage_ev'] && devicesMap['garage_ev'].value !== false) {
      const evPower = parseFloat((7.42 + (Math.random() - 0.5) * 0.25).toFixed(2));
      devicesMap['garage_ev'].powerKw = evPower;
      client.publish('home/sensors/garage_ev', JSON.stringify({
        ...devicesMap['garage_ev'],
        powerKw: evPower,
        lastUpdated: Date.now(),
      }));
    }

    if (devicesMap['kitchen_hood'] && devicesMap['kitchen_hood'].value !== false) {
      const hoodPower = parseFloat((0.18 + (Math.random() - 0.5) * 0.03).toFixed(2));
      devicesMap['kitchen_hood'].powerKw = hoodPower;
      client.publish('home/sensors/kitchen_hood', JSON.stringify({
        ...devicesMap['kitchen_hood'],
        powerKw: hoodPower,
        lastUpdated: Date.now(),
      }));
    }
  }, 2500);
});

// 3. Listen for commands and chaos to update internal simulation state
client.on('message', (topic, message) => {
  if (topic.startsWith('home/commands/')) {
    try {
      const cmdDevice: Partial<DeviceState> & { id?: string } = JSON.parse(message.toString());
      const deviceId = cmdDevice.id || topic.split('/')[2];
      if (deviceId && devicesMap[deviceId]) {
        devicesMap[deviceId] = {
          ...devicesMap[deviceId],
          ...cmdDevice,
          id: deviceId,
          lastUpdated: Date.now(),
        };
        console.log(`Mock Telemetry: Acknowledged command for ${deviceId} -> value: ${cmdDevice.value}`);
      }
    } catch (err) {
      console.warn('Mock Telemetry: Error parsing command message:', err);
    }
  } else if (topic.startsWith('home/chaos/')) {
    try {
      const payload = JSON.parse(message.toString());
      if (payload.action === 'start' && payload.room) {
        activeChaosRooms.add(normalizeRoom(payload.room));
      } else if (payload.action === 'stop' && payload.room) {
        activeChaosRooms.delete(normalizeRoom(payload.room));
      } else if (payload.action === 'reset') {
        activeChaosRooms.clear();
      }
    } catch (err) {
      console.warn('Mock Telemetry: Error parsing chaos message:', err);
    }
  }
});

client.on('error', (err) => {
  console.warn('Mock Telemetry: Broker connection error (waiting for Mosquitto):', err.message);
});
