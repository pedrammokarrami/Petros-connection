import { GAME_CATALOG } from '../data/gamesCatalog';
import { CURRENT_USER, INITIAL_CLUBS, INITIAL_PLAYERS, INITIAL_POSTS } from '../data/seedData';
import { apiConfig, type ApiConfig } from './config';
import { API_ENDPOINTS, toRoutePattern } from './endpoints';
import { ApiError } from './errors';
import { toClubDTO, toPlayerDTO, toPostDTO, type CreateClubRequest } from './mappers';
import type {
  ApiTransport,
  ClubDTO,
  HttpMethod,
  ListDTO,
  PlayerDTO,
  PostDTO,
  RequestOptions,
} from './types';

interface MockDatabase {
  clubs: ClubDTO[];
  players: PlayerDTO[];
  posts: PostDTO[];
}

interface RouteContext {
  body: unknown;
  params: string[];
  query: URLSearchParams;
  db: MockDatabase;
}

type RouteHandler = (ctx: RouteContext) => unknown;

interface MockRoute {
  method: HttpMethod;
  pattern: RegExp;
  handler: RouteHandler;
}

function createDatabase(): MockDatabase {
  return {
    clubs: INITIAL_CLUBS.map(toClubDTO),
    players: INITIAL_PLAYERS.map(toPlayerDTO),
    posts: INITIAL_POSTS.map(toPostDTO),
  };
}

function wait(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    if (signal?.aborted) {
      reject(new ApiError('Cancelled.', { status: 0, code: 'aborted' }));
      return;
    }
    const cleanup = () => {
      clearTimeout(timer);
      signal?.removeEventListener('abort', onAbort);
    };
    const onAbort = () => {
      cleanup();
      reject(new ApiError('Cancelled.', { status: 0, code: 'aborted' }));
    };
    const timer = setTimeout(() => {
      cleanup();
      resolve();
    }, Math.max(0, ms));
    signal?.addEventListener('abort', onAbort);
  });
}

function asRecord(body: unknown): Record<string, unknown> {
  return body && typeof body === 'object' ? (body as Record<string, unknown>) : {};
}

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function notFound(what: string): ApiError {
  return new ApiError(`${what} not found.`, { status: 404, code: 'not_found' });
}

function list<T>(items: T[]): ListDTO<T> {
  return { items, total: items.length, cursor: null };
}

