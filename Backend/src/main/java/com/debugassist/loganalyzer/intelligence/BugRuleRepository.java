package com.debugassist.loganalyzer.intelligence;

import java.util.List;

public class BugRuleRepository {

    public static final List<BugRule> RULES = List.of(

            new BugRule(
                    "Null Pointer Exception",
                    "NullPointerException",
                    "HIGH",
                    "Object accessed without initialization",
                    List.of(
                            "Check for null before use",
                            "Validate dependencies"
                    )
            ),

            new BugRule(
                    "Database Connection Failure",
                    "ConnectException|SQL",
                    "CRITICAL",
                    "Database unreachable or pool exhausted",
                    List.of(
                            "Check DB status",
                            "Increase pool size"
                    )
            )
    );
}
