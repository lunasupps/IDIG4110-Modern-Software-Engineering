import { DigitalTwinModel } from './model';
import { ActiveChaosEvent, ChaosScenario, DeviceState } from './types';

export class ChaosEngine {
  private model: DigitalTwinModel;
  private activeChaos: Map<string, ActiveChaosEvent> = new Map();
  private intervalTimer: NodeJS.Timeout | null = null;
  private onStateChange?: () => void;
  private mqttPublisher?: (topic: string, message: string) => void;

  constructor(
    model: DigitalTwinModel,
    mqttPublisher?: (topic: string, message: string) => void,
    onStateChange?: () => void
  ) {
    this.model = model;
    this.mqttPublisher = mqttPublisher;
    this.onStateChange = onStateChange;
  }

  public setMqttPublisher(publisher: (topic: string, message: string) => void): void {
    this.mqttPublisher = publisher;
  }

  public setOnStateChange(callback: () => void): void {
    this.onStateChange = callback;
  }

  // Normalize room name aliases
  public normalizeRoom(room: string): string {
    const r = room.toLowerCase().trim();
    if (r === 'master_bath' || r === 'bathroom') return 'bathroom';
    if (r === 'bedroom_master' || r === 'master_bedroom') return 'master_bedroom';
    if (r === 'basement_bedroom' || r === 'basement_guest' || r === 'guest') return 'basement_guest';
    if (r === 'basement_spa' || r === 'spa') return 'basement_spa';
    if (r === 'balcony' || r === 'terrace') return 'balcony';
    if (r === 'office' || r === 'lounge') return 'office';
    return r;
  }

  // Get active chaos dictionary
  public getActiveChaos(): Record<string, ActiveChaosEvent> {
    const result: Record<string, ActiveChaosEvent> = {};
    for (const [room, event] of this.activeChaos.entries()) {
      result[room] = { ...event };
    }
    return result;
  }

  public isRoomInChaos(room: string): boolean {
    return this.activeChaos.has(this.normalizeRoom(room));
  }

  public getRoomChaos(room: string): ChaosScenario | null {
    const event = this.activeChaos.get(this.normalizeRoom(room));
    return event ? event.scenario : null;
  }

  // Start chaos scenario in a room
  public startChaos(room: string, scenario: NonNullable<ChaosScenario>): void {
    const normalizedRoom = this.normalizeRoom(room);
    console.log(`ChaosEngine: Starting [${scenario}] in room [${normalizedRoom}]`);

    // Get current room temp if available
    let currentTemp = 21.4;
    let currentHumidity = 45;

    const allDevices = this.model.getState();
    for (const [id, dev] of Object.entries(allDevices)) {
      if (
        this.normalizeRoom(dev.room) === normalizedRoom ||
        id.startsWith(normalizedRoom)
      ) {
        if (dev.unit === '°C' || id.includes('temp')) {
          if (typeof dev.value === 'number') currentTemp = dev.value;
        } else if (dev.unit === '%' || id.includes('humidity')) {
          if (typeof dev.value === 'number') currentHumidity = dev.value;
        }
      }
    }

    const event: ActiveChaosEvent = {
      room: normalizedRoom,
      scenario,
      startedAt: Date.now(),
      currentTemp,
      currentHumidity,
      step: 0,
    };

    this.activeChaos.set(normalizedRoom, event);

    // Apply immediate initial shock
    this.tickRoom(event);

    // Ensure loop is running
    this.ensureLoopRunning();

    this.notifyChanges();
  }

  // Stop chaos scenario in a room and restore normal values
  public stopChaos(room: string): void {
    const normalizedRoom = this.normalizeRoom(room);
    if (!this.activeChaos.has(normalizedRoom)) return;

    const event = this.activeChaos.get(normalizedRoom)!;
    console.log(`ChaosEngine: Stopping [${event.scenario}] in room [${normalizedRoom}], restoring nominal telemetry.`);

    this.activeChaos.delete(normalizedRoom);

    // Restore nominal room state
    this.restoreRoomNominal(normalizedRoom);

    if (this.activeChaos.size === 0 && this.intervalTimer) {
      clearInterval(this.intervalTimer);
      this.intervalTimer = null;
    }

    this.notifyChanges();
  }

  // Reset all active chaos events
  public resetAllChaos(): void {
    console.log('ChaosEngine: Resetting all active chaos events across the home.');
    const rooms = Array.from(this.activeChaos.keys());
    this.activeChaos.clear();

    if (this.intervalTimer) {
      clearInterval(this.intervalTimer);
      this.intervalTimer = null;
    }

    for (const room of rooms) {
      this.restoreRoomNominal(room);
    }

    this.notifyChanges();
  }

