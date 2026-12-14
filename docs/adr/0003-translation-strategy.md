# ADR 0003: Translation Strategy — Hybrid Client/Server

**Status**: Accepted
**Date**: 2024-01-15
**Deciders**: @core-team, @i18n-team
**Technical Story**: #14

## Context and Problem Statement

Platform must support **40+ languages** including RTL (Arabic, Persian, Urdu, Hebrew, Kurdish, Pashto) for:
- UI (menus, forms, notifications)
- User-generated content (campaign descriptions, chat messages, comments)
- Official documents (press releases, legal texts, infographics)
- Real-time chat (Matrix rooms)

Requirements:
- **Privacy**: User content never leaves client for translation without consent
- **Quality**: Human-reviewed for official content; MT acceptable for chat with disclaimer
- **Performance**: <200ms UI translation, <2s chat message translation
- **Offline**: Basic UI works offline (PWA)
- **Cost**: Sustainable for donor-funded project

## Decision Drivers

- **Data Sovereignty**: User messages are sensitive (opSec)
- **Language Coverage**: 40+ langs, many low-resource (Kurdish, Pashto)
- **RTL Support**: Proper bidi handling, font fallback
- **Cost Control**: No per-character API fees at scale
- **Quality Tiers**: Official ≠ Chat ≠ UI
- **Extensibility**: Community can contribute translations

## Considered Options

### Option 1: Cloud Translation APIs (Google, DeepL, Azure, AWS)

**Pros:**
- Best quality for high-resource languages
- Simple integration
- Auto-scaling

**Cons:**
- **Privacy violation**: All content sent to third party
- **Cost**: $20-40/M chars → unsustainable at scale
- **Censorship**: APIs block/flag "sensitive" content (Palestine, Gaza)
- **Vendor lock-in**
- **No offline**

### Option 2: Self-Hosted LibreTranslate (Argos Translate)

**Pros:**
- **Privacy**: On-premise, no data leaves
- **Cost**: Fixed compute cost, no per-char fees
- **Open Source**: AGPL, auditable
- **Offline-capable**: Models cached locally
- **Custom models**: Can fine-tune for domain

**Cons:**
- Quality lower for low-resource languages
- GPU needed for speed (CPU ~5x slower)
- Model size: ~500MB per language pair
- Maintenance burden

### Option 3: Client-Side (Bergamot / Firefox Translations)

**Pros:**
- **Maximum privacy**: Never leaves device
- **Zero server cost**
- **Offline**: Works fully offline
- **No latency**: Local inference

**Cons:**
- Model size: ~10-50MB per language pair (download on demand)
- Quality lower than server models
- Mobile battery/CPU impact
- Limited language pairs (mostly EU langs)
- No Persian, Kurdish, Pashto, Urdu yet

### Option 4: Hybrid Tiered Strategy

**Pros:**
- **Official content**: Human translation → reviewed → stored
- **UI**: Build-time compilation (next-intl) + client-side fallback
- **Chat (Matrix)**: Client-side Bergamot for supported langs, server-side LibreTranslate for others, user opt-in
- **User content (campaigns)**: Author chooses — human, MT + review, or MT with disclaimer

**Cons:**
- Complex implementation
- Multiple systems to maintain
- Consistency across tiers

## Decision Outcome

Chosen option: **Option 4 — Hybrid Tiered Strategy**

### Tier Definitions

| Tier | Content | Method | Privacy | Quality | Cost |
|------|---------|--------|---------|---------|------|
| **T0: Official** | Press releases, legal docs, infographics | Human (professional + community review) | N/A (public) | Highest | Grant-funded |
| **T1: UI** | Menus, buttons, forms, errors | Build-time (next-intl) + Bergamot runtime fallback | Client-only | High | Dev time |
| **T2: Chat** | Matrix messages | Bergamot (supported) → LibreTranslate (opt-in) | Default client, opt-in server | Medium | Compute |
| **T3: User Content** | Campaign desc, comments, petitions | Author selects: Human / MT+Review / MT+Disclaimer | User choice | Variable | Mixed |

### Positive Consequences

- **Privacy by default**: Chat translation never leaves device unless user enables server fallback
- **Cost sustainable**: No per-char fees, fixed GPU instances
- **Quality where it matters**: Official docs human-translated
- **Offline-first**: UI works fully offline (PWA + Bergamot models cached)
- **Community powered**: Translation platform (Weblate/Crowdin) for T0/T1

### Negative Consequences

- **Complexity**: Three translation pipelines
- **Inconsistency risk**: Same term translated differently across tiers
- **Low-resource langs**: Kurdish, Pashto, Urdu only via LibreTranslate (quality lower)
- **Model management**: Bergamot models downloaded on demand (bandwidth)

## Implementation Plan

### 1. UI Translation (T1) — `packages/i18n`

```typescript
// Structure
packages/i18n/
├── src/
│   ├── locales/
│   │   ├── tr.json      // Source language (Turkish)
│   │   ├── en.json
│   │   ├── ar.json
│   │   ├── fa.json
│   │   └── ... (40+)
│   ├── rtl.ts           // RTL utilities
│   ├── plural.ts        // CLDR plural rules
│   └── index.ts         // Export helpers
├── scripts/
│   ├── extract.ts       // next-intl extract
│   ├── validate.ts      // Check missing keys
│   └── sync-weblate.ts  // Push/pull Weblate
```

