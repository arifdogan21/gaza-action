# Yönetişim Modeli (Governance)

Gaza Action Platform, **merkeziyetsiz, federasyon tabanlı, topluluk odaklı** bir projedir. Bu belge, karar alma süreçlerini, rolleri ve sorumlulukları tanımlar.

## 🎯 Temel İlkeler

1. **Federasyon Özerkligi**: Her instance kendi hukuki, operasyonel, moderasyon kararlarını verir
2. **İşbirliği Zorunluluğu**: Global eylemler (boykot, acil kampanya) için konsensus gerekir
3. **Şeffaflık**: Tüm kararlar, bütçeler, metrikler herkese açıktır (gizli: güvenlik, opSec)
4. **Hesap Verebilirlik**: Roller süreli, devredilebilir, geri çağrılabilir
5. **Merkeziyetsizlik**: Tek bir nokta hata/yasak/sansür yaratmaz

---

## 🏛️ Yönetişim Yapısı

```
┌─────────────────────────────────────────────────────────────┐
│                    GENERAL ASSEMBLY (Genel Kurul)           │
│  • Tüm instance temsilcileri + seçilmiş gönüllüler         │
│  • Yılında 1 ordinary, acil durumda extraordinary toplantı  │
│  • Stratejik kararlar, bütçe onayı, temel değişiklikler     │
└─────────────────────────────────────────────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        ▼                     ▼                     ▼
┌───────────────┐     ┌───────────────┐     ┌───────────────┐
│  STEERING     │     │  TECHNICAL    │     │  TRUST &      │
│  COUNCIL      │     │  COMMITTEE    │     │  SAFETY       │
│  (Yönlendirme)│     │  (Teknik)     │     │  (Güven/       │
│               │     │               │     │   Güvenlik)   │
│ • 7-9 üye     │     │ • 5-7 üye     │     │ • 5-7 üye     │
│ • 1 yıl süre  │     │ • 6 ay süre   │     │ • 1 yıl süre  │
│ • Çeyrek seçim│     │ • Süreksiz    │     │ • Çeyrek seçim│
└───────────────┘     └───────────────┘     └───────────────┘
        │                     │                     │
        └─────────────────────┼─────────────────────┘
                              ▼
                 ┌─────────────────────────┐
                 │   WORKING GROUPS        │
                 │   (Çalışma Grupları)    │
                 │                         │
                 │ • Core Protocol         │
                 │ • Frontend & i18n       │
                 │ • Matrix/Chat           │
                 │ • Infrastructure        │
                 │ • Security & OpSec      │
                 │ • Moderation & Trust    │
                 │ • Legal & Compliance    │
                 │ • Outreach & Growth     │
                 │ • Fundraising & Grants  │
                 └─────────────────────────┘
```

---

## 👥 Roller ve Sorumluluklar

### 1. Instance Operatörü (Instance Operator)
- **Kim**: Instance sunucusunu çalıştıran kişi/ekip
- **Sorumluluk**: Uptime, yasal uyum (KVKK/GDPR/vb.), moderasyon, backup, güvenlik yamaları
- **Otonomi**: Tam — federasyon kuralları dışında dış müdahale yok
- **Gereklilik**: Multi-sig (2/3) untuk kritik işlemler

### 2. Steering Council Üyesi
- **Seçim**: Genel Kurul'dan,(instance başına 1 + at-large 3)
- **Görev**: Stratejik yön, bütçe onayı, çatlak çözüm, marka koruma
- **Toplantı**: 2 haftada 1 (async + sync), notlar herkese açık
- **Veto**: Güvenlik/OpSec konularında Trust & Safety veto edebilir

### 3. Technical Committee Üyesi
- **Seçim**: Katkıda bulunanlardan (merit-based), Steering onayıyla
- **Görev**: Mimari kararlar (ADR), release planı, tech debt, security review
- **Yetki**: `main` branch koruması, breaking change onayı

### 4. Trust & Safety Üyesi
- **Seçim**: Steering + Community nomination, dış denetimli
- **Görev**: Code of Conduct yürütme, güvenlik incidentleri, opSec denetimi
- **Gizlilik**: Tüm işlemler şifreli, sadece partipler görür

