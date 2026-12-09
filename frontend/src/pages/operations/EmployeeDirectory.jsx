import React, { useEffect, useState } from "react";
import { searchEmployees } from "../../services/operationalService";
import "./Operations.css";

export default function EmployeeDirectory() {
  const [employees, setEmployees] = useState([]);

  const [search, setSearch] = useState("");
  const [skill, setSkill] = useState("");
  const [department, setDepartment] = useState("");
  const [availability, setAvailability] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const loadEmployees = async (e) => {
    if (e) e.preventDefault();

    try {
      setLoading(true);
      setError("");

      const response = await searchEmployees({
        search: search.trim(),
        skill: skill.trim(),
        department: department.trim(),
        availability
      });

      const result =
        response.data.employees || response.data;

      setEmployees(
        Array.isArray(result) ? result : []
      );
    } catch (err) {
      setEmployees([]);

      setError(
        err.response?.data?.message ||
        "Unable to load employee directory"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmployees();
  }, []);

  const clearFilters = () => {
    setSearch("");
    setSkill("");
    setDepartment("");
    setAvailability("");
  };

  const handleClear = async () => {
    clearFilters();

    try {
      setLoading(true);
      setError("");

      const response = await searchEmployees({
        search: "",
        skill: "",
        department: "",
        availability: ""
      });

      const result =
        response.data.employees || response.data;

      setEmployees(
        Array.isArray(result) ? result : []
      );
    } catch (err) {
      setEmployees([]);
      setError(
        err.response?.data?.message ||
        "Unable to load employee directory"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="operations-page">

      <h1>Employee Directory & Skill Matrix</h1>

      <p>
        Find employees by department, skills and availability.
      </p>

      {/* SEARCH FILTERS */}

      <div className="operations-card operations-filters">

        <form onSubmit={loadEmployees}>

          <input
            type="text"
            placeholder="Search employee name or ID"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <input
            type="text"
            placeholder="Search skill e.g. React"
            value={skill}
            onChange={(e) => setSkill(e.target.value)}
          />

          <input
            type="text"
            placeholder="Department"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
          />

          <select
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
          >
            <option value="">All availability</option>
            <option value="Available">Available</option>
            <option value="Busy">Busy</option>
            <option value="On Leave">On Leave</option>
          </select>

          <button type="submit" disabled={loading}>
            {loading ? "Searching..." : "Search"}
          </button>

          <button
            type="button"
            onClick={handleClear}
            disabled={loading}
          >
            Clear Filters
          </button>

        </form>

      </div>

      {/* ERROR */}

      {error && (
        <p className="operations-error">{error}</p>
      )}

      {/* EMPLOYEE GRID */}

      {loading ? (
        <p>Loading employees...</p>
      ) : (
        <div className="employee-grid">

          {employees.map((profile, index) => {
            const employee = profile.employee || {};
            const skills = Array.isArray(profile.skills)
              ? profile.skills
              : [];

            return (
              <div
                className="operations-card employee-card"
                key={employee._id || index}
              >

                <h3>{employee.name || "Unknown Employee"}</h3>

                <p>
                  Employee ID: {employee.employeeId || "N/A"}
                </p>

                <p>
                  Designation: {employee.designation || "N/A"}
                </p>

                <p>
                  Department: {employee.department || "N/A"}
                </p>

                <p>
                  Email: {employee.email || "N/A"}
                </p>

                <span
                  className={`availability ${
                    profile.availability === "On Leave"
                      ? "on-leave"
                      : String(profile.availability || "")
                          .toLowerCase()
                          .replace(/\s+/g, "-")
                  }`}
                >
                  {profile.availability || "Not specified"}
                </span>

                <h4>Technical Skills</h4>

                <div className="skill-tags">

                  {skills.length > 0 ? (
                    skills.map((item, skillIndex) => (
                      <span key={item._id || skillIndex}>
                        {item.name || "Skill"}
                        {" · "}
                        {item.level || "Not specified"}
                      </span>
                    ))
                  ) : (
                    <p>No skills added.</p>
                  )}

                </div>

              </div>
            );
          })}

        </div>
      )}

      {!loading && !error && employees.length === 0 && (
        <p>No matching employee profiles found.</p>
      )}

    </div>
  );
}