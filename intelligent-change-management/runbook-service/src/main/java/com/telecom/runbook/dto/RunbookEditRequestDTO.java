package com.telecom.runbook.dto;

import com.fasterxml.jackson.databind.JsonNode;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO for PUT /v1/runbooks/{runbookId} - Update runbook steps and guidance
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RunbookEditRequestDTO {

    private String runbookId;
    private String title;
    private String editedBy; // Approver username
    private JsonNode riskNotes;
    
    // Runbook sections - preserve the generated JSON schema as-is
    private JsonNode preChecks;
    private JsonNode executionSteps;
    private JsonNode validationSteps;
    private JsonNode rollbackSteps;
    
    // Guidance sections - stored as JSON
    private JsonNode monitoringGuidance;
    private JsonNode escalationConditions;
}