  private ensureLoopRunning(): void {
    if (this.intervalTimer) return;
    this.intervalTimer = setInterval(() => {
      this.tick();
    }, 1000);
  }

  // Periodic tick for all active events
  private tick(): void {
    if (this.activeChaos.size === 0) {
      if (this.intervalTimer) {
        clearInterval(this.intervalTimer);
        this.intervalTimer = null;
      }
      return;
    }

    for (const event of this.activeChaos.values()) {
      this.tickRoom(event);
    }

    this.notifyChanges();
  }

  private tickRoom(event: ActiveChaosEvent): void {
    event.step = (event.step || 0) + 1;
    const room = event.room;
    const allDevices = this.model.getState();

    switch (event.scenario) {
      case 'fire': {
        // Temperature ramps up dynamically by 4.5°C - 7.5°C per second up to 110°C
        const tempDelta = 4.5 + Math.random() * 3.0;
        event.currentTemp = Math.min(115, (event.currentTemp || 21.4) + tempDelta);
        // Humidity drops towards 12%
        event.currentHumidity = Math.max(12, (event.currentHumidity || 45) - 4);

        const curTemp = parseFloat(event.currentTemp.toFixed(1));
        const curHum = Math.round(event.currentHumidity);

        // Update room temp sensor
        let foundTempSensor = false;
        let foundHumSensor = false;

        for (const [id, dev] of Object.entries(allDevices)) {
          if (
            this.normalizeRoom(dev.room) === room ||
            id.startsWith(room) ||
            id.startsWith(this.getPrefixForRoom(room))
          ) {
            // Temperature sensor
            if (dev.unit === '°C' || dev.type === 'climate' || id.includes('temp')) {
              foundTempSensor = true;
              const updatedTemp: DeviceState = {
                ...dev,
                value: curTemp,
                unit: '°C',
                stateDescription: `${curTemp}°C · CRITICAL FIRE HEAT`,
                statusText: 'CRITICAL',
                lastUpdated: Date.now(),
              };
              this.model.setDevice(updatedTemp);
              this.publishMqtt(`home/sensors/${id}`, updatedTemp);
            }

            // Humidity sensor
            if (dev.unit === '%' || id.includes('humidity')) {
              foundHumSensor = true;
              const updatedHum: DeviceState = {
                ...dev,
                value: curHum,
                unit: '%',
                stateDescription: `${curHum}% · Low (Fire Desiccation)`,
                statusText: 'Warning',
                lastUpdated: Date.now(),
              };
              this.model.setDevice(updatedHum);
              this.publishMqtt(`home/sensors/${id}`, updatedHum);
            }

            // Smoke / Fire detector
            if (dev.type === 'smoke' || id.includes('smoke')) {
              const updatedSmoke: DeviceState = {
                ...dev,
                value: true,
                statusText: 'ALARM',
                stateDescription: 'SMOKE ALARM ACTIVE · Evacuate Immediately',
                lastUpdated: Date.now(),
              };
              this.model.setDevice(updatedSmoke);
              this.publishMqtt(`home/sensors/${id}`, updatedSmoke);
            }

            // Thermostat / Climate units shut off for protection
            if (dev.type === 'climate' && dev.isInteractive) {
              const updatedClimate: DeviceState = {
                ...dev,
                value: false,
                statusText: 'OVERHEAT',
                stateDescription: 'Emergency Thermal Shutdown',
                lastUpdated: Date.now(),
              };
              this.model.setDevice(updatedClimate);
              this.publishMqtt(`home/sensors/${id}`, updatedClimate);
            }
          }
        }

        // If no dedicated temp sensor existed, synthesize one
        if (!foundTempSensor) {
          const fallbackTempId = `${room}_temp`;
          const synthTemp: DeviceState = {
            id: fallbackTempId,
            name: `${room} Temperature Sensor`,
            type: 'climate',
            room,
            value: curTemp,
            unit: '°C',
            stateDescription: `${curTemp}°C · CRITICAL FIRE HEAT`,
            statusText: 'CRITICAL',
            isInteractive: false,
            lastUpdated: Date.now(),
          };
          this.model.setDevice(synthTemp);
          this.publishMqtt(`home/sensors/${fallbackTempId}`, synthTemp);
        }

        if (!foundHumSensor) {
          const fallbackHumId = `${room}_humidity`;
          const synthHum: DeviceState = {
            id: fallbackHumId,
            name: `${room} Humidity Sensor`,
            type: 'sensor',
            room,
            value: curHum,
            unit: '%',
            stateDescription: `${curHum}%`,
            statusText: 'Warning',
            isInteractive: false,
            lastUpdated: Date.now(),
          };
          this.model.setDevice(synthHum);
          this.publishMqtt(`home/sensors/${fallbackHumId}`, synthHum);
        }
        break;
      }

      case 'breakIn': {
        // Intrusion scenario: motion sensors trip, locks report breach, lights activate
        for (const [id, dev] of Object.entries(allDevices)) {
          if (
            this.normalizeRoom(dev.room) === room ||
            id.startsWith(room) ||
            id.startsWith(this.getPrefixForRoom(room))
          ) {
            if (dev.type === 'motion' || id.includes('motion') || id.includes('sensor')) {
              const updatedMotion: DeviceState = {
                ...dev,
                value: true,
                statusText: 'ALARM',
                stateDescription: 'INTRUSION DETECTED · Unauthorized Motion',
                lastUpdated: Date.now(),
              };
              this.model.setDevice(updatedMotion);
              this.publishMqtt(`home/sensors/${id}`, updatedMotion);
            }

            if (dev.type === 'lock' || id.includes('lock') || id.includes('door')) {
              const updatedLock: DeviceState = {
                ...dev,
                value: false,
                statusText: 'BREACH',
                stateDescription: 'PERIMETER TAMPER DETECTED · Alarm Active',
                lastUpdated: Date.now(),
              };
              this.model.setDevice(updatedLock);
              this.publishMqtt(`home/sensors/${id}`, updatedLock);
            }
          }
        }
        break;
      }

      case 'powerOutage': {
        // Power outage: all appliances, lights, and HVAC are turned off, power drops to 0
        for (const [id, dev] of Object.entries(allDevices)) {
          if (
            this.normalizeRoom(dev.room) === room ||
            id.startsWith(room) ||
            id.startsWith(this.getPrefixForRoom(room))
          ) {
            if (dev.type === 'lights' || dev.type === 'climate' || dev.type === 'power' || dev.isInteractive) {
              const offlineDev: DeviceState = {
                ...dev,
                value: false,
                powerKw: 0,
                statusText: 'Offline',
                stateDescription: 'Grid Disconnected · Blackout',
                lastUpdated: Date.now(),
              };
              this.model.setDevice(offlineDev);
              this.publishMqtt(`home/sensors/${id}`, offlineDev);
            }
          }
        }
        break;
      }

      case 'gasLeak': {
        // Gas leak: smoke/hazard sensors alarm, exhaust fans run max
        for (const [id, dev] of Object.entries(allDevices)) {
          if (
            this.normalizeRoom(dev.room) === room ||
            id.startsWith(room) ||
            id.startsWith(this.getPrefixForRoom(room))
          ) {
            if (dev.type === 'smoke' || id.includes('smoke')) {
              const updatedSmoke: DeviceState = {
                ...dev,
                value: true,
                statusText: 'HAZARD',
                stateDescription: 'COMBUSTIBLE GAS DETECTED · Dangerous PPM',
                lastUpdated: Date.now(),
              };
              this.model.setDevice(updatedSmoke);
              this.publishMqtt(`home/sensors/${id}`, updatedSmoke);
            }

            if (id.includes('hood') || id.includes('fan') || dev.name.toLowerCase().includes('hood')) {
              const updatedVent: DeviceState = {
                ...dev,
                value: true,
                powerKw: 0.35,
                statusText: 'EMERGENCY',
                stateDescription: 'Emergency Purge Ventilation Active',
                lastUpdated: Date.now(),
              };
              this.model.setDevice(updatedVent);
              this.publishMqtt(`home/sensors/${id}`, updatedVent);
            }
          }
        }
        break;
      }
    }
  }

