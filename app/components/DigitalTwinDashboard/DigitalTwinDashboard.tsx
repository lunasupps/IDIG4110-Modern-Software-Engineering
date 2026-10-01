import "./DigitalTwinDashboard.css";
import React, { useState, useEffect } from "react";
import { Header } from "../Header";
import { RoomMatrix } from "~/components";
import { SystemRules } from "~/components";
import { SysHotkeys } from "~/components";
import { LiveFloorplanDisplay } from "~/components";
import { ChaosEngineSuite } from "~/components";
import { RealTimeTelemetry } from "~/components";
import { SubArrayStatus } from "~/components";
import { EventConsole } from "~/components";
import type {
  RoomNode,
  FloorLevel,
  SystemRule,
  RoomTelemetry,
  SubArrayMetric,
  EventLogItem,
  HotkeyItem,
  ChaosScenarioItem,
} from "~/types/digital-twin";

export interface DigitalTwinDashboardProps {
  title?: string;
  subtitle?: string;
  connectionStatus?: string;
  isConnected?: boolean;
  renderMode?: string;
  floor?: string | number;
  floors?: FloorLevel[];
  selectedRoomId?: string;
  rooms?: RoomNode[];
  systemRules?: SystemRule[];
  telemetry?: RoomTelemetry;
  subArrayStatus?: SubArrayMetric[];
  eventLogs?: EventLogItem[];
  hotkeys?: HotkeyItem[];
  chaosScenarios?: ChaosScenarioItem[];
  floorplanImageSrc?: string;
  onSelectRoom?: (roomId: string) => void;
  onFloorChange?: (floor: string | number) => void;
  onTogglePower?: (roomId: string) => void;
  onToggleHvac?: (roomId: string) => void;
  onToggleLock?: (roomId: string) => void;
  onToggleRule?: (ruleId: string) => void;
  onTriggerScenario?: (scenarioId: string) => void;
}

export const DEFAULT_FLOORS: FloorLevel[] = [
  { id: -1, name: "SUB-LEVEL -1", imageSrc: "/sims-layer-minus-1.png" },
  { id: 1, name: "GROUND LEVEL 01", imageSrc: "/sims-layer-1.png" },
  { id: 2, name: "UPPER LEVEL 02", imageSrc: "/sims-layer-2.png" },
];

const DEFAULT_ROOMS: RoomNode[] = [
  // Floor -1 (Sub-Level)
  {
    id: "basement_hall",
    name: "Basement Hall",
    floor: -1,
    status: "STANDBY",
    powerActive: true,
    hvacActive: false,
    lockStatus: "LCK",
    highlightCoordinates: { top: "62.3%", left: "50.1%", width: "37%", height: "29.5%" },
  },
  {
    id: "basement_bedroom",
    name: "Basement Bedroom",
    floor: -1,
    status: "ONLINE",
    powerActive: true,
    hvacActive: true,
    lockStatus: "LCK",
    highlightCoordinates: { top: "56.5%", left: "23.5%", width: "26.1%", height: "29.3%" },
  },
  {
    id: "basement_bathroom",
    name: "Basement Bathroom",
    floor: -1,
    status: "LIGHTS OFF",
    powerActive: false,
    hvacActive: false,
    lockStatus: "UNL",
    highlightCoordinates: { top: "38.7%", left: "50.1%", width: "21%", height: "23.2%" },
  },

  // Floor 1 (Ground Level)
  {
    id: "living",
    name: "Living Room",
    floor: 1,
    status: "LIGHTS ON",
    powerActive: true,
    hvacActive: true,
    lockStatus: "LCK",
    highlightCoordinates: { top: "60%", left: "16%", width: "37.7%", height: "26.5%" },
  },
  {
    id: "kitchen",
    name: "Kitchen",
    floor: 1,
    status: "LIGHTS ON",
    powerActive: true,
    hvacActive: true,
    lockStatus: "LCK",
    highlightCoordinates: { top: "12.1%", left: "54.3%", width: "28%", height: "26.1%" },
  },
  {
    id: "dining",
    name: "Dining Room",
    floor: 1,
    status: "LIGHTS ON",
    powerActive: true,
    hvacActive: true,
    lockStatus: "LCK",
    highlightCoordinates: { top: "38.7%", left: "54.3%", width: "32.7%", height: "53.4%" },
  },
  {
    id: "entrance",
    name: "Entrance",
    floor: 1,
    status: "LIGHTS ON",
    powerActive: true,
    hvacActive: true,
    lockStatus: "LCK",
    highlightCoordinates: { top: "38.7%", left: "40%", width: "13.8%", height: "21.2%" },
  },
  {
    id: "garage",
    name: "Garage",
    floor: 1,
    status: "LIGHTS ON",
    powerActive: true,
    hvacActive: true,
    lockStatus: "UNL",
    highlightCoordinates: { top: "28.1%", left: "16.1%", width: "23.3%", height: "26%" },
  },

  // Floor 2 (Upper Level)
  {
    id: "master_bedroom",
    name: "Master Bedroom",
    floor: 2,
    status: "LIGHTS ON",
    powerActive: true,
    hvacActive: true,
    lockStatus: "LCK",
    highlightCoordinates: { top: "58.3%", left: "18%", width: "35.8%", height: "28.9%" },
  },
  {
    id: "bathroom",
    name: "Ensuite Bathroom",
    floor: 2,
    status: "IDLE",
    powerActive: true,
    hvacActive: true,
    lockStatus: "LCK",
    highlightCoordinates: { top: "40.8%", left: "23.1%", width: "30.6%", height: "17.1%" },
  },
  {
    id: "hangout",
    name: "Hangout",
    floor: 2,
    status: "LIGHTS OFF",
    powerActive: false,
    hvacActive: false,
    lockStatus: "UNL",
    highlightCoordinates: { top: "35.1%", left: "54.1%", width: "30.8%", height: "52%" },
  },
];

