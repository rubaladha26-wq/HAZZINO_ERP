const getTaskPriority = (task) => {
  if (!task) return "Low";

  if (["Done", "Completed"].includes(task.status)) {
    return "Completed";
  }

  if (!task.dueDate) {
    return task.basePriority || "Low";
  }

  const dueTime = new Date(task.dueDate).getTime();

  if (Number.isNaN(dueTime)) {
    return task.basePriority || "Low";
  }

  const remainingMs = dueTime - Date.now();

  if (remainingMs <= 0) {
    return "Overdue";
  }

  const remainingHours =
    remainingMs / (1000 * 60 * 60);

  if (remainingHours <= 24) return "High";

  if (remainingHours <= 72) return "Medium";

  return task.basePriority || "Low";
};

const getPriorityOrder = (priority) => {
  const order = {
    Overdue: 1,
    Critical: 2,
    High: 3,
    Medium: 4,
    Low: 5,
    Completed: 6
  };

  return order[priority] ?? 7;
};

const getDeadlineLabel = (dueDate, status) => {
  if (["Done", "Completed"].includes(status)) {
    return "Completed";
  }

  if (!dueDate) {
    return "No deadline";
  }

  const dueTime = new Date(dueDate).getTime();

  if (Number.isNaN(dueTime)) {
    return "Invalid deadline";
  }

  const remaining = dueTime - Date.now();

  if (remaining <= 0) {
    return "Overdue";
  }

  const hours = Math.ceil(
    remaining / (1000 * 60 * 60)
  );

  if (hours <= 24) {
    return `${hours} hours left`;
  }

  return `${Math.ceil(hours / 24)} days left`;
};

module.exports = {
  getTaskPriority,
  getPriorityOrder,
  getDeadlineLabel
};