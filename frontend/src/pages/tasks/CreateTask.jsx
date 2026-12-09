
import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API = "http://localhost:5000/api/tasks";

export default function CreateTask() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    priority: "Medium",
    status: "To Do",
    dueDate: "",
    assignedTo: ""
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.title.trim()) {
      setError("Task title is required.");
      return;
    }

    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      await axios.post(API, {
        ...form,
        title: form.title.trim(),
        description: form.description.trim()
      }, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      navigate("/tasks");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to create task."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="report-page">
      <h1>Create New Task</h1>

      <form className="report-card" onSubmit={handleSubmit}>
        {error && <p className="report-error">{error}</p>}

        <label>Task Title</label>
        <input
          name="title"
          value={form.title}
          onChange={handleChange}
          placeholder="Enter task title"
          required
        />

        <label>Description</label>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Enter task description"
        />

        <label>Priority</label>
        <select
          name="priority"
          value={form.priority}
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
          value={form.status}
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
          value={form.dueDate}
          onChange={handleChange}
        />

        <label>Assigned Employee ID</label>
        <input
          name="assignedTo"
          value={form.assignedTo}
          onChange={handleChange}
          placeholder="Enter employee ID"
        />

        <button type="submit" disabled={loading}>
          {loading ? "Creating..." : "Create Task"}
        </button>
      </form>
    </div>
  );
}
