import type { FC } from 'react';
import './DeviceToggle.css';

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
      className={`device-toggle-switch ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      <div className={`device-toggle-track ${checked ? 'active' : ''}`}>
        <div className="device-toggle-thumb" />
      </div>
    </button>
  );
};
