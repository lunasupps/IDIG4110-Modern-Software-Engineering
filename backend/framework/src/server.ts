import { twinModel } from './model';
import { DigitalTwinController } from './controller';

// Initialize the Controller by injecting the Model
const controller = new DigitalTwinController(twinModel, 8080, 'mqtt://localhost:1883');

console.log('Digital Twin Backend initialized successfully.');