#!/usr/bin/env bash
# Gaza Action Platform — GitHub Hazırlık Doğrulaması (Linux/macOS)
# Push etmeden önce her şeyin doğru olup olmadığını kontrol eder.

set -euo pipefail

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

log_step() { echo -e "\n${CYAN}🔹 $*${NC}"; }
log_pass() { echo -e "   ${GREEN}✅ $*${NC}"; }
log_fail() { echo -e "   ${RED}❌ $*${NC}"; ALL_PASSED=false; }
log_warn() { echo -e "   ${YELLOW}⚠️  $*${NC}"; }
log_info() { echo -e "   ${NC}ℹ️  $*${NC}"; }

ALL_PASSED=true

check() {
    local name="$1"
    local condition="$2"
    local fail_msg="$3"
    if eval "$condition"; then
        log_pass "$name"
        return 0
    else
        log_fail "$name — $fail_msg"
        return 1
    fi
}

echo -e "${CYAN}╔══════════════════════════════════════════════════════════════╗${NC}"
echo -e "${CYAN}║  Gaza Action Platform — GitHub Hazırlık Doğrulaması         ║${NC}"
echo -e "${CYAN}╚══════════════════════════════════════════════════════════════╝${NC}"

# ---------------------------------------------------------
# 1. GİT REPO
# ---------------------------------------------------------
log_step "1 — Git Repository"
check "Git repo exists" '[ -d ".git" ]' ".git klasörü yok — 'git init' çalıştırın"
check "Main branch" '[[ "$(git branch --show-current)" == "main" ]]' "Main branch değil — 'git branch -m main' yapın"
check "Signed commit" '[[ "$(git log -1 --format="%G?" 2>/dev/null)" == "G" ]]' "Son commit imzalanmamış — GPG/SSH signing key ayarlayın"
check "Tag v0.1.0 exists" 'git tag -l "v0.1.0" | grep -q "v0.1.0"' "v0.1.0 tag'i yok — 'git tag -s v0.1.0' yapın"
check "Tag signed" 'git tag -v v0.1.0 2>&1 | grep -q "Good signature"' "Tag imzalanmamış — 'git tag -s v0.1.0 -m \"msg\"' yapın"

# ---------------------------------------------------------
# 2. .GITIGNORE & HASSAS DOSYALAR
# ---------------------------------------------------------
log_step "2 — .gitignore & Hassas Dosyalar"
ignored_patterns=(".env" "*.key" "*.pem" "*.p12" "*.pfx" "node_modules" ".next" "dist" "build" "target" "vendor" "*.log" "*.sqlite" "*.db" "postgres-data" "redis-data" "synapse-data" "libretranslate-models" "prometheus-data" "grafana-data" "loki-data" "secrets" "vault" "*.age" "*.gpg")
for p in "${ignored_patterns[@]}"; do
    if git check-ignore -q "$p" 2>/dev/null; then
        log_pass "Ignored: $p"
    else
        log_fail "Ignored: $p" "$p gitignore'da yok veya ignore edilmemiş"
    fi
done

# Secret dosyaları kontrolü
secret_files=$(find . -type f \( -name "*.key" -o -name "*.pem" -o -name "*.p12" -o -name "*.pfx" -o -name "*.env" -o -name "*.age" -o -name "*.gpg" -o -name "id_rsa" -o -name "id_ed25519" \) ! -path "./.git/*" 2>/dev/null | while read f; do
    if ! git check-ignore -q "$f" 2>/dev/null; then echo "$f"; fi
done)
if [[ -z "$secret_files" ]]; then
    log_pass "No unignored secret files"
else
    log_fail "No unignored secret files" "Ignore edilmemiş secret dosyaları var: $secret_files"
fi

# ---------------------------------------------------------
# 3. LİSANS VE BELGELER
# ---------------------------------------------------------
log_step "3 — Lisans ve Temel Belgeler"
check "LICENSE = AGPL-3.0" 'grep -q "GNU AFFERO GENERAL PUBLIC LICENSE" LICENSE' "LICENSE AGPL-3.0 değil"
check "README.md exists" '[ -f "README.md" ]' "README.md yok"
check "CONTRIBUTING.md exists" '[ -f "CONTRIBUTING.md" ]' "CONTRIBUTING.md yok"
check "CODE_OF_CONDUCT.md exists" '[ -f "CODE_OF_CONDUCT.md" ]' "CODE_OF_CONDUCT.md yok"
check "SECURITY.md exists" '[ -f "SECURITY.md" ]' "SECURITY.md yok"
check "GOVERNANCE.md exists" '[ -f "GOVERNANCE.md" ]' "GOVERNANCE.md yok"
check "SECURITY.md email" 'grep -q "security@gaza-action\.global" SECURITY.md' "SECURITY.md'de security email yanlış/eksik"
check "GOVERNANCE.md email" 'grep -q "governance@gaza-action\.global" GOVERNANCE.md' "GOVERNANCE.md'de governance email yanlış/eksik"

# ---------------------------------------------------------
# 4. GITHUB WORKFLOWS
# ---------------------------------------------------------
log_step "4 — GitHub Actions Workflows"
for wf in "ci.yml" "cd-staging.yml" "security-scan.yml"; do
    check "Workflow: $wf" '[ -f ".github/workflows/'"$wf"'" ]' ".github/workflows/$wf eksik"
done

