# GitHub Repository Setup — Gaza Action Platform

Bu belge, yerel projeyi GitHub'a **güvenli, profesyonel, üretime hazır** bir şekilde taşımak için adım adım rehberdir.

> **Mevcut durum (Aralık 2026):** Depo yayında:
> **https://github.com/arifdogan21/gaza-action** (private)
>
> - İlk commit + `v0.1.0` etiketi atıldı, `main` dalına push edildi.
> - Topics, değişkenler (variables), ortamlar (staging / production-*) ve draft release oluşturuldu.
> - Depo şu an **kişisel hesapta** (`arifdogan21`). Daha sonra bir organizasyona (ör. `gaza-action`) taşınabilir: Settings → General → Transfer ownership.
> - **Free plan + private depo** kısıtı: branch protection kuralları ve ortam bekleme süreleri yalnızca public depo veya GitHub Pro ile kullanılabilir. Depoyu public yapmak istediğinde bunlar yeniden çalıştırılabilir.
> - `ci.yml` şu an **iskelet kontrollerini** (dosya yapısı, YAML/JSON doğrulama, secret taraması) çalıştırır. Uygulamalar tamamlanınca `.github/workflows/ci-full.yml` içindeki tam pipeline'ın tetikleyicileri açılmalıdır.
>
> Aşağıdaki adımlar sıfırdan kurulum veya başka bir bakımcı için referanstır.

---

## ✅ Ön Koşullar (Senin Makinede)

```powershell
# 1. Git kurulu mu?
git --version
# ≥ 2.40 olmalı

# 2. GitHub CLI kurulu mu?
gh --version
# ≥ 2.40 olmalı (opsiyonel ama önerilen)

# 3. SSH anahtarın GitHub'a eklendi mi?
ssh -T git@github.com
# "Hi username! You've successfully authenticated..." yazmalı
```

---

## 🚀 Kurulum Durumu

Bu depo için GitHub kurulumu **tamamlandı**. Depo yayında:

```text
https://github.com/arifdogan21/gaza-action
```

Yapılanlar: git init + ilk commit, `v0.1.0` etiketi, GitHub deposu (private), topics, Actions değişkenleri, ortamlar (staging / production-*), draft release ve yeşil CI.

> Not: Kurulumu otomatikleştiren eski `scripts/github-init.*` dosyaları, depo yayına alındığı için kaldırıldı. Aşağıdaki manuel adımlar başka bir bakımcının sıfırdan kurulum yapması veya ayarları doğrulaması için referanstır.

---

## 📋 Manuel Adım Adım (Alternatif)

### 1. Git Repo Başlat

```powershell
cd C:\Users\LENOVO\Desktop\ARDO\gaza-action

# Git init
git init
git config user.name "Senin Adın"
git config user.email "senin@email.com"
git config commit.gpgsign true  # GPG imzalı commitler için
git config tag.gpgSign true

# Main branch
git branch -m main
```

### 2. Güvenlik Tarama (Commit Öncesi)

```powershell
# Gitleaks - secret scanning
docker run --rm -v ${PWD}:/src zricethezav/gitleaks:latest detect --source=/src --verbose

# TruffleHog - daha derin tarama
docker run --rm -v ${PWD}:/src trufflesecurity/trufflehog:latest filesystem /src --json --fail

# Eğer bulursa: .gitignore'a ekle, history'den sil (BFG Repo-Cleaner kullan)
```

### 3. İlk Commit

```powershell
# .gitignore zaten var - kontrol et
git status

# Tüm dosyaları ekle
git add .

# Conventional commit
git commit -S -m "feat: initial commit - Gaza Action Platform foundation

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
- Security-first design (OpSec, E2EE, key rotation)"

# Tag for v0.1.0 (foundation release)
git tag -s v0.1.0 -m "Foundation release: Core architecture, federation, i18n, security"
```

### 4. GitHub'da Organizasyon ve Repo Oluştur

**Option A: GitHub CLI (Hızlı)**

```powershell
# Organizasyon oluştur (bir kere)
gh org create gaza-action --billing-email org@gaza-action.global --plan free

# Repo oluştur
gh repo create gaza-action/gaza-action --private --source=. --push --description "Federated, multilingual, censorship-resistant action platform for Palestine solidarity"

# Repo ayarları
gh api -X PATCH repos/gaza-action/gaza-action -f allow_squash_merge=false -f allow_merge_commit=false -f allow_rebase_merge=true -f delete_branch_on_merge=true
```

**Option B: Web UI (Manuel)**

