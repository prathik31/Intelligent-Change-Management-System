package com.telecom.runbook.exception;

/**
 * Thrown when runbook edit request fails validation
 */
public class RunbookValidationException extends RuntimeException {

    public RunbookValidationException(String message) {
        super(message);
    }

    public RunbookValidationException(String message, Throwable cause) {
        super(message, cause);
    }
}