  // Restore room nominal values on extinguish/clear
  private restoreRoomNominal(room: string): void {
    const nominalTemp = this.getNominalTemp(room);
    const nominalHumidity = this.getNominalHumidity(room);
    const allDevices = this.model.getState();

    for (const [id, dev] of Object.entries(allDevices)) {
      if (
        this.normalizeRoom(dev.room) === room ||
        id.startsWith(room) ||
        id.startsWith(this.getPrefixForRoom(room))
      ) {
        if (!dev.isInteractive && (dev.unit === '°C' || id.includes('temp'))) {
          const restoredTemp: DeviceState = {
            ...dev,
            value: nominalTemp,
            unit: '°C',
            stateDescription: `${nominalTemp}°C`,
            statusText: 'Optimal',
            lastUpdated: Date.now(),
          };
          this.model.setDevice(restoredTemp);
          this.publishMqtt(`home/sensors/${id}`, restoredTemp);
        }

        if (dev.isInteractive && dev.type === 'climate') {
          const restoredClimate: DeviceState = {
            ...dev,
            value: true,
            statusText: 'Online',
            stateDescription: `Active · Target ${nominalTemp}°C`,
            lastUpdated: Date.now(),
          };
          this.model.setDevice(restoredClimate);
          this.publishMqtt(`home/sensors/${id}`, restoredClimate);
        }

        if (!dev.isInteractive && (dev.unit === '%' || id.includes('humidity'))) {
          const restoredHum: DeviceState = {
            ...dev,
            value: nominalHumidity,
            unit: '%',
            stateDescription: `${nominalHumidity}%`,
            statusText: 'Optimal',
            lastUpdated: Date.now(),
          };
          this.model.setDevice(restoredHum);
          this.publishMqtt(`home/sensors/${id}`, restoredHum);
        }

        if (dev.type === 'smoke' || id.includes('smoke')) {
          const restoredSmoke: DeviceState = {
            ...dev,
            value: false,
            statusText: 'Online',
            stateDescription: 'Air clear · Battery 99%',
            lastUpdated: Date.now(),
          };
          this.model.setDevice(restoredSmoke);
          this.publishMqtt(`home/sensors/${id}`, restoredSmoke);
        }

        if (dev.type === 'motion' || id.includes('motion')) {
          const restoredMotion: DeviceState = {
            ...dev,
            value: false,
            statusText: 'Active',
            stateDescription: 'Clear',
            lastUpdated: Date.now(),
          };
          this.model.setDevice(restoredMotion);
          this.publishMqtt(`home/sensors/${id}`, restoredMotion);
        }

        if (dev.type === 'lock' || id.includes('lock')) {
          const restoredLock: DeviceState = {
            ...dev,
            value: true,
            statusText: 'Secure',
            stateDescription: 'Locked · Secure',
            lastUpdated: Date.now(),
          };
          this.model.setDevice(restoredLock);
          this.publishMqtt(`home/sensors/${id}`, restoredLock);
        }

        if (dev.type === 'lights') {
          const restoredLight: DeviceState = {
            ...dev,
            value: true,
            statusText: 'Online',
            stateDescription: 'On · Active',
            lastUpdated: Date.now(),
          };
          this.model.setDevice(restoredLight);
          this.publishMqtt(`home/sensors/${id}`, restoredLight);
        }
      }
    }
  }

