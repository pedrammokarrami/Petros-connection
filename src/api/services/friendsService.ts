import { API_ENDPOINTS, buildPath } from '../endpoints';
import { mapPlayerDTO } from '../mappers';
import type {
  ApiTransport,
  FollowDTO,
  FriendshipDTO,
  FriendsService,
  ListDTO,
  PlayerDTO,
  PlayerProfile,
  PlayerQuery,
} from '../types';

export function createFriendsService(transport: ApiTransport): FriendsService {
  return {
    async listPlayers(
      query: PlayerQuery = {},
      signal?: AbortSignal,
    ): Promise<PlayerProfile[]> {
      const page = await transport.request<ListDTO<PlayerDTO>>(API_ENDPOINTS.players, {
        query: {
          game: query.gameId,
          status: query.status,
          q: query.query,
        },
        signal,
      });
      return page.items.map(mapPlayerDTO);
    },

    async sendRequest(
      handle: string,
      context?: string,
      signal?: AbortSignal,
    ): Promise<FriendshipDTO> {
      return transport.request<FriendshipDTO>(API_ENDPOINTS.friendRequests, {
        method: 'POST',
        body: { handle, context },
        signal,
      });
    },

    async respond(
      handle: string,
      accept: boolean,
      signal?: AbortSignal,
    ): Promise<FriendshipDTO> {
      return transport.request<FriendshipDTO>(
        buildPath(API_ENDPOINTS.friendRespond, { handle }),
        { method: 'POST', body: { accept }, signal },
      );
    },

    async setFollow(
      handle: string,
      following: boolean,
      signal?: AbortSignal,
    ): Promise<FollowDTO> {
      return transport.request<FollowDTO>(
        buildPath(API_ENDPOINTS.playerFollow, { handle }),
        { method: 'POST', body: { following }, signal },
      );
    },
  };
}
