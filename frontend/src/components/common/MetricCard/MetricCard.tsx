import type { FC, ReactNode } from 'react';

interface MetricCardProps {
  icon: ReactNode;
  label: string;
  value: string | number;
  statusText?: string;
  statusVariant?: 'success' | 'warning' | 'neutral' | 'danger';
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
      case 'danger':
        return 'text-rose-700 bg-rose-50 border-rose-200 font-bold';
      case 'warning':
        return 'text-amber-700 bg-amber-50 border-amber-200 font-semibold';
      case 'neutral':
        return 'text-slate-600 bg-slate-100 border-slate-200';
      case 'success':
      default:
        return 'text-emerald-700 bg-emerald-50 border-emerald-100';
    }
  };

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 sm:px-4 flex flex-col gap-1.5 transition-all duration-200 hover:border-slate-300 hover:bg-slate-100">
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