const DEFAULT_RULES: SystemRule[] = [
  {
    id: "night-watch",
    name: "Night Watch Routine",
    trigger: "Trigger: 22:00",
    active: true,
  },
  {
    id: "hvac-guard",
    name: "HVAC Climate Guard",
    trigger: "Trigger: Dynamic",
    active: true,
  },
  {
    id: "solar-battery",
    name: "Solar Battery Offset",
    trigger: "Trigger: Sunlight",
    active: false,
  },
];

const DEFAULT_HOTKEYS: HotkeyItem[] = [
  { key: "ESC", label: "Exit and go back" },
  { key: "V", label: "Change display view" },
  { key: "F / PgUp / PgDn", label: "Switch floor level" },
  { key: "Space", label: "Pause all events" },
];

const DEFAULT_SCENARIOS: ChaosScenarioItem[] = [
  { id: "fire", name: "Fire Hazard", icon: "fire", active: false },
  { id: "lockdown", name: "Lockdown Protocol", icon: "lock", active: true },
  { id: "surge", name: "Power Surge", icon: "bolt", active: false },
  { id: "hazard", name: "Bio/Gas Hazard", icon: "biohazard", active: false },
  { id: "security", name: "Security Check", icon: "shield", active: false },
];

const DEFAULT_TELEMETRY: RoomTelemetry = {
  powerDraw: { label: "Power Draw", value: "2.41", unit: "kW" },
  airQuality: { label: "Air Quality", value: "98.2", unit: "%" },
  hvacState: { label: "HVAC State", value: "71.5", unit: "°F" },
  occupants: { label: "Occupants", value: "02", unit: "x" },
};

const DEFAULT_SUB_ARRAY: SubArrayMetric[] = [
  { id: "water", label: "Main Water Inflow", value: "34.5", unit: "PSI" },
  { id: "gen", label: "Backup Gen Capacity", value: "98.4", unit: "%" },
  { id: "solar", label: "Solar Cell Efficiency", value: "18.2", unit: "%" },
];

const DEFAULT_EVENTS: EventLogItem[] = [
  {
    id: "1",
    timestamp: "22:14:15",
    category: "LOCKS",
    message: "Front Gate set to lock override by auto.",
    severity: "locks",
  },
  {
    id: "2",
    timestamp: "22:12:02",
    category: "HVAC",
    message: "Kitchen temperature threshold (24C) h",
    severity: "hvac",
  },
  {
    id: "3",
    timestamp: "22:11:34",
    category: "SENSORS",
    message: "Motion detected on External Yard node",
    severity: "sensors",
  },
  {
    id: "4",
    timestamp: "22:08:44",
    category: "POWER",
    message: "Main solar charging array cycle idle",
    severity: "power",
  },
];

const STORAGE_KEY_FLOOR = "smarthome_active_floor";

