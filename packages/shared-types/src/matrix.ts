/**
 * Matrix Types
 * Types for Matrix integration (Synapse, Element, Bots)
 */

import type { UUID, ISODateString, URLString } from './index';

// ==========================================
// MATRIX IDENTIFIERS
// ==========================================

export type MatrixUserId = string & { readonly __brand: unique symbol }; // @user:domain
export type MatrixRoomId = string & { readonly __brand: unique symbol }; // !roomId:domain
export type MatrixRoomAlias = string & { readonly __brand: unique symbol }; // #alias:domain
export type MatrixEventId = string & { readonly __brand: unique symbol }; // $eventId:domain
export type MatrixSpaceId = MatrixRoomId; // Spaces are rooms with m.space type

export function matrixUserId(id: string): MatrixUserId {
  return id as MatrixUserId;
}

export function matrixRoomId(id: string): MatrixRoomId {
  return id as MatrixRoomId;
}

export function matrixRoomAlias(alias: string): MatrixRoomAlias {
  return alias as MatrixRoomAlias;
}

export function matrixEventId(id: string): MatrixEventId {
  return id as MatrixEventId;
}

// ==========================================
// MATRIX EVENTS
// ==========================================

export interface MatrixEvent<T = Record<string, unknown>> {
  event_id: MatrixEventId;
  type: string;
  room_id: MatrixRoomId;
  sender: MatrixUserId;
  origin_server_ts: number;
  unsigned?: {
    age?: number;
    redacted_because?: MatrixEvent;
    transaction_id?: string;
    prev_content?: T;
    replaces_state?: MatrixEvent;
  };
  content: T;
  state_key?: string;
  hash?: Record<string, string>;
  signatures?: Record<string, Record<string, string>>;
}

export interface MatrixStateEvent<T = Record<string, unknown>> extends MatrixEvent<T> {
  state_key: string;
}

export interface MatrixRoomEvent<T = Record<string, unknown>> extends MatrixEvent<T> {
  // No state_key
}

// Common event content types
export interface MatrixMessageContent {
  msgtype: 'm.text' | 'm.notice' | 'm.emote' | 'm.image' | 'm.video' | 'm.audio' | 'm.file' | 'm.location' | 'm.sticker' | 'm.emote';
  body: string;
  format?: 'org.matrix.custom.html';
  formatted_body?: string;
  'm.relates_to'?: MatrixRelatesTo;
  'm.new_content'?: MatrixMessageContent;
  'm.hidden'?: boolean;
}

export interface MatrixRelatesTo {
  rel_type: 'm.annotation' | 'm.reference' | 'm.reply' | 'm.replace' | 'm.thread' | 'm.translation';
  event_id?: MatrixEventId;
  key?: string; // For emoji reactions
  in_reply_to?: { event_id: MatrixEventId };
  thread_id?: MatrixEventId; // MSC3440
}

export interface MatrixReactionContent {
  'm.relates_to': {
    rel_type: 'm.annotation';
    event_id: MatrixEventId;
    key: string; // emoji
  };
}

export interface MatrixRedactionContent {
  reason?: string;
  redacts: MatrixEventId;
}

export interface MatrixEncryptionContent {
  algorithm: 'm.megolm.v1.aes-sha2';
  sender_key: string;
  ciphertext: string;
  device_id: string;
  session_id: string;
}

export interface MatrixKeyVerificationContent {
  transaction_id: string;
  from_device: string;
  method: 'm.sas.v1' | 'm.qr_code.show.v1' | 'm.qr_code.scan.v1' | 'm.reciprocate.v1';
  key_agreement_protocols?: string[];
  hashes?: string[];
  message_authentication_codes?: string[];
  short_authentication_string?: string[];
  commit?: string;
  mac?: string;
  sas?: string;
}

// Room state events
export interface MatrixRoomCreateContent {
  creator: MatrixUserId;
  type?: string;
  room_version?: string;
  federate?: boolean;
  predecessor?: {
    room_id: MatrixRoomId;
    event_id: MatrixEventId;
  };
}

