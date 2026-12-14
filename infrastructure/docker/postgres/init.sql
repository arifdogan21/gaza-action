-- Gaza Action Platform — PostgreSQL Initialization
-- Runs on first container startup

-- ==========================================
-- EXTENSIONS
-- ==========================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "btree_gin";
CREATE EXTENSION IF NOT EXISTS "citext";

-- ==========================================
-- SCHEMAS
-- ==========================================
CREATE SCHEMA IF NOT EXISTS gaza_action;
CREATE SCHEMA IF NOT EXISTS synapse;
CREATE SCHEMA IF NOT EXISTS audit;

-- ==========================================
-- ROLES
-- ==========================================
-- Application role (limited privileges)
DO $$ BEGIN
    CREATE ROLE gaza_action_app WITH LOGIN PASSWORD 'dev_password_change_in_prod';
EXCEPTION WHEN duplicate_object THEN
    NULL;
END $$;

GRANT USAGE ON SCHEMA gaza_action TO gaza_action_app;
GRANT USAGE ON SCHEMA audit TO gaza_action_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA gaza_action GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO gaza_action_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA audit GRANT INSERT ON TABLES TO gaza_action_app;

-- Migration role (for goose)
DO $$ BEGIN
    CREATE ROLE gaza_action_migrate WITH LOGIN PASSWORD 'dev_password_change_in_prod';
EXCEPTION WHEN duplicate_object THEN
    NULL;
END $$;

GRANT ALL ON SCHEMA gaza_action TO gaza_action_migrate;
GRANT ALL ON SCHEMA audit TO gaza_action_migrate;

-- Synapse role
DO $$ BEGIN
    CREATE ROLE synapse_user WITH LOGIN PASSWORD 'dev_password_change_in_prod';
EXCEPTION WHEN duplicate_object THEN
    NULL;
END $$;

GRANT ALL ON SCHEMA synapse TO synapse_user;

-- ==========================================
-- CORE TABLES (gaza_action schema)
-- ==========================================

-- Actors (ActivityPub actors: Person, Organization, Service)
CREATE TABLE IF NOT EXISTS gaza_action.actors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ap_id TEXT UNIQUE NOT NULL,                    -- ActivityPub ID (https://instance.domain/actors/...)
    handle TEXT UNIQUE NOT NULL,                   -- Local handle (user@instance.domain)
    type TEXT NOT NULL CHECK (type IN ('Person', 'Organization', 'Service', 'Application')),
    name TEXT,
    preferred_username TEXT,
    summary TEXT,
    icon_url TEXT,
    image_url TEXT,
    inbox_url TEXT NOT NULL,
    outbox_url TEXT NOT NULL,
    followers_url TEXT,
    following_url TEXT,
    liked_url TEXT,
    public_key_pem TEXT NOT NULL,                  -- RSA public key for HTTP Signatures
    private_key_pem TEXT,                          -- Encrypted at rest (optional, for service actors)
    key_id TEXT NOT NULL,                          -- Key ID for rotation (e.g., "main-2024-01")
    is_local BOOLEAN NOT NULL DEFAULT true,
    is_active BOOLEAN NOT NULL DEFAULT true,
    trust_level SMALLINT NOT NULL DEFAULT 0,       -- -1=suspended, 0=new, 1=verified, 2=moderator, 3=admin
    matrix_user_id TEXT,                           -- Linked Matrix ID (@user:instance.domain)
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_seen_at TIMESTAMPTZ
);

CREATE INDEX idx_actors_ap_id ON gaza_action.actors(ap_id);
CREATE INDEX idx_actors_handle ON gaza_action.actors(handle);
CREATE INDEX idx_actors_is_local ON gaza_action.actors(is_local);
CREATE INDEX idx_actors_trust_level ON gaza_action.actors(trust_level);

-- Actions (Campaigns, Petitions, Boycotts, Events, Alerts)
CREATE TABLE IF NOT EXISTS gaza_action.actions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ap_id TEXT UNIQUE NOT NULL,                    -- ActivityPub ID
    type TEXT NOT NULL CHECK (type IN ('Campaign', 'Petition', 'Boycott', 'Event', 'Alert', 'Announcement')),
    title TEXT NOT NULL,
    summary TEXT,
    content TEXT,                                  -- Markdown/HTML content
    content_lang TEXT NOT NULL DEFAULT 'tr',       -- Source language
    author_id UUID NOT NULL REFERENCES gaza_action.actors(id),
    target_entity TEXT,                            -- Who/what is targeted (e.g., "HP", "Starbucks", "UN")
    demand TEXT,                                   -- What is demanded
    geographic_scope TEXT[],                       -- ['global', 'tr', 'de', 'ps'] etc.
    tags TEXT[],                                   -- ['boycott', 'ceasefire', 'medical-aid']
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived', 'completed', 'cancelled')),
    visibility TEXT NOT NULL DEFAULT 'public' CHECK (visibility IN ('public', 'unlisted', 'followers', 'private')),
    start_at TIMESTAMPTZ,
    end_at TIMESTAMPTZ,
    deadline_at TIMESTAMPTZ,
    signature_count BIGINT NOT NULL DEFAULT 0,
    goal_count BIGINT,
    metadata JSONB NOT NULL DEFAULT '{}',          -- Flexible extra data
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    published_at TIMESTAMPTZ
);

