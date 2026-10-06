import type { FC } from 'react';

interface DeviceToggleProps {
  checked: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  ariaLabel?: string;
}

export const DeviceToggle: FC<DeviceToggleProps> = ({
  checked,
  onChange,
  disabled = false,
  ariaLabel = 'Toggle device',
}) => {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation();
        if (!disabled && onChange) {
          onChange(!checked);
        }
      }}
      className={`relative inline-flex items-center cursor-pointer select-none bg-transparent border-0 p-0 ${
        disabled ? 'opacity-50 cursor-not-allowed' : ''
      }`}
    >
      <div
        className={`w-11 h-6 rounded-full transition-colors duration-200 relative ${
          checked ? 'bg-emerald-600' : 'bg-slate-200'
        }`}
      >
        <div
          className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </div>
    </button>
  );
};
