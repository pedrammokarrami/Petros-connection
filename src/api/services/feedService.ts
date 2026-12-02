import { API_ENDPOINTS } from '../endpoints';
import { mapPostDTO } from '../mappers';
import type {
  ApiTransport,
  CreatePostPayload,
  FeedService,
  ListDTO,
  Post,
  PostDTO,
} from '../types';

export function createFeedService(transport: ApiTransport): FeedService {
  return {
    async listPosts(signal?: AbortSignal): Promise<Post[]> {
      const page = await transport.request<ListDTO<PostDTO>>(API_ENDPOINTS.posts, {
        signal,
      });
      return page.items.map(mapPostDTO);
    },

    async createPost(payload: CreatePostPayload, signal?: AbortSignal): Promise<Post> {
      const dto = await transport.request<PostDTO>(API_ENDPOINTS.posts, {
        method: 'POST',
        body: payload,
        signal,
      });
      return mapPostDTO(dto);
    },
  };
}
