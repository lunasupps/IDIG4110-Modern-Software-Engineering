import "./EventConsole.css";
import React from "react";
import type { EventLogItem, EventSeverity } from "../../types/digital-twin";

export interface EventConsoleProps {
  events?: EventLogItem[];
}

export function EventConsole({
  events = [
    {
      id: "1",
      timestamp: "22:14:15",
      category: "LOCKS",
      message: "Front Gate set to lock override by auto.",
      severity: "locks",
    },
    {
      id: "2",
      timestamp: "22:12:02",
      category: "HVAC",
      message: "Kitchen temperature threshold (24C) h",
      severity: "hvac",
    },
    {
      id: "3",
      timestamp: "22:11:34",
      category: "SENSORS",
      message: "Motion detected on External Yard node",
      severity: "sensors",
    },
    {
      id: "4",
      timestamp: "22:08:44",
      category: "POWER",
      message: "Main solar charging array cycle idle",
      severity: "power",
    },
  ],
}: EventConsoleProps) {
  const getCategoryColorClass = (category: string, severity?: EventSeverity) => {
    const key = (severity || category).toLowerCase();
    if (key.includes("lock") || key.includes("warn")) {
      return "event-cat-amber";
    }
    if (key.includes("sensor") || key.includes("error")) {
      return "event-cat-red";
    }
    if (key.includes("hvac") || key.includes("power") || key.includes("info")) {
      return "event-cat-cyan";
    }
    return "event-cat-cyan";
  };

  return (
    <section className="event-console-section">
      <div>
        <div className="event-console-title-wrapper">
          <span>//</span>
          <span>EVENT CONSOLE</span>
        </div>
        <p className="event-console-subtitle">
          Live stream of system anomalies & triggers
        </p>
      </div>

      <div className="event-console-log-container">
        {events.map((evt) => {
          const categoryClass = getCategoryColorClass(evt.category, evt.severity);
          return (
            <div key={evt.id} className="event-log-entry">
              <span className="event-log-timestamp">{evt.timestamp}</span>
              <div className="event-log-body">
                <span className={`event-log-category ${categoryClass}`}>
                  [{evt.category.toUpperCase()}]
                </span>
                <span className="event-log-message">
                  {evt.message}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
