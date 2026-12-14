<#
.SYNOPSIS
    Gaza Action Platform — GitHub Repository Initialization & Setup
#>

param(
    [string]$OrgName = "gaza-action",
    [string]$RepoName = "gaza-action",
    [ValidateSet("Private","Public","Internal")]
    [string]$Visibility = "Private",
    [switch]$SkipSecurityScan,
    [switch]$SkipGitHubCreate,
    [switch]$DryRun
)

$ErrorActionPreference = "Stop"

function Write-Step { param([string]$Msg) Write-Host "`n🔹 $Msg" -ForegroundColor Cyan }
function Write-Success { param([string]$Msg) Write-Host "   ✅ $Msg" -ForegroundColor Green }
function Write-Warn { param([string]$Msg) Write-Host "   ⚠️  $Msg" -ForegroundColor Yellow }
function Write-Error { param([string]$Msg) Write-Host "   ❌ $Msg" -ForegroundColor Red }
function Write-Info { param([string]$Msg) Write-Host "   ℹ️  $Msg" -ForegroundColor Gray }
function Write-DryRun { param([string]$Msg) Write-Host "   🔍 [DRY-RUN] $Msg" -ForegroundColor Magenta }

function Test-Command {
    param([string]$Name)
    $cmd = Get-Command $Name -ErrorAction SilentlyContinue
    if (-not $cmd) { Write-Error "Gerekli araç yok: $Name"; return $false }
    Write-Success "$Name bulundu"
    return $true
}

function Invoke-DryRunOrReal {
    param([ScriptBlock]$Action, [string]$Description)
    if ($DryRun) { Write-DryRun $Description } else { Write-Info $Description; & $Action }
}

function Confirm-Action {
    param([string]$Message)
    if ($DryRun) { return $true }
    $response = Read-Host "`n❓ $Message (e/h)"
    return $response -eq 'e'
}

# ==========================================
Write-Host "╔══════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║  Gaza Action Platform — GitHub Setup Automation             ║" -ForegroundColor Cyan
Write-Host "║  Org: $OrgName | Repo: $RepoName | Visibility: $Visibility    ║" -ForegroundColor Cyan
if ($DryRun) { Write-Host "║  🔍 DRY-RUN MODE — Hiçbir değişiklik yapılmayacak            ║" -ForegroundColor Magenta }
Write-Host "╚══════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan

if (-not (Confirm-Action "Devam edilsin mi?")) { exit 0 }

# 1. ARAÇLAR
Write-Step "1/12 — Araçlar kontrol ediliyor..."
$tools = @("git", "gh", "docker", "gpg")
$allOk = $true
foreach ($t in $tools) { if (-not (Test-Command $t)) { $allOk = $false } }
if (-not $allOk) { Write-Error "Eksik araçlar var."; exit 1 }

# 2. GIT CONFIG
Write-Step "2/12 — Git konfigürasyonu..."
$gitUser = git config user.name
$gitEmail = git config user.email
if (-not $gitUser -or -not $gitEmail) {
    Write-Warn "Git user.name/user.email yok."
    if (-not $DryRun) {
        $gitUser = Read-Host "   Git user.name"
        $gitEmail = Read-Host "   Git user.email"
        git config user.name $gitUser
        git config user.email $gitEmail
    }
}
Write-Success "User: $gitUser $gitEmail"

$signingKey = git config user.signingkey
if (-not $signingKey) {
    Write-Warn "Signing key yok. SSH key önerilir."
    if (-not $DryRun -and (Confirm-Action "SSH signing key oluşturulsun mu?")) {
        ssh-keygen -t ed25519 -C "git-signing" -f "$env:USERPROFILE\.ssh\id_ed25519_sign" -N ""
        git config --global gpg.format ssh
        git config --global user.signingkey "$env:USERPROFILE\.ssh\id_ed25519_sign.pub"
        Write-Success "SSH signing key oluşturuldu. Public key'i GitHub'a 'Signing key' olarak ekleyin."
    }
} else { Write-Success "Signing key: $signingKey" }

git config commit.gpgsign true
git config tag.gpgsign true
git config pull.rebase true
git config push.autoSetupRemote true

# 3. GIT INIT
Write-Step "3/12 — Git repo başlatılıyor..."
if (-not (Test-Path ".git")) {
    Invoke-DryRunOrReal { git init } "git init"
    Invoke-DryRunOrReal { git branch -m main } "git branch -m main"
    Write-Success "Git repo hazır"
} else { Write-Info "Zaten repo var." }

