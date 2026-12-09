import React, { useEffect, useState } from "react";
import API from "../api/axios";
import "./ActionItem.css";

const ActionItem = ({ meetingId }) => {
  const [actionItems, setActionItems] = useState([]);
  const [formData, setFormData] = useState({
    title: "",
    assignedTo: "",
    dueDate: ""
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (meetingId) {
      fetchActionItems();
    }
  }, [meetingId]);

  const fetchActionItems = async () => {
    try {
      const response = await API.get(
        `/meetings/${meetingId}/action-items`
      );

      setActionItems(
        response.data.actionItems || response.data
      );
    } catch (err) {
      setError("Failed to load action items");
      console.error(err);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleAdd = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      setError("Please enter action item title");
      return;
    }

    try {
      setLoading(true);
      setError("");

      await API.post(
        `/meetings/${meetingId}/action-items`,
        formData
      );

      setFormData({
        title: "",
        assignedTo: "",
        dueDate: ""
      });

      await fetchActionItems();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to add action item"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async (itemId) => {
    try {
      await API.put(
        `/meetings/action-items/${itemId}/complete`
      );

      await fetchActionItems();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to update action item"
      );
    }
  };

  return (
    <div className="action-item-container">
      <h2>Meeting Action Items</h2>

      {error && <p className="action-error">{error}</p>}

      <form onSubmit={handleAdd} className="action-form">
        <input
          type="text"
          name="title"
          placeholder="Enter action item"
          value={formData.title}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="assignedTo"
          placeholder="Assigned user ID"
          value={formData.assignedTo}
          onChange={handleChange}
        />

        <input
          type="date"
          name="dueDate"
          value={formData.dueDate}
          onChange={handleChange}
        />

        <button type="submit" disabled={loading}>
          {loading ? "Adding..." : "Add Action"}
        </button>
      </form>

      <div className="action-list">
        {actionItems.length === 0 ? (
          <p>No action items found.</p>
        ) : (
          actionItems.map((item) => (
            <div className="action-card" key={item._id}>
              <div>
                <h4>{item.title}</h4>

                <p>
                  Assigned To:{" "}
                  {item.assignedTo?.name ||
                    item.assignedTo ||
                    "Not assigned"}
                </p>

                <p>
                  Due Date:{" "}
                  {item.dueDate
                    ? new Date(item.dueDate).toLocaleDateString()
                    : "Not set"}
                </p>

                <span
                  className={
                    item.status === "Completed"
                      ? "action-completed"
                      : "action-pending"
                  }
                >
                  {item.status || "Pending"}
                </span>
              </div>

              {item.status !== "Completed" && (
                <button
                  type="button"
                  onClick={() => handleComplete(item._id)}
                >
                  Mark Complete
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ActionItem;