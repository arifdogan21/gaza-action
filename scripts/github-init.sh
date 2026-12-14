#!/usr/bin/env bash
# Gaza Action Platform — GitHub Repository Initialization & Setup (Linux/macOS)
# Bu script projeyi GitHub'a production-ready hale getirir.

set -euo pipefail

# ==========================================
# RENKLİ ÇIKTI
# ==========================================
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
MAGENTA='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m'

log_step() { echo -e "\n${CYAN}🔹 $*${NC}"; }
log_success() { echo -e "   ${GREEN}✅ $*${NC}"; }
log_warn() { echo -e "   ${YELLOW}⚠️  $*${NC}"; }
log_error() { echo -e "   ${RED}❌ $*${NC}"; }
log_info() { echo -e "   ${NC}ℹ️  $*${NC}"; }
log_dryrun() { echo -e "   ${MAGENTA}🔍 [DRY-RUN] $*${NC}"; }

# ==========================================
# PARAMETRELER
# ==========================================
ORG_NAME="gaza-action"
REPO_NAME="gaza-action"
VISIBILITY="private"
SKIP_SECURITY_SCAN=false
SKIP_GITHUB_CREATE=false
DRY_RUN=false

while [[ $# -gt 0 ]]; do
    case $1 in
        --org) ORG_NAME="$2"; shift 2 ;;
        --repo) REPO_NAME="$2"; shift 2 ;;
        --visibility) VISIBILITY="$2"; shift 2 ;;
        --skip-security-scan) SKIP_SECURITY_SCAN=true; shift ;;
        --skip-github-create) SKIP_GITHUB_CREATE=true; shift ;;
        --dry-run) DRY_RUN=true; shift ;;
        *) log_error "Bilinmeyen parametre: $1"; exit 1 ;;
    esac
done

# ==========================================
# YARDIMCI FONKSİYONLAR
# ==========================================
confirm() {
    if [[ "$DRY_RUN" == true ]]; then return 0; fi
    read -p "❓ $* (e/h) " -n 1 -r
    echo
    [[ $REPLY =~ ^[Ee]$ ]]
}

run_or_dryrun() {
    local desc="$1"; shift
    if [[ "$DRY_RUN" == true ]]; then
        log_dryrun "$desc"
    else
        log_info "$desc"
        "$@"
    fi
}

check_tool() {
    local name="$1"
    if command -v "$name" >/dev/null 2>&1; then
        log_success "$name bulundu"
        return 0
    else
        log_error "Gerekli araç yok: $name"
        return 1
    fi
}

# ==========================================
# BAŞLANGIÇ
# ==========================================
echo -e "${CYAN}╔══════════════════════════════════════════════════════════════╗${NC}"
echo -e "${CYAN}║  Gaza Action Platform — GitHub Setup Automation             ║${NC}"
echo -e "${CYAN}║  Org: $ORG_NAME | Repo: $REPO_NAME | Visibility: $VISIBILITY    ║${NC}"
if [[ "$DRY_RUN" == true ]]; then
    echo -e "${CYAN}║  🔍 DRY-RUN MODE — Hiçbir değişiklik yapılmayacak            ║${NC}"
fi
echo -e "${CYAN}╚══════════════════════════════════════════════════════════════╝${NC}"

if ! confirm "Devam edilsin mi?"; then exit 0; fi

# ---------------------------------------------------------
# 1. GEREKLİ ARAÇLAR
# ---------------------------------------------------------
log_step "1/12 — Gerekli araçlar kontrol ediliyor..."
tools=("git" "gh" "docker" "gpg" "openssl")
all_ok=true
for t in "${tools[@]}"; do
    if ! check_tool "$t"; then all_ok=false; fi
done
if [[ "$all_ok" != true ]]; then
    log_error "Eksik araçlar var. Kurun ve tekrar deneyin."
    exit 1
fi

# ---------------------------------------------------------
# 2. GİT KONFİGÜRASYONU
# ---------------------------------------------------------
log_step "2/12 — Git konfigürasyonu..."

git_user=$(git config user.name || true)
git_email=$(git config user.email || true)
if [[ -z "$git_user" || -z "$git_email" ]]; then
    log_warn "Git user.name/user.email ayarlanmamış."
    if [[ "$DRY_RUN" != true ]]; then
        read -p "   Git user.name: " git_user
        read -p "   Git user.email: " git_email
        git config user.name "$git_user"
        git config user.email "$git_email"
    fi
