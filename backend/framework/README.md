# Smart Home Digital Twin — Backend Framework

This repository contains the Node.js + TypeScript backend framework for the Smart Home Digital Twin architecture. It serves as the central event hub using an Model-View-Controller (MVC) pattern to synchronize real-time home state across Go telemetry simulators, MQTT brokers, REST clients, and WebSocket UI views.

---

## 📋 Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Prerequisites](#prerequisites-install)
3. [Local Setup & Installation](#local-setup--installation)
4. [Project Structure](#project-structure)
5. [Data Models & Types](#data-models)
6. [Testing Tools](#testing-tools)
7. [REST API Endpoints](#rest-api-endpoints)
8. [WebSocket Event API](#websocket-event-api)
9. [MQTT Topics](#mqtt-topics)
10. [Data Persistence Behavior](#data-persistence-behavior)

---

##  🏗️ Architecture Overview

```text
       [ Go Telemetry Generator ]             [ React / Web UI Views ]
                   │                                     │
       (MQTT or WebSocket Stream)               (WebSocket Events)
                   │                                     │
                   ▼                                     ▼
        ┌──────────────────────────────────────────────────┐
        │        TypeScript Backend Controller             │
        │        (src/controller.ts / src/server.ts)       │
        └────────────────────────┬─────────────────────────┘
                                 │
                     (Updates Memory & Persists)
                                 │
                                 ▼
        ┌──────────────────────────────────────────────────┐
        │         Digital Twin State Model                 │
        │      (src/model.ts ──► currentState.json)        │
        └──────────────────────────────────────────────────┘
```

## <a name="prerequisites-install"></a>🛠️ Prerequisites
Before running the backend locally, ensure you have installed:

- Node.js: v18.0.0 or higher

- npm: v9.0.0 or higher

- Docker Desktop: Required to run the local MQTT broker (Mosquitto)

## 🚀 Local Setup & Installation
### Step 1: Navigate to the Framework Folder
Open your command terminal (CMD, PowerShell, or Bash) and navigate to the framework folder:

```bash
cd IDIG4110-Modern-Software-Engineering/backend/framework
```

### Step 2: Install Dependencies

Install runtime and TypeScript development packages:

```bash
npm install
```

### Step 3: Start the Local MQTT Broker (Mosquitto) - Terminal 1

Run the Mosquitto MQTT broker inside Docker on port `1883`:

```bash
docker run -d --name mosquitto -p 1883:1883 eclipse-mosquitto
```

### Step 4: Run the Backend Server - Terminal 2

Start the server in development mode using `tsx`:

```bash
npx tsx src/server.ts
```

**Expected Terminal Output:**

```plaintext
Controller: Connected to MQTT Broker
Model: Initialized state from initialState.json
Digital Twin Backend initialized successfully.
```

## 📁 Project Structure

```plaintext
ProjectA/
└── backend/
    └── framework/
        ├── src/
        │   ├── types.ts          # Shared TypeScript interfaces & types
        │   ├── model.ts          # In-memory twin model & file persistence
        │   ├── controller.ts     # WS/MQTT event handlers & REST logic
        │   ├── server.ts         # Server entry point
        │   └── initialState.json # Default seed devices on server boot
        │   └── currentState.json # Save incoming input and will be generate when first load
        ├── tsconfig.json         # TypeScript compiler configuration
        ├── package.json          # Node dependencies and scripts
        └── .gitignore            # Ignores node_modules and runtime currentState.json
```

## <a name="data-models"></a>📐 Data Models & Types (`src/types.ts`)

 All messages and device states across WebSockets, REST, and MQTT adhere to this TypeScript contract:

```typeScript
export interface DeviceState {
  id: string;
  name: string;
  type: 'sensor' | 'thermostat' | 'light' | 'switch';
  room: string;
  value: number | boolean | string;
  unit?: string;
  lastUpdated: number;
}

export interface HomeTwinState {
  [deviceId: string]: DeviceState;
}

export type WSMessageType = 
  | 'STATE_UPDATE' 
  | 'DEVICE_COMMAND' 
  | 'GET_STATE' 
  | 'GET_ROOM_STATE' 
  | 'TELEMETRY_IN';

export interface WSMessage {
  type: WSMessageType;
  room?: string;
  payload?: HomeTwinState | DeviceState;
}
```

## 🧪 Testing Tools

# You can test all endpoints directly from your terminal using CLI tools without needing a UI build ready:

- **HTTP/REST Testing:** Use `curl` commands in terminal.
- **WebSocket Testing:** Install `wscat` globally and connect to the socket server:

```bash
npm install -g wscat
wscat -c ws://localhost:8080
```
## <a name="rest-api-endpoints"></a>🌐 REST API Endpoints (`http://localhost:8080`)

### Overview Table

| **HTTP Method** | **Endpoint Path** | **Description** | **Request Body Example** |
| --- | --- | --- | --- |
| GET | `/api/state` | Fetch full Digital Twin state across all devices | None |
| GET | `/api/rooms/:room` | Fetch device states filtered by room | None |
| GET | `/api/devices/:id` | Fetch single device state by ID | None |
| POST | `/api/devices` | Add or update device state manually | `{"id":"bedroom_light","name":"Bed Light","type":"light","room":"Bedroom","value":true}` |
| POST | `/api/devices/:id/command` | Send control action to a specific device | `{"value": true}` |


### Command Examples (`curl`)

1. **Get Full State:**

```bash
curl http://localhost:8080/api/state
```
2. **Get Room State:**

```bash
curl http://localhost:8080/api/rooms/Living%20Room
```
3. **Get Single Device State:**

```bash
curl http://localhost:8080/api/devices/living_room_temp
```
4. **Post New Device:**

```bash
curl -X POST http://localhost:8080/api/devices -H "Content-Type: application/json" -d "{\"id\":\"bedroom_light\",\"name\":\"Bed Light\",\"type\":\"light\",\"room\":\"Bedroom\",\"value\":true}"
```
5. **Send Device Command:**

```bash
curl -X POST http://localhost:8080/api/devices/living_room_light/command -H "Content-Type: application/json" -d "{\"value\":true}"
```

## <a name="websocket-event-api"></a>🔌 WebSocket Event API (`ws://localhost:8080`)

WebSockets maintain a single persistent connection. Internal message routing is handled using the JSON `type` field.

### Summary Table of WebSocket Message Types

| **Message Type** | **Direction** | **Sent By** | **Received By** | **Action Performed** |
| --- | --- | --- | --- | --- |
| **`GET_STATE`** | Client &rarr; Server | UI View | Controller | Asks server to send full twin state dictionary. |
| **`GET_ROOM_STATE`** | Client &rarr; Server | UI View | Controller | Asks server to send state filtered by room. |
| **`TELEMETRY_IN`** | Client &rarr; Server | Go Engine / Sensors | Controller | Updates model with sensor readings (**does not** publish to MQTT). |
| **`DEVICE_COMMAND`** | Client &rarr; Server | UI View | Controller | Updates model **AND** publishes command out to MQTT (`home/commands/:id`). |
| **`STATE_UPDATE`** | Server &rarr; Client | Controller | UI Views / Clients | Pushes updated state dictionary to connected views. |

### WebSocket Payload Examples

#### A. Request Full State (`GET_STATE`)

```json
{
  "type": "GET_STATE"
}
```

#### B. Request Room State (`GET_ROOM_STATE`)

```json
{
  "type": "GET_ROOM_STATE",
  "room": "Living Room"
}
```

#### C. Send User Control Command (`DEVICE_COMMAND`)

```json
{
  "type": "DEVICE_COMMAND",
  "payload": {
    "id": "living_room_light",
    "name": "Main Light",
    "type": "light",
    "room": "Living Room",
    "value": true,
    "lastUpdated": 1700000000000
  }
}
```

#### D. Telemetry Ingest Stream (`TELEMETRY_IN`)

```json
{
  "type": "TELEMETRY_IN",
  "payload": {
    "id": "living_room_temp",
    "name": "Living Room Temperature",
    "type": "sensor",
    "room": "Living Room",
    "value": 24.5,
    "unit": "°C",
    "lastUpdated": 1700000000000
  }
}
```

#### E. Server Broadcast Output (`STATE_UPDATE`)

```json
{
  "type": "STATE_UPDATE",
  "payload": {
    "living_room_temp": {
      "id": "living_room_temp",
      "name": "Living Room Temperature",
      "type": "sensor",
      "room": "Living Room",
      "value": 24.5,
      "unit": "°C",
      "lastUpdated": 1700000000000
    },
    "living_room_light": {
      "id": "living_room_light",
      "name": "Main Light",
      "type": "light",
      "room": "Living Room",
      "value": true,
      "lastUpdated": 1700000000000
    }
  }
}
```

## <a name="mqtt-topics"></a>📡 MQTT Topics (`mqtt://localhost:1883`)

### MQTT messaging uses topic routing rather than internal `type` wrappers.

- **Inbound Telemetry Topic:** `home/sensors/:id`

*The controller subscribes to `home/sensors/#` to receive telemetry from hardware/Go engines and update the state.*

```json
{
  "id": "living_room_temp",
  "name": "Living Room Temperature",
  "type": "sensor",
  "room": "Living Room",
  "value": 24.5,
  "unit": "°C"
}
```
- **Outbound Command Topic:** `home/commands/:id`

*The controller publishes to `home/commands/:id` whenever a `DEVICE_COMMAND` is sent by a UI user so physical actuators react.*

### Manual Test Command (Docker MQTT Pub)

```bash
docker exec -it mosquitto mosquitto_pub -t "home/sensors/living_room_temp" -m "{\"id\":\"living_room_temp\",\"name\":\"Living Room Temp\",\"type\":\"sensor\",\"room\":\"Living Room\",\"value\":23.5,\"unit\":\"°C\"}"
```

## 💾 Data Persistence Behavior

1.**`initialState.json`**:

- Contains seed/default devices loaded on server startup.
- Edit this file if you want new default devices present every time the server starts.

2.**`currentState.json`**:

- Auto-generated at runtime when the server boots up.
- Automatically saved and updated live whenever incoming telemetry or commands update device state.
- Excluded in `.gitignore` so temporary runtime logs are not committed to Git.
