# Development Setup Guide

Complete guide to setting up Gaza Action Platform for local development.

## Prerequisites

| Tool | Version | Install |
|------|---------|---------|
| Docker | ≥ 24.0 | `docker.com` |
| Docker Compose | ≥ 2.20 | Included with Docker |
| pnpm | ≥ 9.0 | `npm i -g pnpm` |
| Node.js | ≥ 20.0 | `fnm` / `nvm` / `volta` |
| Go | ≥ 1.22 | `go.dev` |
| Git | ≥ 2.40 | `git-scm.com` |
| OpenSSL | ≥ 3.0 | System package manager |

**Optional but recommended:**
- `golangci-lint` for Go linting
- `protobuf` compiler for future gRPC
- `kubectl` + `kind` for Kubernetes testing
- `age` / `sops` for secrets management

## Quick Start (5 minutes)

```bash
# 1. Clone
git clone https://github.com/gaza-action/gaza-action.git
cd gaza-action

# 2. Run initialization script
# Linux/macOS:
./scripts/init.sh

# Windows PowerShell:
.\scripts\init.ps1

# 3. Start development servers (in separate terminals)
make dev          # Frontend (port 3000) + Core API (port 8081)
# OR individually:
make dev-frontend
make dev-api
```

## Manual Setup (Step by Step)

### 1. Environment Configuration

```bash
# Copy example environment
cp .env.example .env

# Edit values (at minimum change passwords)
# Required for production: all CHANGE_IN_PROD values
```

### 2. Generate Certificates & Keys

```bash
# TLS certificates for local HTTPS
mkdir -p infrastructure/docker/certs
openssl req -x509 -newkey rsa:2048 -nodes \
  -keyout infrastructure/docker/certs/privkey.pem \
  -out infrastructure/docker/certs/fullchain.pem \
  -days 365 -subj "/CN=localhost" \
  -addext "subjectAltName=DNS:localhost,IP:127.0.0.1"

# ActivityPub keys
mkdir -p infrastructure/docker/core-api/secrets
openssl genrsa -out infrastructure/docker/core-api/secrets/activitypub.key 2048
openssl rsa -in infrastructure/docker/core-api/secrets/activitypub.key -pubout -out infrastructure/docker/core-api/secrets/activitypub.pub

# Matrix signing key
mkdir -p infrastructure/docker/matrix-synapse/keys
openssl genrsa -out infrastructure/docker/matrix-synapse/keys/signing.key 2048
chmod 600 infrastructure/docker/matrix-synapse/keys/signing.key
```

### 3. Install Dependencies

```bash
pnpm install --frozen-lockfile
```

### 4. Start Infrastructure

```bash
# Start all services
docker compose up -d

# Or start selectively
docker compose up -d postgres redis           # Databases only
docker compose up -d synapse element-web      # Matrix only
docker compose up -d libretranslate           # Translation only

# With monitoring (Prometheus, Grafana, Loki)
docker compose --profile monitoring up -d
```

### 5. Run Migrations

```bash
# Wait for postgres to be ready, then:
make db-migrate

# Or manually:
docker compose exec core-api goose -dir /app/migrations postgres "postgres://gaza_action:dev_password@postgres:5432/gaza_action?sslmode=disable" up
```

### 6. Create Matrix Admin User

```bash
docker compose exec synapse register_new_matrix_user \
  -u admin -p admin123 -a -c /data/homeserver.yaml
```

### 7. Start Development Servers

```bash
# Frontend (Next.js with hot reload)
make dev-frontend
# → http://localhost:3000

# Core API (Go with air hot reload)
make dev-api
# → http://localhost:8081

# Matrix bots (if working on them)
cd apps/matrix-bots/translator && go run .
```

## Service URLs

| Service | URL | Credentials |
|---------|-----|-------------|
| Frontend | http://localhost:3000 | — |
| Core API | http://localhost:8081 | — |
| API Health | http://localhost:8081/health | — |
| API Metrics | http://localhost:9090/metrics | — |
| Matrix (Synapse) | http://localhost:8008 | — |
| Element Web | http://localhost:8080 | admin / admin123 |
| LibreTranslate | http://localhost:5000 | — |
| PostgreSQL | localhost:5432 | gaza_action / dev_password |
| Redis | localhost:6379 | — |
| Grafana | http://localhost:3001 | admin / admin |
| Prometheus | http://localhost:9091 | — |

## Development Workflow

### Making Changes

```bash
# 1. Create feature branch
git checkout -b feat/my-feature

# 2. Make changes
# Frontend: apps/frontend/ (auto-reloads)
# Core API: apps/core-api/ (auto-reloads via air)
# Shared: packages/*/ (restart consumers)

# 3. Run tests
make test           # All tests
make test-frontend  # Frontend only
make test-api       # API only

# 4. Lint & format
make lint           # Check
make lint-fix       # Auto-fix

# 5. Type check
make typecheck

# 6. Commit (uses conventional commits)
git add .
git commit -m "feat: add amazing feature"

# 7. Push & create PR
git push origin feat/my-feature
```

### Database Operations

```bash
# Create migration
docker compose exec core-api goose -dir /app/migrations create add_new_table sql

# Run migrations
make db-migrate

# Rollback last migration
docker compose exec core-api goose -dir /app/migrations postgres "..." down

# Reset database (drop + migrate + seed)
make db-reset

# Backup
make db-backup
# → backup_20240115_103000.sql

# Restore
make db-restore FILE=backup_20240115_103000.sql
```

### Matrix Operations

