# Intelligent Change Management (ICM)

ICM is an end-to-end platform for planning, assessing, approving, executing, and auditing telecom infrastructure changes. It combines a React web interface, Spring Boot microservices, Python AI agents, Kafka event streaming, and MySQL persistence.

## System Overview

```text
React / Vite UI
       |
       | REST
       v
+------------------+     +-------------------+     +----------------+
| Auth Service     |     | Change Request    |     | Approval       |
| :9003            |     | :9004             |     | :9005          |
+------------------+     +---------+---------+     +-------+--------+
                                   |                       |
                                   | Kafka                 | Kafka
                                   v                       v
                         +------------------+      +----------------+
                         | Risk Assessment  |      | Technician     |
                         | :9010            |      | :9006          |
                         +--------+---------+      +-------+--------+
                                  |                        |
                                  v                        v
                         +------------------+      +----------------+
                         | Runbook Agent    |      | Runbook Service|
                         | :8001            |      | :9096          |
                         +------------------+      +----------------+
                                  |                        |
                                  +----------+-------------+
                                             v
                                         MySQL
                                       localhost:3306
```

## Key Features

- User registration and JWT authentication
- Change request creation, submission, tracking, and audit history
- Machine-learning and LLM-assisted risk assessment
- Approval workflows with approver decisions
- RAG-based runbook generation and retrieval
- Technician assignment, scheduling, execution, and completion tracking
- Kafka-backed communication between Java services and Python agents
- Role-based access for engineers, approvers, technicians, and administrators

## Repository Structure

```text
Intelligent_change_management/
├── intelligent-change-management/  # Spring Boot microservices
│   ├── auth-service/
│   ├── change-request-service/
│   ├── approval-service/
│   ├── technician-service/
│   ├── runbook-service/
│   ├── docs/
│   └── TESTING_GUIDE.md
├── python-agents-icm/              # Python FastAPI AI agents
│   ├── risk-assessment/
│   ├── runbook-agent/
│   └── shared-data/
├── telecom-change-ui/              # React 19 + Vite frontend
├── datasets/                       # Training, inventory, and runbook data
├── docs/                           # Setup and repository documentation
├── ARCHITECTURE_HANDOVER.md
├── LOW_LEVEL_DESIGN_DOCUMENT.md
└── REQUIREMENTS_DOCUMENT.md
```

## Components

| Component | Technology | Default port |
|---|---|---:|
| Auth Service | Java 17, Spring Boot | 9003 |
| Change Request Service | Java 17, Spring Boot, Kafka | 9004 |
| Approval Service | Java 17, Spring Boot, Kafka | 9005 |
| Technician Service | Java 17, Spring Boot, Kafka | 9006 |
| Runbook Service | Java 17, Spring Boot | 9096 |
| Risk Assessment Agent | Python, FastAPI, scikit-learn, Groq | 9010 |
| Runbook Agent | Python, FastAPI, ChromaDB, Groq | 8001 |
| Web UI | React, Vite, Tailwind CSS | 5173 |
| MySQL | MySQL 8 | 3306 |
| Kafka | Apache Kafka | 9092 |

## Prerequisites

- Windows 10/11, macOS, or Linux
- Java 17 or newer
- Maven 3.9+ or a Maven wrapper included with Java projects
- Python 3.10 or newer
- Node.js 18+ and npm
- MySQL 8+
- Docker Desktop (optional, for the bundled Kafka environment)
- A Groq API key for the LLM-based agents

## Local Setup

Detailed setup instructions are in [docs/LOCAL_DEVELOPMENT_SETUP.md](docs/LOCAL_DEVELOPMENT_SETUP.md).

### 1. Configure environment files

Copy the supplied templates and replace placeholder secrets:

```powershell
Copy-Item python-agents-icm\risk-assessment\.env.example python-agents-icm\risk-assessment\.env
Copy-Item python-agents-icm\runbook-agent\.env.example python-agents-icm\runbook-agent\.env
Copy-Item telecom-change-ui\.env.example telecom-change-ui\.env
```

Never commit `.env` files or real credentials. `VITE_*` values are included in the browser bundle and must not contain secrets.

### 2. Start MySQL

The default local configuration uses the `icm_db` database on `localhost:3306`. Create the database and a user, or run a local MySQL container:

```powershell
docker run --name mysql-icm -e MYSQL_ROOT_PASSWORD=1234 -e MYSQL_DATABASE=icm_db -p 3306:3306 -d mysql:8.0
```

The Java configuration currently uses `root/1234` by default. For local development, update the component configuration consistently; for shared or deployed environments, use externalized configuration and a secrets manager.

### 3. Start Kafka

The Risk Assessment module includes a Docker Compose definition:

```powershell
cd python-agents-icm\risk-assessment
docker compose up -d
docker compose ps
```

Stop it when finished:

```powershell
docker compose down
```

### 4. Start Spring Boot services

Run each independent Maven project from the directory that contains its `pom.xml`:

```powershell
# Auth
cd intelligent-change-management\auth-service\auth-service
.\mvnw.cmd spring-boot:run

# Change Request
cd ..\..\change-request-service\change-request-service
.\mvnw.cmd spring-boot:run

# Approval
cd ..\..\approval-service
.\mvnw.cmd spring-boot:run

# Technician
cd ..\technician-service
.\mvnw.cmd spring-boot:run

# Runbook
cd ..\runbook-service
.\mvnw.cmd spring-boot:run
```

Start MySQL and Kafka first. Use separate terminals for each service.

