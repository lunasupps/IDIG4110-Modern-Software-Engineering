import { useState } from 'react';
import type { FC } from 'react';
import { Home, ChevronDown, Bell, CloudSun } from 'lucide-react';

interface TopNavbarProps {
  title?: string;
  isConnected?: boolean;
  weatherTemp?: string;
  weatherDescription?: string;
}

export const TopNavbar: FC<TopNavbarProps> = ({
  title = 'Digital Twin',
  isConnected = true,
  weatherTemp = '18°',
  weatherDescription = 'Partly cloudy',
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [notificationCount] = useState(1);

  return (
    <header className="h-[3.75rem] w-full bg-white border-b border-slate-200 flex items-center justify-between pr-6 relative z-30">
      {/* Left: Brand / Home Logo & Project Dropdown */}
      <div className="flex items-center">
        <div className="w-[4.5rem] flex items-center justify-center flex-shrink-0">
          <div className="w-9 h-9 rounded-lg bg-teal-800 flex items-center justify-center shadow-sm">
            <Home className="w-5 h-5 text-white stroke-[2.2]" />
          </div>
        </div>

        <div className="relative pl-1">
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex items-center gap-1.5 text-slate-900 font-semibold text-sm hover:text-slate-700 transition"
          >
            <span>{title}</span>
            <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform ${menuOpen ? 'rotate-180' : ''}`} />
          </button>

          {menuOpen && (
            <div className="absolute top-full left-0 mt-2 w-48 bg-white border border-slate-200 rounded-lg shadow-lg py-1.5 z-50 text-xs">
              <div className="px-3 py-1 font-semibold text-slate-400 uppercase tracking-wider text-[10px]">
                Active Property
              </div>
              <button
                type="button"
                className="w-full text-left px-3 py-1.5 text-slate-800 hover:bg-slate-100 font-medium"
                onClick={() => setMenuOpen(false)}
              >
                Modern Villa (Active)
              </button>
              <button
                type="button"
                className="w-full text-left px-3 py-1.5 text-slate-600 hover:bg-slate-100"
                onClick={() => setMenuOpen(false)}
              >
                Mountain Cabin Twin
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Right: Telemetry Health, Weather, and Notification Bell */}
      <div className="flex items-center gap-6">
        {/* Status Indicator */}
        <div className="flex items-center gap-2">
          <span
            className={`w-2 h-2 rounded-full ${
              isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'
            }`}
          />
          <span className="text-xs font-semibold text-emerald-800">
            {isConnected ? 'API Connected' : 'Disconnected'}
          </span>
        </div>

        {/* Weather Indicator */}
        <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-slate-600">
          <CloudSun className="w-4 h-4 text-slate-500" />
          <span>
            {weatherTemp} · {weatherDescription}
          </span>
        </div>

        {/* Notification Bell */}
        <button
          type="button"
          aria-label="View notifications"
          className="relative p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition"
        >
          <Bell className="w-5 h-5 stroke-[1.8]" />
          {notificationCount > 0 && (
            <span className="absolute top-1 right-1 w-2 h-2 bg-rose-500 rounded-full" />
          )}
        </button>
      </div>
    </header>
  );
};
