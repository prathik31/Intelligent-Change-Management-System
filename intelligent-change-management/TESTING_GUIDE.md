# Runbook Editing - Testing Guide & cURL Examples

## Quick Start - cURL Examples

### Prerequisites
```bash
# Base URL
BASE_URL="http://localhost:8080"

# Test Runbook ID (replace with actual)
RUNBOOK_ID="550e8400-e29b-41d4-a716-446655440000"

# Approver Email
APPROVER="approver@telecom.com"
```

## Basic Tests

### Test 1: Add Execution Steps

```bash
curl -X PUT "$BASE_URL/v1/runbooks/$RUNBOOK_ID" \
  -H "Content-Type: application/json" \
  -d '{
    "runbookId": "'$RUNBOOK_ID'",
    "editedBy": "'$APPROVER'",
    "executionSteps": [
      {
        "title": "Step 1: Verify System Health",
        "description": "Check dashboard to ensure all systems are operational",
        "expectedDuration": "5 minutes",
        "riskLevel": "LOW",
        "owner": "Ops Team",
        "status": "PENDING"
      },
      {
        "title": "Step 2: Deploy Changes",
        "description": "Deploy the new build to production",
        "expectedDuration": "10 minutes",
        "riskLevel": "HIGH",
        "owner": "DevOps",
        "status": "PENDING"
      }
    ],
    "validationSteps": [],
    "preChecks": [],
    "rollbackSteps": []
  }' | jq .
```

### Test 2: Add PreChecks

```bash
curl -X PUT "$BASE_URL/v1/runbooks/$RUNBOOK_ID" \
  -H "Content-Type: application/json" \
  -d '{
    "runbookId": "'$RUNBOOK_ID'",
    "editedBy": "'$APPROVER'",
    "preChecks": [
      {
        "title": "Get Approval from Change Manager",
        "description": "Ensure CAB approval is documented",
        "expectedDuration": "15 minutes",
        "riskLevel": "MEDIUM",
        "owner": "Change Manager",
        "status": "PENDING"
      },
      {
        "title": "Notify Stakeholders",
        "description": "Send notifications to all impacted stakeholders",
        "expectedDuration": "10 minutes",
        "riskLevel": "LOW",
        "owner": "Communications",
        "status": "PENDING"
      }
    ],
    "executionSteps": [],
    "validationSteps": [],
    "rollbackSteps": []
  }' | jq .
```

### Test 3: Add Validation Steps

```bash
curl -X PUT "$BASE_URL/v1/runbooks/$RUNBOOK_ID" \
  -H "Content-Type: application/json" \
  -d '{
    "runbookId": "'$RUNBOOK_ID'",
    "editedBy": "'$APPROVER'",
    "validationSteps": [
      {
        "title": "Run Integration Tests",
        "description": "Execute the automated test suite",
        "expectedDuration": "20 minutes",
        "riskLevel": "LOW",
        "owner": "QA Team",
        "status": "PENDING"
      },
      {
        "title": "Verify Data Consistency",
        "description": "Check database integrity after deployment",
        "expectedDuration": "15 minutes",
        "riskLevel": "LOW",
        "owner": "Database Admin",
        "status": "PENDING"
      }
    ],
    "preChecks": [],
    "executionSteps": [],
    "rollbackSteps": []
  }' | jq .
```

### Test 4: Add Rollback Steps

```bash
curl -X PUT "$BASE_URL/v1/runbooks/$RUNBOOK_ID" \
  -H "Content-Type: application/json" \
  -d '{
    "runbookId": "'$RUNBOOK_ID'",
    "editedBy": "'$APPROVER'",
    "rollbackSteps": [
      {
        "title": "Stop Service",
        "description": "Gracefully stop the service",
        "expectedDuration": "5 minutes",
        "riskLevel": "MEDIUM",
        "owner": "Ops Team",
        "status": "PENDING"
      },
      {
        "title": "Revert to Previous Version",
        "description": "Deploy previous stable version",
        "expectedDuration": "15 minutes",
        "riskLevel": "MEDIUM",
        "owner": "DevOps",
        "status": "PENDING"
      }
    ],
    "preChecks": [],
    "executionSteps": [],
    "validationSteps": []
  }' | jq .
```

