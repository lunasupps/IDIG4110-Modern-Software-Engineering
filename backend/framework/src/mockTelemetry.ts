/**
 * Mock Telemetry in TypeScript (/framework) is deprecated and disabled.
 * All mock telemetry data is created and streamed from the Go backend in /backend/telemetry
 * over Mosquitto MQTT (home/sensors/<device_id>).
 */
console.log('Mock Telemetry (/framework): In-framework mock data generation is disabled.');
console.log('Mock Telemetry (/framework): All mock telemetry streams directly from /backend/telemetry via MQTT.');