fi
log_success "User: $git_user <$git_email>"

# Signing key
signing_key=$(git config user.signingkey || true)
if [[ -z "$signing_key" ]]; then
    log_warn "Commit imzalama anahtarı yok (GPG veya SSH)."
    log_info "Önerilen: SSH signing key"
    log_info "  ssh-keygen -t ed25519 -C 'git-signing' -f ~/.ssh/id_ed25519_sign"
    log_info "  git config --global gpg.format ssh"
    log_info "  git config --global user.signingkey ~/.ssh/id_ed25519_sign.pub"
    if [[ "$DRY_RUN" != true ]] && confirm "SSH signing key oluşturulsun mu?"; then
        ssh-keygen -t ed25519 -C "git-signing" -f "$HOME/.ssh/id_ed25519_sign" -N ""
        git config --global gpg.format ssh
        git config --global user.signingkey "$HOME/.ssh/id_ed25519_sign.pub"
        log_success "SSH signing key oluşturuldu. Public key'i GitHub'a 'Signing key' olarak ekleyin."
    fi
else
    log_success "Signing key: $signing_key"
fi

git config commit.gpgsign true
git config tag.gpgsign true
git config pull.rebase true
git config push.autoSetupRemote true

# ---------------------------------------------------------
# 3. GİT REPO BAŞLAT
# ---------------------------------------------------------
log_step "3/12 — Git repository başlatılıyor..."

if [[ ! -d ".git" ]]; then
    run_or_dryrun "git init" git init
    run_or_dryrun "git branch -m main" git branch -m main
    log_success "Git repo başlatıldı (main branch)"
else
    log_info "Zaten bir git repo var, atlanıyor."
fi

# ---------------------------------------------------------
# 4. GÜVENLİK TARAMASI
# ---------------------------------------------------------
if [[ "$SKIP_SECURITY_SCAN" != true ]]; then
    log_step "4/12 — Güvenlik taraması (gitleaks + trufflehog)..."
    
    run_or_dryrun "Gitleaks secret scanning" \
        docker run --rm -v "${PWD}:/src" zricethezav/gitleaks:latest detect --source=/src --verbose --redact
    
    run_or_dryrun "TruffleHog deep scanning" \
        docker run --rm -v "${PWD}:/src" trufflesecurity/trufflehog:latest filesystem /src --json --fail --no-verification
    
    log_success "Güvenlik taraması temiz"
else
    log_warn "Güvenlik taraması atlandı (--skip-security-scan)"
fi

# ---------------------------------------------------------
# 5. İLK COMMIT
# ---------------------------------------------------------
log_step "5/12 — İlk commit hazırlanıyor..."

commit_msg=$(cat <<'EOF'
feat: initial commit - Gaza Action Platform foundation

- Complete monorepo structure with apps (core-api, frontend, matrix-bots, mobile)
- Shared packages (shared-types, i18n, activitypub, ui-components)
- Infrastructure as Code (Docker, Kubernetes, Ansible)
- ActivityPub federation architecture (ADR 0001)
- Matrix E2EE coordination (ADR 0002)
- Hybrid translation strategy (ADR 0003)
- AGPL-3.0 licensing for federation guarantee
- Comprehensive governance, security, and contribution docs
- CI/CD pipelines (lint, test, security scan, deploy)
- Development initialization scripts (bash + PowerShell)
- RTL-aware UI components with Tailwind
- Full i18n support for 40+ languages
- Security-first design (OpSec, E2EE, key rotation)
EOF
)

run_or_dryrun "git add ." git add .
run_or_dryrun "git commit (signed)" git commit -S -m "$commit_msg"

tag_msg="Foundation release: Core architecture, federation, i18n, security"
run_or_dryrun "git tag -s v0.1.0" git tag -s v0.1.0 -m "$tag_msg"

log_success "İlk commit ve tag atıldı"

