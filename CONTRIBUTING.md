# Katkıda Bulunma Rehberi

Gaza Action Platform'a katkıda bulunmak için teşekkürler! Her katkı — kod, belge, çeviri, tasarım, test, moderasyon — bu mücadelenin bir parçasıdır.

## 🚀 Hızlı Başlangıç

```bash
# 1. Fork yap ve klonla
git clone https://github.com/SENIN_KULLANICI_ADIN/gaza-action.git
cd gaza-action

# 2. Bağımlılıkları kur
pnpm install

# 3. Geliştirme ortamını başlat
docker compose up -d
pnpm dev

# 4. Değişiklik yap, test et, commit at
git checkout -b feat/amazing-feature
# ... kod yaz ...
pnpm test && pnpm lint
git commit -m "feat: amazing feature"
git push origin feat/amazing-feature

# 5. Pull Request aç
```

## 📋 İş Akışı

### Issue Öncesi
- **Yeni özellik**: Önce "RFC" (Request for Comments) issue aç → tartış → onaylanınca implement et
- **Hata**: Reproducible steps ile issue aç
- **Güvenlik**: **ASLA public issue açma** — [SECURITY.md](SECURITY.md) bak

### Branch İsimlendirme
| Tür | Örnek |
|-----|-------|
| Özellik | `feat/add-boycott-tracker` |
| Hata düzeltme | `fix/translation-rtl-bug` |
| Belge | `docs/update-api-docs` |
| Refactor | `refactor/activitypub-actor-model` |
| Güvenlik | `security/fix-xss-in-chat` |

### Commit Mesajları (Conventional Commits)
```
<tür>(<kapsam>): <kısa açıklama>

[uzun açıklama]

[BREAKING CHANGE: ...]
[Closes #123]
```

**Türler**: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `chore`, `security`, `i18n`

**Örnek**:
```
feat(actions): add petition signature verification

Adds cryptographic verification for petition signatures
using Ed25519. Prevents duplicate/tampered signatures.

Closes #456
```

### Pull Request
1. **Başlık**: Conventional Commit formatında
2. **Açıklama**: Ne değişti, neden, nasıl test edildi
3. **İlgili issue**: `Closes #123` veya `Refs #123`
4. **Ekran görüntüleri**: UI değişiklikleri için zorunlu
5. **Çeviri**: Yeni string'ler için `i18n` eklemeyi unutma

## 🧪 Test

```bash
# Tüm testler
pnpm test

# Belirli paket
pnpm --filter frontend test
pnpm --filter core-api test

# E2E testler
pnpm test:e2e

# Coverage
pnpm test:coverage
```

**Kural**: Yeni kod için minimum %80 coverage. Kritik yollar (auth, crypto, federation) %100.

## 🌍 Çeviri (i18n)

- Tüm kullanıcıya görünen stringler `packages/i18n` altında
- Yeni dil eklemek: `pnpm i18n:add <locale>` (ör. `pnpm i18n:add ur`)
- RTL diller (Arapça, Farsça, Urduce) için `dir="rtl"` test et
- Makine çevirisi **asla** merge edilmez — insan gözden geçirir

## 🔒 Güvenlik ve OpSec

- **Hiçbir şifre, token, key commit etme** — `.env.example` kullan
- `pnpm secret:scan` pre-commit hook'unda çalışır
- Hassas bağımlılıkları `pnpm audit` ile kontrol et
- Federasyon endpoint'leri rate-limited olmalı

## 🎨 Kod Stili

| Dil | Araç | Config |
|-----|------|--------|
| TypeScript/React | ESLint + Prettier | `.eslintrc.js`, `.prettierrc` |
| Go | `gofmt`, `golangci-lint` | `.golangci.yml` |
| Rust | `rustfmt`, `clippy` | `rustfmt.toml` |
| Docker | `hadolint` | `.hadolint.yaml` |

```bash
# Format check
pnpm lint
pnpm format:check

# Auto-fix
pnpm format
```

## 🏷️ Sürümleme

- **SemVer**: `MAJOR.MINOR.PATCH`
- `main` branch = `latest` (stable)
- `develop` branch = `next` (pre-release)
- Her release: `CHANGELOG.md` güncellenir, Git tag atılır (`v1.2.3`)

## 🤝 Topluluk

- **Matrix**: [#gaza-action:matrix.org](https://matrix.to/#/#gaza-action:matrix.org) — günlük sohbet, yardım
- **Haftalık Sync**: Her Pazar 20:00 UTC (Jitsi linki Matrix'te)
- **Dil**: İngilizce (ortak), Türkçe/Arapça/Almanca/Farsça da hoş görürüz
- **Saygı**: [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) temelidir

## 🏗️ Mimari Kararlar (ADR)

Büyük değişiklikler için `docs/adr/NNNN-short-title.md` formatında ADR yaz.
Şablon: [docs/adr/template.md](docs/adr/template.md)

## 📞 İletişim

- **Genel**: general@gaza-action.global
- **Güvenlik**: security@gaza-action.global
- **Basın**: press@gaza-action.global
- **Yasal**: legal@gaza-action.global

---

> *"El birliği, güç birliğidir."* — Her katkı, adalet için atılan bir tuğladır.