```bash
# Create admin user
docker compose exec synapse register_new_matrix_user -u admin -p secret -a -c /data/homeserver.yaml

# Get access token
curl -X POST http://localhost:8008/_matrix/client/v3/login \
  -H "Content-Type: application/json" \
  -d '{"type":"m.login.password","user":"admin","password":"secret"}'

# Create room via API
curl -X POST http://localhost:8008/_matrix/client/v3/createRoom \
  -H "Authorization: Bearer <token>" \
  -d '{"name":"Test Room","preset":"public_chat"}'

# View logs
make logs-matrix
```

### Translation Development

```bash
# Test LibreTranslate
curl -X POST http://localhost:5000/translate \
  -H "Content-Type: application/json" \
  -d '{"q":"Hello world","source":"en","target":"tr"}'

# Test Bergamot (client-side)
# Open frontend, check network tab for WASM model downloads

# Add new language to frontend
cd apps/frontend
pnpm i18n:add ar  # Adds Arabic locale files
```

## Project Structure

```
gaza-action/
├── apps/
│   ├── core-api/          # Go ActivityPub server
│   ├── frontend/          # Next.js PWA
│   ├── matrix-bots/       # Go Matrix bots
│   └── mobile/            # Tauri mobile app
├── packages/
│   ├── shared-types/      # TypeScript/Go shared types
│   ├── i18n/              # Internationalization utilities
│   ├── activitypub/       # ActivityPub vocabulary helpers
│   └── ui-components/     # Shared React components
├── infrastructure/
│   ├── docker/            # Dockerfiles & compose
│   ├── kubernetes/        # K8s manifests (Kustomize)
│   └── ansible/           # Ansible playbooks
├── docs/
│   ├── adr/               # Architecture Decision Records
│   └── development-setup.md
└── scripts/
    ├── init.sh            # Linux/macOS init
    └── init.ps1           # Windows init
```

## Common Issues

### Port Conflicts
```bash
# Check what's using ports
lsof -i :3000 -i :8081 -i :8008 -i :5432 -i :6379

# Change ports in docker-compose.yml if needed
```

### Database Connection Refused
```bash
# Check postgres logs
docker compose logs postgres

# Verify password matches .env
grep POSTGRES_PASSWORD .env
```

### Synapse Won't Start
```bash
# Check logs
docker compose logs synapse

# Common: database not ready, increase start_period
# Common: signing key permissions
chmod 600 infrastructure/docker/matrix-synapse/keys/signing.key
```

### Frontend Build Fails
```bash
# Clear cache
rm -rf apps/frontend/.next apps/frontend/node_modules
pnpm install
pnpm --filter @gaza-action/frontend build
```

### Go Module Issues
```bash
cd apps/core-api
go mod tidy
go mod download
```

### Matrix Federation Not Working
```bash
# Check federation tester
curl https://federationtester.matrix.org/api/testServer?domain=localhost

# For local dev, use ngrok/cloudflare tunnel for real federation
ngrok http 8448
# Update MATRIX_SERVER_NAME in .env to ngrok domain
```

## Testing

### Unit Tests
```bash
make test
# Coverage report in coverage/
```

### E2E Tests
```bash
# Start services first
docker compose up -d
make dev-frontend &

# Run Playwright tests
make test-e2e
```

### Load Testing
```bash
# API load test
hey -n 1000 -c 10 http://localhost:8081/health

# Matrix sync load
# (requires custom tooling)
```

## Debugging

### Go (Core API)
```bash
# Delve debugger (port 2345)
dlv debug ./cmd/server --headless --listen=:2345 --api-version=2 --log

# VS Code launch.json:
{
  "type": "go",
  "request": "attach",
  "mode": "remote",
  "port": 2345,
  "host": "127.0.0.1"
}
```

### TypeScript (Frontend)
```bash
# VS Code: F5 with Next.js debug config
# Or use Chrome DevTools
```

### Database
```bash
# Connect via psql
make shell-db

# Or directly:
docker compose exec postgres psql -U gaza_action -d gaza_action
```

### Matrix
```bash
# Synapse logs
make logs-matrix

# Database inspection
docker compose exec postgres psql -U synapse_user -d synapse -c "SELECT * FROM users;"
```

## Useful Aliases

Add to your `.bashrc` / `.zshrc` / PowerShell profile:

```bash
# Gaza Action shortcuts
alias ga-dev='make dev'
alias ga-logs='make logs'
alias ga-test='make test'
alias ga-clean='make clean'
alias ga-shell-api='make shell-api'
alias ga-shell-db='make shell-db'
alias ga-matrix-token='make matrix-token USER=admin PASS=admin123'

# Docker shortcuts
alias dcu='docker compose up -d'
alias dcd='docker compose down'
alias dcl='docker compose logs -f'
alias dcp='docker compose ps'
```

## Next Steps

1. **Read the ADRs**: `docs/adr/` — understand architectural decisions
2. **Explore the API**: Open http://localhost:8081/docs (Swagger UI)
3. **Join Matrix**: http://localhost:8080 — create test rooms
4. **Pick an issue**: Look for `good first issue` labels on GitHub
5. **Read CONTRIBUTING.md**: Coding standards, PR process

## Getting Help

- **Matrix**: `#gaza-action:matrix.org` (development coordination)
- **GitHub Discussions**: Architecture questions, RFCs
- **Documentation**: `docs/` folder
- **ADR Log**: `docs/adr/` for design decisions

---

> **Pro tip**: Use `direnv` with `.envrc` to auto-load environment variables when entering the project directory.