1. https://github.com/organizations/new → `gaza-action` oluştur
2. https://github.com/new → `gaza-action/gaza-action` (Private)
3. "Initialize with README" **İŞARETLEME**
4. Push:
```powershell
git remote add origin git@github.com:gaza-action/gaza-action.git
git push -u origin main --tags
```

### 5. Branch Protection (Kritik)

```powershell
# Main branch protection
gh api -X PUT repos/gaza-action/gaza-action/branches/main/protection \
  -f required_status_checks='{"strict":true,"contexts":["lint","test","typecheck","secret-scan","security-audit","container-scan","codeql"]}' \
  -f enforce_admins=true \
  -f required_pull_request_reviews='{"required_approving_review_count":1,"dismiss_stale_reviews":true,"require_code_owner_reviews":true}' \
  -f restrictions='{"users":[],"teams":["core-team"]}' \
  -f allow_force_pushes=false \
  -f allow_deletions=false

# Develop branch protection (daha gevşek)
gh api -X PUT repos/gaza-action/gaza-action/branches/develop/protection \
  -f required_status_checks='{"strict":true,"contexts":["lint","test","typecheck"]}' \
  -f required_pull_request_reviews='{"required_approving_review_count":1}' \
  -f allow_force_pushes=false
```

### 6. Repository Secrets & Variables

```powershell
# Secrets (Settings → Secrets → Actions)
gh secret set DOCKER_HUB_TOKEN --body "xxxx" --repo gaza-action/gaza-action
gh secret set NPM_TOKEN --body "xxxx" --repo gaza-action/gaza-action
gh secret set GHCR_TOKEN --body "${GH_TOKEN}" --repo gaza-action/gaza-action
gh secret set SONAR_TOKEN --body "xxxx" --repo gaza-action/gaza-action
gh secret set SLACK_WEBHOOK --body "xxxx" --repo gaza-action/gaza-action

# Production deployment keys (her instance için ayrı)
gh secret set STAGING_HOST --body "staging.gaza-action.global" --repo gaza-action/gaza-action
gh secret set STAGING_USER --body "deploy" --repo gaza-action/gaza-action
gh secret set STAGING_SSH_KEY --body "$(cat ~/.ssh/id_ed25519)" --repo gaza-action/gaza-action

# Variables (Settings → Variables → Actions)
gh variable set DOCKER_REGISTRY --body "ghcr.io" --repo gaza-action/gaza-action
gh variable set NODE_VERSION --body "20" --repo gaza-action/gaza-action
gh variable set GO_VERSION --body "1.22" --repo gaza-action/gaza-action
```

### 7. Environments (Deployment için)

```powershell
# Staging environment
gh api -X PUT repos/gaza-action/gaza-action/environments/staging \
  -f wait_timer=0 \
  -f reviewers='[]' \
  -f deployment_branch_policy='{"protected_branches":false,"custom_branch_policies":true}'

# Production environments (her instance)
for env in production-tr production-de production-global; do
  gh api -X PUT repos/gaza-action/gaza-action/environments/$env \
    -f wait_timer=5 \
    -f reviewers='[{"type":"Team","id":12345}]' \
    -f deployment_branch_policy='{"protected_branches":true}'
done
```

### 8. Teams & Permissions

```powershell
# Core team oluştur
gh api -X POST orgs/gaza-action/teams -f name="core-team" -f privacy="closed" -f permission="admin"

# Contributors team
gh api -X POST orgs/gaza-action/teams -f name="contributors" -f privacy="closed" -f permission="write"

# Security team
gh api -X POST orgs/gaza-action/teams -f name="security-team" -f privacy="secret" -f permission="admin"

# Instance operators team (her ülke için)
gh api -X POST orgs/gaza-action/teams -f name="instance-operators-tr" -f privacy="closed" -f permission="write"
gh api -X POST orgs/gaza-action/teams -f name="instance-operators-de" -f privacy="closed" -f permission="write"
```

### 9. Repository Settings (Web UI'de yap)

| Ayar | Değer |
|------|-------|
| **General → Features** | Issues ✅, Wiki ❌, Projects ✅, Discussions ✅ |
| **General → Pull Requests** | Allow rebase merge ✅, Allow squash ❌, Allow merge ❌, Auto-delete branches ✅ |
| **Security → Code scanning** | CodeQL enabled ✅ |
| **Security → Dependency graph** | Enabled ✅, Dependabot alerts ✅, Dependabot security updates ✅ |
| **Security → Secret scanning** | Enabled ✅, Push protection ✅ |
| **Pages** | Source: GitHub Actions (dökümantasyon deploy için) |
| **Actions → General** | Allow all actions ✅, Allow reusable workflows ✅ |

### 10. İlk Release (Draft)

