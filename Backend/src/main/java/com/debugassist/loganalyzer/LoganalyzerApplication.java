package com.debugassist.loganalyzer;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@EnableAsync   // ⭐ VERY IMPORTANT
@SpringBootApplication
public class LoganalyzerApplication {

    public static void main(String[] args) {
        SpringApplication.run(LoganalyzerApplication.class, args);
    }
}
