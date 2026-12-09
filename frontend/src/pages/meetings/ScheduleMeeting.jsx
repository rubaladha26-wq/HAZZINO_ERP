import React, { useEffect, useState } from "react";
import API from "../../api/axios";
import "./Meeting.css";

const ScheduleMeeting = ({ onMeetingCreated }) => {
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    title: "",
    description: "",
    agenda: "",
    project: "",
    date: "",
    startTime: "",
    endTime: "",
    participants: []
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        const [userRes, projectRes] = await Promise.all([
          API.get("/users"),
          API.get("/projects")
        ]);

        setUsers(userRes.data.users || userRes.data);
        setProjects(projectRes.data.projects || projectRes.data);
      } catch (err) {
        console.error("Loading error:", err);
        setError("Unable to load users and projects");
      }
    };

    loadData();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleParticipants = (e) => {
    const selected = Array.from(
      e.target.selectedOptions,
      (option) => option.value
    );

    setForm((prev) => ({
      ...prev,
      participants: selected
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.title.trim()) {
      setError("Meeting title is required");
      return;
    }

    if (
      !form.date ||
      !form.startTime ||
      !form.endTime ||
      form.endTime <= form.startTime
    ) {
      setError("Please enter a valid meeting date and time");
      return;
    }

    try {
      setLoading(true);

      const payload = {
        title: form.title.trim(),
        description: form.description,
        agenda: form.agenda,
        project: form.project || undefined,
        participants: form.participants,
        startTime: new Date(
          `${form.date}T${form.startTime}:00`
        ).toISOString(),
        endTime: new Date(
          `${form.date}T${form.endTime}:00`
        ).toISOString()
      };

      const response = await API.post("/meetings", payload);

      setSuccess("Meeting scheduled successfully!");

      onMeetingCreated?.(
        response.data.meeting || response.data
      );

      setForm({
        title: "",
        description: "",
        agenda: "",
        project: "",
        date: "",
        startTime: "",
        endTime: "",
        participants: []
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to schedule meeting"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="meeting-form">
      <h2>Schedule Meeting</h2>

      {error && <p className="meeting-error">{error}</p>}
      {success && <p className="meeting-success">{success}</p>}

      <form onSubmit={handleSubmit}>
        <label>Meeting Title *</label>
        <input
          name="title"
          value={form.title}
          onChange={handleChange}
          placeholder="Enter meeting title"
          required
        />

        <label>Description</label>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Meeting description"
        />

        <label>Agenda</label>
        <textarea
          name="agenda"
          value={form.agenda}
          onChange={handleChange}
          placeholder="Meeting agenda"
        />

        <label>Project</label>
        <select
          name="project"
          value={form.project}
          onChange={handleChange}
        >
          <option value="">Select Project</option>
          {projects.map((project) => (
            <option key={project._id} value={project._id}>
              {project.name || project.title}
            </option>
          ))}
        </select>

        <label>Meeting Date *</label>
        <input
          type="date"
          name="date"
          value={form.date}
          onChange={handleChange}
          required
        />

        <div className="meeting-time-row">
          <div>
            <label>Start Time *</label>
            <input
              type="time"
              name="startTime"
              value={form.startTime}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label>End Time *</label>
            <input
              type="time"
              name="endTime"
              value={form.endTime}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <label>Participants</label>
        <select
          multiple
          value={form.participants}
          onChange={handleParticipants}
          className="meeting-participants"
        >
          {users.map((user) => (
            <option key={user._id} value={user._id}>
              {user.name} - {user.email}
            </option>
          ))}
        </select>

        <button type="submit" disabled={loading}>
          {loading ? "Scheduling..." : "Schedule Meeting"}
        </button>
      </form>
    </div>
  );
};

export default ScheduleMeeting;