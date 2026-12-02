import type {
  Club,
  ClubPrivacy,
  CreateClubDraft,
  FriendshipStatus,
  GameGlyphKey,
  PlayerProfile,
  Post,
  Reply,
} from '../types';
import type { GameCatalogEntry } from '../data/gamesCatalog';

export type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';

export type QueryValue = string | number | boolean | null | undefined;
export type QueryParams = Record<string, QueryValue>;

export interface RequestOptions {
  method?: HttpMethod;
  body?: unknown;
  query?: QueryParams;
  signal?: AbortSignal;
  headers?: Record<string, string>;
}

/** Minimal transport contract: everything else is built on top of it. */
export interface ApiTransport {
  request<T>(path: string, options?: RequestOptions): Promise<T>;
}

/** Cursor-paginated list envelope used by every collection endpoint. */
export interface ListDTO<T> {
  items: T[];
  total: number;
  cursor?: string | null;
}

export interface ClubDTO {
  id: string;
  name: string;
  tag: string;
  description: string;
  category: 'general' | 'game' | 'event';
  icon: string;
  member_count: number;
  online_count: number;
  joined: boolean;
  unread_count?: number;
  game_id?: string | null;
  game_mode_id?: string | null;
  privacy?: string | null;
  rules?: string | null;
}

export interface PlayerDTO {
  id: string;
  name: string;
  handle: string;
  avatar?: string | null;
  status: 'in-game' | 'online' | 'away' | 'offline';
  current_game?: string | null;
  role: string;
  main_tag: string;
  friendship: FriendshipStatus;
  region?: string | null;
  vibe?: string | null;
  skill_label?: string | null;
  mutual_club_tags?: string[] | null;
}

export interface ReplyDTO {
  id: string;
  author: string;
  handle: string;
  avatar?: string | null;
  content: string;
  timestamp: string;
  likes: number;
  liked_by_me?: boolean;
}

export interface PostDTO {
  id: string;
  author: string;
  handle: string;
  avatar?: string | null;
  game_tag: string;
  content: string;
  timestamp: string;
  created_at_ms: number;
  score: number;
  user_vote: 'up' | 'down' | null;
  replies: ReplyDTO[];
  is_following?: boolean;
}

export interface GameModeDTO {
  id: string;
  name: string;
  squad: string;
  intensity: 1 | 2 | 3;
  tagline: string;
}

export interface GameDTO {
  id: string;
  name: string;
  short: string;
  tag: string;
  glyph: string;
  accent: [string, string];
  glow: string;
  platforms: string[];
  online_label: string;
  modes: GameModeDTO[];
}

export interface FriendshipDTO {
  handle: string;
  friendship: FriendshipStatus;
}

export interface FollowDTO {
  handle: string;
  following: boolean;
}

export interface CreatePostPayload {
  game_tag: string;
  content: string;
}

/* -------------------------------------------------------------------------- */
/* Service contracts (domain-level, UI-facing)                                 */
/* -------------------------------------------------------------------------- */

export interface ClubsService {
  list(signal?: AbortSignal): Promise<Club[]>;
  create(input: CreateClubDraft, signal?: AbortSignal): Promise<Club>;
  setMembership(clubId: string, joined: boolean, signal?: AbortSignal): Promise<Club>;
}

export interface PlayerQuery {
  gameId?: string;
  status?: string;
  query?: string;
}

export interface FriendsService {
  listPlayers(query?: PlayerQuery, signal?: AbortSignal): Promise<PlayerProfile[]>;
  sendRequest(handle: string, context?: string, signal?: AbortSignal): Promise<FriendshipDTO>;
  respond(handle: string, accept: boolean, signal?: AbortSignal): Promise<FriendshipDTO>;
  setFollow(handle: string, following: boolean, signal?: AbortSignal): Promise<FollowDTO>;
}

export interface FeedService {
  listPosts(signal?: AbortSignal): Promise<Post[]>;
  createPost(payload: CreatePostPayload, signal?: AbortSignal): Promise<Post>;
}

export interface GamesService {
  list(signal?: AbortSignal): Promise<GameCatalogEntry[]>;
}

export interface ApiServices {
  clubs: ClubsService;
  friends: FriendsService;
  feed: FeedService;
  games: GamesService;
}

/* Re-exported domain helpers so consumers import from one place. */
export type {
  Club,
  ClubPrivacy,
  CreateClubDraft,
  FriendshipStatus,
  GameCatalogEntry,
  GameGlyphKey,
  PlayerProfile,
  Post,
  Reply,
};
