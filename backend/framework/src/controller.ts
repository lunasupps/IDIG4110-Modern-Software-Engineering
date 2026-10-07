import mqtt, { MqttClient } from 'mqtt';
import { WebSocketServer, WebSocket } from 'ws';
import { DigitalTwinModel } from './model';
import { DeviceState, HomeTwinState, WSMessage } from './types';

export class DigitalTwinController {
  private model: DigitalTwinModel;
  private wss: WebSocketServer;
  private mqttClient: MqttClient;

  constructor(model: DigitalTwinModel, port: number = 8080, brokerUrl: string = 'mqtt://localhost:1883') {
    this.model = model;
    this.wss = new WebSocketServer({ port });
    this.mqttClient = mqtt.connect(brokerUrl);

    this.initMqtt();
    this.initWebSockets();
  }

  // --- MQTT INGESTION ---
  private initMqtt(): void {
    this.mqttClient.on('connect', () => {
      console.log('Controller: Connected to MQTT Broker');
      this.mqttClient.subscribe('home/sensors/#');
    });

    this.mqttClient.on('message', (topic: string, message: Buffer) => {
      try {
        const payload: DeviceState = JSON.parse(message.toString());
        
        // 1. Update Model
        this.model.setDevice(payload);

        // 2. Notify Views
        this.broadcastState();
      } catch (err) {
        console.error('Controller: Error parsing MQTT telemetry:', err);
      }
    });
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
              // Send full current twin state
              this.sendStateToClient(ws, this.model.getState());
              break;

            case 'GET_ROOM_STATE':
              // Send state filtered by specific room
              if (msg.room) {
                const roomState = this.model.getRoomState(msg.room);
                this.sendStateToClient(ws, roomState);
              }
              break;

            case 'DEVICE_COMMAND':
              // Update state, publish command out to MQTT, and broadcast update to all views
              if (msg.payload) {
                const device = msg.payload as DeviceState;
                this.model.setDevice(device);
                this.mqttClient.publish(`home/commands/${device.id}`, JSON.stringify(device));
                this.broadcastState();
              }
              break;

              //Handle incoming telemetry stream directly from WebSocket clients (e.g. Go simulation)
              case 'TELEMETRY_IN':
                if (msg.payload) {
                  const device = msg.payload as DeviceState;
                  this.model.setDevice(device);
                  // Broadcast new telemetry snapshot to all connected views
                  this.broadcastState();
                }
                break;
                
          }
        } catch (err) {
          console.error('Controller: Error processing WebSocket command:', err);
        }
      });
    });
  }

  private sendStateToClient(ws: WebSocket, state: HomeTwinState): void {
    const response: WSMessage = {
      type: 'STATE_UPDATE',
      payload: state
    };
    ws.send(JSON.stringify(response));
  }

  // Helper to push state changes to all open WebSocket connections
  private broadcastState(): void {
    const message: WSMessage = {
      type: 'STATE_UPDATE',
      payload: this.model.getState()
    };
    const payload = JSON.stringify(message);

    this.wss.clients.forEach((client: WebSocket) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(payload);
      }
    });
  }
}