export function DigitalTwinDashboard({
  title = "Smarthome Digital Twin",
  subtitle = "IDIG4110 Modern Software Engineering",
  connectionStatus = "API Not Connected",
  isConnected = false,
  renderMode = "TOP-DOWN",
  floor: controlledFloor,
  floors = DEFAULT_FLOORS,
  selectedRoomId: controlledSelectedRoomId,
  rooms = DEFAULT_ROOMS,
  systemRules: initialRules = DEFAULT_RULES,
  telemetry = DEFAULT_TELEMETRY,
  subArrayStatus = DEFAULT_SUB_ARRAY,
  eventLogs = DEFAULT_EVENTS,
  hotkeys = DEFAULT_HOTKEYS,
  chaosScenarios = DEFAULT_SCENARIOS,
  floorplanImageSrc,
  onSelectRoom,
  onFloorChange,
  onTogglePower,
  onToggleHvac,
  onToggleLock,
  onToggleRule,
  onTriggerScenario,
}: DigitalTwinDashboardProps) {
  // Local state for interactive fallback demo when no external controller is provided
  const [internalFloor, setInternalFloor] = useState<string | number>(controlledFloor ?? 1);
  const [internalSelectedRoomId, setInternalSelectedRoomId] = useState<string>("kitchen");
  const [rulesState, setRulesState] = useState<SystemRule[]>(initialRules);
  const [roomsState, setRoomsState] = useState<RoomNode[]>(rooms);
  const [activeScenario, setActiveScenario] = useState<string>("lockdown");

  const currentFloor = controlledFloor !== undefined ? controlledFloor : internalFloor;
  const currentFloors = floors || DEFAULT_FLOORS;
  const currentSelectedRoomId = controlledSelectedRoomId ?? internalSelectedRoomId;
  const currentRooms = rooms || roomsState;
  const currentSelectedRoom =
    currentRooms.find((r) => r.id.toLowerCase() === currentSelectedRoomId.toLowerCase()) ||
    currentRooms[0];

  // Restore last selected floor from localStorage on initial client mount
  useEffect(() => {
    if (typeof window === "undefined" || controlledFloor !== undefined) return;
    try {
      const savedFloor = localStorage.getItem(STORAGE_KEY_FLOOR);
      if (savedFloor !== null) {
        const parsedFloor = isNaN(Number(savedFloor)) ? savedFloor : Number(savedFloor);
        const isValidFloor = currentFloors.some((f) => String(f.id) === String(parsedFloor));
        if (isValidFloor) {
          setInternalFloor(parsedFloor);
          // Sync default selected room if current room is not on the restored floor
          const roomsOnFloor = currentRooms.filter(
            (r) => r.floor === undefined || String(r.floor) === String(parsedFloor)
          );
          if (roomsOnFloor.length > 0) {
            const isCurrentOnFloor = roomsOnFloor.some(
              (r) => r.id.toLowerCase() === currentSelectedRoomId.toLowerCase()
            );
            if (!isCurrentOnFloor) {
              setInternalSelectedRoomId(roomsOnFloor[0].id);
            }
          }
        }
      }
    } catch {
      // Ignore localStorage access restrictions if any
    }
  }, []);

  const handleFloorChange = (newFloor: string | number) => {
    setInternalFloor(newFloor);
    try {
      localStorage.setItem(STORAGE_KEY_FLOOR, String(newFloor));
    } catch {
      // Ignore localStorage access restrictions if any
    }
    onFloorChange?.(newFloor);

    // If current room is not on the new floor, select first available room on that floor
    const roomsOnNewFloor = currentRooms.filter(
      (r) => r.floor === undefined || String(r.floor) === String(newFloor)
    );
    if (roomsOnNewFloor.length > 0) {
      const isCurrentOnNewFloor = roomsOnNewFloor.some(
        (r) => r.id.toLowerCase() === currentSelectedRoomId.toLowerCase()
      );
      if (!isCurrentOnNewFloor) {
        setInternalSelectedRoomId(roomsOnNewFloor[0].id);
        onSelectRoom?.(roomsOnNewFloor[0].id);
      }
    }
  };

  const handleSelectRoom = (roomId: string) => {
    setInternalSelectedRoomId(roomId);
    onSelectRoom?.(roomId);

    // If selected room belongs to a different floor, update floor automatically
    const targetRoom = currentRooms.find((r) => r.id.toLowerCase() === roomId.toLowerCase());
    if (
      targetRoom &&
      targetRoom.floor !== undefined &&
      String(targetRoom.floor) !== String(currentFloor)
    ) {
      setInternalFloor(targetRoom.floor);
      try {
        localStorage.setItem(STORAGE_KEY_FLOOR, String(targetRoom.floor));
      } catch {
        // Ignore localStorage access restrictions if any
      }
      onFloorChange?.(targetRoom.floor);
    }
  };

  // Global keybindings for level/floor switching (F, PgUp/PgDn, ArrowUp/ArrowDn, direct numbers)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement;
      if (
        activeEl &&
        (activeEl.tagName === "INPUT" ||
          activeEl.tagName === "TEXTAREA" ||
          activeEl.tagName === "SELECT" ||
          (activeEl as HTMLElement).isContentEditable)
      ) {
        return;
      }

      const currentIndex = currentFloors.findIndex(
        (f) => String(f.id) === String(currentFloor)
      );

      if (e.key === "PageUp" || e.key === "ArrowUp" || e.key === "]") {
        e.preventDefault();
        if (currentIndex < currentFloors.length - 1) {
          handleFloorChange(currentFloors[currentIndex + 1].id);
        }
      } else if (e.key === "PageDown" || e.key === "ArrowDown" || e.key === "[") {
        e.preventDefault();
        if (currentIndex > 0) {
          handleFloorChange(currentFloors[currentIndex - 1].id);
        }
      } else if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        const nextIdx = e.shiftKey
          ? (currentIndex - 1 + currentFloors.length) % currentFloors.length
          : (currentIndex + 1) % currentFloors.length;
        handleFloorChange(currentFloors[nextIdx].id);
      } else if (e.key === "1") {
        const f1 = currentFloors.find((f) => String(f.id) === "1");
        if (f1) handleFloorChange(f1.id);
      } else if (e.key === "2") {
        const f2 = currentFloors.find((f) => String(f.id) === "2");
        if (f2) handleFloorChange(f2.id);
      } else if (e.key === "-" || e.key === "0" || e.key.toLowerCase() === "b") {
        const fMinus1 = currentFloors.find((f) => String(f.id) === "-1");
        if (fMinus1) handleFloorChange(fMinus1.id);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [currentFloor, currentFloors, currentRooms, currentSelectedRoomId]);

  const handleTogglePower = (roomId: string) => {
    setRoomsState((prev) =>
      prev.map((r) => (r.id === roomId ? { ...r, powerActive: !r.powerActive } : r))
    );
    onTogglePower?.(roomId);
  };

  const handleToggleHvac = (roomId: string) => {
    setRoomsState((prev) =>
      prev.map((r) => (r.id === roomId ? { ...r, hvacActive: !r.hvacActive } : r))
    );
    onToggleHvac?.(roomId);
  };

  const handleToggleLock = (roomId: string) => {
    setRoomsState((prev) =>
      prev.map((r) =>
        r.id === roomId
          ? { ...r, lockStatus: r.lockStatus === "UNL" ? "LCK" : "UNL" }
          : r
      )
    );
    onToggleLock?.(roomId);
  };

  const handleToggleRule = (ruleId: string) => {
    setRulesState((prev) =>
      prev.map((rule) =>
        rule.id === ruleId ? { ...rule, active: !rule.active } : rule
      )
    );
    onToggleRule?.(ruleId);
  };

  const handleTriggerScenario = (scenarioId: string) => {
    setActiveScenario(scenarioId);
    onTriggerScenario?.(scenarioId);
  };

  return (
    <div className="dashboard-root">
      {/* Top Header Bar */}
      <Header
        title={title}
        subtitle={subtitle}
        connectionStatus={connectionStatus}
        isConnected={isConnected}
      />

      {/* Main 3-Column Dashboard Body */}
      <main className="dashboard-main">
        {/* Left Column: Room Matrix, System Rules, Sys Hotkeys */}
        <section className="dashboard-col-left">
          <div className="dashboard-col-left-top">
            <RoomMatrix
              rooms={currentRooms}
              floor={currentFloor}
              selectedRoomId={currentSelectedRoomId}
              onSelectRoom={handleSelectRoom}
              onTogglePower={handleTogglePower}
              onToggleHvac={handleToggleHvac}
              onToggleLock={handleToggleLock}
            />

            <SystemRules
              rules={rulesState}
              onToggleRule={handleToggleRule}
            />
          </div>

          <SysHotkeys hotkeys={hotkeys} />
        </section>

        {/* Center Column: Live Floorplan Display & Chaos Engine Suite */}
        <section className="dashboard-col-center">
          <div className="dashboard-floorplan-wrapper">
            <LiveFloorplanDisplay
              imageSrc={floorplanImageSrc}
              renderMode={renderMode}
              floor={currentFloor}
              floors={currentFloors}
              selectedRoomName={currentSelectedRoom?.name || "KITCHEN"}
              selectedRoom={currentSelectedRoom}
              rooms={currentRooms}
              onSelectRoom={handleSelectRoom}
              onFloorChange={handleFloorChange}
            />
          </div>

          <ChaosEngineSuite
            scenarios={chaosScenarios}
            activeScenarioId={activeScenario}
            onTriggerScenario={handleTriggerScenario}
          />
        </section>

        {/* Right Column: Telemetry, Sub-Array Status, Event Console */}
        <section className="dashboard-col-right">
          <RealTimeTelemetry telemetry={telemetry} />
          <SubArrayStatus metrics={subArrayStatus} />
          <EventConsole events={eventLogs} />
        </section>
      </main>
    </div>
  );
}