export interface MatrixRoomMemberContent {
  membership: 'join' | 'invite' | 'leave' | 'ban' | 'knock';
  displayname?: string;
  avatar_url?: URLString;
  is_direct?: boolean;
  reason?: string;
  'm.room.join_rules'?: string;
}

export interface MatrixRoomEncryptionContent {
  algorithm: 'm.megolm.v1.aes-sha2';
  rotation_period_ms?: number;
  rotation_period_msgs?: number;
}

export interface MatrixRoomHistoryVisibilityContent {
  history_visibility: 'invited' | 'joined' | 'shared' | 'world_readable';
}

export interface MatrixRoomGuestAccessContent {
  guest_access: 'can_join' | 'forbidden';
}

export interface MatrixRoomJoinRulesContent {
  join_rules: 'public' | 'knock' | 'invite' | 'private';
  allow?: Array<{ type: 'm.room_server_acl'; room_server_acl: MatrixRoomServerAclContent }>;
}

export interface MatrixRoomServerAclContent {
  allow?: string[];
  deny?: string[];
}

export interface MatrixRoomCanonicalAliasContent {
  alias?: MatrixRoomAlias;
  alt_aliases?: MatrixRoomAlias[];
}

export interface MatrixRoomTopicContent {
  topic: string;
}

export interface MatrixRoomNameContent {
  name: string;
}

export interface MatrixRoomAvatarContent {
  url: URLString;
  info?: MatrixMediaInfo;
}

export interface MatrixRoomAliasesContent {
  aliases: MatrixRoomAlias[];
}

export interface MatrixRoomPinnedEventsContent {
  pinned: MatrixEventId[];
}

export interface MatrixRoomTombstoneContent {
  body: string;
  replacement_room: MatrixRoomId;
}

export interface MatrixSpaceChildContent {
  via?: string[];
  order?: string;
  suggested?: boolean;
}

// ==========================================
// MEDIA
// ==========================================

export interface MatrixMediaInfo {
  mimetype?: string;
  size?: number;
  w?: number;
  h?: number;
  duration?: number;
  thumbnail_url?: URLString;
  thumbnail_info?: MatrixMediaInfo;
  blurhash?: string;
}

// ==========================================
// SYNC / FILTERS
// ==========================================

export interface MatrixSyncResponse {
  next_batch: string;
  rooms: {
    join: Record<MatrixRoomId, MatrixRoomSync>;
    invite: Record<MatrixRoomId, MatrixRoomInvite>;
    leave: Record<MatrixRoomId, MatrixRoomLeave>;
  };
  presence?: MatrixPresenceEvent[];
  account_data?: MatrixEvent[];
  device_lists?: MatrixDeviceLists;
  device_one_time_keys_count?: Record<string, number>;
}

export interface MatrixRoomSync {
  summary?: {
    'm.heroes'?: MatrixUserId[];
    'm.joined_member_count'?: number;
    'm.invited_member_count'?: number;
  };
  timeline: {
    events: MatrixRoomEvent[];
    limited: boolean;
    prev_batch?: string;
  };
  state: {
    events: MatrixStateEvent[];
  };
  ephemeral: {
    events: MatrixEvent[];
  }
  account_data?: MatrixEvent[];
  unread_notifications?: {
    highlight_count: number;
    notification_count: number;
  };
}

export interface MatrixRoomInvite {
  invite_state: MatrixStateEvent[];
}

export interface MatrixRoomLeave {
  timeline: {
    events: MatrixRoomEvent[];
    limited: boolean;
    prev_batch?: string;
  };
  state: {
    events: MatrixStateEvent[];
  };
}

export interface MatrixPresenceEvent {
  type: 'm.presence';
  content: {
    presence: 'online' | 'offline' | 'unavailable';
    last_active_ago?: number;
    status_msg?: string;
    currently_active?: boolean;
  };
}

export interface MatrixDeviceLists {
  changed: MatrixUserId[];
  left: MatrixUserId[];
}

