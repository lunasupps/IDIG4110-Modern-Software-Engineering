import type { FC } from 'react';
import { Flame, ShieldAlert, Zap, Wind, Play, RotateCcw, FlaskConical } from 'lucide-react';
import type { ChaosScenario } from '../../../types/room3d';

interface ChaosSimulationProps {
  activeScenario: ChaosScenario;
  onSelectScenario: (scenario: ChaosScenario) => void;
}

export const ChaosSimulation: FC<ChaosSimulationProps> = ({
  activeScenario,
  onSelectScenario,
}) => {
  const scenarios: {
    id: NonNullable<ChaosScenario>;
    label: string;
    icon: typeof Flame;
  }[] = [
    { id: 'fire', label: 'Fire', icon: Flame },
    { id: 'breakIn', label: 'Break-in', icon: ShieldAlert },
    { id: 'powerOutage', label: 'Power outage', icon: Zap },
    { id: 'gasLeak', label: 'Gas leak', icon: Wind },
  ];

  return (
    <div className="bg-white/95 backdrop-blur-md border border-slate-200 rounded-2xl shadow-xl px-5 py-3.5 transition-all duration-200 w-full max-w-2xl">
      {/* Header Row */}
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-2">
          <FlaskConical className="w-4 h-4 text-slate-700 stroke-[2.2]" />
          <span className="font-bold text-slate-900 text-sm">Chaos simulation</span>
        </div>
        <div className="text-xs text-slate-500 font-medium">
          {activeScenario ? (
            <span className="text-rose-600 font-semibold flex items-center gap-1">
              Active simulation: {activeScenario} · Tap to reset
            </span>
          ) : (
            'Sandbox mode · No active scenario'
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
              className={`rounded-xl px-4 py-2 text-[13px] font-semibold flex items-center justify-center gap-2 transition-all duration-150 cursor-pointer ${
                isActive
                  ? 'bg-red-100 border border-red-400 text-red-800 ring-2 ring-red-500/20'
                  : 'bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-slate-300 hover:text-slate-900'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-rose-600' : 'text-slate-600'}`} />
              <span>{sc.label}</span>
              {isActive ? (
                <RotateCcw className="w-3 h-3 ml-auto text-rose-600" />
              ) : (
                <Play className="w-2.5 h-2.5 ml-auto text-slate-400 fill-slate-400" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
