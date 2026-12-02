import { apiConfig } from './config';
import { createHttpTransport } from './httpClient';
import { createMockTransport } from './mockTransport';
import { createClubsService } from './services/clubsService';
import { createFeedService } from './services/feedService';
import { createFriendsService } from './services/friendsService';
import { createGamesService } from './services/gamesService';
import type { ApiServices, ApiTransport } from './types';

export function createApiServices(transport: ApiTransport): ApiServices {
  return {
    clubs: createClubsService(transport),
    friends: createFriendsService(transport),
    feed: createFeedService(transport),
    games: createGamesService(transport),
  };
}

/** The transport the whole app talks to — swap it with one env var. */
export const apiTransport: ApiTransport =
  apiConfig.mode === 'live' ? createHttpTransport() : createMockTransport();

export const api: ApiServices = createApiServices(apiTransport);
