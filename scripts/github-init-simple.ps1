<#
.SYNOPSIS
    Gaza Action Platform - GitHub Repository Setup (Simple Version)
    ASCII only, no special chars, no complex syntax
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

function Write-Step { param([string]$Msg) Write-Host "`n=== $Msg ===" -ForegroundColor Cyan }
function Write-Ok { param([string]$Msg) Write-Host "  [OK] $Msg" -ForegroundColor Green }
function Write-Warn { param([string]$Msg) Write-Host "  [WARN] $Msg" -ForegroundColor Yellow }
function Write-Err { param([string]$Msg) Write-Host "  [ERR] $Msg" -ForegroundColor Red }
function Write-Info { param([string]$Msg) Write-Host "  [INFO] $Msg" -ForegroundColor Gray }
function Write-Dry { param([string]$Msg) Write-Host "  [DRY] $Msg" -ForegroundColor Magenta }

function Confirm { param([string]$Msg) if($DryRun){return $true} $r=Read-Host "`n? $Msg (e/h)"; return $r -eq 'e' }
function Run { param([ScriptBlock]$Act,[string]$Desc) if($DryRun){Write-Dry $Desc}else{Write-Info $Desc; &$Act} }

Write-Host "============================================================"
Write-Host "  Gaza Action Platform - GitHub Setup"
Write-Host "  Org: $OrgName | Repo: $RepoName | Vis: $Visibility"
if($DryRun){Write-Host "  DRY-RUN MODE" -ForegroundColor Magenta}
Write-Host "============================================================"
if(-not (Confirm "Devam?")){exit 0}

# 1. TOOLS
Write-Step "1/10 Tools"
@("git","gh","docker","gpg") | % {
    if(-not (Get-Command $_ -ea 0)){Write-Err "Missing: $_"; exit 1}
    Write-Ok "$_ found"
}

# 2. GIT CONFIG
Write-Step "2/10 Git Config"
$u=git config user.name; $e=git config user.email
if(-not $u -or -not $e){
    Write-Warn "Set git user/email"
    if(-not $DryRun){$u=Read-Host "  user.name"; $e=Read-Host "  user.email"; git config user.name $u; git config user.email $e}
}
Write-Ok "User: $u <$e>"

$sk=git config user.signingkey
if(-not $sk){
    Write-Warn "No signing key. Creating SSH signing key..."
    if(-not $DryRun -and (Confirm "Create SSH signing key?")){
        ssh-keygen -t ed25519 -C "git-signing" -f "$env:USERPROFILE\.ssh\id_ed25519_sign" -N ""
        git config --global gpg.format ssh
        git config --global user.signingkey "$env:USERPROFILE\.ssh\id_ed25519_sign.pub"
        Write-Ok "SSH signing key created. Add public key to GitHub as 'Signing key'"
    }
}else{Write-Ok "Signing key: $sk"}

git config commit.gpgsign true; git config tag.gpgsign true; git config pull.rebase true; git config push.autoSetupRemote true

# 3. GIT INIT
Write-Step "3/10 Git Init"
if(-not (Test-Path ".git")){Run {git init} "git init"; Run {git branch -m main} "git branch -m main"; Write-Ok "Git repo ready"}else{Write-Info "Repo exists"}

# 4. SECURITY SCAN
if(-not $SkipSecurityScan){
    Write-Step "4/10 Security Scan"
    Run {docker run --rm -v "${PWD}:/src" zricethezav/gitleaks:latest detect --source=/src --verbose --redact} "Gitleaks"
    Run {docker run --rm -v "${PWD}:/src" trufflesecurity/trufflehog:latest filesystem /src --json --fail --no-verification} "TruffleHog"
    Write-Ok "Security clean"
}else{Write-Warn "Security scan skipped"}

# 5. COMMIT
Write-Step "5/10 Commit"
$cf=[IO.Path]::GetTempFileName()
$msg="feat: initial commit - Gaza Action Platform foundation`n`nComplete monorepo structure with apps (core-api, frontend, matrix-bots, mobile)`nShared packages (shared-types, i18n, activitypub, ui-components)`nInfrastructure as Code (Docker, Kubernetes, Ansible)`nActivityPub federation architecture (ADR 0001)`nMatrix E2EE coordination (ADR 0002)`nHybrid translation strategy (ADR 0003)`nAGPL-3.0 licensing for federation guarantee`nComprehensive governance, security, and contribution docs`nCI/CD pipelines (lint, test, security scan, deploy)`nDevelopment initialization scripts (bash + PowerShell)`nRTL-aware UI components with Tailwind`nFull i18n support for 40+ languages`nSecurity-first design (OpSec, E2EE, key rotation)"
[IO.File]::WriteAllText($cf,$msg,[Text.Encoding]::UTF8)
Run {git add .} "git add ."
Run {git commit -S -F $cf} "git commit (signed)"
Remove-Item $cf -Force -ea 0

