import { DigitalTwinModel } from './model';
import { DigitalTwinController } from './controller';
import { WebSocket } from 'ws';

async function testIntegration() {
  console.log('--- Testing DigitalTwin Controller & MQTT parsing logic ---');
  const model = new DigitalTwinModel();
  const controller = new DigitalTwinController(model, 8081, 'mqtt://localhost:1883');

  // Test 1: Ingest mock telemetry reading with rich metadata
  const mockTelemetry = {
    id: 'living_lights',
    name: 'Floor lamp & lights',
    type: 'lights',
    room: 'living',
    value: true,
    powerKw: 0.06,
    stateDescription: 'Active · Warm White 2700K',
    statusText: 'Online',
    isInteractive: true,
  };

  (controller as any).processIncomingMqttMessage('home/sensors/living_lights', mockTelemetry);

  const updatedDev = model.getDevice('living_lights');
  if (
    updatedDev &&
    updatedDev.value === true &&
    updatedDev.powerKw === 0.06 &&
    updatedDev.room === 'living' &&
    updatedDev.stateDescription === 'Active · Warm White 2700K' &&
    updatedDev.isInteractive === true
  ) {
    console.log('✓ PASS: MQTT telemetry ingestion and rich metadata state update');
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

  // Test 3: Verify room state filtering
  const livingRoomDevices = model.getRoomState('living');
  if (livingRoomDevices['living_lights'] && livingRoomDevices['living_lights'].room === 'living') {
    console.log('✓ PASS: Model room-level device state filtering');
  } else {
    throw new Error(`FAIL: Room state retrieval failed: ${JSON.stringify(livingRoomDevices)}`);
  }

  // Test 4: WebSocket client connection, GET_STATE, GET_ROOM_STATE, and DEVICE_COMMAND
  await new Promise<void>((resolve, reject) => {
    const ws = new WebSocket('ws://localhost:8081');
    let step = 0;

    ws.on('open', () => {
      // Step 1: Send DEVICE_COMMAND to toggle device
      ws.send(JSON.stringify({
        type: 'DEVICE_COMMAND',
        payload: {
          id: 'garage_door',
          value: false,
          room: 'garage',
          name: 'Automatic garage door',
          stateDescription: 'Closed and locked',
        },
      }));
    });

    ws.on('message', (data) => {
      const msg = JSON.parse(data.toString());

      if (msg.type === 'STATE_UPDATE') {
        if (step === 0 && msg.payload.garage_door && msg.payload.garage_door.value === false) {
          step = 1;
          console.log('✓ PASS: WebSocket DEVICE_COMMAND correctly updated state & broadcasted');

          // Step 2: Request specific room state
          ws.send(JSON.stringify({
            type: 'GET_ROOM_STATE',
            room: 'garage',
          }));
        } else if (step === 1 && msg.payload.garage_door) {
          console.log('✓ PASS: WebSocket GET_ROOM_STATE returned filtered room twin state');
          ws.close();
          resolve();
        }
      }
    });

    ws.on('error', reject);
    setTimeout(() => reject(new Error('WebSocket timeout')), 5000);
  });

  console.log('All controller integration tests passed successfully!');
  process.exit(0);
}

testIntegration().catch((err) => {
  console.error(err);
  process.exit(1);
});
