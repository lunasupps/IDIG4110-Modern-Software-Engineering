import "./SysHotkeys.css";
import React from "react";
import type { HotkeyItem } from "../../types/digital-twin";

export interface SysHotkeysProps {
  hotkeys?: HotkeyItem[];
}

export function SysHotkeys({
  hotkeys = [
    { key: "ESC", label: "Exit and go back" },
    { key: "V", label: "Change display view" },
    { key: "Space", label: "Pause all events" },
  ],
}: SysHotkeysProps) {
  return (
    <section className="sys-hotkeys-section">
      <div className="sys-hotkeys-header">
        [SYS_HOTKEYS]
      </div>

      <div className="sys-hotkeys-list">
        {hotkeys.map((item) => (
          <div
            key={item.key}
            className="sys-hotkeys-item"
          >
            <span className="sys-hotkeys-label">{item.label}</span>
            <kbd className="sys-hotkeys-kbd">
              {item.key}
            </kbd>
          </div>
        ))}
      </div>
    </section>
  );
}
