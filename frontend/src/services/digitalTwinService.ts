import type { ActiveChaosMap, ChaosScenario } from '../types/room3d';

export interface TwinDeviceState {
  id: string;
  name: string;
  type: string;
  room: string;
  value: number | boolean | string;
  unit?: string;
  powerKw?: number;
  stateDescription?: string;
  statusText?: string;
  isInteractive?: boolean;
  lastUpdated?: number;
}

export interface HomeTwinState {
  [deviceId: string]: TwinDeviceState;
}

export type ConnectionStateListener = (connected: boolean) => void;
export type StateUpdateListener = (state: HomeTwinState) => void;
export type ChaosUpdateListener = (chaos: ActiveChaosMap) => void;

class DigitalTwinService {
  private ws: WebSocket | null = null;
  private url: string;
  private isConnected: boolean = false;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private stateListeners: Set<StateUpdateListener> = new Set();
  private chaosListeners: Set<ChaosUpdateListener> = new Set();
  private connectionListeners: Set<ConnectionStateListener> = new Set();

  constructor(
    url: string = import.meta.env.VITE_WS_URL ||
      (typeof window !== 'undefined'
        ? `ws://${window.location.hostname}:8080`
        : 'ws://localhost:8080')
  ) {
    this.url = url;
  }

  public connect(): void {
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      return;
    }

    try {
      this.ws = new WebSocket(this.url);

      this.ws.onopen = () => {
        this.isConnected = true;
        this.notifyConnectionListeners(true);
        console.log(`[DigitalTwin] Connected to Digital Twin server at ${this.url}`);
        this.requestState();
      };

      this.ws.onmessage = (event: MessageEvent) => {
        try {
          const message = JSON.parse(event.data);
          if (message.type === 'STATE_UPDATE') {
            if (message.payload) {
              this.notifyStateListeners(message.payload as HomeTwinState);
            }
            if (message.chaos) {
              this.notifyChaosListeners(message.chaos as ActiveChaosMap);
            }
          }
        } catch (err) {
          console.warn('[DigitalTwin] Error parsing message from server:', err);
        }
      };

      this.ws.onclose = () => {
        this.isConnected = false;
        this.notifyConnectionListeners(false);
        this.scheduleReconnect();
      };

      this.ws.onerror = () => {
        this.isConnected = false;
        this.notifyConnectionListeners(false);
        this.ws?.close();
      };
    } catch {
      this.isConnected = false;
      this.notifyConnectionListeners(false);
      this.scheduleReconnect();
    }
  }

  private scheduleReconnect(): void {
    if (this.reconnectTimer) return;
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.connect();
    }, 3000);
  }

  public requestState(): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'GET_STATE' }));
    }
  }

  public sendDeviceCommand(device: Partial<TwinDeviceState> & { id: string }): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(
        JSON.stringify({
          type: 'DEVICE_COMMAND',
          payload: device,
        })
      );
    }
  }

  public sendChaosEvent(
    action: 'start' | 'stop' | 'reset',
    room?: string,
    scenario?: ChaosScenario
  ): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(
        JSON.stringify({
          type: 'CHAOS_EVENT',
          payload: {
            action,
            room,
            scenario,
          },
        })
      );
    }
  }

  public onStateUpdate(listener: StateUpdateListener): () => void {
    this.stateListeners.add(listener);
    return () => this.stateListeners.delete(listener);
  }

  public onChaosUpdate(listener: ChaosUpdateListener): () => void {
    this.chaosListeners.add(listener);
    return () => this.chaosListeners.delete(listener);
  }

  public onConnectionChange(listener: ConnectionStateListener): () => void {
    this.connectionListeners.add(listener);
    listener(this.isConnected);
    return () => this.connectionListeners.delete(listener);
  }

  private notifyStateListeners(state: HomeTwinState): void {
    for (const listener of this.stateListeners) {
      listener(state);
    }
  }

  private notifyChaosListeners(chaos: ActiveChaosMap): void {
    for (const listener of this.chaosListeners) {
      listener(chaos);
    }
  }

  private notifyConnectionListeners(connected: boolean): void {
    for (const listener of this.connectionListeners) {
      listener(connected);
    }
  }

  public disconnect(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.isConnected = false;
    this.notifyConnectionListeners(false);
  }
}

export const digitalTwinService = new DigitalTwinService();
