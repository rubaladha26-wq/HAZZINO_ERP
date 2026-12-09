import React, { useState } from "react";
import API from "../api/axios";
import "./LeaveConflictWarning.css";

const LeaveConflictWarning = ({ startDate, endDate }) => {
  const [conflicts, setConflicts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [checked, setChecked] = useState(false);
  const [error, setError] = useState("");

  const checkConflicts = async () => {
    if (!startDate || !endDate) {
      setError("Please select leave start and end dates");
      return;
    }

    if (new Date(endDate) < new Date(startDate)) {
      setError("End date cannot be before start date");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setChecked(false);

      const response = await API.post("/leaves/check-conflicts", {
        startDate,
        endDate
      });

      setConflicts(response.data.conflicts || []);
      setChecked(true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to check leave conflicts"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="leave-conflict-container">
      <button
        type="button"
        className="check-conflict-btn"
        onClick={checkConflicts}
        disabled={loading}
      >
        {loading ? "Checking..." : "Check Leave Conflicts"}
      </button>

      {error && (
        <p className="conflict-error">{error}</p>
      )}

      {checked && conflicts.length === 0 && (
        <div className="conflict-success">
          ✓ No task or meeting conflicts found.
        </div>
      )}

      {conflicts.length > 0 && (
        <div className="conflict-warning">
          <h3>⚠ Leave Conflict Warning</h3>

          <p>
            You have existing tasks or meetings during
            your selected leave dates.
          </p>

          {conflicts.map((item, index) => (
            <div
              className="conflict-card"
              key={item._id || index}
            >
              <h4>{item.title}</h4>

              <p>
                Type: {item.type || "Task"}
              </p>

              <p>
                Date:{" "}
                {item.date
                  ? new Date(item.date).toLocaleDateString()
                  : "Not available"}
              </p>

              <p>
                Status: {item.status || "Pending"}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default LeaveConflictWarning;