const ROUTES: MockRoute[] = [
  {
    method: 'GET',
    pattern: toRoutePattern(API_ENDPOINTS.clubs),
    handler: ({ db }) => list(db.clubs),
  },
  {
    method: 'POST',
    pattern: toRoutePattern(API_ENDPOINTS.clubs),
    handler: ({ body, db }) => {
      const payload = asRecord(body) as Partial<CreateClubRequest>;
      const name = asString(payload.name).trim();
      const tag = asString(payload.tag).trim();
      if (!name || !tag) {
        throw new ApiError('Club name and tag are required.', {
          status: 422,
          code: 'validation',
        });
      }
      if (!payload.game_id || !payload.game_mode_id) {
        throw new ApiError('Pick a game and a game mode.', {
          status: 422,
          code: 'validation',
        });
      }
      const created: ClubDTO = {
        id: `club-${Date.now()}`,
        name,
        tag,
        description: asString(payload.description),
        category: payload.category === 'event' ? 'event' : 'game',
        icon: asString(payload.icon, 'gamepad'),
        member_count: 1,
        online_count: 1,
        joined: true,
        unread_count: 0,
        game_id: payload.game_id,
        game_mode_id: payload.game_mode_id,
        privacy: asString(payload.privacy, 'open'),
        rules: null,
      };
      db.clubs = [...db.clubs, created];
      return created;
    },
  },
  {
    method: 'PATCH',
    pattern: toRoutePattern(API_ENDPOINTS.clubMembership),
    handler: ({ body, params, db }) => {
      const index = db.clubs.findIndex((club) => club.id === params[0]);
      if (index < 0) throw notFound('Club');
      const joined = asRecord(body).joined === true;
      const current = db.clubs[index];
      const wasJoined = current.joined;
      const nextMembers = wasJoined && !joined
        ? Math.max(0, current.member_count - 1)
        : !wasJoined && joined
          ? current.member_count + 1
          : current.member_count;
      const updated: ClubDTO = {
        ...current,
        joined,
        member_count: nextMembers,
      };
      db.clubs = db.clubs.map((club, position) => (position === index ? updated : club));
      return updated;
    },
  },
  {
    method: 'GET',
    pattern: toRoutePattern(API_ENDPOINTS.players),
    handler: ({ query, db }) => {
      const status = (query.get('status') ?? '').toLowerCase();
      const search = (query.get('q') ?? '').trim().toLowerCase();
      const game = (query.get('game') ?? '').trim().toLowerCase();
      const gameTag = game
        ? (GAME_CATALOG.find((entry) => entry.id === game)?.tag.toLowerCase() ?? '')
        : '';

      const filtered = db.players.filter((player) => {
        if (status && status !== 'any' && player.status !== status) return false;
        if (gameTag && player.main_tag.toLowerCase() !== gameTag) return false;
        if (!search) return true;
        return (
          player.handle.toLowerCase().includes(search) ||
          player.name.toLowerCase().includes(search) ||
          player.main_tag.toLowerCase().includes(search) ||
          (player.current_game ?? '').toLowerCase().includes(search)
        );
      });

      return list(filtered);
    },
  },
  {
    method: 'POST',
    pattern: toRoutePattern(API_ENDPOINTS.playerFollow),
    handler: ({ body, params, db }) => {
      const handle = decodeURIComponent(params[0]);
      if (!db.players.some((entry) => entry.handle === handle)) {
        throw notFound('Player');
      }
      return { handle, following: asRecord(body).following === true };
    },
  },
  {
    method: 'POST',
    pattern: toRoutePattern(API_ENDPOINTS.friendRequests),
    handler: ({ body, db }) => {
      const handle = asString(asRecord(body).handle);
      const player = db.players.find((entry) => entry.handle === handle);
      if (!player) throw notFound('Player');
      const updated: PlayerDTO = {
        ...player,
        friendship:
          player.friendship === 'friends' ? 'friends' : 'pending_outgoing',
      };
      db.players = db.players.map((entry) =>
        entry.handle === handle ? updated : entry,
      );
      return { handle, friendship: updated.friendship };
    },
  },
  {
    method: 'POST',
    pattern: toRoutePattern(API_ENDPOINTS.friendRespond),
    handler: ({ body, params, db }) => {
      const handle = decodeURIComponent(params[0]);
      const player = db.players.find((entry) => entry.handle === handle);
      if (!player) throw notFound('Player');
      const accept = asRecord(body).accept === true;
      const updated: PlayerDTO = {
        ...player,
        friendship: accept ? 'friends' : 'none',
      };
      db.players = db.players.map((entry) =>
        entry.handle === handle ? updated : entry,
      );
      return { handle, friendship: updated.friendship };
    },
  },
  {
    method: 'GET',
    pattern: toRoutePattern(API_ENDPOINTS.posts),
    handler: ({ db }) => list(db.posts),
  },
  {
    method: 'POST',
    pattern: toRoutePattern(API_ENDPOINTS.posts),
    handler: ({ body, db }) => {
      const payload = asRecord(body);
      const content = asString(payload.content).trim();
      if (content.length < 4) {
        throw new ApiError('Write a longer post.', {
          status: 422,
          code: 'validation',
        });
      }
      const created: PostDTO = {
        id: `post-${Date.now()}`,
        author: CURRENT_USER.name,
        handle: CURRENT_USER.handle,
        avatar: CURRENT_USER.avatar,
        game_tag: asString(payload.game_tag, '#Games'),
        content,
        timestamp: 'Just now',
        created_at_ms: Date.now(),
        score: 1,
        user_vote: 'up',
        replies: [],
        is_following: true,
      };
      db.posts = [created, ...db.posts];
      return created;
    },
  },
  {
    method: 'GET',
    pattern: toRoutePattern(API_ENDPOINTS.games),
    handler: () => list(GAME_CATALOG),
  },
];

/**
 * Offline-first mock transport: same request/response contract as the live API,
 * with realistic latency, abort support and injectable failures.
 */
export function createMockTransport(options: { config?: ApiConfig } = {}): ApiTransport {
  const config = options.config ?? apiConfig;
  const db = createDatabase();

  return {
    async request<T>(path: string, requestOptions: RequestOptions = {}): Promise<T> {
      const method = requestOptions.method ?? 'GET';
      await wait(config.mockLatencyMs, requestOptions.signal);

      if (config.mockFailureRate > 0 && Math.random() < config.mockFailureRate) {
        throw new ApiError('Mock server hiccup — retry.', {
          status: 503,
          code: 'server',
        });
      }

      const [rawPath, rawQuery] = path.split('?');
      const query = new URLSearchParams(rawQuery ?? '');
      if (requestOptions.query) {
        for (const [key, value] of Object.entries(requestOptions.query)) {
          if (value === undefined || value === null || value === '') continue;
          query.set(key, String(value));
        }
      }

      for (const route of ROUTES) {
        if (route.method !== method) continue;
        const match = route.pattern.exec(rawPath);
        if (!match) continue;
        return route.handler({
          body: requestOptions.body,
          params: match.slice(1),
          query,
          db,
        }) as T;
      }

      throw new ApiError(`No mock handler for ${method} ${rawPath}.`, {
        status: 404,
        code: 'not_found',
      });
    },
  };
}
