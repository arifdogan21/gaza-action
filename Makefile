# Gaza Action Platform — Makefile
# Usage: make <target>
#        make help

.PHONY: help
help: ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-30s\033[0m %s\n", $$1, $$2}'

# ==========================================
# DEVELOPMENT
# ==========================================
.PHONY: dev
dev: ## Start all dev services (docker + apps)
	docker compose up -d
	@echo "Waiting for services to be healthy..."
	@sleep 10
	pnpm dev

.PHONY: dev-frontend
dev-frontend: ## Start only frontend dev server
	pnpm --filter @gaza-action/frontend dev

.PHONY: dev-api
dev-api: ## Start only core API dev server
	pnpm --filter @gaza-action/core-api dev

.PHONY: dev-db
dev-db: ## Start only databases
	docker compose up -d postgres redis

.PHONY: dev-matrix
dev-matrix: ## Start Matrix stack
	docker compose up -d synapse synapse-worker element-web

.PHONY: dev-translate
dev-translate: ## Start LibreTranslate
	docker compose up -d libretranslate

.PHONY: logs
logs: ## Show docker logs
	docker compose logs -f

.PHONY: logs-api
logs-api: ## Show API logs
	docker compose logs -f core-api

.PHONY: logs-frontend
logs-frontend: ## Show frontend logs
	docker compose logs -f frontend

.PHONY: logs-matrix
logs-matrix: ## Show Matrix logs
	docker compose logs -f synapse

.PHONY: ps
ps: ## Show container status
	docker compose ps

.PHONY: shell-api
shell-api: ## Open shell in API container
	docker compose exec core-api sh

.PHONY: shell-frontend
shell-frontend: ## Open shell in frontend container
	docker compose exec frontend sh

.PHONY: shell-db
shell-db: ## Open psql shell
	docker compose exec postgres psql -U gaza_action -d gaza_action

.PHONY: shell-redis
shell-redis: ## Open redis CLI
	docker compose exec redis redis-cli

# ==========================================
# BUILD
# ==========================================
.PHONY: build
build: ## Build all packages
	pnpm build

.PHONY: build-frontend
build-frontend: ## Build frontend
	pnpm --filter @gaza-action/frontend build

.PHONY: build-api
build-api: ## Build core API
	pnpm --filter @gaza-action/core-api build

.PHONY: docker-build
docker-build: ## Build all docker images
	docker compose build

.PHONY: docker-build-api
docker-build-api: ## Build API docker image
	docker compose build core-api

.PHONY: docker-build-frontend
docker-build-frontend: ## Build frontend docker image
	docker compose build frontend

# ==========================================
# TESTING
# ==========================================
.PHONY: test
test: ## Run all tests
	pnpm test

.PHONY: test-frontend
test-frontend: ## Run frontend tests
	pnpm --filter @gaza-action/frontend test

.PHONY: test-api
test-api: ## Run API tests
	pnpm --filter @gaza-action/core-api test

.PHONY: test-e2e
test-e2e: ## Run E2E tests
	pnpm test:e2e

.PHONY: test-coverage
test-coverage: ## Run tests with coverage
	pnpm test:coverage

.PHONY: lint
lint: ## Lint all packages
	pnpm lint

.PHONY: lint-fix
lint-fix: ## Fix lint issues
	pnpm lint:fix

.PHONY: format
format: ## Format all code
	pnpm format

.PHONY: format-check
format-check: ## Check formatting
	pnpm format:check

.PHONY: typecheck
typecheck: ## Type check all packages
	pnpm typecheck

.PHONY: secret-scan
secret-scan: ## Scan for secrets
	pnpm secret:scan

.PHONY: security-audit
security-audit: ## Run security audit
	pnpm security:audit

# ==========================================
# DATABASE
# ==========================================
.PHONY: db-migrate
db-migrate: ## Run database migrations
	pnpm db:migrate

.PHONY: db-seed
db-seed: ## Seed database with test data
	pnpm db:seed

.PHONY: db-reset
db-reset: ## Reset database (drop + migrate + seed)
	pnpm db:reset

.PHONY: db-backup
db-backup: ## Backup database
	docker compose exec postgres pg_dump -U gaza_action gaza_action > backup_$(shell date +%Y%m%d_%H%M%S).sql

.PHONY: db-restore
db-restore: ## Restore database (usage: make db-restore FILE=backup.sql)
	docker compose exec -T postgres psql -U gaza_action -d gaza_action < $(FILE)

# ==========================================
# I18N
# ==========================================
.PHONY: i18n-extract
i18n-extract: ## Extract translation keys
	pnpm i18n:extract

.PHONY: i18n-add
i18n-add: ## Add new locale (usage: make i18n-add LOCALE=ar)
	pnpm i18n:add $(LOCALE)

.PHONY: i18n-compile
i18n-compile: ## Compile translations
	pnpm i18n:compile

# ==========================================
# CLEANUP
# ==========================================
.PHONY: clean
clean: ## Clean all build artifacts
	pnpm clean
	docker compose down -v --remove-orphans
	rm -rf node_modules .turbo dist coverage

.PHONY: clean-docker
clean-docker: ## Clean docker (containers, volumes, networks)
	docker compose down -v --remove-orphans
	docker system prune -f

.PHONY: clean-all
clean-all: ## Nuclear clean (everything)
	make clean
	docker system prune -af --volumes
	rm -rf ~/.pnpm-store

# ==========================================
# RELEASE
# ==========================================
.PHONY: release
release: ## Create a new release (interactive)
	pnpm release

.PHONY: release-dry
release-dry: ## Dry run release
	pnpm changeset version --dry-run

# ==========================================
# INFRASTRUCTURE
# ==========================================
.PHONY: infra-plan
infra-plan: ## Plan terraform changes (if using terraform)
	cd infrastructure/terraform && terraform plan

.PHONY: infra-apply
infra-apply: ## Apply terraform changes
	cd infrastructure/terraform && terraform apply

.PHONY: ansible-deploy
ansible-deploy: ## Deploy with ansible (usage: make ansible-deploy ENV=staging)
	cd infrastructure/ansible && ansible-playbook -i inventory/$(ENV) playbooks/deploy.yml

.PHONY: k8s-deploy
k8s-deploy: ## Deploy to kubernetes (usage: make k8s-deploy ENV=production-tr)
	kubectl apply -k infrastructure/kubernetes/overlays/$(ENV)

# ==========================================
# UTILITIES
# ==========================================
.PHONY: install
install: ## Install all dependencies
	pnpm install
	husky install

.PHONY: update-deps
update-deps: ## Update dependencies
	pnpm update -r --latest

.PHONY: check-deps
check-deps: ## Check for outdated dependencies
	pnpm outdated -r

.PHONY: generate-keys
generate-keys: ## Generate development keys
	@mkdir -p infrastructure/docker/core-api/secrets
	@openssl genrsa -out infrastructure/docker/core-api/secrets/activitypub.key 2048
	@openssl rsa -in infrastructure/docker/core-api/secrets/activitypub.key -pubout -out infrastructure/docker/core-api/secrets/activitypub.pub
	@echo "Keys generated in infrastructure/docker/core-api/secrets/"

.PHONY: matrix-register
matrix-register: ## Register admin user on Matrix (usage: make matrix-register USER=admin PASS=secret)
	docker compose exec synapse register_new_matrix_user -u $(USER) -p $(PASS) -a -c /data/homeserver.yaml

.PHONY: matrix-token
matrix-token: ## Generate access token for user (usage: make matrix-token USER=admin PASS=secret)
	@curl -X POST http://localhost:8008/_matrix/client/v3/login \
		-H "Content-Type: application/json" \
		-d '{"type":"m.login.password","user":"$(USER)","password":"$(PASS)"}' | jq -r .access_token

# ==========================================
# CI/CD HELPERS
# ==========================================
.PHONY: ci-install
ci-install: ## Install in CI (frozen lockfile)
	pnpm install --frozen-lockfile

.PHONY: ci-test
ci-test: ## Run CI test suite
	make lint && make typecheck && make test && make test-e2e

.PHONY: ci-build
ci-build: ## Build in CI
	make build && make docker-build

# ==========================================
# DEFAULTS
# ==========================================
.DEFAULT_GOAL := help