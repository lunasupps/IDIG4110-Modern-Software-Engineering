import "./SubArrayStatus.css";
import React from "react";
import type { SubArrayMetric } from "../../types/digital-twin";

export interface SubArrayStatusProps {
  metrics?: SubArrayMetric[];
}

export function SubArrayStatus({
  metrics = [
    { id: "water", label: "Main Water Inflow", value: "34.5", unit: "PSI" },
    { id: "gen", label: "Backup Gen Capacity", value: "98.4", unit: "%" },
    { id: "solar", label: "Solar Cell Efficiency", value: "18.2", unit: "%" },
  ],
}: SubArrayStatusProps) {
  return (
    <section className="subarray-section">
      <div className="subarray-header">
        [SUB_ARRAY_STATUS]
      </div>

      <div className="subarray-list">
        {metrics.map((metric) => (
          <div
            key={metric.id}
            className="subarray-item"
          >
            <span className="subarray-label">
              {metric.label}
            </span>
            <div className="subarray-value-wrapper">
              <span>{metric.value}</span>
              {metric.unit && <span className="subarray-unit">{metric.unit}</span>}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