```powershell
# GitHub Release oluştur (draft)
gh release create v0.1.0 --draft --title "v0.1.0 — Foundation Release" --notes-file RELEASE_NOTES_v0.1.0.md

# RELEASE_NOTES_v0.1.0.md oluştur:
cat > RELEASE_NOTES_v0.1.0.md << 'EOF'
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
```

### 11. Social Preview & Branding

```powershell
# Repository social preview image (1280x640)
# .github/social-preview.png oluştur (logo + tagline)

# Description & Topics
gh repo edit gaza-action/gaza-action \
  --description "Federated, multilingual, censorship-resistant action platform for Palestine solidarity" \
  --add-topic "palestine" --add-topic "federation" --add-topic "activitypub" --add-topic "matrix" --add-topic "e2ee" --add-topic "censorship-resistant" --add-topic "human-rights" --add-topic "opensource" --add-topic "agpl"
```

---

## 🔐 GPG İmzalama (Güvenlik İçin)

```powershell
# 1. GPG anahtar oluştur (yoksa)
gpg --full-generate-key
# RSA 4096, never expires, senin@email.com

# 2. Public key'i GitHub'a ekle
gpg --armor --export KEY_ID | gh gpg-key add -

# 3. Git config
git config --global user.signingkey KEY_ID
git config --global commit.gpgsign true
git config --global tag.gpgsign true

# 4. SSH commit signing (alternatif, daha kolay)
ssh-keygen -t ed25519 -C "git-signing" -f ~/.ssh/id_ed25519_sign
git config --global gpg.format ssh
git config --global user.signingkey ~/.ssh/id_ed25519_sign.pub
# Public key'i GitHub'a "Signing key" olarak ekle
```

---

## ✅ Son Kontrol Listesi

Push etmeden önce bunları doğrula:

- [ ] `.gitignore` işliyor (node_modules, .env, secrets, build outputs yok)
- [ ] `gitleaks detect` temiz çıkıyor
- [ ] `trufflehog filesystem .` temiz çıkıyor
- [ ] `LICENSE` = AGPL-3.0
- [ ] `SECURITY.md` güvenlik@ email doğru
- [ ] `CODE_OF_CONDUCT.md` iletişim kanalları doğru
- [ ] `GOVERNANCE.md` e-posta adresleri doğru
- [ ] `.github/dependabot.yml` patch-only grouped updates
- [ ] `.github/workflows/` CI/CD pipeline'lar syntax hatasız
- [ ] `docker-compose.yml` production password'leri `CHANGE_IN_PROD` yazıyor
- [ ] Hiçbir `.env`, `.key`, `.pem`, `.p12` dosyası commitlenmiyor
- [ ] GPG/SSH imzalı commit atıldı
- [ ] Tag `v0.1.0` imzalı oluşturuldu

---

## 🎯 Push Sonrası Yapılacaklar

1. **GitHub Actions** → "Enable workflows" tıkla
2. **Dependabot** → "Enable" tıkla (Security → Dependabot)
3. **CodeQL** → İlk run'ı tetikle (Actions → CodeQL → Run workflow)
4. **Branch protection** → Test et (PR aç, CI bekle, merge et)
5. **Environments** → Deployment test et (develop branch push → staging deploy)
6. **Wiki** → İlk sayfa: "Architecture Overview" (ADR'lerden özet)
7. **Discussions** → Categories: Announcements, Q&A, Ideas, Security
8. **Projects** → Board: "Platform Roadmap" (v0.2, v0.3, v1.0 milestones)

---

## 📞 Sorun Yaşarsan

| Sorun | Çözüm |
|-------|-------|
| `git push` rejected | `git pull --rebase origin main` → çöz → `git push` |
| GPG sign failed | `git config --global gpg.program $(which gpg)` |
| GH CLI auth failed | `gh auth login --git-protocol ssh` |
| Secret scan failed | `git filter-repo --path .env --invert-paths` (BFG kullan) |
| Branch protection blocks | Settings → Branches → "Override" (admin ise) |

---

> **Not**: Bu repo **private** başlıyor. Public yapmadan önce:
> 1. Tüm `CHANGE_IN_PROD` değerleri gerçek secretlarla değiştirilmeli
> 2. Güvenlik denetimi (pen-test) yapılmalı
> 3. Yasal uyumluluk (KVKK, GDPR) gözden geçirilmeli
> 4. Incident response planı test edilmeli

**Sonraki adım:** Uygulama kodunu (v0.2.0) geliştirmek. Depo yayında olduğu için ek kurulum gerekmiyor; `README.md` ve `CONTRIBUTING.md` ile başlayın.