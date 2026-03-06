package com.debugassist.loganalyzer.intelligence;

import java.util.ArrayList;
import java.util.List;

public class BugAnalyzer {

    public static List<BugReport> analyze(List<String> lines) {

        List<BugReport> reports = new ArrayList<>();

        for (BugRule rule : BugRuleRepository.RULES) {

            int count = 0;
            List<BugReport.LineInsight> lineInsights = new ArrayList<>();

            for (int i = 0; i < lines.size(); i++) {

                String line = lines.get(i);

                if (rule.getPattern().matcher(line).find()) {
                    count++;

                    // Rule-driven explanation (CORRECT)
                    String explanation =
                            rule.getCause() + " at this line.";

                    lineInsights.add(
                            new BugReport.LineInsight(
                                    i + 1,
                                    line,
                                    explanation
                            )
                    );
                }
            }

            if (count > 0) {
                reports.add(
                        new BugReport(
                                rule.getName(),
                                rule.getSeverity(),
                                rule.getCause(),
                                rule.getFixes(),
                                Math.min(60 + count * 5, 90),
                                lineInsights
                        )
                );
            }
        }

        return reports;
    }
}
