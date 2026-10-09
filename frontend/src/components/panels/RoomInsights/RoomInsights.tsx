import { useState } from 'react';
import type { FC } from 'react';
import {
  Thermometer,
  Droplets,
  Zap,
  Lightbulb,
  AirVent,
  Blinds,
  Scan,
  ShieldAlert,
  ArrowUpRight,
  ChevronDown,
  PanelRightClose,
  Lock,
  Flame,
  Wind,
  RotateCcw,
} from 'lucide-react';
import type { Room3DConfig, DeviceItem } from '../../../types/room3d';
import { FLOORS } from '../../../config/houseLayout';
import { MetricCard } from '../../common/MetricCard/MetricCard';
import { DeviceToggle } from '../../common/DeviceToggle/DeviceToggle';

interface RoomInsightsProps {
  room: Room3DConfig | null;
  allRooms?: Room3DConfig[];
  onSelectRoom?: (roomId: string) => void;
  onToggleDevice?: (roomId: string, deviceId: string) => void;
  onClose?: () => void;
  onStopChaos?: (roomId: string) => void;
}

export const RoomInsights: FC<RoomInsightsProps> = ({
  room,
  allRooms = [],
  onSelectRoom,
  onToggleDevice,
  onClose,
  onStopChaos,
}) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);

  if (!room) {
    return (
      <aside className="w-[23rem] h-full bg-white border-l border-slate-200 flex flex-col shrink-0 z-20 overflow-y-auto p-6 items-center justify-center text-center text-slate-500">
        <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-3">
          <Scan className="w-6 h-6 stroke-[1.5]" />
        </div>
        <div className="font-semibold text-slate-700 text-sm mb-1">No Room Selected</div>
        <p className="text-xs text-slate-500 max-w-[200px]">
          Click on any room in the 3D model to inspect real-time telemetry and control devices.
        </p>
      </aside>
    );
  }

  const floorObj = FLOORS.find((f) => f.id === room.floor);
  const floorName = floorObj ? floorObj.name.split(' (')[0] : `Floor ${room.floor}`;
  const deviceCount = room.telemetry.devices?.length || 5;
  const onlineCount = room.telemetry.devices?.filter((d) => d.isOn !== false).length || deviceCount;
  const activeChaos = room.activeChaos || room.telemetry.activeChaos;

  const getDeviceIcon = (device: DeviceItem) => {
    switch (device.type) {
      case 'lights':
        return <Lightbulb className="w-4 h-4 stroke-[2]" />;
      case 'climate':
        return <AirVent className="w-4 h-4 stroke-[2]" />;
      case 'blinds':
        return <Blinds className="w-4 h-4 stroke-[2]" />;
      case 'motion':
        return <Scan className="w-4 h-4 stroke-[2]" />;
      case 'smoke':
        return <ShieldAlert className="w-4 h-4 stroke-[2]" />;
      case 'lock':
        return <Lock className="w-4 h-4 stroke-[2]" />;
      case 'power':
      default:
        return <Zap className="w-4 h-4 stroke-[2]" />;
    }
  };

  return (
    <aside className="w-[23rem] h-full bg-white border-l border-slate-200 flex flex-col shrink-0 z-20 overflow-y-auto p-5">
      {/* Top Header Label & Collapse Button */}
      <div className="flex items-center justify-between mb-3 text-slate-400">
        <span className="text-[11px] font-bold tracking-wider uppercase">
          Room Insights
        </span>
        <button
          type="button"
          onClick={onClose}
          className="p-1 hover:bg-slate-100 rounded-md text-slate-400 hover:text-slate-700 transition"
          title="Collapse panel"
        >
          <PanelRightClose className="w-4 h-4 stroke-[2]" />
        </button>
      </div>

      {/* Room Title Dropdown & Subtitle */}
      <div className="relative mb-4">
        <button
          type="button"
          onClick={() => setDropdownOpen(!dropdownOpen)}
          className="flex items-center gap-2 text-xl font-bold text-slate-900 hover:text-slate-700 transition text-left"
        >
          <span className="flex items-center gap-2">
            {activeChaos === 'fire' && <Flame className="w-5 h-5 text-rose-600 animate-bounce" />}
            {activeChaos === 'breakIn' && <ShieldAlert className="w-5 h-5 text-red-600 animate-pulse" />}
            {activeChaos === 'powerOutage' && <Zap className="w-5 h-5 text-amber-600" />}
            {activeChaos === 'gasLeak' && <Wind className="w-5 h-5 text-emerald-600 animate-pulse" />}
            <span>{room.name}</span>
          </span>
          <ChevronDown
            className={`w-4 h-4 text-slate-400 transition-transform ${
              dropdownOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        <div className="text-xs text-slate-500 font-medium mt-0.5">
          {floorName} · {deviceCount} devices
        </div>

        {/* Room Switcher Dropdown */}
        {dropdownOpen && (
          <div className="absolute left-0 top-full mt-2 w-full bg-white border border-slate-200 rounded-xl shadow-xl py-1.5 z-50 max-h-60 overflow-y-auto">
            <div className="px-3 py-1 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
              Jump to room
            </div>
            {allRooms.map((r) => {
              const isCur = r.id === room.id;
              const rChaos = r.activeChaos || r.telemetry.activeChaos;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    onSelectRoom?.(r.id);
                    setDropdownOpen(false);
                  }}
                  className={`w-full text-left px-3 py-1.5 text-xs font-medium flex items-center justify-between hover:bg-slate-50 transition ${
                    isCur ? 'text-emerald-700 font-bold bg-emerald-50/50' : 'text-slate-700'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    {rChaos === 'fire' && '🔥'}
                    {rChaos === 'breakIn' && '🚨'}
                    {rChaos === 'powerOutage' && '⚡'}
                    {rChaos === 'gasLeak' && '💨'}
                    <span>{r.name}</span>
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">
                    {r.telemetry.temperature.toFixed(1)}°C
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Chaos Emergency Incident Alert Card */}
      {activeChaos && (
        <div className="mb-4 p-3.5 rounded-2xl bg-rose-50 border border-rose-300 shadow-sm animate-pulse-glow">
          <div className="flex items-start gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-rose-500 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
              {activeChaos === 'fire' ? (
                <Flame className="w-4 h-4 fill-white/20 animate-bounce" />
              ) : activeChaos === 'breakIn' ? (
                <ShieldAlert className="w-4 h-4" />
              ) : activeChaos === 'powerOutage' ? (
                <Zap className="w-4 h-4 fill-white" />
              ) : (
                <Wind className="w-4 h-4" />
              )}
            </div>
            <div className="flex-1">
              <div className="text-xs font-bold text-rose-950 uppercase tracking-wider">
                {activeChaos === 'fire'
                  ? 'Active Fire Emergency'
                  : activeChaos === 'breakIn'
                  ? 'Intrusion Alert'
                  : activeChaos === 'powerOutage'
                  ? 'Circuit Power Failure'
                  : 'Gas Hazard Alarm'}
              </div>
              <div className="text-[11px] text-rose-800 font-medium mt-0.5 leading-relaxed">
                {activeChaos === 'fire'
                  ? `Temperature ramping rapidly (${room.telemetry.temperature.toFixed(1)}°C). Smoke detector triggered.`
                  : activeChaos === 'breakIn'
                  ? 'Motion detectors active. Lock perimeter integrity breached.'
                  : activeChaos === 'powerOutage'
                  ? 'Main grid relay tripped. Room operating offline on battery backup.'
                  : 'Combustible vapor threshold exceeded. Emergency exhaust engaged.'}
              </div>

              {onStopChaos && (
                <button
                  type="button"
                  onClick={() => onStopChaos(room.id)}
                  className="mt-2.5 px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition shadow-sm cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>
                    {activeChaos === 'fire'
                      ? 'Extinguish Fire & Reset'
                      : activeChaos === 'breakIn'
                      ? 'Dismiss Intrusion Alarm'
                      : activeChaos === 'powerOutage'
                      ? 'Restore Power Breaker'
                      : 'Clear Gas Alarm & Reset'}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Telemetry Metric Cards */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <MetricCard
          icon={<Thermometer className="w-4 h-4 text-slate-600" />}
          label="Temperature"
          value={`${room.telemetry.temperature.toFixed(1)}°C`}
          statusText={room.telemetry.tempStatus || 'Comfortable'}
          statusVariant={
            room.telemetry.temperature >= 35 || room.telemetry.tempStatus === 'Critical High'
              ? 'danger'
              : room.telemetry.temperature > 24 || room.telemetry.temperature < 18 || room.telemetry.tempStatus === 'Warm' || room.telemetry.tempStatus === 'Cool'
              ? 'warning'
              : 'success'
          }
        />

        <MetricCard
          icon={<Droplets className="w-4 h-4 text-slate-600" />}
          label="Humidity"
          value={`${room.telemetry.humidity}%`}
          statusText={room.telemetry.humidityStatus || 'Optimal range'}
          statusVariant={
            room.telemetry.humidity > 65 || room.telemetry.humidity < 30
              ? 'warning'
              : 'success'
          }
        />
      </div>

      {/* Current Draw Row */}
      <div className="flex items-center justify-between px-1 py-2 mb-4 text-xs">
        <div className="flex items-center gap-2 text-slate-700 font-medium">
          <Zap className="w-4 h-4 text-slate-700 stroke-[2.2]" />
          <span>Current draw</span>
        </div>
        <div className="text-sm font-bold text-slate-900">
          {room.telemetry.currentDrawKw.toFixed(2)} kW
        </div>
      </div>

      {/* Devices Section */}
      <div className="flex flex-col flex-1">
        <div className="flex items-center justify-between mb-2">
          <span className="font-bold text-slate-900 text-sm">Devices</span>
          <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            {onlineCount} online
          </span>
        </div>

        {/* Device Items List */}
        <div className="flex flex-col gap-1 mb-5">
          {room.telemetry.devices?.map((device) => {
            return (
              <div
                key={device.id}
                className="flex items-center justify-between py-2.5 px-2 rounded-xl transition-colors duration-150 hover:bg-slate-50"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700 shrink-0">
                    {getDeviceIcon(device)}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900">
                      {device.name}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {device.stateDescription}
                    </div>
                  </div>
                </div>

                {/* Right Action: Switch or Text status */}
                {device.isInteractive ? (
                  <DeviceToggle
                    checked={device.isOn ?? false}
                    onChange={() => onToggleDevice?.(room.id, device.id)}
                    ariaLabel={`Toggle ${device.name}`}
                  />
                ) : (
                  <span className="text-xs font-semibold text-emerald-700 px-2 py-0.5 rounded bg-emerald-50">
                    {device.statusText || 'Active'}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom CTA Button */}
        <button
          type="button"
          onClick={() => {
            alert(`Opening detailed telemetry logs and historical analytics for ${room.name}...`);
          }}
          className="w-full mt-auto py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition"
        >
          <span>View room details</span>
          <ArrowUpRight className="w-4 h-4 stroke-[2]" />
        </button>
      </div>
    </aside>
  );
};
