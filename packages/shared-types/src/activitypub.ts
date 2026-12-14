/**
 * ActivityPub / ActivityStreams Types
 * Core vocabulary for federation
 */

import type { UUID, ISODateString, URLString } from './index';

// ==========================================
// BASE ACTIVITYSTREAMS TYPES
// ==========================================

export interface ActivityStreamsObject {
  '@context': string | string[];
  id: URLString;
  type: string | string[];
  name?: string | Record<string, string>;
  summary?: string | Record<string, string>;
  content?: string | Record<string, string>;
  url?: URLString | URLString[];
  attachment?: Attachment[];
  tag?: Tag[];
  published?: ISODateString;
  updated?: ISODateString;
  startTime?: ISODateString;
  endTime?: ISODateString;
  location?: Location;
  duration?: string; // ISO 8601 duration
  generator?: string | ObjectRef;
  icon?: ImageObject | ImageObject[];
  image?: ImageObject | ImageObject[];
  preview?: Link | Link[];
  source?: MediaSource;
  to?: ObjectRef | ObjectRef[];
  bto?: ObjectRef | ObjectRef[];
  cc?: ObjectRef | ObjectRef[];
  bcc?: ObjectRef | ObjectRef[];
  audience?: ObjectRef | ObjectRef[];
  replies?: CollectionRef;
  likes?: CollectionRef;
  shares?: CollectionRef;
  [key: string]: unknown;
}

export interface ObjectRef {
  id: URLString;
  type?: string;
  name?: string;
}

export interface CollectionRef {
  id: URLString;
  type: 'Collection' | 'OrderedCollection';
  totalItems: number;
  first?: CollectionPageRef;
  last?: CollectionPageRef;
}

export interface CollectionPageRef {
  id: URLString;
  type: 'CollectionPage';
  partOf: URLString;
  items: ObjectRef[];
  next?: URLString;
  prev?: URLString;
}

export interface Link {
  href: URLString;
  rel?: string;
  mediaType?: string;
  name?: string | Record<string, string>;
  hreflang?: string;
  height?: number;
  width?: number;
  preview?: Link;
}

export interface ImageObject extends ActivityStreamsObject {
  type: 'Image';
  url: URLString | URLString[];
  width?: number;
  height?: number;
  blurhash?: string;
}

export interface Attachment extends ActivityStreamsObject {
  type: 'Document' | 'Image' | 'Video' | 'Audio' | 'Application';
  mediaType: string;
  url: URLString;
  name?: string;
  width?: number;
  height?: number;
  duration?: string;
  blurhash?: string;
  focalPoint?: [number, number]; // [x, y] 0-1
}

export interface Tag extends ActivityStreamsObject {
  type: 'Hashtag' | 'Mention' | 'Emoji' | 'Label';
  name: string;
  href?: URLString;
  icon?: ImageObject;
}

export interface Location extends ActivityStreamsObject {
  type: 'Place';
  name: string;
  latitude?: number;
  longitude?: number;
  altitude?: number;
  accuracy?: number;
  radius?: number;
  units?: 'm' | 'km' | 'mi' | 'ft';
}

export interface MediaSource {
  url: URLString;
  mediaType: string;
  duration?: string;
}

// ==========================================
// ACTOR TYPES
// ==========================================

export type ActorType = 'Person' | 'Organization' | 'Service' | 'Application' | 'Group';

export interface Actor extends ActivityStreamsObject {
  type: ActorType;
  id: URLString;
  preferredUsername: string;
  name?: string;
  summary?: string;
  icon?: ImageObject;
  image?: ImageObject;
  inbox: URLString;
  outbox: URLString;
  followers?: URLString;
  following?: URLString;
  liked?: URLString;
  publicKey: PublicKey;
  endpoints?: Endpoints;
  capabilities?: Capability[];
  discoverable?: boolean;
  indexable?: boolean;
  memorialized?: boolean;
  alsoKnownAs?: URLString[];
  movedTo?: URLString;
  suspended?: boolean;
  fields?: ProfileField[];
  featured?: CollectionRef;
  featuredTags?: CollectionRef;
  [key: string]: unknown;
}

export interface PublicKey {
  id: URLString;
  owner: URLString;
  publicKeyPem: string;
}

