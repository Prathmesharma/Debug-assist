import React from "react";

function Header({ page }) {
  const getPageTitle = () => {
    switch (page) {
      case "analyze": return "Log Analyzer";
      case "history": return "Job History";
      default: return "System Dashboard";
    }
  };

  return (
    <header className="navbar">
      {/* Left: Breadcrumbs & Page Identity */}
      <div className="nav-left">
        <div className="breadcrumb-wrapper">
          <span className="breadcrumb-root">Main Console</span>
          <span className="nav-separator">/</span>
          <span className="nav-page-active">{getPageTitle()}</span>
        </div>
      </div>

      {/* Right: Search, Status, and User Profile */}
      <div className="nav-right">
        {/* Only show top search if not on History page (since history has its own) */}
        {page !== "history" && (
          <div className="search-mini">
            <span className="search-icon-sm">🔍</span>
            <input type="text" placeholder="Quick find..." className="nav-search-input" />
          </div>
        )}

        <div className="status-badge">
          <span className="pulse"></span>
          <span className="status-text">Live</span>
        </div>

        <div className="nav-divider"></div>

        <div className="header-actions">
          <button className="icon-btn-circle" title="Notifications">🔔</button>
          <div className="user-pill">
            <div className="avatar-sm">P</div>
            <span className="user-handle">Admin</span>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;