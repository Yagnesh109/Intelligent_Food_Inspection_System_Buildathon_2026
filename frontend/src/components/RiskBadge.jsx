import React from "react";
import "../styles/dashboard.css";

function RiskBadge({ risk }) {
  const normalizedRisk = risk?.toUpperCase() || "UNKNOWN";

  const riskClass = {
    LOW: "risk-low",
    MEDIUM: "risk-medium",
    HIGH: "risk-high",
    CRITICAL: "risk-critical",
    EMERGENCY: "risk-critical",
  };

  return (
    <span
      className={`risk-badge ${
        riskClass[normalizedRisk] || "risk-unknown"
      }`}
    >
      <span className="risk-dot"></span>
      {normalizedRisk}
    </span>
  );
}

export default RiskBadge;