export interface MatrixFilter {
  room: {
    timeline: {
      limit?: number;
      types?: string[];
      not_types?: string[];
      not_senders?: MatrixUserId[];
      containts_url?: boolean;
    };
    state: {
      types?: string[];
      not_types?: string[];
    };
    ephemeral: {
      types?: string[];
      not_types?: string[];
    };
    account_data?: {
      types?: string[];
      not_types?: string[];
    };
  };
  presence: {
    types?: string[];
    not_types?: string[];
  };
  account_data?: {
    types?: string[];
    not_types?: string[];
  };
  event_format?: 'client' | 'federation';
  event_fields?: string[];
}

// ==========================================
// SPACES
// ==========================================

export interface MatrixSpaceSummary {
  space_id: MatrixSpaceId;
  name?: string;
  topic?: string;
  avatar_url?: URLString;
  canonical_alias?: MatrixRoomAlias;
  num_joined_members: number;
  children: MatrixSpaceChildSummary[];
}

export interface MatrixSpaceChildSummary {
  room_id: MatrixRoomId;
  name?: string;
  type: 'space' | 'room';
  order?: string;
  suggested?: boolean;
  num_joined_members?: number;
  avatar_url?: URLString;
}

// ==========================================
// WIDGETS
// ==========================================

export interface MatrixWidgetApi {
  // Element Web Widget API
  // https://github.com/vector-im/element-web/blob/develop/docs/widget_api.md
  send: (event: WidgetEvent) => Promise<void>;
  on: (event: string, handler: (data: unknown) => void) => void;
  off: (event: string, handler: (data: unknown) => void) => void;
  requestCapabilities: () => Promise<WidgetCapabilities>;
  requestAuth: (capabilities: string[]) => Promise<WidgetAuthResponse>;
}

export interface WidgetEvent {
  type: string;
  payload: Record<string, unknown>;
}

export interface WidgetCapabilities {
  user: {
    user_id: MatrixUserId;
    display_name?: string;
    avatar_url?: URLString;
    is_guest: boolean;
  };
  room: {
    room_id: MatrixRoomId;
    name?: string;
    topic?: string;
    avatar_url?: URLString;
  };
  widget: {
    widget_id: string;
    widget_url: URLString;
  };
  matrix: {
    homeserver: URLString;
    access_token: string;
  };
}

export interface WidgetAuthResponse {
  access_token: string;
  expires_in: number;
  token_type: 'Bearer';
}

export interface GazaActionWidgetPayload {
  type: 'gaza_action.open_campaign' | 'gaza_action.open_action' | 'gaza_action.sign_petition' | 'gaza_action.join_event';
  campaignId?: UUID;
  actionId?: UUID;
  actionType?: string;
}

// ==========================================
// BOTS
// ==========================================

export interface MatrixBotConfig {
  userId: MatrixUserId;
  accessToken: string;
  deviceId: string;
  homeserverUrl: URLString;
  storePath: string;
  encryption: {
    enabled: boolean;
    pickleKey: string;
    pickleMode: 'file' | 'memory' | 'indexeddb';
  };
  sync: {
    filter: MatrixFilter;
    timeout: number;
    fullState: boolean;
  };
  rooms: {
    autoJoin: boolean;
    ignoreInvitesFrom: MatrixUserId[];
    leaveOnKick: boolean;
  };
  commands: {
    prefix: string;
    adminUsers: MatrixUserId[];
    rateLimit: {
      windowMs: number;
      maxRequests: number;
    };
  };
}

export interface BotCommand {
  name: string;
  aliases?: string[];
  description: string;
  usage: string;
  adminOnly?: boolean;
  handler: (context: BotCommandContext) => Promise<void>;
}

export interface BotCommandContext {
  bot: MatrixBot;
  roomId: MatrixRoomId;
  sender: MatrixUserId;
  args: string[];
  rawContent: string;
  event: MatrixEvent;
  reply: (text: string, options?: { formatted?: boolean; markdown?: boolean }) => Promise<void>;
  react: (emoji: string) => Promise<void>;
  redact: () => Promise<void>;
}

