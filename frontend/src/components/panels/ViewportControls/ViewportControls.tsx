import type { FC } from 'react';
import { Plus, Minus, RotateCcw } from 'lucide-react';
import './ViewportControls.css';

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
    <div className="viewport-zoom-pill">
      <button
        type="button"
        onClick={onZoomIn}
        className="viewport-zoom-btn"
        title="Zoom in"
        aria-label="Zoom in"
      >
        <Plus className="w-4 h-4 stroke-[2.2]" />
      </button>

      <div className="w-full h-px bg-slate-100 my-0.5" />

      <button
        type="button"
        onClick={onZoomOut}
        className="viewport-zoom-btn"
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
            className="viewport-zoom-btn"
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
