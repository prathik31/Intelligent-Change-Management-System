package com.telecom.runbook.validator;

import org.springframework.stereotype.Component;

import com.fasterxml.jackson.databind.JsonNode;
import com.telecom.runbook.dto.RunbookEditRequestDTO;
import com.telecom.runbook.exception.RunbookValidationException;

/**
 * Validator for runbook edit operations
 */
@Component
public class RunbookEditValidator {

    /**
     * Validates the edit request
     * @param request the edit request
     * @throws RunbookValidationException if validation fails
     */
    public void validateEditRequest(RunbookEditRequestDTO request) {
        if (request == null) {
            throw new RunbookValidationException("Runbook edit request cannot be null");
        }

        if (request.getRunbookId() == null || request.getRunbookId().isBlank()) {
            throw new RunbookValidationException("Runbook ID cannot be null or empty");
        }

        if (request.getEditedBy() == null || request.getEditedBy().isBlank()) {
            throw new RunbookValidationException("Edited by (approver) cannot be null or empty");
        }

        if (request.getTitle() == null || request.getTitle().isBlank()) {
            throw new RunbookValidationException("Title cannot be null or empty");
        }

        // Validate that arrays are not null (empty arrays are allowed)
        validateStepArray("preChecks", request.getPreChecks());
        validateStepArray("executionSteps", request.getExecutionSteps());
        validateStepArray("validationSteps", request.getValidationSteps());
        validateStepArray("rollbackSteps", request.getRollbackSteps());
    }

    /**
     * Validates that a step array is not null (empty arrays are allowed)
     */
    private void validateStepArray(String fieldName, JsonNode steps) {
        if (steps == null) {
            throw new RunbookValidationException(fieldName + " cannot be null. Use empty array [] instead");
        }

        if (!steps.isArray()) {
            throw new RunbookValidationException(fieldName + " must be a JSON array");
        }
    }
}