# ---------------------------------------------------------
# 6. GITHUB ORG/REPO OLUŞTUR
# ---------------------------------------------------------
if [[ "$SKIP_GITHUB_CREATE" != true ]]; then
    log_step "6/12 — GitHub organizasyon ve repo oluşturuluyor..."
    
    # GH auth
    if ! gh auth status >/dev/null 2>&1; then
        log_warn "GitHub CLI giriş yapmamış. 'gh auth login' çalıştırın."
        if confirm "Şimdi 'gh auth login' çalıştırılsın mı?"; then
            gh auth login --git-protocol ssh --web
        fi
    fi
    
    # Organizasyon
    if ! gh api "orgs/$ORG_NAME" >/dev/null 2>&1; then
        run_or_dryrun "GitHub organizasyon oluştur: $ORG_NAME" \
            gh org create "$ORG_NAME" --billing-email "org@$ORG_NAME.global" --plan free
    else
        log_info "Organizasyon zaten var: $ORG_NAME"
    fi
    
    # Repo
    if ! gh api "repos/$ORG_NAME/$REPO_NAME" >/dev/null 2>&1; then
        run_or_dryrun "GitHub repo oluştur ve push et: $ORG_NAME/$REPO_NAME" \
            gh repo create "$ORG_NAME/$REPO_NAME" --"$VISIBILITY" --source=. --push --description "Federated, multilingual, censorship-resistant action platform for Palestine solidarity"
    else
        log_info "Repo zaten var, push ediliyor..."
        run_or_dryrun "git push origin main --tags" git push -u origin main --tags
    fi
    
    log_success "GitHub repo hazır: https://github.com/$ORG_NAME/$REPO_NAME"
else
    log_warn "GitHub repo oluşturma atlandı (--skip-github-create)"
fi

# ---------------------------------------------------------
# 7. REPO AYARLARI
# ---------------------------------------------------------
if [[ "$SKIP_GITHUB_CREATE" != true ]]; then
    log_step "7/12 — Repository ayarları yapılandırılıyor..."
    
    run_or_dryrun "Repo general settings" \
        gh api -X PATCH "repos/$ORG_NAME/$REPO_NAME" \
            -f allow_squash_merge=false \
            -f allow_merge_commit=false \
            -f allow_rebase_merge=true \
            -f delete_branch_on_merge=true \
            -f allow_auto_merge=true \
            -f has_issues=true \
            -f has_projects=true \
            -f has_wiki=false \
            -f has_discussions=true
    
    topics=("palestine" "federation" "activitypub" "matrix" "e2ee" "censorship-resistant" "human-rights" "opensource" "agpl")
    run_or_dryrun "Repo topics" \
        gh api -X PUT "repos/$ORG_NAME/$REPO_NAME/topics" -f names="${topics[@]}"
    
    log_success "Repo ayarları yapılandırıldı"
fi

# ---------------------------------------------------------
# 8. BRANCH PROTECTION
# ---------------------------------------------------------
if [[ "$SKIP_GITHUB_CREATE" != true ]]; then
    log_step "8/12 — Branch protection kuralları..."
    
    # Main branch
    main_protection=$(cat <<'EOF'
{
  "required_status_checks": {
    "strict": true,
    "contexts": ["lint","test","typecheck","secret-scan","security-audit","container-scan","codeql"]
  },
  "enforce_admins": true,
  "required_pull_request_reviews": {
    "required_approving_review_count": 1,
    "dismiss_stale_reviews": true,
    "require_code_owner_reviews": true
  },
  "restrictions": {"users": [], "teams": ["core-team"]},
  "allow_force_pushes": false,
  "allow_deletions": false,
  "required_linear_history": true
}
EOF
)
    
    run_or_dryrun "Main branch protection" \
        gh api -X PUT "repos/$ORG_NAME/$REPO_NAME/branches/main/protection" --input - <<< "$main_protection"
    
    # Develop branch
    develop_protection=$(cat <<'EOF'
{
  "required_status_checks": {
    "strict": true,
    "contexts": ["lint","test","typecheck"]
  },
  "required_pull_request_reviews": {
    "required_approving_review_count": 1
  },
  "allow_force_pushes": false,
  "allow_deletions": false
}
EOF
)
    
    run_or_dryrun "Develop branch protection" \
        gh api -X PUT "repos/$ORG_NAME/$REPO_NAME/branches/develop/protection" --input - <<< "$develop_protection"
    
    log_success "Branch protection kuralları uygulandı"
fi