### Test 5: Update Monitoring Guidance

```bash
curl -X PUT "$BASE_URL/v1/runbooks/$RUNBOOK_ID" \
  -H "Content-Type: application/json" \
  -d '{
    "runbookId": "'$RUNBOOK_ID'",
    "editedBy": "'$APPROVER'",
    "preChecks": [],
    "executionSteps": [],
    "validationSteps": [],
    "rollbackSteps": [],
    "monitoringGuidance": {
      "keyMetrics": [
        "CPU Usage",
        "Memory Utilization",
        "Request Latency",
        "Error Rate",
        "Throughput"
      ],
      "alertThresholds": {
        "cpuUsage": 85,
        "memoryUsage": 90,
        "errorRate": 5,
        "latencyMs": 2000
      },
      "dashboards": [
        "Production Health Dashboard",
        "Application Performance Monitoring",
        "Infrastructure Metrics"
      ],
      "monitoringDuration": "2 hours",
      "reviewInterval": "Every 15 minutes"
    }
  }' | jq .
```

### Test 6: Update Escalation Conditions

```bash
curl -X PUT "$BASE_URL/v1/runbooks/$RUNBOOK_ID" \
  -H "Content-Type: application/json" \
  -d '{
    "runbookId": "'$RUNBOOK_ID'",
    "editedBy": "'$APPROVER'",
    "preChecks": [],
    "executionSteps": [],
    "validationSteps": [],
    "rollbackSteps": [],
    "escalationConditions": {
      "condition1": "Error rate exceeds 5% for more than 5 minutes",
      "condition2": "Response time exceeds 2 seconds consistently",
      "condition3": "Any service becomes unavailable",
      "condition4": "Database connectivity issues detected",
      "escalationContact": "ops-team@telecom.com",
      "escalationPhoneNumber": "+1-XXX-XXX-XXXX",
      "escalationLevel": "Severity 1 - Critical",
      "notificationChannels": ["email", "slack", "pagerduty"],
      "maximumTimeBeforeManualIntervention": "10 minutes"
    }
  }' | jq .
```

### Test 7: Clear All Steps (Delete)

```bash
curl -X PUT "$BASE_URL/v1/runbooks/$RUNBOOK_ID" \
  -H "Content-Type: application/json" \
  -d '{
    "runbookId": "'$RUNBOOK_ID'",
    "editedBy": "'$APPROVER'",
    "preChecks": [],
    "executionSteps": [],
    "validationSteps": [],
    "rollbackSteps": []
  }' | jq .
```

### Test 8: Reorder Steps (Auto-Renumbering)

```bash
curl -X PUT "$BASE_URL/v1/runbooks/$RUNBOOK_ID" \
  -H "Content-Type: application/json" \
  -d '{
    "runbookId": "'$RUNBOOK_ID'",
    "editedBy": "'$APPROVER'",
    "executionSteps": [
      {
        "stepNumber": 99,
        "title": "Last action - Verify Complete"
      },
      {
        "stepNumber": 1,
        "title": "First action - Check logs"
      },
      {
        "stepNumber": 50,
        "title": "Middle action - Deploy"
      }
    ],
    "preChecks": [],
    "validationSteps": [],
    "rollbackSteps": []
  }' | jq '.'
```

**Expected Result**: Steps will be renumbered as 1, 2, 3 regardless of input order.

## Validation/Error Tests

### Test 9: Missing runbookId (Should Fail)

```bash
curl -X PUT "$BASE_URL/v1/runbooks/$RUNBOOK_ID" \
  -H "Content-Type: application/json" \
  -d '{
    "editedBy": "'$APPROVER'",
    "preChecks": [],
    "executionSteps": [],
    "validationSteps": [],
    "rollbackSteps": []
  }' | jq .
```

