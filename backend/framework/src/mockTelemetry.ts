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

  // Subscribe to commands bus to keep mock simulated state in sync with user controls
  client.subscribe('home/commands/#', (err) => {
    if (err) {
      console.error('Mock Telemetry: Failed to subscribe to home/commands/#:', err);
    } else {
      console.log('Mock Telemetry: Subscribed to home/commands/# for bi-directional command sync');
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
    // A. Temperature and Humidity drift in various rooms
    const tempSensors = [
      { id: 'living_temp', base: 21.4, room: 'living', name: 'Living Room Temp Sensor' },
      { id: 'kitchen_temp', base: 21.6, room: 'kitchen', name: 'Kitchen Temp Sensor' },
      { id: 'master_temp', base: 20.0, room: 'master_bedroom', name: 'Master Bedroom Temp' },
      { id: 'spa_temp', base: 23.5, room: 'basement_spa', name: 'Spa Temperature Sensor' },
      { id: 'garage_temp', base: 18.2, room: 'garage', name: 'Garage Temp Sensor' },
      { id: 'balcony_temp', base: 18.0, room: 'balcony', name: 'Terrace Temp Sensor' },
      { id: 'bathroom_temp', base: 23.5, room: 'bathroom', name: 'Master Bath Temp Sensor' },
      { id: 'office_temp', base: 21.0, room: 'office', name: 'Upper Lounge Temp' },
    ];

    for (const sensor of tempSensors) {
      const offset = (Math.random() - 0.5) * 0.4;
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
      { id: 'living_humidity', base: 45, room: 'living', name: 'Living Room Humidity' },
      { id: 'kitchen_humidity', base: 45, room: 'kitchen', name: 'Kitchen Humidity' },
      { id: 'spa_humidity', base: 58, room: 'basement_spa', name: 'Spa Humidity Sensor' },
      { id: 'bathroom_humidity', base: 62, room: 'bathroom', name: 'Master Bath Humidity' },
      { id: 'master_humidity', base: 42, room: 'master_bedroom', name: 'Master Bedroom Humidity' },
      { id: 'balcony_humidity', base: 58, room: 'balcony', name: 'Terrace Humidity' },
    ];

    for (const sensor of humiditySensors) {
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

// 3. Listen for commands to update internal simulation state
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
  }
});

client.on('error', (err) => {
  console.warn('Mock Telemetry: Broker connection error (waiting for Mosquitto):', err.message);
});
