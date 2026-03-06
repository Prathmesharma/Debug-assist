import React from "react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const Charts = ({ jobs }) => {
  // Process data for charts
  const getChartData = () => {
    // Count different types
    let errorCount = 0;
    let warningCount = 0;
    let exceptionCount = 0;
    let completedCount = 0;
    let pendingCount = 0;
    let failedCount = 0;

    jobs.forEach((job) => {
      if (job.status === "COMPLETED") completedCount++;
      else if (job.status === "PENDING") pendingCount++;
      else if (job.status === "FAILED") failedCount++;

      if (job.result) {
        try {
          const details =
            typeof job.result === "string"
              ? JSON.parse(job.result)
              : job.result;
          errorCount += details.errorCount || 0;
          warningCount += details.warnCount || 0;
          exceptionCount += details.exceptionCount || 0;
        } catch (e) {
          // Fallback parsing for non-JSON results
          const text =
            typeof job.result === "string" ? job.result : String(job.result);
          const n = parseInt(text, 10);
          if (!isNaN(n)) {
            errorCount += n;
          } else {
            const parts = text
              .split(/[,\s]+/)
              .map((s) => parseInt(s, 10))
              .filter((v) => !isNaN(v));
            if (parts.length >= 1) {
              errorCount += parts[0] || 0;
              warningCount += parts[1] || 0;
              exceptionCount += parts[2] || 0;
            }
          }
        }
      }
    });

    return {
      errorCount,
      warningCount,
      exceptionCount,
      completedCount,
      pendingCount,
      failedCount,
    };
  };

  const stats = getChartData();

  // Data for bar chart (issue types)
  const issueTypeData = [
    { name: "Errors", value: stats.errorCount, fill: "#ff4d4d" },
    { name: "Warnings", value: stats.warningCount, fill: "#ffb800" },
    { name: "Exceptions", value: stats.exceptionCount, fill: "#3b82f6" },
  ];

  // Data for pie chart (job status)
  const statusData = [
    { name: "Completed", value: stats.completedCount, fill: "#00f090" },
    { name: "Pending", value: stats.pendingCount, fill: "#ffb800" },
    { name: "Failed", value: stats.failedCount, fill: "#ff4d4d" },
  ];

  // Data for line chart (jobs timeline)
  const timelineData = jobs
    .slice(-10)
    .map((job, index) => {
      let errorCount = 0;
      if (job.result) {
        try {
          const details =
            typeof job.result === "string"
              ? JSON.parse(job.result)
              : job.result;
          errorCount = details.errorCount || 0;
        } catch (e) {
          // Fallback parsing for non-JSON results
          const text =
            typeof job.result === "string" ? job.result : String(job.result);
          const n = parseInt(text, 10);
          if (!isNaN(n)) {
            errorCount = n;
          } else {
            const parts = text
              .split(/[,\s]+/)
              .map((s) => parseInt(s, 10))
              .filter((v) => !isNaN(v));
            if (parts.length >= 1) {
              errorCount = parts[0] || 0;
            }
          }
        }
      }
      return {
        id: job.jobId.slice(0, 6),
        errors: errorCount,
        status: job.status === "COMPLETED" ? 1 : 0,
      };
    })
    .reverse();

  // Custom tooltip styling
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div
          style={{
            background: "rgba(22, 22, 24, 0.95)",
            border: "1px solid rgba(59, 130, 246, 0.3)",
            borderRadius: "8px",
            padding: "10px",
            color: "#ffffff",
            backdropFilter: "blur(10px)",
          }}
        >
          <p style={{ margin: "0 0 5px 0", fontWeight: "600" }}>
            {payload[0].payload.name || payload[0].payload.id}
          </p>
          <p style={{ margin: 0, color: payload[0].color }}>
            {payload[0].name}: {payload[0].value}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="charts-section">
      <h2
        style={{
          fontSize: "1.5rem",
          marginBottom: "2rem",
          color: "var(--text-main)",
        }}
      >
        📊 Analytics & Insights
      </h2>

      <div className="charts-grid">
        {/* Issues Distribution - Bar Chart */}
        <div className="chart-card">
          <h3>Issues Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={issueTypeData}
              margin={{ top: 20, right: 30, left: 0, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(59, 130, 246, 0.2)"
              />
              <XAxis dataKey="name" stroke="var(--text-dim)" />
              <YAxis stroke="var(--text-dim)" />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                {issueTypeData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Job Status Distribution - Pie Chart */}
        <div className="chart-card">
          <h3>Job Status Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Recent Jobs Trend - Line Chart */}
        <div className="chart-card full-width">
          <h3>Recent Jobs Trend (Last 10)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart
              data={timelineData}
              margin={{ top: 20, right: 30, left: 0, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(59, 130, 246, 0.2)"
              />
              <XAxis dataKey="id" stroke="var(--text-dim)" />
              <YAxis stroke="var(--text-dim)" />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line
                type="monotone"
                dataKey="errors"
                stroke="#ff4d4d"
                strokeWidth={2}
                dot={{ fill: "#ff4d4d", r: 4 }}
                activeDot={{ r: 6 }}
                name="Error Count"
              />
              <Line
                type="monotone"
                dataKey="status"
                stroke="#00f090"
                strokeWidth={2}
                dot={{ fill: "#00f090", r: 4 }}
                activeDot={{ r: 6 }}
                name="Completed (1=Yes)"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Charts;
