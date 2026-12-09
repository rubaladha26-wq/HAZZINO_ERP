import React, { useEffect, useState } from "react";

const formatTime = (seconds) => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  return [
    String(hours).padStart(2, "0"),
    String(minutes).padStart(2, "0"),
    String(secs).padStart(2, "0")
  ].join(":");
};

const TaskTimer = ({
  initialSeconds = 0,
  isRunning = false,
  onStart,
  onStop
}) => {
  const [seconds, setSeconds] = useState(initialSeconds);

  useEffect(() => {
    setSeconds(initialSeconds);
  }, [initialSeconds]);

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning]);

  return (
    <div className="task-timer">
      <span className="timer-display">
        {formatTime(seconds)}
      </span>

      {!isRunning ? (
        <button type="button" onClick={onStart}>
          Start
        </button>
      ) : (
        <button type="button" onClick={onStop}>
          Stop
        </button>
      )}
    </div>
  );
};

export default TaskTimer;