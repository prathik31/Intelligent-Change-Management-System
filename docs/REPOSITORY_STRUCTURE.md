# Repository Structure

## Monorepo Architecture

ICM separates user experience, business services, AI-assisted capabilities, event streaming, and datasets into focused modules. Components communicate through REST APIs and Kafka events while sharing local MySQL infrastructure during development.

```text
icm/
├── intelligent-change-management/  Spring Boot services
├── python-agents-icm/              AI agents and Kafka compose definition
├── telecom-change-ui/              React and Vite frontend
├── datasets/                       Source datasets and design inputs
└── docs/                           Engineering and onboarding documentation
```

## Java Services

`intelligent-change-management/` contains independent Maven projects:

- **Auth Service** — authentication and user management (`9003`)
- **Change Request Service** — change-request lifecycle (`9004`)
- **Approval Service** — approval workflow (`9005`)
- **Technician Service** — assignment and execution support (`9006`)
- **Runbook Service** — runbook lifecycle and generation integration (`9096`)

Some services are nested beneath a directory with the same name. Use the directory that contains the service `pom.xml` when running Maven.

## Python Agents

`python-agents-icm/` contains:

- **risk-assessment** — scores change risk using model artifacts, MySQL, Kafka, and Groq.
- **runbook-agent** — retrieves operational context from ChromaDB and generates runbooks.
- **shared-data** — common development data.

Each agent owns a `.env.example` template. Local `.env` files remain untracked.

## Frontend

`telecom-change-ui/` is a React/Vite application. Its browser-safe configuration uses `VITE_*` API URL variables. Do not store credentials, tokens, or secrets in Vite environment variables because Vite embeds them into the built client bundle.

## Kafka Usage

Kafka is the asynchronous event backbone. The local Compose definition is located at `python-agents-icm/risk-assessment/docker-compose.yml` and starts ZooKeeper, a Kafka broker, and Kafka UI. Local services use `localhost:9092` by default.

## Database Usage

The current application uses MySQL. Spring services use their existing application configuration, and the Risk Assessment agent uses a SQLAlchemy-compatible `MYSQL_URL`. Database data and local SQLite/Chroma artifacts are runtime state, not source code.

## Datasets

`datasets/` and agent-local `data/` directories contain development datasets used for model training, evaluation, inventory context, and runbook retrieval. Treat them as governed data: avoid placing production customer data or secrets in these folders.

## Generated Artifacts

The following are generated locally and are ignored by Git:

- Maven `target/` and compiled classes
- `node_modules/`, `dist/`, and frontend tool caches
- Python `venv/`, `.venv/`, `__pycache__/`, and test/lint caches
- ChromaDB stores, vector indexes, local databases, models, embeddings, caches, logs, and temporary files

## Files That Must Never Be Committed

- Real `.env` files
- Passwords, API keys, access tokens, and JWT secrets
- Local database files and ChromaDB state
- Build output, dependencies, caches, and logs
- IDE user settings and operating-system metadata

`.env.example` files are intentionally tracked. They document names and safe placeholders only.

## Future CI/CD Recommendations

1. Use a secret manager such as Azure Key Vault and inject secrets at deploy time.
2. Add CI checks for secret scanning, dependency vulnerabilities, formatting, tests, and container-image scanning.
3. Build each service independently with cache-aware Maven, Python, and npm workflows.
4. Publish versioned container images and immutable deployment artifacts.
5. Use environment-specific configuration through deployment manifests rather than committed credentials.
6. Add health checks, readiness checks, structured logging, metrics, and Kafka consumer-lag monitoring.
7. Establish database migration, rollback, artifact-retention, and release-approval policies before production deployment.