- **Source language**: Turkish (core team primary)
- **Format**: JSON (flat keys) → compiled to ES modules
- **RTL**: `dir="auto"` on root, `packages/i18n/rtl.ts` helpers
- **Fonts**: `Noto Sans` + `Noto Naskh Arabic` + `Vazirmatn` (variable fonts, self-hosted)
- **Build-time**: `next-intl` compiles to locale chunks
- **Runtime fallback**: Bergamot WASM for missing keys (dev mode only)

### 2. Official Content (T0) — Weblate + Human Review

- **Platform**: Self-hosted Weblate (`translate.gaza-action.global`)
- **Workflow**:
  1. Source (TR/EN) → Weblate component
  2. Translators (volunteers + paid for critical langs)
  3. Review: 2 native speakers approve
  4. Export → `packages/i18n/locales/` + CMS for docs
- **Glossary**: Shared termbase (Gaza, Nakba, Intifada, Boycott, Ceasefire, Apartheid, etc.)
- **Memory**: Translation memory shared across components

### 3. Chat Translation (T2) — Matrix Bot + Bergamot

**Architecture**:
```
Matrix Room
    │
    ├── User sends message (lang: auto-detected)
    │
    ├── Bergamot (Client-side, Element Web widget)
    │   ├── WASM model loaded on demand (IndexedDB cached)
    │   ├── Translates locally → shows inline
    │   └── Adds `m.translation` relation (MSC3882)
    │
    └── If Bergamot unsupported lang OR user enables "Server Translation"
        ├── Matrix Bot (server-side)
        │   ├── Receives via `m.room.message` listener
        │   ├── Calls LibreTranslate API (internal, no external)
        │   ├── Posts translation as `m.translation` relation
        │   └── Logs: only message ID, lang pair, timestamp (no content)
        │
        └── User sees "Translated by server ⚠️" indicator
```

**LibreTranslate Deployment**:
- 1 GPU instance (T4/A10G) per region (TR, DE, US)
- Models pre-loaded: `en,tr,ar,de,fr,es,fa,ur,ku,ps,he,ru,zh,pt,hi,bn,id,sw,am,ti,om,so`
- API: `POST /translate` with `q`, `source`, `target`, `format: text`
- Rate limit: 100 req/min/user, 1000 req/min/instance

**Bergamot Models**:
- Hosted on `cdn.gaza-action.global/bergamot/`
- Language pairs: `en↔{tr,ar,de,fr,es,fa,ur,ru,zh,pt,hi}`
- Download on first use (~15MB), cached in IndexedDB
- Fallback to LibreTranslate if model missing

### 4. User Content Translation (T3) — Author Choice

**Campaign Creation Flow**:
```
Author writes in source language
    │
    ├── "Add Translation" button
    │   ├── Select target language
    │   ├── Choose method:
    │   │   ├── 🤖 Machine Translation (LibreTranslate) + "Review & Edit"
    │   │   ├── 👥 Community Translation (link to Weblate component)
    │   │   └── ✍️ Write Manually
    │   └── Save → stored as `translations.{locale}` field
    │
    └── Publish → Frontend shows language switcher with badge:
        [TR 🇹🇷] [EN 🇺🇸] [AR 🇸🇦 ⚠️ MT] [FA 🇮🇷 👥 Community]
```

**Disclaimer Badges**:
- `⚠️ MT` — Machine translated, not reviewed
- `👥 Community` — Translated by volunteers, reviewed by 1+
- `✅ Verified` — Professional + 2 native reviewer approval

### 5. RTL & Typography

```css
/* packages/ui-components/src/globals.css */
:root {
  --font-sans: 'Noto Sans Variable', system-ui, sans-serif;
  --font-arabic: 'Noto Naskh Arabic Variable', 'Noto Sans Arabic', sans-serif;
  --font-farsi: 'Vazirmatn Variable', 'Noto Sans Arabic', sans-serif;
  --font-urdu: 'Noto Nastaliq Urdu Variable', 'Noto Sans Arabic', sans-serif;
}

[dir="rtl"] {
  --font-sans: var(--font-arabic); /* fallback chain */
}

/* Logical properties throughout */
margin-inline-start, padding-inline-end, border-inline-start, etc.
```

**Bidi Handling**:
- `unicode-bidi: isolate` on user content containers
- `direction: rtl` on root for RTL locales
- `intl.Segmenter` for proper cursor/selection

### 6. Language Detection

- **UI**: `Accept-Language` header → match supported → fallback `tr`
- **Chat**: `CLD3` (compact) on client + `fasttext` on server
- **Content**: Author declares source language

## Links

- [LibreTranslate](https://github.com/LibreTranslate/LibreTranslate)
- [Bergamot/Firefox Translations](https://github.com/mozilla/bergamot)
- [next-intl](https://next-intl-docs.vercel.app/)
- [Weblate](https://weblate.org/)
- [MSC3882: Message Translations](https://github.com/matrix-org/matrix-spec-proposals/pull/3882)
- [CLDR Plural Rules](https://cldr.unicode.org/index/cldr-spec/plural-rules)
- [Unicode Bidi Algorithm](https://www.unicode.org/reports/tr9/)
- Related ADR: [0001-activitypub-federation.md](0001-activitypub-federation.md), [0002-matrix-chat.md](0002-matrix-chat.md)