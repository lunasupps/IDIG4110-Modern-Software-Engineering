import mqtt from 'mqtt';

const brokerUrl = process.env.MQTT_BROKER_URL || 'mqtt://localhost:1883';
console.log(`Mock Telemetry: Connecting to Mosquitto MQTT broker at ${brokerUrl}...`);

const client = mqtt.connect(brokerUrl, {
  reconnectPeriod: 2000,
});

const mockDevices = [
  { id: 'living_temp', name: 'Living Room Temp Sensor', type: 'climate', room: 'living', value: 21.8, unit: '°C' },
  { id: 'living_humidity', name: 'Living Room Humidity', type: 'sensor', room: 'living', value: 45, unit: '%' },
  { id: 'living_main_light', name: 'Living Room Main Light', type: 'lights', room: 'living', value: true, powerKw: 0.06 },
  { id: 'kitchen_exhaust', name: 'Kitchen Cooker Hood', type: 'climate', room: 'kitchen', value: true, powerKw: 0.18 },
  { id: 'kitchen_smoke', name: 'Kitchen Smoke Detector', type: 'smoke', room: 'kitchen', value: false },
  { id: 'spa_jacuzzi', name: 'Corner Hydrotherapy Tub', type: 'power', room: 'basement_spa', value: true, powerKw: 1.85 },
  { id: 'spa_lights', name: 'Mood LED downlights', type: 'lights', room: 'basement_spa', value: true, powerKw: 0.04 },
  { id: 'spa_heating', name: 'Underfloor Radiant Heating', type: 'climate', room: 'basement_spa', value: true, powerKw: 0.45 },
  { id: 'entrance_lock', name: 'Smart Deadbolt Keyless', type: 'lock', room: 'entrance', value: true },
  { id: 'garage_door', name: 'Insulated Rollup Door', type: 'blinds', room: 'garage', value: false },
  { id: 'master_bedroom_climate', name: 'Daikin Dual Inverter AC', type: 'climate', room: 'master_bedroom', value: 21.0, unit: '°C' },
];

client.on('connect', () => {
  console.log('Mock Telemetry: Connected to Mosquitto MQTT Broker!');
  console.log('Mock Telemetry: Starting periodic sensor publishing on home/sensors/<device_id>...');

  // Publish all devices initially
  for (const device of mockDevices) {
    const topic = `home/sensors/${device.id}`;
    client.publish(topic, JSON.stringify({
      ...device,
      lastUpdated: Date.now(),
    }), { qos: 1 });
  }

  // Periodic telemetry updates (simulating live fluctuations)
  setInterval(() => {
    // 1. Temperature drift
    const tempOffset = (Math.random() - 0.5) * 0.4;
    const livingTemp = parseFloat((21.8 + tempOffset).toFixed(1));
    client.publish('home/sensors/living_temp', JSON.stringify({
      id: 'living_temp',
      name: 'Living Room Temp Sensor',
      type: 'climate',
      room: 'living',
      value: livingTemp,
      unit: '°C',
      lastUpdated: Date.now(),
    }));

    // 2. Power variation
    const spaPower = parseFloat((1.8 + (Math.random() - 0.5) * 0.2).toFixed(2));
    client.publish('home/sensors/spa_jacuzzi', JSON.stringify({
      id: 'spa_jacuzzi',
      name: 'Corner Hydrotherapy Tub',
      type: 'power',
      room: 'basement_spa',
      value: true,
      powerKw: spaPower,
      lastUpdated: Date.now(),
    }));

    // 3. Humidity oscillation
    const humidity = Math.round(45 + (Math.random() - 0.5) * 4);
    client.publish('home/sensors/living_humidity', JSON.stringify({
      id: 'living_humidity',
      name: 'Living Room Humidity',
      type: 'sensor',
      room: 'living',
      value: humidity,
      unit: '%',
      lastUpdated: Date.now(),
    }));

    console.log(`Mock Telemetry: Published live readings (Temp: ${livingTemp}°C, Spa: ${spaPower}kW, Humidity: ${humidity}%)`);
  }, 3000);
});

client.on('error', (err) => {
  console.warn('Mock Telemetry: Broker connection error (waiting for Mosquitto):', err.message);
});