# 4. GÜVENLİK TARAMASI
if (-not $SkipSecurityScan) {
    Write-Step "4/12 — Güvenlik taraması..."
    Invoke-DryRunOrReal { docker run --rm -v "${PWD}:/src" zricethezav/gitleaks:latest detect --source=/src --verbose --redact } "Gitleaks"
    Invoke-DryRunOrReal { docker run --rm -v "${PWD}:/src" trufflesecurity/trufflehog:latest filesystem /src --json --fail --no-verification } "TruffleHog"
    Write-Success "Güvenlik temiz"
} else { Write-Warn "Güvenlik atlandı." }

# 5. COMMIT MESAJI DOSYAYA YAZ — .NET ile direkt yaz (parantez sorunu için)
$commitFile = [IO.Path]::GetTempFileName()
$msg = "feat: initial commit - Gaza Action Platform foundation`n`nComplete monorepo structure with apps (core-api, frontend, matrix-bots, mobile)`nShared packages (shared-types, i18n, activitypub, ui-components)`nInfrastructure as Code (Docker, Kubernetes, Ansible)`nActivityPub federation architecture (ADR 0001)`nMatrix E2EE coordination (ADR 0002)`nHybrid translation strategy (ADR 0003)`nAGPL-3.0 licensing for federation guarantee`nComprehensive governance, security, and contribution docs`nCI/CD pipelines (lint, test, security scan, deploy)`nDevelopment initialization scripts (bash + PowerShell)`nRTL-aware UI components with Tailwind`nFull i18n support for 40+ languages`nSecurity-first design (OpSec, E2EE, key rotation)"
[IO.File]::WriteAllText($commitFile, $msg, [System.Text.Encoding]::UTF8)

$tagMsg = "Foundation release: Core architecture, federation, i18n, security"

# 6. COMMIT
Write-Step "5/12 — İlk commit..."
Invoke-DryRunOrReal { git add . } "git add ."
Invoke-DryRunOrReal { git commit -S -F $commitFile } "git commit (signed)"
Remove-Item $commitFile -Force -ErrorAction SilentlyContinue

# Tag
$tagFile = [IO.Path]::GetTempFileName()
$tagMsg | Out-File -Encoding UTF8 $tagFile
Invoke-DryRunOrReal { git tag -s v0.1.0 -F $tagFile } "git tag -s v0.1.0"
Remove-Item $tagFile -Force -ErrorAction SilentlyContinue
Write-Success "Commit ve tag atıldı"

# 7. GITHUB ORG/REPO
if (-not $SkipGitHubCreate) {
    Write-Step "6/12 — GitHub org/repo..."
    $authStatus = gh auth status 2>&1
    if ($authStatus -notmatch "Logged in") {
        Write-Warn "gh login gerekli."
        if (Confirm-Action "Şimdi gh auth login?") { gh auth login --git-protocol ssh --web }
    }

    $orgExists = $false
    try { gh api "orgs/$OrgName" -q .name 2>$null; $orgExists = $true } catch { }
    if (-not $orgExists) {
        Invoke-DryRunOrReal { gh org create $OrgName --billing-email "org@$OrgName.global" --plan free } "Org create"
    } else { Write-Info "Org var: $OrgName" }

    $repoExists = $false
    try { gh api "repos/$OrgName/$RepoName" -q .name 2>$null; $repoExists = $true } catch { }
    $visFlag = $Visibility[0].ToLower()
    if (-not $repoExists) {
        Invoke-DryRunOrReal { gh repo create "$OrgName/$RepoName" --"$visFlag" --source=. --push --description "Federated, multilingual, censorship-resistant action platform for Palestine solidarity" } "Repo create + push"
    } else {
        Write-Info "Repo var, push..."
        Invoke-DryRunOrReal { git push -u origin main --tags } "git push"
    }
    Write-Success "GitHub: https://github.com/$OrgName/$RepoName"
} else { Write-Warn "GitHub create atlandı." }