  private getNominalTemp(room: string): number {
    switch (this.normalizeRoom(room)) {
      case 'basement_spa':
        return 23.5;
      case 'basement_guest':
        return 21.0;
      case 'basement_lounge':
        return 20.8;
      case 'entrance':
        return 19.5;
      case 'living':
        return 21.4;
      case 'kitchen':
        return 21.6;
      case 'dining':
        return 21.2;
      case 'garage':
        return 18.2;
      case 'master_bedroom':
        return 20.0;
      case 'bathroom':
        return 23.5;
      case 'balcony':
        return 18.0;
      case 'office':
        return 21.0;
      default:
        return 21.4;
    }
  }

  private getNominalHumidity(room: string): number {
    switch (this.normalizeRoom(room)) {
      case 'basement_spa':
        return 58;
      case 'basement_guest':
        return 46;
      case 'basement_lounge':
        return 48;
      case 'entrance':
        return 42;
      case 'living':
        return 45;
      case 'kitchen':
        return 45;
      case 'dining':
        return 44;
      case 'garage':
        return 50;
      case 'master_bedroom':
        return 42;
      case 'bathroom':
        return 62;
      case 'balcony':
        return 58;
      case 'office':
        return 41;
      default:
        return 45;
    }
  }

  private getPrefixForRoom(room: string): string {
    switch (room) {
      case 'basement_spa':
        return 'spa';
      case 'basement_guest':
      case 'basement_bedroom':
        return 'guest';
      case 'bathroom':
        return 'bath';
      case 'master_bedroom':
        return 'master';
      case 'office':
        return 'lounge';
      default:
        return room;
    }
  }

  private publishMqtt(topic: string, data: DeviceState): void {
    if (this.mqttPublisher) {
      this.mqttPublisher(topic, JSON.stringify(data));
    }
  }

  private notifyChanges(): void {
    if (this.onStateChange) {
      this.onStateChange();
    }
  }
}
