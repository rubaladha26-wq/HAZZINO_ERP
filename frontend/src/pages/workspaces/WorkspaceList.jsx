
import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

const API = "http://localhost:5000/api/workspaces";

const getConfig = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`
  }
});

export default function WorkspaceList() {
  const navigate = useNavigate();

  const [workspaces, setWorkspaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadWorkspaces = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(API, getConfig());

      const data = response.data;

      setWorkspaces(
        Array.isArray(data)
          ? data
          : Array.isArray(data?.workspaces)
            ? data.workspaces
            : []
      );
    } catch (err) {
      console.error("Workspace List Error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load workspaces."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWorkspaces();
  }, [loadWorkspaces]);

  return (
    <div className="workspace-page">
      <div className="workspace-header">
        <div>
          <h1>Workspaces</h1>
          <p>Manage your team workspaces.</p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/workspaces/create")}
        >
          + Create Workspace
        </button>
      </div>

      {error && (
        <div className="report-error">
          {error}
          <button type="button" onClick={loadWorkspaces}>
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <p>Loading workspaces...</p>
      ) : workspaces.length === 0 ? (
        <div className="report-card">
          <h3>No Workspaces Found</h3>
          <p>Create your first workspace to get started.</p>
        </div>
      ) : (
        <div className="workspace-grid">
          {workspaces.map((workspace, index) => (
            <div
              className="report-card"
              key={workspace._id || index}
            >
              <h2>{workspace.name || "Untitled Workspace"}</h2>

              <p>
                {workspace.description || "No description available."}
              </p>

              <p>
                <strong>Status:</strong>{" "}
                {workspace.status || "Active"}
              </p>

              <p>
                <strong>Created:</strong>{" "}
                {workspace.createdAt
                  ? new Date(workspace.createdAt).toLocaleDateString()
                  : "-"}
              </p>

              {workspace._id && (
                <Link to={`/workspaces/${workspace._id}`}>
                  View Workspace
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
