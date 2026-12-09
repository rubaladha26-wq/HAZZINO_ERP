import React from "react";

const PriorityBadge = ({ priority = "Low" }) => {
  const value = String(priority).toLowerCase();

  const priorityClass = {
    critical: "priority-critical",
    high: "priority-high",
    medium: "priority-medium",
    low: "priority-low",
    overdue: "priority-overdue",
    completed: "priority-completed"
  };

  return (
    <span className={`priority-badge ${priorityClass[value] || "priority-low"}`}>
      {priority}
    </span>
  );
};

export default PriorityBadge;