# ADR 0002: Matrix for Encrypted Real-Time Coordination

**Status**: Accepted
**Date**: 2024-01-15
**Deciders**: @core-team
**Technical Story**: #13

## Context and Problem Statement

We need a real-time communication layer for:
- Coordinator/gönüllü coordination (planning protests, translating, verifying)
- Multi-language chat with auto-translation
- E2EE for opSec-sensitive discussions
- Persistent history with search
- Federation across instances (country-level spaces)
- Bot integration (translation, moderation, alerts)
- Mobile/desktop/web clients

## Decision Drivers

- **E2EE by Default**: No plaintext on servers, forward secrecy
- **Federation**: Instances run own homeservers, interoperate
- **Multi-language**: Native translation bot support
- **Spaces/Threads**: Hierarchical organization (Country > City > Topic)
- **Client Choice**: Element, FluffyChat, Cinny, SchildiChat, Hydrogen
- **Bots/Bridges**: Rich bot API, IRC/Discord/Telegram bridges if needed
- **Self-hostable**: Each instance controls its data
- **Auditability**: Open spec, multiple implementations

## Considered Options

### Option 1: Custom WebSocket + Signal Protocol

**Pros:**
- Tailored to our needs
- Can integrate tightly with ActivityPub identity

**Cons:**
- Reinventing Matrix (years of work)
- No client ecosystem
- No federation standard
- Security audit burden

### Option 2: XMPP (Jabber) + OMEMO

**Pros:**
- Mature, federated, E2EE (OMEMO)
- Lightweight, many server implementations (ejabberd, Prosody, MongooseIM)
- Good mobile clients (Conversations, Dino, Gajim)

**Cons:**
- Space/thread model less developed (MUC vs Spaces)
- Translation bot ecosystem smaller
- Modern UX clients fewer
- Less mindshare in dev community

### Option 3: Matrix (Synapse/Dendrite) + Element

**Pros:**
- Purpose-built for this: Spaces, Threads, E2EE, Federation, Bots
- Element Web/Desktop/Mobile polished
- Translation bots exist (matrix-translator, custom)
- Widget API for embedding in our frontend
- Identity mapping: `@user:instance.domain` ↔ ActivityPub Actor
- Sliding Sync (v3) for fast mobile sync
- MSC3881 (Threaded rooms) for campaign discussions
- Third-party rules for moderation automation

**Cons:**
- Synapse resource heavy (Python, RAM)
- Dendrite (Go) still maturing
- State resolution complexity at scale
- E2EE key management UX (cross-signing helps)

### Option 4: Hybrid (Matrix for Coord, Simple WebSocket for Notifications)

**Pros:**
- Matrix only where E2EE needed
- Lightweight push for alerts

**Cons:**
- Two systems again
- Notification fidelity loss

## Decision Outcome

Chosen option: **Option 3 — Matrix (Synapse + Element Web)**

### Rationale

1. **Spaces = Our Hierarchy**: `Country > City > Topic > Campaign` maps 1:1 to Matrix Spaces/Subspaces
2. **E2EE Default**: `m.room.encryption` algorithm `m.megolm.v1.aes-sha2` — no config needed
3. **Translation**: `matrix-translator` bot or custom bot using LibreTranslate API in each room
4. **Widget Embedding**: Our frontend embeds Element Web widget for `/campaign/:id/chat` — seamless UX
5. **Identity Bridge**: Core API creates Matrix user for each ActivityPub Actor, links via `mxid` property
6. **Moderation Tools**: Redaction, ban, room upgrade, third-party rules (automod)

### Positive Consequences

- Best-in-class E2EE UX (cross-signing, QR verification)
- Rich client choice for volunteers
- Bot ecosystem for automation
- Federation = instance sovereignty
- Persistent, searchable history

### Negative Consequences

- Synapse RAM/CPU hungry (mitigate: workers, Dendrite migration path)
- State resolution bugs possible at scale (mitigate: room version 10+, linearized PDUs)
- E2EE key backup UX still friction point (mitigate: cross-signing + security key)

## Implementation Plan

1. **Infrastructure**:
   - Synapse main + `federation_sender` + `synchrotron` workers
   - PostgreSQL shared with Core API (separate schema)
   - Redis for caching, presence
   - TURN server (coturn) for VoIP (optional)

2. **Space Hierarchy Provisioning** (Core API → Synapse Admin API):
   ```
   Gaza Action (Space)
   ├── Türkiye (Space)
   │   ├── İstanbul (Space)
   │   │   ├── Kadıköy (Room)
   │   │   └── Beşiktaş (Room)
   │   └── Ankara (Space)
   ├── Deutschland (Space)
   │   ├── Berlin (Space)
   │   └── NRW (Space)
   ├── Global Campaigns (Space)
   │   ├── #boycott-hp (Room)
   │   └── #ceasefire-petition (Room)
   └── Coordination (Space)
       ├── Translators (Room)
       ├── Moderators (Room, encrypted)
       └── Tech (Room)
   ```

3. **Translation Bot** (`apps/matrix-bots/translator`):
   - Listens to `m.room.message` in configured rooms
   - Detects language (fasttext/CLD3)
   - Calls LibreTranslate API
   - Replies with `m.translation` relation (MSC3882)
   - User preference: target language per room/account

4. **Moderation Bot** (`apps/matrix-bots/moderation`):
   - Third-party rules server for spam/abuse
   - Auto-redact reported content (threshold)
   - Ban propagation across instance spaces
   - Integration with Core API user trust levels

5. **Alert Bot** (`apps/matrix-bots/alerts`):
   - Subscribes to Core API `gaza:Alert` activities
   - Posts to `#alerts:instance.domain` room
   - Push notifications via `m.push_rules`

6. **Frontend Integration**:
   - Element Web widget: `<matrix-chat roomId="!campaign:instance.domain">`
   - SSO: Core API issues OpenID Connect token → Element Web auto-login
   - Deep links: `https://app.gaza-action.tr/campaign/123/chat` → opens widget

7. **OpSec Hardening**:
   - `m.room.encryption` forced on all coordination rooms
   - `m.room.history_visibility: joined`
   - `m.room.guest_access: forbidden`
   - Retention policies: 90 days for coord, 1 year for public
   - No logging of message content (only metadata for abuse)

## Links

- [Matrix Spec](https://matrix.org/docs/spec/)
- [Synapse Admin API](https://matrix-org.github.io/synapse/latest/admin_api/index.html)
- [Element Web Widget API](https://github.com/vector-im/element-web/blob/develop/docs/widget_api.md)
- [MSC3882: Message Translations](https://github.com/matrix-org/matrix-spec-proposals/pull/3882)
- [MSC3881: Threads](https://github.com/matrix-org/matrix-spec-proposals/pull/3881)
- Related ADR: [0001-activitypub-federation.md](0001-activitypub-federation.md), [0003-translation-strategy.md](0003-translation-strategy.md)