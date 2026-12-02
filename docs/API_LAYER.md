# API Layer

Every social action in the app goes through `src/api`. UI components never build
URLs, never call `fetch`, and never hold fake logic: they call a typed service
and get domain objects back.

```
src/api/
  config.ts        env → ApiConfig, bearer token storage
  endpoints.ts     every path template + buildPath / toRoutePattern helpers
  errors.ts        ApiError, toApiError, describeApiError
  httpClient.ts    live fetch transport (timeout, auth header, JSON, errors)
  mockTransport.ts in-memory transport with latency + abort + failure injection
  types.ts         DTOs (snake_case) + service contracts (domain types)
  mappers.ts       DTO ⇄ domain mappers (defensive defaults on every field)
  services/
    clubsService.ts   list / create / membership
    friendsService.ts list players / send request / respond / follow
    feedService.ts    list posts / create post
    gamesService.ts   game + game-mode catalog
  client.ts        picks the transport from env, exposes `api`
  index.ts         public barrel
```

Path templates live in `endpoints.ts` and feed both sides: services call
`buildPath(API_ENDPOINTS.clubMembership, { clubId })`, and the mock transport
compiles the same constant with `toRoutePattern(...)`, so a path can never drift
between the real and mock implementations.

## Switching to a real backend

Set two variables (see `.env.example`):

```bash
VITE_API_BASE_URL="https://api.example.com/v1"
VITE_API_MODE="live"
```

With no base URL the mock transport is used, so the product is fully usable
offline and in previews. `VITE_API_MOCK_LATENCY_MS` and
`VITE_API_MOCK_FAILURE_RATE` exist purely to exercise loading and error states.

The bearer token is injected automatically from `localStorage` under
`aigameria_api_token_v1` (`writeApiToken` / `readApiToken` in `config.ts`).

## Endpoint contract

| Method | Path                              | Returns                        |
| ------ | --------------------------------- | ------------------------------ |
| GET    | `/games`                          | `ListDTO<GameDTO>`             |
| GET    | `/clubs`                          | `ListDTO<ClubDTO>`             |
| POST   | `/clubs`                          | `ClubDTO`                      |
| PATCH  | `/clubs/:id/membership`           | `ClubDTO`                      |
| GET    | `/players?game=&status=&q=`       | `ListDTO<PlayerDTO>`           |
| POST   | `/players/:handle/follow`         | `FollowDTO`                    |
| POST   | `/friends/requests`               | `FriendshipDTO`                |
| POST   | `/friends/requests/:handle/respond` | `FriendshipDTO`              |
| GET    | `/posts`                          | `ListDTO<PostDTO>`             |
| POST   | `/posts`                          | `PostDTO`                      |

Lists use `{ items, total, cursor }` so cursor pagination can be added without
touching the UI. Request/response field names are snake_case; mappers translate
to the camelCase domain model in `src/types.ts`.

## Read pattern

```ts
const games = useApiResource((signal) => api.games.list(signal), []);
// games.loading → skeleton, games.error → inline retry, games.data → UI
```

`useApiResource` aborts the request when the component unmounts or the deps
change, so rapid filter changes can never race.

## Write pattern

Mutations are optimistic in the React state and fire-and-forget through the
service, e.g. `handleCreateClub`, `handleToggleJoinClub`, `handleFriendAction`,
`handlePublishPost` in `src/App.tsx`:

```ts
setClubs((prev) => [...prev, newClub]);        // instant UI
void api.clubs.create(draft).catch(() => {});  // network sync
```

To add a service: declare DTOs and a `*Service` interface in `types.ts`, add
mappers, add a `services/*.ts` factory, register it in `client.ts`, and mirror
its routes in `mockTransport.ts`. Nothing else in the UI has to change.
