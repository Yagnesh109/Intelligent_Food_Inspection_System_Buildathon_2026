import React from "react";
import {
  TrendingUp,
  TrendingDown,
  Minus,
} from "lucide-react";
import "../styles/dashboard.css";

function StatCard({
  title,
  value,
  icon: Icon,
  change,
  changeType = "positive",
  description,
}) {
  return (
    <div className="stat-card">
      <div className="stat-card-top">
        <div className="stat-icon">
          {Icon && <Icon size={21} />}
        </div>

        {change !== undefined && (
          <div className={`stat-change ${changeType}`}>
            {changeType === "positive" && (
              <TrendingUp size={14} />
            )}

            {changeType === "negative" && (
              <TrendingDown size={14} />
            )}

            {changeType === "neutral" && (
              <Minus size={14} />
            )}

            <span>{change}</span>
          </div>
        )}
      </div>

      <div className="stat-value">{value}</div>

      <div className="stat-title">{title}</div>

      {description && (
        <div className="stat-description">
          {description}
        </div>
      )}
    </div>
  );
}

export default StatCard;