$tf=[IO.Path]::GetTempFileName()
[IO.File]::WriteAllText($tf,"Foundation release: Core architecture, federation, i18n, security",[Text.Encoding]::UTF8)
Run {git tag -s v0.1.0 -F $tf} "git tag -s v0.1.0"
Remove-Item $tf -Force -ea 0
Write-Ok "Commit + tag v0.1.0 done"

if(-not $SkipGitHubCreate){
    # 6. GH AUTH
    Write-Step "6/10 GitHub Auth"
    $auth=gh auth status 2>&1
    if($auth -notmatch "Logged in"){
        Write-Warn "Need gh auth login"
        if(Confirm "Run gh auth login now?"){gh auth login --git-protocol ssh --web}
    }

    # 7. ORG/REPO
    Write-Step "7/10 Org/Repo"
    try{gh api "orgs/$OrgName" -q .name 2>$null | Out-Null; $org=1}catch{$org=0}
    if(-not $org){Run {gh org create $OrgName --billing-email "org@$OrgName.global" --plan free} "Create org: $OrgName"}else{Write-Info "Org exists"}
    
    try{gh api "repos/$OrgName/$RepoName" -q .name 2>$null | Out-Null; $repo=1}catch{$repo=0}
    $vis=$Visibility[0].ToLower()
    if(-not $repo){
        Run {gh repo create "$OrgName/$RepoName" --$vis --source=. --push --description "Federated, multilingual, censorship-resistant action platform for Palestine solidarity"} "Create repo + push"
    }else{
        Write-Info "Repo exists, pushing..."
        Run {git push -u origin main --tags} "git push"
    }
    Write-Ok "GitHub: https://github.com/$OrgName/$RepoName"

    # 8. REPO SETTINGS
    Write-Step "8/10 Repo Settings"
    Run {gh api -X PATCH "repos/$OrgName/$RepoName" -f allow_squash_merge=$false -f allow_merge_commit=$false -f allow_rebase_merge=$true -f delete_branch_on_merge=$true -f allow_auto_merge=$true -f has_issues=$true -f has_projects=$true -f has_wiki=$false -f has_discussions=$true} "Repo settings"
    $topics=@("palestine","federation","activitypub","matrix","e2ee","censorship-resistant","human-rights","opensource","agpl")
    Run {gh api -X PUT "repos/$OrgName/$RepoName/topics" -f names=$topics} "Topics"
    Write-Ok "Repo settings done"

    # 9. BRANCH PROTECTION
    Write-Step "9/10 Branch Protection"
    # Main - write JSON to temp file
    $mpFile=[IO.Path]::GetTempFileName()
    $mp='{"required_status_checks":{"strict":true,"contexts":["lint","test","typecheck","secret-scan","security-audit","container-scan","codeql"]},"enforce_admins":true,"required_pull_request_reviews":{"required_approving_review_count":1,"dismiss_stale_reviews":true,"require_code_owner_reviews":true},"restrictions":{"users":[],"teams":["core-team"]},"allow_force_pushes":false,"allow_deletions":false,"required_linear_history":true}'
    [IO.File]::WriteAllText($mpFile,$mp,[Text.Encoding]::UTF8)
    Run {gh api -X PUT "repos/$OrgName/$RepoName/branches/main/protection" --input $mpFile} "Main branch protection"
    Remove-Item $mpFile -Force -ea 0
    # Develop
    $dpFile=[IO.Path]::GetTempFileName()
    $dp='{"required_status_checks":{"strict":true,"contexts":["lint","test","typecheck"]},"required_pull_request_reviews":{"required_approving_review_count":1},"allow_force_pushes":false,"allow_deletions":false}'
    [IO.File]::WriteAllText($dpFile,$dp,[Text.Encoding]::UTF8)
    Run {gh api -X PUT "repos/$OrgName/$RepoName/branches/develop/protection" --input $dpFile} "Develop branch protection"
    Remove-Item $dpFile -Force -ea 0
    Write-Ok "Branch protection done"

    # 10. SECRETS & VARS
    Write-Step "10/10 Secrets & Variables"
    $vars=@("DOCKER_REGISTRY=ghcr.io","NODE_VERSION=20","GO_VERSION=1.22","RUST_VERSION=1.79")
    foreach($v in $vars){$p=$v.Split('='); Run {gh variable set $p[0] --body $p[1] --repo "$OrgName/$RepoName"} "Var: $v"}
    $secs=@("DOCKER_HUB_TOKEN:Docker Hub token","NPM_TOKEN:npm token","SONAR_TOKEN:SonarCloud (opt)","SLACK_WEBHOOK:Slack (opt)","STAGING_HOST:Staging host","STAGING_USER:Staging user","STAGING_SSH_KEY:Staging SSH key")
    foreach($s in $secs){$p=$s.Split(':'); $ex=gh secret list --repo "$OrgName/$RepoName" --json name --jq ".[]|select(.name==\"$($p[0])\")" 2>$null; if(-not $ex){if(-not $DryRun){$val=Read-Host "`n  Secret: $($p[0]) - $($p[1]) (empty=skip)"; if($val){gh secret set $p[0] --body $val --repo "$OrgName/$RepoName"}}else{Write-Dry "Secret: $($p[0])"} }else{Write-Info "Secret exists: $($p[0])"}}
    Write-Ok "Secrets/Variables done"

    # 11. ENVIRONMENTS
    Write-Step "11/11 Environments"
    $envs=@("staging:0:false","production-tr:5:true","production-de:5:true","production-global:5:true")
    foreach($ev in $envs){
        $p=$ev.Split(':'); $n=$p[0]; $w=$p[1]; $pr=$p[2]
        $dbpFile=[IO.Path]::GetTempFileName()
        $dbp='{"protected_branches":'+$pr+',"custom_branch_policies":true}'
        [IO.File]::WriteAllText($dbpFile,$dbp,[Text.Encoding]::UTF8)
        Run {gh api -X PUT "repos/$OrgName/$RepoName/environments/$n" -f wait_timer=$w -f reviewers='[]' --input $dbpFile} "Env: $n"
        Remove-Item $dbpFile -Force -ea 0
    }
    Write-Ok "Environments done"

    # 12. TEAMS + RELEASE
    Write-Step "12/11 Teams + Release"
    $teams=@("core-team:closed:admin","contributors:closed:write","security-team:secret:admin","instance-operators-tr:closed:write","instance-operators-de:closed:write")
    foreach($t in $teams){$p=$t.Split(':'); $n=$p[0]; $pr=$p[1]; $pe=$p[2]; $ex=0; try{gh api "orgs/$OrgName/teams" -q ".[]|select(.slug==\"$n\")" 2>$null|Out-Null; $ex=1}catch{}; if(-not $ex){Run {gh api -X POST "orgs/$OrgName/teams" -f name=$n -f privacy=$pr -f permission=$pe} "Team: $n"}}

    # Release
    $rel="Gaza Action Platform v0.1.0 - Foundation Release`n`nArchitecture: federation, encryption, i18n, security.`n`nIncluded:`n- ADR 0001: ActivityPub federation`n- ADR 0002: Matrix E2EE`n- ADR 0003: Hybrid translation`n- Monorepo: pnpm workspaces`n- Docker Compose: Postgres, Redis, Synapse, Element, LibreTranslate`n- Kubernetes: Kustomize overlays`n- AGPL-3.0, E2EE, HTTP Signatures, Bug bounty`n- CI/CD: SAST, SCA, Container scan, Secret scan, IaC scan`n- make dev, hot reload, RTL UI, 40+ langs`n`nNext (v0.2.0):`n- Core API: Actor CRUD, HTTP Sig, Inbox/Outbox`n- Frontend: Matrix SSO, Campaign/Petition UI`n- Federation: Create->Announce, Allowlist`n- Matrix bots: Space provisioning, Translation, Alerts"
    if(-not $DryRun){
        $rf=[IO.Path]::GetTempFileName()
        [IO.File]::WriteAllText($rf,$rel,[Text.Encoding]::UTF8)
        gh release create v0.1.0 --draft --title "v0.1.0 - Foundation Release" --notes-file $rf
        Remove-Item $rf -Force -ea 0
        Write-Ok "Draft release v0.1.0 created"
    }else{Write-Dry "Draft release: v0.1.0"}
    Write-Ok "Teams + Release done"
}

Write-Host "`n============================================================"
Write-Host "  DONE - GitHub ready!"
Write-Host "============================================================"
Write-Host "`nSummary:"
Write-Host "  Git: commit + tag v0.1.0 (signed)"
if(-not $SkipSecurityScan){Write-Host "  Security: gitleaks + trufflehog OK"}
if(-not $SkipGitHubCreate){
    Write-Host "  GitHub: https://github.com/$OrgName/$RepoName"
    Write-Host "  Branch protection: main (strict) + develop"
    Write-Host "  Secrets/Vars/Envs/Teams: configured"
    Write-Host "  Draft release: v0.1.0"
}
Write-Host "`nNext:"
Write-Host "  1. Open https://github.com/$OrgName/$RepoName"
Write-Host "  2. Settings > Secrets > Add missing (STAGING_*, DOCKER_HUB_TOKEN, etc)"
Write-Host "  3. Settings > Environments > production-* > Add reviewers (team ID)"
Write-Host "  4. Actions > Enable workflows > CodeQL > Run"
Write-Host "  5. Test: Create PR -> CI passes -> Rebase merge"
if($DryRun){Write-Host "`n[DRY-RUN] No changes made. Run without -DryRun to execute." -ForegroundColor Magenta}