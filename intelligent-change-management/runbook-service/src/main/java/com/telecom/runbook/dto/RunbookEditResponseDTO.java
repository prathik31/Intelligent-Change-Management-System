package com.telecom.runbook.dto;

import java.time.LocalDateTime;

import com.fasterxml.jackson.databind.JsonNode;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO for PUT /v1/runbooks/{runbookId} response
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RunbookEditResponseDTO {

    private String runbookId;
    private String crId;
    private String title;
    private LocalDateTime generatedAt;
    private LocalDateTime editedAt;
    private String editedBy;
    private Integer estimatedDurationMins;
    private String riskLevel;
    private String blastRadius;
    
    private JsonNode preChecks;
    private JsonNode executionSteps;
    private JsonNode validationSteps;
    private JsonNode rollbackSteps;
    private JsonNode monitoringGuidance;
    private JsonNode escalationConditions;
    
    private String message;
}
