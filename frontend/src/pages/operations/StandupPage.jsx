import React, { useEffect, useState } from "react";
import API from "../../api/axios";
import "./Standup.css";

export default function StandupPage() {
  const [standups, setStandups] = useState([]);

  const [form, setForm] = useState({
    yesterdayWork: "",
    todayPlan: "",
    blockers: ""
  });

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // LOAD MY STANDUPS
  const loadStandups = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/standups/my");

      const result =
        response.data.standups || response.data;

      setStandups(
        Array.isArray(result) ? result : []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load standup updates"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStandups();
  }, []);

  // HANDLE INPUT
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  // SUBMIT STANDUP
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      !form.yesterdayWork.trim() ||
      !form.todayPlan.trim()
    ) {
      setError(
        "Please enter yesterday's work and today's plan"
      );
      return;
    }

    try {
      setSubmitting(true);

      await API.post("/standups", {
        yesterdayWork: form.yesterdayWork.trim(),
        todayPlan: form.todayPlan.trim(),
        blockers: form.blockers.trim()
      });

      setSuccess("Standup submitted successfully!");

      setForm({
        yesterdayWork: "",
        todayPlan: "",
        blockers: ""
      });

      await loadStandups();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to submit standup"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="standup-page">

      <div className="standup-header">
        <div>
          <h1>Daily Standup</h1>
          <p>
            Share your progress, today's plan and blockers.
          </p>
        </div>
      </div>

      {error && (
        <p className="standup-error">{error}</p>
      )}

      {success && (
        <p className="standup-success">{success}</p>
      )}

      {/* STANDUP FORM */}

      <div className="standup-card">

        <h2>Submit Daily Update</h2>

        <form onSubmit={handleSubmit}>

          <label>What did you complete yesterday? *</label>

          <textarea
            name="yesterdayWork"
            value={form.yesterdayWork}
            onChange={handleChange}
            placeholder="Describe your completed work..."
            rows="4"
            required
          />

          <label>What will you do today? *</label>

          <textarea
            name="todayPlan"
            value={form.todayPlan}
            onChange={handleChange}
            placeholder="Describe your plan for today..."
            rows="4"
            required
          />

          <label>Any blockers or challenges?</label>

          <textarea
            name="blockers"
            value={form.blockers}
            onChange={handleChange}
            placeholder="Mention blockers or write No blockers..."
            rows="3"
          />

          <button
            type="submit"
            disabled={submitting}
          >
            {submitting ? "Submitting..." : "Submit Standup"}
          </button>

        </form>

      </div>

      {/* MY STANDUP HISTORY */}

      <div className="standup-history">

        <h2>My Standup History</h2>

        {loading ? (
          <p>Loading standups...</p>
        ) : standups.length === 0 ? (
          <p>No standup updates found.</p>
        ) : (
          standups.map((item, index) => (
            <div
              className="standup-card"
              key={item._id || index}
            >

              <div className="standup-card-header">
                <h3>
                  {item.createdAt
                    ? new Date(item.createdAt).toLocaleDateString()
                    : "Standup Update"}
                </h3>
              </div>

              <div className="standup-section">
                <h4>Yesterday's Work</h4>
                <p>
                  {item.yesterdayWork || "Not provided"}
                </p>
              </div>

              <div className="standup-section">
                <h4>Today's Plan</h4>
                <p>
                  {item.todayPlan || "Not provided"}
                </p>
              </div>

              <div className="standup-section">
                <h4>Blockers</h4>
                <p>
                  {item.blockers || "No blockers"}
                </p>
              </div>

            </div>
          ))
        )}

      </div>

    </div>
  );
}