import React, { useEffect, useState } from "react";
import API from "../../api/axios";
import "./Meeting.css";

const MeetingList = ({ onSelectMeeting, refreshKey = 0 }) => {
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchMeetings();
  }, [refreshKey]);

  const fetchMeetings = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/meetings");

      setMeetings(
        response.data.meetings || response.data
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load meetings"
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <p>Loading meetings...</p>;

  return (
    <div className="meeting-list">
      <h2>Meetings</h2>

      {error && <p className="meeting-error">{error}</p>}

      {meetings.length === 0 ? (
        <p>No meetings scheduled.</p>
      ) : (
        meetings.map((meeting) => (
          <div
            className="meeting-list-card"
            key={meeting._id}
            onClick={() => onSelectMeeting?.(meeting)}
          >
            <h3>{meeting.title}</h3>

            <p>{meeting.description}</p>

            <p>
              <strong>Date:</strong>{" "}
              {meeting.startTime
                ? new Date(meeting.startTime).toLocaleDateString()
                : "Not available"}
            </p>

            <p>
              <strong>Participants:</strong>{" "}
              {meeting.participants?.length || 0}
            </p>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectMeeting?.(meeting);
              }}
            >
              View Details
            </button>
          </div>
        ))
      )}
    </div>
  );
};

export default MeetingList;