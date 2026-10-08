import { DigitalTwinModel } from './model';
import { DigitalTwinController } from './controller';
import { WebSocket } from 'ws';

async function testIntegration() {
  console.log('--- Testing DigitalTwin Controller & MQTT parsing logic ---');
  const model = new DigitalTwinModel();
  const controller = new DigitalTwinController(model, 8081, 'mqtt://localhost:1883');

  // Test 1: Ingest mock telemetry reading
  const mockTelemetry = {
    id: 'living_temp',
    name: 'Living Room Temp Sensor',
    type: 'climate',
    room: 'living',
    value: 23.4,
    unit: '°C',
    powerKw: 0.12,
  };

  // Directly verify controller message processing
  (controller as any).processIncomingMqttMessage('home/sensors/living_temp', mockTelemetry);

  const updatedDev = model.getDevice('living_temp');
  if (updatedDev && updatedDev.value === 23.4 && updatedDev.powerKw === 0.12) {
    console.log('✓ PASS: MQTT telemetry ingestion and state update');
  } else {
    throw new Error(`FAIL: Unexpected device state: ${JSON.stringify(updatedDev)}`);
  }

  // Test 2: Ingest Go Reading payload format
  const goReading = {
    device_id: 'living_humidity',
    kind: 'sensor',
    value: 52,
    power_kw: 0.05,
    timestamp: new Date().toISOString(),
  };

  (controller as any).processIncomingMqttMessage('home/sensors/living_humidity', goReading);
  const humDev = model.getDevice('living_humidity');
  if (humDev && humDev.value === 52 && humDev.powerKw === 0.05) {
    console.log('✓ PASS: Go Reading payload ingestion and mapping');
  } else {
    throw new Error(`FAIL: Unexpected go reading state: ${JSON.stringify(humDev)}`);
  }

  // Test 3: WebSocket client connection and DEVICE_COMMAND
  await new Promise<void>((resolve, reject) => {
    const ws = new WebSocket('ws://localhost:8081');
    ws.on('open', () => {
      ws.send(JSON.stringify({
        type: 'DEVICE_COMMAND',
        payload: { id: 'spa_jacuzzi', value: false },
      }));
    });

    ws.on('message', (data) => {
      const msg = JSON.parse(data.toString());
      if (msg.type === 'STATE_UPDATE' && msg.payload.spa_jacuzzi && msg.payload.spa_jacuzzi.value === false) {
        console.log('✓ PASS: WebSocket DEVICE_COMMAND correctly updated state & broadcasted');
        ws.close();
        resolve();
      }
    });

    ws.on('error', reject);
    setTimeout(() => reject(new Error('WebSocket timeout')), 4000);
  });

  console.log('All controller integration tests passed successfully!');
  process.exit(0);
}

testIntegration().catch((err) => {
  console.error(err);
  process.exit(1);
});
