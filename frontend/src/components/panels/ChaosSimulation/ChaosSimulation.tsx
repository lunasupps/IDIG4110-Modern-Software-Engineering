import type { FC } from 'react';
import { Flame, ShieldAlert, Zap, Wind, RotateCcw, FlaskConical, Target, X } from 'lucide-react';
import type { ChaosScenario, Room3DConfig } from '../../../types/room3d';

interface ChaosSimulationProps {
  activeScenario: ChaosScenario;
  onSelectScenario: (scenario: ChaosScenario) => void;
  activeChaos?: Record<string, ChaosScenario>;
  onResetAll?: () => void;
  onStopChaosRoom?: (roomId: string) => void;
  allRooms?: Room3DConfig[];
}

export const ChaosSimulation: FC<ChaosSimulationProps> = ({
  activeScenario,
  onSelectScenario,
  activeChaos = {},
  onResetAll,
  onStopChaosRoom,
  allRooms = [],
}) => {
  const scenarios: {
    id: NonNullable<ChaosScenario>;
    label: string;
    icon: typeof Flame;
    activeColor: string;
    description: string;
  }[] = [
    {
      id: 'fire',
      label: 'Fire',
      icon: Flame,
      activeColor: 'bg-rose-50 border-rose-400 text-rose-800 ring-2 ring-rose-500/30',
      description: 'Raises temperature dynamically and triggers smoke alarms.',
    },
    {
      id: 'breakIn',
      label: 'Break-in',
      icon: ShieldAlert,
      activeColor: 'bg-red-50 border-red-400 text-red-800 ring-2 ring-red-500/30',
      description: 'Simulates perimeter breach and trips motion sensors.',
    },
    {
      id: 'powerOutage',
      label: 'Power outage',
      icon: Zap,
      activeColor: 'bg-amber-50 border-amber-400 text-amber-800 ring-2 ring-amber-500/30',
      description: 'Shuts off grid electrical supply and active appliances.',
    },
    {
      id: 'gasLeak',
      label: 'Gas leak',
      icon: Wind,
      activeColor: 'bg-emerald-50 border-emerald-400 text-emerald-800 ring-2 ring-emerald-500/30',
      description: 'Triggers combustible gas alarms and emergency ventilation.',
    },
  ];

  const activeIncidents = Object.entries(activeChaos).filter(([, sc]) => Boolean(sc));
  const hasActiveIncidents = activeIncidents.length > 0;

  const getScenarioLabel = (id?: ChaosScenario) => {
    return scenarios.find((s) => s.id === id)?.label || id;
  };

  return (
    <div className="bg-white/95 backdrop-blur-md border border-slate-200 rounded-2xl shadow-xl px-5 py-3.5 transition-all duration-200 w-full max-w-2xl">
      {/* Header Row */}
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-2">
          <FlaskConical className="w-4 h-4 text-slate-700 stroke-[2.2]" />
          <span className="font-bold text-slate-900 text-sm">Chaos Simulation Engine</span>
        </div>
        <div className="text-xs text-slate-500 font-medium flex items-center gap-2">
          {activeScenario ? (
            <span className="text-rose-600 font-semibold flex items-center gap-1.5 animate-pulse">
              <Target className="w-3.5 h-3.5" />
              Targeting Mode: Click any room to trigger {getScenarioLabel(activeScenario)}
            </span>
          ) : hasActiveIncidents ? (
            <span className="text-rose-600 font-semibold flex items-center gap-1">
              {activeIncidents.length} active incident{activeIncidents.length > 1 ? 's' : ''} in progress
            </span>
          ) : (
            'Select scenario then click any room in 3D'
          )}
        </div>
      </div>

      {/* Action Buttons Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {scenarios.map((sc) => {
          const Icon = sc.icon;
          const isActive = activeScenario === sc.id;
          return (
            <button
              key={sc.id}
              type="button"
              onClick={() => onSelectScenario(isActive ? null : sc.id)}
              className={`rounded-xl px-3.5 py-2 text-[13px] font-semibold flex items-center justify-center gap-2 transition-all duration-150 cursor-pointer ${
                isActive
                  ? `${sc.activeColor} shadow-md`
                  : 'bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-slate-300 hover:text-slate-900'
              }`}
              title={sc.description}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  isActive ? (sc.id === 'fire' ? 'text-rose-600' : sc.id === 'powerOutage' ? 'text-amber-600' : 'text-red-600') : 'text-slate-600'
                }`}
              />
              <span className="truncate">{sc.label}</span>
              {isActive ? (
                <X className="w-3.5 h-3.5 ml-auto text-rose-600" />
              ) : (
                <Target className="w-3 h-3 ml-auto text-slate-400" />
              )}
            </button>
          );
        })}
      </div>

      {/* Active Incidents & Reset Bar */}
      {hasActiveIncidents && (
        <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-slate-500 font-medium">Active:</span>
            {activeIncidents.map(([roomId, sc]) => {
              const room = allRooms.find((r) => r.id === roomId);
              const roomName = room?.name || roomId;
              return (
                <span
                  key={roomId}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 font-semibold text-[11px]"
                >
                  {sc === 'fire' ? '🔥' : sc === 'breakIn' ? '🚨' : sc === 'powerOutage' ? '⚡' : '💨'}
                  <span>{roomName}</span>
                  {onStopChaosRoom && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onStopChaosRoom(roomId);
                      }}
                      className="ml-0.5 hover:text-rose-950 text-rose-500 transition"
                      title={`Resolve ${sc} in ${roomName}`}
                    >
                      ×
                    </button>
                  )}
                </span>
              );
            })}
          </div>

          {onResetAll && (
            <button
              type="button"
              onClick={onResetAll}
              className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold flex items-center gap-1 text-[11px] transition ml-auto"
            >
              <RotateCcw className="w-3 h-3 text-slate-500" />
              <span>Reset all chaos</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