export interface MatrixBot {
  client: any; // matrix-js-sdk Client
  config: MatrixBotConfig;
  commandRegistry: Map<string, BotCommand>;
  start: () => Promise<void>;
  stop: () => Promise<void>;
  sendMessage: (roomId: MatrixRoomId, content: MatrixMessageContent) => Promise<MatrixEventId>;
  sendNotice: (roomId: MatrixRoomId, body: string) => Promise<MatrixEventId>;
  redactEvent: (roomId: MatrixRoomId, eventId: MatrixEventId, reason?: string) => Promise<void>;
  joinRoom: (roomIdOrAlias: MatrixRoomId | MatrixRoomAlias) => Promise<MatrixRoomId>;
  leaveRoom: (roomId: MatrixRoomId) => Promise<void>;
  inviteUser: (roomId: MatrixRoomId, userId: MatrixUserId) => Promise<void>;
  kickUser: (roomId: MatrixRoomId, userId: MatrixUserId, reason?: string) => Promise<void>;
  banUser: (roomId: MatrixRoomId, userId: MatrixUserId, reason?: string) => Promise<void>;
  unbanUser: (roomId: MatrixRoomId, userId: MatrixUserId) => Promise<void>;
  setRoomTopic: (roomId: MatrixRoomId, topic: string) => Promise<void>;
  setRoomName: (roomId: MatrixRoomId, name: string) => Promise<void>;
  setRoomAlias: (roomId: MatrixRoomId, alias: MatrixRoomAlias) => Promise<void>;
  createRoom: (options: CreateRoomOptions) => Promise<MatrixRoomId>;
  createSpace: (options: CreateSpaceOptions) => Promise<MatrixSpaceId>;
  addSpaceChild: (spaceId: MatrixSpaceId, childId: MatrixRoomId, options?: SpaceChildOptions) => Promise<void>;
  removeSpaceChild: (spaceId: MatrixSpaceId, childId: MatrixRoomId) => Promise<void>;
  getSpaceHierarchy: (spaceId: MatrixSpaceId) => Promise<MatrixSpaceHierarchy>;
  registerCommand: (command: BotCommand) => void;
  unregisterCommand: (name: string) => void;
}

export interface CreateRoomOptions {
  name: string;
  topic?: string;
  preset: 'public_chat' | 'private_chat' | 'trusted_private_chat';
  creationContent?: Record<string, unknown>;
  initialState?: MatrixStateEvent[];
  invite?: MatrixUserId[];
  roomAliasName?: string;
  isSpace?: boolean;
  parentSpaceId?: MatrixSpaceId;
}

export interface CreateSpaceOptions {
  name: string;
  topic?: string;
  avatarUrl?: URLString;
  roomAliasName?: string;
  parentSpaceId?: MatrixSpaceId;
}

export interface SpaceChildOptions {
  order?: string;
  suggested?: boolean;
  via?: string[];
}

// ==========================================
// TRANSLATION BOT
// ==========================================

export interface TranslationBotConfig extends MatrixBotConfig {
  translation: {
    provider: 'libretranslate' | 'bergamot' | 'hybrid';
    libretranslateUrl: URLString;
    libretranslateApiKey?: string;
    bergamotModelsPath: string;
    defaultTargetLang: string;
    supportedLangs: string[];
    autoDetectSource: boolean;
    cacheTranslations: boolean;
    cacheTtlSeconds: number;
  };
  rooms: {
    translateAll: boolean;
    roomConfigs: Record<MatrixRoomId, RoomTranslationConfig>;
  };
}

export interface RoomTranslationConfig {
  enabled: boolean;
  sourceLangs?: string[];
  targetLang: string;
  showOriginal: boolean;
  showTranslation: boolean;
  useServer: boolean;
  customGlossary?: Record<string, string>;
}

