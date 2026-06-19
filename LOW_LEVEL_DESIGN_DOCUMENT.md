# Intelligent Change Management (ICM) System
## Low-Level Design (LLD) Document

**Document Version:** 2.0  
**Document Date:** May 28, 2026  
**Status:** APPROVED  
**Last Updated:** May 28, 2026

---

## Executive Summary

This Low-Level Design (LLD) document provides detailed technical specifications for implementing the Intelligent Change Management (ICM) system. It covers architecture patterns, data models, algorithms, API specifications, service-to-service interactions, and deployment considerations for developers and DevOps teams.

---

## Table of Contents

1. [System Architecture](#system-architecture)
2. [Auth Service](#auth-service-detailed-specification)
3. [Change Request Service](#change-request-service-detailed-specification)
4. [Approval Service](#approval-service-detailed-specification)
5. [Runbook Service](#runbook-service-detailed-specification)
6. [Technician Service](#technician-service-detailed-specification)
7. [Risk Assessment Agent](#risk-assessment-agent-detailed-specification)
8. [Runbook Agent](#runbook-agent-detailed-specification)
9. [Frontend Architecture](#frontend-architecture)
10. [Database Schema](#database-schema)
11. [API Specifications](#api-specifications)
12. [Kafka Event Schema](#kafka-event-schema)
13. [Deployment Architecture](#deployment-architecture)
14. [Configuration Management](#configuration-management)
15. [Error Handling & Resilience](#error-handling--resilience)

---

## 1. System Architecture

### 1.1 Architectural Style: Microservices + Event-Driven

```
┌────────────────────────────────────────────────────────────────┐
│                      Frontend (React)                          │
│                    (Port 5173 / Vite)                          │
└──────────────┬─────────────────────────────────────────────────┘
               │
     ┌─────────┼──────────────────┐
     │         │                  │
┌────▼──────┐ │            ┌──────▼──────┐
│ API       │ │            │ Auth        │
│ Gateway   │ │            │ Service     │
│ (NGINX)   │ │            │ (9003)      │
└────┬──────┘ │            └──────┬──────┘
     │        │                   │
     │   ┌────▼─────────────────────────────────┐
     │   │                                       │
┌────▼───▼────────────────────────────────────────────────────────┐
│         Service Layer (Spring Boot 3.5.x, Java 17)              │
├────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────┐  ┌──────────────────┐                   │
│  │  Change Request  │  │    Approval      │                   │
│  │    Service       │  │    Service       │                   │
│  │     (9004)       │  │     (9005)       │                   │
│  └─────────┬────────┘  └────────┬─────────┘                   │
│            │                    │                              │
│  ┌─────────▼────────┐  ┌────────▼──────────┐                  │
│  │  Runbook Service │  │  Technician      │                  │
│  │     (8080)       │  │   Service        │                  │
│  │                  │  │    (9006)        │                  │
│  └────────┬─────────┘  └────────┬─────────┘                  │
│           │                     │                              │
└───────────┼─────────────────────┼──────────────────────────────┘
            │                     │
     ┌──────▼─────────────────────▼──────┐
     │   Kafka (Event Bus)                │
     │   - change-requests                │
     │   - ai.risk.completed              │
     │   - cr.risk_confirmed              │
     │   - cr.approved                    │
     │   - cr.technician.assigned         │
     │   - cr.execution.started           │
     │   - cr.execution.completed         │
     └──────┬───────────────────┬─────────┘
            │                   │
     ┌──────▼──────┐     ┌──────▼──────────────┐
     │   Risk      │     │    Runbook         │
     │ Assessment  │     │     Agent          │
     │   Agent     │     │    (Python)        │
     │  (Python)   │     │    (Port 8001)     │
     │  (8000)     │     └────────────────────┘
     └─────────────┘
            │
            │
     ┌──────▼────────────────────────┐
     │  Data Layer (MySQL, ChromaDB) │
     ├──────────────────────────────┤
     │ - Auth DB (9003)             │
     │ - CR DB (9004)               │
     │ - Approval DB (9005)         │
     │ - Runbook DB (8080)          │
     │ - Technician DB (9006)       │
     │ - ChromaDB (Vector Store)    │
     └──────────────────────────────┘
```

### 1.2 Design Patterns Used

| Pattern | Usage | Benefits |
|---------|-------|----------|
| **Microservices** | 5 independent services | Independent scaling, tech flexibility |
| **API Gateway** | Centralized routing | Single entry point, auth enforcement |
| **Event Sourcing** | Kafka topics | Complete audit trail, decoupling |
| **Repository** | Data access layer | Abstraction, testability |
| **DTO** | API contracts | Versioning, decoupling, validation |
| **JWT** | Stateless auth | Scalability, no session storage |
| **Service-to-Service Calls** | Feign clients | Type-safe, declarative HTTP calls |
| **Retry Pattern** | Exponential backoff | Resilience against transient failures |
| **Circuit Breaker** | Service failures | Prevent cascading failures |
| **RAG** | Runbook generation | Grounded context, consistency |

---

## 2. Auth Service (Detailed Specification)

### 2.1 Service Overview
- **Framework**: Spring Boot 3.5.13
- **Language**: Java 17
- **Port**: 9003
- **Database**: MySQL (icm_auth_db)
- **Key Responsibility**: JWT generation, user authentication, password management

### 2.2 Architecture

```
Controller Layer
    │
    ├── AuthController
    │   ├── POST /auth/register
    │   └── POST /auth/login
    │
Service Layer
    │
    ├── AuthService (Interface)
    └── AuthServiceImpl
        ├── registerUser()
        ├── authenticateUser()
        ├── validateToken()
        └── refreshToken()
    │
Security Layer
    │
    ├── JwtTokenProvider
    │   ├── generateToken()
    │   ├── validateToken()
    │   └── extractClaims()
    │
    ├── PasswordEncodingService
    │   ├── encodePassword()
    │   └── matches()
    │
    └── AuthenticationFilter
        └── doFilterInternal()
    │
Repository Layer
    │
    └── UserRepository
        ├── findByEmail()
        └── save()
    │
Entity Layer
    │
    └── User
        ├── id (UUID)
        ├── name
        ├── email
        ├── passwordHash
        ├── role
        ├── isActive
        ├── createdAt
        └── lastLogin
```

### 2.3 Algorithms

#### 2.3.1 Password Hashing Algorithm
```
Algorithm: BCrypt
Rounds: 10+ (configurable)
Cost Factor: $2a$10$...

Process:
1. Generate random salt (22 bytes)
2. Hash password + salt with cost factor
3. Return BCrypt string: $2a$10$salt$hash
4. Store in database

Validation:
1. Extract salt from stored hash
2. Hash input password with salt
3. Compare resulting hash with stored hash
```

#### 2.3.2 JWT Token Generation Algorithm
```
Algorithm: HS256 (HMAC-SHA256)

Token Structure: header.payload.signature

Header:
{
  "typ": "JWT",
  "alg": "HS256"
}

Payload:
{
  "sub": "userId",
  "email": "user@example.com",
  "role": "ENGINEER|APPROVER|TECHNICIAN|ADMIN",
  "iat": 1234567890,
  "exp": 1234654290,  // 24 hours
  "jti": "uuid"       // Token ID (for revocation)
}

Signature = HMAC-SHA256(
  header + "." + payload,
  secret_key
)

Complete Token = header + "." + payload + "." + signature
```

#### 2.3.3 Token Validation Algorithm
```
Function: ValidateJWT(token)
  1. Split token by "." → [header, payload, signature]
  2. Decode header (Base64 URL)
  3. Decode payload (Base64 URL)
  4. Extract algorithm from header
  5. Verify signature:
     signature_expected = HMAC-SHA256(header + "." + payload, secret)
     IF signature != signature_expected THEN
       RETURN false
     END IF
  6. Check expiration:
     IF payload.exp < current_timestamp THEN
       RETURN false
     END IF
  7. Check blacklist (revoked tokens):
     IF token in blacklist_cache THEN
       RETURN false
     END IF
  8. RETURN true
End Function
```

### 2.4 Database Schema

```sql
CREATE TABLE users (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('ENGINEER', 'APPROVER', 'TECHNICIAN', 'ADMIN') NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at DATETIME NOT NULL,
  last_login DATETIME,
  INDEX idx_email (email),
  INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE token_blacklist (
  jti VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36),
  created_at DATETIME NOT NULL,
  expires_at DATETIME NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id),
  INDEX idx_expires_at (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

### 2.5 API Specifications

#### Endpoint: POST /auth/register

```
Request:
{
  "name": "John Doe",
  "email": "john.doe@telecom.com",
  "password": "SecureP@ssw0rd!"
}

Validation:
- name: Required, non-empty, max 100 chars
- email: Required, valid email format, unique in DB
- password: Required, min 8 chars
  - Must contain: uppercase, lowercase, digit, special char
  - Blacklisted: "password", "123456", user email

Processing:
1. Validate input
2. Check email uniqueness (query DB)
3. Encode password (bcrypt, 10 rounds)
4. Create User record
5. Generate JWT token (24h expiration)
6. Return token + user object

Response (201 Created):
{
  "status": "success",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "uuid",
      "name": "John Doe",
      "email": "john.doe@telecom.com",
      "role": "ENGINEER"
    }
  },
  "timestamp": "2026-05-28T10:00:00Z"
}

Errors:
- 400: Validation failed
  {
    "status": "error",
    "error": {
      "code": "VALIDATION_ERROR",
      "message": "Password must contain uppercase letter",
      "details": {
        "field": "password",
        "rule": "UPPERCASE_REQUIRED"
      }
    }
  }

- 409: Email already exists
  {
    "status": "error",
    "error": {
      "code": "EMAIL_ALREADY_EXISTS",
      "message": "Email already registered"
    }
  }

- 500: Server error
  {
    "status": "error",
    "error": {
      "code": "INTERNAL_SERVER_ERROR",
      "message": "Failed to register user"
    }
  }
```

#### Endpoint: POST /auth/login

```
Request:
{
  "email": "john.doe@telecom.com",
  "password": "SecureP@ssw0rd!"
}

Validation:
- email: Required, valid email
- password: Required, non-empty

Processing:
1. Validate input
2. Query user by email
3. If not found → return 401
4. Verify password (bcrypt.matches())
5. If mismatch → increment failed attempts counter
6. If failed attempts > 5 → lock account (15 min)
7. If valid → Generate JWT token
8. Update last_login timestamp
9. Reset failed attempts counter
10. Return token

Response (200 OK):
{
  "status": "success",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "uuid",
      "name": "John Doe",
      "email": "john.doe@telecom.com",
      "role": "ENGINEER"
    },
    "expiresIn": 86400
  },
  "timestamp": "2026-05-28T10:05:00Z"
}

Errors:
- 400: Missing fields
- 401: Invalid credentials
  {
    "status": "error",
    "error": {
      "code": "INVALID_CREDENTIALS",
      "message": "Email or password incorrect",
      "details": {
        "attemptsRemaining": 3
      }
    }
  }

- 403: Account locked
  {
    "status": "error",
    "error": {
      "code": "ACCOUNT_LOCKED",
      "message": "Account temporarily locked due to failed login attempts",
      "details": {
        "unlocksAt": "2026-05-28T10:20:00Z"
      }
    }
  }
```

### 2.6 Configuration (application.yml)

```yaml
spring:
  application:
    name: auth-service
  datasource:
    url: ${DB_URL:jdbc:mysql://localhost:3306/icm_auth_db}
    username: ${DB_USER:root}
    password: ${DB_PASSWORD:password}
    driver-class-name: com.mysql.cj.jdbc.Driver
  jpa:
    hibernate:
      ddl-auto: validate
    show-sql: false
    properties:
      hibernate:
        dialect: org.hibernate.dialect.MySQL8Dialect
        jdbc:
          batch_size: 20
        order_inserts: true
        order_updates: true
  mvc:
    cors:
      allowed-origins: ${CORS_ALLOWED_ORIGINS:http://localhost:5173}
      allowed-methods: GET,POST,PUT,DELETE,OPTIONS
      allowed-headers: "*"
      allow-credentials: true

server:
  port: ${AUTH_SERVICE_PORT:9003}
  servlet:
    context-path: /

jwt:
  secret: ${JWT_SECRET:changeme-with-strong-secret}
  expiration: ${JWT_EXPIRATION:86400000}  # 24 hours in ms
  algorithm: HS256

security:
  password:
    min-length: 8
    require-uppercase: true
    require-lowercase: true
    require-digit: true
    require-special-char: true
  account-lockout:
    max-attempts: 5
    lockout-duration-minutes: 15

logging:
  level:
    com.telecom: DEBUG
    org.springframework.security: INFO
```

---

## 3. Change Request Service (Detailed Specification)

### 3.1 Service Overview
- **Framework**: Spring Boot 3.5.13
- **Language**: Java 17
- **Port**: 9004
- **Database**: MySQL (icm_cr_db)
- **Key Responsibility**: CR lifecycle, risk ingestion, event publication

### 3.2 Data Flow Architecture

```
API Request
    │
    ▼
ChangeRequestController
    │
    ├─ POST /v1/change-requests
    ├─ GET /v1/change-requests
    ├─ GET /v1/change-requests/{id}
    ├─ POST /v1/change-requests/{id}/submit
    └─ POST /v1/change-requests/{id}/confirm-risk
    │
    ▼
ChangeRequestService
    │
    ├─ createChangeRequest()
    ├─ submitChangeRequest()
    ├─ confirmRiskAssessment()
    ├─ getChangeRequest()
    └─ getAllChangeRequests()
    │
    ▼
Repository Layer
    │
    ├─ ChangeRequestRepository
    │   ├─ save()
    │   ├─ findById()
    │   └─ findAllByStatus()
    │
    ├─ CRAssetRepository
    │   └─ saveAll()
    │
    └─ AuditLogRepository
        └─ save()
    │
    ▼
Kafka Integration
    │
    ├─ EventPublisher
    │   ├─ publishChangeRequestEvent()
    │   └─ publishRiskConfirmedEvent()
    │
    └─ EventConsumer
        └─ handleRiskAssessmentEvent()
    │
    ▼
Database (MySQL)
```

### 3.3 State Machine Diagram

```
                    ┌──────────────┐
                    │    DRAFT     │
                    └────────┬─────┘
                             │ submit()
                             ▼
                    ┌──────────────────┐
                    │  SUBMITTED       │
                    │  (awaiting risk) │
                    └────────┬─────────┘
                             │ [Risk Assessment Agent completes]
                             ▼
                    ┌──────────────────┐
                    │  ANALYZED        │
                    │  (risk ready)    │
                    └────────┬─────────┘
                             │ confirmRisk()
                             ▼
                    ┌──────────────────┐
                    │ RISK_CONFIRMED   │
                    │ (awaiting appro) │
                    └────┬───────────┬─┘
                         │           │
         approve()       │           │ reject()
                 ▼               ▼
        ┌─────────────┐  ┌──────────────┐
        │  APPROVED   │  │   REJECTED   │
        │ (ready 4    │  │   (terminal) │
        │  execute)   │  └──────────────┘
        └────────┬────┘
                 │ [technician completes]
                 ▼
        ┌──────────────────────┐
        │  COMPLETED           │
        │  (execution done)    │
        └──────────────────────┘
```

### 3.4 Database Schema

```sql
CREATE TABLE change_requests (
  id VARCHAR(36) PRIMARY KEY,
  created_by VARCHAR(36) NOT NULL,
  title VARCHAR(200) NOT NULL,
  description VARCHAR(2000) NOT NULL,
  domain ENUM('database', 'network', 'application', 'infrastructure', 'other') NOT NULL,
  change_type ENUM('MIGRATION', 'PATCH', 'UPGRADE', 'CONFIGURATION', 'SECURITY', 'ROLLBACK') NOT NULL,
  region VARCHAR(50) NOT NULL,
  status ENUM('DRAFT', 'SUBMITTED', 'ANALYZED', 'RISK_CONFIRMED', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'DRAFT',
  scheduled_start DATETIME NOT NULL,
  scheduled_end DATETIME NOT NULL,
  rollback_available BOOLEAN NOT NULL,
  business_justification TEXT NOT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  approved_by VARCHAR(36),
  approved_at DATETIME,
  rejected_at DATETIME,
  rejection_reason TEXT,
  FOREIGN KEY (created_by) REFERENCES users(id),
  INDEX idx_status (status),
  INDEX idx_domain (domain),
  INDEX idx_region (region),
  INDEX idx_created_by (created_by),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE cr_assets (
  id VARCHAR(36) PRIMARY KEY,
  cr_id VARCHAR(36) NOT NULL,
  asset_type VARCHAR(100),
  asset_id VARCHAR(100),
  hostname VARCHAR(255),
  created_at DATETIME NOT NULL,
  FOREIGN KEY (cr_id) REFERENCES change_requests(id) ON DELETE CASCADE,
  INDEX idx_cr_id (cr_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE risk_assessments (
  id VARCHAR(36) PRIMARY KEY,
  cr_id VARCHAR(36) NOT NULL UNIQUE,
  risk_score INT CHECK(risk_score >= 0 AND risk_score <= 100),
  risk_level ENUM('LOW', 'MEDIUM', 'HIGH', 'CRITICAL'),
  blast_radius ENUM('MINIMAL', 'LOCAL', 'REGIONAL', 'GLOBAL'),
  confidence DECIMAL(3,2) CHECK(confidence >= 0 AND confidence <= 1),
  executive_summary LONGTEXT,
  technical_analysis LONGTEXT,
  cab_guidance LONGTEXT,
  recommendations JSON,
  grounding_evidence_id VARCHAR(36),
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  FOREIGN KEY (cr_id) REFERENCES change_requests(id) ON DELETE CASCADE,
  INDEX idx_cr_id (cr_id),
  INDEX idx_risk_level (risk_level)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE audit_logs (
  id VARCHAR(36) PRIMARY KEY,
  entity_type VARCHAR(100),
  entity_id VARCHAR(36),
  action VARCHAR(50),
  performed_by VARCHAR(36),
  changes JSON,
  timestamp DATETIME NOT NULL,
  ip_address VARCHAR(45),
  INDEX idx_entity_id (entity_id),
  INDEX idx_performed_by (performed_by),
  INDEX idx_timestamp (timestamp)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

### 3.5 Key Algorithms

#### 3.5.1 Change Request Submission Algorithm
```
Function: submitChangeRequest(crId, userId)
  1. Query CR by ID
  2. If not found → throw NotFoundException
  3. If status != DRAFT → throw InvalidStateException
  4. If userId != cr.createdBy AND userRole != ADMIN → throw ForbiddenException
  5. Validate scheduled_start < scheduled_end
  6. Validate scheduled_start >= current_time + 1 hour
  7. Load associated assets for enrichment
  8. BEGIN TRANSACTION
    9. UPDATE change_requests SET status='SUBMITTED', updated_at=now()
    10. INSERT INTO audit_logs (...)
    11. Construct ChangeRequestEvent
    12. PUBLISH to Kafka topic 'change-requests'
  13. COMMIT TRANSACTION
  14. RETURN CR object with status=SUBMITTED
  15. On Kafka publish failure:
        ROLLBACK transaction
        RETURN error (will be retried)
End Function
```

#### 3.5.2 Risk Assessment Ingestion Algorithm
```
Function: handleRiskAssessmentEvent(event)
  1. Validate event schema (Pydantic-style)
  2. Query CR by crId
  3. If not found → log error, discard
  4. If CR status != SUBMITTED → log error, discard
  5. BEGIN TRANSACTION
    6. Check if assessment already exists (idempotency)
    7. If exists → return without update
    8. INSERT into risk_assessments (...)
    9. UPDATE change_requests SET status='ANALYZED'
    10. INSERT into audit_logs
  11. COMMIT TRANSACTION
  12. Return success
  13. On error → Publish to DLQ with error details
End Function
```

---

## 4. Approval Service (Detailed Specification)

### 4.1 Service Overview
- **Framework**: Spring Boot 3.5.13
- **Language**: Java 17
- **Port**: 9005
- **Database**: MySQL (icm_approval_db)
- **Key Responsibility**: Approval decisions, workflow management

### 4.2 State Machine

```
RISK_CONFIRMED (from Kafka)
    │
    ├─────────────────────────────────┐
    │                                 │
    ▼                                 ▼
Approver Review              Timeout (24h)
    │                             │
    ├─────────┬──────────┐        │
    │         │          │        │
    │    Approve      Reject      Auto-Reject
    ▼         ▼          ▼        ▼
  APPROVED  REJECTED  REJECTED  REJECTED
    │
    └──> Publish: cr.approved
         Trigger: Runbook Agent
         Trigger: Technician Service
```

### 4.3 API Specifications

#### Endpoint: GET /v1/approvals/pending

```
Authorization: Bearer token (APPROVER role required)

Query Parameters:
- page: integer (default=0)
- pageSize: integer (default=20, max=100)
- sortBy: enum(createdAt, riskLevel, domain) default=createdAt
- sortDirection: enum(ASC, DESC) default=DESC

Response (200 OK):
{
  "status": "success",
  "data": {
    "approvals": [
      {
        "crId": "uuid",
        "title": "Database migration",
        "description": "...",
        "domain": "database",
        "changeType": "MIGRATION",
        "region": "us-east-1",
        "status": "RISK_CONFIRMED",
        "riskAssessment": {
          "riskScore": 75,
          "riskLevel": "HIGH",
          "blastRadius": "REGIONAL",
          "confidence": 0.92,
          "executiveSummary": "...",
          "technicalAnalysis": "...",
          "cabGuidance": "...",
          "recommendations": ["...", "..."]
        },
        "scheduledStart": "2026-06-01T10:00:00Z",
        "scheduledEnd": "2026-06-01T14:00:00Z",
        "rollbackAvailable": true,
        "businessJustification": "...",
        "createdBy": "engineer@telecom.com",
        "createdAt": "2026-05-28T09:00:00Z"
      }
    ],
    "totalCount": 25,
    "pageNumber": 0,
    "pageSize": 20
  },
  "timestamp": "2026-05-28T11:00:00Z"
}
```

#### Endpoint: POST /v1/approvals/{crId}/approve

```
Authorization: Bearer token (APPROVER role required)

Request:
{
  "approvalComments": "Looks good. Risk mitigation plan in place."
}

Processing:
1. Validate user role (APPROVER)
2. Query CR by crId
3. If not found → 404
4. If status != RISK_CONFIRMED → 400 (invalid state)
5. BEGIN TRANSACTION
  6. UPDATE change_requests:
     - status = APPROVED
     - approved_by = currentUserId
     - approved_at = now()
  7. INSERT audit_log
  8. Construct CrApprovedEvent
  9. PUBLISH to Kafka topic 'cr.approved'
10. COMMIT
11. RETURN CR object

On Kafka failure:
- ROLLBACK transaction
- Retry up to 3 times with exponential backoff
- If still fails, publish to DLQ

Response (200 OK):
{
  "status": "success",
  "data": {
    "crId": "uuid",
    "status": "APPROVED",
    "approvedBy": "approver@telecom.com",
    "approvedAt": "2026-05-28T11:05:00Z",
    "approvalComments": "Looks good..."
  },
  "timestamp": "2026-05-28T11:05:00Z"
}

Error (400 Invalid State):
{
  "status": "error",
  "error": {
    "code": "INVALID_STATE",
    "message": "CR must be in RISK_CONFIRMED status to approve",
    "details": {
      "currentStatus": "ANALYZED"
    }
  }
}
```

---

## 5. Runbook Service (Detailed Specification)

### 5.1 Service Overview
- **Framework**: Spring Boot 3.5.13
- **Language**: Java 17
- **Port**: 8080
- **Database**: MySQL (icm_runbook_db)
- **Dependencies**: Feign client to Change Request Service
- **Key Responsibility**: Runbook retrieval, caching, approver editing

### 5.2 Integration with Change Request Service (Feign)

```java
@FeignClient(
  name = "change-request-service",
  url = "${change-request.service.url:http://localhost:9004}",
  configuration = FeignConfiguration.class
)
public interface ChangeRequestServiceClient {
  
  @GetMapping("/v1/change-requests/{crId}")
  ChangeRequestDTO getChangeRequest(@PathVariable String crId);
}
```

### 5.3 API Specifications

#### Endpoint: GET /v1/runbooks/{crId}

```
Authorization: Bearer token (any role)

Path Parameters:
- crId: UUID of change request

Processing:
1. Query generated_runbooks by crId
2. If not found → check if CR exists
3. If CR exists but no runbook → return 202 (processing) or 404 (not generated yet)
4. If CR doesn't exist → 404
5. Return cached runbook with ETags (for caching)

Response (200 OK):
{
  "status": "success",
  "data": {
    "runbookId": "uuid",
    "crId": "uuid",
    "title": "Database Migration - Production",
    "riskNotes": "High risk change affecting 500k users. Rollback available.",
    "preChecks": [
      {
        "stepNumber": 1,
        "title": "Verify backup completion",
        "description": "Confirm database backup completed within last hour",
        "expectedDuration": "5 minutes",
        "riskLevel": "LOW",
        "owner": "Database Team",
        "status": "PENDING"
      }
    ],
    "executionSteps": [
      {
        "stepNumber": 1,
        "title": "Stop application servers",
        "description": "Gracefully stop all application servers",
        "expectedDuration": "10 minutes",
        "riskLevel": "HIGH",
        "owner": "Ops Team",
        "status": "PENDING"
      }
    ],
    "validationSteps": [
      {
        "stepNumber": 1,
        "title": "Verify data consistency",
        "description": "Run data integrity checks",
        "expectedDuration": "15 minutes",
        "riskLevel": "LOW",
        "owner": "Database Team",
        "status": "PENDING"
      }
    ],
    "rollbackSteps": [
      {
        "stepNumber": 1,
        "title": "Restore from backup",
        "description": "Restore database from pre-migration backup",
        "expectedDuration": "30 minutes",
        "riskLevel": "MEDIUM",
        "owner": "Database Team",
        "status": "PENDING"
      }
    ],
    "monitoringGuidance": {
      "metrics": [
        "Database CPU",
        "Database Memory",
        "Query latency",
        "Connection pool usage"
      ],
      "alertThresholds": {
        "cpuThreshold": 85,
        "memoryThreshold": 90,
        "latencyThreshold": 2000
      },
      "dashboards": [
        "https://grafana/database-migration-dashboard"
      ]
    },
    "escalationConditions": [
      {
        "condition": "If database not responding for > 30 seconds",
        "action": "Page on-call DBA and infrastructure lead"
      }
    ],
    "historicalSources": ["runbook_uuid_1", "runbook_uuid_2"],
    "estimatedDuration": "120 minutes",
    "generatedAt": "2026-05-28T10:35:00Z",
    "editedBy": "approver@telecom.com",
    "editedAt": "2026-05-28T10:45:00Z"
  },
  "timestamp": "2026-05-28T11:00:00Z"
}

Response (202 Accepted - Still Processing):
{
  "status": "success",
  "data": {
    "crId": "uuid",
    "message": "Runbook generation in progress",
    "estimatedTimeRemaining": "2 minutes"
  }
}

Response (404 Not Found):
{
  "status": "error",
  "error": {
    "code": "RUNBOOK_NOT_FOUND",
    "message": "No runbook found for this change request"
  }
}
```

#### Endpoint: PUT /v1/runbooks/{runbookId}

```
Authorization: Bearer token (APPROVER role required)

Path Parameters:
- runbookId: UUID of runbook

Request:
{
  "runbookId": "uuid",
  "editedBy": "approver@telecom.com",
  "preChecks": [
    {
      "stepNumber": 1,
      "title": "Updated title",
      "description": "Updated description",
      "expectedDuration": "7 minutes",
      "riskLevel": "LOW",
      "owner": "Updated Owner",
      "status": "PENDING"
    }
  ],
  "executionSteps": [...],
  "validationSteps": [...],
  "rollbackSteps": [...],
  "monitoringGuidance": {...},
  "escalationConditions": [...]
}

Validation:
- editedBy: Required, non-empty string
- All step arrays: Required (can be empty [], not null)
- stepNumbers: Must be non-negative
- Titles: If provided, must not be blank

Processing:
1. Query runbook by runbookId
2. If not found → 404
3. Validate request
4. Auto-renumber steps in each section (sequential 1, 2, 3...)
5. BEGIN TRANSACTION
  6. UPDATE generated_runbooks:
     - preChecks = JSON(...)
     - executionSteps = JSON(...)
     - validationSteps = JSON(...)
     - rollbackSteps = JSON(...)
     - monitoringGuidance = JSON(...)
     - escalationConditions = JSON(...)
     - editedBy = approver email
     - editedAt = now()
  7. INSERT audit_log
8. COMMIT
9. RETURN updated runbook

Response (200 OK):
{
  "status": "success",
  "data": {
    "runbookId": "uuid",
    "crId": "uuid",
    "editedBy": "approver@telecom.com",
    "editedAt": "2026-05-28T12:30:00Z",
    "preChecks": [...],
    "executionSteps": [...],
    "validationSteps": [...],
    "rollbackSteps": [...],
    "monitoringGuidance": {...},
    "escalationConditions": [...]
  }
}
```

### 5.4 Caching Strategy

```
Cache Layer (Redis/Caffeine)
│
├─ Key: "runbook:{crId}"
├─ TTL: 1 hour
├─ Invalidation: On PUT request or CR status change
│
└─ Hit Rate Target: >80%

Fallback: Direct DB query if cache miss
```

---

## 6. Technician Service (Detailed Specification)

### 6.1 Service Overview
- **Framework**: Spring Boot 3.5.14
- **Language**: Java 17
- **Port**: 9006
- **Database**: MySQL (icm_technician_db)
- **Dependencies**: Feign client to Runbook Service, Kafka consumer
- **Key Responsibility**: Task assignment, execution tracking, progress logging

### 6.2 Data Flow

```
Kafka: cr.approved Event
    │
    ▼
TechnicianService
    │
    ├─ handleCrApprovedEvent()
    │   ├─ Create TechnicianAssignment records
    │   ├─ Set status = UNSCHEDULED
    │   └─ Publish TaskCreatedEvent
    │
    ▼
API Endpoints
    │
    ├─ GET /v1/technicians/my-tasks
    │   └─ List tasks for current technician
    │
    ├─ POST /v1/technicians/{crId}/schedule
    │   └─ Schedule execution window
    │
    ├─ POST /v1/technicians/{crId}/start
    │   └─ Begin execution
    │
    ├─ POST /v1/technicians/{crId}/log-progress
    │   └─ Log step completion
    │
    └─ POST /v1/technicians/{crId}/complete
        └─ Finish execution
```

### 6.3 API Specifications

#### Endpoint: GET /v1/technicians/my-tasks

```
Authorization: Bearer token (TECHNICIAN role required)

Query Parameters:
- status: enum(UNSCHEDULED, SCHEDULED, IN_PROGRESS, COMPLETED, FAILED)
- page: integer (default=0)
- pageSize: integer (default=20)

Processing:
1. Extract user ID from JWT
2. Query technician_assignments where technicianId = userId
3. For each assignment:
   a. Fetch CR details (via CR Service or local cache)
   b. Fetch risk assessment (if available)
   c. Fetch runbook (via Runbook Service or local cache)
4. Apply pagination
5. Return with calculated metadata

Response (200 OK):
{
  "status": "success",
  "data": {
    "tasks": [
      {
        "assignmentId": "uuid",
        "crId": "uuid",
        "changeRequest": {
          "title": "Database migration",
          "description": "...",
          "domain": "database",
          "changeType": "MIGRATION",
          "region": "us-east-1",
          "scheduledStart": "2026-06-01T10:00:00Z",
          "scheduledEnd": "2026-06-01T14:00:00Z",
          "rollbackAvailable": true
        },
        "riskAssessment": {
          "riskScore": 75,
          "riskLevel": "HIGH",
          "blastRadius": "REGIONAL"
        },
        "runbook": {
          "runbookId": "uuid",
          "preChecks": [...]
        },
        "assignmentStatus": "SCHEDULED",
        "priority": "HIGH",
        "scheduledStart": "2026-06-01T10:00:00Z",
        "scheduledEnd": "2026-06-01T14:00:00Z",
        "estimatedDuration": "120 minutes"
      }
    ],
    "totalCount": 5,
    "pageNumber": 0,
    "pageSize": 20
  }
}
```

#### Endpoint: POST /v1/technicians/{crId}/schedule

```
Authorization: Bearer token (TECHNICIAN role required)

Path Parameters:
- crId: UUID

Request:
{
  "executionDate": "2026-06-01",
  "executionStartTime": "10:00",
  "executionEndTime": "12:00",
  "estimatedDuration": 120,
  "preparedBy": "technician@telecom.com"
}

Validation:
- executionDate: Must be future date
- executionStartTime < executionEndTime
- Window must be >= estimatedDuration
- Must be within CR scheduled window (if specified)
- Must be >= 1 hour from now

Processing:
1. Query assignment for (crId, currentUserId)
2. If not found → 404
3. Validate assignment status = UNSCHEDULED
4. Validate CR status = APPROVED
5. Validate time constraints
6. BEGIN TRANSACTION
  7. UPDATE technician_assignments:
     - status = SCHEDULED
     - scheduled_start = date + startTime
     - scheduled_end = date + endTime
     - estimated_duration = estimatedDuration
  8. INSERT audit_log
  9. PUBLISH TaskScheduledEvent to Kafka
10. COMMIT
11. RETURN updated assignment

Response (200 OK):
{
  "status": "success",
  "data": {
    "assignmentId": "uuid",
    "crId": "uuid",
    "status": "SCHEDULED",
    "scheduledStart": "2026-06-01T10:00:00Z",
    "scheduledEnd": "2026-06-01T12:00:00Z",
    "estimatedDuration": 120
  }
}

Error (400 Invalid Window):
{
  "status": "error",
  "error": {
    "code": "INVALID_EXECUTION_WINDOW",
    "message": "Execution window must fit within CR scheduled time",
    "details": {
      "crScheduledStart": "2026-06-01T10:00:00Z",
      "crScheduledEnd": "2026-06-01T14:00:00Z",
      "requestedStart": "2026-06-02T10:00:00Z"
    }
  }
}
```

#### Endpoint: POST /v1/technicians/{crId}/start

```
Authorization: Bearer token (TECHNICIAN role required)

Request:
{
  "startNotes": "All pre-checks passed. Beginning execution."
}

Processing:
1. Query assignment by crId + technicianId
2. Validate status = SCHEDULED
3. Validate current time is within scheduled window (with 15 min tolerance)
4. BEGIN TRANSACTION
  5. UPDATE technician_assignments SET status = IN_PROGRESS
  6. INSERT execution_logs:
     - started_at = now()
     - status = IN_PROGRESS
  7. INSERT audit_log
  8. PUBLISH ExecutionStartedEvent to Kafka
9. COMMIT
10. RETURN execution log

Response (200 OK):
{
  "status": "success",
  "data": {
    "executionId": "uuid",
    "assignmentId": "uuid",
    "crId": "uuid",
    "status": "IN_PROGRESS",
    "startedAt": "2026-06-01T10:00:00Z"
  }
}
```

#### Endpoint: POST /v1/technicians/{crId}/log-progress

```
Authorization: Bearer token (TECHNICIAN role required)

Request:
{
  "stepNumber": 1,
  "stepStatus": "COMPLETED",
  "duration": 5,
  "notes": "Backup completed successfully",
  "actualOutput": "Backup size: 250GB"
}

Processing:
1. Query execution_log for crId
2. If status != IN_PROGRESS → 400
3. Validate step exists in runbook
4. BEGIN TRANSACTION
  5. UPDATE execution_logs:
     - latest_step = stepNumber
     - step_outputs = append({stepNumber, status, duration, notes, output})
     - updated_at = now()
  6. If status = FAILED:
     - Set rollback_required = true
  7. INSERT step-level audit log
8. COMMIT
9. RETURN updated log

Response (200 OK):
{
  "status": "success",
  "data": {
    "executionId": "uuid",
    "latestStep": 1,
    "stepStatus": "COMPLETED",
    "stepOutputs": [
      {
        "stepNumber": 1,
        "status": "COMPLETED",
        "duration": 5,
        "notes": "Backup completed successfully",
        "actualOutput": "Backup size: 250GB"
      }
    ]
  }
}
```

#### Endpoint: POST /v1/technicians/{crId}/complete

```
Authorization: Bearer token (TECHNICIAN role required)

Request:
{
  "overallStatus": "SUCCESS",
  "durationMinutes": 125,
  "issuesEncountered": "",
  "rollbackRequired": false,
  "completionNotes": "Migration completed successfully. All validations passed."
}

Processing:
1. Query execution_log for crId
2. Validate status = IN_PROGRESS
3. Validate overallStatus in [SUCCESS, FAILED]
4. Validate durationMinutes is reasonable (>0, <24h)
5. BEGIN TRANSACTION
  6. UPDATE execution_logs:
     - completed_at = now()
     - status = COMPLETED_{overallStatus}
     - overall_status = overallStatus
     - issues_encountered = issuesEncountered
     - rollback_required = rollbackRequired
     - completion_notes = completionNotes
  7. UPDATE technician_assignments SET status = COMPLETED
  8. Generate ExecutionReport (PDF or JSON)
  9. INSERT audit_log
  10. PUBLISH ExecutionCompletedEvent to Kafka
11. COMMIT
12. RETURN execution log + report URL

Response (200 OK):
{
  "status": "success",
  "data": {
    "executionId": "uuid",
    "crId": "uuid",
    "status": "COMPLETED_SUCCESS",
    "completedAt": "2026-06-01T12:05:00Z",
    "durationMinutes": 125,
    "overallStatus": "SUCCESS",
    "reportUrl": "https://s3.example.com/reports/execution_uuid.pdf"
  }
}
```

---

## 7. Risk Assessment Agent (Detailed Specification)

### 7.1 Architecture

```
Kafka Consumer (change-requests topic)
    │
    ▼
Event Validation (Pydantic)
    │
    ├─ Validate schema
    ├─ Check required fields
    └─ Deserialize to ChangeRequestEvent
    │
    ▼
Context Enrichment
    │
    ├─ ContextBuilder
    │   ├─ Load network_inventory.csv
    │   ├─ Load historical_cr_outcomes.csv
    │   ├─ Load historical_cr_assets.csv
    │   └─ Compute baseline metrics
    │
    ├─ TopologyEngine
    │   ├─ Build dependency graph
    │   ├─ Identify critical paths
    │   └─ Compute blast radius (MINIMAL|LOCAL|REGIONAL|GLOBAL)
    │
    ├─ HistoricalEngine
    │   ├─ Query similar past changes
    │   ├─ Aggregate outcomes
    │   └─ Compute grounding evidence
    │
    └─ CalibrationEngine
        └─ Adjust confidence based on signal strength
    │
    ▼
Feature Engineering
    │
    └─ FeatureEngine
        ├─ Extract 20+ features
        ├─ Normalize/Scale
        └─ Build feature vector
    │
    ▼
ML Inference
    │
    ├─ XGBoost Regressor
    │   └─ Predict risk_score (0-100)
    │
    └─ XGBoost Classifier
        └─ Predict risk_level (LOW|MEDIUM|HIGH|CRITICAL)
    │
    ▼
LLM-Grounded Reasoning
    │
    ├─ GroqAPI
    │   ├─ Call LLaMA-2 with context
    │   └─ Generate narrative
    │
    └─ ResponseBuilder
        ├─ Parse LLM JSON
        ├─ Fallback on parse error
        └─ Construct RiskAssessmentEvent
    │
    ▼
Persistence
    │
    └─ MySQLRepository
        ├─ Save RiskAssessment record
        ├─ Save GroundingEvidence
        └─ Save EventAudit
    │
    ▼
Kafka Producer (ai.risk.completed topic)
    │
    └─ Publish RiskAssessmentEvent
```

### 7.2 Feature Engineering

#### 7.2.1 Feature Vector (20+ features)

```python
Features:
1. asset_count: integer (0-1000)
2. internet_facing_assets: integer (0-100)
3. internet_facing_ratio: float (0-1)
4. core_assets: integer (0-500)
5. core_asset_ratio: float (0-1)
6. critical_assets: integer (0-100)
7. critical_asset_ratio: float (0-1)
8. regions_affected: integer (1-10)
9. redundancy_available: boolean (0-1)
10. rollback_available: boolean (0-1)
11. change_type_encoded: integer (0-5) [ordinal encoding]
12. domain_encoded: integer (0-4)
13. duration_hours: integer (0-24)
14. is_peak_hours: boolean (0-1)
15. is_weekend: boolean (0-1)
16. is_high_season: boolean (0-1) [holiday/fiscal close]
17. blast_radius_level: integer (0-3) [MINIMAL=0, LOCAL=1, REGIONAL=2, GLOBAL=3]
18. similar_changes_count: integer (0-100)
19. similar_with_outages: integer (0-100)
20. similar_with_rollbacks: integer (0-100)

Normalization:
- All continuous features scaled to [0, 1] using StandardScaler
- Categorical features one-hot encoded
- Result: 25-30 dimensional feature vector
```

#### 7.2.2 ML Model Architecture

```
XGBoost Regressor (Risk Score)
├─ n_estimators: 100
├─ max_depth: 6
├─ learning_rate: 0.1
├─ subsample: 0.8
├─ objective: reg:squarederror
└─ Output range: [0, 100]

XGBoost Classifier (Risk Level)
├─ n_estimators: 100
├─ max_depth: 6
├─ learning_rate: 0.1
├─ subsample: 0.8
├─ objective: multi:softmax
├─ num_class: 4 [LOW, MEDIUM, HIGH, CRITICAL]
└─ Classes: [0=LOW, 1=MEDIUM, 2=HIGH, 3=CRITICAL]

Confidence Calibration:
├─ Model prediction confidence (from softmax)
├─ Evidence strength (# similar changes)
└─ Final confidence = model_confidence × evidence_multiplier
                    (clipped to [0, 1])
```

### 7.3 LLM Reasoning Algorithm

```
Function: generateLLMReasoning(
  riskScore: float,
  riskLevel: str,
  blastRadius: str,
  context: dict,
  groundingEvidence: dict
)
  
  1. Build reasoning prompt:
     ├─ System instruction (risk analyst persona)
     ├─ Context:
     │  ├─ Change details (domain, type, assets)
     │  ├─ Network topology insights
     │  ├─ Asset criticality breakdown
     │  └─ Blast radius analysis
     ├─ Historical grounding:
     │  ├─ # Similar changes
     │  ├─ # With outages
     │  ├─ # With rollbacks
     │  └─ Example outcomes
     └─ Structured output request (JSON)
  
  2. Call Groq LLaMA-2 API:
     ├─ Model: "llama-2-70b-chat"
     ├─ Temperature: 0.3 (low randomness)
     ├─ Max tokens: 1000
     └─ Timeout: 30 seconds
  
  3. Parse response:
     ├─ Try: JSON.parse(response)
     └─ On failure:
        ├─ Retry up to 2 times
        ├─ On all failures: Use fallback template
        └─ Fallback keys: executive_summary, technical_analysis, cab_guidance, recommendations
  
  4. Extract fields:
     ├─ executiveSummary (string, max 300 chars)
     ├─ technicalAnalysis (string, max 1000 chars)
     ├─ cabGuidance (string, max 500 chars)
     ├─ recommendations (array[string], max 5 items)
     └─ Sanitize: Remove markdown, limit line breaks
  
  5. Return: LLMReasoning object

End Function
```

### 7.4 Error Handling

```
Failure Scenarios:

1. ChangeRequestEvent Invalid:
   └─ Publish to DLQ (risk-assessments-dlq)
      └─ Include: original_event, error_message, timestamp

2. Database Connection Error:
   ├─ Retry: 3 times with exponential backoff
   ├─ If persistent:
   │  └─ Publish to DLQ
   └─ Alert: Infrastructure team

3. LLM API Timeout (>30s):
   ├─ Retry: Up to 2 times
   ├─ If persistent:
   │  ├─ Use fallback narrative
   │  └─ Log degraded mode
   └─ Continue with lower confidence

4. Topology Engine Error:
   ├─ Log error
   ├─ Use default blast radius (REGIONAL)
   └─ Continue with assessment

5. Feature Engineering Error:
   ├─ Retry with default values for missing features
   ├─ Log error
   └─ Continue with assessment
```

### 7.5 Configuration (environment variables)

```yaml
# Database
DATABASE_URL=mysql://localhost:3306/icm_risk_db
DATABASE_USER=root
DATABASE_PASSWORD=password

# Kafka
KAFKA_BROKERS=localhost:9092
KAFKA_CONSUMER_GROUP=risk-assessment-group
KAFKA_INPUT_TOPIC=change-requests
KAFKA_OUTPUT_TOPIC=ai.risk.completed
KAFKA_DLQ_TOPIC=risk-assessments-dlq

# LLM
GROQ_API_KEY=gsk_...
GROQ_MODEL=llama-2-70b-chat
GROQ_TIMEOUT_SECONDS=30

# ML Models
MODEL_PATH=/models
RISK_REGRESSOR_PATH=/models/risk_regressor.pkl
RISK_CLASSIFIER_PATH=/models/risk_classifier.pkl
FEATURE_NAMES_PATH=/models/feature_names.pkl

# Data
DATA_PATH=/data
NETWORK_INVENTORY_CSV=/data/network_inventory.csv
HISTORICAL_CR_CSV=/data/historical_change_requests.csv
HISTORICAL_OUTCOMES_CSV=/data/historical_cr_outcomes.csv

# Logging
LOG_LEVEL=INFO
LOG_FORMAT=json
```

---

## 8. Runbook Agent (Detailed Specification)

### 8.1 Architecture

```
Kafka Consumer (cr.approved topic)
    │
    ▼
Event Validation (Pydantic)
    │
    ▼
Embedding & Retrieval (RAG)
    │
    ├─ EmbeddingService
    │   ├─ Embed CR (title + description + domain + changeType)
    │   └─ Model: sentence-transformers/all-MiniLM-L6-v2
    │
    ├─ ChromaDBRetriever
    │   ├─ Query for similar runbooks
    │   ├─ Filters: domain, changeType
    │   └─ Top-K: 5
    │
    └─ ContextBuilder
        ├─ Load retrieved runbooks
        ├─ Load network_inventory.csv
        ├─ Enrich with asset details
        ├─ Build topology context
        └─ Prepare vendor-specific guidance
    │
    ▼
LLM-Driven Generation
    │
    ├─ GroqAPI
    │   ├─ Call LLaMA-2 with enriched context
    │   ├─ Request: Structured JSON runbook
    │   └─ Timeout: 120 seconds
    │
    └─ ResponseParser
        ├─ Parse JSON
        ├─ Validate schema
        └─ Fallback on error
    │
    ▼
Post-Processing
    │
    ├─ PlaceholderCleanup
    │   ├─ [VENDOR] → actual vendor
    │   ├─ [OS] → actual OS
    │   ├─ [HOSTNAME] → actual hostname
    │   └─ [REGION] → actual region
    │
    ├─ StepRenumbering
    │   └─ Auto-number sequentially
    │
    └─ SchemaValidation
        └─ Validate Pydantic model
    │
    ▼
Persistence
    │
    └─ MySQLRepository
        ├─ Save GeneratedRunbook
        └─ Save historical sources
    │
    ▼
Kafka Producer (runbook.generated topic)
    │
    └─ Publish RunbookGeneratedEvent
```

### 8.2 ChromaDB Integration

```
ChromaDB Setup:
├─ Persistence: SQLite-backed (~chroma_db/)
├─ Collection: "runbooks"
├─ Documents: Synthetic runbooks (CSV)
├─ Metadata: domain, change_type, vendor
└─ Embedding Model: sentence-transformers/all-MiniLM-L6-v2

Ingestion Process (one-time):
1. Load synthetic_runbooks.csv
2. For each row:
   a. Extract: domain, change_type, runbook_text
   b. Embed using SentenceTransformers
   c. Store in ChromaDB with metadata
3. Create collection indices

Query Process (runtime):
1. Generate embedding for incoming CR
2. Query ChromaDB:
   where_clause = {"$and": [
     {"domain": cr.domain},
     {"change_type": cr.changeType}
   ]}
   results = collection.query(
     query_embeddings=[cr_embedding],
     n_results=5,
     where=where_clause
   )
3. Return top-5 most similar runbooks
4. Extract runbook text + metadata
```

### 8.3 Runbook Output Schema

```python
class RunbookStep:
  step_number: int
  title: str
  description: str
  expected_duration: str
  risk_level: str  # LOW, MEDIUM, HIGH
  owner: str
  status: str  # PENDING, IN_PROGRESS, COMPLETED, FAILED

class RunbookGuidance:
  metrics: List[str]
  alert_thresholds: Dict[str, int]
  dashboards: List[str]

class EscalationCondition:
  condition: str
  action: str

class GeneratedRunbook:
  runbook_id: str
  cr_id: str
  title: str
  risk_notes: str
  pre_checks: List[RunbookStep]
  execution_steps: List[RunbookStep]
  validation_steps: List[RunbookStep]
  rollback_steps: List[RunbookStep]
  monitoring_guidance: RunbookGuidance
  escalation_conditions: List[EscalationCondition]
  historical_sources: List[str]  # Runbook IDs used as context
  generated_at: str  # ISO8601
  estimated_duration: int  # minutes
```

---

## 9. Frontend Architecture

### 9.1 Technology Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| **Framework** | React | 19.2.6 |
| **Build Tool** | Vite | 8.0.12 |
| **Router** | React Router DOM | 7.15.1 |
| **HTTP Client** | Axios | 1.16.1 |
| **Styling** | Tailwind CSS | 3.4.4 |
| **Icons** | Lucide React | 0.527.0 |
| **Notifications** | React Hot Toast | 2.6.0 |
| **Linting** | ESLint | 10.3.0 |

### 9.2 Directory Structure

```
src/
├── api/                    # HTTP clients
│   ├── authApi.js
│   ├── crApi.js
│   ├── approvalApi.js
│   ├── runbookApi.js
│   └── axiosClient.js     # Centralized Axios instance
│
├── components/            # Reusable components
│   ├── Navbar.jsx
│   ├── Sidebar.jsx
│   ├── ProtectedRoute.jsx
│   ├── StatusBadge.jsx
│   ├── AlertMessage.jsx
│   ├── risk/
│   │   ├── RiskBadge.jsx
│   │   ├── RiskSummary.jsx
│   │   └── RiskDetails.jsx
│   ├── runbook/
│   │   ├── RunbookHeader.jsx
│   │   ├── RunbookTimeline.jsx
│   │   ├── PrecheckCard.jsx
│   │   ├── ExecutionStep.jsx
│   │   ├── ValidationCard.jsx
│   │   ├── RollbackCard.jsx
│   │   ├── MonitoringCard.jsx
│   │   ├── EscalationCard.jsx
│   │   └── EditableRunbookForm.jsx
│   └── ui/
│       ├── Card.jsx
│       ├── Table.jsx
│       ├── Button.jsx
│       └── Modal.jsx
│
├── context/               # Global state (React Context)
│   ├── AuthContext.jsx    # User, role, token
│   ├── DataContext.jsx    # CRs, approvals, tasks
│   └── NotificationContext.jsx
│
├── hooks/                 # Custom React hooks
│   ├── useAuth.js
│   ├── useCRs.js
│   ├── useApprovals.js
│   ├── useTasks.js
│   ├── useRunbook.js
│   └── useFetch.js
│
├── pages/                 # Page components
│   ├── Dashboard.jsx
│   ├── Login.jsx
│   ├── Register.jsx
│   ├── CRCreate.jsx
│   ├── CRList.jsx
│   ├── CRDetails.jsx
│   ├── ApprovalsPending.jsx
│   ├── ApprovalDetails.jsx
│   ├── RiskAssessments.jsx
│   ├── RunbookDetails.jsx
│   ├── RunbookOperations.jsx
│   ├── ExecutionHistory.jsx
│   └── NotFound.jsx
│
├── services/             # Business logic
│   ├── authService.js
│   ├── crService.js
│   ├── approvalService.js
│   ├── runbookService.js
│   ├── taskService.js
│   └── dashboardService.js
│
├── utils/                # Utilities
│   ├── sortByLatest.js
│   ├── dateFormatter.js
│   ├── validators.js
│   └── constants.js
│
├── config/               # Configuration
│   ├── api.js           # API endpoints
│   └── constants.js
│
├── App.jsx              # Main app component
├── main.jsx            # Entry point
├── App.css
├── index.css
└── index.html
```

### 9.3 State Management Flow

```
AuthContext
├─ user: {id, name, email, role}
├─ token: jwt_token
├─ isAuthenticated: boolean
├─ login(email, password)
├─ register(name, email, password)
├─ logout()
└─ refreshToken()

DataContext
├─ changeRequests: []
├─ approvals: []
├─ myTasks: []
├─ fetchChangeRequests()
├─ fetchApprovals()
├─ fetchMyTasks()
├─ createChangeRequest()
├─ submitChangeRequest()
├─ approveChangeRequest()
├─ rejectChangeRequest()
├─ assignTechnician()
└─ updateRunbook()

NotificationContext
├─ notifications: []
├─ addNotification(type, message)
├─ removeNotification(id)
└─ clearAll()
```

### 9.4 Key Page Flows

#### Login Flow
```
Login.jsx
├─ Form inputs: email, password
├─ Submit → authService.login()
├─ On success:
│  ├─ Store token in localStorage
│  ├─ Update AuthContext
│  └─ Navigate to /dashboard
└─ On error:
   └─ Show error toast
```

#### Create CR Flow
```
CRCreate.jsx
├─ Form inputs:
│  ├─ title, description
│  ├─ domain, changeType
│  ├─ region, scheduledStart, scheduledEnd
│  ├─ rollbackAvailable, businessJustification
│  └─ assets (optional)
├─ Submit → crService.create()
├─ Navigate to /change-requests
└─ Show success toast
```

#### Approval Workflow Flow
```
ApprovalsPending.jsx
├─ List pending approvals
├─ On click: ApprovalDetails.jsx
│  ├─ Show CR details
│  ├─ Show risk assessment
│  ├─ Form: approve or reject
│  └─ Submit → approvalService.approve()/reject()
├─ On approval:
│  ├─ Show success toast
│  ├─ Update DataContext
│  └─ Navigate back to list
└─ On rejection:
   ├─ Show success toast
   └─ Show rejection reason
```

#### Technician Task Execution Flow
```
RunbookOperations.jsx
├─ Display runbook steps
├─ Initial state:
│  ├─ Show pre-checks
│  └─ Button: "Start Execution"
├─ On start:
│  ├─ POST /technician/{crId}/start
│  ├─ Update UI to IN_PROGRESS
│  └─ Enable step logging
├─ For each step:
│  ├─ Log progress: POST /technician/{crId}/log-progress
│  ├─ Mark as completed
│  └─ Move to next step
├─ Final: Complete execution
│  ├─ POST /technician/{crId}/complete
│  ├─ Show execution report
│  └─ Navigate to history
└─ On error:
   ├─ Option to rollback
   └─ Option to escalate
```

### 9.5 API Integration Examples

```javascript
// API call with error handling
async function fetchApprovals() {
  try {
    const response = await axiosClient.get('/v1/approvals/pending', {
      params: {
        page: 0,
        pageSize: 20,
        sortBy: 'createdAt'
      },
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    return response.data.data.approvals;
  } catch (error) {
    if (error.response?.status === 401) {
      // Token expired, redirect to login
      logout();
    } else if (error.response?.status === 403) {
      // No permission
      showErrorToast('No permission to view approvals');
    } else {
      showErrorToast('Failed to fetch approvals');
    }
    throw error;
  }
}

// Axios client configuration
const axiosClient = axios.create({
  baseURL: process.env.VITE_API_BASE_URL || 'http://localhost:3000',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add request interceptor for auth
axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('jwt_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Add response interceptor for error handling
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle token expiration
      localStorage.removeItem('jwt_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
```

---

## 10. Database Schema

### 10.1 Complete Schema with Indexes

See detailed schema definitions in Section 3.4, 4.4, etc. for each service.

Key Indexing Strategy:
```sql
-- Commonly queried columns
CREATE INDEX idx_status ON change_requests(status);
CREATE INDEX idx_domain ON change_requests(domain);
CREATE INDEX idx_created_at ON change_requests(created_at DESC);
CREATE INDEX idx_created_by ON change_requests(created_by);

-- Foreign key lookups
CREATE INDEX idx_cr_id ON risk_assessments(cr_id);
CREATE INDEX idx_cr_id ON technician_assignments(cr_id);
CREATE INDEX idx_technician_id ON technician_assignments(technician_id);

-- Range queries
CREATE INDEX idx_scheduled_start ON change_requests(scheduled_start);
CREATE INDEX idx_executed_at ON execution_logs(completed_at DESC);

-- Composite indexes for multi-column filters
CREATE INDEX idx_cr_technician ON technician_assignments(cr_id, technician_id);
CREATE INDEX idx_status_domain ON change_requests(status, domain);
```

### 10.2 Data Consistency Guarantees

```
- Primary Keys: UUID (generated client-side or database)
- Foreign Keys: ON DELETE CASCADE for audit safety
- Constraints:
  ├─ NOT NULL on required fields
  ├─ UNIQUE on email (users table)
  ├─ CHECK on numeric ranges (risk_score 0-100)
  ├─ Enum constraints on status fields
  └─ Timestamp constraints (scheduled_start < scheduled_end)

- Transactions: SERIALIZABLE isolation for critical operations
- Connection Pooling: HikariCP with:
  ├─ Min pool size: 5
  ├─ Max pool size: 20
  └─ Connection timeout: 30 seconds
```

---

## 11. API Specifications

### 11.1 Standard API Response Format

```json
{
  "status": "success|error",
  "data": {
    // Response payload
  },
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable message",
    "details": {
      // Additional context
    }
  },
  "timestamp": "2026-05-28T12:00:00Z"
}
```

### 11.2 HTTP Status Codes

| Code | Meaning | Use Case |
|------|---------|----------|
| 200 | OK | Successful GET, successful state change |
| 201 | Created | Resource created (CR, user, assignment) |
| 202 | Accepted | Async operation accepted (runbook generating) |
| 400 | Bad Request | Validation error, invalid input |
| 401 | Unauthorized | Missing or invalid JWT token |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | State conflict, duplicate email |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Server Error | Unhandled exception |
| 503 | Service Unavailable | Dependency down (DB, Kafka) |

### 11.3 Request/Response Size Limits

```
- Max request body: 1 MB
- Max response body: 10 MB
- Max pagination size: 100 records
- Max query string: 2 KB
- Timeout: 30 seconds per request
```

---

## 12. Kafka Event Schema

### 12.1 Complete Kafka Topics

| Topic | Key | Value | Producer | Consumer | Retention |
|-------|-----|-------|----------|----------|-----------|
| `change-requests` | crId | ChangeRequestEvent | CR Service | Risk Agent | 30 days |
| `ai.risk.completed` | crId | RiskAssessmentEvent | Risk Agent | CR Service, Approval Service | 30 days |
| `cr.risk_confirmed` | crId | CrRiskConfirmedEvent | CR Service | Approval Service | 7 days |
| `cr.approved` | crId | CrApprovedEvent | Approval Service | Runbook Agent, Tech Service | 7 days |
| `cr.technician.assigned` | crId | TechnicianAssignedEvent | Tech Service | Notifications | 7 days |
| `cr.execution.started` | crId | ExecutionStartedEvent | Tech Service | Audit, Monitoring | 30 days |
| `cr.execution.completed` | crId | ExecutionCompletedEvent | Tech Service | Audit, Dashboard | 30 days |
| `risk-assessments-dlq` | crId | RiskAssessmentEvent + Error | Risk Agent | Debugging | 90 days |

---

## 13. Deployment Architecture

### 13.1 Docker Containerization

```dockerfile
# Example: Auth Service Dockerfile
FROM openjdk:17-jdk-slim

WORKDIR /app
COPY target/auth-service-0.0.1-SNAPSHOT.jar app.jar

ENV SPRING_PROFILES_ACTIVE=prod

EXPOSE 9003

ENTRYPOINT ["java", "-Xmx512m", "-Xms256m", "-jar", "app.jar"]
```

### 13.2 Kubernetes Deployment (Example)

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: auth-service
  namespace: icm
spec:
  replicas: 3
  selector:
    matchLabels:
      app: auth-service
  template:
    metadata:
      labels:
        app: auth-service
    spec:
      containers:
      - name: auth-service
        image: icm/auth-service:1.0.0
        ports:
        - containerPort: 9003
        env:
        - name: DB_URL
          valueFrom:
            secretKeyRef:
              name: db-secrets
              key: url
        - name: JWT_SECRET
          valueFrom:
            secretKeyRef:
              name: jwt-secrets
              key: secret
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
        livenessProbe:
          httpGet:
            path: /health
            port: 9003
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /health
            port: 9003
          initialDelaySeconds: 20
          periodSeconds: 5
```

### 13.3 CI/CD Pipeline

```yaml
# GitHub Actions Example
name: Build & Deploy

on:
  push:
    branches: [main, develop]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v2
    - uses: actions/setup-java@v2
      with:
        java-version: '17'
    - run: mvn clean package -DskipTests
    - run: docker build -t icm/auth-service:${{ github.sha }} .
    - run: docker push icm/auth-service:${{ github.sha }}
    
  deploy:
    runs-on: ubuntu-latest
    needs: build
    steps:
    - uses: actions/checkout@v2
    - run: kubectl set image deployment/auth-service auth-service=icm/auth-service:${{ github.sha }}
    - run: kubectl rollout status deployment/auth-service
```

---

## 14. Configuration Management

### 14.1 Environment Variables by Environment

```yaml
# Development
ENVIRONMENT: development
DEBUG: true
LOG_LEVEL: DEBUG
DB_URL: jdbc:mysql://localhost:3306/icm_db_dev
KAFKA_BROKERS: localhost:9092
JWT_EXPIRATION: 86400000  # 24h

# Staging
ENVIRONMENT: staging
DEBUG: false
LOG_LEVEL: INFO
DB_URL: jdbc:mysql://staging-db.internal:3306/icm_db
KAFKA_BROKERS: kafka-staging:9092
JWT_EXPIRATION: 86400000

# Production
ENVIRONMENT: production
DEBUG: false
LOG_LEVEL: WARN
DB_URL: jdbc:mysql://prod-db.internal:3306/icm_db
KAFKA_BROKERS: kafka-prod-1:9092,kafka-prod-2:9092,kafka-prod-3:9092
JWT_EXPIRATION: 86400000
DB_POOL_SIZE: 20
DB_CONNECTION_TIMEOUT: 30000
```

### 14.2 Secrets Management (HashiCorp Vault)

```
/secret/icm/
├─ auth-service/
│  ├─ db_password
│  ├─ jwt_secret
│  └─ oauth_credentials
├─ approval-service/
│  ├─ db_password
│  └─ jwt_secret
├─ groq-api/
│  ├─ api_key
│  └─ api_endpoint
├─ database-credentials/
│  ├─ master_password
│  └─ replication_password
└─ kafka/
   ├─ sasl_username
   ├─ sasl_password
   └─ ssl_certificates
```

---

## 15. Error Handling & Resilience

### 15.1 Retry Strategy

```
Transient Errors (Retryable):
├─ Network timeout
├─ Database connection timeout
├─ Kafka broker temporarily unavailable
└─ LLM API rate limit

Retry Policy: Exponential Backoff
├─ Initial delay: 1 second
├─ Max delay: 30 seconds
├─ Multiplier: 2.0
├─ Max attempts: 3
└─ Jitter: Random ±10%

Non-Transient Errors (Non-Retryable):
├─ Validation error (400)
├─ Authentication error (401)
├─ Authorization error (403)
├─ Not found (404)
└─ Conflict (409)
```

### 15.2 Circuit Breaker Pattern

```
Service-to-Service Calls (Feign)

States:
├─ CLOSED: Normal operation, requests pass through
├─ OPEN: Too many failures, requests fail immediately
└─ HALF_OPEN: Testing if service recovered

Triggers (for OPEN):
├─ 50% error rate over 10 requests
├─ 5 consecutive failures
├─ Service unavailable (503)

Recovery (HALF_OPEN → CLOSED):
├─ Try single request
├─ If success: CLOSED
└─ If failure: OPEN (wait before retry)

Timeout: 30 seconds per request
```

### 15.3 Graceful Degradation

```
Scenario: ChromaDB unavailable (runbook agent)
├─ Runbook generation continues
├─ Uses default template instead of retrieved examples
├─ Log warning with session ID
└─ Quality reduced but service available

Scenario: LLM API down
├─ Use fallback narrative (template-based)
├─ Set confidence = 0.5 (lower signal strength)
├─ Log warning
└─ Continue processing

Scenario: Database replication lag
├─ Read from primary (consistent)
├─ Accept stale reads for non-critical queries
└─ Monitor lag, alert if >5 seconds
```

---

## Document End

This LLD document provides comprehensive technical specifications for implementing the ICM system. Developers should use this as the primary reference for service design, database schema, API contracts, and deployment architecture.

**For implementation details beyond this LLD**, refer to:
- Service-specific README files
- Inline code comments (JavaDoc, docstrings)
- Architecture Decision Records (ADRs) in `.github/adr/`
- Test cases (unit, integration, end-to-end)

