import type { FC } from 'react';
import { Plus, Minus, RotateCcw } from 'lucide-react';

interface ViewportControlsProps {
  onZoomIn?: () => void;
  onZoomOut?: () => void;
  onResetView?: () => void;
}

export const ViewportControls: FC<ViewportControlsProps> = ({
  onZoomIn,
  onZoomOut,
  onResetView,
}) => {
  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-md flex flex-col p-1 overflow-hidden">
      <button
        type="button"
        onClick={onZoomIn}
        className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-600 bg-transparent border-0 cursor-pointer transition-all duration-150 hover:bg-slate-100 hover:text-slate-900"
        title="Zoom in"
        aria-label="Zoom in"
      >
        <Plus className="w-4 h-4 stroke-[2.2]" />
      </button>

      <div className="w-full h-px bg-slate-100 my-0.5" />

      <button
        type="button"
        onClick={onZoomOut}
        className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-600 bg-transparent border-0 cursor-pointer transition-all duration-150 hover:bg-slate-100 hover:text-slate-900"
        title="Zoom out"
        aria-label="Zoom out"
      >
        <Minus className="w-4 h-4 stroke-[2.2]" />
      </button>

      {onResetView && (
        <>
          <div className="w-full h-px bg-slate-100 my-0.5" />
          <button
            type="button"
            onClick={onResetView}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-600 bg-transparent border-0 cursor-pointer transition-all duration-150 hover:bg-slate-100 hover:text-slate-900"
            title="Reset camera view"
            aria-label="Reset camera view"
          >
            <RotateCcw className="w-3.5 h-3.5 stroke-[2]" />
          </button>
        </>
      )}
    </div>
  );
};
