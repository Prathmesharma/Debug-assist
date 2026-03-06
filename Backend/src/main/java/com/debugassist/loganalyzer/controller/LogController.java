package com.debugassist.loganalyzer.controller;

import com.debugassist.loganalyzer.model.LogJob;
import com.debugassist.loganalyzer.service.LogService;
import com.debugassist.loganalyzer.store.JobStore;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Collection;

@RestController
@RequestMapping("/api/logs")
@CrossOrigin(origins = "*")
public class LogController {

    @Autowired
    private LogService logService;

    // =============================
    // 1️⃣ Upload log file
    // =============================
    @PostMapping("/upload")
    public ResponseEntity<String> upload(@RequestParam("file") MultipartFile file) {
        String jobId = logService.start(file);
        return ResponseEntity.ok(jobId);
    }

    // =============================
    // 2️⃣ Get job status
    // =============================
    @GetMapping("/status/{jobId}")
    public ResponseEntity<LogJob> status(@PathVariable String jobId) {
        LogJob job = JobStore.getJob(jobId);
        if (job == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(job);
    }

    // =============================
    // 3️⃣ Get analysis result (text)
    // =============================
    @GetMapping("/result/{jobId}")
    public ResponseEntity<String> result(@PathVariable String jobId) {
        LogJob job = JobStore.getJob(jobId);
        if (job == null || job.getResult() == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(job.getResult());
    }

    // =============================
    // 4️⃣ Download JSON report
    // =============================
    @GetMapping("/download/json/{jobId}")
    public ResponseEntity<String> downloadJson(@PathVariable String jobId) {
        LogJob job = JobStore.getJob(jobId);
        if (job == null) {
            return ResponseEntity.notFound().build();
        }

        String json =
                "{\n" +
                        "  \"jobId\": \"" + job.getJobId() + "\",\n" +
                        "  \"status\": \"" + job.getStatus() + "\",\n" +
                        "  \"result\": \"" + job.getResult() + "\"\n" +
                        "}";

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=log-report-" + jobId + ".json")
                .contentType(MediaType.APPLICATION_JSON)
                .body(json);
    }

    // =============================
    // 5️⃣ Download TXT report
    // =============================
    @GetMapping("/download/txt/{jobId}")
    public ResponseEntity<String> downloadTxt(@PathVariable String jobId) {
        LogJob job = JobStore.getJob(jobId);
        if (job == null) {
            return ResponseEntity.notFound().build();
        }

        String txt =
                "Log Analysis Report\n" +
                        "-------------------\n" +
                        "Job ID: " + job.getJobId() + "\n" +
                        "Status: " + job.getStatus() + "\n\n" +
                        job.getResult();

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=log-report-" + jobId + ".txt")
                .contentType(MediaType.TEXT_PLAIN)
                .body(txt);
    }

    // =============================
    // 6️⃣ Job History
    // =============================
    @GetMapping("/history")
    public ResponseEntity<Collection<LogJob>> history() {
        return ResponseEntity.ok(JobStore.getAllJobs());
    }
}
