# Local Development Setup

## Overview

ICM is a monorepo containing Spring Boot microservices, Python AI agents, a React/Vite frontend, MySQL persistence, and Kafka-based asynchronous messaging. This guide describes a local developer workflow and does not change the existing runtime configuration.

## Prerequisites

- Git
- Java 17 and Maven (or the included Maven Wrapper)
- Python 3.12 or the version required by the project dependencies
- Node.js 18 LTS or later and npm
- Docker Desktop (optional, used for local Kafka)
- MySQL running locally and reachable on port 3306

## Clone and Configure

```powershell
git clone <repository-url>
cd icm
```

Copy each required template before starting its component. Do not commit the resulting `.env` files.

```powershell
Copy-Item python-agents-icm/risk-assessment/.env.example python-agents-icm/risk-assessment/.env
Copy-Item python-agents-icm/runbook-agent/.env.example python-agents-icm/runbook-agent/.env
Copy-Item telecom-change-ui/.env.example telecom-change-ui/.env
```

Replace only placeholder credentials with developer-specific values. `VITE_*` values are visible in the browser bundle and must never contain secrets.

## MySQL

The current services use MySQL databases on `localhost:3306`. Ensure MySQL is running and that the configured user has access to the ICM databases. The Python Risk Assessment agent uses `MYSQL_URL`; the Spring services retain their existing `application.yml` and `application.properties` configuration.

## Kafka

Local Kafka is supplied by Docker Compose with ZooKeeper and Kafka UI:

```powershell
cd python-agents-icm/risk-assessment
docker compose up -d
docker compose ps
```

The local broker is exposed at `localhost:9092`. Stop it with `docker compose down` when it is no longer needed.

## Java Services

Each service is an independent Maven project. Start dependencies first, then services in this order:

1. MySQL and Kafka
2. Auth Service (`9003`)
3. Change Request Service (`9004`)
4. Approval Service (`9005`)
5. Technician Service (`9006`)
6. Runbook Service (`9096`)

Examples:

```powershell
cd intelligent-change-management/approval-service
.\mvnw.cmd spring-boot:run
```

For the nested Auth and Change Request projects, run the wrapper from their inner service directories:

```powershell
cd intelligent-change-management/auth-service/auth-service
.\mvnw.cmd spring-boot:run
```

Use the corresponding `pom.xml` directory for each remaining service. Existing `application.yml` and `application.properties` values remain the source of truth for current local execution.

## Python Agents

Create isolated environments rather than committing virtual-environment directories:

```powershell
cd python-agents-icm/risk-assessment
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python agent/main.py
```

The Risk Assessment API is documented on `http://localhost:9010/docs`.

For the Runbook Agent, install its service-specific dependencies and use its existing startup instructions:

```powershell
cd python-agents-icm/runbook-agent
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

The Runbook Agent has known configuration-code alignment work recorded in the repository review; resolve that separately before expecting its API to boot in a clean environment.

## React Frontend

```powershell
cd telecom-change-ui
npm install
npm run dev
```

The frontend runs at `http://localhost:5173`. It defaults to the existing local service URLs when no `.env` is present. `VITE_RUNBOOK_API` is optional and defaults to `http://localhost:9096`.

## Troubleshooting

- **Kafka unavailable:** run `docker compose ps` from `python-agents-icm/risk-assessment`; confirm port `9092` is free.
- **Database connection failure:** confirm MySQL is running on `3306`, then verify local credentials and database access.
- **Frontend API failure:** verify the relevant Spring service port and the matching `VITE_*_API` URL.
- **Python dependency failure:** activate the correct virtual environment and install the service-specific `requirements.txt`.
- **Port already in use:** stop the conflicting process or change only your local configuration where the component supports it.

## Verification Checklist

- [ ] MySQL is reachable on port 3306.
- [ ] Kafka responds at `localhost:9092` when event-driven mode is required.
- [ ] Required local `.env` files contain no placeholder secrets.
- [ ] Spring services start on their documented local ports.
- [ ] Risk Assessment health endpoint responds.
- [ ] Frontend starts at `http://localhost:5173` and reaches configured APIs.
- [ ] `git status` does not list `.env`, `venv`, `node_modules`, `target`, ChromaDB, or other generated runtime data.

## Files Intentionally Excluded from Git

- `.env` files and local secret values
- Python virtual environments and cache files
- Node.js dependencies and production build output
- Maven build output
- ChromaDB and local database files
- Logs, temporary files, and IDE metadata