if command -v yamllint >/dev/null 2>&1; then
    if yamllint .github/workflows/*.yml >/dev/null 2>&1; then
        log_pass "Workflow YAML syntax"
    else
        log_fail "Workflow YAML syntax" "YAML syntax hatası — yamllint çalıştırın"
    fi
fi

# ---------------------------------------------------------
# 5. DEPENDABOT & CODEQL
# ---------------------------------------------------------
log_step "5 — Dependabot & CodeQL Config"
check "dependabot.yml" '[ -f ".github/dependabot.yml" ]' "dependabot.yml eksik"
check "codeql-config.yml" '[ -f ".github/codeql-config.yml" ]' "codeql-config.yml eksik"
check "Dependabot patch-only" 'grep -q "update-types:.*patch" .github/dependabot.yml' "Dependabot major/minor updates açık — sadece patch olmalı"

# ---------------------------------------------------------
# 6. DOCKER & INFRASTRUCTURE
# ---------------------------------------------------------
log_step "6 — Docker & Infrastructure"
check "docker-compose.yml" '[ -f "docker-compose.yml" ]' "docker-compose.yml eksik"
check "No prod passwords in docker-compose" '! grep -q "CHANGE_IN_PROD\|dev_password_change_in_prod" docker-compose.yml' "docker-compose.yml'de production placeholder şifreler var"
check "Dockerfile.core-api" '[ -f "infrastructure/docker/core-api/Dockerfile" ]' "Core API Dockerfile eksik"
check "Dockerfile.frontend" '[ -f "infrastructure/docker/frontend/Dockerfile" ]' "Frontend Dockerfile eksik"
check "Kubernetes overlays" '[ -d "infrastructure/kubernetes/overlays/production-tr" ]' "K8s production overlays eksik"

# ---------------------------------------------------------
# 7. PACKAGE.JSON & WORKSPACE
# ---------------------------------------------------------
log_step "7 — Package.json & Workspace"
check "Root package.json" '[ -f "package.json" ]' "Root package.json eksik"
check "pnpm workspace" 'grep -q "workspaces" package.json' "pnpm workspaces tanımsız"
check "Core API package.json" '[ -f "apps/core-api/package.json" ]' "Core API package.json eksik"
check "Frontend package.json" '[ -f "apps/frontend/package.json" ]' "Frontend package.json eksik"

# ---------------------------------------------------------
# 8. ADR & DOKÜMANTASYON
# ---------------------------------------------------------
log_step "8 — ADR & Dokümantasyon"
for adr in "0001-activitypub-federation.md" "0002-matrix-chat.md" "0003-translation-strategy.md"; do
    check "ADR: $adr" '[ -f "docs/adr/'"$adr"'" ]' "docs/adr/$adr eksik"
done
check "Development setup guide" '[ -f "docs/development-setup.md" ]' "docs/development-setup.md eksik"

# ---------------------------------------------------------
# 9. GÜVENLİK TARAMASI (Opsiyonel)
# ---------------------------------------------------------
log_step "9 — Güvenlik Tarama (Opsiyonel)"
if command -v docker >/dev/null 2>&1; then
    log_info "Gitleaks taranıyor..."
    if docker run --rm -v "${PWD}:/src" zricethezav/gitleaks:latest detect --source=/src --verbose --redact >/dev/null 2>&1; then
        log_pass "Gitleaks clean"
    else
        log_fail "Gitleaks clean" "Gitleaks bulgu var — 'docker run --rm -v \${PWD}:/src zricethezav/gitleaks:latest detect --source=/src --verbose' ile detay bakın"
    fi
    
    log_info "TruffleHog taranıyor..."
    if docker run --rm -v "${PWD}:/src" trufflesecurity/trufflehog:latest filesystem /src --json --fail --no-verification >/dev/null 2>&1; then
        log_pass "TruffleHog clean"
    else
        log_fail "TruffleHog clean" "TruffleHog bulgu var — 'docker run --rm -v \${PWD}:/src trufflesecurity/trufflehog:latest filesystem /src --json --fail --no-verification' ile detay bakın"
    fi
else
    log_warn "Docker yok — güvenlik taraması atlandı (CI'de çalışacak)"
fi

# ---------------------------------------------------------
# 10. GITHUB CLI & AUTH
# ---------------------------------------------------------
log_step "10 — GitHub CLI & Auth"
if command -v gh >/dev/null 2>&1; then
    auth=$(gh auth status 2>&1 || true)
    if echo "$auth" | grep -q "Logged in"; then
        log_pass "GH CLI authenticated"
        user=$(gh api user -q .login 2>/dev/null || echo "unknown")
        log_info "GH user: $user"
    else
        log_fail "GH CLI authenticated" "GH CLI giriş yapmamış — 'gh auth login' yapın"
    fi
else
    log_warn "GH CLI kurulu değil — manuel GitHub ayarları gerekli"
fi

# ---------------------------------------------------------
# SONUÇ
# ---------------------------------------------------------
echo -e "\n${CYAN}═══════════════════════════════════════════════════════════${NC}"
if [[ "$ALL_PASSED" == true ]]; then
    echo -e "${GREEN}🎉 TÜM KONTROLLER BAŞARILI — GitHub'a push etmeye hazırsınız!${NC}"
    echo -e "\n${CYAN}Sonraki adım:${NC}"
    echo -e "  ${NC}git push -u origin main --tags${NC}"
    echo -e "  ${NC}# Sonra GitHub'da: Settings → Secrets → eksikleri girin${NC}"
    exit 0
else
    echo -e "${RED}❌ BAZI KONTROLLER BAŞARISIZ — Yukarıdaki hataları düzeltin${NC}"
    exit 1
fi