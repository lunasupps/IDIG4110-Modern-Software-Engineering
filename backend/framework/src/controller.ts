import mqtt, { MqttClient } from 'mqtt';
import { WebSocketServer, WebSocket } from 'ws';
import { DigitalTwinModel } from './model';
import { ChaosEngine } from './chaosEngine';
import { ChaosEventPayload, DeviceState, HomeTwinState, WSMessage } from './types';

export const ROOM_ORDER_IDS = [
  'basement_spa',
  'basement_guest',
  'basement_lounge',
  'entrance',
  'living',
  'kitchen',
  'dining',
  'garage',
  'master_bedroom',
  'bathroom',
  'balcony',
  'office',
];

export const getRoomForDeviceId = (deviceId: string | number): string | undefined => {
  const num = typeof deviceId === 'number' ? deviceId : parseInt(String(deviceId), 10);
  if (!isNaN(num) && num >= 1 && num <= 100) {
    const idx = (num - 1) % ROOM_ORDER_IDS.length;
    return ROOM_ORDER_IDS[idx];
  }
  return undefined;
};

export class DigitalTwinController {
  private model: DigitalTwinModel;
  private wss: WebSocketServer;
  private mqttClient: MqttClient;
  private chaosEngine: ChaosEngine;

  constructor(
    model: DigitalTwinModel,
    port: number = 8080,
    brokerUrl: string = process.env.MQTT_BROKER_URL || 'mqtt://localhost:1883'
  ) {
    this.model = model;
    this.wss = new WebSocketServer({ port });
    console.log(`Controller: Initializing MQTT client connecting to ${brokerUrl}...`);
    this.mqttClient = mqtt.connect(brokerUrl, {
      reconnectPeriod: 2000,
      connectTimeout: 5000,
    });

    this.chaosEngine = new ChaosEngine(
      this.model,
      (topic, msg) => {
        if (this.mqttClient.connected) {
          this.mqttClient.publish(topic, msg, { qos: 1 });
        }
      },
      () => {
        this.broadcastState();
      }
    );

    this.initMqtt();
    this.initWebSockets();
  }

  // --- MQTT INGESTION & COMMAND BUS ---
  private initMqtt(): void {
    this.mqttClient.on('connect', () => {
      console.log('Controller: Connected to MQTT Broker successfully');
      this.mqttClient.subscribe(['home/sensors/#', 'home/telemetry/#', 'home/devices/#', 'home/chaos/#'], (err) => {
        if (err) {
          console.error('Controller: Failed to subscribe to topics:', err);
        } else {
          console.log('Controller: Subscribed to home/sensors/#, home/telemetry/#, home/devices/#, home/chaos/#');
        }
      });
    });

    this.mqttClient.on('error', (err) => {
      console.warn('Controller: MQTT Broker connection error (will retry):', err.message);
    });

    this.mqttClient.on('reconnect', () => {
      console.log('Controller: Reconnecting to MQTT Broker...');
    });

    this.mqttClient.on('message', (topic: string, message: Buffer) => {
      try {
        const raw = message.toString();
        const payload = JSON.parse(raw);
        this.processIncomingMqttMessage(topic, payload);
      } catch (err) {
        console.error('Controller: Error parsing MQTT message on topic', topic, err);
      }
    });
  }

