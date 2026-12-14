# ADR 0001: ActivityPub Federation for Instance Interoperability

**Status**: Accepted
**Date**: 2024-01-15
**Deciders**: @core-team
**Technical Story**: #12

## Context and Problem Statement

We need a protocol for inter-instance communication that:
- Allows each instance (country/community) full sovereignty over data, moderation, legal compliance
- Enables global actions (boycotts, campaigns, petitions) to propagate across instances
- Resists censorship and single points of failure
- Supports pseudonymous identities without central registry
- Works with existing fediverse tooling (Mastodon, Lemmy, etc.)

## Decision Drivers

- **Sovereignty**: Each instance must own its data and moderation
- **Censorship Resistance**: No central authority can shut down the network
- **Interoperability**: Must work with existing ActivityPub implementations
- **Privacy**: Pseudonymous accounts, minimal metadata leakage
- **Scalability**: Support 100+ instances, 1M+ actors
- **Legal Compliance**: Each instance follows local laws (KVKK, GDPR, etc.)

## Considered Options

### Option 1: Custom P2P Protocol (libp2p/bitwap)

**Pros:**
- Full control over protocol design
- Native encryption, no metadata leakage
- Can optimize for our specific use cases

**Cons:**
- High implementation burden
- No existing tooling/clients
- Hard to bootstrap network effect
- NAT traversal complexity
- Security audit surface area huge

### Option 2: Matrix Federation (Room-based)

**Pros:**
- E2EE by default
- Rich real-time features
- Good client ecosystem (Element, FluffyChat, etc.)
- Spaces/hierarchies map to our country/topic structure

**Cons:**
- Room-based, not actor-based (harder for "follow campaign" semantics)
- Federation protocol complex, home server heavy
- Not designed for public broadcast/announce patterns
- State resolution conflicts at scale

### Option 3: ActivityPub (W3C Standard)

**Pros:**
- W3C standard, battle-tested (Mastodon 10M+ users)
- Actor-based model fits: Person/Organization → Campaign/Petition/Boycott
- `Follow`/`Like`/`Announce`/`Create` map naturally to our actions
- Existing clients can consume our content (Mastodon, Friendica, etc.)
- Lightweight HTTP + JSON-LD
- `inbox`/`outbox` model enables push federation
- HTTP Signatures for auth, key rotation supported
- Extensible vocabulary (we define `gaza:Action`, `gaza:Campaign`, etc.)

**Cons:**
- No built-in E2EE (metadata public)
- JSON-LD complexity
- HTTP-based (correlation attacks possible)
- Instance blocking/federation politics

### Option 4: Hybrid (ActivityPub + Matrix)

**Pros:**
- ActivityPub for public federation (campaigns, boycotts, announcements)
- Matrix for private coordination (E2EE chat, planning, translation)
- Best of both worlds

**Cons:**
- Two protocols to maintain
- Identity mapping complexity (Actor ↔ Matrix ID)
- More infrastructure

## Decision Outcome

Chosen option: **Option 4 — Hybrid (ActivityPub + Matrix)**

### Rationale

1. **Public federation = ActivityPub**: Campaigns, petitions, boycott lists, emergency alerts are *public broadcast* — ActivityPub's `Create` + `Announce` model is perfect. Other fediverse platforms can boost our actions.

2. **Private coordination = Matrix**: Planning, translation workflows, moderator discussions, opSec-sensitive comms need E2EE. Matrix Spaces map to our country/topic structure naturally.

3. **Identity Bridge**: Each ActivityPub Actor has a linked Matrix ID (`@actor:instance.domain`). Core API manages the binding.

### Positive Consequences

- Leverages massive existing fediverse network for reach
- E2EE where it matters (coordination)
- Standard tooling works (Mastodon clients can follow campaigns)
- Instance sovereignty preserved
- Legal compliance per-instance

### Negative Consequences

- Two federation protocols to secure, monitor, update
- Identity mapping requires careful design (impersonation risk)
- More operational complexity

## Implementation Plan

1. **Core API implements ActivityPub Server**:
   - `Actor` (Person, Organization, Service)
   - `Object` types: `gaza:Campaign`, `gaza:Petition`, `gaza:Boycott`, `gaza:Event`, `gaza:Alert`
   - `inbox`/`outbox` with HTTP Signature verification
   - WebFinger, NodeInfo, `/.well-known/activitypub`
   - Allowlist-based federation (moderator approve first hop)

2. **Vocabulary Definition** (`docs/spec/vocabulary.jsonld`):
   - Extend `as:Object` with Gaza-specific types
   - Define properties: `targetEntity`, `demand`, `deadline`, `signatureCount`, `geographicScope`

3. **Matrix Integration**:
   - Each Instance runs Synapse + Element Web
   - Core API provisions Matrix users via Admin API
   - Space hierarchy: `Country > City > Topic > Campaign`
   - Translation bots in each room

4. **Federation Policy** (`docs/spec/federation-policy.md`):
   - Instance allowlist/blocklist (moderator managed)
   - Rate limits per remote instance
   - Content warning for graphic media
   - Ephemeral content (alerts) TTL

5. **Client Support**:
   - Frontend renders ActivityPub objects natively
   - "Boost to Fediverse" button → `Announce` activity
   - Follow campaign from Mastodon → appears in user timeline

## Links

- [ActivityPub Spec](https://www.w3.org/TR/activitypub/)
- [ActivityPub Vocabulary](https://www.w3.org/TR/activitystreams-vocabulary/)
- [HTTP Signatures](https://tools.ietf.org/html/draft-cavage-http-signatures-12)
- [Federation Security Best Practices](https://github.com/w3c/activitypub/blob/main/best-practices.md)
- Related ADR: [0002-matrix-chat.md](0002-matrix-chat.md)