export interface Endpoints {
  sharedInbox?: URLString;
  proxyUrl?: URLString;
  oauthAuthorizationEndpoint?: URLString;
  oauthTokenEndpoint?: URLString;
  provideClientKey?: URLString;
  signClientKey?: URLString;
  [key: string]: URLString | undefined;
}

export interface Capability {
  type: string;
  name: string;
  description?: string;
  parameters?: Record<string, unknown>;
}

export interface ProfileField {
  name: string;
  value: string;
  verifiedAt?: ISODateString;
}

// ==========================================
// ACTIVITY TYPES
// ==========================================

export type ActivityType =
  | 'Create'
  | 'Update'
  | 'Delete'
  | 'Follow'
  | 'Accept'
  | 'Reject'
  | 'Add'
  | 'Remove'
  | 'Like'
  | 'Announce'
  | 'Undo'
  | 'Block'
  | 'Ignore'
  | 'Flag'
  | 'Join'
  | 'Leave'
  | 'Invite'
  | 'TentativeAccept'
  | 'TentativeReject'
  | 'Travel'
  | 'Announce';

export interface Activity extends ActivityStreamsObject {
  type: ActivityType;
  id: URLString;
  actor: URLString | Actor;
  object: URLString | ActivityStreamsObject;
  target?: URLString | ActivityStreamsObject;
  origin?: URLString | ActivityStreamsObject;
  result?: URLString | ActivityStreamsObject;
  instrument?: URLString | ActivityStreamsObject;
  context?: URLString | ActivityStreamsObject;
  to?: ObjectRef | ObjectRef[];
  bto?: ObjectRef | ObjectRef[];
  cc?: ObjectRef | ObjectRef[];
  bcc?: ObjectRef | ObjectRef[];
  audience?: ObjectRef | ObjectRef[];
  published: ISODateString;
  [key: string]: unknown;
}

// Specific activity types
export interface CreateActivity extends Activity {
  type: 'Create';
  object: ObjectRef | ActivityStreamsObject;
}

export interface AnnounceActivity extends Activity {
  type: 'Announce';
  object: ObjectRef | ActivityStreamsObject;
}

export interface FollowActivity extends Activity {
  type: 'Follow';
  object: ObjectRef | Actor;
}

export interface LikeActivity extends Activity {
  type: 'Like';
  object: ObjectRef | ActivityStreamsObject;
}

// ==========================================
// GAZA ACTION EXTENSIONS
// ==========================================

export type GazaActionType =
  | 'Campaign'
  | 'Petition'
  | 'Boycott'
  | 'Event'
  | 'Alert'
  | 'Announcement'
  | 'Resource'
  | 'Organization'
  | 'Need';

export interface GazaActionBase extends ActivityStreamsObject {
  type: GazaActionType;
  id: URLString;
  attributionDomains?: string[]; // Domains that can announce this
  geographicScope?: string[]; // ['global', 'tr', 'ps', 'de', ...]
  tags?: string[];
  language?: string;
  translationMethod?: 'human' | 'mt_reviewed' | 'mt_raw' | 'community';
  sourceLocale?: string;
  verified?: boolean;
  verifiedBy?: URLString;
  verifiedAt?: ISODateString;
}

export interface Campaign extends GazaActionBase {
  type: 'Campaign';
  name: string | Record<string, string>;
  summary?: string | Record<string, string>;
  description?: string | Record<string, string>;
  targetEntity?: string;
  demands?: string[];
  startDate?: ISODateString;
  endDate?: ISODateString;
  goalCount?: number;
  currentCount?: number;
  status: 'draft' | 'active' | 'paused' | 'completed' | 'cancelled';
  visibility: 'public' | 'unlisted' | 'followers' | 'private';
  organizer: URLString;
  coOrganizers?: URLString[];
  hashtag?: string;
  relatedActions?: URLString[];
}

export interface Petition extends GazaActionBase {
  type: 'Petition';
  name: string | Record<string, string>;
  summary?: string | Record<string, string>;
  description?: string | Record<string, string>;
  targetEntity: string;
  demands: string[];
  deliveryMethod: 'email' | 'physical' | 'platform' | 'social' | 'media';
  deliveryTarget?: string;
  signatureGoal?: number;
  signatureCount: number;
  signatures?: CollectionRef;
  deadline?: ISODateString;
  status: 'draft' | 'collecting' | 'delivered' | 'closed' | 'cancelled';
  organizer: URLString;
}

