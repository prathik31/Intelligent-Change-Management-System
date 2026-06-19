# Runbook Editing Implementation

## Overview
This implementation adds optional runbook editing capability for approvers to manage runbook steps and guidance. The new `PUT /v1/runbooks/{runbookId}` endpoint allows approvers to:
- Add, edit, delete, or reorder steps
- Modify guidance sections
- Automatically renumber steps
- Track who edited the runbook and when

## Key Features

1. **Backward Compatible**: Existing APIs remain unchanged
2. **Auto-Renumbering**: Steps are automatically renumbered sequentially before save
3. **Flexible Arrays**: Empty arrays allowed, but null arrays are rejected
4. **Audit Trail**: Tracks `edited_by` (approver username) and `edited_at` (timestamp)
5. **JSON Storage**: All step and guidance data stored as JSON in database

## API Specification

### Endpoint
```
PUT /v1/runbooks/{runbookId}
```

### Path Parameters
- `runbookId` (String, required): The unique identifier of the runbook to edit

### Request Body

```json
{
  "runbookId": "550e8400-e29b-41d4-a716-446655440000",
  "editedBy": "approver@telecom.com",
  "preChecks": [
    {
      "stepNumber": 1,
      "title": "Verify all systems are healthy",
      "description": "Check system health dashboard before starting changes",
      "expectedDuration": "10 minutes",
      "riskLevel": "LOW",
      "owner": "Operations Team",
      "status": "PENDING"
    },
    {
      "stepNumber": 2,
      "title": "Get stakeholder approval",
      "description": "Ensure all stakeholders have given approval",
      "expectedDuration": "15 minutes",
      "riskLevel": "MEDIUM",
      "owner": "Change Manager",
      "status": "PENDING"
    }
  ],
  "executionSteps": [
    {
      "stepNumber": 1,
      "title": "Stop Service A",
      "description": "Gracefully stop Service A to prepare for update",
      "expectedDuration": "5 minutes",
      "riskLevel": "HIGH",
      "owner": "System Administrator",
      "status": "PENDING"
    },
    {
      "stepNumber": 2,
      "title": "Deploy New Version",
      "description": "Deploy the new version to the production environment",
      "expectedDuration": "20 minutes",
      "riskLevel": "HIGH",
      "owner": "DevOps Engineer",
      "status": "PENDING"
    },
    {
      "stepNumber": 3,
      "title": "Start Service A",
      "description": "Start Service A and verify it's running correctly",
      "expectedDuration": "5 minutes",
      "riskLevel": "MEDIUM",
      "owner": "System Administrator",
      "status": "PENDING"
    }
  ],
  "validationSteps": [
    {
      "stepNumber": 1,
      "title": "Run Integration Tests",
      "description": "Execute integration test suite to verify functionality",
      "expectedDuration": "30 minutes",
      "riskLevel": "LOW",
      "owner": "QA Team",
      "status": "PENDING"
    },
    {
      "stepNumber": 2,
      "title": "Validate Data Integrity",
      "description": "Check database integrity and data consistency",
      "expectedDuration": "15 minutes",
      "riskLevel": "LOW",
      "owner": "Database Administrator",
      "status": "PENDING"
    }
  ],
  "rollbackSteps": [
    {
      "stepNumber": 1,
      "title": "Stop Service A",
      "description": "Stop the service to prepare for rollback",
      "expectedDuration": "5 minutes",
      "riskLevel": "MEDIUM",
      "owner": "System Administrator",
      "status": "PENDING"
    },
    {
      "stepNumber": 2,
      "title": "Rollback to Previous Version",
      "description": "Deploy the previous stable version",
      "expectedDuration": "15 minutes",
      "riskLevel": "MEDIUM",
      "owner": "DevOps Engineer",
      "status": "PENDING"
    }
  ],
  "monitoringGuidance": {
    "keyMetrics": [
      "CPU usage",
      "Memory utilization",
      "Request latency",
      "Error rate"
    ],
    "alertThresholds": {
      "cpuUsage": 80,
      "memoryUsage": 85,
      "errorRate": 1
    },
    "dashboards": [
      "Production Dashboard",
      "Application Performance Dashboard"
    ]
  },
  "escalationConditions": {
    "condition1": "If error rate exceeds 5% for more than 5 minutes",
    "condition2": "If response time exceeds 2 seconds",
    "condition3": "If any service becomes unavailable",
    "escalationContact": "ops-team@telecom.com",
    "escalationLevel": "Severity 1"
  }
}
```

### Response Body

