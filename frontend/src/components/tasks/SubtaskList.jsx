import React from "react";

const SubtaskList = ({ subtasks = [], onToggle }) => {
  if (!subtasks.length) {
    return <p className="no-subtasks">No subtasks available</p>;
  }

  return (
    <div className="subtask-list">
      <h4>Subtasks</h4>

      {subtasks.map((subtask) => {
        const completed =
          subtask.completed || subtask.status === "Completed";

        return (
          <div className="subtask-item" key={subtask._id}>
            <label>
              <input
                type="checkbox"
                checked={Boolean(completed)}
                onChange={() => onToggle?.(subtask._id, !completed)}
              />

              <span className={completed ? "subtask-done" : ""}>
                {subtask.title}
              </span>
            </label>
          </div>
        );
      })}
    </div>
  );
};

export default SubtaskList;