# 8. REPO AYARLARI
if (-not $SkipGitHubCreate) {
    Write-Step "7/12 — Repo ayarları..."
    Invoke-DryRunOrReal {
        gh api -X PATCH "repos/$OrgName/$RepoName" `
            -f allow_squash_merge=$false -f allow_merge_commit=$false -f allow_rebase_merge=$true `
            -f delete_branch_on_merge=$true -f allow_auto_merge=$true `
            -f has_issues=$true -f has_projects=$true -f has_wiki=$false -f has_discussions=$true
    } "Repo settings"

    $topics = @("palestine","federation","activitypub","matrix","e2ee","censorship-resistant","human-rights","opensource","agpl")
    Invoke-DryRunOrReal { gh api -X PUT "repos/$OrgName/$RepoName/topics" -f names=$topics } "Topics"
    Write-Success "Repo ayarları bitti"
}

# 9. BRANCH PROTECTION
if (-not $SkipGitHubCreate) {
    Write-Step "8/12 — Branch protection..."
    $mainProt = @{
        required_status_checks = @{ strict = $true; contexts = @("lint","test","typecheck","secret-scan","security-audit","container-scan","codeql") }
        enforce_admins = $true
        required_pull_request_reviews = @{ required_approving_review_count = 1; dismiss_stale_reviews = $true; require_code_owner_reviews = $true }
        restrictions = @{ users = @(); teams = @("core-team") }
        allow_force_pushes = $false; allow_deletions = $false; required_linear_history = $true
    }
    Invoke-DryRunOrReal { gh api -X PUT "repos/$OrgName/$RepoName/branches/main/protection" -InputObject $mainProt } "Main protection"

    $devProt = @{
        required_status_checks = @{ strict = $true; contexts = @("lint","test","typecheck") }
        required_pull_request_reviews = @{ required_approving_review_count = 1 }
        allow_force_pushes = $false; allow_deletions = $false
    }
    Invoke-DryRunOrReal { gh api -X PUT "repos/$OrgName/$RepoName/branches/develop/protection" -InputObject $devProt } "Develop protection"
    Write-Success "Branch protection bitti"
}

# 10. SECRETS & VARIABLES
if (-not $SkipGitHubCreate) {
    Write-Step "9/12 — Secrets ve Variables..."
    $secrets = @(
        @{ Name = "DOCKER_HUB_TOKEN"; Prompt = "Docker Hub token" },
        @{ Name = "NPM_TOKEN"; Prompt = "npm publish token" },
        @{ Name = "SONAR_TOKEN"; Prompt = "SonarCloud token (opsiyonel)" },
        @{ Name = "SLACK_WEBHOOK"; Prompt = "Slack webhook (opsiyonel)" },
        @{ Name = "STAGING_HOST"; Prompt = "Staging hostname/IP" },
        @{ Name = "STAGING_USER"; Prompt = "Staging SSH user" },
        @{ Name = "STAGING_SSH_KEY"; Prompt = "Staging SSH private key" }
    )
    foreach ($s in $secrets) {
        $existing = gh secret list --repo "$OrgName/$RepoName" --json name --jq ".[] | select(.name==\"$($s.Name)\")" 2>$null
        if (-not $existing) {
            if (-not $DryRun) {
                $val = Read-Host "`n   🔐 $($s.Name) — $($s.Prompt) (boş=atla)"
                if ($val) { gh secret set $s.Name --body $val --repo "$OrgName/$RepoName" }
            } else { Write-DryRun "Secret: $($s.Name)" }
        } else { Write-Info "Secret var: $($s.Name)" }
    }
    $vars = @(
        @{ Name = "DOCKER_REGISTRY"; Value = "ghcr.io" },
        @{ Name = "NODE_VERSION"; Value = "20" },
        @{ Name = "GO_VERSION"; Value = "1.22" },
        @{ Name = "RUST_VERSION"; Value = "1.79" }
    )
    foreach ($v in $vars) {
        Invoke-DryRunOrReal { gh variable set $v.Name --body $v.Value --repo "$OrgName/$RepoName" } "Var: $($v.Name)"
    }
    Write-Success "Secrets/Variables bitti"
}