### 5. Working Group Lead
- **Seçim**: WG içinden consensus ile
- **Görev**: Sprint planlama, issue triage, contributor onboarding, raporlama

### 6. Contributor (Katkıda Bulunan)
- Herkes olabilir, PR/issue/çeviri/moderasyon/doğrulama yapar
- 3 merge'lenmiş PR sonrası "Active Contributor" rozeti
- 6 ay aktif olursa WG lead adayı olabilir

---

## 🗳️ Karar Alma Süreçleri

### Tip 1: Instance İçi (Local)
- **Kim karar verir**: Instance Operatörü + yerel moderatörler
- **Süreç**: Kendi Constitution/Bylaws'larına göre
- **Örnek**: Yerel yasak, yerel etkinlik, dil desteği

### Tip 2: Federasyon Geneli (Global Consensus)
- **Kim karar verir**: Steering Council (çoğunluk) + Trust & Safety veto hakkı
- **Süreç**:
  1. RFC açılır (GitHub Discussion / Matrix)
  2. 14 gün tartışma
  3. Steering oylama (quorum: %60, geçiş: %66)
  4. Trust & Safety 48 saat veto süresi
  5. Karar: `ACCEPTED` / `REJECTED` / `DEFERRED`
- **Örnek**: Yeni ActivityPub vocabulary, Global boykot listesi, Marka kullanımı

### Tip 3: Acil Durum (Emergency)
- **Kim karar verir**: Trust & Safety + 1 Steering + 1 Tech Lead (3 kişi quorum)
- **Süreç**: 2 saatte karar, 24 saatte General Assembly'ye bilgi
- **Örnek**: Aktif sızma, 0-day exploit, Staatsanwaltschaft raid, DDoS

### Tip 4: Teknik Standard (Technical Standard)
- **Kim karar verir**: Technical Committee (consensus-seeking, fallback majority)
- **Süreç**: ADR yazılır → 7 gün review → Merge = accepted
- **Örnek**: API değişimi, DB şema, Federasyon protokolü

---

## 💰 Bütçe ve Fonlar

### Kaynaklar
- Topluluk bağışları (crypto, fiat, recurring)
- Grantler (NLnet, NGI, Open Tech Fund, vb.)
- Instance operatörü katkıları (in-kind: sunucu, domain, bant genişliği)
- Merchandise (gelir %100 fon havuzuna)

### Yönetim
- **Multisig Cüzdan**: 3/5 (2 Steering + 1 Tech + 1 Trust&Safety + 1 Community)
- **Aylık Rapor**: Her ay 1. gün — gelir/gider, cüzdan bakiyesi, nakit akışı
- **Yıllık Denetim**: Bağımsız denetçi (topluluktan seçilen)

### Harcama Kategorileri
| Kategori | Yüzde | Onay |
|----------|-------|------|
| Altyapır (Sunucu, Domain, CDN) | %40 | Steering (yıllık) |
| Geliştirme (Bounty, Grant, Ödül) | %30 | Tech Committee |
| Güvenlik (Audit, Pen-test, Bug Bounty) | %15 | Trust & Safety |
| Outreach (Event, Design, Video) | %10 | Outreach WG |
| Acil Durum / Rezerv | %5 | Emergency Council |

---

## 🔄 Seçimler ve Devir

| Rol | Süre | Seçim Yöntemi | Quorum | Devir |
|-----|------|---------------|--------|-------|
| Steering Council | 1 yıl | Ranked Choice (STV) | %40 turnout | Her 3 ay 1/3 |
| Technical Committee | 6 ay | Merit + Approval | %30 turnout | Her 3 ay 1/2 |
| Trust & Safety | 1 yıl | Nomination + Election | %40 turnout | Her 6 ay 1/2 |
| WG Lead | 6 ay | WG Consensus | N/A | Anytime |

**Geri Çağırma (Recall)**: Genel Kurul %10 imza ile toplandı, %66 oy ile herhangi bir rolü boşaltabilir.

---

## 📜 Temel Belgeler (Hierarchy)