export interface Boycott extends GazaActionBase {
  type: 'Boycott';
  name: string | Record<string, string>;
  summary?: string | Record<string, string>;
  description?: string | Record<string, string>;
  targets: BoycottTarget[];
  alternatives?: BoycottAlternative[];
  reason: string;
  categories: string[];
  startDate?: ISODateString;
  endDate?: ISODateString;
  status: 'active' | 'paused' | 'ended' | 'cancelled';
  organizer: URLString;
  evidenceUrls?: URLString[];
}

export interface BoycottTarget {
  name: string;
  type: 'company' | 'brand' | 'product' | 'service' | 'institution';
  identifiers?: Record<string, string>; // isin, lei, website, etc.
  description?: string;
  severity: 'avoid' | 'boycott' | 'divest';
  countries?: string[];
}

export interface BoycottAlternative {
  name: string;
  type: 'company' | 'brand' | 'product' | 'service';
  description?: string;
  url?: URLString;
  countries?: string[];
  verified?: boolean;
}

export interface Event extends GazaActionBase {
  type: 'Event';
  name: string | Record<string, string>;
  summary?: string | Record<string, string>;
  description?: string | Record<string, string>;
  startTime: ISODateString;
  endTime?: ISODateString;
  location?: Location;
  online?: boolean;
  onlineUrl?: URLString;
  capacity?: number;
  attendees?: CollectionRef;
  organizer: URLString;
  status: 'scheduled' | 'live' | 'ended' | 'cancelled';
  visibility: 'public' | 'unlisted' | 'private';
  tags?: string[];
}

export interface Alert extends GazaActionBase {
  type: 'Alert';
  name: string | Record<string, string>;
  summary?: string | Record<string, string>;
  severity: 'info' | 'warning' | 'critical' | 'emergency';
  category: 'security' | 'humanitarian' | 'legal' | 'political' | 'operational';
  regions?: string[];
  actionRequired?: boolean;
  actionUrl?: URLString;
  actionText?: string;
  expiresAt?: ISODateString;
  source: URLString;
  confidence: 'low' | 'medium' | 'high' | 'verified';
}

export interface Resource extends GazaActionBase {
  type: 'Resource';
  name: string | Record<string, string>;
  summary?: string | Record<string, string>;
  description?: string | Record<string, string>;
  category: 'document' | 'guide' | 'template' | 'toolkit' | 'legal' | 'medical' | 'media' | 'dataset';
  format: 'pdf' | 'doc' | 'md' | 'html' | 'video' | 'audio' | 'image' | 'archive' | 'link';
  url: URLString;
  size?: number;
  checksum?: string;
  license?: string;
  author?: URLString;
  version?: string;
  deprecated?: boolean;
  supersededBy?: URLString;
}

export interface Organization extends GazaActionBase {
  type: 'Organization';
  name: string | Record<string, string>;
  summary?: string | Record<string, string>;
  description?: string | Record<string, string>;
  legalName?: string;
  registrationNumber?: string;
  registrationCountry?: string;
  website?: URLString;
  contactEmail?: string;
  contactPhone?: string;
  transparencyUrl?: URLString;
  operationalAreas?: string[];
  countries?: string[];
  verified?: boolean;
  verifiedBy?: URLString;
  verifiedAt?: ISODateString;
}

export interface Need extends GazaActionBase {
  type: 'Need';
  name: string | Record<string, string>;
  summary?: string | Record<string, string>;
  description?: string | Record<string, string>;
  category: 'medical' | 'food' | 'water' | 'shelter' | 'education' | 'cash' | 'protection' | 'logistics' | 'other';
  urgency: 'low' | 'medium' | 'high' | 'critical';
  location?: Location;
  targetAmount?: number;
  raisedAmount: number;
  currency: string;
  deadline?: ISODateString;
  status: 'open' | 'funded' | 'closed' | 'cancelled';
  organization?: URLString;
  fulfillmentUrl?: URLString;
}

// ==========================================
// COLLECTIONS
// ==========================================

export interface OrderedCollection extends ActivityStreamsObject {
  type: 'OrderedCollection';
  id: URLString;
  totalItems: number;
  first?: URLString;
  last?: URLString;
}

