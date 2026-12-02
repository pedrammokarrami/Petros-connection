import type { GameCatalogEntry } from '../../data/gamesCatalog';
import { API_ENDPOINTS } from '../endpoints';
import { mapGameDTO } from '../mappers';
import type { ApiTransport, GameDTO, GamesService, ListDTO } from '../types';

export function createGamesService(transport: ApiTransport): GamesService {
  return {
    async list(signal?: AbortSignal): Promise<GameCatalogEntry[]> {
      const page = await transport.request<ListDTO<GameDTO>>(API_ENDPOINTS.games, {
        signal,
      });
      return page.items.map(mapGameDTO);
    },
  };
}
