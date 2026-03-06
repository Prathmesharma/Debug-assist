package com.debugassist.loganalyzer.dto;

import com.debugassist.loganalyzer.intelligence.BugReport;
import java.util.List;

public class LogAnalysisResponse {

    private int errorCount;
    private int warnCount;
    private int exceptionCount;
    private List<BugReport> errors;

    public LogAnalysisResponse() {
    }

    public int getErrorCount() {
        return errorCount;
    }

    public void setErrorCount(int errorCount) {
        this.errorCount = errorCount;
    }

    public int getWarnCount() {
        return warnCount;
    }

    public void setWarnCount(int warnCount) {
        this.warnCount = warnCount;
    }

    public int getExceptionCount() {
        return exceptionCount;
    }

    public void setExceptionCount(int exceptionCount) {
        this.exceptionCount = exceptionCount;
    }

    public List<BugReport> getErrors() {
        return errors;
    }

    public void setErrors(List<BugReport> errors) {
        this.errors = errors;
    }
}