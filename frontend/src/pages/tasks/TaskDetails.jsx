
import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { Link, useParams } from "react-router-dom";

const API = "http://localhost:5000/api/tasks";

export default function TaskDetails() {
  const { id } = useParams();

  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const headers = {
    Authorization: `Bearer ${localStorage.getItem("token")}`
  };

  const loadTask = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(`${API}/${id}`, {
        headers
      });

      setTask(response.data.task || response.data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load task."
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadTask();
  }, [loadTask]);

  const handleChange = (e) => {
    setTask((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const updateTask = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const response = await axios.put(
        `${API}/${id}`,
        {
          title: task.title,
          description: task.description,
          priority: task.priority,
          status: task.status,
          dueDate: task.dueDate,
          assignedTo: task.assignedTo?._id || task.assignedTo
        },
        { headers }
      );

      setTask(response.data.task || response.data);
      setMessage("Task updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update task."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p>Loading task details...</p>;

  if (!task) {
    return (
      <div className="report-page">
        <p className="report-error">
          {error || "Task not found."}
        </p>
        <Link to="/tasks">Back to Tasks</Link>
      </div>
    );
  }

  return (
    <div className="report-page">
      <h1>Task Details</h1>

      {error && <p className="report-error">{error}</p>}
      {message && <p className="report-success">{message}</p>}

      <form className="report-card" onSubmit={updateTask}>
        <label>Task Title</label>
        <input
          name="title"
          value={task.title || ""}
          onChange={handleChange}
          required
        />

        <label>Description</label>
        <textarea
          name="description"
          value={task.description || ""}
          onChange={handleChange}
        />

        <label>Priority</label>
        <select
          name="priority"
          value={task.priority || "Medium"}
          onChange={handleChange}
        >
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
          <option value="Urgent">Urgent</option>
        </select>

        <label>Status</label>
        <select
          name="status"
          value={task.status || "To Do"}
          onChange={handleChange}
        >
          <option value="To Do">To Do</option>
          <option value="In Progress">In Progress</option>
          <option value="Review">Review</option>
          <option value="Completed">Completed</option>
        </select>

        <label>Due Date</label>
        <input
          type="date"
          name="dueDate"
          value={
            task.dueDate
              ? new Date(task.dueDate).toISOString().slice(0, 10)
              : ""
          }
          onChange={handleChange}
        />

        <label>Assigned Employee ID</label>
        <input
          name="assignedTo"
          value={
            typeof task.assignedTo === "object"
              ? task.assignedTo?._id || ""
              : task.assignedTo || ""
          }
          onChange={handleChange}
        />

        <button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Update Task"}
        </button>

        <Link to="/tasks">Back to Tasks</Link>
      </form>
    </div>
  );
}
