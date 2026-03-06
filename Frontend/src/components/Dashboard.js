import React, { useEffect, useState } from "react";
import Charts from "./Charts.js";

const API = "http://localhost:8080/api/logs";

function Dashboard({ refreshKey = 0 }) {
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    fetch(`${API}/history`)
      .then((res) => res.json())
      .then((data) => setJobs(data))
      .catch((err) => console.error("History fetch error:", err));
  }, [refreshKey]);

  const totals = jobs.reduce(
    (acc, j) => {
      if (j.result) {
        try {
          // Parse result as JSON
          const details =
            typeof j.result === "string" ? JSON.parse(j.result) : j.result;

          // Handle new format with errorCount, warnCount, exceptionCount
          acc.errors += details.errorCount || 0;
          acc.warnings += details.warnCount || 0;
          acc.exceptions += details.exceptionCount || 0;
        } catch (e) {
          // Fallback parsing for non-JSON results
          const text =
            typeof j.result === "string" ? j.result : String(j.result);
          const n = parseInt(text, 10);
          if (!isNaN(n)) {
            acc.errors += n;
          } else {
            const parts = text
              .split(/[,\s]+/)
              .map((s) => parseInt(s, 10))
              .filter((v) => !isNaN(v));
            if (parts.length >= 1) {
              acc.errors += parts[0] || 0;
              acc.warnings += parts[1] || 0;
              acc.exceptions += parts[2] || 0;
            }
          }
        }
      }
      return acc;
    },
    { errors: 0, warnings: 0, exceptions: 0 },
  );

  return (
    <div className="dashboard-container">
      <div className="dashboard-header-pro">
        <h1 className="hero-title">System Overview</h1>
      </div>

      <div className="stat-grid">
        <div className="pro-stat-card accent-red">
          <label>Critical Errors</label>
          <span className="big-val">{totals.errors}</span>
        </div>
        <div className="pro-stat-card accent-yellow">
          <label>System Warnings</label>
          <span className="big-val">{totals.warnings}</span>
        </div>
        <div className="pro-stat-card accent-blue">
          <label>Runtime Exceptions</label>
          <span className="big-val">{totals.exceptions}</span>
        </div>
      </div>

      <div style={{ marginTop: "2rem" }}>
        <Charts jobs={jobs} />
      </div>
    </div>
  );
}

export default Dashboard;

