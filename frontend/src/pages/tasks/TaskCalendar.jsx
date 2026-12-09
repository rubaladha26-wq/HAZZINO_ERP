
import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const API = "http://localhost:5000/api/tasks";

export default function TaskCalendar() {
  const [tasks, setTasks] = useState([]);
  const [month, setMonth] = useState(new Date().getMonth());
  const [year, setYear] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadTasks = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(API, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`
        }
      });

      const data = response.data;

      setTasks(
        Array.isArray(data)
          ? data
          : Array.isArray(data.tasks)
            ? data.tasks
            : []
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load calendar tasks."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const calendarDays = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1)
  ];

  const getTasksForDay = (day) => {
    if (!day) return [];

    return tasks.filter((task) => {
      if (!task.dueDate) return false;

      const date = new Date(task.dueDate);

      return (
        date.getDate() === day &&
        date.getMonth() === month &&
        date.getFullYear() === year
      );
    });
  };

  const changeMonth = (direction) => {
    const date = new Date(year, month + direction, 1);
    setMonth(date.getMonth());
    setYear(date.getFullYear());
  };

  if (loading) return <p>Loading task calendar...</p>;

  return (
    <div className="report-page">
      <h1>Task Calendar</h1>

      {error && <p className="report-error">{error}</p>}

      <div className="report-card">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px"
          }}
        >
          <button type="button" onClick={() => changeMonth(-1)}>
            Previous
          </button>

          <h2>
            {new Date(year, month).toLocaleString("en", {
              month: "long",
              year: "numeric"
            })}
          </h2>

          <button type="button" onClick={() => changeMonth(1)}>
            Next
          </button>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
            gap: "6px"
          }}
        >
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
            (day) => (
              <strong key={day} style={{ textAlign: "center" }}>
                {day}
              </strong>
            )
          )}

          {calendarDays.map((day, index) => (
            <div
              key={index}
              style={{
                minHeight: "100px",
                padding: "6px",
                border: "1px solid #ccc",
                borderRadius: "6px",
                minWidth: 0
              }}
            >
              {day && (
                <>
                  <strong>{day}</strong>

                  {getTasksForDay(day).map((task) => (
                    <div
                      key={task._id}
                      style={{
                        marginTop: "6px",
                        padding: "4px",
                        background: "#e0ecff",
                        borderRadius: "4px",
                        overflowWrap: "anywhere",
                        fontSize: "12px"
                      }}
                    >
                      <Link to={`/tasks/${task._id}`}>
                        {task.title}
                      </Link>
                    </div>
                  ))}
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