  private processIncomingMqttMessage(topic: string, payload: unknown): void {
    if (!payload || typeof payload !== 'object') return;

    if (topic.startsWith('home/chaos/')) {
      const chaosPayload = payload as ChaosEventPayload;
      if (chaosPayload.action === 'start' && chaosPayload.room && chaosPayload.scenario) {
        this.chaosEngine.startChaos(chaosPayload.room, chaosPayload.scenario);
      } else if (chaosPayload.action === 'stop' && chaosPayload.room) {
        this.chaosEngine.stopChaos(chaosPayload.room);
      } else if (chaosPayload.action === 'reset') {
        this.chaosEngine.resetAllChaos();
      }
      return;
    }

    // Extract device ID from topic if present (e.g. "home/sensors/living_main_light" -> "living_main_light")
    const topicParts = topic.split('/');
    const topicDeviceId = topicParts.length >= 3 ? topicParts.slice(2).join('/') : undefined;

    // Check if payload is a list or map of devices
    if (Array.isArray(payload)) {
      for (const item of payload) {
        this.processSingleTelemetryItem(item, undefined);
      }
    } else {
      this.processSingleTelemetryItem(payload as Record<string, unknown>, topicDeviceId);
    }

    // Notify connected frontend views of the new twin state
    this.broadcastState();
  }

  private processSingleTelemetryItem(
    item: Record<string, unknown>,
    fallbackId?: string
  ): void {
    const rawId = item.id || item.deviceId || item.device_id || fallbackId;
    if (rawId === undefined || rawId === null || rawId === '') return;

    const deviceId = String(rawId);
    const existing = this.model.getDevice(deviceId);

    // Parse value and power
    const value =
      item.value !== undefined
        ? (item.value as number | boolean | string)
        : existing
          ? existing.value
          : true;

    const rawPower = item.powerKw ?? item.power_kw ?? item.powerUsage;
    const powerKw =
      typeof rawPower === 'number'
        ? rawPower
        : existing?.powerKw;

    const kindOrType = String(item.type || item.kind || existing?.type || (typeof value === 'boolean' ? 'sensor' : 'temperature'));
    const isTemp = kindOrType === 'temperature' || kindOrType === 'climate' || kindOrType === 'thermostat';

    const type = isTemp ? 'climate' : (item.type as string) || (item.kind as string) || existing?.type || 'sensor';

    const mappedRoom = getRoomForDeviceId(deviceId);
    const room =
      (item.room as string) ||
      existing?.room ||
      mappedRoom ||
      'general';

    const unit =
      (item.unit as string) ||
      existing?.unit ||
      (isTemp ? '°C' : undefined);

    const stateDescription =
      (item.stateDescription as string) ||
      (item.description as string) ||
      existing?.stateDescription ||
      (typeof value === 'number' && unit ? `${value}${unit}` : typeof value === 'boolean' ? (value ? 'Active' : 'Standby') : undefined);

    const statusText =
      (item.statusText as string) ||
      (item.status as string) ||
      existing?.statusText ||
      (typeof value === 'boolean' ? (value ? 'Active' : 'Standby') : 'Online');

    const name =
      (item.name as string) ||
      existing?.name ||
      (mappedRoom ? `${mappedRoom.replace(/_/g, ' ')} ${isTemp ? 'Temp Sensor' : 'Sensor'}` : `Device ${deviceId}`);

    const isInteractive =
      typeof item.isInteractive === 'boolean'
        ? item.isInteractive
        : existing?.isInteractive ?? (typeof value === 'boolean' && type !== 'sensor' && type !== 'motion' && type !== 'smoke' && type !== 'climate' && !isTemp);

    const deviceState: DeviceState = {
      id: deviceId,
      name,
      type,
      room,
      value,
      unit,
      powerKw,
      stateDescription,
      statusText,
      isInteractive,
      lastUpdated: Date.now(),
    };

    this.model.setDevice(deviceState);
  }

