import type {
  Club,
  ClubIconKey,
  ClubPrivacy,
  CreateClubDraft,
  DiscoveryVibe,
  FriendshipStatus,
  GameGlyphKey,
  MemberStatus,
  PlayerProfile,
  Post,
  Reply,
} from '../types';
import type { GameCatalogEntry, GameModeEntry } from '../data/gamesCatalog';
import type {
  ClubDTO,
  GameDTO,
  GameModeDTO,
  PlayerDTO,
  PostDTO,
  ReplyDTO,
} from './types';

const ICON_KEYS: ClubIconKey[] = [
  'gamepad',
  'crosshair',
  'trophy',
  'flame',
  'zap',
  'shield',
  'message',
];

const GLYPHS: GameGlyphKey[] = [
  'crosshair',
  'flame',
  'trophy',
  'zap',
  'shield',
  'gamepad',
  'target',
  'rocket',
  'swords',
  'crown',
];

const STATUSES: MemberStatus[] = ['in-game', 'online', 'away', 'offline'];
const FRIENDSHIPS: FriendshipStatus[] = [
  'none',
  'pending_outgoing',
  'pending_incoming',
  'friends',
];
const PRIVACIES: ClubPrivacy[] = ['open', 'invite', 'private'];
const VIBES: DiscoveryVibe[] = ['competitive', 'casual', 'coaching', 'chill'];

function pick<T extends string>(value: string | null | undefined, allowed: T[], fallback: T): T {
  const normalized = (value ?? '').trim().toLowerCase();
  return (allowed as string[]).includes(normalized) ? (normalized as T) : fallback;
}

/* ------------------------------ Clubs ------------------------------------- */

export function mapClubDTO(dto: ClubDTO): Club {
  return {
    id: dto.id,
    name: dto.name,
    tag: dto.tag,
    description: dto.description,
    category: dto.category === 'event' ? 'event' : dto.category === 'general' ? 'general' : 'game',
    icon: pick(dto.icon, ICON_KEYS, 'gamepad'),
    memberCount: Math.max(0, Math.round(dto.member_count)),
    onlineCount: Math.max(0, Math.round(dto.online_count)),
    joined: Boolean(dto.joined),
    unreadCount: Math.max(0, Math.round(dto.unread_count ?? 0)),
    ...(dto.game_id ? { gameId: dto.game_id } : {}),
    ...(dto.game_mode_id ? { gameModeId: dto.game_mode_id } : {}),
    ...(dto.privacy ? { privacy: pick(dto.privacy, PRIVACIES, 'open') } : {}),
    ...(dto.rules ? { rules: dto.rules } : {}),
  };
}

export function toClubDTO(club: Club): ClubDTO {
  return {
    id: club.id,
    name: club.name,
    tag: club.tag,
    description: club.description,
    category: club.category,
    icon: club.icon,
    member_count: club.memberCount,
    online_count: club.onlineCount,
    joined: club.joined,
    unread_count: club.unreadCount ?? 0,
    game_id: club.gameId ?? null,
    game_mode_id: club.gameModeId ?? null,
    privacy: club.privacy ?? null,
    rules: club.rules ?? null,
  };
}

export interface CreateClubRequest {
  name: string;
  tag: string;
  description: string;
  category: 'game' | 'event';
  icon: string;
  game_id: string;
  game_mode_id: string;
  privacy: ClubPrivacy;
}

export function toCreateClubRequest(draft: CreateClubDraft): CreateClubRequest {
  return {
    name: draft.name.trim(),
    tag: draft.tag.trim(),
    description: draft.description.trim(),
    category: draft.category,
    icon: draft.icon,
    game_id: draft.gameId,
    game_mode_id: draft.gameModeId,
    privacy: draft.privacy,
  };
}

/* ------------------------------ Players ----------------------------------- */

