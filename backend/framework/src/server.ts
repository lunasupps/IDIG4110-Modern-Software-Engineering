import { twinModel } from './model';
import { DigitalTwinController } from './controller';

const PORT = Number(process.env.WS_PORT || process.env.PORT || 8080);
const MQTT_BROKER = process.env.MQTT_BROKER_URL || 'mqtt://localhost:1883';

// Initialize the Controller by injecting the Model
export const controller = new DigitalTwinController(twinModel, PORT, MQTT_BROKER);

console.log(`Digital Twin Backend WebSocket running on ws://localhost:${PORT}`);
console.log(`Digital Twin listening for MQTT telemetry on ${MQTT_BROKER}`);