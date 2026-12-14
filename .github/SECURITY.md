# Security Policy

## Reporting a Vulnerability

**Please do NOT report security vulnerabilities through public GitHub issues, discussions, or pull requests.**

Instead, please report them via one of these private channels:

### Primary: Email (PGP Encrypted)
- **Address**: `security@gaza-action.global`
- **PGP Key**: https://security.gaza-action.global/pgp.asc
- **Fingerprint**: `A1B2 C3D4 E5F6 7890 ABCD EF12 3456 7890 4A3B 2C1D`

### Secondary: Signal (for urgent/operational security)
- **Number**: Shared in Matrix `#security:gaza-action.global`
- **Verification**: Compare safety numbers in person or via trusted channel

### Anonymous: Tor Onion Service
- **URL**: http://gaza-action-security.onion
- **No JavaScript required**, works in Tor Browser

### Web Form (Tor-friendly)
- **URL**: https://gaza-action.global/report
- **No Cloudflare**, no Google reCAPTCHA, no tracking

## What to Include

Please provide as much detail as possible:

1. **Component affected**: Core API, Frontend, Matrix Bot, Infrastructure, Dependencies
2. **Vulnerability type**: RCE, SQLi, XSS, Auth bypass, Federation spoofing, E2EE bypass, etc.
3. **Impact assessment**: Data exposure, account takeover, federation hijacking, DoS, etc.
4. **Reproduction steps**: Minimal PoC (code, curl commands, screenshots)
5. **Affected versions**: Git commit, tag, or release version
6. **Suggested fix** (if known)
7. **CVE request**: Do you want us to request a CVE?

## Response Timeline

| Severity | Acknowledgment | Assessment | Fix | Public Disclosure |
|----------|----------------|------------|-----|-------------------|
| Critical (9.0-10.0) | 24 hours | 72 hours | 7 days | Fix + 14 days |
| High (7.0-8.9) | 24 hours | 72 hours | 14 days | Fix + 14 days |
| Medium (4.0-6.9) | 48 hours | 1 week | 30 days | Fix + 30 days |
| Low (0.1-3.9) | 1 week | 2 weeks | 90 days | Next release |

## Bug Bounty Program

We offer rewards for verified vulnerabilities:

| Severity | CVSS Range | Reward (USDT/USDC) |
|----------|------------|-------------------|
| Critical | 9.0-10.0 | $5,000 - $20,000 |
| High | 7.0-8.9 | $1,000 - $5,000 |
| Medium | 4.0-6.9 | $200 - $1,000 |
| Low | 0.1-3.9 | $50 - $200 |
| OpSec/Privacy | N/A | $500 - $10,000 |

**Conditions:**
- First valid report
- Reproducible with minimal PoC
- Respects 90-day embargo
- No public disclosure before fix
- No automated scanning without permission

Payments via multisig (3/5) within 30 days of disclosure.

## Scope

### In Scope
- `apps/core-api` (ActivityPub server, federation, auth)
- `apps/frontend` (Next.js PWA, Matrix widget)
- `apps/matrix-bots` (Translation, moderation, alerts)
- `packages/*` (Shared types, i18n, ActivityPub vocab)
- `infrastructure/*` (Docker, K8s, Ansible configs)
- Federation protocol implementation
- Matrix integration (E2EE, spaces, bots)
- Translation pipeline (LibreTranslate, Bergamot)
- Secrets management, key rotation

### Out of Scope
- Third-party services (GitHub, Docker Hub, Matrix.org)
- Underlying OS/kernel vulnerabilities
- Social engineering, phishing, physical attacks
- DoS via volumetric attacks (we use CDN/WAF)
- Issues requiring compromised infrastructure
- Already known CVEs in dependencies (we track via Dependabot)

## Security Features

### Implemented
- ✅ End-to-end encryption (Matrix, Olm/Megolm)
- ✅ HTTP Signatures for ActivityPub federation
- ✅ Key rotation (90-day auto-rotate)
- ✅ Nonce-based replay protection
- ✅ Rate limiting (per-actor, per-instance)
- ✅ Content Security Policy (strict)
- ✅ Subresource Integrity (CDN assets)
- ✅ PGP-signed releases and commits
- ✅ SBOM generation (SPDX)
- ✅ Dependency scanning (Dependabot, Trivy, Grype)
- ✅ SAST (CodeQL, Semgrep)
- ✅ Secret scanning (Gitleaks, TruffleHog)
- ✅ Container scanning (Trivy, Grype)
- ✅ IaC scanning (Checkov, KubeLinter)
- ✅ License compliance (AGPL-3.0, allowed deps)
- ✅ Audit logging (append-only, tamper-evident)

### In Progress
- 🔄 Formal verification of crypto primitives
- 🔄 Fuzzing for ActivityPub parser
- 🔄 Chaos engineering for federation
- 🔄 Penetration testing (quarterly)
- 🔄 Bug bounty platform integration

### Planned
- 📋 Hardware security module (HSM) for root keys
- 📋 Zero-knowledge proofs for anonymous actions
- 📋 Differential privacy for analytics
- 📋 Formal methods for protocol verification

## Responsible Disclosure Commitment

We commit to:
- Acknowledge receipt within SLA
- Provide regular updates during investigation
- Credit reporters (unless anonymous requested)
- Coordinate disclosure with affected instances
- Publish security advisories with CVEs
- Not pursue legal action against good-faith researchers
- Not retaliate against whistleblowers

## Security Contacts

| Role | Contact | PGP |
|------|---------|-----|
| Security Lead | `security-lead@gaza-action.global` | ✅ |
| Incident Response | `incident@gaza-action.global` | ✅ |
| Infrastructure | `infra@gaza-action.global` | ✅ |
| Legal | `legal@gaza-action.global` | ✅ |

## Hall of Fame

We publicly recognize researchers who responsibly disclose vulnerabilities:

<!-- This section updated after each disclosure -->
| Researcher | Vulnerability | Date | Reward |
|------------|---------------|------|--------|
| — | — | — | — |

## Security Advisories

Published advisories: https://github.com/gaza-action/gaza-action/security/advisories

## Legal

This policy does not grant permission to access systems or data beyond what's necessary for verification. All testing must be conducted against your own local development instance or the designated staging environment (`staging.gaza-action.global`).

Researchers must comply with all applicable laws. This policy is not a legal safe harbor.

---

> **Remember**: This platform is used by activists, journalists, and vulnerable populations. A security failure can put lives at risk. We take this responsibility extremely seriously.

**Last Updated**: 2024-01-15
**Version**: 1.0
**Next Review**: 2024-04-15