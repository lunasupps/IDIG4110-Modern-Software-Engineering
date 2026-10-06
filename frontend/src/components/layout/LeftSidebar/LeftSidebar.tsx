import type { FC } from 'react';
import { Home, Cpu, Activity, BarChart3, HelpCircle, SlidersHorizontal } from 'lucide-react';
import './LeftSidebar.css';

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
    <aside className="left-sidebar-container">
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
              className={`left-sidebar-nav-item ${isActive ? 'active' : 'inactive'}`}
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
          className={`left-sidebar-nav-item ${activeTab === 'help' ? 'active' : 'inactive'}`}
          title="Help & Support"
        >
          <HelpCircle className="w-5 h-5 stroke-[1.8]" />
        </button>
        <button
          type="button"
          onClick={() => onTabChange?.('settings')}
          className={`left-sidebar-nav-item ${activeTab === 'settings' ? 'active' : 'inactive'}`}
          title="System Settings"
        >
          <SlidersHorizontal className="w-5 h-5 stroke-[1.8]" />
        </button>
      </div>
    </aside>
  );
};
