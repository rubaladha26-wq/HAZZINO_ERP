import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import "./Operations.css";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function ClientMilestones() {
  const { token } = useParams();

  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    const loadMilestones = async () => {
      if (!token) {
        setError("Client share token is missing");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const response = await axios.get(
          `${API_URL}/client-shares/public/${encodeURIComponent(token)}`,
          {
            signal: controller.signal
          }
        );

        setData(response.data);
      } catch (err) {
        if (err.name === "CanceledError") return;

        setError(
          err.response?.data?.message ||
          "This client link is invalid or expired"
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadMilestones();

    return () => {
      controller.abort();
    };
  }, [token]);

  if (loading) {
    return (
      <div className="operations-page">
        <p>Loading milestones...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="operations-page">
        <h2>Client Project View</h2>
        <p className="operations-error">{error}</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="operations-page">
        <p>Project information not available.</p>
      </div>
    );
  }

  const milestones = Array.isArray(data.milestones)
    ? data.milestones
    : [];

  return (
    <div className="operations-page client-view">

      <h1>{data.projectName || "Client Project"}</h1>

      <p>Project Milestone Progress</p>

      {milestones.length > 0 ? (
        milestones.map((milestone, index) => (
          <div
            className="operations-card"
            key={milestone._id || index}
          >
            <h3>{milestone.title}</h3>

            <p>
              {milestone.description || "No description available"}
            </p>

            <span className="availability">
              {milestone.status || "Not started"}
            </span>

            <p>
              <strong>Due Date:</strong>{" "}
              {milestone.dueDate
                ? new Date(milestone.dueDate).toLocaleDateString()
                : "Not specified"}
            </p>
          </div>
        ))
      ) : (
        <p>No milestones have been published yet.</p>
      )}

      <p className="client-footer">
        This is a read-only project milestone page.
      </p>

    </div>
  );
}