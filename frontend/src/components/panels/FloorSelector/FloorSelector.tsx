import { useState, useRef, useEffect } from 'react';
import type { FC } from 'react';
import { Layers, ChevronDown, Check } from 'lucide-react';
import { FLOORS } from '../../../config/houseLayout';

interface FloorSelectorProps {
  activeFloor: number | 'all';
  onFloorChange: (floor: number | 'all') => void;
}

export const FloorSelector: FC<FloorSelectorProps> = ({
  activeFloor,
  onFloorChange,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getFloorLabel = (floor: number | 'all') => {
    if (floor === 'all') return 'All floors (3D Stack)';
    const found = FLOORS.find((f) => f.id === floor);
    return found ? found.name.split(' (')[0] : `Floor ${floor}`;
  };

  return (
    <div className="relative inline-block" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-sm font-medium text-slate-700 flex items-center gap-2 shadow-xs transition-all duration-150 cursor-pointer hover:bg-slate-50 hover:border-slate-300 hover:text-slate-900"
        aria-expanded={isOpen}
      >
        <Layers className="w-4 h-4 text-slate-600 stroke-[2]" />
        <span>{getFloorLabel(activeFloor)}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-500 transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-56 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 z-40 text-sm">
          <div className="px-3 py-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Select Level
          </div>

          {FLOORS.map((floor) => {
            const isSelected = activeFloor === floor.id;
            return (
              <button
                key={floor.id}
                type="button"
                onClick={() => {
                  onFloorChange(floor.id);
                  setIsOpen(false);
                }}
                className={`w-full text-left px-3 py-2 flex items-center justify-between text-xs font-medium transition ${
                  isSelected
                    ? 'bg-emerald-50 text-emerald-800'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div>
                  <div className="font-semibold">{floor.name}</div>
                  <div className="text-[10px] text-slate-500">{floor.shortName}</div>
                </div>
                {isSelected && <Check className="w-4 h-4 text-emerald-600 stroke-[2.5]" />}
              </button>
            );
          })}

          <div className="border-t border-slate-100 my-1" />

          <button
            type="button"
            onClick={() => {
              onFloorChange('all');
              setIsOpen(false);
            }}
            className={`w-full text-left px-3 py-2 flex items-center justify-between text-xs font-medium transition ${
              activeFloor === 'all'
                ? 'bg-emerald-50 text-emerald-800'
                : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            <div>
              <div className="font-semibold">All Floors (Exploded 3D)</div>
              <div className="text-[10px] text-slate-500">Multi-level stacked view</div>
            </div>
            {activeFloor === 'all' && (
              <Check className="w-4 h-4 text-emerald-600 stroke-[2.5]" />
            )}
          </button>
        </div>
      )}
    </div>
  );
};
