import { useState, useRef } from 'react';
import type { FC } from 'react';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { Maximize2, Minimize2, PanelRightOpen } from 'lucide-react';
import { ROOMS } from './config/houseLayout';
import type { Room3DConfig, ChaosScenario } from './types/room3d';
import { TopNavbar } from './components/layout/TopNavbar/TopNavbar';
import { LeftSidebar, type NavigationTab } from './components/layout/LeftSidebar/LeftSidebar';
import { FloorSelector } from './components/panels/FloorSelector/FloorSelector';
import { ChaosSimulation } from './components/panels/ChaosSimulation/ChaosSimulation';
import { ViewportControls } from './components/panels/ViewportControls/ViewportControls';
import { RoomInsights } from './components/panels/RoomInsights/RoomInsights';
import { SmartHomeCanvas } from './components/canvas/SmartHomeCanvas/SmartHomeCanvas';

export const App: FC = () => {
  const [activeTab, setActiveTab] = useState<NavigationTab>('home');
  const [activeFloor, setActiveFloor] = useState<number | 'all'>(1);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>('living');
  const [roomsData, setRoomsData] = useState<Room3DConfig[]>(ROOMS);
  const [activeScenario, setActiveScenario] = useState<ChaosScenario>(null);
  const [insightsOpen, setInsightsOpen] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const controlsRef = useRef<OrbitControlsImpl>(null);

  const selectedRoom = roomsData.find((r) => r.id === selectedRoomId) || null;

  // Handle room selection
  const handleSelectRoom = (roomId: string) => {
    setSelectedRoomId((prev) => (prev === roomId ? null : roomId));
    if (!insightsOpen) {
      setInsightsOpen(true);
    }
  };

  // Handle interactive device toggling in room telemetry
  const handleToggleDevice = (roomId: string, deviceId: string) => {
    setRoomsData((prevRooms) =>
      prevRooms.map((room) => {
        if (room.id !== roomId) return room;

        const updatedDevices = room.telemetry.devices.map((device) => {
          if (device.id !== deviceId) return device;

          const nextIsOn = !device.isOn;
          let nextStateDescription = device.stateDescription;

          if (device.type === 'lights') {
            nextStateDescription = nextIsOn ? 'On · Brightness 70%' : 'Off';
          } else if (device.type === 'climate') {
            nextStateDescription = nextIsOn ? 'Heating · Target 22°C' : 'Standby / Eco';
          } else if (device.type === 'blinds') {
            nextStateDescription = nextIsOn ? 'Open · 100%' : '60% open · Auto off';
          }

          return {
            ...device,
            isOn: nextIsOn,
            stateDescription: nextStateDescription,
          };
        });

        // Recalculate power draw and telemetry
        const isAnyLightOn = updatedDevices.some((d) => d.type === 'lights' && d.isOn);
        const isAnyHvacOn = updatedDevices.some((d) => d.type === 'climate' && d.isOn);
        const deltaPower = (isAnyLightOn ? 60 : 0) + (isAnyHvacOn ? 250 : 0) + 110;

        return {
          ...room,
          telemetry: {
            ...room.telemetry,
            lightsActive: isAnyLightOn,
            hvacActive: isAnyHvacOn,
            powerUsage: deltaPower,
            currentDrawKw: deltaPower / 1000,
            devices: updatedDevices,
          },
        };
      })
    );
  };

  // Handle Chaos Scenario simulation
  const handleScenarioSelect = (scenario: ChaosScenario) => {
    setActiveScenario(scenario);

    if (!scenario) {
      // Reset to original room configs
      setRoomsData(ROOMS);
      return;
    }

    setRoomsData((prev) =>
      prev.map((room) => {
        if (scenario === 'fire' && (room.id === 'living' || room.id === 'kitchen')) {
          return {
            ...room,
            telemetry: {
              ...room.telemetry,
              temperature: 48.5,
              tempStatus: 'Critical High',
              humidityStatus: 'Warning',
              devices: room.telemetry.devices.map((d) =>
                d.type === 'smoke'
                  ? { ...d, stateDescription: 'SMOKE ALARM ACTIVE · Evacuate', statusText: 'ALARM' }
                  : d
              ),
            },
          };
        }

        if (scenario === 'powerOutage') {
          return {
            ...room,
            telemetry: {
              ...room.telemetry,
              lightsActive: false,
              hvacActive: false,
              powerUsage: 15,
              currentDrawKw: 0.02,
              devices: room.telemetry.devices.map((d) =>
                d.type === 'lights' || d.type === 'climate'
                  ? { ...d, isOn: false, stateDescription: 'Grid Offline · Battery Backup' }
                  : d
              ),
            },
          };
        }

        if (scenario === 'breakIn' && (room.id === 'entrance' || room.id === 'garage')) {
          return {
            ...room,
            telemetry: {
              ...room.telemetry,
              occupancy: 3,
              devices: room.telemetry.devices.map((d) =>
                d.type === 'motion'
                  ? { ...d, stateDescription: 'INTRUSION DETECTED · Lock initiated', statusText: 'ALARM' }
                  : d
              ),
            },
          };
        }

        if (scenario === 'gasLeak' && (room.id === 'kitchen' || room.id === 'basement_lounge' || room.id === 'garage')) {
          return {
            ...room,
            telemetry: {
              ...room.telemetry,
              devices: room.telemetry.devices.map((d) =>
                d.type === 'smoke'
                  ? { ...d, stateDescription: 'GAS HAZARD DETECTED · Exhaust boosted', statusText: 'ALARM' }
                  : d
              ),
            },
          };
        }

        return room;
      })
    );
  };

  // Zoom controls helpers
  const handleZoomIn = () => {
    if (!controlsRef.current) return;
    const camera = controlsRef.current.object;
    camera.position.multiplyScalar(0.85);
    controlsRef.current.update();
  };

  const handleZoomOut = () => {
    if (!controlsRef.current) return;
    const camera = controlsRef.current.object;
    camera.position.multiplyScalar(1.18);
    controlsRef.current.update();
  };

  const handleResetView = () => {
    if (!controlsRef.current) return;
    controlsRef.current.object.position.set(14, 15, 17);
    controlsRef.current.target.set(0, 0, 0);
    controlsRef.current.update();
  };

  // Fullscreen toggle
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  return (
    <div className="w-screen h-screen flex flex-col bg-slate-50 text-slate-900 overflow-hidden select-none">
      {/* 1. Top Global Navigation Header */}
      <TopNavbar
        title="Digital Twin"
        isConnected={true}
        weatherTemp="18°"
        weatherDescription="Partly cloudy"
      />

      {/* 2. Main App Content Row */}
      <div className="flex flex-1 h-[calc(100vh-3.75rem)] overflow-hidden">
        {/* Left Navigation Sidebar */}
        <LeftSidebar activeTab={activeTab} onTabChange={setActiveTab} />

        {/* Center Main 3D Digital Twin Viewport */}
        <main className="flex-1 flex flex-col relative bg-slate-50 overflow-hidden">
          {/* Header Bar with Breadcrumb and Controls */}
          <div className="py-6 px-8 bg-slate-50 border-b border-slate-200 z-10 flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-slate-400">
                  Page <span className="mx-1">/</span> Home
                </div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 mt-0.5">
                  3D Visualization
                </h1>
              </div>

              {/* Top-Right Canvas Actions */}
              <div className="flex items-center gap-2">
                <FloorSelector
                  activeFloor={activeFloor}
                  onFloorChange={setActiveFloor}
                />

                <button
                  type="button"
                  onClick={toggleFullscreen}
                  className="p-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl shadow-sm transition"
                  title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                  aria-label="Toggle fullscreen"
                >
                  {isFullscreen ? (
                    <Minimize2 className="w-4 h-4 stroke-[2]" />
                  ) : (
                    <Maximize2 className="w-4 h-4 stroke-[2]" />
                  )}
                </button>
              </div>
            </div>

            {/* Status Line: All systems normal & Selected Room */}
            <div className="flex flex-wrap items-center justify-between text-xs mt-1">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1.5 font-semibold text-slate-800">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  All systems normal
                </span>
                <span className="text-slate-500">20 devices online</span>
              </div>

              <div className="flex items-center gap-2 text-slate-500 font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>
                  {selectedRoom ? (
                    <>
                      <span className="font-semibold text-slate-800">
                        {selectedRoom.name}
                      </span>{' '}
                      selected · Click a room to see data
                    </>
                  ) : (
                    'Click a room to see data'
                  )}
                </span>
              </div>
            </div>
          </div>

          {/* Central 3D Canvas Area */}
          <div className="relative flex-1 w-full h-full min-h-0">
            <SmartHomeCanvas
              ref={controlsRef}
              activeFloor={activeFloor}
              selectedRoomId={selectedRoomId}
              roomsData={roomsData}
              onSelectRoom={handleSelectRoom}
            />

            {/* Bottom-Left Gesture Hints */}
            <div className="absolute bottom-4 left-6 pointer-events-none text-xs text-slate-400 font-medium z-10 hidden sm:block">
              Drag to orbit · Scroll to zoom · Shift + drag to pan
            </div>

            {/* Bottom-Center Floating Chaos Simulation Toolbar */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 w-[90%] max-w-xl">
              <ChaosSimulation
                activeScenario={activeScenario}
                onSelectScenario={handleScenarioSelect}
              />
            </div>

            {/* Bottom-Right Floating Zoom Controls */}
            <div className="absolute bottom-6 right-6 z-20">
              <ViewportControls
                onZoomIn={handleZoomIn}
                onZoomOut={handleZoomOut}
                onResetView={handleResetView}
              />
            </div>
          </div>
        </main>

        {/* Right Sidebar: Room Insights Telemetry Panel */}
        {insightsOpen ? (
          <RoomInsights
            room={selectedRoom}
            allRooms={roomsData}
            onSelectRoom={handleSelectRoom}
            onToggleDevice={handleToggleDevice}
            onClose={() => setInsightsOpen(false)}
          />
        ) : (
          <button
            type="button"
            onClick={() => setInsightsOpen(true)}
            className="absolute top-20 right-4 z-30 p-2.5 bg-white border border-slate-200 rounded-xl shadow-md text-slate-700 hover:bg-slate-50 transition"
            title="Open Room Insights"
            aria-label="Open Room Insights"
          >
            <PanelRightOpen className="w-5 h-5 stroke-[2]" />
          </button>
        )}
      </div>
    </div>
  );
};

export default App;
