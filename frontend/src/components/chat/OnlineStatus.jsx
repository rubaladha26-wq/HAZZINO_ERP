import React from "react";
import "./OnlineStatus.css";

const OnlineStatus = ({ isOnline }) => {
  return (
    <div className="user-status">
      <span
        className={`status-dot ${
          isOnline ? "online" : "offline"
        }`}
      ></span>

      <span className="status-text">
        {isOnline ? "Online" : "Offline"}
      </span>
    </div>
  );
};

export default OnlineStatus;