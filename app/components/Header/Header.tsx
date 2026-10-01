import "./Header.css";
import React from "react";
import { HouseLogoIcon } from "../Icons";

export interface HeaderProps {
  title?: string;
  subtitle?: string;
  connectionStatus?: string;
  isConnected?: boolean;
}

export function Header({
  title = "Smarthome Digital Twin",
  subtitle = "IDIG4110 Modern Software Engineering",
  connectionStatus = "API Not Connected",
  isConnected = true,
}: HeaderProps) {
  return (
    <header className="header-container">
      <div className="header-brand">
        <div className="header-logo-wrapper">
          <HouseLogoIcon className="header-logo-icon" />
        </div>
        <div>
          <h1 className="header-title">
            {title}
          </h1>
          <p className="header-subtitle">
            {subtitle}
          </p>
        </div>
      </div>

      <div className="header-status-section">
        <span
          className={`header-status-indicator ${
            isConnected ? "connected" : "disconnected"
          }`}
        />
        <div className="text-left">
          <div className="header-status-label">
            LIVE DISPLAY
          </div>
          <div className="header-status-subtext">
            {connectionStatus}
          </div>
        </div>
      </div>
    </header>
  );
}