  // --- WEBSOCKET VIEW STREAMING ---
  private initWebSockets(): void {
    this.wss.on('connection', (ws: WebSocket) => {
      // 1. Push initial full state to newly connected View
      this.sendStateToClient(ws, this.model.getState());

      // 2. Listen for messages/commands from View
      ws.on('message', (rawData: string) => {
        try {
          const msg: WSMessage = JSON.parse(rawData);

          switch (msg.type) {
            case 'GET_STATE':
              this.sendStateToClient(ws, this.model.getState());
              break;

            case 'GET_ROOM_STATE':
              if (msg.room) {
                const roomState = this.model.getRoomState(msg.room);
                this.sendStateToClient(ws, roomState);
              }
              break;

            case 'DEVICE_COMMAND':
              if (msg.payload && typeof msg.payload === 'object') {
                const payloadObj = msg.payload as Record<string, unknown>;
                const targetId = String(payloadObj.id || payloadObj.deviceId || '');
                if (targetId) {
                  const existing = this.model.getDevice(targetId);
                  const updatedDevice: DeviceState = {
                    id: targetId,
                    name: (payloadObj.name as string) || existing?.name || targetId,
                    type: (payloadObj.type as string) || existing?.type || 'switch',
                    room: (payloadObj.room as string) || existing?.room || 'general',
                    value: payloadObj.value !== undefined ? (payloadObj.value as number | boolean | string) : true,
                    unit: (payloadObj.unit as string) || existing?.unit,
                    powerKw: typeof payloadObj.powerKw === 'number' ? payloadObj.powerKw : existing?.powerKw,
                    stateDescription: (payloadObj.stateDescription as string) || existing?.stateDescription,
                    statusText: (payloadObj.statusText as string) || existing?.statusText,
                    isInteractive: typeof payloadObj.isInteractive === 'boolean' ? payloadObj.isInteractive : existing?.isInteractive,
                    lastUpdated: Date.now(),
                  };

                  this.model.setDevice(updatedDevice);

                  // Publish command out to MQTT topic
                  if (this.mqttClient.connected) {
                    this.mqttClient.publish(
                      `home/commands/${targetId}`,
                      JSON.stringify(updatedDevice),
                      { qos: 1 }
                    );
                  }

                  // Broadcast update to all views
                  this.broadcastState();
                }
              }
              break;

            case 'TELEMETRY_IN':
              if (msg.payload && typeof msg.payload === 'object') {
                this.processSingleTelemetryItem(msg.payload as Record<string, unknown>);
                this.broadcastState();
              }
              break;

            case 'CHAOS_EVENT':
              if (msg.payload && typeof msg.payload === 'object') {
                const chaosPayload = msg.payload as ChaosEventPayload;
                if (chaosPayload.action === 'start' && chaosPayload.room && chaosPayload.scenario) {
                  this.chaosEngine.startChaos(chaosPayload.room, chaosPayload.scenario);
                } else if (chaosPayload.action === 'stop' && chaosPayload.room) {
                  this.chaosEngine.stopChaos(chaosPayload.room);
                } else if (chaosPayload.action === 'reset') {
                  this.chaosEngine.resetAllChaos();
                }

                // Broadcast on MQTT
                if (this.mqttClient.connected) {
                  this.mqttClient.publish(
                    `home/chaos/${chaosPayload.room || 'all'}`,
                    JSON.stringify(chaosPayload),
                    { qos: 1 }
                  );
                }
              }
              break;
          }
        } catch (err) {
          console.error('Controller: Error processing WebSocket message:', err);
        }
      });
    });
  }

  private sendStateToClient(ws: WebSocket, state: HomeTwinState): void {
    const response: WSMessage = {
      type: 'STATE_UPDATE',
      payload: state,
      chaos: this.chaosEngine.getActiveChaos(),
    };
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(response));
    }
  }

  // Helper to push state changes to all open WebSocket connections
  public broadcastState(): void {
    const message: WSMessage = {
      type: 'STATE_UPDATE',
      payload: this.model.getState(),
      chaos: this.chaosEngine.getActiveChaos(),
    };
    const payload = JSON.stringify(message);

    this.wss.clients.forEach((client: WebSocket) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(payload);
      }
    });
  }

  public getChaosEngine(): ChaosEngine {
    return this.chaosEngine;
  }

  public getModel(): DigitalTwinModel {
    return this.model;
  }

  public getMqttClient(): MqttClient {
    return this.mqttClient;
  }
}