# Güvenlik Politikası

## 🔒 Desteklenen Sürümler

| Sürüm | Durum | Güvenlik Güncellemeleri |
|-------|-------|------------------------|
| `main` (latest) | ✅ Aktif | Evet |
| `develop` (next) | ⚠️ Pre-release | Sadece kritik |
| `< 1.0.0` | ❌ Desteklenmiyor | Hayır |

**Not**: v1.0.0 öncesi breaking changes olabilir. Production instance'lar için `main` branch'den sabit tag kullanın (ör. `v0.9.0`).

## 🛡️ Güvenlik Açığı Bildirimi (Responsible Disclosure)

**ASLA public issue, PR, tweet, Matrix mesajı ile güvenlik açığı bildirmeyin.**

### Doğru Yol

1. **E-posta**: `security@gaza-action.global` (PGP anahtarı: [security.gaza-action.global/pgp.asc](https://security.gaza-action.global/pgp.asc))
2. **Şifreli**: `git-secret`, `age`, veya Signal (`+90-XXX-XXX-XX` - Matrix'te paylaşılır)
3. **Anonim**: Tor üzerinden `http://gaza-action-security.onion` (onion servis)

### Bildirimde Olması Gerekenler

- Etkilenen bileşen (core-api, frontend, matrix-bot, infrastructure)
- Açık türü (RCE, SQLi, XSS, Auth bypass, Federation spoof, E2EE bypass, vb.)
- Reproducible steps (PoC kod/video)
- Etki analizi (k veri sızması, hesap ele geçirme, federasyon bozma)
- Önerilen düzeltme (varsa)
- CVE talebi ister misiniz?

### Süreç

| Aşama | Süre | Açıklama |
|-------|------|----------|
| **Alındı** | 24 saat | Otomatik + insan onayı |
| **Değerlendirme** | 72 saat | CVSS skorlama, etki analizi |
| **Düzeltme** | 7-30 gün | Kritiklik derecesine göre |
| **Coordination** | Düzeltmeden önce | Etkilenen instance operatörleri bilgilendirilir (embargo) |
| **Public Disclosure** | Düzeltme + 14 gün | CVE atanır, advisory yayınlanır |
| **Ödül** | Disclosure sonrası | Bug bounty programına göre (aşağıda) |

## 🏆 Bug Bounty Programı

| Kritiklik | CVSS | Ödül (USDT/USDC) | Not |
|-----------|------|------------------|-----|
| **Critical** | 9.0-10.0 | $5,000 - $20,000 | RCE, Auth bypass, Federation hijack, E2EE break |
| **High** | 7.0-8.9 | $1,000 - $5,000 | SQLi, Stored XSS, Privilege escalation, Data leak |
| **Medium** | 4.0-6.9 | $200 - $1,000 | Reflected XSS, CSRF, Info disclosure, Rate limit bypass |
| **Low** | 0.1-3.9 | $50 - $200 | Minor info leak, UI bug with security impact |
| **OpSec** | N/A | $500 - $10,000 | Metadata leak, Traffic analysis, Pseudonym unmasking |

**Ödül koşulları**: İlk bildiren, reproducible, doğrulanabilir, embargo saygılı. Ödüller multisig cüzdanından (3/5) ödenir.

## 🔐 Tehdit Modeli (Özet)

### Ana Vektörler

| Vektör | Risk | Azaltma |
|--------|------|---------|
| **Federation Spoofing** | Yüksek | HTTP Signatures, Key Rotation, Allowlist |
| **Matrix Homeserver Compromise** | Kritik | E2EE (OLM/Megolm), Independent Identity Verification |
| **Translation Service Data Leak** | Orta | Client-side (Bergamot) default, Server opt-in only |
| **Instance Operator Malice** | Yüksek | Multi-sig governance, Audit logs, User data portability |
| **State-Level Surveillance** | Kritik | Tor/I2P, Domain Fronting, Metadata minimization |
| **Supply Chain** | Yüksek | SBOM, Sigstore/Keyless signing, Dependabot + manual review |

### Veri Sınıflandırması

| Sınıf | Örnekler | Saklama | Şifreleme |
|-------|----------|---------|-----------|
| **PUBLIC** | Campaign content, Public posts, Boycott lists | Sonsuz | At-rest (AES-256) |
| **INTERNAL** | Instance configs, Aggregated metrics | 1 yıl | At-rest + Transit (TLS 1.3) |
| **CONFIDENTIAL** | User emails (hash), IP hashes, Mod logs | 90 gün | At-rest + Transit + Field-level |
| **RESTRICTED** | Private keys, Rotation secrets, Tor configs | Süresiz | HSM/KMS, Split knowledge |

## 🛠️ Güvenli Geliştirme Pratikleri

### Kod
- `cargo audit` / `govulncheck` / `pnpm audit` — CI'da zorunlu
- `gosec` / `bandit` / `semgrep` — Static analysis
- `trivy` / `grype` — Container scanning
- **Secrets**: `gitleaks` + `trufflehog` pre-commit + CI

### Altyapı
- **Immutable infrastructure**: Her deploy yeni image, eski silinir
- **Zero-trust network**: Service mesh (Cilium/Linkerd), mTLS everywhere
- **Secrets**: Vault/SealedSecrets, env var **asla** plaintext
- **Logging**: Structured (JSON), PII scrubbing, No sensitive data

### Federasyon
- **Inbound**: Strict HTTP Signature verification, Replay protection (nonce + timestamp)
- **Outbound**: Key rotation (her 90 gün), `keyId` versioning
- **Allowlist**: İlk federasyon onayı moderatörle, sonra otomatik
- **Rate limiting**: Per-actor, per-instance, adaptive

## 📋 Güvenlik Kontrol Listesi (Release Öncesi)

- [ ] `pnpm audit --prod` — 0 critical/high
- [ ] `trivy image` — 0 critical/high
- [ ] `semgrep --config=auto` — 0 findings
- [ ] Threat modeling güncellendi (yeni bileşen varsa)
- [ ] Pen-test raporu (son 6 ay içinde)
- [ ] Incident response plan test edildi (tabletop)
- [ ] Backup/restore drill yapıldı (son 30 gün)
- [ ] Key rotation drill yapıldı (son 90 gün)

## 🚨 Incident Response

### Olay Sınıflandırması

| Seviye | Tanım | Örnek | Yanıt Süresi |
|--------|-------|-------|--------------|
| **SEV-1** | Aktif sızma, veri çalınması, federasyon bozulması | RCE exploited, Private key leak | 1 saat |
| **SEV-2** | Güvenlik açığı aktif exploit ediliyor | 0-day publik, WAF bypass | 4 saat |
| **SEV-3** | Potansiyel risk, exploit yok | Misconfig, Expired cert | 24 saat |
| **SEV-4** | Düşük risk, izleme | Failed login spike, New CVE | 72 saat |

### İletişim Kanalları (Incident Sırasında)

- **Dahili**: `#incident-response:gaza-action.global` (Matrix, E2EE, ephemeral)
- **Instance Operatörleri**: `#instance-ops:gaza-action.global` (E2EE)
- **Kamu**: `status.gaza-action.global` + Twitter/Mastodon `@gaza_action_status`

## 🔑 PGP Anahtarları

| Amaç | Anahtar ID | Fingerprint |
|------|------------|-------------|
| **Security Team** | `0x4A3B2C1D` | `A1B2 C3D4 E5F6 7890 ABCD EF12 3456 7890 4A3B 2C1D` |
| **Release Signing** | `0x5B4C3D2E` | `B2C3 D4E5 F678 9012 BCDE F234 5678 9012 5B4C 3D2E` |
| **Infrastructure** | `0x6C5D4E3F` | `C3D4 E5F6 7890 1234 CDEF 3456 7890 1234 6C5D 4E3F` |

Public keys: `https://gaza-action.global/.well-known/pgp-keys/`

## 📞 Acil Durum İletişim

| Kanal | Kullanım |
|-------|----------|
| `security@gaza-action.global` | Standart bildirim |
| `security-emergency@gaza-action.global` | SEV-1/SEV-2 (PGP şifreli) |
| Matrix: `@security-lead:gaza-action.global` | Anlık koordinasyon |
| Signal: `+90-XXX-XXX-XX` (Matrix'te paylaşılır) | Ses/görüntü acil toplantı |

---

> **Hatırlatma**: Bu platform mazlumların sesidir. Güvenliği ihlal etmek, mazlumları tehlikeye atmaktır. Her desenvolper, her moderatör, her instance operatörü bu sorumluluğu taşır.

**Son güncelleme**: 2024 — Her release öncesi gözden geçirilir.