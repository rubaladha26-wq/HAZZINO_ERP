
import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { Link, useParams } from "react-router-dom";

const API = "http://localhost:5000/api/workspaces";

const getConfig = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`
  }
});

export default function WorkspaceDetails() {
  const { id } = useParams();

  const [workspace, setWorkspace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadWorkspace = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `${API}/${id}`,
        getConfig()
      );

      setWorkspace(response.data?.workspace || response.data);
    } catch (err) {
      console.error("Workspace Details Error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load workspace details."
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  if (loading) {
    return (
      <div className="workspace-page">
        <p>Loading workspace details...</p>
      </div>
    );
  }

  if (error || !workspace) {
    return (
      <div className="workspace-page">
        <p className="report-error">
          {error || "Workspace not found."}
        </p>

        <button type="button" onClick={loadWorkspace}>
          Retry
        </button>

        <Link to="/workspaces">Back to Workspaces</Link>
      </div>
    );
  }

  const members = Array.isArray(workspace.members)
    ? workspace.members
    : [];

  return (
    <div className="workspace-page">
      <Link to="/workspaces">
        ← Back to Workspaces
      </Link>

      <div className="report-card">
        <h1>{workspace.name || "Workspace Details"}</h1>

        <p>
          {workspace.description || "No description available."}
        </p>

        <p>
          <strong>Status:</strong>{" "}
          {workspace.status || "Active"}
        </p>

        <p>
          <strong>Created At:</strong>{" "}
          {workspace.createdAt
            ? new Date(workspace.createdAt).toLocaleString()
            : "-"}
        </p>

        <p>
          <strong>Updated At:</strong>{" "}
          {workspace.updatedAt
            ? new Date(workspace.updatedAt).toLocaleString()
            : "-"}
        </p>
      </div>

      <div className="report-card">
        <h2>Workspace Members</h2>

        {members.length > 0 ? (
          <div className="report-table-wrap">
            <table className="report-table">
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Email</th>
                  <th>Role</th>
                </tr>
              </thead>

              <tbody>
                {members.map((member, index) => {
                  const user = member.user || member;

                  return (
                    <tr key={member._id || user._id || index}>
                      <td>{user.name || user.employeeName || "-"}</td>
                      <td>{user.email || "-"}</td>
                      <td>{member.role || "-"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p>No workspace members found.</p>
        )}
      </div>
    </div>
  );
}
