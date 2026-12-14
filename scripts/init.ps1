<#
.SYNOPSIS
    Gaza Action Platform — Initialization Script (PowerShell)
    Run this after cloning the repository on Windows

.DESCRIPTION
    Sets up the development environment, installs dependencies,
    generates certificates, starts Docker services, and runs migrations.

.EXAMPLE
    .\scripts\init.ps1
#>

param(
    [switch]$SkipDocker,
    [switch]$SkipDeps,
    [switch]$SkipCerts,
    [switch]$SkipMigrations
)

$ErrorActionPreference = "Stop"

# Colors
function Write-Info { param([string]$Message) Write-Host "[INFO] $Message" -ForegroundColor Cyan }
function Write-Success { param([string]$Message) Write-Host "[SUCCESS] $Message" -ForegroundColor Green }
function Write-Warn { param([string]$Message) Write-Host "[WARN] $Message" -ForegroundColor Yellow }
function Write-Error { param([string]$Message) Write-Host "[ERROR] $Message" -ForegroundColor Red }

# Check if command exists
function Test-Command {
    param([string]$Name, [string]$MinVersion = "")
    $cmd = Get-Command $Name -ErrorAction SilentlyContinue
    if (-not $cmd) {
        Write-Error "Missing requirement: $Name"
        return $false
    }
    if ($MinVersion) {
        $version = $cmd.Version
        Write-Info "Found $Name $version"
    } else {
        Write-Info "Found $Name"
    }
    return $true
}

# Check requirements
Write-Info "Checking requirements..."
$missing = @()

Test-Command "docker" -MinVersion "20.10" | Out-Null
if (-not $?) { $missing += "docker" }

Test-Command "pnpm" -MinVersion "9.0" | Out-Null
if (-not $?) { $missing += "pnpm" }

Test-Command "git" | Out-Null
if (-not $?) { $missing += "git" }

Test-Command "go" -MinVersion "1.22" | Out-Null
if (-not $?) { $missing += "go (1.22+)" }

Test-Command "node" -MinVersion "20.0" | Out-Null
if (-not $?) { $missing += "node (20+)" }

Test-Command "openssl" | Out-Null
if (-not $?) { $missing += "openssl" }

if ($missing.Count -gt 0) {
    Write-Error "Missing requirements: $($missing -join ', ')"
    exit 1
}

Write-Success "All requirements met"

# Setup environment files
Write-Info "Setting up environment files..."

if (-not (Test-Path ".env")) {
    $envContent = @"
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
"@

    $envContent | Set-Content -Path ".env" -Encoding UTF8
    Write-Success "Created .env"
} else {
    Write-Info ".env already exists, skipping"
}

# Core API secrets
$secretsDir = "infrastructure/docker/core-api/secrets"
if (-not (Test-Path $secretsDir)) {
    New-Item -ItemType Directory -Path $secretsDir -Force | Out-Null
}

if (-not (Test-Path "$secretsDir/activitypub.key")) {
    Write-Info "Generating ActivityPub keys..."
    openssl genrsa -out "$secretsDir/activitypub.key" 2048
    openssl rsa -in "$secretsDir/activitypub.key" -pubout -out "$secretsDir/activitypub.pub"
    Write-Success "ActivityPub keys generated"
}

# Matrix Synapse config
$matrixKeysDir = "infrastructure/docker/matrix-synapse/keys"
if (-not (Test-Path $matrixKeysDir)) {
    New-Item -ItemType Directory -Path $matrixKeysDir -Force | Out-Null
}

if (-not (Test-Path "$matrixKeysDir/signing.key")) {
    Write-Info "Generating Matrix signing key..."
    openssl genrsa -out "$matrixKeysDir/signing.key" 2048
    # PowerShell doesn't have chmod, but we can set ACL
    $acl = Get-Acl "$matrixKeysDir/signing.key"
    $acl.SetAccessRuleProtection($true, $false)
    $rule = New-Object System.Security.AccessControl.FileSystemAccessRule($env:USERNAME, "FullControl", "Allow")
    $acl.SetAccessRule($rule)
    Set-Acl "$matrixKeysDir/signing.key" $acl
    Write-Success "Matrix signing key generated"
}

