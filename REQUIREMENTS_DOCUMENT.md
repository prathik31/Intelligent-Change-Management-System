# Intelligent Change Management (ICM) System
## Software Requirements Document (SRD)

**Document Version:** 2.0  
**Document Date:** May 28, 2026  
**Status:** APPROVED  
**Last Updated:** May 28, 2026

---

## Executive Summary

The **Intelligent Change Management (ICM)** system is an enterprise-grade microservices platform designed to streamline telecommunications infrastructure change management. It automates the complete change lifecycle—from request intake through technician execution—leveraging artificial intelligence for risk assessment and runbook generation. The system ensures safe, auditable, and operationally efficient changes while reducing manual effort and improving success rates.

### Key Business Value
- **Automated Risk Assessment**: ML-powered risk scoring reduces decision time from hours to minutes
- **Intelligent Runbook Generation**: RAG-based runbook generation produces consistent, vendor-aware operational procedures
- **End-to-End Audit Trail**: Complete lifecycle tracking for compliance and post-mortem analysis
- **Role-Based Workflows**: Streamlined approval, assignment, and execution processes with granular RBAC
- **Reduced Operational Risk**: Topology-aware analysis and historical context prevent outages and rollbacks

---

## Table of Contents

1. [Document Overview](#document-overview)
2. [Business Requirements](#business-requirements)
3. [Functional Requirements](#functional-requirements)
4. [Non-Functional Requirements](#non-functional-requirements)
5. [System Architecture Overview](#system-architecture-overview)
6. [Data Requirements](#data-requirements)
7. [Integration Requirements](#integration-requirements)
8. [Security & Compliance Requirements](#security--compliance-requirements)
9. [User Roles & Access Control](#user-roles--access-control)
10. [Service-Level Specifications](#service-level-specifications)
11. [Glossary](#glossary)

---

## 1. Document Overview

### 1.1 Purpose
This Software Requirements Document (SRD) specifies functional and non-functional requirements for the Intelligent Change Management system. It serves as the authoritative specification for development teams, QA, operations, and stakeholders.

### 1.2 Scope
The ICM system encompasses:
- **Backend Services**: 5 microservices (Auth, Change Request, Approval, Runbook, Technician)
- **Frontend Application**: React-based web UI
- **AI Agents**: Risk Assessment and Runbook Generation agents (Python)
- **Data Integration**: Historical datasets for ML training and retrieval

**Out of Scope**:
- Mobile applications
- Third-party integration beyond Kafka and REST APIs
- Advanced ML model retraining (handled separately)

### 1.3 Audience
- Development teams (backend, frontend, DevOps)
- QA and testing teams
- Security and compliance teams
- Product managers and stakeholders
- Operations teams

---

## 2. Business Requirements

### 2.1 Business Objectives

| Objective | Description | Success Metric |
|-----------|-------------|-----------------|
| **Reduce Change Risk** | Minimize service outages caused by changes | <5% rollback rate |
| **Accelerate Decision-Making** | Speed up approval workflows | <2 hour approval time |
| **Ensure Compliance** | Maintain complete audit trail for regulatory requirements | 100% audit coverage |
| **Improve Consistency** | Standardize execution procedures across teams | >95% runbook utilization |
| **Reduce Operational Toil** | Minimize manual preparation and planning | 60% reduction in prep time |

### 2.2 Target Users

1. **Change Managers**: Create and monitor change requests
2. **Approvers**: Review, assess, and approve changes
3. **Technicians**: Execute changes following runbooks
4. **Administrators**: Configure system settings and manage users
5. **Platform Operators**: Monitor system health and performance

### 2.3 Constraints & Dependencies

#### Constraints
- **Technology Stack**: Java 17+ (backend), React 19+ (frontend), Python 3.10+ (agents)
- **Database**: MySQL 8.0+ required per service
- **Message Queue**: Apache Kafka for async communications
- **LLM**: Groq API for AI reasoning (Groq LLaMA-2 or later)
- **Deployment**: Docker/Kubernetes-ready architecture
- **Java Version Compatibility**: Spring Boot 3.5.13+ for Java 17 LTS

#### Dependencies
- External: Groq API availability for LLM-based reasoning
- Internal: ChromaDB for vector storage (runbook retrieval)
- Infrastructure: Kafka broker (local or cloud)
- Data: Historical datasets for ML model training

### 2.4 Assumptions

1. Users have reliable network access to the platform
2. Kafka broker is available and properly configured
3. MySQL databases are provisioned and accessible
4. Groq API credentials are securely configured
5. Network topology data is available via CSV (network_inventory.csv)
6. Historical change and outcome data are provided for training

---

## 3. Functional Requirements

### 3.1 Change Request Management

#### FR-CR-001: Create Change Request
**Requirement**: Users with ENGINEER or ADMIN role can create new change requests.

**Input**:
- Title (required, string, max 200 chars)
- Description (required, string, max 2000 chars)
- Domain (required, enum: database, network, application, infrastructure, other)
- Change Type (required, enum: MIGRATION, PATCH, UPGRADE, CONFIGURATION, SECURITY, ROLLBACK)
- Region (required, string, e.g., us-east-1, eu-west-1)
- Scheduled Start (required, ISO8601 datetime)
- Scheduled End (required, ISO8601 datetime)
- Rollback Available (required, boolean)
- Business Justification (required, string)
- Assets (optional, array of asset references)

**Processing**:
- Validate all required fields
- Assign unique CR ID (UUID)
- Set initial status to DRAFT
- Record creator user ID
- Store associated assets in cr_assets table
- Create audit log entry
- Return CR object with ID and metadata

**Output**:
- HTTP 201 Created
- Change Request object with ID, status, timestamps

**Error Handling**:
- 400: Validation errors (missing fields, invalid dates)
- 401: Unauthorized (no valid JWT token)
- 403: Forbidden (insufficient role)
- 500: Server error

---

#### FR-CR-002: Submit Change Request for Risk Assessment
**Requirement**: CR creators can submit draft CRs to initiate risk assessment.

**Preconditions**:
- CR exists and status is DRAFT
- User has ENGINEER or ADMIN role
- CR is not stale (created within last 30 days)

**Processing**:
- Transition status from DRAFT to SUBMITTED
- Publish ChangeRequestEvent to Kafka topic: `change-requests`
- Record submission timestamp and user ID
- Create audit log entry
- Trigger risk assessment agent (async)

**Side Effects**:
- Kafka event triggers Risk Assessment Agent to analyze CR
- Agent enriches CR with topology, historical context, and ML scoring

**Output**:
- HTTP 200 OK
- CR object with status: SUBMITTED

**Error Handling**:
- 404: CR not found
- 400: Invalid state transition
- 403: Forbidden (insufficient role)

---

#### FR-CR-003: View All Change Requests
**Requirement**: Authenticated users can list all CRs with filtering and pagination.

**Query Parameters**:
- `status` (optional): Filter by status (DRAFT, SUBMITTED, ANALYZED, RISK_CONFIRMED, APPROVED, REJECTED)
- `domain` (optional): Filter by domain
- `createdBy` (optional): Filter by creator user ID
- `region` (optional): Filter by region
- `page` (optional, default=0): Page number (0-indexed)
- `pageSize` (optional, default=20): Records per page (max 100)
- `sortBy` (optional, default=createdAt): Sort field (createdAt, status, domain)
- `sortDirection` (optional, default=DESC): ASC or DESC

**Output**:
- HTTP 200 OK
- Array of CR objects with pagination metadata (totalCount, pageNumber, pageSize)
- Max 100 records per request

**Authorization**: Any authenticated user

---

#### FR-CR-004: View Change Request Details
**Requirement**: Users can view detailed information for a specific CR including risk assessment and associated assets.

**Input**:
- CR ID (path parameter, UUID)

**Processing**:
- Load CR from database
- Load associated assets from cr_assets table
- Load latest risk assessment if available
- Load audit history
- Fetch linked runbook if CR is approved

**Output**:
- HTTP 200 OK
- Detailed CR object including:
  - Basic CR info
  - Associated assets array
  - Latest risk assessment (if available)
  - Audit log (last 10 entries)
  - Linked runbook ID (if available)

**Error Handling**:
- 404: CR not found
- 403: Access denied (cannot view other users' CRs unless admin)

---

#### FR-CR-005: Confirm Risk Assessment
**Requirement**: CR submitters can confirm risk assessment results to proceed to approval.

**Preconditions**:
- CR status is ANALYZED (risk assessment completed)
- User is the CR creator or ADMIN
- Risk assessment exists

**Processing**:
- Transition status from ANALYZED to RISK_CONFIRMED
- Publish CrRiskConfirmedEvent to Kafka topic: `cr.risk_confirmed`
- Record confirmation timestamp
- Create audit log entry

**Side Effects**:
- Kafka event triggers Approval Service to initiate approval workflow
- CR becomes eligible for approver review

**Output**:
- HTTP 200 OK
- CR object with status: RISK_CONFIRMED

---

### 3.2 Approval Workflow

#### FR-AP-001: List Pending Approvals
**Requirement**: Approvers can view all CRs pending their decision.

**Authorization**: APPROVER role

**Query Parameters**:
- `status` (optional): RISK_CONFIRMED (waiting for decision)
- `page` (optional)
- `pageSize` (optional)

**Output**:
- HTTP 200 OK
- Array of CR objects with risk assessment details
- Each CR includes: riskScore, riskLevel, blastRadius, confidence, technicalAnalysis, cabGuidance

---

#### FR-AP-002: Approve Change Request
**Requirement**: Approvers can approve a CR, advancing it to technician assignment.

**Input**:
- CR ID (path parameter)
- Approval Comments (optional, string, max 500 chars)

**Processing**:
- Validate CR status is RISK_CONFIRMED
- Validate user has APPROVER role
- Set status to APPROVED
- Record approver user ID and timestamp
- Store approval comments
- Publish CrApprovedEvent to Kafka topic: `cr.approved`
- Create audit log entry

**Side Effects**:
- Kafka event triggers Technician Service to create assignment opportunities
- CR becomes eligible for technician assignment

**Output**:
- HTTP 200 OK
- CR object with status: APPROVED, approver info

**Error Handling**:
- 400: Invalid state transition
- 404: CR not found

---

#### FR-AP-003: Reject Change Request
**Requirement**: Approvers can reject a CR with documented reasons.

**Input**:
- CR ID (path parameter)
- Rejection Reason (required, string, max 500 chars)

**Processing**:
- Validate CR status is RISK_CONFIRMED
- Set status to REJECTED
- Record approver user ID and timestamp
- Store rejection reason
- Publish CrRejectedEvent to Kafka topic: `cr.rejected`
- Create audit log entry

**Side Effects**:
- CR workflow terminates (no further action possible without re-submission)
- Creator is notified of rejection

**Output**:
- HTTP 200 OK
- CR object with status: REJECTED

---

### 3.3 AI-Powered Risk Assessment

#### FR-RA-001: Automated Risk Scoring
**Requirement**: Risk Assessment Agent automatically analyzes CRs and generates risk scores with LLM-grounded reasoning.

**Triggers**: When CR is submitted (status: DRAFT → SUBMITTED)

**Processing**:
1. **Context Enrichment**:
   - Load CR metadata (domain, changeType, region, assets)
   - Load network topology from network_inventory.csv
   - Calculate asset criticality (internet-facing, core asset ratio)
   - Compute blast radius (MINIMAL, LOCAL, REGIONAL, GLOBAL)

2. **Feature Engineering**:
   - Generate 20+ ML features from context
   - Features include: asset_count, internet_facing_ratio, core_asset_ratio, temporal_features (peak hours, weekends), rollback_available, blast_radius_category

3. **ML Inference**:
   - Load pre-trained XGBoost models
   - Run regressor: outputs risk_score (0-100)
   - Run classifier: outputs risk_level (LOW, MEDIUM, HIGH, CRITICAL)
   - Compute confidence score based on model certainty and signal strength

4. **Historical Grounding**:
   - Find similar past changes using feature-space nearest neighbors
   - Aggregate historical evidence:
     - Similar changes analyzed
     - With outages (count)
     - With rollbacks (count)
   - Calibrate confidence based on similarity matches

5. **LLM Reasoning**:
   - Call Groq API with enriched prompt
   - Generate structured narrative:
     - Executive Summary (1 paragraph)
     - Technical Analysis (2-3 paragraphs)
     - CAB Guidance (risk-specific recommendations)
     - Recommended Mitigations (action items)

6. **Persistence**:
   - Store RiskAssessment in MySQL with:
     - risk_score, risk_level, blast_radius, confidence
     - technical_analysis, executive_summary, cab_guidance, recommendations
     - grounding_evidence_id (link to GroundingEvidence record)
     - audit timestamps

7. **Event Publication**:
   - Publish RiskAssessmentEvent to Kafka topic: `ai.risk.completed`
   - Update CR status to ANALYZED

**Error Handling**:
- Invalid or incomplete CR: Dead-letter queue (DLQ) to `risk-assessments-dlq`
- LLM API failure: Retry with exponential backoff (3 retries), use fallback narrative
- Database error: Log and re-queue for processing

**Output**:
- RiskAssessmentEvent (Kafka):
  ```json
  {
    "crId": "uuid",
    "riskScore": 75,
    "riskLevel": "HIGH",
    "blastRadius": "REGIONAL",
    "confidence": 0.92,
    "executiveSummary": "...",
    "technicalAnalysis": "...",
    "cabGuidance": "...",
    "recommendations": ["...", "..."],
    "groundingEvidence": {
      "similarChangesAnalyzed": 12,
      "withOutages": 2,
      "withRollbacks": 1
    },
    "timestamp": "2026-05-28T10:30:00Z"
  }
  ```

---

### 3.4 Intelligent Runbook Generation

#### FR-RB-001: Generate Runbook for Approved CR
**Requirement**: Runbook Agent automatically generates operational runbooks for approved CRs using RAG.

**Triggers**: When CR is approved (Kafka event: `cr.approved`)

**Processing**:
1. **Embedding & Retrieval**:
   - Generate embedding for CR (title + description + domain + changeType)
   - Query ChromaDB for similar historical runbooks
   - Retrieve top-5 matches (same domain + changeType preferred)

2. **Asset Enrichment**:
   - Load asset details from network_inventory.csv
   - Enrich with: vendor, OS, criticality level, region
   - Filter assets by region to localize runbook

3. **Topology Analysis**:
   - Build network dependency graph for affected assets
   - Identify critical paths and redundancy
   - Determine regional impact scope
   - Generate vendor-specific guidance (Cisco IOS-XE, ASR, etc.)

4. **LLM-Driven Generation**:
   - Call Groq API with enriched prompt:
     - CR details
     - Retrieved historical runbooks (context)
     - Asset inventory
     - Topology analysis
     - Vendor-specific guidance templates
   - LLM generates structured JSON runbook with sections:
     - Pre-checks (5-8 steps)
     - Execution steps (8-15 steps)
     - Validation steps (5-8 steps)
     - Rollback procedures (5-8 steps)
     - Monitoring guidance (alerts, metrics)
     - Escalation conditions (rules + actions)

5. **Post-Processing**:
   - Cleanup placeholders: `[VENDOR]` → actual vendor, `[OS]` → actual OS
   - Validate JSON schema
   - Renumber steps sequentially
   - Calculate total estimated duration

6. **Persistence & Publication**:
   - Store GeneratedRunbook in MySQL:
     - crId, runbook JSON (all sections)
     - Generated timestamp, generatedBy (agent ID)
   - Publish RunbookGeneratedEvent to Kafka topic: `runbook.generated`

**Runbook Output Structure**:
```json
{
  "runbookId": "uuid",
  "crId": "uuid",
  "title": "Change title",
  "riskNotes": "Risk summary",
  "preChecks": [
    {
      "stepNumber": 1,
      "title": "Check prerequisites",
      "description": "Verify...",
      "expectedDuration": "5 minutes",
      "riskLevel": "LOW",
      "owner": "Ops Team",
      "status": "PENDING"
    }
  ],
  "executionSteps": [...],
  "validationSteps": [...],
  "rollbackSteps": [...],
  "monitoringGuidance": {
    "metrics": ["CPU", "Memory", "Network"],
    "alertThresholds": {...},
    "dashboards": [...]
  },
  "escalationConditions": [
    {
      "condition": "If response time > 2s",
      "action": "Page on-call engineer"
    }
  ],
  "historicalSources": ["runbook_id_1", "runbook_id_2"],
  "generatedAt": "2026-05-28T10:35:00Z",
  "estimatedDuration": "45 minutes"
}
```

**Error Handling**:
- LLM generation timeout: Fallback to template-based runbook
- Asset not found: Use placeholder and flag for manual review
- ChromaDB unavailable: Generate without historical context

**Approver Editing**: After generation, approvers can edit runbooks:
- Add/edit/delete steps in any section
- Modify monitoring guidance
- Add escalation conditions
- System auto-renumbers steps

---

### 3.5 Technician Assignment & Execution

#### FR-TE-001: Assign Technician to CR
**Requirement**: Approvers can assign one or more technicians to execute an approved CR.

**Authorization**: APPROVER role

**Input**:
- CR ID (path parameter)
- Technician User ID (required)
- Scheduled Execution Window (optional, ISO8601 range)
- Priority (optional, enum: LOW, MEDIUM, HIGH, CRITICAL)

**Processing**:
- Validate CR is in APPROVED status
- Validate technician exists and has TECHNICIAN role
- Create TechnicianAssignment record
- Set status to UNSCHEDULED
- Record assignment timestamp and approver ID
- Publish TechnicianAssignedEvent to Kafka topic: `cr.technician.assigned`
- Create audit log entry

**Output**:
- HTTP 200 OK
- TechnicianAssignment object

**Constraints**:
- One CR can have multiple technicians assigned
- Same technician cannot be assigned twice to same CR

---

#### FR-TE-002: View Assigned Tasks
**Requirement**: Technicians can view all CRs assigned to them (their task list).

**Authorization**: TECHNICIAN role (can only see own tasks)

**Output**:
- HTTP 200 OK
- Array of assignments with:
  - CR details (title, description, domain, changeType)
  - Risk assessment (riskScore, riskLevel, blastRadius)
  - Runbook details
  - Assignment status (UNSCHEDULED, SCHEDULED, IN_PROGRESS, COMPLETED)
  - Priority
  - Scheduled window

**Query Parameters**:
- `status` (optional): Filter by assignment status
- `priority` (optional): Filter by priority
- `page` (optional)

---

#### FR-TE-003: Schedule Task Execution
**Requirement**: Technicians can schedule a CR execution for a specific time window.

**Input**:
- CR ID (path parameter)
- Execution Date (required, date)
- Execution Start Time (required, time)
- Execution End Time (required, time)
- Estimated Duration (required, minutes)
- Prepared By (required, string)

**Validation**:
- Time window is within scheduled CR window (if specified)
- Time window is in the future (>=1 hour from now)
- Estimated duration fits in scheduled window

**Processing**:
- Update assignment status to SCHEDULED
- Record scheduled execution window
- Store preparation notes
- Create audit log entry
- Publish TaskScheduledEvent to Kafka topic: `cr.execution.scheduled`

**Output**:
- HTTP 200 OK
- Updated TechnicianAssignment object

---

#### FR-TE-004: Start Execution
**Requirement**: Technicians can initiate CR execution and begin following runbook steps.

**Input**:
- CR ID (path parameter)
- Start Notes (optional, string)

**Processing**:
- Update assignment status to IN_PROGRESS
- Record actual start timestamp
- Create ExecutionLog record
- Publish ExecutionStartedEvent to Kafka topic: `cr.execution.started`
- Create audit log entry

**Output**:
- HTTP 200 OK
- ExecutionLog object with initial timestamp

---

#### FR-TE-005: Log Execution Progress
**Requirement**: Technicians can log progress on individual runbook steps during execution.

**Input**:
- CR ID (path parameter)
- Step Number (required, integer)
- Status (required, enum: IN_PROGRESS, COMPLETED, FAILED)
- Duration (optional, minutes)
- Notes (optional, string, max 1000 chars)
- Actual Output (optional, string, max 2000 chars)

**Processing**:
- Validate step exists in runbook
- Update ExecutionLog entry
- Store step status and notes
- Create step-level audit log
- If step failed, set rollback_required flag

**Output**:
- HTTP 200 OK
- Updated ExecutionLog object

---

#### FR-TE-006: Complete Execution
**Requirement**: Technicians record successful completion or failure of CR execution.

**Input**:
- CR ID (path parameter)
- Overall Status (required, enum: SUCCESS, FAILED)
- Duration Actual (required, minutes)
- Issues Encountered (optional, string)
- Rollback Required (optional, boolean)
- Completion Notes (optional, string)

**Processing**:
- Validate assignment is IN_PROGRESS
- Update assignment status to COMPLETED
- Record end timestamp
- Set overall completion status
- If issues logged: update CR with incident flag
- Publish ExecutionCompletedEvent to Kafka topic: `cr.execution.completed`
- Create comprehensive audit log entry
- Generate execution report

**Side Effects**:
- If failure: CR can be re-assigned or marked for post-mortem
- If success: Update change metadata with actual impact metrics

**Output**:
- HTTP 200 OK
- ExecutionLog object with completion details
- Link to execution report (PDF/JSON)

---

#### FR-TE-007: View Execution History
**Requirement**: Technicians can view all past executions with details and outcomes.

**Authorization**: TECHNICIAN role (own executions only)

**Output**:
- HTTP 200 OK
- Array of past ExecutionLog records with:
  - CR details
  - Execution timestamps
  - Overall status
  - Issues and notes
  - Duration

**Filters**:
- Date range
- Status (success/failed)
- CR domain
- Pagination

---

#### FR-TE-008: Dashboard Metrics
**Requirement**: Technicians can view assignment summary and performance metrics on dashboard.

**Output**:
- Pending assignments (count by priority)
- Scheduled executions (next 7 days)
- In-progress tasks (count)
- Completed tasks (month-to-date)
- Success rate (%)
- Average execution duration vs. estimate

---

### 3.6 Authentication & Authorization

#### FR-AU-001: User Registration
**Requirement**: New users can register for the system with credentials.

**Input**:
- Name (required, string, max 100 chars)
- Email (required, valid email, unique)
- Password (required, min 6 chars, complexity rules)
- Role (optional, defaults based on email domain or admin config)

**Processing**:
- Validate email format and uniqueness
- Validate password complexity (uppercase, lowercase, number, special char)
- Hash password using bcrypt
- Create User record in MySQL
- Assign default role based on organization rules
- Generate JWT token (24-hour expiration)
- Create audit log entry

**Output**:
- HTTP 201 Created
- JWT token for immediate use
- User object

**Error Handling**:
- 400: Validation errors
- 409: Email already exists

---

#### FR-AU-002: User Login
**Requirement**: Users can authenticate and receive JWT tokens.

**Input**:
- Email (required, valid email)
- Password (required)

**Processing**:
- Look up user by email
- Verify password hash
- If valid: Generate JWT token (24-hour expiration)
- If invalid: Return 401 with generic error message
- Log authentication attempt
- Create audit log entry

**JWT Contents**:
- User ID (sub)
- Email (email)
- Role (role)
- Expiration (exp): 24 hours from now
- Algorithm: HS256

**Output**:
- HTTP 200 OK
- JWT token string
- User object (for frontend context)

**Error Handling**:
- 400: Missing email or password
- 401: Invalid credentials

---

#### FR-AU-003: Token Validation
**Requirement**: All protected endpoints validate JWT token authenticity and expiration.

**Processing** (per request):
- Extract JWT from Authorization header
- Verify signature using HS256 secret
- Check expiration time
- Extract user ID and role from token

**Error Handling**:
- 401: Missing or invalid token
- 401: Token expired

---

### 3.7 Role-Based Access Control (RBAC)

#### FR-RB-001: RBAC Enforcement
**Requirement**: System enforces role-based access control on all endpoints.

**Supported Roles**:
1. **ENGINEER**: Can create and submit CRs, view own CRs and assessments
2. **APPROVER**: Can approve/reject CRs, assign technicians, edit runbooks
3. **TECHNICIAN**: Can view assigned tasks, execute and log progress
4. **ADMIN**: Full access to all endpoints and user management

**Authorization Model**:
- JWT token contains user role
- Each endpoint is decorated with required role(s)
- Requests without required role return 403 Forbidden
- Admin role overrides all restrictions (except self-targeting restrictions)

**Access Matrix**:

| Resource | ENGINEER | APPROVER | TECHNICIAN | ADMIN |
|----------|----------|----------|-----------|-------|
| Create CR | ✓ | ✓ | ✗ | ✓ |
| Submit CR | ✓ | ✓ | ✗ | ✓ |
| View CR | ✓ (own) | ✓ | ✓ (assigned) | ✓ |
| Approve CR | ✗ | ✓ | ✗ | ✓ |
| Assign Tech | ✗ | ✓ | ✗ | ✓ |
| View Tasks | ✗ | ✗ | ✓ | ✓ |
| Execute Task | ✗ | ✗ | ✓ | ✓ |
| Edit Runbook | ✗ | ✓ | ✗ | ✓ |

---

## 4. Non-Functional Requirements

### 4.1 Performance Requirements

| Requirement | Target | Priority |
|-------------|--------|----------|
| CR Creation Response Time | <500ms | P0 |
| List CRs (100 records) | <1s | P0 |
| Risk Assessment Latency | <5 minutes (async) | P0 |
| Runbook Generation Latency | <3 minutes (async) | P0 |
| Task Assignment Response | <1s | P1 |
| Approval API Response | <500ms | P0 |
| Dashboard Load Time | <2s | P1 |
| Concurrent Users Supported | 1000+ | P1 |
| Peak Requests Per Second | 500 RPS | P1 |

### 4.2 Availability & Reliability

| Requirement | Target | Priority |
|-------------|--------|----------|
| System Availability | 99.5% | P0 |
| Recovery Time Objective (RTO) | <15 minutes | P0 |
| Recovery Point Objective (RPO) | <5 minutes | P0 |
| Database Backup Frequency | Hourly | P0 |
| Service Restart Time | <2 minutes | P1 |
| Data Loss Tolerance | Zero | P0 |

### 4.3 Scalability Requirements

| Component | Scale Target | Notes |
|-----------|--------------|-------|
| Concurrent Users | 1000+ | Database connection pooling required |
| Change Requests | 10,000+/month | Archival after 90 days |
| Execution Logs | 100,000+/month | Partitioning by date recommended |
| API Rate Limiting | 10 requests/second per user | Token bucket algorithm |
| Database Size | <50GB in first year | MySQL with partitioning |

### 4.4 Security Requirements

| Requirement | Details | Priority |
|-------------|---------|----------|
| **Authentication** | JWT-based, 24-hour expiration | P0 |
| **Password Hashing** | bcrypt (min 10 rounds) | P0 |
| **HTTPS** | All API endpoints over TLS 1.2+ | P0 |
| **CORS** | Whitelist specific frontend origin | P1 |
| **SQL Injection** | Parameterized queries (JPA/ORM) | P0 |
| **Encryption at Rest** | Database passwords, API keys in vault | P0 |
| **Audit Logging** | All state changes logged with user ID, timestamp | P0 |
| **Rate Limiting** | 10 requests/second per user (IP-based fallback) | P1 |
| **Input Validation** | All inputs validated server-side | P0 |
| **CSRF Protection** | Token-based (if not API-only) | P1 |
| **API Key Rotation** | Support for secret rotation | P2 |
| **PII Protection** | No passwords, personal numbers logged | P0 |

### 4.5 Data Requirements

| Requirement | Details |
|-------------|---------|
| **Data Retention** | CRs: 7 years for audit, Execution logs: 3 years |
| **Data Archival** | Old records archived to cold storage after 1 year |
| **Backup Strategy** | Daily full backup + hourly incremental |
| **Disaster Recovery** | Cross-region replication capability |
| **Data Consistency** | ACID transactions for financial/critical operations |
| **Referential Integrity** | Foreign key constraints enabled |

### 4.6 Maintainability & Supportability

| Requirement | Details |
|-------------|---------|
| **Code Quality** | Sonar coverage >80%, no critical issues |
| **Logging** | Structured logging (JSON) with correlation IDs |
| **Monitoring** | Prometheus + Grafana dashboards |
| **Documentation** | API docs (Swagger), Architecture ADRs, Runbooks |
| **Error Messages** | User-friendly, with resolution suggestions |
| **Deployment** | Blue-green deployments, rollback capability |

### 4.7 Compliance Requirements

| Requirement | Details | Standard |
|-------------|---------|----------|
| **Audit Trail** | 100% event logging with immutable timestamps | SOX |
| **Access Control** | Role-based, with audit of permission changes | HIPAA, SOX |
| **Data Encryption** | In transit (TLS) and at rest (AES-256) | PCI-DSS |
| **Incident Response** | Logging, alerting, incident workflow | ISO 27001 |
| **User Activity Tracking** | Log user actions for forensics | SOX, HIPAA |
| **Compliance Reports** | Automated report generation | ISO 27001 |

---

## 5. System Architecture Overview

### 5.1 Architecture Pattern
- **Microservices Architecture**: 5 independent, loosely-coupled services
- **Event-Driven**: Kafka-based async communication for state transitions
- **API-First**: RESTful APIs (JSON) between services
- **AI-Integrated**: Python agents for risk assessment and runbook generation
- **Database per Service**: Each service owns its MySQL schema

### 5.2 Service Inventory

| Service | Port | Purpose | Dependencies |
|---------|------|---------|--------------|
| **Auth Service** | 9003 | JWT issuance, user management | MySQL |
| **Change Request Service** | 9004 | CR lifecycle management | MySQL, Kafka |
| **Approval Service** | 9005 | Approval workflow | MySQL, Kafka |
| **Runbook Service** | 8080 | Runbook retrieval, editing | MySQL, Change Request Service (Feign) |
| **Technician Service** | 9006 | Assignment, execution, logging | MySQL, Kafka, Runbook Service (Feign) |
| **Risk Assessment Agent** | 8000 | Risk scoring | MySQL, Kafka, Groq API |
| **Runbook Agent** | 8001 | Runbook generation | Kafka, Groq API, ChromaDB |
| **Frontend** | 5173 | React web UI | All backend services |

### 5.3 Data Flow

```
Change Manager                 Approver                      Technician
        │                          │                             │
        ├─ Create CR ─────────────>│                             │
        │                          │                             │
        ├─ Submit CR ──────────────┤                             │
        │    │                     │                             │
        │    └─> Kafka: change-requests                          │
        │           │                                            │
        │           └─> Risk Assessment Agent (ML + LLM)         │
        │                    │                                   │
        │                    └─> Kafka: ai.risk.completed        │
        │                           │                            │
        │                           └──> CR status: ANALYZED     │
        │                                    │                  │
        │<─────── Risk Assessment (UI) ─────┤                  │
        │                                    │                  │
        ├─ Confirm Risk ────────────────────>│                  │
        │    │                               │                  │
        │    └─> Kafka: cr.risk_confirmed    │                  │
        │           │                        │                  │
        │           └──> CR status: RISK_CONFIRMED              │
        │                                    │                  │
        │                    ┌───────────────┴─────┐             │
        │                    │ Approver Reviews    │             │
        │                    │ Risk Assessment     │             │
        │                    └────────┬────────────┘             │
        │                             │                         │
        │                   ┌─────────┴──────────┐              │
        │                   │ Approve/Reject CR  │              │
        │                   └──────────┬─────────┘              │
        │                              │                        │
        │                ┌─────────────┴──────────────┐          │
        │                │ If Approved:               │          │
        │                │ - Kafka: cr.approved       │          │
        │                │ - Runbook Agent generates  │          │
        │                │ - Create Assignment Option │          │
        │                └──────────┬────────────────┘           │
        │                           │                            │
        │         ┌─────────────────┴──────────────┐              │
        │         │ Assign Technician to CR        │              │
        │         │ Kafka: cr.technician.assigned  │              │
        │         └──────────────┬─────────────────┘              │
        │                        │                               │
        │                        └──────> Technician's Task List │
        │                                       │                │
        │                              ┌────────┴─────────┐      │
        │                              │ Schedule & Execute│      │
        │                              │ Log Progress     │      │
        │                              │ Complete Task    │      │
        │                              └────────┬─────────┘      │
        │                                       │                │
        │                              ┌────────┴──────────┐     │
        │                              │ Kafka: execution  │     │
        │                              │ events published  │     │
        │                              └───────────────────┘     │
        │                                                        │
        └─ View Audit Trail / Reports ──────────────────────────>
```

### 5.4 Sequence Diagrams

#### 5.4.1 Change Request Submission & Risk Assessment
```
CR Creator              Change Req Service     Kafka              Risk Agent           DB
   │                           │                 │                   │               │
   ├─ POST /v1/change-requests─>│                 │                   │               │
   │                           ├─ Validate        │                   │               │
   │                           ├─ Create CR       │                   │               │
   │                           ├─────────────────────────────────────────────────────>│
   │                           │                 │                   │          INSERT
   │                           │<────────────────────────────────────────────────────┤
   │<─ 201 Created (CR ID)─────┤                 │                   │               │
   │                           │                 │                   │               │
   ├─ POST /v1/change-requests/{id}/submit─────>│                 │               │
   │                           ├─ Validate       │                   │               │
   │                           ├─ UPDATE status  │                   │               │
   │                           ├─────────────────────────────────────────────────────>│
   │                           │                 │                   │          UPDATE
   │                           ├─ Publish event ─┼─> ChangeRequestEvent              │
   │<─ 200 OK ─────────────────┤                 │                   │               │
   │                           │                 │   subscribe()     │               │
   │                           │                 │<─────────────────┤               │
   │                           │                 │                   ├─ EnrichContext
   │                           │                 │                   ├─ FeatureEngineer
   │                           │                 │                   ├─ ML Predict
   │                           │                 │                   ├─ LLM Reason
   │                           │                 │                   ├─ Create RiskAssessment
   │                           │                 │                   ├──────────────────────────>
   │                           │                 │                   │          INSERT
   │                           │                 │                   │<──────────────────────────┤
   │                           │                 │<─ RiskAssessmentEvent ──────────────┤
   │                           ├─ handleEvent()  │                   │                │
   │                           ├─ UPDATE CR status: ANALYZED         │                │
   │                           ├────────────────────────────────────────────────────>│
   │                           │                 │                   │           UPDATE
   │                           │<────────────────────────────────────────────────────┤
   │                           │                 │                   │               │
   │<─ View CR (risk details)──┤                 │                   │               │
   │  (GET /v1/change-requests/{id})            │                   │               │
```

#### 5.4.2 Approval → Technician Assignment Flow
```
Approver             Approval Service        Kafka           Technician Service       DB
   │                       │                   │                    │               │
   ├─ GET /pending ────────>│                  │                    │               │
   │  (list CRs ready for   │                  │                    │               │
   │   approval)            │                  │                    │               │
   │<─ 200 OK ─────────────┤                  │                    │               │
   │ [CR1, CR2, ...]        │                  │                    │               │
   │                        │                  │                    │               │
   ├─ Approve CR ─────────>│                  │                    │               │
   │ POST /v1/change-requests/{crId}/approve   │                    │               │
   │                        ├─ Validate        │                    │               │
   │                        ├─ UPDATE status   │                    │               │
   │                        ├────────────────────────────────────────────────────>
   │                        │                 │                    │          UPDATE
   │<─ 200 OK ─────────────┤                 │                    │<──────────────┤
   │                        ├─ Publish event ─┼─> CrApprovedEvent    │
   │                        │                 │                    │
   │                        │                 │   subscribe()       │
   │                        │                 │<───────────────────┤
   │                        │                 │                    ├─ Create TechnicianAssignment
   │                        │                 │                    ├──────────────────────────>
   │                        │                 │                    │          INSERT
   │                        │                 │                    │<──────────────────────────┤
   │                        │                 │                    │
   ├─ GET /v1/technicians/assign/{crId}/candidates
   │  (list available techs) ├─ Query DB ────────────────────────────────────────────────>
   │                        │                 │                    │   SELECT users
   │<─ 200 OK ─────────────┤                 │                    │<──────────────┤
   │ [Tech1, Tech2, ...]    │                 │                    │
   │                        │                 │                    │
   ├─ POST /v1/technicians/assign/{crId}
   │  {"technicianId": "..."}
   │                        ├─ Validate ──────────────────────────────────────────────────>
   │                        │                 │                    │       SELECT assign
   │                        │                 │                    │<──────────────┤
   │                        ├─ Create Assignment
   │                        ├──────────────────────────────────────────────────────────────>
   │<─ 200 OK ─────────────┤                 │                    │          INSERT
   │ {assignmentId, ...}    │                 │                    │<──────────────┤
```

---

## 6. Data Requirements

### 6.1 Data Entities

#### Change Request Entity
```
Table: change_requests
├── crId (UUID, PK)
├── createdBy (UUID, FK → users.id)
├── title (VARCHAR 200)
├── description (VARCHAR 2000)
├── domain (ENUM: database, network, application, infrastructure, other)
├── changeType (ENUM: MIGRATION, PATCH, UPGRADE, CONFIGURATION, SECURITY, ROLLBACK)
├── region (VARCHAR 50)
├── status (ENUM: DRAFT, SUBMITTED, ANALYZED, RISK_CONFIRMED, APPROVED, REJECTED)
├── scheduledStart (DATETIME)
├── scheduledEnd (DATETIME)
├── rollbackAvailable (BOOLEAN)
├── businessJustification (TEXT)
├── createdAt (DATETIME)
├── updatedAt (DATETIME)
├── approvedBy (UUID, FK → users.id, nullable)
├── approvedAt (DATETIME, nullable)
├── rejectedAt (DATETIME, nullable)
├── rejectionReason (TEXT, nullable)
└── INDEX idx_status, idx_domain, idx_region
```

#### Risk Assessment Entity
```
Table: risk_assessments
├── assessmentId (UUID, PK)
├── crId (UUID, FK → change_requests.crId)
├── riskScore (INT 0-100)
├── riskLevel (ENUM: LOW, MEDIUM, HIGH, CRITICAL)
├── blastRadius (ENUM: MINIMAL, LOCAL, REGIONAL, GLOBAL)
├── confidence (DECIMAL 0.0-1.0)
├── executiveSummary (TEXT)
├── technicalAnalysis (TEXT)
├── cabGuidance (TEXT)
├── recommendations (JSON array)
├── groundingEvidenceId (UUID, FK)
├── createdAt (DATETIME)
├── updatedAt (DATETIME)
└── INDEX idx_crId, idx_riskLevel
```

#### Generated Runbook Entity
```
Table: generated_runbooks
├── runbookId (UUID, PK)
├── crId (UUID, FK → change_requests.crId)
├── title (VARCHAR 500)
├── riskNotes (TEXT)
├── preChecks (JSON array)
├── executionSteps (JSON array)
├── validationSteps (JSON array)
├── rollbackSteps (JSON array)
├── monitoringGuidance (JSON object)
├── escalationConditions (JSON array)
├── estimatedDuration (INT minutes)
├── historicalSources (JSON array of runbook IDs)
├── generatedAt (DATETIME)
├── generatedBy (VARCHAR 100)
├── editedBy (VARCHAR 120, nullable)
├── editedAt (DATETIME, nullable)
└── INDEX idx_crId
```

#### Technician Assignment Entity
```
Table: technician_assignments
├── assignmentId (UUID, PK)
├── crId (UUID, FK → change_requests.crId)
├── technicianId (UUID, FK → users.id)
├── assignedBy (UUID, FK → users.id)
├── status (ENUM: UNSCHEDULED, SCHEDULED, IN_PROGRESS, COMPLETED, FAILED)
├── priority (ENUM: LOW, MEDIUM, HIGH, CRITICAL)
├── scheduledStart (DATETIME, nullable)
├── scheduledEnd (DATETIME, nullable)
├── estimatedDuration (INT minutes, nullable)
├── createdAt (DATETIME)
├── completedAt (DATETIME, nullable)
└── INDEX idx_crId, idx_technicianId, idx_status
```

#### Execution Log Entity
```
Table: execution_logs
├── executionId (UUID, PK)
├── assignmentId (UUID, FK → technician_assignments.assignmentId)
├── crId (UUID, FK → change_requests.crId)
├── technicianId (UUID, FK → users.id)
├── status (ENUM: IN_PROGRESS, COMPLETED_SUCCESS, COMPLETED_FAILED)
├── startedAt (DATETIME)
├── completedAt (DATETIME, nullable)
├── durationMinutes (INT, nullable)
├── issuesEncountered (TEXT)
├── rollbackRequired (BOOLEAN)
├── completionNotes (TEXT)
├── reportUrl (VARCHAR 255, nullable)
├── createdAt (DATETIME)
└── INDEX idx_crId, idx_technicianId, idx_status
```

#### User Entity
```
Table: users
├── id (UUID, PK)
├── name (VARCHAR 100)
├── email (VARCHAR 120, UNIQUE)
├── passwordHash (VARCHAR 255)
├── role (ENUM: ENGINEER, APPROVER, TECHNICIAN, ADMIN)
├── isActive (BOOLEAN, default TRUE)
├── createdAt (DATETIME)
├── lastLogin (DATETIME, nullable)
└── INDEX idx_email, idx_role
```

#### Audit Log Entity
```
Table: audit_logs
├── auditId (UUID, PK)
├── entityType (VARCHAR 100) -- e.g., 'CR', 'Assignment', 'Runbook'
├── entityId (UUID)
├── action (VARCHAR 50) -- e.g., 'CREATE', 'UPDATE', 'DELETE'
├── performedBy (UUID, FK → users.id)
├── changes (JSON object) -- old/new values
├── timestamp (DATETIME)
├── ipAddress (VARCHAR 45)
└── INDEX idx_entityId, idx_performedBy, idx_timestamp
```

### 6.2 Data Volume Projections (Year 1)

| Entity | Estimated Records | Monthly Growth |
|--------|-------------------|-----------------|
| Change Requests | 120,000 | 10,000 |
| Risk Assessments | 120,000 | 10,000 |
| Runbooks | 120,000 | 10,000 |
| Technician Assignments | 180,000 | 15,000 |
| Execution Logs | 200,000 | 17,000 |
| Audit Logs | 1,000,000 | 83,000 |
| Users | 500 | 20 |

**Total DB Size Estimate**: ~25 GB (includes indexes, overhead)

### 6.3 Data Quality Requirements

| Requirement | Details |
|-------------|---------|
| **Completeness** | No NULL values in required fields (enforced at DB constraints) |
| **Uniqueness** | Email unique, CR ID unique, no duplicate assignments |
| **Accuracy** | Timestamps validated to be reasonable (not in future) |
| **Consistency** | Foreign keys enforced, cascading deletes for cleanup |
| **Timeliness** | Real-time updates for CR and assignment status changes |

---

## 7. Integration Requirements

### 7.1 Kafka Message Specifications

#### Topic: `change-requests`
**Event**: ChangeRequestEvent (when CR submitted)
```json
{
  "crId": "uuid",
  "createdBy": "uuid",
  "title": "string",
  "description": "string",
  "domain": "enum",
  "changeType": "enum",
  "region": "string",
  "assets": [{...}],
  "scheduledStart": "ISO8601",
  "scheduledEnd": "ISO8601",
  "rollbackAvailable": "boolean",
  "timestamp": "ISO8601"
}
```
**Consumers**: Risk Assessment Agent

---

#### Topic: `ai.risk.completed`
**Event**: RiskAssessmentEvent (when risk assessment completes)
```json
{
  "crId": "uuid",
  "riskScore": "integer 0-100",
  "riskLevel": "enum: LOW|MEDIUM|HIGH|CRITICAL",
  "blastRadius": "enum: MINIMAL|LOCAL|REGIONAL|GLOBAL",
  "confidence": "float 0.0-1.0",
  "executiveSummary": "string",
  "technicalAnalysis": "string",
  "cabGuidance": "string",
  "recommendations": ["string"],
  "groundingEvidence": {
    "similarChangesAnalyzed": "integer",
    "withOutages": "integer",
    "withRollbacks": "integer"
  },
  "timestamp": "ISO8601"
}
```
**Consumers**: Change Request Service, Approval Service

---

#### Topic: `cr.risk_confirmed`
**Event**: CrRiskConfirmedEvent (when CR moves to RISK_CONFIRMED)
```json
{
  "crId": "uuid",
  "confirmedBy": "uuid",
  "confirmedAt": "ISO8601"
}
```
**Consumers**: Approval Service

---

#### Topic: `cr.approved`
**Event**: CrApprovedEvent (when CR is approved)
```json
{
  "crId": "uuid",
  "approvedBy": "uuid",
  "approvedAt": "ISO8601",
  "approvalComments": "string"
}
```
**Consumers**: Runbook Agent, Technician Service

---

#### Topic: `cr.technician.assigned`
**Event**: TechnicianAssignedEvent (when tech assigned to CR)
```json
{
  "assignmentId": "uuid",
  "crId": "uuid",
  "technicianId": "uuid",
  "assignedBy": "uuid",
  "priority": "enum: LOW|MEDIUM|HIGH|CRITICAL",
  "assignedAt": "ISO8601"
}
```
**Consumers**: Technician Service

---

#### Topic: `cr.execution.started`
**Event**: ExecutionStartedEvent (when technician starts execution)
```json
{
  "executionId": "uuid",
  "assignmentId": "uuid",
  "crId": "uuid",
  "technicianId": "uuid",
  "startedAt": "ISO8601"
}
```
**Consumers**: Audit Service, Monitoring Service

---

#### Topic: `cr.execution.completed`
**Event**: ExecutionCompletedEvent (when execution finishes)
```json
{
  "executionId": "uuid",
  "crId": "uuid",
  "technicianId": "uuid",
  "status": "enum: SUCCESS|FAILED",
  "durationMinutes": "integer",
  "issuesEncountered": "string",
  "rollbackRequired": "boolean",
  "completedAt": "ISO8601"
}
```
**Consumers**: Audit Service, Dashboard Service, Post-mortem Service

---

### 7.2 REST API Contracts

**Base URLs by Service**:
- Auth Service: `http://localhost:9003`
- Change Request Service: `http://localhost:9004`
- Approval Service: `http://localhost:9005`
- Runbook Service: `http://localhost:8080`
- Technician Service: `http://localhost:9006`
- Risk Assessment Agent: `http://localhost:8000`
- Runbook Agent: `http://localhost:8001`

**Common Headers**:
- `Authorization: Bearer <jwt_token>`
- `Content-Type: application/json`
- `X-Correlation-ID: uuid` (for tracing, optional)

**Standard Response Format**:
```json
{
  "status": "success|error",
  "data": {...},
  "error": {
    "code": "string",
    "message": "string",
    "details": {...}
  },
  "timestamp": "ISO8601"
}
```

---

## 8. Security & Compliance Requirements

### 8.1 Authentication & Authorization

| Requirement | Implementation |
|-------------|-----------------|
| **Password Policy** | Min 8 chars, uppercase, lowercase, digit, special char |
| **Password Hashing** | bcrypt with 10+ rounds |
| **Password Expiration** | Every 90 days (admin enforced) |
| **Account Lockout** | Lock after 5 failed attempts, unlock after 15 min |
| **JWT Expiration** | 24 hours |
| **Token Refresh** | Not supported (re-authenticate after expiration) |
| **Multi-Factor Auth** | Optional (roadmap) |
| **Session Management** | Stateless (JWT only) |

### 8.2 Data Protection

| Layer | Requirement |
|-------|-------------|
| **In Transit** | TLS 1.2+ (HTTPS), cipher suite: TLS_ECDHE_RSA_WITH_AES_256_GCM_SHA384 or stronger |
| **At Rest** | AES-256 encryption for sensitive data (passwords in vault, API keys) |
| **Database** | Column-level encryption for PII (optional, high-risk environments) |
| **Backups** | Encrypted backups to secure storage (S3 with KMS) |
| **Key Management** | External vault (HashiCorp Vault or Azure Key Vault) |

### 8.3 PII & Sensitive Data Handling

| Data Type | Protection |
|-----------|-----------|
| **Passwords** | Hashed in DB, never logged |
| **API Keys** | Stored in vault, rotated quarterly |
| **JWT Tokens** | Never logged, expires in 24h |
| **User Emails** | Not logged in audit trail (only user ID) |
| **CR Content** | Treated as internal (not PII unless noted) |
| **Audit Logs** | Immutable, encrypted at rest |

### 8.4 Audit & Compliance

| Requirement | Details |
|-------------|---------|
| **Audit Trail** | All state changes logged with user ID, timestamp, action, entity ID |
| **Immutable Logs** | Append-only (INSERT only), no UPDATE/DELETE |
| **Log Retention** | 7 years for CR-related audits, 3 years for execution logs |
| **Compliance Reporting** | Monthly reports: user access, privilege changes, failed auth attempts |
| **Incident Response** | Logging for forensics, incident workflow, alerting |

### 8.5 Network Security

| Requirement | Implementation |
|-------------|-----------------|
| **CORS** | Whitelist specific frontend origin (not `*`) |
| **API Rate Limiting** | 10 req/sec per user (token-based), fallback to IP-based |
| **DDoS Protection** | WAF rules (cloudflare/AWS WAF recommended) |
| **Network Segmentation** | Services in private network, only API Gateway exposed |
| **VPC** | All services in same VPC with security groups |

### 8.6 Code & Dependency Security

| Requirement | Implementation |
|-------------|-----------------|
| **SAST** | SonarQube scanning (pre-commit, CI/CD) |
| **Dependency Scanning** | OWASP Dependency Check in CI/CD pipeline |
| **CVE Monitoring** | Automated alerts for vulnerable dependencies |
| **Code Review** | Peer review for all changes (2+ reviewers for security code) |
| **Secrets Detection** | GitGuardian or similar to prevent secret commits |

---

## 9. User Roles & Access Control

### 9.1 Role Definitions

#### ENGINEER
**Responsibility**: Create and submit change requests for review
**Permissions**:
- Create CRs
- Submit CRs for risk assessment
- View own CRs and risk assessments
- View approved runbooks (read-only)
- Cannot approve or execute

#### APPROVER
**Responsibility**: Review risk assessments, approve/reject CRs, assign technicians, edit runbooks
**Permissions**:
- View pending CRs awaiting approval
- Approve or reject CRs
- View all CRs and risk assessments
- Assign technicians to CRs
- Edit approved runbooks
- View technician execution progress
- Cannot execute CRs

#### TECHNICIAN
**Responsibility**: Execute CRs following runbooks, log progress
**Permissions**:
- View assigned CRs
- Schedule execution windows
- Start and complete execution
- Log step-by-step progress
- View runbooks (read-only)
- View own execution history
- Cannot approve or create CRs

#### ADMIN
**Responsibility**: System administration, user management, configuration
**Permissions**:
- All permissions of other roles
- Manage users (create, update, delete)
- Configure system settings
- View audit logs
- Reset user passwords
- Manage API keys and secrets

### 9.2 Access Control Matrix

See Section 3.7 for detailed matrix.

---

## 10. Service-Level Specifications

### 10.1 SLA Definition

| Service | Availability | Response Time (p95) | Response Time (p99) |
|---------|--------------|---------------------|---------------------|
| Auth Service | 99.9% | 200ms | 500ms |
| CR Service | 99.5% | 300ms | 800ms |
| Approval Service | 99.5% | 300ms | 800ms |
| Runbook Service | 99.5% | 400ms | 1000ms |
| Technician Service | 99.5% | 400ms | 1000ms |
| Frontend | 99.5% | 2000ms | 5000ms |

### 10.2 Incident Response SLA

| Severity | Detection | Response | Resolution |
|----------|-----------|----------|------------|
| **Critical** (outage) | 5 min | 15 min | 1 hour |
| **High** (degraded) | 15 min | 30 min | 4 hours |
| **Medium** (partial) | 30 min | 2 hours | 8 hours |
| **Low** (minor) | 24 hours | 24 hours | 5 days |

### 10.3 Monitoring & Alerting

| Metric | Threshold | Action |
|--------|-----------|--------|
| **CPU Usage** | >80% | Page on-call engineer |
| **Memory Usage** | >85% | Alert + scaling |
| **Disk Usage** | >90% | Alert + cleanup job |
| **Database Connections** | >80% of pool | Alert + investigate leak |
| **API Error Rate** | >1% | Page engineer |
| **Kafka Lag** | >10 min | Alert + investigate consumer |
| **Request Latency** | p95 > 2x baseline | Alert + investigate |
| **Authentication Failures** | >100/min from IP | Block IP + alert |

---

## 11. Glossary

| Term | Definition |
|------|-----------|
| **CAB** | Change Advisory Board; group that approves changes |
| **CR** | Change Request; a proposed infrastructure change |
| **RBAC** | Role-Based Access Control; permission model based on user roles |
| **RAG** | Retrieval-Augmented Generation; LLM technique using external data |
| **RTO** | Recovery Time Objective; target time to restore after outage |
| **RPO** | Recovery Point Objective; target data loss tolerance |
| **LLM** | Large Language Model (e.g., Groq LLaMA-2) |
| **JWT** | JSON Web Token; stateless authentication token |
| **TLS** | Transport Layer Security; encryption protocol for HTTPS |
| **ACID** | Atomicity, Consistency, Isolation, Durability; database transaction properties |
| **SAST** | Static Application Security Testing; code analysis |
| **DAST** | Dynamic Application Security Testing; runtime security testing |
| **DLQ** | Dead-Letter Queue; queue for failed/unprocessable messages |
| **XGBoost** | Gradient Boosting algorithm used for ML prediction |
| **ChromaDB** | Vector database for semantic search/retrieval |

---

## Document Approval

| Role | Name | Date | Signature |
|------|------|------|-----------|
| Product Manager | [Name] | [Date] | [Signature] |
| Tech Lead | [Name] | [Date] | [Signature] |
| Security Lead | [Name] | [Date] | [Signature] |
| Compliance Officer | [Name] | [Date] | [Signature] |

---

**Document End**
