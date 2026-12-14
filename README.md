# Gaza Action Platform

> **Federe, çok dilli, sansüre dayanıklı bir eylem ve dayanışma platformu.**

[![License: AGPL v3](https://img.shields.io/badge/License-AGPL%20v3-blue.svg)](LICENSE)
[![Matrix](https://img.shields.io/badge/Matrix-%23gaza--action%3Amatrix.org-009688.svg)](https://matrix.to/#/#gaza-action:matrix.org)
[![ActivityPub](https://img.shields.io/badge/ActivityPub-Federated-ff6f00.svg)](https://activitypub.rocks/)

## 📌 Proje Durumu

Bu depo **v0.1.0 — temel (foundation) sürümüdür**: mimari kararlar, monorepo iskeleti, altyapı tanımları, yönetişim ve güvenlik belgeleri hazırdır. Uygulama kodu (API uç noktaları, arayüz sayfaları, Matrix botları) bir sonraki sürümde (v0.2.0) geliştirilecektir.

## 🎯 Vizyon

Gaza ve Filistin için yapılan mücadeleyi; **bireysel çabadan kolektif güce**, **parçalı eylemlerden koordine stratejiye**, **merkezi platformlardan merkeziyetsiz ağa** taşımak.

## ✨ Özellikler

| Modül | Açıklama |
|-------|----------|
| 🌐 **Federe Kimlik** | ActivityPub ile her instance kendi verisine sahip, ama global ağda |
| 💬 **Şifreli Sohbet** | Matrix (E2EE), otomatik çeviri, ülke/konu odaklı alanlar |
| 🎪 **Eylem Motoru** | Kampanya, imza, mektup, boykot, etkinlik — federasyonla yayılır |
| 📚 **Kaynak Kütüphanesi** | Doğrulanmış haberler, infografikler, hukuki belgeler (IPFS yedekli) |
| 🗺️ **Yardım Haritası** | İhtiyaç noktaları, güvenilir kurumlar, şeffaf para akışı |
| 🌍 **40+ Dil** | LibreTranslate (sunucu) + Bergamot (istemci) — veri gizliliği |

## 🏗️ Mimarî

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│ Instance TR │◄───►│ Instance DE │◄───►│ Instance GL │  ← ActivityPub Federasyonu
└──────┬──────┘     └──────┬──────┘     └──────┬──────┘
       │                   │                   │
       └───────────────────┼───────────────────┘
                           ▼
                  ┌─────────────────┐
                  │  Matrix/Chat    │  ← E2EE, Real-time, Translate
                  └─────────────────┘
```

Her **instance** (ör. `gaza-action.tr`, `gaza-action.de`, `gaza-action.global`):
- Kendi moderasyonu, yasal uyumu, dili vardır
- Diğer instance'larla ActivityPub ile federasyon kurar
- Global eylemler (boykot listesi, acil kampanyalar) paylaşılan akışta olur

## 🚀 Hızlı Başlangıç (Geliştirme)

```bash
# Repo klonla
git clone https://github.com/arifdogan21/gaza-action.git
cd gaza-action

# Bağımlılıklar (pnpm önerili)
pnpm install

# Yerel servisleri başlat (Postgres, Redis, Matrix, LibreTranslate)
docker compose up -d

# Frontend geliştirme sunucusu
pnpm --filter frontend dev

# Core API (Go/Rust)
pnpm --filter core-api dev
```

Detaylı kurulum: [docs/development-setup.md](docs/development-setup.md)

## 🤝 Katkıda Bulun

1. [Katkı Rehberi](CONTRIBUTING.md) oku
2. [Davranış Kuralları](CODE_OF_CONDUCT.md) kabul et
3. `good first issue` etiketli issue'lara bak
4. PR aç, review bekle, merge ol

## 🛡️ Güvenlik

- **Güvenlik açığı bildirimi**: [SECURITY.md](SECURITY.md)
- E2E şifreleme (Matrix), sıfır bilgili mimari, Tor/I2P desteği
- Penetrasyon testi raporları: [docs/security/](docs/security/)

## 📜 Lisans

**AGPL-3.0** — Kod herkesin, federasyon zorunluluğu ile. Detay: [LICENSE](LICENSE)

## 🔗 Bağlantılar

- **Koordinasyon (Matrix)**: [#gaza-action:matrix.org](https://matrix.to/#/#gaza-action:matrix.org)
- **Global Instance**: https://gaza-action.global
- **Türkiye Instance**: https://gaza-action.tr
- **Almanya Instance**: https://gaza-action.de
- **Belgeler**: https://docs.gaza-action.global
- **Güvenlik Bildirimi**: security@gaza-action.global

---

> *"İnnel me'al usri yüsra"* — Şerh Suresi 94:5-6  
> *Zorlukla beraber kolaylık vardır.*