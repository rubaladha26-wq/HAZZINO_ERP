
import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";

const API = "http://localhost:5000/api/tasks";

const statuses = [
  "To Do",
  "In Progress",
  "Review",
  "Completed"
];

export default function KanbanBoard() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const headers = {
    Authorization: `Bearer ${localStorage.getItem("token")}`
  };

  const loadTasks = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(API, { headers });

      const data = response.data;

      setTasks(
        Array.isArray(data)
          ? data
          : Array.isArray(data.tasks)
            ? data.tasks
            : []
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load tasks."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const updateStatus = async (taskId, status) => {
    try {
      await axios.put(
        `${API}/${taskId}`,
        { status },
        { headers }
      );

      setTasks((prev) =>
        prev.map((task) =>
          task._id === taskId
            ? { ...task, status }
            : task
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update task status."
      );
    }
  };

  if (loading) return <p>Loading Kanban board...</p>;

  return (
    <div className="report-page">
      <h1>Kanban Board</h1>

      {error && <p className="report-error">{error}</p>}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
          gap: "16px",
          alignItems: "start"
        }}
      >
        {statuses.map((status) => {
          const filteredTasks = tasks.filter(
            (task) => task.status === status
          );

          return (
            <div
              key={status}
              className="report-card"
              style={{ minWidth: 0 }}
            >
              <h2>{status} ({filteredTasks.length})</h2>

              {filteredTasks.length > 0 ? (
                filteredTasks.map((task) => (
                  <div
                    key={task._id}
                    className="report-card"
                    style={{ marginBottom: "12px" }}
                  >
                    <h3>{task.title}</h3>

                    <p>
                      {task.description || "No description"}
                    </p>

                    <p>
                      Priority: {task.priority || "-"}
                    </p>

                    <p>
                      Due: {task.dueDate
                        ? new Date(task.dueDate).toLocaleDateString()
                        : "-"}
                    </p>

                    <label>Change Status</label>

                    <select
                      value={task.status || "To Do"}
                      onChange={(e) =>
                        updateStatus(task._id, e.target.value)
                      }
                    >
                      {statuses.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>
                ))
              ) : (
                <p>No tasks in this column.</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