# ---------------------------------------------------------
# 9. SECRETS & VARIABLES
# ---------------------------------------------------------
if [[ "$SKIP_GITHUB_CREATE" != true ]]; then
    log_step "9/12 — Secrets ve Variables..."
    
    # Variables
    variables=(
        "DOCKER_REGISTRY=ghcr.io"
        "NODE_VERSION=20"
        "GO_VERSION=1.22"
        "RUST_VERSION=1.79"
    )
    
    for v in "${variables[@]}"; do
        name="${v%%=*}"
        value="${v#*=}"
        run_or_dryrun "Variable: $name=$value" \
            gh variable set "$name" --body "$value" --repo "$ORG_NAME/$REPO_NAME"
    done
    
    # Secrets (interactive)
    secrets=(
        "DOCKER_HUB_TOKEN:Docker Hub access token"
        "NPM_TOKEN:npm publish token"
        "SONAR_TOKEN:SonarCloud token (opsiyonel)"
        "SLACK_WEBHOOK:Slack webhook URL (opsiyonel)"
        "STAGING_HOST:Staging sunucu hostname/IP"
        "STAGING_USER:Staging SSH user"
        "STAGING_SSH_KEY:Staging SSH private key (cat ~/.ssh/id_ed25519)"
    )
    
    for s in "${secrets[@]}"; do
        name="${s%%:*}"
        prompt="${s#*:}"
        
        existing=$(gh secret list --repo "$ORG_NAME/$REPO_NAME" --json name --jq ".[] | select(.name==\"$name\")" 2>/dev/null || true)
        if [[ -z "$existing" ]]; then
            if [[ "$DRY_RUN" != true ]]; then
                read -p "   🔐 Secret: $name — $prompt (boş bırakırsan atlanır): " val
                if [[ -n "$val" ]]; then
                    gh secret set "$name" --body "$val" --repo "$ORG_NAME/$REPO_NAME"
                fi
            else
                log_dryrun "Secret ayarlanacak: $name"
            fi
        else
            log_info "Secret zaten var: $name"
        fi
    done
    
    log_success "Secrets ve Variables yapılandırıldı"
fi

# ---------------------------------------------------------
# 10. ENVIRONMENTS
# ---------------------------------------------------------
if [[ "$SKIP_GITHUB_CREATE" != true ]]; then
    log_step "10/12 — Deployment Environments..."
    
    environments=(
        "staging:0:false"
        "production-tr:5:true"
        "production-de:5:true"
        "production-global:5:true"
    )
    
    for env_spec in "${environments[@]}"; do
        IFS=':' read -r name wait_timer protected <<< "$env_spec"
        
        run_or_dryrun "Environment: $name" \
            gh api -X PUT "repos/$ORG_NAME/$REPO_NAME/environments/$name" \
                -f wait_timer="$wait_timer" \
                -f reviewers='[]' \
                -f deployment_branch_policy="{\"protected_branches\":$protected,\"custom_branch_policies\":true}"
    done
    
    log_success "Environments yapılandırıldı"
fi

# ---------------------------------------------------------
# 11. TEAMS & İLK RELEASE
# ---------------------------------------------------------
if [[ "$SKIP_GITHUB_CREATE" != true ]]; then
    log_step "11/12 — Teams ve ilk release..."
    
    teams=(
        "core-team:closed:admin"
        "contributors:closed:write"
        "security-team:secret:admin"
        "instance-operators-tr:closed:write"
        "instance-operators-de:closed:write"
    )
    
    for team_spec in "${teams[@]}"; do
        IFS=':' read -r name privacy permission <<< "$team_spec"
        
        if ! gh api "orgs/$ORG_NAME/teams" -q ".[] | select(.slug==\"$name\")" >/dev/null 2>&1; then
            run_or_dryrun "Team: $name" \
                gh api -X POST "orgs/$ORG_NAME/teams" -f name="$name" -f privacy="$privacy" -f permission="$permission"
        fi
    done
    
    # Draft Release
    if [[ "$DRY_RUN" != true ]]; then
        cat > RELEASE_NOTES_v0.1.0.md <<'EOF'
# Gaza Action Platform v0.1.0 — Foundation Release

## 🎯 Bu Sürüm Nedir?
Platformun **mimari temelleri**: federasyon, şifreleme, çok dilli altyapı, güvenlik. Henüz kullanıcıya görünen özellikler yok — geliştiriciler için temel.

## ✅ Dahil Edilenler