export function mapPlayerDTO(dto: PlayerDTO): PlayerProfile {
  return {
    id: dto.id,
    name: dto.name,
    handle: dto.handle,
    avatar: dto.avatar ?? undefined,
    status: pick(dto.status, STATUSES, 'offline'),
    currentGame: dto.current_game ?? undefined,
    role: dto.role,
    mainTag: dto.main_tag,
    friendship: pick(dto.friendship, FRIENDSHIPS, 'none'),
    region: dto.region ?? undefined,
    vibe: dto.vibe ? pick(dto.vibe, VIBES, 'casual') : undefined,
    skillLabel: dto.skill_label ?? undefined,
    mutualClubTags: Array.isArray(dto.mutual_club_tags) ? dto.mutual_club_tags : undefined,
  };
}

export function toPlayerDTO(player: PlayerProfile): PlayerDTO {
  return {
    id: player.id,
    name: player.name,
    handle: player.handle,
    avatar: player.avatar ?? null,
    status: player.status,
    current_game: player.currentGame ?? null,
    role: player.role,
    main_tag: player.mainTag,
    friendship: player.friendship,
    region: player.region ?? null,
    vibe: player.vibe ?? null,
    skill_label: player.skillLabel ?? null,
    mutual_club_tags: player.mutualClubTags ?? null,
  };
}

/* ------------------------------- Posts ------------------------------------ */

export function mapReplyDTO(dto: ReplyDTO): Reply {
  return {
    id: dto.id,
    author: dto.author,
    handle: dto.handle,
    avatar: dto.avatar ?? undefined,
    content: dto.content,
    timestamp: dto.timestamp,
    likes: Math.max(0, Math.round(dto.likes)),
    ...(typeof dto.liked_by_me === 'boolean' ? { likedByMe: dto.liked_by_me } : {}),
  };
}

export function toReplyDTO(reply: Reply): ReplyDTO {
  return {
    id: reply.id,
    author: reply.author,
    handle: reply.handle,
    avatar: reply.avatar ?? null,
    content: reply.content,
    timestamp: reply.timestamp,
    likes: reply.likes,
    liked_by_me: reply.likedByMe ?? false,
  };
}

export function mapPostDTO(dto: PostDTO): Post {
  return {
    id: dto.id,
    author: dto.author,
    handle: dto.handle,
    avatar: dto.avatar ?? undefined,
    gameTag: dto.game_tag,
    content: dto.content,
    timestamp: dto.timestamp,
    createdAtMs: dto.created_at_ms || Date.now(),
    score: dto.score,
    userVote: dto.user_vote ?? null,
    replies: Array.isArray(dto.replies) ? dto.replies.map(mapReplyDTO) : [],
    isFollowing: dto.is_following ?? false,
  };
}

export function toPostDTO(post: Post): PostDTO {
  return {
    id: post.id,
    author: post.author,
    handle: post.handle,
    avatar: post.avatar ?? null,
    game_tag: post.gameTag,
    content: post.content,
    timestamp: post.timestamp,
    created_at_ms: post.createdAtMs,
    score: post.score,
    user_vote: post.userVote,
    replies: post.replies.map(toReplyDTO),
    is_following: post.isFollowing ?? false,
  };
}

/* ------------------------------- Games ------------------------------------ */

function mapGameModeDTO(dto: GameModeDTO): GameModeEntry {
  const intensity = dto.intensity === 3 ? 3 : dto.intensity === 2 ? 2 : 1;
  return {
    id: dto.id,
    name: dto.name,
    squad: dto.squad,
    intensity,
    tagline: dto.tagline,
  };
}

export function mapGameDTO(dto: GameDTO): GameCatalogEntry {
  const accent: [string, string] = [
    Array.isArray(dto.accent) && dto.accent[0] ? dto.accent[0] : '#FF6B35',
    Array.isArray(dto.accent) && dto.accent[1] ? dto.accent[1] : '#3B1050',
  ];
  return {
    id: dto.id,
    name: dto.name,
    short: dto.short || dto.name,
    tag: dto.tag,
    glyph: pick(dto.glyph, GLYPHS, 'gamepad'),
    accent,
    glow: dto.glow || 'rgba(255, 107, 53, 0.45)',
    platforms: Array.isArray(dto.platforms) ? dto.platforms : [],
    onlineLabel: dto.online_label || '—',
    modes: Array.isArray(dto.modes) ? dto.modes.map(mapGameModeDTO) : [],
  };
}