1. **Manifest** (Bu projenin *nedeni*) — Değişmez
2. **License** (AGPL-3.0) — Yasal çerçeve
3. **Code of Conduct** — Topluluk standartları
4. **Governance** (Bu belge) — İşleyiş kuralları
5. **Instance Constitution** — Her instance'ın yerel yasası
6. **Technical Specifications** (ADR'lar) — Teknik standartlar
7. **Operational Playbooks** — Incident, Deployment, Moderation

**Çelişki durumunda**: Üstteki belge geçerlidir.

---

## 🛡️ Çatlak ve Ayrılma (Fork/Split)

### Friendly Fork
- Farklı odak (ör. sadece yardım haritası, sadece çocuk hakları)
- Aynı lisans, aynı federasyon protokolü
- Marka kullanımı: "Gaza Action — [Odak]" formatında, Steering onayıyla

### Ideological Split
- Temel ilke ihlali (Manifest'e aykırı)
- Trust & Safety raporu → Steering 2/3 oyu ile "Official Network" etiketi çekilir
- Fork ayrı marka, ayrı federasyon (veya aynı protokol, farklı allowlist)

### State Pressure / Seizure
- Instance operatörü tutuklanır/sunucu ele geçirirse:
  1. Instance "compromised" işaretlenir (federasyon durdurulur)
  2. Veri portability: Kullanıcılar `account-export` alır, yeni instance'a import eder
  3. Domain yenilenemezse: `.onion` + IPFS mirror devreye girer
  4. Yeni operatör atanana kadar "read-only archive" modu

---

## 📅 Düzenli Ritüeller

| Ritüel | Sıklık | Katılımcılar | Format |
|--------|--------|--------------|--------|
| **Daily Standup** (WG) | Günlük | WG üyeleri | Async (Matrix thread) |
| **Weekly Sync** | Haftalık | Tüm aktif contributor'lar | Jitsi (kayıtsız) |
| **Steering Meeting** | 2 haftada 1 | Steering + eingeladene | Jitsi + notlar public |
| **Tech Committee** | Haftalık | Tech Committee | Matrix + GitHub Discussion |
| **Trust & Safety** | Haftalık + Acil | T&S üyeleri | E2EE Matrix, logs şifreli |
| **General Assembly** | Yıllık | Herkes | Hybrid (online + physical) |
| **Retrospective** | Çeyreklik | Herkes | Miro/Metro Retro board |
| **Security Drill** | 6 ayda 1 | Tech + T&S + Instance ops | Tabletop + Live fire |

---

## 📝 Değişim Süreci (Amendment)

1. **Proposal**: Herhangi bir Active Contributor açar (`governance-amendment` label)
2. **Discussion**: 21 gün (Matrix + GitHub)
3. **Draft Finalization**: Steering + T&S + Tech review
4. **Vote**: General Assembly (online, 7 gün pencere)
5. **Threshold**: %60 turnout, %66 approval
6. **Effective**: Merge anında, 30 gün geçiş süresi

**Manifest (Madde 1-6) değiştirilemez** — sadece Genel Kurul %90 oyu ile, 2 Assembly arası süresiyle.

---

## 🤝 Conflict Resolution (Uyuşmazlık Çözümü)

1. **Direct**: Taraflar arası DM (Matrix E2EE)
2. **Mediation**: WG Lead veya güvenilir 3. kişi
3. **Trust & Safety**: Resmi mediation (gizli, bağlayıcı öneri)
4. **Steering**: Binding decision (appeal edilebilir)
5. **General Assembly**: Final appeal (nadir)

**Kural**: Her adımda "mazlumun lehine, adalet için" prensibi.

---

## 📞 İletişim

| Konu | Kanal |
|------|-------|
| Genel Yönetişim | `governance@gaza-action.global` |
| Seçimler | `elections@gaza-action.global` |
| Çatlak/Marka | `brand@gaza-action.global` |
| Yasal | `legal@gaza-action.global` |

---

> *"Ve onlar, amellerlerine göre hesap verileceklerdir."* — Bakara Suresi 2:141

**Versiyon**: 1.0 — **Tarih**: 2024 — **Sonraki gözden geçirme**: İlk General Assembly'de