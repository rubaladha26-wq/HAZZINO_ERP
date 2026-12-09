import React, { useEffect, useState } from "react";

import {
  getWorkload,
  calculateWorkload
} from "../../services/operationalService";

import "./Operations.css";

export default function WorkloadPage() {
  const [employees, setEmployees] = useState([]);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState(false);

  // LOAD WORKLOAD DATA
  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getWorkload();

      const result =
        response.data.employees || response.data;

      setEmployees(
        Array.isArray(result) ? result : []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load workload"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // RECALCULATE WORKLOAD
  const refreshWorkload = async () => {
    try {
      setCalculating(true);
      setError("");
      setSuccess("");

      await calculateWorkload();

      await loadData();

      setSuccess("Workload recalculated successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Workload calculation failed"
      );
    } finally {
      setCalculating(false);
    }
  };

  return (
    <div className="operations-page">

      <h1>Employee Bandwidth & Workload Radar</h1>

      <p>
        Monitor active tasks and estimated working hours.
      </p>

      {/* RECALCULATE BUTTON */}

      <button
        type="button"
        onClick={refreshWorkload}
        disabled={calculating || loading}
      >
        {calculating
          ? "Calculating..."
          : "Recalculate Workload"}
      </button>

      {/* MESSAGES */}

      {error && (
        <p className="operations-error">{error}</p>
      )}

      {success && (
        <p className="operations-success">{success}</p>
      )}

      {/* WORKLOAD DATA */}

      {loading ? (
        <p>Loading workload data...</p>
      ) : employees.length === 0 ? (
        <p>No workload data available.</p>
      ) : (
        <div className="employee-grid">

          {employees.map((item, index) => {

            const employee = item.employee || {};

            const utilization = Number(item.utilization) || 0;

            const status = item.status || "Unknown";

            return (
              <div
                className="operations-card workload-card"
                key={item._id || employee._id || index}
              >

                <h3>
                  {employee.name || "Unknown Employee"}
                </h3>

                <p>
                  {employee.department || "No Department"}
                </p>

                <div className="workload-utilization">
                  <h2>{utilization}%</h2>
                  <span>Utilization</span>
                </div>

                <div className="workload-details">

                  <p>
                    <strong>Active Tasks:</strong>{" "}
                    {item.activeTasks ?? 0}
                  </p>

                  <p>
                    <strong>Estimated Hours:</strong>{" "}
                    {item.estimatedHours ?? 0}
                  </p>

                  <p>
                    <strong>Capacity:</strong>{" "}
                    {item.capacityHours ?? 0}
                  </p>

                </div>

                <span
                  className={`availability ${
                    status.toLowerCase().replace(/\s+/g, "-")
                  }`}
                >
                  {status}
                </span>

                <p className="workload-message">
                  {item.message || "No additional information"}
                </p>

              </div>
            );
          })}

        </div>
      )}

    </div>
  );
}