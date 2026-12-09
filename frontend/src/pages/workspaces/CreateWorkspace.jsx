
import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API = "http://localhost:5000/api/workspaces";

const getConfig = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`
  }
});

export default function CreateWorkspace() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Workspace name is required.");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        API,
        {
          name: name.trim(),
          description: description.trim()
        },
        getConfig()
      );

      const workspace = response.data?.workspace || response.data;

      if (workspace?._id) {
        navigate(`/workspaces/${workspace._id}`);
      } else {
        navigate("/workspaces");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to create workspace."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="workspace-page">
      <h1>Create Workspace</h1>
      <p>Create a new workspace for your team.</p>

      {error && <p className="report-error">{error}</p>}

      <form className="report-card" onSubmit={handleSubmit}>
        <label>Workspace Name</label>

        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter workspace name"
          required
        />

        <label>Description</label>

        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Enter workspace description"
          rows="5"
        />

        <button type="submit" disabled={loading}>
          {loading ? "Creating..." : "Create Workspace"}
        </button>

        <button
          type="button"
          onClick={() => navigate("/workspaces")}
        >
          Cancel
        </button>
      </form>
    </div>
  );
}
