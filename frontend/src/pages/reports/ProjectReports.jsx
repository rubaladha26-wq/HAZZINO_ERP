
import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import "./Reports.css";

const API = "http://localhost:5000/api/reports";

const config = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`
  }
});

export default function ProjectReports() {
  const [projects, setProjects] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // LOAD PROJECT AND WORKLOAD REPORTS
  const loadReports = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please login again. Token not found.");
      }

      const [projectResponse, workloadResponse] =
        await Promise.all([
          axios.get(`${API}/projects`, config()),
          axios.get(`${API}/workload`, config())
        ]);

      const projectData = projectResponse.data;
      const workloadData = workloadResponse.data;

      setProjects(
        Array.isArray(projectData)
          ? projectData
          : Array.isArray(projectData?.projects)
            ? projectData.projects
            : []
      );

      setEmployees(
        Array.isArray(workloadData)
          ? workloadData
          : Array.isArray(workloadData?.employees)
            ? workloadData.employees
            : []
      );
    } catch (err) {
      console.error("Project Reports Error:", err);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to load analytics"
      );

      setProjects([]);
      setEmployees([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  // SAFE NUMBER CONVERSION
  const getNumber = (value) => {
    const number = Number(value);
    return Number.isFinite(number) ? number : 0;
  };

  // PROJECT STATISTICS
  const totalTasks = projects.reduce(
    (sum, item) => sum + getNumber(item.totalTasks),
    0
  );

  const completedTasks = projects.reduce(
    (sum, item) => sum + getNumber(item.completedTasks),
    0
  );

  const overdueTasks = projects.reduce(
    (sum, item) => sum + getNumber(item.overdueTasks),
    0
  );

  const estimatedHours = projects.reduce(
    (sum, item) => sum + getNumber(item.estimatedHours),
    0
  );

  const actualHours = projects.reduce(
    (sum, item) => sum + getNumber(item.actualHours),
    0
  );

  return (
    <div className="report-page">
      <h1>Project & Productivity Dashboard</h1>

      <p>Admin / Director analytics overview</p>

      {/* ERROR MESSAGE */}
      {error && (
        <p className="report-error">
          {error}
        </p>
      )}

      {/* REFRESH BUTTON */}
      <div className="report-card">
        <button
          type="button"
          onClick={loadReports}
          disabled={loading}
        >
          {loading ? "Loading..." : "Refresh Reports"}
        </button>
      </div>

      {/* LOADING */}
      {loading && (
        <p>Loading project analytics...</p>
      )}

      {!loading && (
        <>
          {/* PROJECT STATISTICS */}
          <div className="report-stat-grid">
            <div className="report-stat">
              <h3>Total Tasks</h3>
              <strong>{totalTasks}</strong>
            </div>

            <div className="report-stat">
              <h3>Completed Tasks</h3>
              <strong>{completedTasks}</strong>
            </div>

            <div className="report-stat">
              <h3>Overdue Tasks</h3>
              <strong>{overdueTasks}</strong>
            </div>

            <div className="report-stat">
              <h3>Projects</h3>
              <strong>{projects.length}</strong>
            </div>
          </div>

          {/* PROJECT COMPLETION */}
          <div className="report-card">
            <h2>Project Completion & Bottlenecks</h2>

            <div className="report-table-wrap">
              <table className="report-table">
                <thead>
                  <tr>
                    <th>Project</th>
                    <th>Total Tasks</th>
                    <th>Completed</th>
                    <th>Overdue</th>
                    <th>Completion</th>
                  </tr>
                </thead>

                <tbody>
                  {projects.length > 0 ? (
                    projects.map((project, index) => {
                      const completionRate = Math.min(
                        100,
                        Math.max(
                          0,
                          getNumber(project.completionRate)
                        )
                      );

                      return (
                        <tr
                          key={project.projectId || index}
                        >
                          <td>
                            {project.projectName || "-"}
                          </td>

                          <td>
                            {getNumber(project.totalTasks)}
                          </td>

                          <td>
                            {getNumber(project.completedTasks)}
                          </td>

                          <td>
                            {getNumber(project.overdueTasks)}
                          </td>

                          <td>
                            <div className="progress-track">
                              <div
                                className="progress-value"
                                style={{
                                  width: `${completionRate}%`
                                }}
                              />
                            </div>

                            {completionRate.toFixed(1)}%
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="5">
                        No project records found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* ESTIMATED VS ACTUAL HOURS */}
          <div className="report-card">
            <h2>Estimated vs Actual Hours</h2>

            <div className="report-stat-grid">
              <div className="report-stat">
                <h3>Estimated Hours</h3>
                <strong>
                  {estimatedHours.toFixed(2)}
                </strong>
              </div>

              <div className="report-stat">
                <h3>Actual Hours</h3>
                <strong>
                  {actualHours.toFixed(2)}
                </strong>
              </div>

              <div className="report-stat">
                <h3>Difference</h3>
                <strong>
                  {(actualHours - estimatedHours).toFixed(2)}
                </strong>
              </div>
            </div>
          </div>

          {/* EMPLOYEE WORKLOAD */}
          <div className="report-card">
            <h2>Employee Workload Distribution</h2>

            <div className="report-table-wrap">
              <table className="report-table">
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Department</th>
                    <th>Active Tasks</th>
                    <th>Overdue Tasks</th>
                    <th>Estimated Hours</th>
                  </tr>
                </thead>

                <tbody>
                  {employees.length > 0 ? (
                    employees.map((employee, index) => (
                      <tr
                        key={employee.employeeId || index}
                      >
                        <td>
                          {employee.employeeName || "-"}
                        </td>

                        <td>
                          {employee.department || "-"}
                        </td>

                        <td>
                          {getNumber(employee.activeTasks)}
                        </td>

                        <td>
                          {getNumber(employee.overdueTasks)}
                        </td>

                        <td>
                          {getNumber(employee.estimatedHours).toFixed(2)}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5">
                        No employee workload records found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
