import React, { useState, useEffect } from "react";
import API from "../api/axios";
import "./MeetingForm.css";

const MeetingForm = ({ onMeetingCreated }) => {
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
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
    fetchProjects();
    fetchUsers();
  }, []);

  const fetchProjects = async () => {
    try {
      const res = await API.get("/projects");
      setProjects(res.data.projects || res.data);
    } catch (err) {
      console.error("Projects loading error:", err);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await API.get("/users");
      setUsers(res.data.users || res.data);
    } catch (err) {
      console.error("Users loading error:", err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleParticipants = (e) => {
    const selected = Array.from(
      e.target.selectedOptions,
      (option) => option.value
    );

    setFormData((prev) => ({
      ...prev,
      participants: selected
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!formData.title.trim()) {
      setError("Meeting title is required");
      return;
    }

    if (!formData.date || !formData.startTime || !formData.endTime) {
      setError("Please select meeting date and time");
      return;
    }

    if (formData.endTime <= formData.startTime) {
      setError("End time must be after start time");
      return;
    }

    try {
      setLoading(true);

      const meetingDate = new Date(
        `${formData.date}T${formData.startTime}:00`
      );

      const meetingEnd = new Date(
        `${formData.date}T${formData.endTime}:00`
      );

      const payload = {
        title: formData.title.trim(),
        description: formData.description,
        agenda: formData.agenda,
        project: formData.project || undefined,
        participants: formData.participants,
        startTime: meetingDate.toISOString(),
        endTime: meetingEnd.toISOString()
      };

      const res = await API.post("/meetings", payload);

      setSuccess("Meeting scheduled successfully!");

      setFormData({
        title: "",
        description: "",
        agenda: "",
        project: "",
        date: "",
        startTime: "",
        endTime: "",
        participants: []
      });

      if (onMeetingCreated) {
        onMeetingCreated(res.data);
      }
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
    <div className="meeting-form-container">
      <h2>Schedule Meeting</h2>

      {error && (
        <div className="meeting-error">{error}</div>
      )}

      {success && (
        <div className="meeting-success">{success}</div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="meeting-form-group">
          <label>Meeting Title *</label>
          <input
            type="text"
            name="title"
            placeholder="Enter meeting title"
            value={formData.title}
            onChange={handleChange}
            required
          />
        </div>

        <div className="meeting-form-group">
          <label>Description</label>
          <textarea
            name="description"
            placeholder="Enter meeting description"
            value={formData.description}
            onChange={handleChange}
          />
        </div>

        <div className="meeting-form-group">
          <label>Agenda</label>
          <textarea
            name="agenda"
            placeholder="Enter meeting agenda"
            value={formData.agenda}
            onChange={handleChange}
          />
        </div>

        <div className="meeting-form-group">
          <label>Project</label>
          <select
            name="project"
            value={formData.project}
            onChange={handleChange}
          >
            <option value="">Select Project</option>

            {projects.map((project) => (
              <option
                key={project._id}
                value={project._id}
              >
                {project.name || project.title}
              </option>
            ))}
          </select>
        </div>

        <div className="meeting-form-row">
          <div className="meeting-form-group">
            <label>Meeting Date *</label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              min={new Date().toLocaleDateString("en-CA")}
              required
            />
          </div>

          <div className="meeting-form-group">
            <label>Start Time *</label>
            <input
              type="time"
              name="startTime"
              value={formData.startTime}
              onChange={handleChange}
              required
            />
          </div>

          <div className="meeting-form-group">
            <label>End Time *</label>
            <input
              type="time"
              name="endTime"
              value={formData.endTime}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="meeting-form-group">
          <label>Participants</label>
          <select
            multiple
            value={formData.participants}
            onChange={handleParticipants}
            className="participants-select"
          >
            {users.map((user) => (
              <option key={user._id} value={user._id}>
                {user.name} ({user.email})
              </option>
            ))}
          </select>

          <small>
            Hold Ctrl (Windows) to select multiple participants.
          </small>
        </div>

        <button
          type="submit"
          className="meeting-submit-btn"
          disabled={loading}
        >
          {loading ? "Scheduling..." : "Schedule Meeting"}
        </button>
      </form>
    </div>
  );
};

export default MeetingForm;