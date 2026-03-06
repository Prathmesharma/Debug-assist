package com.debugassist.loganalyzer.intelligence;

import java.util.List;

public class BugReport {

    private final String bugName;
    private final String severity;
    private final String cause;
    private final List<String> fixes;
    private final int confidence;

    // NEW (optional, additive)
    private final List<LineInsight> lineInsights;

    // EXISTING constructor (UNCHANGED)
    public BugReport(String bugName, String severity, String cause, List<String> fixes, int confidence) {
        this.bugName = bugName;
        this.severity = severity;
        this.cause = cause;
        this.fixes = fixes;
        this.confidence = confidence;
        this.lineInsights = null; // backward compatible
    }

    // NEW constructor (used by new BugAnalyzer)
    public BugReport(
            String bugName,
            String severity,
            String cause,
            List<String> fixes,
            int confidence,
            List<LineInsight> lineInsights
    ) {
        this.bugName = bugName;
        this.severity = severity;
        this.cause = cause;
        this.fixes = fixes;
        this.confidence = confidence;
        this.lineInsights = lineInsights;
    }

    // EXISTING getters (UNCHANGED)
    public String getBugName() {
        return bugName;
    }

    public String getSeverity() {
        return severity;
    }

    public String getCause() {
        return cause;
    }

    public List<String> getFixes() {
        return fixes;
    }

    public int getConfidence() {
        return confidence;
    }

    // NEW getter (safe for frontend to ignore)
    public List<LineInsight> getLineInsights() {
        return lineInsights;
    }

    // NEW inner class (clean + contained)
    public static class LineInsight {

        private final int lineNumber;
        private final String logLine;
        private final String explanation;

        public LineInsight(int lineNumber, String logLine, String explanation) {
            this.lineNumber = lineNumber;
            this.logLine = logLine;
            this.explanation = explanation;
        }

        public int getLineNumber() {
            return lineNumber;
        }

        public String getLogLine() {
            return logLine;
        }

        public String getExplanation() {
            return explanation;
        }
    }
}
