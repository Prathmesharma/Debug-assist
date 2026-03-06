package com.debugassist.loganalyzer.intelligence;

import java.util.List;
import java.util.regex.Pattern;

public class BugRule {

    private final String name;
    private final Pattern pattern;
    private final String severity;
    private final String cause;
    private final List<String> fixes;

    public BugRule(String name, String regex, String severity, String cause, List<String> fixes) {
        this.name = name;
        this.pattern = Pattern.compile(regex);
        this.severity = severity;
        this.cause = cause;
        this.fixes = fixes;
    }

    public String getName() {
        return name;
    }

    public Pattern getPattern() {
        return pattern;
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
}
