package com.debugassist.loganalyzer.service;

import com.debugassist.loganalyzer.dto.LogAnalysisResponse;
import com.debugassist.loganalyzer.intelligence.BugAnalyzer;
import com.debugassist.loganalyzer.intelligence.BugReport;
import com.debugassist.loganalyzer.model.LogJob;
import com.debugassist.loganalyzer.store.JobStore;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class LogService {

    public String start(MultipartFile file) {
        String jobId = UUID.randomUUID().toString();
        LogJob job = new LogJob(jobId);
        JobStore.save(job);

        int errors = 0;
        int warnings = 0;
        int exceptions = 0;
        List<String> logLines = new ArrayList<>();

        try (BufferedReader br = new BufferedReader(new InputStreamReader(file.getInputStream()))) {
            String line;

            // Read all lines and count issues
            while ((line = br.readLine()) != null) {
                logLines.add(line);
                String l = line.toLowerCase();

                if (l.contains("error")) errors++;
                if (l.contains("warn")) warnings++;
                if (l.contains("exception")) exceptions++;
            }

            // ✨ CALL BugAnalyzer TO GET DETAILED BUG REPORTS WITH LINE INSIGHTS
            List<BugReport> bugReports = BugAnalyzer.analyze(logLines);

            // ✨ BUILD RESPONSE WITH BUGS INCLUDED
            LogAnalysisResponse response = new LogAnalysisResponse();
            response.setErrorCount(errors);
            response.setWarnCount(warnings);
            response.setExceptionCount(exceptions);
            response.setErrors(bugReports);

            // Convert to JSON
            ObjectMapper mapper = new ObjectMapper();
            String jsonResult = mapper.writeValueAsString(response);

            job.setStatus("COMPLETED");
            job.setResult(jsonResult);

        } catch (Exception e) {
            job.setStatus("FAILED");
            job.setResult("Failed to analyze log file: " + e.getMessage());
        }

        return jobId;
    }
}