import type { FC } from 'react';
import { Home, Cpu, Activity, BarChart3, HelpCircle, SlidersHorizontal } from 'lucide-react';

export type NavigationTab = 'home' | 'devices' | 'events' | 'data' | 'help' | 'settings';

interface LeftSidebarProps {
  activeTab?: NavigationTab;
  onTabChange?: (tab: NavigationTab) => void;
}

export const LeftSidebar: FC<LeftSidebarProps> = ({
  activeTab = 'home',
  onTabChange,
}) => {
  const topNavItems: { id: NavigationTab; label: string; icon: typeof Home }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'devices', label: 'Devices', icon: Cpu },
    { id: 'events', label: 'Events', icon: Activity },
    { id: 'data', label: 'Data', icon: BarChart3 },
  ];

  return (
    <aside className="w-[4.5rem] h-full bg-white border-r border-slate-200 flex flex-col justify-between items-center py-4 shrink-0 z-20">
      {/* Top Main Navigation Items */}
      <div className="flex flex-col gap-2 items-center w-full">
        {topNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange?.(item.id)}
              className={`flex flex-col items-center justify-center w-14 h-14 rounded-xl text-[11px] font-medium transition-all duration-150 cursor-pointer border-0 bg-transparent ${
                isActive
                  ? 'bg-emerald-50 text-emerald-800'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
              }`}
              title={item.label}
            >
              <Icon className="w-5 h-5 mb-1 stroke-[1.8]" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Bottom Utility Items */}
      <div className="flex flex-col gap-2 items-center w-full">
        <button
          type="button"
          onClick={() => onTabChange?.('help')}
          className={`flex flex-col items-center justify-center w-14 h-14 rounded-xl text-[11px] font-medium transition-all duration-150 cursor-pointer border-0 bg-transparent ${
            activeTab === 'help'
              ? 'bg-emerald-50 text-emerald-800'
              : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
          }`}
          title="Help & Support"
        >
          <HelpCircle className="w-5 h-5 stroke-[1.8]" />
        </button>
        <button
          type="button"
          onClick={() => onTabChange?.('settings')}
          className={`flex flex-col items-center justify-center w-14 h-14 rounded-xl text-[11px] font-medium transition-all duration-150 cursor-pointer border-0 bg-transparent ${
            activeTab === 'settings'
              ? 'bg-emerald-50 text-emerald-800'
              : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
          }`}
          title="System Settings"
        >
          <SlidersHorizontal className="w-5 h-5 stroke-[1.8]" />
        </button>
      </div>
    </aside>
  );
};