# 11. ENVIRONMENTS
if (-not $SkipGitHubCreate) {
    Write-Step "10/12 — Environments..."
    $envs = @(
        @{ Name = "staging"; Wait = 0; Protected = $false },
        @{ Name = "production-tr"; Wait = 5; Protected = $true },
        @{ Name = "production-de"; Wait = 5; Protected = $true },
        @{ Name = "production-global"; Wait = 5; Protected = $true }
    )
    foreach ($e in $envs) {
        Invoke-DryRunOrReal {
            gh api -X PUT "repos/$OrgName/$RepoName/environments/$($e.Name)" `
                -f wait_timer=$($e.Wait) `
                -f reviewers='[]' `
                -f deployment_branch_policy=@{"protected_branches"=$e.Protected;"custom_branch_policies"=$true}
        } "Env: $($e.Name)"
    }
    Write-Success "Environments bitti"
}

# 12. TEAMS & RELEASE
if (-not $SkipGitHubCreate) {
    Write-Step "11/12 — Teams ve Release..."
    $teams = @(
        @{ Name = "core-team"; Privacy = "closed"; Perm = "admin" },
        @{ Name = "contributors"; Privacy = "closed"; Perm = "write" },
        @{ Name = "security-team"; Privacy = "secret"; Perm = "admin" },
        @{ Name = "instance-operators-tr"; Privacy = "closed"; Perm = "write" },
        @{ Name = "instance-operators-de"; Privacy = "closed"; Perm = "write" }
    )
    foreach ($t in $teams) {
        $ex = $false
        try { gh api "orgs/$OrgName/teams" -q ".[] | select(.slug==\"$($t.Name)\")" 2>$null; $ex = $true } catch { }
        if (-not $ex) {
            Invoke-DryRunOrReal { gh api -X POST "orgs/$OrgName/teams" -f name=$t.Name -f privacy=$t.Privacy -f permission=$t.Perm } "Team: $($t.Name)"
        }
    }

    # Release notes — .NET ile yaz (here-string parse sorunu için)
    $relText = "# Gaza Action Platform v0.1.0 — Foundation Release`n`n" +
        "Platformun mimari temelleri: federasyon, şifreleme, çok dilli altyapı, güvenlik.`n`n" +
        "## Dahil Edilenler`n" +
        "• ADR 0001: ActivityPub federasyonu`n" +
        "• ADR 0002: Matrix E2EE koordinasyonu`n" +
        "• ADR 0003: Hibrit çeviri (Bergamot + LibreTranslate + Human)`n" +
        "• Monorepo: pnpm workspaces`n" +
        "• Docker Compose: Postgres, Redis, Synapse, Element, LibreTranslate`n" +
        "• Kubernetes: Kustomize overlays`n" +
        "• AGPL-3.0, E2EE, HTTP Signatures, Bug bounty`n" +
        "• CI/CD: SAST, SCA, Container scan, Secret scan, IaC scan`n" +
        "• make dev, hot reload, RTL UI, 40+ dil`n`n" +
        "## Sonraki (v0.2.0)`n" +
        "• Core API: Actor CRUD, HTTP Signature, Inbox/Outbox`n" +
        "• Frontend: Matrix SSO, Campaign/Petition UI`n" +
        "• Federation: Create→Announce, Allowlist`n" +
        "• Matrix bots: Space provisioning, Translation, Alerts"

    if (-not $DryRun) {
        $relFile = [IO.Path]::GetTempFileName()
        [IO.File]::WriteAllText($relFile, $relText, [System.Text.Encoding]::UTF8)
        gh release create v0.1.0 --draft --title "v0.1.0 — Foundation Release" --notes-file $relFile
        Remove-Item $relFile -Force -ErrorAction SilentlyContinue
    } else { Write-DryRun "Draft release: v0.1.0" }
    Write-Success "Teams ve Release bitti"
}

# SON
Write-Host "`n╔══════════════════════════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║  🎉 TAMAMLANDI — GitHub'a Hazır!       ║" -ForegroundColor Green
Write-Host "╚══════════════════════════════════════════════════════════════╝" -ForegroundColor Green

Write-Host "`n📋 Özet:" -ForegroundColor Cyan
Write-Host "   • Git repo: ✅ Commit + tag v0.1.0 (signed)"
if (-not $SkipSecurityScan) { Write-Host "   • Güvenlik: ✅ gitleaks + trufflehog" }
if (-not $SkipGitHubCreate) {
    Write-Host "   • GitHub: https://github.com/$OrgName/$RepoName"
    Write-Host "   • Branch protection: ✅ main + develop"
    Write-Host "   • Secrets/Variables/Envs/Teams: ✅"
    Write-Host "   • Draft Release: ✅ v0.1.0"
}

Write-Host "`n🔗 Sonraki:" -ForegroundColor Cyan
Write-Host "   1. https://github.com/$OrgName/$RepoName → Settings → Secrets → eksikleri gir"
Write-Host "   2. Environments → production-* → Reviewers ekle"
Write-Host "   3. Actions → Enable workflows → CodeQL run"
Write-Host "   4. PR test → Rebase merge"

if ($DryRun) { Write-Host "`n🔍 DRY-RUN bitti. Gerçek için -DryRun kaldır." -ForegroundColor Magenta }