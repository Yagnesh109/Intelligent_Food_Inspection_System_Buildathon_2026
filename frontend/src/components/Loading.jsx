import React from "react";
import "../styles/dashboard.css";

function Loading({ text = "Loading..." }) {
  return (
    <div className="loading-container">
      <div className="loading-spinner"></div>
      <span>{text}</span>
    </div>
  );
}

export default Loading;