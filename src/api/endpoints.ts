/**
 * Every backend path the client uses, in one place.
 *
 * Templates use `:param` segments so the same constant feeds both the live
 * service call (`buildPath`) and the mock transport's router
 * (`toRoutePattern`), which keeps the two from drifting apart.
 */
export const API_ENDPOINTS = {
  games: '/games',
  clubs: '/clubs',
  clubMembership: '/clubs/:clubId/membership',
  players: '/players',
  playerFollow: '/players/:handle/follow',
  friendRequests: '/friends/requests',
  friendRespond: '/friends/requests/:handle/respond',
  posts: '/posts',
} as const;

export type ApiEndpoint = (typeof API_ENDPOINTS)[keyof typeof API_ENDPOINTS];

/** `/clubs/:clubId/membership` + `{ clubId: 'cs2' }` → `/clubs/cs2/membership`. */
export function buildPath(
  template: string,
  params: Record<string, string> = {},
): string {
  return template.replace(/:([a-zA-Z]+)/g, (_match, key: string) =>
    encodeURIComponent(params[key] ?? ''),
  );
}

/** `/clubs/:clubId/membership` → `^/clubs/([^/]+)/membership$` for the mock router. */
export function toRoutePattern(template: string): RegExp {
  const escaped = template.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`^${escaped.replace(/:[a-zA-Z]+/g, '([^/]+)')}$`);
}
