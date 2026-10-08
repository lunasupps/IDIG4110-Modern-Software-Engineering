import fs from 'fs';
import path from 'path';
import { DeviceState, HomeTwinState } from './types';

export class DigitalTwinModel {
  private state: HomeTwinState = {};
  private currentStatePath: string;
  private initialStatePath: string;

  constructor() {
    this.initialStatePath = path.join(__dirname, 'initialState.json');
    this.currentStatePath = path.join(__dirname, 'currentState.json');

    this.initRuntimeState();
  }

  // 1. Reset currentState.json on startup using initialState.json or an empty object
  private initRuntimeState(): void {
    try {
      if (fs.existsSync(this.initialStatePath)) {
        const fileData = fs.readFileSync(this.initialStatePath, 'utf-8');
        this.state = JSON.parse(fileData);
        console.log('Model: Initialized state from initialState.json');
      } else {
        this.state = {};
        console.warn('Model: initialState.json not found, starting with empty state.');
      }

      // Reset currentState.json for this new server session
      this.persistCurrentState();
    } catch (err) {
      console.error('Model: Failed to initialize runtime state:', err);
    }
  }

  // Helper method to write active memory state into currentState.json
  private persistCurrentState(): void {
    try {
      fs.writeFileSync(this.currentStatePath, JSON.stringify(this.state, null, 2), 'utf-8');
    } catch (err) {
      console.error('Model: Failed to write to currentState.json:', err);
    }
  }

  // 2. Update memory state AND persist to currentState.json on every incoming payload
  public setDevice(device: DeviceState): void {
    this.state[device.id] = {
      ...device,
      lastUpdated: Date.now()
    };

    this.persistCurrentState();
  }

  // Retrieve the full snapshot of the digital twin
  public getState(): HomeTwinState {
    return { ...this.state }; // Return shallow copy to prevent direct mutation
  }

  // Get a single device state
  public getDevice(id: string): DeviceState | undefined {
    return this.state[id];
  }

  // Get all devices in a specific room
  public getRoomState(roomName: string): HomeTwinState {
    const roomState: HomeTwinState = {};

    for (const [deviceId, device] of Object.entries(this.state)) {
      if (device.room.toLowerCase() === roomName.toLowerCase()) {
        roomState[deviceId] = device;
      }
    }

    return roomState;
  }

}

// Export a singleton instance
export const twinModel = new DigitalTwinModel();