**Expected Response**: 400 Bad Request - "Runbook ID cannot be null or empty"

### Test 10: Missing editedBy (Should Fail)

```bash
curl -X PUT "$BASE_URL/v1/runbooks/$RUNBOOK_ID" \
  -H "Content-Type: application/json" \
  -d '{
    "runbookId": "'$RUNBOOK_ID'",
    "preChecks": [],
    "executionSteps": [],
    "validationSteps": [],
    "rollbackSteps": []
  }' | jq .
```

**Expected Response**: 400 Bad Request - "Edited by (approver) cannot be null or empty"

### Test 11: Null Arrays (Should Fail)

```bash
curl -X PUT "$BASE_URL/v1/runbooks/$RUNBOOK_ID" \
  -H "Content-Type: application/json" \
  -d '{
    "runbookId": "'$RUNBOOK_ID'",
    "editedBy": "'$APPROVER'",
    "preChecks": null,
    "executionSteps": [],
    "validationSteps": [],
    "rollbackSteps": []
  }' | jq .
```

**Expected Response**: 400 Bad Request - "preChecks cannot be null. Use empty array [] instead"

### Test 12: Invalid Runbook ID (Should Fail)

```bash
curl -X PUT "$BASE_URL/v1/runbooks/invalid-id-12345" \
  -H "Content-Type: application/json" \
  -d '{
    "runbookId": "invalid-id-12345",
    "editedBy": "'$APPROVER'",
    "preChecks": [],
    "executionSteps": [],
    "validationSteps": [],
    "rollbackSteps": []
  }' | jq .
```

**Expected Response**: 404 Not Found - "Runbook not found for id: invalid-id-12345"

### Test 13: Negative Step Number (Should Fail)

```bash
curl -X PUT "$BASE_URL/v1/runbooks/$RUNBOOK_ID" \
  -H "Content-Type: application/json" \
  -d '{
    "runbookId": "'$RUNBOOK_ID'",
    "editedBy": "'$APPROVER'",
    "executionSteps": [
      {
        "stepNumber": -1,
        "title": "Invalid step"
      }
    ],
    "preChecks": [],
    "validationSteps": [],
    "rollbackSteps": []
  }' | jq .
```

**Expected Response**: 400 Bad Request - "executionSteps[0]: stepNumber cannot be negative"

## Verification Tests

### Test 14: Verify Audit Fields Set

```bash
# After running a PUT request, fetch the runbook via GET
curl -X GET "$BASE_URL/v1/runbooks/CR-2024-001" \
  -H "Content-Type: application/json" | jq '.editedAt, .editedBy'
```

**Expected Output**:
```json
"2024-06-05T14:45:30"
"approver@telecom.com"
```

### Test 15: Verify Backward Compatibility

```bash
# Original GET endpoint should still work
curl -X GET "$BASE_URL/v1/runbooks/CR-2024-001" | jq .
```

**Expected**: Original data plus new editedAt and editedBy fields

### Test 16: Complex Update with All Sections

```bash
curl -X PUT "$BASE_URL/v1/runbooks/$RUNBOOK_ID" \
  -H "Content-Type: application/json" \
  -d '{
    "runbookId": "'$RUNBOOK_ID'",
    "editedBy": "'$APPROVER'",
    "preChecks": [
      {"title": "Verify System Health"},
      {"title": "Get Stakeholder Approval"}
    ],
    "executionSteps": [
      {"title": "Stop Service"},
      {"title": "Deploy New Version"},
      {"title": "Start Service"}
    ],
    "validationSteps": [
      {"title": "Run Integration Tests"},
      {"title": "Verify Data Integrity"}
    ],
    "rollbackSteps": [
      {"title": "Stop Service"},
      {"title": "Rollback to Previous Version"}
    ],
    "monitoringGuidance": {
      "keyMetrics": ["CPU", "Memory", "ErrorRate"],
      "alertThresholds": {"cpu": 80, "memory": 85}
    },
    "escalationConditions": {
      "condition1": "If error rate exceeds 5%",
      "escalationContact": "ops-team@telecom.com"
    }
  }' | jq .
```

