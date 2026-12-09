
import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import "./Reports.css";

const API = "http://localhost:5000/api/reports";

const config = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`
  }
});

export default function HRReports() {
  const now = new Date();

  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());

  const [report, setReport] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // LOAD HR REPORT
  const loadReport = useCallback(async () => {
    if (!Number.isInteger(month) || month < 1 || month > 12) {
      setError("Please select a valid month.");
      return;
    }

    if (!Number.isInteger(year) || year < 2000 || year > 2100) {
      setError("Please enter a valid year.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please login again. Token not found.");
      }

      const response = await axios.get(`${API}/hr`, {
        ...config(),
        params: { month, year }
      });

      setReport(response.data);
    } catch (err) {
      console.error("HR Report Error:", err);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to load HR report"
      );

      setReport(null);
    } finally {
      setLoading(false);
    }
  }, [month, year]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  // SAFE EMPLOYEE ARRAY
  const employees = Array.isArray(report?.employees)
    ? report.employees
    : [];

  // DOWNLOAD CSV
  const downloadCSV = () => {
    if (!employees.length) {
      setError("No employee records available to download.");
      return;
    }

    const columns = [
      "employeeId",
      "employeeName",
      "department",
      "presentDays",
      "absentDays",
      "leaveDays",
      "approvedLeaveRecords",
      "dsrSubmitted"
    ];

    const escapeCSV = (value) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const rows = [
      columns.join(","),
      ...employees.map((employee) =>
        columns
          .map((column) => escapeCSV(employee[column]))
          .join(",")
      )
    ];

    const blob = new Blob(
      ["\uFEFF" + rows.join("\n")],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `HR-Report-${month}-${year}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
  };

  return (
    <div className="report-page">
      <h1>HR & Attendance Reports</h1>

      <p>
        Monthly attendance, leave and DSR compliance.
      </p>

      {/* FILTER SECTION */}
      <div className="report-card report-filter">
        <label>
          Month

          <select
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
          >
            {Array.from({ length: 12 }, (_, index) => (
              <option key={index + 1} value={index + 1}>
                {new Date(2000, index).toLocaleString("en", {
                  month: "long"
                })}
              </option>
            ))}
          </select>
        </label>

        <label>
          Year

          <input
            type="number"
            min="2000"
            max="2100"
            value={year}
            onChange={(e) => {
              const value = e.target.value;
              setYear(value === "" ? "" : Number(value));
            }}
          />
        </label>

        <button
          type="button"
          onClick={loadReport}
          disabled={loading}
        >
          {loading ? "Loading..." : "Refresh Report"}
        </button>

        <button
          type="button"
          onClick={downloadCSV}
          disabled={loading || !employees.length}
        >
          Download CSV
        </button>
      </div>

      {/* ERROR */}
      {error && (
        <p className="report-error">
          {error}
        </p>
      )}

      {/* LOADING */}
      {loading && (
        <p>Loading HR report...</p>
      )}

      {/* REPORT TABLE */}
      {!loading && report && (
        <div className="report-card">
          <h2>
            Monthly Report – {report.month ?? month}/
            {report.year ?? year}
          </h2>

          <div className="report-table-wrap">
            <table className="report-table">
              <thead>
                <tr>
                  <th>Employee ID</th>
                  <th>Employee</th>
                  <th>Department</th>
                  <th>Present</th>
                  <th>Absent</th>
                  <th>On Leave</th>
                  <th>Approved Leave Records</th>
                  <th>DSR Submitted</th>
                </tr>
              </thead>

              <tbody>
                {employees.length > 0 ? (
                  employees.map((employee, index) => (
                    <tr
                      key={employee.employeeId || index}
                    >
                      <td>{employee.employeeId || "-"}</td>
                      <td>{employee.employeeName || "-"}</td>
                      <td>{employee.department || "-"}</td>
                      <td>{employee.presentDays ?? 0}</td>
                      <td>{employee.absentDays ?? 0}</td>
                      <td>{employee.leaveDays ?? 0}</td>
                      <td>{employee.approvedLeaveRecords ?? 0}</td>
                      <td>{employee.dsrSubmitted ?? 0}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8">
                      No employee records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
