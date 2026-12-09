import React from "react";
import DeadlineCountdown from "./DeadlineCountdown";
import PriorityBadge from "./PriorityBadge";
import SubtaskList from "./SubtaskList";
import TaskTimer from "./TaskTimer";
import "./TaskComponents.css";

const TaskCard = ({
  task,
  onEdit,
  onDelete,
  onStatusChange,
  onSubtaskToggle,
  onTimerStart,
  onTimerStop
}) => {
  if (!task) return null;

  const isRunning = Boolean(task.timerStartedAt);

  const elapsedSeconds = task.timerStartedAt
    ? (task.timeSpent || 0) +
      Math.max(
        0,
        Math.floor(
          (Date.now() - new Date(task.timerStartedAt).getTime()) / 1000
        )
      )
    : task.timeSpent || 0;

  return (
    <div className="task-card">
      <div className="task-card-header">
        <h3>{task.title}</h3>
        <PriorityBadge priority={task.priority} />
      </div>

      <p className="task-description">
        {task.description || "No description"}
      </p>

      <div className="task-card-details">
        <p>
          <strong>Assigned To:</strong>{" "}
          {task.assignedTo?.name || "Not assigned"}
        </p>

        <p>
          <strong>Status:</strong>{" "}
          {task.status || "Pending"}
        </p>

        <p>
          <strong>Deadline:</strong>{" "}
          <DeadlineCountdown dueDate={task.dueDate} />
        </p>
      </div>

      <div className="task-status-control">
        <label>Update Status:</label>

        <select
          value={task.status || "Pending"}
          onChange={(e) => onStatusChange?.(task._id, e.target.value)}
        >
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>
      </div>

      <SubtaskList
        subtasks={task.subtasks || []}
        onToggle={onSubtaskToggle}
      />

      <TaskTimer
        initialSeconds={elapsedSeconds}
        isRunning={isRunning}
        onStart={() => onTimerStart?.(task._id)}
        onStop={() => onTimerStop?.(task._id)}
      />

      <div className="task-card-actions">
        <button type="button" onClick={() => onEdit?.(task)}>
          Edit
        </button>

        <button
          type="button"
          className="delete-task-btn"
          onClick={() => onDelete?.(task._id)}
        >
          Delete
        </button>
      </div>
    </div>
  );
};

export default TaskCard;