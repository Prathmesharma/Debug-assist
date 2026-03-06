package com.debugassist.loganalyzer.store;

import com.debugassist.loganalyzer.model.LogJob;
import java.util.Collection;
import java.util.concurrent.ConcurrentHashMap;

public class JobStore {

    private static final ConcurrentHashMap<String, LogJob> JOBS = new ConcurrentHashMap<>();

    public static void save(LogJob job) {
        JOBS.put(job.getJobId(), job);
    }

    public static LogJob getJob(String jobId) {
        return JOBS.get(jobId);
    }

    // ✅ NEW
    public static Collection<LogJob> getAllJobs() {
        return JOBS.values();
    }
}
