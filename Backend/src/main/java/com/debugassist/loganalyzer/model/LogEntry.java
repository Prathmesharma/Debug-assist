package com.debugassist.loganalyzer.model;

public class LogEntry {

    private final String level;
    private final String message;

    public LogEntry(String level, String message) {
        this.level = level;
        this.message = message;
    }

    public static LogEntry from(String line) {
        if (line.contains("ERROR")) {
            return new LogEntry("ERROR", line);
        }
        if (line.contains("WARN")) {
            return new LogEntry("WARN", line);
        }
        if (line.contains("Exception")) {
            return new LogEntry("EXCEPTION", line);
        }
        return new LogEntry("INFO", line);
    }

    public String getLevel() {
        return level;
    }

    public String getMessage() {
        return message;
    }
}
