package com.telecom.runbook.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Represents a single step in any step section (preChecks, executionSteps, etc.)
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StepDTO {

    private Integer stepNumber;
    private String title;
    private String description;
    private String expectedDuration;
    private String riskLevel;
    private String owner;
    private String status;
}
