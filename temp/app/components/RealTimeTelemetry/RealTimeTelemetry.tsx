import "./RealTimeTelemetry.css";
import React from "react";
import type { RoomTelemetry, TelemetryMetric } from "../../types/digital-twin";

export interface RealTimeTelemetryProps {
  telemetry?: RoomTelemetry;
}

export function RealTimeTelemetry({
  telemetry = {
    powerDraw: { label: "Power Draw", value: "2.41", unit: "kW" },
    airQuality: { label: "Air Quality", value: "98.2", unit: "%" },
    hvacState: { label: "HVAC State", value: "71.5", unit: "°F" },
    occupants: { label: "Occupants", value: "02", unit: "x" },
  },
}: RealTimeTelemetryProps) {
  const renderCard = (metric?: TelemetryMetric, defaultLabel?: string, defaultUnit?: string) => {
    const label = metric?.label || defaultLabel || "--";
    const value = metric?.value !== undefined ? metric.value : "--";
    const unit = metric?.unit !== undefined ? metric.unit : defaultUnit || "";

    return (
      <div className="telemetry-card">
        <span className="telemetry-card-label">
          {label}
        </span>
        <div className="telemetry-card-value-container">
          <span className="telemetry-card-value">
            {value}
          </span>
          {unit && (
            <span className="telemetry-card-unit">
              {unit}
            </span>
          )}
        </div>
      </div>
    );
  };

  return (
    <section className="telemetry-section">
      <div>
        <div className="telemetry-title-wrapper">
          <span>//</span>
          <span>REAL-TIME TELEMETRY</span>
        </div>
        <p className="telemetry-subtitle">
          Active sensors for selected room
        </p>
      </div>

      <div className="telemetry-grid">
        {renderCard(telemetry.powerDraw, "Power Draw", "kW")}
        {renderCard(telemetry.airQuality, "Air Quality", "%")}
        {renderCard(telemetry.hvacState, "HVAC State", "°F")}
        {renderCard(telemetry.occupants, "Occupants", "x")}
      </div>
    </section>
  );
}
