import React, { useState, useEffect } from "react";
import Dashboard from "./components/Dashboard";
import LogUpload from "./components/LogUpload";
import JobHistory from "./components/JobHistory";
import Toast from "./components/Toast";
import { ToastProvider } from "./context/ToastContext";
import "./components/ui.css";

function App() {
  const [page, setPage] = useState("dashboard");
  const [refreshKey, setRefreshKey] = useState(0);
  const [theme, setTheme] = useState(() => {
    // Get theme from localStorage or default to 'dark'
    return localStorage.getItem("theme") || "dark";
  });

  // Apply theme to document root
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  // Helper to trigger data refresh across components
  const handleJobComplete = () => {
    setRefreshKey((prev) => prev + 1);
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  return (
    <ToastProvider>
      <div className="app-root">
        {/* FLOATING NAVBAR */}
        <nav className="navbar-container">
          <div className="navbar-glass">
            <div className="nav-brand">
              <span className="brand-icon">⚡</span>
              DEBUG.ASSIST
            </div>

            <div className="nav-links">
              <button
                className={`nav-link ${page === "dashboard" ? "active" : ""}`}
                onClick={() => setPage("dashboard")}
              >
                <span className="nav-icon">📊</span>
                Overview
              </button>
              <button
                className={`nav-link ${page === "analyze" ? "active" : ""}`}
                onClick={() => setPage("analyze")}
              >
                <span className="nav-icon">🔍</span>
                Analyzer
              </button>
              <button
                className={`nav-link ${page === "history" ? "active" : ""}`}
                onClick={() => setPage("history")}
              >
                <span className="nav-icon">📜</span>
                History
              </button>
            </div>

            <div className="nav-right">
              <div className="status-badge">
                <span className="pulse"></span>
                <span className="status-text">System Live</span>
              </div>
              <button
                className="theme-toggle-btn"
                onClick={toggleTheme}
                title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              >
                {theme === "dark" ? "🌙" : "☀️"}
              </button>
              <div className="avatar-sm">A</div>
            </div>
          </div>
        </nav>

        {/* MAIN VIEWPORT */}
        <main className="main-content">
          <div className="animate-fade-in">
            {page === "dashboard" && <Dashboard refreshKey={refreshKey} />}

            {page === "analyze" && (
              <LogUpload onJobComplete={handleJobComplete} />
            )}

            {page === "history" && <JobHistory refreshKey={refreshKey} />}
          </div>
        </main>

        {/* Toast Notifications */}
        <Toast />
      </div>
    </ToastProvider>
  );
}

export default App;