### 5. Start the Risk Assessment agent

```powershell
cd python-agents-icm\risk-assessment
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
python agent\main.py
```

Open `http://localhost:9010/docs` for the API documentation.

### 6. Start the Runbook agent

```powershell
cd python-agents-icm\runbook-agent
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
python -m uvicorn app.main:app --host 0.0.0.0 --port 8001 --reload
```

Open `http://localhost:8001/docs` for the API documentation.

### 7. Start the web UI

```powershell
cd telecom-change-ui
npm install
npm run dev
```

Open `http://localhost:5173`.

## Environment Configuration

### Java services

Java configuration is stored in each service's `application.yml` or `application.properties`. Important values include:

- `spring.datasource.*` for MySQL
- `spring.kafka.bootstrap-servers` for Kafka
- `server.port` for the HTTP service
- `jwt.secret` and `jwt.expiration` for authentication
- Component-specific service URLs

Do not keep real passwords or JWT secrets in source control.

### Python agents

See the component templates:

- [Risk Assessment environment template](python-agents-icm/risk-assessment/.env.example)
- [Runbook Agent environment template](python-agents-icm/runbook-agent/.env.example)

Examples of required configuration include `GROQ_API_KEY`, `MYSQL_URL`, `KAFKA_BOOTSTRAP_SERVERS`, and `CHROMA_DB_DIR`.

### Frontend

See [telecom-change-ui/.env.example](telecom-change-ui/.env.example). Supported variables include:

- `VITE_AUTH_API`
- `VITE_CR_API`
- `VITE_APPROVAL_API`
- `VITE_TECHNICIAN_API`
- `VITE_RUNBOOK_API`

## Development Commands

### Frontend

```powershell
cd telecom-change-ui
npm run dev
npm run build
npm run lint
npm run preview
```

### Java service

```powershell
cd intelligent-change-management\approval-service
.\mvnw.cmd clean test
.\mvnw.cmd clean package
.\mvnw.cmd spring-boot:run
```

Use the Maven wrapper in the corresponding service directory for the other projects.

### Python agent

```powershell
cd python-agents-icm\risk-assessment
python -m pytest
```

The Runbook Agent also includes standalone validation scripts:

```powershell
cd python-agents-icm\runbook-agent
python test_endpoint.py
python test_retrieval.py
python test_scenarios.py
```

## Kafka Topics

The system uses topic names including:

- `change-requests` - submitted change requests
- `ai.risk.completed` - completed risk assessments
- `cr.risk_confirmed` - confirmed risk data
- `cr.approved` - approved change requests
- `approval-events` - approval decisions
- `cr.technician.assigned`, `cr.execution.started`, `cr.execution.completed` - technician execution events

Check component configuration before creating or consuming topics because topic names can differ by module.

## API Documentation

- Auth service: `http://localhost:9003`
- Change Request service: `http://localhost:9004`
- Approval service: `http://localhost:9005`
- Technician service: `http://localhost:9006`
- Risk Assessment agent: `http://localhost:9010/docs`
- Runbook agent: `http://localhost:8001/docs`
- Runbook service: `http://localhost:9096`
- Web UI: `http://localhost:5173`

Additional API notes are in [intelligent-change-management/docs/APIs.md](intelligent-change-management/docs/APIs.md).

## Data and Generated Files

The repository contains source datasets and runtime-generated assets. Do not commit:

- `.env` files or credentials
- Python virtual environments and caches
- `node_modules`, `dist`, and frontend build caches
- Maven `target` directories and packaged artifacts
- ChromaDB stores, model caches, logs, or local databases

Treat data under `datasets/` and agent `data/` directories as governed operational data. Do not add production customer information or secrets.

## Documentation

- [Architecture handover](ARCHITECTURE_HANDOVER.md)
- [Low-level design](LOW_LEVEL_DESIGN_DOCUMENT.md)
- [Requirements](REQUIREMENTS_DOCUMENT.md)
- [Testing guide](intelligent-change-management/TESTING_GUIDE.md)
- [Local development setup](docs/LOCAL_DEVELOPMENT_SETUP.md)
- [Repository structure](docs/REPOSITORY_STRUCTURE.md)
- [Java/API documentation](intelligent-change-management/docs/README.md)
- [Frontend guide](telecom-change-ui/README.md)
- [Risk Assessment agent guide](python-agents-icm/risk-assessment/README.md)
- [Runbook Agent guide](python-agents-icm/runbook-agent/README.md)

## Troubleshooting

- **Port already in use:** identify the process on Windows with `netstat -ano | findstr :<port>` and stop only the intended process.
- **MySQL connection failure:** verify MySQL is running on port `3306`, confirm `icm_db` exists, and check credentials.
- **Kafka unavailable:** run `docker compose ps` and verify port `9092`.
- **Frontend API failure:** confirm the matching Spring service is running and inspect `VITE_*_API` values.
- **LLM failure:** verify `GROQ_API_KEY`, the selected model, and outbound network access.
- **Missing Python dependencies:** activate the correct `.venv` and install that component's `requirements.txt`.
- **Schema or startup issues:** inspect the service's `application.yml`, `schema.sql`, and startup logs.

## Security Notes

- Rotate any credentials that have already been committed or shared.
- Move JWT secrets and database passwords out of source configuration before deployment.
- Use HTTPS and a secret manager for production.
- Protect Kafka and MySQL with network controls and least-privilege identities.
- Review role authorization on approval, technician, and administrative endpoints.
