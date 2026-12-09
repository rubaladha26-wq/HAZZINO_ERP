import React from "react";
import "./Meeting.css";

const MeetingDetails = ({ meeting, onClose }) => {
  if (!meeting) {
    return <p>Select a meeting to view details.</p>;
  }

  return (
    <div className="meeting-details">
      <div className="meeting-details-header">
        <h2>Meeting Details</h2>

        <button type="button" onClick={onClose}>
          Close
        </button>
      </div>

      <h3>{meeting.title}</h3>

      <p>
        <strong>Description:</strong>{" "}
        {meeting.description || "No description"}
      </p>

      <p>
        <strong>Agenda:</strong>{" "}
        {meeting.agenda || "No agenda"}
      </p>

      <p>
        <strong>Project:</strong>{" "}
        {meeting.project?.name ||
          meeting.project?.title ||
          "Not assigned"}
      </p>

      <p>
        <strong>Start:</strong>{" "}
        {meeting.startTime
          ? new Date(meeting.startTime).toLocaleString()
          : "Not available"}
      </p>

      <p>
        <strong>End:</strong>{" "}
        {meeting.endTime
          ? new Date(meeting.endTime).toLocaleString()
          : "Not available"}
      </p>

      <h3>Participants</h3>

      {meeting.participants?.length > 0 ? (
        meeting.participants.map((participant) => (
          <div
            className="meeting-participant"
            key={participant._id || participant}
          >
            {participant.name || participant.email || participant}
          </div>
        ))
      ) : (
        <p>No participants added.</p>
      )}
    </div>
  );
};

export default MeetingDetails;