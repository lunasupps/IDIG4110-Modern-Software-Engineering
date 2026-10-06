import type { FC, ReactNode } from 'react';
import './MetricCard.css';

interface MetricCardProps {
  icon: ReactNode;
  label: string;
  value: string | number;
  statusText?: string;
  statusVariant?: 'success' | 'warning' | 'neutral';
}

export const MetricCard: FC<MetricCardProps> = ({
  icon,
  label,
  value,
  statusText,
  statusVariant = 'success',
}) => {
  const getStatusColor = () => {
    switch (statusVariant) {
      case 'warning':
        return 'text-amber-700 bg-amber-50 border-amber-200';
      case 'neutral':
        return 'text-slate-600 bg-slate-100 border-slate-200';
      case 'success':
      default:
        return 'text-emerald-700 bg-emerald-50 border-emerald-100';
    }
  };

  return (
    <div className="metric-card-container">
      {/* Label and Icon Header */}
      <div className="flex items-center gap-1.5 text-slate-500 text-xs font-medium">
        <span className="w-4 h-4 flex items-center justify-center text-slate-500">
          {icon}
        </span>
        <span>{label}</span>
      </div>

      {/* Metric Main Value */}
      <div className="text-2xl font-bold tracking-tight text-slate-900">
        {value}
      </div>

      {/* Status Badge */}
      {statusText && (
        <div className={`text-xs font-medium w-fit px-1.5 py-0.5 rounded border ${getStatusColor()}`}>
          {statusText}
        </div>
      )}
    </div>
  );
};
