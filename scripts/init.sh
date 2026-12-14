#!/usr/bin/env bash
# Gaza Action Platform — Initialization Script
# Run this after cloning the repository

set -euo pipefail

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

log_info() { echo -e "${BLUE}[INFO]${NC} $*"; }
log_success() { echo -e "${GREEN}[SUCCESS]${NC} $*"; }
log_warn() { echo -e "${YELLOW}[WARN]${NC} $*"; }
log_error() { echo -e "${RED}[ERROR]${NC} $*"; }

# Check requirements
check_requirements() {
    log_info "Checking requirements..."

    local missing=()

    command -v docker >/dev/null 2>&1 || missing+=("docker")
    command -v docker compose >/dev/null 2>&1 || missing+=("docker compose")
    command -v pnpm >/dev/null 2>&1 || missing+=("pnpm")
    command -v git >/dev/null 2>&1 || missing+=("git")
    command -v go >/dev/null 2>&1 || missing+=("go (1.22+)")
    command -v node >/dev/null 2>&1 || missing+=("node (20+)")

    if [ ${#missing[@]} -gt 0 ]; then
        log_error "Missing requirements: ${missing[*]}"
        exit 1
    fi

    # Check versions
    local node_version=$(node -v | sed 's/v//')
    local major_version=${node_version%%.*}
    if [ "$major_version" -lt 20 ]; then
        log_warn "Node.js version $node_version < 20, may cause issues"
    fi

    local go_version=$(go version | awk '{print $3}' | sed 's/go//')
    local go_major=${go_version%%.*}
    if [ "$go_major" -lt 1.22 ]; then
        log_warn "Go version $go_version < 1.22, may cause issues"
    fi

    log_success "All requirements met"
}

# Setup environment files
setup_env() {
    log_info "Setting up environment files..."

    # Root .env
    if [ ! -f .env ]; then
        cat > .env << 'EOF'
# Gaza Action Platform — Local Development Environment
# Copy this to .env.local for overrides

# ==========================================
# GENERAL
# ==========================================
NODE_ENV=development
ENVIRONMENT=development
LOG_LEVEL=debug

# ==========================================
# DATABASE
# ==========================================
POSTGRES_PASSWORD=dev_password_change_in_prod
SYNAPSE_DB_PASSWORD=dev_password_change_in_prod
REDIS_PASSWORD=dev_password_change_in_prod

# ==========================================
# MATRIX
# ==========================================
MATRIX_SERVER_NAME=localhost
SYNAPSE_PASSWORD_PEPPER=dev_pepper_change_in_prod
SYNAPSE_WORKER_SECRET=dev_worker_secret_change_in_prod
TURN_SHARED_SECRET=dev_turn_secret_change_in_prod

# ==========================================
# ACTIVITYPUB
# ==========================================
ACTIVITYPUB_DOMAIN=localhost

# ==========================================
# TRANSLATION
# ==========================================
LIBRETRANSLATE_API_KEY=

# ==========================================
# EMAIL (optional for local dev)
# ==========================================
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=

# ==========================================
# MONITORING
# ==========================================
GRAFANA_PASSWORD=admin
EOF
        log_success "Created .env"
    else
        log_info ".env already exists, skipping"
    fi

    # Core API secrets
    mkdir -p infrastructure/docker/core-api/secrets
    if [ ! -f infrastructure/docker/core-api/secrets/activitypub.key ]; then
        log_info "Generating ActivityPub keys..."
        openssl genrsa -out infrastructure/docker/core-api/secrets/activitypub.key 2048
        openssl rsa -in infrastructure/docker/core-api/secrets/activitypub.key -pubout -out infrastructure/docker/core-api/secrets/activitypub.pub
        log_success "ActivityPub keys generated"
    fi

    # Matrix Synapse config
    mkdir -p infrastructure/docker/matrix-synapse/keys
    if [ ! -f infrastructure/docker/matrix-synapse/keys/signing.key ]; then
        log_info "Generating Matrix signing key..."
        openssl genrsa -out infrastructure/docker/matrix-synapse/keys/signing.key 2048
        chmod 600 infrastructure/docker/matrix-synapse/keys/signing.key
        log_success "Matrix signing key generated"
    fi
}

# Install dependencies
install_deps() {
    log_info "Installing dependencies..."
    pnpm install --frozen-lockfile
    log_success "Dependencies installed"
}

# Generate development certificates
generate_certs() {
    log_info "Generating development TLS certificates..."
    mkdir -p infrastructure/docker/certs

    if [ ! -f infrastructure/docker/certs/fullchain.pem ]; then
        openssl req -x509 -newkey rsa:2048 -nodes -keyout infrastructure/docker/certs/privkey.pem \
            -out infrastructure/docker/certs/fullchain.pem -days 365 \
            -subj "/CN=localhost" -addext "subjectAltName=DNS:localhost,IP:127.0.0.1"
        log_success "TLS certificates generated"
    fi
}

# Start development stack
start_stack() {
    log_info "Starting development stack..."
    docker compose up -d
    log_info "Waiting for services to be healthy..."

    # Wait for postgres
    local retries=30
    while [ $retries -gt 0 ]; do
        if docker compose exec -T postgres pg_isready -U gaza_action -d gaza_action >/dev/null 2>&1; then
            break
        fi
        sleep 2
        retries=$((retries - 1))
    done

    if [ $retries -eq 0 ]; then
        log_error "PostgreSQL failed to start"
        exit 1
    fi

    # Wait for Redis
    retries=30
    while [ $retries -gt 0 ]; do
        if docker compose exec -T redis redis-cli ping >/dev/null 2>&1; then
            break
        fi
        sleep 2
        retries=$((retries - 1))
    done

    if [ $retries -eq 0 ]; then
        log_error "Redis failed to start"
        exit 1
    fi

    # Wait for Synapse
    retries=60
    while [ $retries -gt 0 ]; do
        if curl -sf http://localhost:8008/health >/dev/null 2>&1; then
            break
        fi
        sleep 3
        retries=$((retries - 1))
    done

    if [ $retries -eq 0 ]; then
        log_warn "Synapse may not be fully ready yet (this is normal on first run)"
    fi

    log_success "Development stack started"
}

# Run database migrations
run_migrations() {
    log_info "Running database migrations..."
    docker compose exec -T core-api goose -dir /app/migrations postgres "postgres://gaza_action:dev_password_change_in_prod@postgres:5432/gaza_action?sslmode=disable" up
    log_success "Migrations completed"
}

# Create Matrix admin user
create_matrix_admin() {
    log_info "Creating Matrix admin user..."
    local admin_user="admin"
    local admin_pass="admin123"

    # Check if user exists
    if docker compose exec -T synapse register_new_matrix_user -u "$admin_user" -p "$admin_pass" -a -c /data/homeserver.yaml 2>&1 | grep -q "already registered"; then
        log_info "Admin user already exists"
    else
        log_success "Admin user created: $admin_user / $admin_pass"
    fi
}

# Print summary
print_summary() {
    echo
    log_success "🎉 Gaza Action Platform initialized successfully!"
    echo
    echo "Services:"
    echo "  • Frontend:      http://localhost:3000"
    echo "  • Core API:      http://localhost:8081"
    echo "  • Matrix:        http://localhost:8008"
    echo "  • Element Web:   http://localhost:8080"
    echo "  • LibreTranslate: http://localhost:5000"
    echo "  • PostgreSQL:    localhost:5432"
    echo "  • Redis:         localhost:6379"
    echo
    echo "Matrix Admin:"
    echo "  • Username: admin"
    echo "  • Password: admin123"
    echo
    echo "Useful commands:"
    echo "  make dev          # Start development servers"
    echo "  make logs         # View all logs"
    echo "  make test         # Run tests"
    echo "  make clean        # Clean up everything"
    echo "  docker compose down -v  # Stop and remove volumes"
    echo
    log_warn "Remember to change default passwords in production!"
}

# Main
main() {
    echo "🚀 Gaza Action Platform — Initialization"
    echo "========================================"
    echo

    check_requirements
    setup_env
    install_deps
    generate_certs
    start_stack
    run_migrations
    create_matrix_admin
    print_summary
}

main "$@"