import { API_ENDPOINTS, buildPath } from '../endpoints';
import { mapClubDTO, toCreateClubRequest } from '../mappers';
import type {
  ApiTransport,
  Club,
  ClubsService,
  ClubDTO,
  CreateClubDraft,
  ListDTO,
} from '../types';

export function createClubsService(transport: ApiTransport): ClubsService {
  return {
    async list(signal?: AbortSignal): Promise<Club[]> {
      const page = await transport.request<ListDTO<ClubDTO>>(API_ENDPOINTS.clubs, {
        signal,
      });
      return page.items.map(mapClubDTO);
    },

    async create(input: CreateClubDraft, signal?: AbortSignal): Promise<Club> {
      const dto = await transport.request<ClubDTO>(API_ENDPOINTS.clubs, {
        method: 'POST',
        body: toCreateClubRequest(input),
        signal,
      });
      return mapClubDTO(dto);
    },

    async setMembership(
      clubId: string,
      joined: boolean,
      signal?: AbortSignal,
    ): Promise<Club> {
      const dto = await transport.request<ClubDTO>(
        buildPath(API_ENDPOINTS.clubMembership, { clubId }),
        { method: 'PATCH', body: { joined }, signal },
      );
      return mapClubDTO(dto);
    },
  };
}
