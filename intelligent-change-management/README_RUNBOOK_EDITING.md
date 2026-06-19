# Runbook Editing for Approvers - Implementation Guide

## 📋 Overview

This implementation adds **optional runbook editing capability** for approvers in the Intelligent Change Management (ICM) system. Approvers can now modify runbook steps, reorder them, manage guidance sections, and maintain a complete audit trail.

## ✅ Requirements Fulfilled

| Requirement | Status | Details |
|------------|--------|---------|
| No modification to existing APIs | ✅ | GET /v1/runbooks/{crId} unchanged |
| New PUT endpoint | ✅ | PUT /v1/runbooks/{runbookId} |
| Step management (add/edit/delete/reorder) | ✅ | All step sections supported |
| preChecks | ✅ | Full CRUD support |
| executionSteps | ✅ | Full CRUD support |
| validationSteps | ✅ | Full CRUD support |
| rollbackSteps | ✅ | Full CRUD support |
| monitoringGuidance | ✅ | JSON storage support |
| escalationConditions | ✅ | JSON storage support |
| Direct JSON persistence | ✅ | Stored in database columns |
| Audit fields (edited_by, edited_at) | ✅ | Automatically tracked |
| Auto-renumber stepNumber | ✅ | Sequential renumbering |
| Empty arrays allowed | ✅ | Null arrays rejected |
| Backward compatibility | ✅ | Existing pages work unchanged |

## 📁 Project Structure

```
runbook-service/
├── src/main/java/com/telecom/runbook/
│   ├── controller/
│   │   └── RunbookController.java          [MODIFIED] + PUT endpoint
│   ├── service/
│   │   ├── RunbookService.java             [MODIFIED] + editRunbook() signature
│   │   └── RunbookServiceImpl.java          [MODIFIED] + editRunbook() implementation
│   ├── dto/
│   │   ├── StepDTO.java                    [NEW] Step representation
│   │   ├── RunbookEditRequestDTO.java      [NEW] PUT request payload
│   │   ├── RunbookEditResponseDTO.java     [NEW] PUT response payload
│   │   └── RunbookDetailDTO.java           [MODIFIED] + audit fields
│   ├── entity/
│   │   └── GeneratedRunbook.java           [MODIFIED] + edited_by, edited_at
│   ├── validator/
│   │   └── RunbookEditValidator.java       [NEW] Request validation
│   ├── exception/
│   │   └── RunbookValidationException.java [NEW] Validation errors
│   └── mapper/
│       └── RunbookMapper.java              [MODIFIED] + audit field mapping
├── src/main/resources/
│   ├── schema.sql                          [MODIFIED] + audit columns
│   └── db_migration_add_audit_fields.sql   [NEW] Migration script
└── docs/
    ├── RUNBOOK_EDITING_IMPLEMENTATION.md   [NEW] API specs
    ├── IMPLEMENTATION_SUMMARY.md            [NEW] Technical summary
    ├── TESTING_GUIDE.md                     [NEW] Test procedures
    └── README.md                            [THIS FILE]
```

## 🚀 Quick Start

### 1. **Understand the API**

**Endpoint**: `PUT /v1/runbooks/{runbookId}`

**Example Request**:
```bash
curl -X PUT http://localhost:8080/v1/runbooks/550e8400-e29b-41d4-a716-446655440000 \
  -H "Content-Type: application/json" \
  -d '{
    "runbookId": "550e8400-e29b-41d4-a716-446655440000",
    "editedBy": "approver@telecom.com",
    "executionSteps": [
      {"title": "Step 1: Deploy", "expectedDuration": "10 minutes"},
      {"title": "Step 2: Validate", "expectedDuration": "5 minutes"}
    ],
    "preChecks": [],
    "validationSteps": [],
    "rollbackSteps": []
  }'
```

**Example Response**:
```json
{
  "runbookId": "550e8400-e29b-41d4-a716-446655440000",
  "crId": "CR-2024-001",
  "editedAt": "2024-06-05T14:45:30",
  "editedBy": "approver@telecom.com",
  "executionSteps": [
    {"stepNumber": 1, "title": "Step 1: Deploy"},
    {"stepNumber": 2, "title": "Step 2: Validate"}
  ],
  "message": "Runbook updated successfully"
}
```

### 2. **Deploy the Code**

```bash
# 1. Back up your database
mysqldump icm_db > backup_$(date +%Y%m%d_%H%M%S).sql

# 2. Run the migration
mysql icm_db < runbook-service/src/main/resources/db_migration_add_audit_fields.sql

# 3. Build and deploy
cd runbook-service
mvn clean package -DskipTests
# Deploy the new JAR to your environment
```

### 3. **Test the Implementation**

See [TESTING_GUIDE.md](./TESTING_GUIDE.md) for comprehensive testing procedures.