```json
{
  "runbookId": "550e8400-e29b-41d4-a716-446655440000",
  "crId": "CR-2024-001",
  "title": "Upgrade Service A to v2.5.1",
  "generatedAt": "2024-06-05T10:30:00",
  "editedAt": "2024-06-05T14:45:30",
  "editedBy": "approver@telecom.com",
  "estimatedDurationMins": 120,
  "riskLevel": "HIGH",
  "blastRadius": "REGION_WIDE",
  "preChecks": [
    {
      "stepNumber": 1,
      "title": "Verify all systems are healthy",
      "description": "Check system health dashboard before starting changes",
      "expectedDuration": "10 minutes",
      "riskLevel": "LOW",
      "owner": "Operations Team",
      "status": "PENDING"
    },
    {
      "stepNumber": 2,
      "title": "Get stakeholder approval",
      "description": "Ensure all stakeholders have given approval",
      "expectedDuration": "15 minutes",
      "riskLevel": "MEDIUM",
      "owner": "Change Manager",
      "status": "PENDING"
    }
  ],
  "executionSteps": [
    {
      "stepNumber": 1,
      "title": "Stop Service A",
      "description": "Gracefully stop Service A to prepare for update",
      "expectedDuration": "5 minutes",
      "riskLevel": "HIGH",
      "owner": "System Administrator",
      "status": "PENDING"
    },
    {
      "stepNumber": 2,
      "title": "Deploy New Version",
      "description": "Deploy the new version to the production environment",
      "expectedDuration": "20 minutes",
      "riskLevel": "HIGH",
      "owner": "DevOps Engineer",
      "status": "PENDING"
    },
    {
      "stepNumber": 3,
      "title": "Start Service A",
      "description": "Start Service A and verify it's running correctly",
      "expectedDuration": "5 minutes",
      "riskLevel": "MEDIUM",
      "owner": "System Administrator",
      "status": "PENDING"
    }
  ],
  "validationSteps": [
    {
      "stepNumber": 1,
      "title": "Run Integration Tests",
      "description": "Execute integration test suite to verify functionality",
      "expectedDuration": "30 minutes",
      "riskLevel": "LOW",
      "owner": "QA Team",
      "status": "PENDING"
    },
    {
      "stepNumber": 2,
      "title": "Validate Data Integrity",
      "description": "Check database integrity and data consistency",
      "expectedDuration": "15 minutes",
      "riskLevel": "LOW",
      "owner": "Database Administrator",
      "status": "PENDING"
    }
  ],
  "rollbackSteps": [
    {
      "stepNumber": 1,
      "title": "Stop Service A",
      "description": "Stop the service to prepare for rollback",
      "expectedDuration": "5 minutes",
      "riskLevel": "MEDIUM",
      "owner": "System Administrator",
      "status": "PENDING"
    },
    {
      "stepNumber": 2,
      "title": "Rollback to Previous Version",
      "description": "Deploy the previous stable version",
      "expectedDuration": "15 minutes",
      "riskLevel": "MEDIUM",
      "owner": "DevOps Engineer",
      "status": "PENDING"
    }
  ],
  "monitoringGuidance": {
    "keyMetrics": [
      "CPU usage",
      "Memory utilization",
      "Request latency",
      "Error rate"
    ],
    "alertThresholds": {
      "cpuUsage": 80,
      "memoryUsage": 85,
      "errorRate": 1
    },
    "dashboards": [
      "Production Dashboard",
      "Application Performance Dashboard"
    ]
  },
  "escalationConditions": {
    "condition1": "If error rate exceeds 5% for more than 5 minutes",
    "condition2": "If response time exceeds 2 seconds",
    "condition3": "If any service becomes unavailable",
    "escalationContact": "ops-team@telecom.com",
    "escalationLevel": "Severity 1"
  },
  "message": "Runbook updated successfully"
}
```

## Validation Rules

1. **Request Validation**:
   - `runbookId` cannot be null or empty
   - `editedBy` (approver username) cannot be null or empty
   - Step arrays (`preChecks`, `executionSteps`, `validationSteps`, `rollbackSteps`) must NOT be null
   - Empty arrays `[]` are allowed
   - Individual steps must have valid `stepNumber` (non-negative)
   - Step titles, if provided, must not be blank

2. **Auto-Renumbering**:
   - Steps are automatically renumbered sequentially starting from 1
   - Users can provide steps in any order and with any stepNumber; the system will normalize them

3. **Step Structure**:
   - `stepNumber`: Integer (auto-assigned)
   - `title`: String (required)
   - `description`: String (optional)
   - `expectedDuration`: String (optional, e.g., "10 minutes")
   - `riskLevel`: String (optional, e.g., "LOW", "MEDIUM", "HIGH")
   - `owner`: String (optional, person responsible)
   - `status`: String (optional, e.g., "PENDING", "COMPLETED", "FAILED")

