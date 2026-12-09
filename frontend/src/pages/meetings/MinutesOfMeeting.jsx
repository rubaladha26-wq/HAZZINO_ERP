import React, { useEffect, useState } from "react";
import API from "../../api/axios";
import "./Meeting.css";

const MinutesOfMeeting = ({ meetingId }) => {
  const [minutes, setMinutes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    setMinutes("");
    setError("");
    setSuccess("");
  }, [meetingId]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!meetingId) {
      setError("Please select a meeting");
      return;
    }

    if (!minutes.trim()) {
      setError("Please enter meeting minutes");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      await API.post(
        `/meetings/${meetingId}/minutes`,
        {
          minutes: minutes.trim()
        }
      );

      setSuccess("Meeting minutes saved successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to save meeting minutes"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="minutes-container">
      <h2>Minutes of Meeting</h2>

      {error && <p className="meeting-error">{error}</p>}
      {success && <p className="meeting-success">{success}</p>}

      <form onSubmit={handleSubmit}>
        <label>Meeting Minutes</label>

        <textarea
          rows="7"
          value={minutes}
          onChange={(e) => setMinutes(e.target.value)}
          placeholder="Enter discussion points, decisions and outcomes..."
        />

        <button
          type="submit"
          disabled={loading || !meetingId}
        >
          {loading ? "Saving..." : "Save Minutes"}
        </button>
      </form>
    </div>
  );
};

export default MinutesOfMeeting;