import React, { useState, useRef } from "react";
import { useToast } from "../context/useToast";
import "./ui.css";

const API = "http://localhost:8080/api/logs";

export default function LogUpload({ onJobComplete }) {
  const [file, setFile] = useState(null);
  const [jobId, setJobId] = useState("");
  const [result, setResult] = useState(null);
  const [bugs, setBugs] = useState([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef();
  const toast = useToast();

  const analyze = async () => {
    if (!file) return;
    setLoading(true);
    setResult(null);
    setBugs([]);
    setJobId("");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch(`${API}/upload`, {
        method: "POST",
        body: formData,
      });
      if (!res.ok) {
        throw new Error("Upload failed");
      }
      const id = await res.text();
      setJobId(id);
      toast.info("📤 Analyzing log file...");
      pollStatus(id);
    } catch (e) {
      console.error("Upload error:", e);
      setLoading(false);
      toast.error("❌ Upload failed. Please try again.");
    }
  };

  const pollStatus = (id) => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`${API}/status/${id}`);
        const data = await res.json();

        if (data.status === "COMPLETED") {
          clearInterval(interval);
          setLoading(false);
          const resResult = await fetch(`${API}/result/${id}`);
          const text = await resResult.text();
          console.debug("Result text for job", id, text);
          let parsed = null;
          try {
            parsed = JSON.parse(text);
          } catch (e) {
            console.warn(
              "Result parse failed, attempting fallback parsing:",
              e,
            );
            const n = parseInt(text, 10);
            if (!isNaN(n)) {
              parsed = { errorCount: n, warnCount: 0, exceptionCount: 0 };
            } else {
              const parts = text
                .split(/[,\s]+/)
                .map((s) => parseInt(s, 10))
                .filter((v) => !isNaN(v));
              if (parts.length >= 1)
                parsed = {
                  errorCount: parts[0] || 0,
                  warnCount: parts[1] || 0,
                  exceptionCount: parts[2] || 0,
                };
              else parsed = { errorCount: 0, warnCount: 0, exceptionCount: 0 };
            }
          }
          setResult({
            errorCount: parsed?.errorCount || 0,
            warnCount: parsed?.warnCount || 0,
            exceptionCount: parsed?.exceptionCount || 0,
          });

          // Extract bugs from the errors array
          const bugList = parsed?.errors || [];
          setBugs(bugList);

          console.log("Full parsed response:", parsed);
          console.log("Extracted bugs:", bugList);

          toast.success(
            `✅ Analysis complete! Found ${parsed?.errorCount || 0} errors, ${parsed?.warnCount || 0} warnings, ${parsed?.exceptionCount || 0} exceptions`,
          );
          onJobComplete();
        }
      } catch (e) {
        console.error("Poll status error:", e);
        clearInterval(interval);
        setLoading(false);
        toast.error("⚠️ Error checking analysis status.");
      }
    }, 1500);
  };

  return (
    <div
      className="analyzer-container"
      style={{ maxWidth: "800px", margin: "0 auto" }}
    >
      <div className="pro-card">
        <div
          className={`upload-zone-pro ${file ? "active" : ""}`}
          onClick={() => inputRef.current.click()}
        >
          <div className="upload-icon-circle">
            {loading ? "⚙️" : file ? "📄" : "↑"}
          </div>
          <h3>{file ? file.name : "Select Log File"}</h3>
          <input
            type="file"
            ref={inputRef}
            hidden
            onChange={(e) => {
              const selectedFile = e.target.files[0];
              if (selectedFile) {
                setFile(selectedFile);
                toast.info(`📂 Selected: ${selectedFile.name}`);
              }
            }}
          />
        </div>

        <button
          className="action-btn-primary"
          onClick={analyze}
          disabled={loading || !file}
          style={{ marginTop: "2rem", width: "100%", padding: "1.2rem" }}
        >
          {loading ? "Analyzing..." : "Start Analysis"}
        </button>

        {result && (
          <div className="result-preview-animate">
            <div className="stat-grid" style={{ marginTop: "2rem" }}>
              <div className="mini-stat-card border-error">
                <label>Errors</label>
                <div className="val">{result.errorCount || 0}</div>
              </div>
              <div className="mini-stat-card border-warning">
                <label>Warnings</label>
                <div className="val">{result.warnCount || 0}</div>
              </div>
              <div className="mini-stat-card border-accent">
                <label>Exceptions</label>
                <div className="val">{result.exceptionCount || 0}</div>
              </div>
            </div>

            {/* BUG DETAILS WITH EXPLANATIONS */}
            {bugs.length > 0 && (
              <div style={{ marginTop: "2rem" }}>
                <h3 style={{ marginBottom: "1.5rem", fontSize: "1.3rem" }}>
                  🐛 Detected Issues
                </h3>

                {bugs.map((bug, idx) => (
                  <div
                    key={idx}
                    className="pro-card"
                    style={{ marginBottom: "1.5rem" }}
                  >
                    {/* Bug Title & Severity */}
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: "1rem",
                      }}
                    >
                      <strong style={{ fontSize: "1.1rem" }}>
                        {bug.bugName}
                      </strong>
                      <span
                        className="pill"
                        style={{
                          padding: "0.4rem 0.8rem",
                          borderRadius: "4px",
                          fontSize: "0.85rem",
                          fontWeight: "bold",
                          backgroundColor:
                            bug.severity === "CRITICAL"
                              ? "#ff6b6b"
                              : bug.severity === "HIGH"
                                ? "#ffa94d"
                                : bug.severity === "MEDIUM"
                                  ? "#74c0fc"
                                  : "#94d82d",
                          color: "#fff",
                        }}
                      >
                        {bug.severity}
                      </span>
                    </div>

                    {/* Cause Description */}
                    <p
                      style={{
                        marginBottom: "1rem",
                        color: "#bbb",
                        lineHeight: "1.5",
                      }}
                    >
                      <strong>Cause:</strong> {bug.cause}
                    </p>

                    {/* Confidence */}
                    {bug.confidence && (
                      <p
                        style={{
                          marginBottom: "1rem",
                          fontSize: "0.9rem",
                          color: "#999",
                        }}
                      >
                        <strong>Confidence:</strong> {bug.confidence}%
                      </p>
                    )}

                    {/* Fixes/Solutions */}
                    {bug.fixes && bug.fixes.length > 0 && (
                      <div style={{ marginBottom: "1rem" }}>
                        <strong>✓ Recommended Fixes:</strong>
                        <ul
                          style={{
                            marginTop: "0.5rem",
                            paddingLeft: "1.5rem",
                            color: "#aaa",
                          }}
                        >
                          {bug.fixes.map((fix, i) => (
                            <li key={i}>{fix}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Line Insights */}
                    {bug.lineInsights && bug.lineInsights.length > 0 && (
                      <div
                        style={{
                          marginTop: "1rem",
                          padding: "1rem",
                          backgroundColor: "#1a1a1a",
                          borderLeft: "4px solid #ff6b6b",
                          borderRadius: "4px",
                        }}
                      >
                        <strong style={{ color: "#ff6b6b" }}>
                          📋 Affected Lines:
                        </strong>
                        {bug.lineInsights.map((insight, i) => (
                          <div key={i} style={{ marginTop: "0.8rem" }}>
                            <div
                              style={{
                                fontWeight: "bold",
                                color: "#74c0fc",
                                fontSize: "0.95rem",
                              }}
                            >
                              Line {insight.lineNumber}
                            </div>
                            <div
                              style={{
                                color: "#999",
                                fontSize: "0.85rem",
                                marginTop: "0.3rem",
                                fontFamily: "monospace",
                              }}
                            >
                              {insight.logLine}
                            </div>
                            <div
                              style={{
                                color: "#bbb",
                                fontSize: "0.9rem",
                                marginTop: "0.5rem",
                                fontStyle: "italic",
                              }}
                            >
                              💡 {insight.explanation}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* DOWNLOAD BUTTONS */}
            <div style={{ display: "flex", gap: "1rem", marginTop: "1.5rem" }}>
              <a
                href={`${API}/download/json/${jobId}`}
                className="secondary-link"
                target="_blank"
                rel="noreferrer"
              >
                Export JSON
              </a>
              <a
                href={`${API}/download/txt/${jobId}`}
                className="secondary-link"
                target="_blank"
                rel="noreferrer"
              >
                View Full Report
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