CREATE INDEX idx_actions_ap_id ON gaza_action.actions(ap_id);
CREATE INDEX idx_actions_type ON gaza_action.actions(type);
CREATE INDEX idx_actions_author ON gaza_action.actions(author_id);
CREATE INDEX idx_actions_status ON gaza_action.actions(status);
CREATE INDEX idx_actions_geo ON gaza_action.actions USING GIN (geographic_scope);
CREATE INDEX idx_actions_tags ON gaza_action.actions USING GIN (tags);
CREATE INDEX idx_actions_published ON gaza_action.actions(published_at) WHERE status = 'published';

-- Action Translations
CREATE TABLE IF NOT EXISTS gaza_action.action_translations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    action_id UUID NOT NULL REFERENCES gaza_action.actions(id) ON DELETE CASCADE,
    locale TEXT NOT NULL,                          -- 'en', 'ar', 'fa', etc.
    title TEXT NOT NULL,
    summary TEXT,
    content TEXT,
    translation_method TEXT NOT NULL CHECK (translation_method IN ('human', 'mt_reviewed', 'mt_raw', 'community')),
    translator_id UUID REFERENCES gaza_action.actors(id),
    reviewed_by UUID REFERENCES gaza_action.actors(id),
    reviewed_at TIMESTAMPTZ,
    quality_score SMALLINT CHECK (quality_score BETWEEN 0 AND 100),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (action_id, locale)
);

CREATE INDEX idx_action_translations_action ON gaza_action.action_translations(action_id);
CREATE INDEX idx_action_translations_locale ON gaza_action.action_translations(locale);

-- Signatures (Petition signatures, campaign supporters)
CREATE TABLE IF NOT EXISTS gaza_action.signatures (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    action_id UUID NOT NULL REFERENCES gaza_action.actions(id) ON DELETE CASCADE,
    actor_id UUID NOT NULL REFERENCES gaza_action.actors(id),
    signature_data JSONB NOT NULL DEFAULT '{}',    -- Ed25519 signature, timestamp, metadata
    is_verified BOOLEAN NOT NULL DEFAULT false,
    verified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (action_id, actor_id)
);

CREATE INDEX idx_signatures_action ON gaza_action.signatures(action_id);
CREATE INDEX idx_signatures_actor ON gaza_action.signatures(actor_id);
CREATE INDEX idx_signatures_verified ON gaza_action.signatures(is_verified);

-- Federation: Remote instances we federate with
CREATE TABLE IF NOT EXISTS gaza_action.federation_instances (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    domain TEXT UNIQUE NOT NULL,                   -- e.g., 'gaza-action.de', 'mastodon.social'
    display_name TEXT,
    description TEXT,
    software TEXT,                                 -- 'gaza-action', 'mastodon', 'pleroma', etc.
    version TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'blocked', 'suspended')),
    allowlist BOOLEAN NOT NULL DEFAULT false,      -- True = we allow their activities
    blocklist BOOLEAN NOT NULL DEFAULT false,      -- True = we reject their activities
    last_federation_at TIMESTAMPTZ,
    last_success_at TIMESTAMPTZ,
    error_count SMALLINT NOT NULL DEFAULT 0,
    last_error TEXT,
    metadata JSONB NOT NULL DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_federation_domain ON gaza_action.federation_instances(domain);
CREATE INDEX idx_federation_status ON gaza_action.federation_instances(status);

