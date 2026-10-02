import "./SystemRules.css";
import React from "react";
import type { SystemRule } from "../../types/digital-twin";

export interface SystemRulesProps {
  rules?: SystemRule[];
  onToggleRule?: (ruleId: string) => void;
}

export function SystemRules({ rules = [], onToggleRule }: SystemRulesProps) {
  return (
    <section className="system-rules-section">
      <div>
        <div className="system-rules-title-wrapper">
          <span>//</span>
          <span>SYSTEM RULES</span>
        </div>
        <p className="system-rules-subtitle">
          Automated routine triggers
        </p>
      </div>

      <div className="system-rules-list">
        {rules.map((rule) => {
          return (
            <div
              key={rule.id}
              onClick={() => onToggleRule?.(rule.id)}
              className="system-rules-card"
            >
              <div className="system-rules-card-info">
                <span className="system-rules-card-name">
                  {rule.name}
                </span>
                <span className="system-rules-card-trigger">
                  {rule.trigger}
                </span>
              </div>

              <div className="flex items-center">
                <span
                  className={`system-rules-indicator ${
                    rule.active ? "active" : "inactive"
                  }`}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