export interface OrderedCollectionPage extends ActivityStreamsObject {
  type: 'OrderedCollectionPage';
  id: URLString;
  partOf: URLString;
  next?: URLString;
  prev?: URLString;
  items: (ObjectRef | ActivityStreamsObject)[];
  startIndex?: number;
}

export interface Collection extends ActivityStreamsObject {
  type: 'Collection';
  id: URLString;
  totalItems: number;
  items: (ObjectRef | ActivityStreamsObject)[];
  first?: URLString;
  last?: URLString;
}

// ==========================================
// WEBFINGER / NODEINFO
// ==========================================

export interface WebFingerResource {
  subject: string;
  aliases?: string[];
  links: WebFingerLink[];
  properties?: Record<string, unknown>;
}

export interface WebFingerLink {
  rel: string;
  href: URLString;
  type?: string;
  titles?: Record<string, string>;
  properties?: Record<string, unknown>;
}

export interface NodeInfo {
  version: '2.0' | '2.1';
  software: NodeInfoSoftware;
  protocols: string[];
  services: NodeInfoServices;
  openRegistrations: boolean;
  usage: NodeInfoUsage;
  metadata?: Record<string, unknown>;
}

export interface NodeInfoSoftware {
  name: string;
  version: string;
  repository?: URLString;
  homepage?: URLString;
}

export interface NodeInfoServices {
  inbound?: string[];
  outbound?: string[];
}

export interface NodeInfoUsage {
  users: {
    total: number;
    activeHalfyear: number;
    activeMonth: number;
  };
  localPosts: number;
  localComments: number;
}

// ==========================================
// HTTP SIGNATURES
// ==========================================

export interface HTTPSignature {
  keyId: URLString;
  algorithm: 'rsa-sha256' | 'hs2019';
  headers: string;
  signature: string;
  created: number;
  expires: number;
  nonce?: string;
}

export interface HTTPSignatureVerificationResult {
  valid: boolean;
  keyId?: URLString;
  actor?: Actor;
  error?: string;
}

// ==========================================
// FEDERATION
// ==========================================

export interface FederationInstance {
  domain: string;
  software?: string;
  version?: string;
  status: 'pending' | 'approved' | 'blocked' | 'suspended';
  allowlist: boolean;
  blocklist: boolean;
  lastSuccessAt?: ISODateString;
  lastErrorAt?: ISODateString;
  errorCount: number;
  lastError?: string;
  publicKey?: string;
  metadata?: Record<string, unknown>;
}

export interface InboxActivity {
  id: UUID;
  activity: Activity;
  sourceDomain: string;
  receivedAt: ISODateString;
  processedAt?: ISODateString;
  status: 'pending' | 'delivered' | 'failed' | 'rejected';
  error?: string;
  retryCount: number;
  signatureVerified: boolean;
}

export interface OutboxActivity {
  id: UUID;
  activity: Activity;
  targetDomains: string[];
  sentAt: ISODateString;
  deliveredTo: string[];
  failedTo: string[];
  status: 'pending' | 'delivered' | 'partial' | 'failed';
  error?: string;
  retryCount: number;
}

// ==========================================
// TYPE GUARDS
// ==========================================

export function isActor(obj: unknown): obj is Actor {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'type' in obj &&
    ['Person', 'Organization', 'Service', 'Application', 'Group'].includes((obj as Actor).type) &&
    'inbox' in obj &&
    'outbox' in obj
  );
}

export function isActivity(obj: unknown): obj is Activity {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'type' in obj &&
    'actor' in obj &&
    'object' in obj &&
    'published' in obj
  );
}

export function isGazaAction(obj: unknown): obj is GazaActionBase {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'type' in obj &&
    ['Campaign', 'Petition', 'Boycott', 'Event', 'Alert', 'Announcement', 'Resource', 'Organization', 'Need'].includes((obj as GazaActionBase).type)
  );
}

export function isCreateActivity(activity: Activity): activity is CreateActivity {
  return activity.type === 'Create';
}

export function isAnnounceActivity(activity: Activity): activity is AnnounceActivity {
  return activity.type === 'Announce';
}

export function isFollowActivity(activity: Activity): activity is FollowActivity {
  return activity.type === 'Follow';
}

export function isLikeActivity(activity: Activity): activity is LikeActivity {
  return activity.type === 'Like';
}