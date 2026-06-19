# Architecture & Component Diagram

## Component Structure

```
RunbookDetails (Page)
├── Toast (Notification)
└── Conditional Rendering
    ├── EditableRunbookForm (Edit Mode)
    │   ├── Title Input
    │   ├── Risk Notes Textarea
    │   ├── EditableSection (Pre-Checks)
    │   │   ├── EditableStep (1)
    │   │   ├── EditableStep (2)
    │   │   └── Add Step Button
    │   ├── EditableSection (Execution Steps)
    │   │   └── ...
    │   ├── EditableSection (Validation Steps)
    │   │   └── ...
    │   ├── EditableSection (Rollback Steps)
    │   │   └── ...
    │   ├── EditableSection (Monitoring Guidance)
    │   │   └── ...
    │   ├── EditableSection (Escalation Conditions)
    │   │   └── ...
    │   └── Cancel / Save Buttons
    │
    └── View Mode (Existing Layout)
        ├── Header with Edit Button (APPROVER only)
        ├── Pre-Checks Section (Read-only)
        ├── Execution Steps Section (Read-only)
        ├── Validation Steps Section (Read-only)
        ├── Rollback Steps Section (Read-only)
        ├── Monitoring Guidance Section (Read-only)
        └── Escalation Conditions Section (Read-only)
```

---

## Data Flow

### View Mode (Initial)
```
1. User navigates to /runbooks/{crId}
   ↓
2. RunbookDetails loads via GET /v1/runbooks/{crId}
   ↓
3. runbook state populated
   ↓
4. if role === 'APPROVER'
     → Show Edit button
   else
     → Hide Edit button
   ↓
5. Render read-only view
```

### Edit Mode Flow
```
1. APPROVER clicks "Edit Runbook"
   ↓
2. isEditMode = true
   ↓
3. Render EditableRunbookForm with:
   - editedRunbook state copied from runbook
   - onSave handler
   - onCancel handler
   ↓
4. User makes changes:
   - Edit title/riskNotes
   - Add/Edit/Delete/Reorder steps in each section
   ↓
5a. Click Cancel
    → isEditMode = false
    → Discard editedRunbook state
    → Return to view mode

5b. Click Save
    → isSaving = true
    → Call updateRunbook(crId, editedData)
    → PUT /v1/runbooks/{crId}
    ↓
    Success:
    → Update runbook state with response
    → Show success toast
    → isEditMode = false
    → Render updated runbook in view mode
    
    Error:
    → Show error toast
    → isSaving = false
    → Keep editedRunbook state
    → Stay in edit mode
```

---

## Role-Based Access Control

```
User visits /runbooks/{crId}
├── useAuth() hook gets user.role
├── role === 'APPROVER'
│   └── Show Edit button
├── role === 'ENGINEER'
│   └── Hide Edit button (no Edit button rendered)
└── role === other
    └── Hide Edit button (no Edit button rendered)
```

---

## API Endpoints

### Existing (Unchanged)
```
GET /v1/runbooks/{crId}
- Used to fetch runbook details
- Response: Full runbook object with all fields
- No changes to this endpoint
```

### New
```
PUT /v1/runbooks/{crId}
- Used to update runbook
- Method: PUT
- Endpoint: {RUNBOOK_BASE}/{runbookId}
- Payload:
  {
    title: string,
    riskNotes: string,
    preChecks: array,
    executionSteps: array,
    validationSteps: array,
    rollbackSteps: array,
    monitoringGuidance: array,
    escalationConditions: array,
  }
- Response: Updated runbook object
```

---

## Step Edit Field Mapping

### Pre-Check / Validation / Rollback Steps
```
{
  step_number: number,
  action: string (textarea),
  expected_output: string (textarea),
  validation_checkpoint: string (textarea),
}
```

### Execution Steps
```
{
  step_number: number,
  action: string (textarea),
  expected_output: string (textarea),
  rollback_action: string (textarea),
  timeout_seconds: number (input),
}
```

### Monitoring Steps
```
{
  monitoring_action: string (textarea),
  monitoring_command: string (textarea),
}
```

### Escalation Conditions
```
{
  condition: string (textarea),
  action: string (textarea),
}
```

---

## State Management

### RunbookDetails Component State
```javascript
runbook              // Full runbook data from GET
loading              // Loading state
error                // Error message
isEditMode           // Toggle view/edit
isSaving             // Disable controls during save
toast                // {type, message} for notifications
expandedSections     // Section expansion state (unused in this feature)
```

### EditableRunbookForm Component State
```javascript
editedRunbook: {
  title: string,
  riskNotes: string,
  preChecks: array,
  executionSteps: array,
  validationSteps: array,
  rollbackSteps: array,
  monitoringGuidance: array,
  escalationConditions: array,
}
```

---

## Error Handling

### API Error
- If PUT fails, catch error
- Extract error message
- Show red toast with error
- Stay in edit mode
- Preserve all user changes

### Validation (Backend)
- Backend validates request payload
- If invalid, returns error response
- Error caught and displayed in toast

### User Cancellation
- No API call made
- User changes discarded
- Return to view mode
- No confirmation needed (simple cancel)

---

## Performance Considerations

✅ **Minimal Re-renders**
- Controlled components with specific state updates
- EditableStep updates don't trigger parent re-renders unless needed
- Toast auto-dismisses to clean up

✅ **Efficient State Updates**
- Only editable fields sent in PUT request
- No unnecessary metadata sent
- Response replaces entire runbook state

✅ **No Optimization Needed**
- Small arrays (typically < 20 steps per section)
- No heavy computations
- Toast components don't block interaction

---

## Browser Support

- Works with any modern browser (React 18+)
- Textarea and input elements are standard HTML5
- Flexbox layout fully supported
- No specific browser requirements

---

## Accessibility Features

✅ Buttons have clear labels
✅ Form inputs have labels
✅ Error messages clear and visible
✅ Toast notifications modal-independent
✅ Keyboard navigation supported (standard HTML form)
✅ Cancel/Save buttons clearly labeled

---

## Testing Strategy

### Unit Tests (if needed)
- EditableStep component: field updates
- EditableSection component: add/delete/reorder
- Toast component: auto-dismiss
- Role-based button visibility

### Integration Tests
- View → Edit → Cancel → View
- View → Edit → Modify → Save → View
- Error handling during save

### Manual Testing
1. APPROVER user: See Edit button, can edit
2. ENGINEER user: No Edit button
3. Add/Edit/Delete/Reorder steps
4. Cancel preserves original
5. Save updates via API
6. Success/Error toasts display
