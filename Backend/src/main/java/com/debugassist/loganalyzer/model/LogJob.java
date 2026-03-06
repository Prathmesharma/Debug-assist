package com.debugassist.loganalyzer.model;

public class LogJob {

    private final String jobId;
    private String status;
    private String result;

    public LogJob(String jobId) {
        this.jobId = jobId;
        this.status = "PROCESSING";
    }

    public String getJobId() {
        return jobId;
    }

    public String getStatus() {
        return status;
    }

    public String getResult() {
        return result;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public void setResult(String result) {
        this.result = result;
    }
}
