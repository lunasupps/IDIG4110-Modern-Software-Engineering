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

  // Test 2b: Ingest Go numeric device_id telemetry reading from Go backend
  const goNumericReading = {
    device_id: 5,
    kind: 'temperature',
    value: 22.8,
    power_kw: 0.95,
    timestamp: new Date().toISOString(),
  };

  (controller as any).processIncomingMqttMessage('home/sensors/5', goNumericReading);
  const numDev = model.getDevice('5');
  if (numDev && numDev.value === 22.8 && numDev.room === 'living' && numDev.unit === '°C' && numDev.powerKw === 0.95) {
    console.log('✓ PASS: Go numeric device ID telemetry mapped correctly to room (living)');
  } else {
    throw new Error(`FAIL: Unexpected numeric go reading state: ${JSON.stringify(numDev)}`);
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

  // Test 5: Chaos Engine Fire Simulation & Temp Ramping
  console.log('--- Testing Chaos Engine Fire Simulation & Temperature Escalation ---');
  const chaosEngine = controller.getChaosEngine();
  const initialTemp = model.getDevice('living_temp')?.value as number || 21.4;

  chaosEngine.startChaos('living', 'fire');

  const inChaos = chaosEngine.isRoomInChaos('living');
  const activeChaos = chaosEngine.getActiveChaos();
  const livingSmoke = model.getDevice('living_smoke');
  const fireTemp = model.getDevice('living_temp')?.value as number;

  if (inChaos && activeChaos['living']?.scenario === 'fire' && livingSmoke?.value === true && fireTemp > initialTemp) {
    console.log(`✓ PASS: Chaos Engine startChaos triggered fire in living room (temp rose from ${initialTemp}°C to ${fireTemp}°C, smoke detector in ALARM)`);
  } else {
    throw new Error(`FAIL: Chaos fire failed: inChaos=${inChaos}, smoke=${JSON.stringify(livingSmoke)}, fireTemp=${fireTemp}`);
  }

  // Stop chaos and verify restoration
  chaosEngine.stopChaos('living');
  const restoredChaos = chaosEngine.isRoomInChaos('living');
  const restoredTemp = model.getDevice('living_temp')?.value as number;
  const restoredSmoke = model.getDevice('living_smoke')?.value;

  if (!restoredChaos && restoredSmoke === false && restoredTemp === 21.4) {
    console.log('✓ PASS: Chaos Engine stopChaos cleared fire and restored nominal telemetry');
  } else {
    throw new Error(`FAIL: Chaos stop failed: inChaos=${restoredChaos}, smoke=${restoredSmoke}, temp=${restoredTemp}`);
  }

  console.log('All controller integration tests passed successfully!');
  process.exit(0);
}

testIntegration().catch((err) => {
  console.error(err);
  process.exit(1);
});
