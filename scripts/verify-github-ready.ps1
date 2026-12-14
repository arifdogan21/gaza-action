<#
.SYNOPSIS
    Gaza Action Platform — GitHub Hazırlık Doğrulama
    Push etmeden önce her şeyin doğru olup olmadığını kontrol eder.
#>

$ErrorActionPreference = "Stop"

function Write-Step { param([string]$Msg) Write-Host "`n🔹 $Msg" -ForegroundColor Cyan }
function Write-Pass { param([string]$Msg) Write-Host "   ✅ $Msg" -ForegroundColor Green }
function Write-Fail { param([string]$Msg) Write-Host "   ❌ $Msg" -ForegroundColor Red }
function Write-Warn { param([string]$Msg) Write-Host "   ⚠️  $Msg" -ForegroundColor Yellow }
function Write-Info { param([string]$Msg) Write-Host "   ℹ️  $Msg" -ForegroundColor Gray }

$allPassed = $true

function Check { param([string]$Name, [bool]$Condition, [string]$FailMsg)
    if ($Condition) { Write-Pass $Name; return $true }
    else { Write-Fail "$Name — $FailMsg"; $script:allPassed = $false; return $false }
}

Write-Host "╔══════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║  Gaza Action Platform — GitHub Hazırlık Doğrulaması         ║" -ForegroundColor Cyan
Write-Host "╚══════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan

# ---------------------------------------------------------
# 1. GİT REPO
# ---------------------------------------------------------
Write-Step "1 — Git Repository"
Check "Git repo exists" (Test-Path ".git") ".git klasörü yok — 'git init' çalıştırın"
Check "Main branch" ((git branch --show-current) -eq "main") "Main branch değil — 'git branch -m main' yapın"
Check "Signed commit" ((git log -1 --format="%G?" -z) -eq "G") "Son commit imzalanmamış — GPG/SSH signing key ayarlayın"
Check "Tag v0.1.0 exists" (git tag -l "v0.1.0") "v0.1.0 tag'i yok — 'git tag -s v0.1.0' yapın"
Check "Tag signed" ((git tag -v v0.1.0 2>&1) -match "Good signature") "Tag imzalanmamış — 'git tag -s v0.1.0 -m \"msg\"' yapın"

# ---------------------------------------------------------
# 2. .GITIGNORE
# ---------------------------------------------------------
Write-Step "2 — .gitignore & Hassas Dosyalar"
$ignoredPatterns = @(".env", "*.key", "*.pem", "*.p12", "*.pfx", "node_modules", ".next", "dist", "build", "target", "vendor", "*.log", "*.sqlite", "*.db", "postgres-data", "redis-data", "synapse-data", "libretranslate-models", "prometheus-data", "grafana-data", "loki-data", "secrets", "vault", "*.age", "*.gpg")
foreach ($p in $ignoredPatterns) {
    $ignored = git check-ignore -q $p 2>$null
    Check "Ignored: $p" $ignored "$p gitignore'da yok veya ignore edilmemiş"
}

# Secret dosyaları var mı?
$secretFiles = Get-ChildItem -Recurse -File -Include "*.key","*.pem","*.p12","*.pfx","*.env","*.age","*.gpg","id_rsa","id_ed25519" -ErrorAction SilentlyContinue | Where-Object { -not (git check-ignore -q $_.FullName 2>$null) }
Check "No unignored secret files" ($secretFiles.Count -eq 0) "Ignore edilmemiş secret dosyaları var: $($secretFiles.FullName -join ', ')"

# ---------------------------------------------------------
# 3. LİSANS VE BELGELER
# ---------------------------------------------------------
Write-Step "3 — Lisans ve Temel Belgeler"
Check "LICENSE = AGPL-3.0" ((Get-Content LICENSE -Raw) -match "GNU AFFERO GENERAL PUBLIC LICENSE") "LICENSE AGPL-3.0 değil"
Check "README.md exists" (Test-Path "README.md") "README.md yok"
Check "CONTRIBUTING.md exists" (Test-Path "CONTRIBUTING.md") "CONTRIBUTING.md yok"
Check "CODE_OF_CONDUCT.md exists" (Test-Path "CODE_OF_CONDUCT.md") "CODE_OF_CONDUCT.md yok"
Check "SECURITY.md exists" (Test-Path "SECURITY.md") "SECURITY.md yok"
Check "GOVERNANCE.md exists" (Test-Path "GOVERNANCE.md") "GOVERNANCE.md yok"

# SECURITY.md'de doğru email var mı?
Check "SECURITY.md email" ((Get-Content SECURITY.md -Raw) -match "security@gaza-action\.global") "SECURITY.md'de security email yanlış/eksik"
Check "GOVERNANCE.md email" ((Get-Content GOVERNANCE.md -Raw) -match "governance@gaza-action\.global") "GOVERNANCE.md'de governance email yanlış/eksik"

# ---------------------------------------------------------
# 4. GITHUB WORKFLOWS
# ---------------------------------------------------------
Write-Step "4 — GitHub Actions Workflows"
$requiredWorkflows = @("ci.yml", "cd-staging.yml", "security-scan.yml")
foreach ($wf in $requiredWorkflows) {
    Check "Workflow: $wf" (Test-Path ".github/workflows/$wf") ".github/workflows/$wf eksik"
}