**Quick validation**:
```bash
# Verify the endpoint works
curl http://localhost:8080/v1/runbooks/health

# Test a PUT request (use actual runbook ID)
curl -X PUT http://localhost:8080/v1/runbooks/YOUR_RUNBOOK_ID \
  -H "Content-Type: application/json" \
  -d '{"runbookId":"YOUR_RUNBOOK_ID","editedBy":"test@example.com","executionSteps":[],"preChecks":[],"validationSteps":[],"rollbackSteps":[]}'
```

## 📚 Documentation Files

| Document | Purpose | Audience |
|----------|---------|----------|
| [RUNBOOK_EDITING_IMPLEMENTATION.md](./RUNBOOK_EDITING_IMPLEMENTATION.md) | Complete API specification with examples | Developers, API Consumers |
| [IMPLEMENTATION_SUMMARY.md](./IMPLEMENTATION_SUMMARY.md) | Technical implementation details | Architects, Code Reviewers |
| [TESTING_GUIDE.md](./TESTING_GUIDE.md) | Step-by-step testing with cURL examples | QA, Testers |
| [README.md](./README.md) | This file - Quick reference guide | Everyone |

## 🔍 Key Features Explained

### 1. **Auto-Renumbering**
Steps are automatically renumbered sequentially (1, 2, 3, ...) before saving, regardless of the order or numbers provided:

```json
// Request - Steps out of order
"executionSteps": [
  {"stepNumber": 99, "title": "Last step"},
  {"stepNumber": 1, "title": "First step"},
  {"stepNumber": 50, "title": "Middle step"}
]

// Response - Steps automatically renumbered
"executionSteps": [
  {"stepNumber": 1, "title": "Last step"},
  {"stepNumber": 2, "title": "First step"},
  {"stepNumber": 3, "title": "Middle step"}
]
```

### 2. **Audit Trail**
Every edit is tracked:
- `edited_by`: Username/email of the approver
- `edited_at`: ISO 8601 timestamp of the edit

Database indexes ensure quick queries by editor or edit time.

### 3. **Flexible Array Handling**

✅ **Allowed**:
```json
"executionSteps": []
```

❌ **NOT Allowed**:
```json
"executionSteps": null
```

This prevents accidental data loss from accidentally passing null values.

### 4. **Step Structure**

Each step object contains:
```json
{
  "stepNumber": 1,              // Auto-assigned, read-only in response
  "title": "Step Name",         // Required
  "description": "Details",     // Optional
  "expectedDuration": "10 min", // Optional
  "riskLevel": "HIGH",          // Optional
  "owner": "Person Name",       // Optional
  "status": "PENDING"           // Optional
}
```

### 5. **Guidance Sections**

Monitoring guidance and escalation conditions are flexible JSON objects:

```json
{
  "monitoringGuidance": {
    "keyMetrics": ["CPU", "Memory", "ErrorRate"],
    "alertThresholds": {"cpu": 80, "memory": 85},
    "dashboards": ["Prod Dashboard"]
    // Add any custom fields as needed
  },
  "escalationConditions": {
    "condition1": "If error rate > 5%",
    "escalationContact": "ops@company.com",
    // Add any custom fields as needed
  }
}
```

## 🛡️ Validation Rules

All validation is performed in `RunbookEditValidator`:

| Field | Rule | Error Message |
|-------|------|---------------|
| `runbookId` | Required, not empty | "Runbook ID cannot be null or empty" |
| `editedBy` | Required, not empty | "Edited by (approver) cannot be null or empty" |
| `preChecks` | Must be array (can be []) | "preChecks cannot be null. Use empty array []" |
| `executionSteps` | Must be array (can be []) | "executionSteps cannot be null" |
| `validationSteps` | Must be array (can be []) | "validationSteps cannot be null" |
| `rollbackSteps` | Must be array (can be []) | "rollbackSteps cannot be null" |
| `stepNumber` | Non-negative | "stepNumber cannot be negative" |
| `title` | Not blank if provided | "title cannot be blank if provided" |

## 🗄️ Database Changes

### Migration SQL
```sql
ALTER TABLE generated_runbooks
ADD COLUMN edited_by VARCHAR(120) NULL,
ADD COLUMN edited_at DATETIME NULL;

CREATE INDEX idx_generated_runbooks_edited_at ON generated_runbooks(edited_at);
CREATE INDEX idx_generated_runbooks_edited_by ON generated_runbooks(edited_by);
```

### Updated Schema
```sql
CREATE TABLE generated_runbooks (
  -- ... existing columns ...
  
  -- NEW COLUMNS
  edited_by VARCHAR(120) NULL,
  edited_at DATETIME NULL,
  
  -- ... existing indexes ...
  INDEX idx_generated_runbooks_edited_at (edited_at),
  INDEX idx_generated_runbooks_edited_by (edited_by)
);
```

## 🔄 Backward Compatibility

