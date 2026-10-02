import "./ChaosEngineSuite.css";
import React from "react";
import {
  WarningIcon,
  FlameIcon,
  LockIcon,
  BoltIcon,
  BiohazardIcon,
  ShieldCheckIcon,
} from "../Icons";
import type { ChaosScenarioItem } from "../../types/digital-twin";

export interface ChaosEngineSuiteProps {
  scenarios?: ChaosScenarioItem[];
  activeScenarioId?: string;
  onTriggerScenario?: (scenarioId: string) => void;
}

export function ChaosEngineSuite({
  scenarios = [
    { id: "fire", name: "Fire Scenario", icon: "fire", active: false },
    { id: "lockdown", name: "Lockdown Scenario", icon: "lock", active: true },
    { id: "surge", name: "Power Surge", icon: "bolt", active: false },
    { id: "hazard", name: "Hazardous Gas", icon: "biohazard", active: false },
    { id: "security", name: "Security Breach", icon: "shield", active: false },
  ],
  activeScenarioId,
  onTriggerScenario,
}: ChaosEngineSuiteProps) {
  const renderIcon = (icon: ChaosScenarioItem["icon"], className?: string) => {
    switch (icon) {
      case "fire":
        return <FlameIcon className={className} />;
      case "lock":
        return <LockIcon className={className} />;
      case "bolt":
        return <BoltIcon className={className} />;
      case "biohazard":
        return <BiohazardIcon className={className} />;
      case "shield":
        return <ShieldCheckIcon className={className} />;
      default:
        return <LockIcon className={className} />;
    }
  };

  return (
    <div className="chaos-suite-container">
      {/* Header */}
      <div className="chaos-suite-header">
        <WarningIcon className="chaos-suite-warning-icon" />
        <span>CHAOS ENGINE / SCENARIO TESTING SUITE</span>
      </div>

      {/* Buttons Toolbar */}
      <div className="chaos-suite-toolbar">
        {scenarios.map((scenario) => {
          const isActive =
            activeScenarioId !== undefined
              ? activeScenarioId === scenario.id
              : !!scenario.active;

          return (
            <button
              key={scenario.id}
              type="button"
              title={scenario.name}
              aria-label={scenario.name}
              onClick={() => onTriggerScenario?.(scenario.id)}
              className={`chaos-suite-btn ${isActive ? "active" : "inactive"}`}
            >
              {renderIcon(scenario.icon, "chaos-suite-btn-icon")}
            </button>
          );
        })}
      </div>
    </div>
  );
}