export interface TranslationEvent {
  type: 'translation';
  originalEventId: MatrixEventId;
  roomId: MatrixRoomId;
  sender: MatrixUserId;
  originalText: string;
  translatedText: string;
  sourceLang: string;
  targetLang: string;
  method: 'bergamot' | 'libretranslate';
  confidence?: number;
  timestamp: ISODateString;
}

// ==========================================
// MODERATION BOT
// ==========================================

export interface ModerationBotConfig extends MatrixBotConfig {
  moderation: {
    autoRedact: boolean;
    redactThreshold: number; // Number of reports before auto-redact
    bannedWords: string[];
    bannedPatterns: RegExp[];
    spamThreshold: number;
    inviteSpamProtection: boolean;
    joinRulesEnforcement: boolean;
    reportRoomId: MatrixRoomId;
    adminUsers: MatrixUserId[];
  };
}

export interface ModerationReport {
  id: UUID;
  roomId: MatrixRoomId;
  reporterId: MatrixUserId;
  reportedUserId: MatrixUserId;
  reportedEventId: MatrixEventId;
  reason: string;
  timestamp: ISODateString;
  status: 'pending' | 'reviewed' | 'actioned' | 'dismissed';
  actionTaken?: 'redact' | 'ban' | 'kick' | 'warn' | 'none';
}

// ==========================================
// ALERT BOT
// ==========================================

export interface AlertBotConfig extends MatrixBotConfig {
  alerts: {
    source: 'api' | 'webhook' | 'matrix';
    webhookSecret?: string;
    alertRoomId: MatrixRoomId;
    severityLevels: ('info' | 'warning' | 'critical' | 'emergency')[];
    categories: string[];
    regions: string[];
    template: string; // Mustache template
    cooldownSeconds: number;
  };
}

export interface AlertPayload {
  id: UUID;
  title: string;
  summary: string;
  severity: 'info' | 'warning' | 'critical' | 'emergency';
  category: string;
  regions?: string[];
  actionRequired: boolean;
  actionUrl?: URLString;
  actionText?: string;
  source: URLString;
  confidence: 'low' | 'medium' | 'high' | 'verified';
  expiresAt?: ISODateString;
  metadata?: Record<string, unknown>;
}

// ==========================================
// SYNAPSE ADMIN API
// ==========================================

export interface SynapseUser {
  name: MatrixUserId;
  is_guest: boolean;
  admin: boolean;
  user_type: 'regular' | 'bot' | 'support' | 'server_notice';
  deactivated: boolean;
  displayname?: string;
  avatar_url?: URLString;
  creation_ts: number;
  apps?: Record<string, boolean>;
}

export interface SynapseRoom {
  room_id: MatrixRoomId;
  name?: string;
  canonical_alias?: MatrixRoomAlias;
  joined_members: number;
  joined_local_members: number;
  version: string;
  creator: MatrixUserId;
  encryption: string | null;
  federatable: boolean;
  public: boolean;
  join_rules: 'public' | 'knock' | 'invite' | 'private';
  guest_access: 'can_join' | 'forbidden';
  history_visibility: 'invited' | 'joined' | 'shared' | 'world_readable';
  state_events: number;
}

export interface SynapseRoomDetail extends SynapseRoom {
  topic?: string;
  avatar_url?: URLString;
  aliases: MatrixRoomAlias[];
  max_members?: number;
  joined_local_devices: number;
  summary: {
    'm.heroes': MatrixUserId[];
    'm.joined_member_count': number;
    'm.invited_member_count': number;
  };
}

export interface SynapseMediaStats {
  media_count: number;
  media_length: number;
  users_media_count: number;
  users_media_length: number;
  remote_media_count: number;
  remote_media_length: number;
}

export interface SynapseStats {
  users: {
    total: number;
    active_last_hour: number;
    active_last_day: number;
    active_last_month: number;
  };
  rooms: {
    total: number;
    joined: number;
    local: number;
    remote: number;
  };
  federation: {
    sent: number;
    received: number;
    failed: number;
  };
  media: SynapseMediaStats;
}