# Install dependencies
if (-not $SkipDeps) {
    Write-Info "Installing dependencies..."
    pnpm install --frozen-lockfile
    Write-Success "Dependencies installed"
}

# Generate development certificates
if (-not $SkipCerts) {
    Write-Info "Generating development TLS certificates..."
    $certsDir = "infrastructure/docker/certs"
    if (-not (Test-Path $certsDir)) {
        New-Item -ItemType Directory -Path $certsDir -Force | Out-Null
    }

    if (-not (Test-Path "$certsDir/fullchain.pem")) {
        openssl req -x509 -newkey rsa:2048 -nodes -keyout "$certsDir/privkey.pem" `
            -out "$certsDir/fullchain.pem" -days 365 `
            -subj "/CN=localhost" -addext "subjectAltName=DNS:localhost,IP:127.0.0.1"
        Write-Success "TLS certificates generated"
    }
}

# Start Docker stack
if (-not $SkipDocker) {
    Write-Info "Starting development stack..."
    docker compose up -d

    Write-Info "Waiting for services to be healthy..."

    # Wait for postgres
    $retries = 30
    while ($retries -gt 0) {
        try {
            docker compose exec -T postgres pg_isready -U gaza_action -d gaza_action | Out-Null
            break
        } catch {
            Start-Sleep 2
            $retries--
        }
    }

    if ($retries -eq 0) {
        Write-Error "PostgreSQL failed to start"
        exit 1
    }

    # Wait for Redis
    $retries = 30
    while ($retries -gt 0) {
        try {
            docker compose exec -T redis redis-cli ping | Out-Null
            break
        } catch {
            Start-Sleep 2
            $retries--
        }
    }

    if ($retries -eq 0) {
        Write-Error "Redis failed to start"
        exit 1
    }

    # Wait for Synapse
    $retries = 60
    while ($retries -gt 0) {
        try {
            $response = Invoke-WebRequest -Uri "http://localhost:8008/health" -Method Get -TimeoutSec 5 -ErrorAction Stop
            if ($response.StatusCode -eq 200) { break }
        } catch {
            Start-Sleep 3
            $retries--
        }
    }

    if ($retries -eq 0) {
        Write-Warn "Synapse may not be fully ready yet (this is normal on first run)"
    }

    Write-Success "Development stack started"
}

# Run database migrations
if (-not $SkipMigrations) {
    Write-Info "Running database migrations..."
    docker compose exec -T core-api goose -dir /app/migrations postgres "postgres://gaza_action:dev_password_change_in_prod@postgres:5432/gaza_action?sslmode=disable" up
    Write-Success "Migrations completed"
}

# Create Matrix admin user
Write-Info "Creating Matrix admin user..."
$adminUser = "admin"
$adminPass = "admin123"

try {
    $result = docker compose exec -T synapse register_new_matrix_user -u $adminUser -p $adminPass -a -c /data/homeserver.yaml 2>&1
    if ($result -match "already registered") {
        Write-Info "Admin user already exists"
    } else {
        Write-Success "Admin user created: $adminUser / $adminPass"
    }
} catch {
    Write-Warn "Could not create admin user (may already exist): $_"
}

# Print summary
Write-Host ""
Write-Success "🎉 Gaza Action Platform initialized successfully!"
Write-Host ""
Write-Host "Services:"
Write-Host "  • Frontend:       http://localhost:3000"
Write-Host "  • Core API:       http://localhost:8081"
Write-Host "  • Matrix:         http://localhost:8008"
Write-Host "  • Element Web:    http://localhost:8080"
Write-Host "  • LibreTranslate: http://localhost:5000"
Write-Host "  • PostgreSQL:     localhost:5432"
Write-Host "  • Redis:          localhost:6379"
Write-Host ""
Write-Host "Matrix Admin:"
Write-Host "  • Username: admin"
Write-Host "  • Password: admin123"
Write-Host ""
Write-Host "Useful commands:"
Write-Host "  make dev                    # Start development servers"
Write-Host "  make logs                   # View all logs"
Write-Host "  make test                   # Run tests"
Write-Host "  make clean                  # Clean up everything"
Write-Host "  docker compose down -v      # Stop and remove volumes"
Write-Host ""
Write-Warn "Remember to change default passwords in production!"