## Usage Examples

### Example 1: Add New Steps

Request to add additional execution steps to an existing runbook:

```bash
curl -X PUT http://localhost:8080/v1/runbooks/550e8400-e29b-41d4-a716-446655440000 \
  -H "Content-Type: application/json" \
  -d '{
    "runbookId": "550e8400-e29b-41d4-a716-446655440000",
    "editedBy": "approver@telecom.com",
    "executionSteps": [
      {
        "title": "Backup Current Configuration"
      },
      {
        "title": "Update Configuration File"
      }
    ],
    "validationSteps": [],
    "preChecks": [],
    "rollbackSteps": []
  }'
```

### Example 2: Delete All Steps

Request to clear all steps from a section:

```bash
curl -X PUT http://localhost:8080/v1/runbooks/550e8400-e29b-41d4-a716-446655440000 \
  -H "Content-Type: application/json" \
  -d '{
    "runbookId": "550e8400-e29b-41d4-a716-446655440000",
    "editedBy": "approver@telecom.com",
    "executionSteps": [],
    "validationSteps": [],
    "preChecks": [],
    "rollbackSteps": []
  }'
```

### Example 3: Reorder Steps

Request to reorder steps (system will auto-renumber):

```bash
curl -X PUT http://localhost:8080/v1/runbooks/550e8400-e29b-41d4-a716-446655440000 \
  -H "Content-Type: application/json" \
  -d '{
    "runbookId": "550e8400-e29b-41d4-a716-446655440000",
    "editedBy": "approver@telecom.com",
    "executionSteps": [
      {
        "title": "Start Service A"
      },
      {
        "title": "Stop Service A"
      },
      {
        "title": "Deploy New Version"
      }
    ],
    "validationSteps": [],
    "preChecks": [],
    "rollbackSteps": []
  }'
```

## Error Responses

### 400 Bad Request - Validation Error

```json
{
  "status": 400,
  "message": "Runbook edit request validation failed",
  "errors": [
    "Edited by (approver) cannot be null or empty",
    "executionSteps cannot be null. Use empty array [] instead"
  ]
}
```

### 404 Not Found

```json
{
  "status": 404,
  "message": "Runbook not found for id: invalid-id"
}
```

## Database Schema Changes

### New Columns Added

```sql
ALTER TABLE generated_runbooks
ADD COLUMN edited_by VARCHAR(120) NULL,
ADD COLUMN edited_at DATETIME NULL;

-- Indexes for performance
CREATE INDEX idx_generated_runbooks_edited_at ON generated_runbooks(edited_at);
CREATE INDEX idx_generated_runbooks_edited_by ON generated_runbooks(edited_by);
```

## Implementation Details

### Entity Changes (GeneratedRunbook.java)
- Added `editedBy` field (VARCHAR 120) to store approver username
- Added `editedAt` field (DATETIME) to store edit timestamp

### DTOs Created
1. **StepDTO**: Represents individual steps with properties like title, description, expectedDuration, riskLevel, owner, status
2. **RunbookEditRequestDTO**: Request payload with runbookId, editedBy, and step/guidance arrays
3. **RunbookEditResponseDTO**: Response payload with all updated fields

### Service Implementation
- **RunbookEditValidator**: Validates edit requests
- **editRunbook()** method: Handles the edit logic with auto-renumbering and persistence
- **renumberSteps()**: Auto-renumbers steps sequentially
- **mapToEditResponse()**: Maps entity to response DTO

### Key Design Decisions
1. **Auto-renumbering**: Ensures consistency even if users provide non-sequential numbers
2. **Null vs Empty Arrays**: Null arrays are rejected; empty arrays indicate intentional clearing of steps
3. **Audit Trail**: Tracks who made changes and when for compliance/accountability
4. **Direct JSON Persistence**: Steps stored as JSON for flexibility in structure
5. **Backward Compatibility**: No changes to existing endpoints or data structures

## Testing Scenarios

1. ✅ Add new steps to existing runbook
2. ✅ Edit existing steps
3. ✅ Delete steps (clear array)
4. ✅ Reorder steps (auto-renumbering)
5. ✅ Update monitoring guidance
6. ✅ Update escalation conditions
7. ✅ Verify audit fields are set correctly
8. ✅ Verify backward compatibility with GET endpoints
9. ✅ Validate null array rejection
10. ✅ Validate empty array acceptance
