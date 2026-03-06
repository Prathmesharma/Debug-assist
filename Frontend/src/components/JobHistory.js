import React, { useEffect, useState } from "react";
import { useToast } from "../context/useToast";

const API = "http://localhost:8080/api/logs";

function JobHistory({ refreshKey }) {
  const [jobs, setJobs] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [errorFilter, setErrorFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const toast = useToast();

  useEffect(() => {
    fetch(`${API}/history`)
      .then((res) => res.json())
      .then((data) => {
        setJobs(data);
        setCurrentPage(1); // Reset to first page on data load
      })
      .catch((err) => {
        console.error("History fetch error:", err);
        toast.error("Failed to load job history");
      });
  }, [refreshKey, toast]);

  // Filter jobs based on search and filters
  const filteredJobs = jobs.filter((j) => {
    const matchesSearch =
      j.jobId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      j.status.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === "all" || j.status === statusFilter;

    let metrics = { errorCount: 0, warnCount: 0, exceptionCount: 0 };
    if (j.result) {
      try {
        metrics =
          typeof j.result === "string" ? JSON.parse(j.result) : j.result;
      } catch (e) {
        const text = typeof j.result === "string" ? j.result : String(j.result);
        const n = parseInt(text, 10);
        if (!isNaN(n)) {
          metrics = { errorCount: n, warnCount: 0, exceptionCount: 0 };
        } else {
          const parts = text
            .split(/[,\s]+/)
            .map((s) => parseInt(s, 10))
            .filter((v) => !isNaN(v));
          if (parts.length >= 1) {
            metrics = {
              errorCount: parts[0] || 0,
              warnCount: parts[1] || 0,
              exceptionCount: parts[2] || 0,
            };
          }
        }
      }
    }

    let matchesErrors = true;
    if (errorFilter === "high") {
      matchesErrors = metrics.errorCount >= 10;
    } else if (errorFilter === "medium") {
      matchesErrors = metrics.errorCount >= 5 && metrics.errorCount < 10;
    } else if (errorFilter === "low") {
      matchesErrors = metrics.errorCount > 0 && metrics.errorCount < 5;
    } else if (errorFilter === "none") {
      matchesErrors = metrics.errorCount === 0;
    }

    return matchesSearch && matchesStatus && matchesErrors;
  });

  // Pagination calculations
  const totalPages = Math.ceil(filteredJobs.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedJobs = filteredJobs.slice(startIndex, endIndex);

  // Reset to first page when filters change
  const handleFilterChange = (filterSetter, value) => {
    filterSetter(value);
    setCurrentPage(1);
  };

  return (
    <div className="history-container animate-fade-in">
      {/* Search and Filter Bar */}
      <div className="filter-section pro-card" style={{ marginBottom: "2rem" }}>
        <div className="filter-header">
          <h2 style={{ margin: 0, fontSize: "1.3rem", marginBottom: "1.5rem" }}>
            🔍 Search & Filter
          </h2>
        </div>

        <div className="filter-row">
          {/* Search Input */}
          <div className="pro-search-wrapper" style={{ flex: 1 }}>
            <span style={{ fontSize: "1.1rem" }}>🔎</span>
            <input
              type="text"
              className="pro-search-input"
              placeholder="Search by Job ID or Status..."
              value={searchQuery}
              onChange={(e) =>
                handleFilterChange(setSearchQuery, e.target.value)
              }
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "var(--text-dim)",
                  cursor: "pointer",
                  fontSize: "1.2rem",
                }}
              >
                ✕
              </button>
            )}
          </div>

          {/* Status Filter */}
          <select
            className="filter-select"
            value={statusFilter}
            onChange={(e) =>
              handleFilterChange(setStatusFilter, e.target.value)
            }
          >
            <option value="all">All Status</option>
            <option value="COMPLETED">Completed</option>
            <option value="PENDING">Pending</option>
            <option value="FAILED">Failed</option>
          </select>

          {/* Error Count Filter */}
          <select
            className="filter-select"
            value={errorFilter}
            onChange={(e) => handleFilterChange(setErrorFilter, e.target.value)}
          >
            <option value="all">All Error Levels</option>
            <option value="none">No Errors</option>
            <option value="low">Low (1-4)</option>
            <option value="medium">Medium (5-9)</option>
            <option value="high">High (10+)</option>
          </select>
        </div>

        {/* Results Summary */}
        <div className="filter-summary">
          <span className="result-badge">
            📊 {filteredJobs.length} of {jobs.length} jobs
          </span>
          {searchQuery && (
            <span className="active-filter">
              🔍 Search: "<strong>{searchQuery}</strong>"
            </span>
          )}
          {statusFilter !== "all" && (
            <span className="active-filter">
              ✓ Status: <strong>{statusFilter}</strong>
            </span>
          )}
          {errorFilter !== "all" && (
            <span className="active-filter">
              ⚠️ Errors: <strong>{errorFilter}</strong>
            </span>
          )}
        </div>
      </div>

      {/* Jobs Table */}
      <div className="pro-card">
        {filteredJobs.length === 0 ? (
          <div style={{ textAlign: "center", padding: "3rem" }}>
            <p style={{ fontSize: "1.2rem", color: "var(--text-dim)" }}>
              📭 No jobs found matching your filters
            </p>
            {(searchQuery ||
              statusFilter !== "all" ||
              errorFilter !== "all") && (
              <button
                onClick={() => {
                  setSearchQuery("");
                  setStatusFilter("all");
                  setErrorFilter("all");
                  setCurrentPage(1);
                }}
                style={{
                  marginTop: "1rem",
                  padding: "0.6rem 1.2rem",
                  background: "var(--accent)",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontWeight: "600",
                }}
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <table className="pro-table">
            <thead>
              <tr>
                <th>Job Identifier</th>
                <th>Status</th>
                <th>Metrics (E/W/Ex)</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedJobs.map((j) => {
                let m = { errorCount: 0, warnCount: 0, exceptionCount: 0 };
                if (j.result) {
                  try {
                    m =
                      typeof j.result === "string"
                        ? JSON.parse(j.result)
                        : j.result;
                  } catch (e) {
                    // Fallback parsing
                    const text =
                      typeof j.result === "string"
                        ? j.result
                        : String(j.result);
                    const n = parseInt(text, 10);
                    if (!isNaN(n)) {
                      m = { errorCount: n, warnCount: 0, exceptionCount: 0 };
                    } else {
                      const parts = text
                        .split(/[,\s]+/)
                        .map((s) => parseInt(s, 10))
                        .filter((v) => !isNaN(v));
                      if (parts.length >= 1) {
                        m = {
                          errorCount: parts[0] || 0,
                          warnCount: parts[1] || 0,
                          exceptionCount: parts[2] || 0,
                        };
                      }
                    }
                  }
                }
                return (
                  <tr key={j.jobId} className="pro-row">
                    <td>
                      <code className="mono-badge">
                        # {j.jobId.slice(0, 12)}
                      </code>
                    </td>
                    <td>
                      <span className={`status-tag ${j.status.toLowerCase()}`}>
                        {j.status}
                      </span>
                    </td>
                    <td>
                      <div className="history-metrics-row">
                        <span className="m-tag err">{m.errorCount}</span>
                        <span className="m-tag warn">{m.warnCount}</span>
                        <span className="m-tag info">{m.exceptionCount}</span>
                      </div>
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <div className="action-group">
                        <a
                          href={`${API}/download/json/${j.jobId}`}
                          className="btn-dl"
                          target="_blank"
                          rel="noreferrer"
                        >
                          JSON
                        </a>
                        <a
                          href={`${API}/download/txt/${j.jobId}`}
                          className="btn-dl primary"
                          target="_blank"
                          rel="noreferrer"
                        >
                          REPORT
                        </a>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {/* Pagination Controls */}
        {filteredJobs.length > 0 && (
          <div className="pagination-container">
            <div className="pagination-info">
              <span>
                Showing <strong>{startIndex + 1}</strong> to{" "}
                <strong>{Math.min(endIndex, filteredJobs.length)}</strong> of{" "}
                <strong>{filteredJobs.length}</strong> results
              </span>
            </div>

            <div className="pagination-controls">
              <button
                className="pagination-btn"
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
              >
                ← Previous
              </button>

              <div className="pagination-pages">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (page) => (
                    <button
                      key={page}
                      className={`pagination-page ${
                        currentPage === page ? "active" : ""
                      }`}
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </button>
                  ),
                )}
              </div>

              <button
                className="pagination-btn"
                onClick={() =>
                  setCurrentPage(Math.min(totalPages, currentPage + 1))
                }
                disabled={currentPage === totalPages}
              >
                Next →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default JobHistory;
