import { useState, useRef, useEffect } from 'react';
import type { FC } from 'react';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { Maximize2, Minimize2, PanelRightOpen, Activity, ArrowLeft } from 'lucide-react';
import { ROOMS } from './config/houseLayout';
import type { ChaosScenario } from './types/room3d';
import { useDigitalTwin } from './hooks/useDigitalTwin';
import { TopNavbar } from './components/layout/TopNavbar/TopNavbar';
import { LeftSidebar, type NavigationTab } from './components/layout/LeftSidebar/LeftSidebar';
import { FloorSelector } from './components/panels/FloorSelector/FloorSelector';
import { ChaosSimulation } from './components/panels/ChaosSimulation/ChaosSimulation';
import { ViewportControls } from './components/panels/ViewportControls/ViewportControls';
import { RoomInsights } from './components/panels/RoomInsights/RoomInsights';
import { SmartHomeCanvas } from './components/canvas/SmartHomeCanvas/SmartHomeCanvas';
import { DevicesPage } from './components/pages/DevicesPage/DevicesPage';

export const App: FC = () => {
  const [activeTab, setActiveTab] = useState<NavigationTab>('home');
  const [activeFloor, setActiveFloor] = useState<number | 'all'>(1);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>('living');
  const {
    isConnected,
    twinState,
    activeChaos,
    rooms: roomsData,
    sendCommand,
    triggerChaos,
    stopChaos,
    resetAllChaos,
  } = useDigitalTwin(ROOMS);
  const [activeScenario, setActiveScenario] = useState<ChaosScenario>(null);
  const [insightsOpen, setInsightsOpen] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const controlsRef = useRef<OrbitControlsImpl>(null);

  const selectedRoom = roomsData.find((r) => r.id === selectedRoomId) || null;

  // Handle room selection in 3D canvas or insights
  const handleSelectRoom = (roomId: string) => {
    if (activeScenario) {
      // In chaos targeting mode: unleash scenario on the clicked room
      triggerChaos(roomId, activeScenario);
      setSelectedRoomId(roomId);
      if (!insightsOpen) {
        setInsightsOpen(true);
      }
      return;
    }

    setSelectedRoomId((prev) => (prev === roomId ? null : roomId));
    if (!insightsOpen) {
      setInsightsOpen(true);
    }
  };

  // Handle interactive device toggling in room telemetry (dispatches to MQTT via backend)
  const handleToggleDevice = (roomId: string, deviceId: string, customValue?: boolean | number | string) => {
    const room = roomsData.find((r) => r.id === roomId);
    const device = room?.telemetry.devices.find((d) => d.id === deviceId);
    const nextVal = customValue !== undefined ? customValue : device ? !device.isOn : true;
    sendCommand(deviceId, nextVal, {
      room: roomId,
      name: device?.name,
      type: device?.type,
      unit: device?.unit,
      powerKw: device?.powerKw,
    });
  };

  // Handle navigation from devices page directly to highlighted room in 3D view
  const handleNavigateToRoom = (roomId: string, floor: number) => {
    setActiveTab('home');
    setSelectedRoomId(roomId);
    setActiveFloor(floor);
    setInsightsOpen(true);
  };

  // Handle Chaos Scenario tool selection
  const handleScenarioSelect = (scenario: ChaosScenario) => {
    setActiveScenario(scenario);
  };

  // Keyboard shortcut: Escape cancels chaos targeting mode
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activeScenario) {
        setActiveScenario(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeScenario]);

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

  // Compute total active devices
  const onlineDeviceCount = roomsData.reduce((total, r) => {
    return total + r.telemetry.devices.filter((d) => d.isOn !== false).length;
  }, 0);

  // Compute live outdoor weather temperature from Terrace sensor
  const outdoorRoom = roomsData.find((r) => r.id === 'balcony');
  const outdoorTempDisplay =
    outdoorRoom && typeof outdoorRoom.telemetry.temperature === 'number'
      ? `${outdoorRoom.telemetry.temperature.toFixed(1)}°C`
      : '18.0°C';

  return (
    <div className="w-screen h-screen flex flex-col bg-slate-50 text-slate-900 overflow-hidden select-none">
      {/* 1. Top Global Navigation Header */}
      <TopNavbar
        title="Digital Twin"
        isConnected={isConnected}
        weatherTemp={outdoorTempDisplay}
        weatherDescription="Terrace Weather Station"
      />

      {/* 2. Main App Content Row */}
      <div className="flex flex-1 h-[calc(100vh-3.75rem)] overflow-hidden">
        {/* Left Navigation Sidebar */}
        <LeftSidebar activeTab={activeTab} onTabChange={setActiveTab} />

        {/* Dynamic Center Main Content */}
        {activeTab === 'home' && (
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

              {/* Status Line: All systems normal / Incident Status & Selected Room */}
              <div className="flex flex-wrap items-center justify-between text-xs mt-1">
                <div className="flex items-center gap-3">
                  {Object.keys(activeChaos).length > 0 ? (
                    <span className="flex items-center gap-1.5 font-bold text-rose-700 animate-pulse">
                      <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                      <span>
                        Incident active in {Object.keys(activeChaos).length} room
                        {Object.keys(activeChaos).length > 1 ? 's' : ''}
                      </span>
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5 font-semibold text-slate-800">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      All systems normal
                    </span>
                  )}
                  <span className="text-slate-500">{onlineDeviceCount} devices online</span>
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
                activeScenario={activeScenario}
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
                  activeChaos={activeChaos}
                  onResetAll={resetAllChaos}
                  onStopChaosRoom={stopChaos}
                  allRooms={roomsData}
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
        )}

        {/* Devices Page Tab View */}
        {activeTab === 'devices' && (
          <DevicesPage
            roomsData={roomsData}
            twinState={twinState}
            isConnected={isConnected}
            onToggleDevice={handleToggleDevice}
            onNavigateToRoom={handleNavigateToRoom}
          />
        )}

        {/* Events Page Placeholder View */}
        {activeTab === 'events' && (
          <div className="flex-1 flex flex-col bg-slate-50 p-8 overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <div className="text-xs font-semibold text-slate-400">Page / Events</div>
                <h1 className="text-2xl font-bold text-slate-900 mt-0.5">Live Telemetry & Event Log</h1>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('home')}
                className="px-3 py-1.5 bg-white border border-slate-200 text-slate-700 text-xs font-semibold rounded-xl flex items-center gap-1.5 hover:bg-slate-50 transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to 3D View</span>
              </button>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                  <Activity className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Real-Time Event Stream</h3>
                  <p className="text-xs text-slate-500">Live MQTT sensor triggers, alarms, and state changes</p>
                </div>
              </div>
              <div className="space-y-2 font-mono text-xs">
                {Object.values(twinState).slice(0, 10).map((dev) => (
                  <div key={dev.id} className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-between">
                    <span className="text-slate-800 font-semibold">{dev.name} ({dev.id})</span>
                    <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded text-[11px] font-sans font-medium">{dev.stateDescription || String(dev.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Data / Analytics Placeholder View */}
        {activeTab === 'data' && (
          <div className="flex-1 flex flex-col bg-slate-50 p-8 overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <div className="text-xs font-semibold text-slate-400">Page / Data</div>
                <h1 className="text-2xl font-bold text-slate-900 mt-0.5">Historical Analytics & Energy Consumption</h1>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('home')}
                className="px-3 py-1.5 bg-white border border-slate-200 text-slate-700 text-xs font-semibold rounded-xl flex items-center gap-1.5 hover:bg-slate-50 transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to 3D View</span>
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-5">
                <div className="text-xs text-slate-500 font-medium">Daily Energy Usage</div>
                <div className="text-2xl font-bold text-slate-900 mt-1">18.4 kWh</div>
                <div className="text-xs text-emerald-600 font-semibold mt-1">↓ 12% vs last week</div>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-5">
                <div className="text-xs text-slate-500 font-medium">Average Temperature</div>
                <div className="text-2xl font-bold text-slate-900 mt-1">21.3°C</div>
                <div className="text-xs text-slate-400 font-medium mt-1">Comfortable range</div>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-5">
                <div className="text-xs text-slate-500 font-medium">Average Humidity</div>
                <div className="text-2xl font-bold text-slate-900 mt-1">48%</div>
                <div className="text-xs text-slate-400 font-medium mt-1">Optimal air quality</div>
              </div>
            </div>
          </div>
        )}

        {/* Help Placeholder View */}
        {activeTab === 'help' && (
          <div className="flex-1 flex flex-col bg-slate-50 p-8 overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <div className="text-xs font-semibold text-slate-400">Page / Help</div>
                <h1 className="text-2xl font-bold text-slate-900 mt-0.5">Help & Documentation</h1>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('home')}
                className="px-3 py-1.5 bg-white border border-slate-200 text-slate-700 text-xs font-semibold rounded-xl flex items-center gap-1.5 hover:bg-slate-50 transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to 3D View</span>
              </button>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-6">
              <h2 className="text-base font-bold text-slate-900 mb-2">Digital Twin Navigation Guide</h2>
              <ul className="text-xs text-slate-600 space-y-2 list-disc list-inside">
                <li><strong className="text-slate-800">3D Home View:</strong> Click any room to select it and view real-time telemetry and controls.</li>
                <li><strong className="text-slate-800">Devices Page:</strong> Browse all smart home devices, filter by category or room, and control devices directly.</li>
                <li><strong className="text-slate-800">MQTT Live Telemetry:</strong> Backend ingests MQTT topics (<code>home/sensors/#</code>) and broadcasts state updates to frontend.</li>
              </ul>
            </div>
          </div>
        )}

        {/* Settings Placeholder View */}
        {activeTab === 'settings' && (
          <div className="flex-1 flex flex-col bg-slate-50 p-8 overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <div className="text-xs font-semibold text-slate-400">Page / Settings</div>
                <h1 className="text-2xl font-bold text-slate-900 mt-0.5">System Settings</h1>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('home')}
                className="px-3 py-1.5 bg-white border border-slate-200 text-slate-700 text-xs font-semibold rounded-xl flex items-center gap-1.5 hover:bg-slate-50 transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to 3D View</span>
              </button>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-6">
              <h2 className="text-base font-bold text-slate-900 mb-2">Connection & Broker Config</h2>
              <div className="space-y-3 text-xs text-slate-700">
                <div className="flex justify-between items-center py-2 border-b border-slate-100">
                  <span>MQTT Broker Port</span>
                  <span className="font-mono font-bold">1883</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-slate-100">
                  <span>WebSocket Gateway</span>
                  <span className="font-mono font-bold">ws://localhost:8080</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-slate-100">
                  <span>Active Model Floors</span>
                  <span className="font-mono font-bold">Basement (-1), Ground (1), Upper (2)</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Right Sidebar: Room Insights Telemetry Panel (only visible on 3D home view) */}
        {activeTab === 'home' && (
          insightsOpen ? (
            <RoomInsights
              room={selectedRoom}
              allRooms={roomsData}
              onSelectRoom={handleSelectRoom}
              onToggleDevice={handleToggleDevice}
              onClose={() => setInsightsOpen(false)}
              onStopChaos={stopChaos}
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
          )
        )}
      </div>
    </div>
  );
};

export default App;