## Performance Testing

### Test 17: Update Large Runbook (Many Steps)

```bash
# Generate 100 steps
python3 << 'EOF'
import json
import requests

steps = []
for i in range(100):
    steps.append({
        "title": f"Step {i+1}",
        "description": f"This is step number {i+1}",
        "expectedDuration": "5 minutes"
    })

payload = {
    "runbookId": "550e8400-e29b-41d4-a716-446655440000",
    "editedBy": "approver@telecom.com",
    "executionSteps": steps,
    "preChecks": [],
    "validationSteps": [],
    "rollbackSteps": []
}

response = requests.put(
    "http://localhost:8080/v1/runbooks/550e8400-e29b-41d4-a716-446655440000",
    json=payload
)

print(f"Status Code: {response.status_code}")
print(f"Response Time: {response.elapsed.total_seconds()}s")
if response.status_code == 200:
    result = response.json()
    print(f"Step count: {len(result['executionSteps'])}")
    print(f"First step number: {result['executionSteps'][0]['stepNumber']}")
    print(f"Last step number: {result['executionSteps'][-1]['stepNumber']}")
EOF
```

## Manual Testing Checklist

Use this checklist when manually testing the implementation:

```
Pre-Testing Setup:
- [ ] Start runbook-service (verify it's running on port 8080)
- [ ] Start change-request-service (for dependencies)
- [ ] Get a valid RUNBOOK_ID from database or previous test
- [ ] Set approver email variable

Functional Tests:
- [ ] Test adding new steps
- [ ] Test editing existing steps
- [ ] Test deleting steps (clear array)
- [ ] Test reordering steps
- [ ] Test updating monitoring guidance
- [ ] Test updating escalation conditions
- [ ] Test auto-renumbering

Validation Tests:
- [ ] Test missing runbookId
- [ ] Test missing editedBy
- [ ] Test null arrays
- [ ] Test invalid runbook ID
- [ ] Test negative step numbers
- [ ] Test blank step titles

Verification Tests:
- [ ] Verify edited_by field is set
- [ ] Verify edited_at field is set with current timestamp
- [ ] Verify steps are renumbered correctly
- [ ] Verify GET endpoint returns updated data
- [ ] Verify original GET /v1/runbooks/{crId} still works

Backward Compatibility:
- [ ] Test GET /v1/runbooks (list all)
- [ ] Test GET /v1/runbooks/{crId}
- [ ] Test GET /v1/runbooks/eligible-crs
- [ ] Verify no breaking changes

Database:
- [ ] Verify edited_by column exists
- [ ] Verify edited_at column exists
- [ ] Verify indexes are created
- [ ] Check data is persisted correctly
- [ ] Verify JSON columns store valid JSON
```

## Response Validation

### Expected Success Response (200)
```json
{
  "runbookId": "uuid",
  "crId": "CR-2024-001",
  "editedAt": "2024-06-05T14:45:30",
  "editedBy": "approver@telecom.com",
  "message": "Runbook updated successfully"
}
```

### Expected Error Response (400)
```json
{
  "status": 400,
  "message": "Runbook edit request validation failed",
  "errors": ["error message 1", "error message 2"]
}
```

### Expected Error Response (404)
```json
{
  "status": 404,
  "message": "Runbook not found for id: {runbookId}"
}
```

## Tips for Testing

1. **Use jq for pretty printing**: Add `| jq .` to curl commands for readable output
2. **Save requests to file**: Create `.json` files and use `-d @filename.json`
3. **Use variables**: Set `RUNBOOK_ID` and `APPROVER` as environment variables
4. **Test order matters**: Create a runbook first, then edit it
5. **Check database directly**: Verify data with SQL queries
6. **Monitor logs**: Watch service logs for any errors or warnings
