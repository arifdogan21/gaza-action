/**
 * API Types
 * Request/Response types for REST and GraphQL APIs
 */

import type { UUID, ISODateString, URLString, PaginationParams, PaginatedResponse, Result, AppError } from './index';
import type { Actor, GazaActionBase, Campaign, Petition, Boycott, Event, Alert, Resource, Organization, Need } from './activitypub';

// ==========================================
// AUTH
// ==========================================

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  tokenType: 'Bearer';
}

export interface LoginRequest {
  handle: string; // username@domain
  password: string;
  totp?: string;
  rememberMe?: boolean;
}

export interface RegisterRequest {
  handle: string;
  email?: string;
  password: string;
  inviteCode?: string;
  locale?: string;
  acceptTerms: boolean;
}

export interface PasswordResetRequest {
  email: string;
}

export interface PasswordResetConfirm {
  token: string;
  password: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface SessionInfo {
  id: UUID;
  userId: UUID;
  deviceName?: string;
  deviceType?: 'desktop' | 'mobile' | 'tablet' | 'cli' | 'bot';
  ipHash: string;
  userAgent?: string;
  createdAt: ISODateString;
  lastActiveAt: ISODateString;
  expiresAt: ISODateString;
  revokedAt?: ISODateString;
}

// ==========================================
// ACTORS / USERS
// ==========================================

export interface ActorProfile {
  id: UUID;
  apId: URLString;
  handle: string;
  displayName?: string;
  bio?: string;
  avatarUrl?: URLString;
  bannerUrl?: URLString;
  isLocal: boolean;
  trustLevel: number;
  followerCount: number;
  followingCount: number;
  actionCount: number;
  createdAt: ISODateString;
  lastActiveAt?: ISODateString;
  matrixUserId?: string;
  preferredLocale: string;
  settings: ActorSettings;
}

export interface ActorSettings {
  locale: string;
  theme: 'light' | 'dark' | 'system';
  emailNotifications: boolean;
  pushNotifications: boolean;
  digestFrequency: 'never' | 'daily' | 'weekly';
  showOnlineStatus: boolean;
  allowDirectMessages: 'everyone' | 'followers' | 'none';
  contentWarningDefault: boolean;
  reduceMotion: boolean;
  highContrast: boolean;
}

export interface UpdateProfileRequest {
  displayName?: string;
  bio?: string;
  avatarUrl?: URLString;
  bannerUrl?: URLString;
  preferredLocale?: string;
  settings?: Partial<ActorSettings>;
}

export interface FollowRequest {
  targetHandle: string;
}

export interface BlockRequest {
  targetHandle: string;
  reason?: string;
}

// ==========================================
// ACTIONS (CAMPAIGNS, PETITIONS, etc.)
// ==========================================

export type ActionType = 'Campaign' | 'Petition' | 'Boycott' | 'Event' | 'Alert' | 'Resource' | 'Organization' | 'Need';
export type ActionStatus = 'draft' | 'published' | 'archived' | 'active' | 'completed' | 'cancelled' | 'paused';
export type ActionVisibility = 'public' | 'unlisted' | 'followers' | 'private';

export interface CreateActionRequest {
  type: ActionType;
  title: string;
  summary?: string;
  content?: string;
  contentLang: string;
  visibility: ActionVisibility;
  geographicScope?: string[];
  tags?: string[];
  scheduledAt?: ISODateString;
  // Type-specific fields
  targetEntity?: string;
  demands?: string[];
  deadlineAt?: ISODateString;
  goalCount?: number;
  startAt?: ISODateString;
  endAt?: ISODateString;
  location?: {
    name: string;
    latitude?: number;
    longitude?: number;
    online?: boolean;
    onlineUrl?: URLString;
  };
  severity?: 'info' | 'warning' | 'critical' | 'emergency';
  category?: string;
  urgency?: 'low' | 'medium' | 'high' | 'critical';
  targetAmount?: number;
  currency?: string;
  organizationId?: UUID;
}

export interface UpdateActionRequest {
  title?: string;
  summary?: string;
  content?: string;
  visibility?: ActionVisibility;
  status?: ActionStatus;
  geographicScope?: string[];
  tags?: string[];
  // Type-specific updates
  targetEntity?: string;
  demands?: string[];
  deadlineAt?: ISODateString;
  goalCount?: number;
  startAt?: ISODateString;
  endAt?: ISODateString;
  location?: {
    name: string;
    latitude?: number;
    longitude?: number;
    online?: boolean;
    onlineUrl?: URLString;
  };
}

export interface ActionFilters extends PaginationParams {
  type?: ActionType;
  status?: ActionStatus;
  authorId?: UUID;
  tag?: string;
  geographicScope?: string;
  locale?: string;
  search?: string;
  sortBy?: 'created' | 'updated' | 'popularity' | 'deadline' | 'signatureCount';
  sortOrder?: 'asc' | 'desc';
}

export interface ActionResponse {
  id: UUID;
  apId: URLString;
  type: ActionType;
  title: string;
  summary?: string;
  content?: string;
  contentLang: string;
  author: ActorProfile;
  status: ActionStatus;
  visibility: ActionVisibility;
  geographicScope: string[];
  tags: string[];
  signatureCount: number;
  goalCount?: number;
  translations: ActionTranslation[];
  createdAt: ISODateString;
  updatedAt: ISODateString;
  publishedAt?: ISODateString;
  // Type-specific
  targetEntity?: string;
  demands?: string[];
  deadlineAt?: ISODateString;
  goalCount?: number;
  startAt?: ISODateString;
  endAt?: ISODateString;
  location?: {
    name: string;
    latitude?: number;
    longitude?: number;
    online?: boolean;
    onlineUrl?: URLString;
  };
  severity?: 'info' | 'warning' | 'critical' | 'emergency';
  category?: string;
  urgency?: 'low' | 'medium' | 'high' | 'critical';
  targetAmount?: number;
  raisedAmount?: number;
  currency?: string;
  organizationId?: UUID;
}

export interface ActionTranslation {
  id: UUID;
  actionId: UUID;
  locale: string;
  title: string;
  summary?: string;
  content?: string;
  translationMethod: 'human' | 'mt_reviewed' | 'mt_raw' | 'community';
  translatorId?: UUID;
  reviewedBy?: UUID;
  reviewedAt?: ISODateString;
  qualityScore?: number;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface CreateTranslationRequest {
  actionId: UUID;
  locale: string;
  title: string;
  summary?: string;
  content?: string;
  translationMethod: 'human' | 'mt_reviewed' | 'mt_raw' | 'community';
}

// ==========================================
// SIGNATURES / SUPPORT
// ==========================================

export interface SignActionRequest {
  actionId: UUID;
  // For petitions/campaigns
  signatureData?: {
    publicKey: string;
    signature: string;
    timestamp: ISODateString;
    metadata?: Record<string, unknown>;
  };
  // For events
  attending?: boolean;
  // For boycotts
  committed?: boolean;
}

export interface SignatureResponse {
  id: UUID;
  actionId: UUID;
  actorId: UUID;
  actor: ActorProfile;
  verified: boolean;
  verifiedAt?: ISODateString;
  createdAt: ISODateString;
}

// ==========================================
// FEDERATION
// ==========================================

export interface InstanceInfo {
  domain: string;
  displayName?: string;
  description?: string;
  software: string;
  version: string;
  status: 'pending' | 'approved' | 'blocked' | 'suspended';
  allowlist: boolean;
  blocklist: boolean;
  uptime?: number;
  userCount?: number;
  actionCount?: number;
  lastCheckedAt?: ISODateString;
}

export interface InstanceModerationRequest {
  domain: string;
  action: 'approve' | 'block' | 'suspend' | 'allowlist' | 'blocklist';
  reason?: string;
}

export interface FederationStats {
  totalInstances: number;
  approvedInstances: number;
  blockedInstances: number;
  suspendedInstances: number;
  pendingInstances: number;
  totalRemoteActions: number;
  totalLocalActions: number;
  inboundPerHour: number;
  outboundPerHour: number;
  failedDeliveries: number;
}

// ==========================================
// AID MAP
// ==========================================

export interface AidOrganizationResponse {
  id: UUID;
  name: string;
  description?: string;
  website?: URLString;
  contactEmail?: string;
  contactPhone?: string;
  verified: boolean;
  verifiedAt?: ISODateString;
  transparencyUrl?: URLString;
  operationalAreas: string[];
  countries: string[];
  createdAt: ISODateString;
}

export interface CreateAidOrganizationRequest {
  name: string;
  description?: string;
  website?: URLString;
  contactEmail?: string;
  contactPhone?: string;
  transparencyUrl?: URLString;
  operationalAreas: string[];
  countries: string[];
}

export interface AidNeedResponse {
  id: UUID;
  organizationId?: UUID;
  organization?: AidOrganizationResponse;
  title: string;
  description?: string;
  category: string;
  urgency: 'low' | 'medium' | 'high' | 'critical';
  location?: {
    name: string;
    latitude: number;
    longitude: number;
  };
  targetAmount?: number;
  raisedAmount: number;
  currency: string;
  status: 'open' | 'funded' | 'closed' | 'cancelled';
  deadlineAt?: ISODateString;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface CreateAidNeedRequest {
  organizationId?: UUID;
  title: string;
  description?: string;
  category: string;
  urgency: 'low' | 'medium' | 'high' | 'critical';
  location?: {
    name: string;
    latitude: number;
    longitude: number;
  };
  targetAmount?: number;
  currency?: string;
  deadlineAt?: ISODateString;
}

export interface UpdateAidNeedRequest {
  title?: string;
  description?: string;
  category?: string;
  urgency?: 'low' | 'medium' | 'high' | 'critical';
  location?: {
    name: string;
    latitude: number;
    longitude: number;
  };
  targetAmount?: number;
  currency?: string;
  deadlineAt?: ISODateString;
  status?: 'open' | 'funded' | 'closed' | 'cancelled';
}

// ==========================================
// TRANSLATION
// ==========================================

export interface TranslationRequest {
  text: string;
  sourceLang: string;
  targetLang: string;
  context?: string;
  useServer?: boolean; // If false, use client-side (Bergamot)
}

export interface TranslationResponse {
  translatedText: string;
  sourceLang: string;
  targetLang: string;
  confidence?: number;
  method: 'bergamot' | 'libretranslate' | 'human';
  cached: boolean;
}

export interface SupportedLanguagesResponse {
  languages: Array<{
    code: string;
    name: string;
    nativeName: string;
    rtl: boolean;
    bergamotSupported: boolean;
    libretranslateSupported: boolean;
  }>;
}

// ==========================================
// MATRIX INTEGRATION
// ==========================================

export interface MatrixUserInfo {
  userId: string; // @user:domain
  displayName?: string;
  avatarUrl?: string;
  isGuest: boolean;
  admin: boolean;
  deactivated: boolean,
}

export interface MatrixRoomInfo {
  roomId: string;
  name?: string;
  topic?: string;
  avatarUrl?: string;
  canonicalAlias?: string;
  joinedMembersCount: number;
  joinedLocalMembersCount: number;
  version: string;
  creator: string;
  encryption: string | null;
  federationEnabled: boolean;
  guestAccess: 'can_join' | 'forbidden';
  historyVisibility: 'invited' | 'joined' | 'shared' | 'world_readable';
  joinRules: 'public' | 'knock' | 'invite' | 'private';
  stateEvents: MatrixStateEvent[];
}

export interface MatrixStateEvent {
  type: string;
  stateKey: string;
  sender: string;
  content: Record<string, unknown>;
  eventId: string;
  originServerTs: number;
  unsigned?: Record<string, unknown>;
}

export interface CreateMatrixRoomRequest {
  name: string;
  topic?: string;
  preset: 'public_chat' | 'private_chat' | 'trusted_private_chat';
  creationContent?: {
    'm.federate'?: boolean;
    'm.room.history_visibility'?: 'invited' | 'joined' | 'shared' | 'world_readable';
    'm.room.guest_access'?: 'can_join' | 'forbidden';
    'm.room.join_rules'?: 'public' | 'knock' | 'invite' | 'private';
    'm.room.encryption'?: { algorithm: 'm.megolm.v1.aes-sha2' };
  };
  initialState?: MatrixStateEvent[];
  invite?: string[];
  roomAliasName?: string;
  isSpace?: boolean;
  parentSpaceId?: string;
}

export interface MatrixSpaceHierarchy {
  spaceId: string;
  name: string;
  children: Array<{
    roomId: string;
    name?: string;
    type: 'space' | 'room';
    order: number;
    children?: MatrixSpaceHierarchy['children'];
  }>;
}

// ==========================================
// MODERATION
// ==========================================

export interface ModerationReport {
  id: UUID;
  reporterId: UUID;
  reportedActorId?: UUID;
  reportedActionId?: UUID;
  reportedRoomId?: string;
  reason: 'spam' | 'harassment' | 'hate_speech' | 'violence' | 'illegal' | 'misinformation' | 'impersonation' | 'copyright' | 'other';
  description: string;
  status: 'pending' | 'investigating' | 'resolved' | 'dismissed';
  assignedTo?: UUID;
  resolvedAt?: ISODateString;
  resolution?: 'warning' | 'content_removed' | 'account_suspended' | 'account_banned' | 'instance_blocked' | 'no_action';
  createdAt: ISODateString;
}

export interface CreateModerationReportRequest {
  reportedActorId?: UUID;
  reportedActionId?: UUID;
  reportedRoomId?: string;
  reason: ModerationReport['reason'];
  description: string;
  evidenceUrls?: URLString[];
}

export interface ModerationAction {
  id: UUID;
  moderatorId: UUID;
  targetActorId?: UUID;
  targetActionId?: UUID;
  targetRoomId?: string;
  targetInstanceDomain?: string;
  action: 'warn' | 'remove_content' | 'suspend_account' | 'ban_account' | 'block_instance' | 'redact_event' | 'ban_from_room';
  reason: string;
  duration?: number; // seconds, for temporary actions
  expiresAt?: ISODateString;
  createdAt: ISODateString;
}

// ==========================================
// ANALYTICS / METRICS
// ==========================================

export interface PlatformMetrics {
  users: {
    total: number;
    activeDaily: number;
    activeWeekly: number;
    activeMonthly: number;
    newDaily: number;
    newWeekly: number;
    newMonthly: number;
  };
  actions: {
    total: number;
    byType: Record<string, number>;
    byStatus: Record<string, number>;
    byLocale: Record<string, number>;
    publishedDaily: number;
  };
  federation: {
    instancesTotal: number;
    instancesActive: number;
    inboundPerHour: number;
    outboundPerHour: number;
    successRate: number;
  };
  matrix: {
    usersTotal: number;
    roomsTotal: number;
    messagesDaily: number;
    encryptionRate: number;
  };
  translation: {
    bergamotRequestsDaily: number;
    libretranslateRequestsDaily: number;
    humanTranslationsDaily: number;
    avgQualityScore: number;
  };
  updatedAt: ISODateString;
}

// ==========================================
// HEALTH / STATUS
// ==========================================

export interface HealthCheckResponse {
  status: 'healthy' | 'degraded' | 'unhealthy';
  version: string;
  uptime: number;
  checks: {
    database: 'healthy' | 'unhealthy';
    redis: 'healthy' | 'unhealthy';
    matrix: 'healthy' | 'unhealthy';
    libretranslate: 'healthy' | 'unhealthy';
    federation: 'healthy' | 'unhealthy';
  };
  timestamp: ISODateString;
}

export interface ReadinessCheckResponse {
  ready: boolean;
  checks: Record<string, 'ready' | 'not_ready'>;
}