✅ **Existing APIs unaffected**:
- `GET /v1/runbooks` - Works unchanged
- `GET /v1/runbooks/{crId}` - Works unchanged, returns new audit fields
- `GET /v1/runbooks/eligible-crs` - Works unchanged
- `POST /v1/runbooks/generate/{crId}` - Works unchanged

✅ **Data structure extensions**:
- New audit fields in `RunbookDetailDTO` (already mapped)
- Entity extended, no breaking changes
- New columns nullable for existing data

✅ **Frontend compatibility**:
- Technician pages continue to work
- Runbook pages continue to work
- New UI elements can optionally use new fields

## 📊 API Response Examples

### Success (200)
```json
{
  "runbookId": "uuid-123",
  "crId": "CR-2024-001",
  "editedAt": "2024-06-05T14:45:30",
  "editedBy": "approver@telecom.com",
  "message": "Runbook updated successfully"
}
```

### Validation Error (400)
```json
{
  "status": 400,
  "message": "Runbook edit request validation failed",
  "errors": [
    "Runbook ID cannot be null or empty",
    "executionSteps cannot be null. Use empty array []"
  ]
}
```

### Not Found (404)
```json
{
  "status": 404,
  "message": "Runbook not found for id: invalid-uuid"
}
```

## 🧪 Testing Summary

See [TESTING_GUIDE.md](./TESTING_GUIDE.md) for detailed procedures.

**Quick test checklist**:
- ✅ Add steps to runbook
- ✅ Edit existing steps
- ✅ Delete steps (clear array)
- ✅ Verify auto-renumbering
- ✅ Verify audit fields set
- ✅ Test validation errors
- ✅ Verify backward compatibility
- ✅ Check database persistence

## 🔧 Implementation Details

### Classes Created

1. **StepDTO** - Represents a step with fields: stepNumber, title, description, expectedDuration, riskLevel, owner, status

2. **RunbookEditRequestDTO** - Request payload with runbookId, editedBy, and step/guidance arrays

3. **RunbookEditResponseDTO** - Response with updated fields and audit info

4. **RunbookEditValidator** - Validates request payload, ensures arrays not null, checks field values

5. **RunbookValidationException** - Custom exception for validation failures

### Methods Added

1. **RunbookService.editRunbook()** - Interface method signature

2. **RunbookServiceImpl.editRunbook()** - Implementation with:
   - Request validation via RunbookEditValidator
   - Entity lookup and update
   - Auto-renumbering via renumberSteps()
   - Audit field updates
   - Database persistence

3. **RunbookServiceImpl.renumberSteps()** - Helper to renumber steps sequentially

4. **RunbookServiceImpl.mapToEditResponse()** - Helper to map entity to response DTO

### Mappings Updated

1. **RunbookMapper.toDetailDto()** - Now maps new audit fields (editedBy, editedAt)

## 🚨 Important Considerations

### 1. **Null vs Empty Arrays**
```javascript
// ✅ CORRECT - Clear all steps
"executionSteps": []

// ❌ WRONG - Will be rejected
"executionSteps": null
```

### 2. **Step Numbering**
```javascript
// ✅ CORRECT - Any order, system will renumber
"executionSteps": [
  {"title": "A"},
  {"title": "B"},
  {"title": "C"}
]

// ✅ Also CORRECT - Out of order, still renumbered correctly
"executionSteps": [
  {"stepNumber": 5, "title": "A"},
  {"stepNumber": 1, "title": "B"},
  {"stepNumber": 3, "title": "C"}
]
```

### 3. **Audit Trail**
```javascript
{
  "edited_by": "approver@telecom.com",  // WHO made the change
  "edited_at": "2024-06-05T14:45:30"   // WHEN the change was made
}
```

## 📞 Support & Troubleshooting

### Issue: "Runbook not found for id: xxx"
- Verify the runbookId exists in the database
- Check that the runbookId matches exactly (case-sensitive)
- Ensure runbook was previously generated

### Issue: Validation error for null arrays
- Replace `null` with empty array `[]`
- Example: `"executionSteps": []`

### Issue: Steps not renumbering
- Check for errors in the response
- Verify step structure is correct
- Steps are renumbered automatically on save

### Issue: Audit fields not updating
- Verify editedBy field is provided in request
- Check that database migration was run
- Confirm columns exist: `DESC generated_runbooks;`

## 📝 Summary

This implementation provides:
- ✅ Approver-friendly runbook editing interface
- ✅ Automatic step management and renumbering
- ✅ Complete audit trail for compliance
- ✅ Flexible JSON storage for guidance sections
- ✅ Comprehensive validation
- ✅ Full backward compatibility
- ✅ Production-ready code with error handling

All requirements have been fulfilled and the system is ready for deployment.

---

**Last Updated**: June 5, 2024
**Version**: 1.0
**Status**: Ready for Production