-- Federation: Inbox/Outbox activities (for debugging, deduplication)
CREATE TABLE IF NOT EXISTS gaza_action.federation_activities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ap_id TEXT UNIQUE NOT NULL,                    -- ActivityPub activity ID
    type TEXT NOT NULL,                            -- Create, Announce, Follow, Like, Delete, etc.
    actor_ap_id TEXT NOT NULL,                     -- Actor who performed activity
    object_ap_id TEXT,                             -- Object of activity
    target_ap_id TEXT,                             -- Target (for Announce)
    direction TEXT NOT NULL CHECK (direction IN ('inbound', 'outbound')),
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'delivered', 'failed', 'rejected')),
    payload JSONB NOT NULL,                        -- Full activity JSON
    signature_verified BOOLEAN NOT NULL DEFAULT false,
    retry_count SMALLINT NOT NULL DEFAULT 0,
    error TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    processed_at TIMESTAMPTZ
);

CREATE INDEX idx_fed_activities_ap_id ON gaza_action.federation_activities(ap_id);
CREATE INDEX idx_fed_activities_actor ON gaza_action.federation_activities(actor_ap_id);
CREATE INDEX idx_fed_activities_direction ON gaza_action.federation_activities(direction);
CREATE INDEX idx_fed_activities_status ON gaza_action.federation_activities(status);
CREATE INDEX idx_fed_activities_created ON gaza_action.federation_activities(created_at);

-- Nonce store for HTTP Signature replay protection
CREATE TABLE IF NOT EXISTS gaza_action.signature_nonces (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    key_id TEXT NOT NULL,                          -- Actor's key ID
    nonce TEXT NOT NULL,                           -- Nonce value
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (key_id, nonce)
);

CREATE INDEX idx_nonces_expires ON gaza_action.signature_nonces(expires_at);

-- Aid Map: Verified organizations and needs
CREATE TABLE IF NOT EXISTS gaza_action.aid_organizations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    description TEXT,
    website TEXT,
    contact_email TEXT,
    contact_phone TEXT,
    verified BOOLEAN NOT NULL DEFAULT false,
    verified_by UUID REFERENCES gaza_action.actors(id),
    verified_at TIMESTAMPTZ,
    verification_notes TEXT,
    transparency_url TEXT,                         -- Link to financial reports
    operational_areas TEXT[],                      -- ['medical', 'food', 'shelter', 'education']
    countries TEXT[],                              -- ['PS', 'LB', 'JO', 'EG', 'TR']
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS gaza_action.aid_needs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID REFERENCES gaza_action.aid_organizations(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    description TEXT,
    category TEXT NOT NULL,                        -- 'medical', 'food', 'water', 'shelter', 'education', 'cash'
    urgency TEXT NOT NULL DEFAULT 'medium' CHECK (urgency IN ('low', 'medium', 'high', 'critical')),
    location_lat DOUBLE PRECISION,
    location_lng DOUBLE PRECISION,
    location_name TEXT,                            -- 'Al-Shifa Hospital', 'Jabalia Camp'
    target_amount NUMERIC(20, 2),
    raised_amount NUMERIC(20, 2) NOT NULL DEFAULT 0,
    currency TEXT NOT NULL DEFAULT 'USD',
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'funded', 'closed', 'cancelled')),
    deadline_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_aid_needs_category ON gaza_action.aid_needs(category);
CREATE INDEX idx_aid_needs_status ON gaza_action.aid_needs(status);
CREATE INDEX idx_aid_needs_location ON gaza_action.aid_needs(location_lat, location_lng);

-- Audit log (append-only, for security/compliance)
CREATE TABLE IF NOT EXISTS audit.log (
    id BIGSERIAL PRIMARY KEY,
    event_type TEXT NOT NULL,                      -- 'actor.created', 'action.published', 'signature.verified', etc.
    actor_id UUID REFERENCES gaza_action.actors(id),
    resource_type TEXT,                            -- 'actor', 'action', 'signature', 'federation'
    resource_id UUID,
    ip_hash TEXT,                                  -- SHA256(ip + salt), not raw IP
    user_agent TEXT,
    metadata JSONB NOT NULL DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_event_type ON audit.log(event_type);
CREATE INDEX idx_audit_actor ON audit.log(actor_id);
CREATE INDEX idx_audit_resource ON audit.log(resource_type, resource_id);
CREATE INDEX idx_audit_created ON audit.log(created_at);

-- ==========================================
-- ROW LEVEL SECURITY (Optional, for multi-tenant)
-- ==========================================
-- ALTER TABLE gaza_action.actors ENABLE ROW LEVEL SECURITY;
-- CREATE POLICY actors_isolation ON gaza_action.actors USING (is_local = true OR current_user = 'gaza_action_app');

-- ==========================================
-- GRANTS
-- ==========================================
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA gaza_action TO gaza_action_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA gaza_action TO gaza_action_app;
GRANT INSERT ON ALL TABLES IN SCHEMA audit TO gaza_action_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA audit TO gaza_action_app;