### Mimari Kararlar (ADR)
- **ADR 0001**: ActivityPub federasyonu (instance sovereignty, fediverse interop)
- **ADR 0002**: Matrix E2EE koordinasyonu (Spaces, Threads, bots, widget)
- **ADR 0003**: Hibrit çeviri (Bergamot client + LibreTranslate server + Human)

### Altyapı
- Monorepo: pnpm workspaces (apps + packages)
- Docker Compose: Postgres, Redis, Synapse, Element, LibreTranslate
- Kubernetes: Kustomize overlays (staging, prod-tr, prod-de, prod-global)
- Ansible: Instance deployment playbooks

### Güvenlik
- AGPL-3.0 lisansı (federasyon garantisi)
- E2EE (Matrix Olm/Megolm)
- HTTP Signatures + Key rotation (ActivityPub)
- Bug bounty programı ($50-$20k)
- CI/CD: SAST, SCA, Container scan, Secret scan, IaC scan

### Geliştirici Deneyimi
- `make dev` — tek komutla full stack
- Hot reload (Next.js + Go air)
- RTL-aware UI components (Radix + Tailwind)
- 40+ dil desteği (CLDR plural, ICU MessageFormat)
- Comprehensive docs (ADR, setup, governance)

## 🚀 Sonraki Adımlar (v0.2.0)
- Core API: Actor CRUD, HTTP Signature verification, Inbox/Outbox
- Frontend: Matrix SSO auth, Campaign/Petition UI
- Federation: Create→Announce flow, Allowlist management
- Matrix bots: Space provisioning, Translation, Alerts

## ⚠️ Bilinen Eksikler
- Henüz hiçbir API endpoint çalışmıyor
- Veritabanı migration'ları placeholder
- Matrix bot'lar skeleton
- Mobile app placeholder

## 🔗 Linkler
- Docs: https://docs.gaza-action.global (henüz deploy edilmedi)
- Matrix: #gaza-action:matrix.org
- Security: security@gaza-action.global
EOF

        gh release create v0.1.0 --draft --title "v0.1.0 — Foundation Release" --notes-file RELEASE_NOTES_v0.1.0.md
        rm RELEASE_NOTES_v0.1.0.md
    else
        log_dryrun "Draft release oluşturulacak: v0.1.0"
    fi
    
    log_success "Teams ve draft release hazır"
fi

# ---------------------------------------------------------
# SON
# ---------------------------------------------------------
echo -e "\n${GREEN}╔══════════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║  🎉 TAMAMLANDI — Gaza Action Platform GitHub'a Hazır!       ║${NC}"
echo -e "${GREEN}╚══════════════════════════════════════════════════════════════╝${NC}"

echo -e "\n${CYAN}📋 Özet:${NC}"
echo -e "   • Git repo: ✅ Initialized, signed commit + tag v0.1.0"
if [[ "$SKIP_SECURITY_SCAN" != true ]]; then echo -e "   • Güvenlik tarama: ✅ gitleaks + trufflehog clean"; fi
if [[ "$SKIP_GITHUB_CREATE" != true ]]; then
    echo -e "   • GitHub: https://github.com/$ORG_NAME/$REPO_NAME"
    echo -e "   • Branch protection: ✅ main (strict) + develop (relaxed)"
    echo -e "   • Secrets/Variables: ✅ Configured (bazıları manuel girilmeli)"
    echo -e "   • Environments: ✅ staging + 3 production"
    echo -e "   • Teams: ✅ core-team, contributors, security-team, instance-operators"
    echo -e "   • Draft Release: ✅ v0.1.0 (Foundation)"
fi

echo -e "\n${CYAN}🔗 Sonraki adımlar:${NC}"
echo -e "   1. GitHub'a girin: https://github.com/$ORG_NAME/$REPO_NAME"
echo -e "   2. Settings → Secrets → Eksik secret'ları girin (STAGING_* vb.)"
echo -e "   3. Settings → Environments → production-* → Reviewers ekleyin (team ID)"
echo -e "   4. Actions → Enable workflows → CodeQL → Run workflow"
echo -e "   5. Branch protection test: PR açın → CI bekleyin → Rebase merge"
echo -e "   6. Public yapmadan önce: Pen-test, legal review, incident response drill"

if [[ "$DRY_RUN" == true ]]; then
    echo -e "\n${MAGENTA}🔍 DRY-RUN tamamlandı. Gerçek çalıştırmak için --dry-run olmadan tekrar çalıştırın.${NC}"
fi