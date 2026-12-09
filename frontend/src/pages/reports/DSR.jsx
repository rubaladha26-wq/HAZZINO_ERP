
import React, { useEffect, useState } from "react";
import axios from "axios";
import "./Reports.css";

const API = "http://localhost:5000/api/reports";

const config = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`
  }
});

export default function DSR() {
  const [report, setReport] = useState(null);
  const [summary, setSummary] = useState("");
  const [blockers, setBlockers] = useState("");
  const [plannedNext, setPlannedNext] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadDraft = async () => {
    try {
      const response = await axios.get(
        `${API}/dsr/draft`,
        config()
      );

      setReport(response.data);
      setSummary(response.data.summary || "");
      setBlockers(response.data.blockers || "");
      setPlannedNext(response.data.plannedNext || "");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load DSR");
    }
  };

  useEffect(() => {
    loadDraft();
  }, []);

  const submitReport = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      await axios.post(
        `${API}/dsr/submit`,
        {
          reportDate: report.reportDate,
          summary,
          blockers,
          plannedNext
        },
        config()
      );

      setMessage("Daily Status Report submitted successfully");
      loadDraft();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to submit DSR"
      );
    }
  };

  if (!report) {
    return <div className="report-page">Loading DSR...</div>;
  }

  const submitted = report.status === "Submitted";

  return (
    <div className="report-page">
      <h1>Daily Status Report</h1>
      <p>Review your daily task activity and submit your report.</p>

      {error && <p className="report-error">{error}</p>}
      {message && <p className="report-success">{message}</p>}

      <div className="report-card">
        <h2>Automatically Collected Tasks</h2>

        <h3>Completed Tasks</h3>
        {report.completedTasks.length ? (
          report.completedTasks.map((item, index) => (
            <div className="report-task" key={item.task || index}>
              <span>{item.title}</span>
              <span className="status-completed">Completed</span>
            </div>
          ))
        ) : (
          <p>No completed task activity found.</p>
        )}

        <h3>Ongoing Tasks</h3>
        {report.ongoingTasks.length ? (
          report.ongoingTasks.map((item, index) => (
            <div className="report-task" key={item.task || index}>
              <span>{item.title}</span>
              <span className="status-pending">Ongoing</span>
            </div>
          ))
        ) : (
          <p>No ongoing task activity found.</p>
        )}
      </div>

      <form className="report-card" onSubmit={submitReport}>
        <h2>Your Daily Summary</h2>

        <label>Completed work summary</label>
        <textarea
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder="What work did you complete today?"
          disabled={submitted}
          required
        />

        <label>Blockers / Issues</label>
        <textarea
          value={blockers}
          onChange={(e) => setBlockers(e.target.value)}
          placeholder="Mention any problems or blockers..."
          disabled={submitted}
        />

        <label>Plan for next working day</label>
        <textarea
          value={plannedNext}
          onChange={(e) => setPlannedNext(e.target.value)}
          placeholder="What will you work on next?"
          disabled={submitted}
        />

        {submitted ? (
          <p className="report-success">
            Your DSR has already been submitted.
          </p>
        ) : (
          <button type="submit">Submit Daily Report</button>
        )}
      </form>
    </div>
  );
}