# Syntax check (yamllint veya gh workflow)
if (Get-Command yamllint -ErrorAction SilentlyContinue) {
    $lintResult = yamllint .github/workflows/*.yml 2>&1
    Check "Workflow YAML syntax" ($LASTEXITCODE -eq 0) "YAML syntax hatası: $lintResult"
}

# ---------------------------------------------------------
# 5. DEPENDABOT & CODEQL
# ---------------------------------------------------------
Write-Step "5 — Dependabot & CodeQL Config"
Check "dependabot.yml" (Test-Path ".github/dependabot.yml") "dependabot.yml eksik"
Check "codeql-config.yml" (Test-Path ".github/codeql-config.yml") "codeql-config.yml eksik"
Check "Dependabot patch-only groups" ((Get-Content .github/dependabot.yml -Raw) -match "update-types:.*patch") "Dependabot major/minor updates açık — sadece patch olmalı"

# ---------------------------------------------------------
# 6. DOCKER & INFRASTRUCTURE
# ---------------------------------------------------------
Write-Step "6 — Docker & Infrastructure"
Check "docker-compose.yml" (Test-Path "docker-compose.yml") "docker-compose.yml eksik"
Check "No prod passwords in docker-compose" (-not ((Get-Content docker-compose.yml -Raw) -match "CHANGE_IN_PROD|dev_password_change_in_prod")) "docker-compose.yml'de production placeholder şifreler var — .env'den okumalı"
Check "Dockerfile.core-api" (Test-Path "infrastructure/docker/core-api/Dockerfile") "Core API Dockerfile eksik"
Check "Dockerfile.frontend" (Test-Path "infrastructure/docker/frontend/Dockerfile") "Frontend Dockerfile eksik"
Check "Kubernetes overlays" (Test-Path "infrastructure/kubernetes/overlays/production-tr") "K8s production overlays eksik"

# ---------------------------------------------------------
# 7. PACKAGE.JSON & WORKSPACE
# ---------------------------------------------------------
Write-Step "7 — Package.json & Workspace"
Check "Root package.json" (Test-Path "package.json") "Root package.json eksik"
Check "pnpm workspace" ((Get-Content package.json -Raw) -match '"workspaces"') "pnpm workspaces tanımsız"
Check "Core API package.json" (Test-Path "apps/core-api/package.json") "Core API package.json eksik"
Check "Frontend package.json" (Test-Path "apps/frontend/package.json") "Frontend package.json eksik"

# ---------------------------------------------------------
# 8. ADR & DOKÜMANTASYON
# ---------------------------------------------------------
Write-Step "8 — ADR & Dokümantasyon"
$adrs = @("0001-activitypub-federation.md", "0002-matrix-chat.md", "0003-translation-strategy.md")
foreach ($adr in $adrs) {
    Check "ADR: $adr" (Test-Path "docs/adr/$adr") "docs/adr/$adr eksik"
}
Check "Development setup guide" (Test-Path "docs/development-setup.md") "docs/development-setup.md eksik"

# ---------------------------------------------------------
# 9. GÜVENLİK TARAMASI (İsteğe bağlı)
# ---------------------------------------------------------
Write-Step "9 — Güvenlik Tarama (Opsiyonel)"
if (Get-Command docker -ErrorAction SilentlyContinue) {
    Write-Info "Gitleaks taranıyor..."
    $gitleaks = docker run --rm -v "${PWD}:/src" zricethezav/gitleaks:latest detect --source=/src --verbose --redact 2>&1
    Check "Gitleaks clean" ($LASTEXITCODE -eq 0) "Gitleaks bulgu var: $gitleaks"
    
    Write-Info "TruffleHog taranıyor..."
    $trufflehog = docker run --rm -v "${PWD}:/src" trufflesecurity/trufflehog:latest filesystem /src --json --fail --no-verification 2>&1
    Check "TruffleHog clean" ($LASTEXITCODE -eq 0) "TruffleHog bulgu var: $trufflehog"
} else {
    Write-Warn "Docker yok — güvenlik taraması atlandı (CI'de çalışacak)"
}

# ---------------------------------------------------------
# 10. GITHUB CLI & AUTH
# ---------------------------------------------------------
Write-Step "10 — GitHub CLI & Auth"
if (Get-Command gh -ErrorAction SilentlyContinue) {
    $auth = gh auth status 2>&1
    Check "GH CLI authenticated" ($auth -match "Logged in") "GH CLI giriş yapmamış — 'gh auth login' yapın"
    
    if ($auth -match "Logged in") {
        $user = gh api user -q .login 2>&1
        Check "GH user: $user" $true ""
    }
} else {
    Write-Warn "GH CLI kurulu değil — manuel GitHub ayarları gerekli"
}

# ---------------------------------------------------------
# SONUÇ
# ---------------------------------------------------------
Write-Host "`n═══════════════════════════════════════════════════════════" -ForegroundColor Cyan
if ($allPassed) {
    Write-Host "🎉 TÜM KONTROLLER BAŞARILI — GitHub'a push etmeye hazırsınız!" -ForegroundColor Green
    Write-Host "`nSonraki adım:" -ForegroundColor Cyan
    Write-Host "  git push -u origin main --tags" -ForegroundColor Gray
    Write-Host "  # Sonra GitHub'da: Settings → Secrets → eksikleri girin" -ForegroundColor Gray
    exit 0
} else {
    Write-Host "❌ BAZI KONTROLLER BAŞARISIZ — Yukarıdaki hataları düzeltin" -ForegroundColor Red
    exit 1
}