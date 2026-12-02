import { useMemo, useState } from 'react';
import {
  Check,
  Clock,
  MessageCircle,
  Plus,
  Search,
  Users,
  UserPlus,
  X,
} from 'lucide-react';
import { Avatar } from './Avatar';
import { ClubIcon } from './Sidebar';
import { GameArtwork } from './GameArt';
import { GlassButton } from './GlassButton';
import { api } from '../api';
import { useApiResource } from '../hooks/useApiResource';
import type { GameCatalogEntry } from '../data/gamesCatalog';
import type {
  Club,
  DiscoveryVibe,
  FriendRequest,
  MemberStatus,
  PlayerProfile,
} from '../types';

interface DiscoverViewProps {
  players: PlayerProfile[];
  clubs: Club[];
  friendRequests: FriendRequest[];
  onFriendAction: (handle: string) => void;
  onAcceptRequest: (request: FriendRequest) => void;
  onDeclineRequest: (request: FriendRequest) => void;
  onMessageFriend: (handle: string) => void;
  onInspectPlayer: (handle: string) => void;
  onInviteToClub: (clubId: string, handle: string) => void;
  onOpenClubRoom: (clubId: string) => void;
  onToggleJoinClub: (clubId: string) => void;
  onOpenCreateClub: () => void;
}

type StatusFilter = 'any' | MemberStatus;

const STATUS_OPTIONS: { id: StatusFilter; label: string }[] = [
  { id: 'any', label: 'Any' },
  { id: 'in-game', label: 'Live' },
  { id: 'online', label: 'Online' },
  { id: 'away', label: 'Away' },
];

const STATUS_STYLE: Record<MemberStatus, { label: string; dot: string; text: string }> = {
  'in-game': { label: 'In-Game', dot: 'bg-[#FF6B35] text-[#FF6B35]', text: 'text-[#FF9F43]' },
  online: { label: 'Online', dot: 'bg-[#22D3EE] text-[#22D3EE]', text: 'text-[#67E8F9]' },
  away: { label: 'Away', dot: 'bg-[#FF9F43] text-[#FF9F43]', text: 'text-[#FFBE76]' },
  offline: { label: 'Offline', dot: 'bg-[#6D6288] text-[#6D6288]', text: 'text-[#8F83AB]' },
};

const VIBE_LABEL: Record<DiscoveryVibe, string> = {
  competitive: 'Ranked',
  casual: 'Casual',
  coaching: 'Coach',
  chill: 'Chill',
};

/**
 * Matchmaking / friend discovery: ranks players by shared game, mutual clubs,
 * live status and play-style vibe, then exposes every social action inline.
 */
export function DiscoverView({
  players,
  clubs,
  friendRequests,
  onFriendAction,
  onAcceptRequest,
  onDeclineRequest,
  onMessageFriend,
  onInspectPlayer,
  onInviteToClub,
  onOpenClubRoom,
  onToggleJoinClub,
  onOpenCreateClub,
}: DiscoverViewProps) {
  const [gameFilter, setGameFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('any');
  const [search, setSearch] = useState('');
  const [inviteHandle, setInviteHandle] = useState<string | null>(null);

  const games = useApiResource<GameCatalogEntry[]>(
    (signal) => api.games.list(signal),
    [],
  );

  const joinedClubs = useMemo(() => clubs.filter((club) => club.joined), [clubs]);
  const discoverClubs = useMemo(
    () => clubs.filter((club) => !club.joined && club.category !== 'general'),
    [clubs],
  );

  const gameTags = useMemo(() => {
    const map = new Map<string, string>();
    for (const game of games.data ?? []) {
      map.set(game.id, game.tag);
    }
    return map;
  }, [games.data]);

  const activeGameTag = gameFilter === 'all' ? null : gameTags.get(gameFilter) ?? null;
  const joinedClubTags = useMemo(
    () => joinedClubs.map((club) => club.tag.toLowerCase()),
    [joinedClubs],
  );

  const rankedPlayers = useMemo(() => {
    const query = search.trim().toLowerCase();

    const scored = players.map((player) => {
      let score = 0;
      if (activeGameTag && player.mainTag.toLowerCase() === activeGameTag.toLowerCase()) {
        score += 6;
      }
      if (player.friendship === 'pending_incoming') score += 5;
      if (player.friendship === 'pending_outgoing') score += 1;
      if (player.friendship === 'friends') score += 2;
      if (player.status === 'in-game') score += 4;
      else if (player.status === 'online') score += 3;
      else if (player.status === 'away') score += 1;

      const sharedClubs = (player.mutualClubTags ?? []).filter((tag) =>
        joinedClubTags.includes(tag.toLowerCase()),
      ).length;
      score += sharedClubs * 2;

      return { player, score, sharedClubs };
    });

    return scored
      .filter(({ player }) => {
        if (statusFilter !== 'any' && player.status !== statusFilter) return false;
        if (activeGameTag && player.mainTag.toLowerCase() !== activeGameTag.toLowerCase()) {
          return false;
        }
        if (!query) return true;
        return (
          player.handle.toLowerCase().includes(query) ||
          player.name.toLowerCase().includes(query) ||
          player.mainTag.toLowerCase().includes(query) ||
          player.role.toLowerCase().includes(query) ||
          (player.currentGame ?? '').toLowerCase().includes(query)
        );
      })
      .sort((a, b) => b.score - a.score);
  }, [players, statusFilter, activeGameTag, search, joinedClubTags]);

  const gameList = games.data ?? [];
  const hasFilters = Boolean(search) || statusFilter !== 'any' || gameFilter !== 'all';
  const inviteTarget = players.find((player) => player.handle === inviteHandle) ?? null;

  const resetFilters = () => {
    setSearch('');
    setStatusFilter('any');
    setGameFilter('all');
  };

  return (
    <div className="space-y-4">
      {/* Matchmaking header: game artwork rail + live status chips */}
      <section className="glass-panel rounded-2xl p-3.5 sm:p-4 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="liquid-glass flex h-9 w-9 items-center justify-center rounded-xl text-[#22D3EE]">
              <Users className="h-4 w-4" aria-hidden="true" />
            </span>
            <h1 className="text-base font-bold text-white">Find Squad</h1>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono tabular-nums text-xs font-semibold text-[#FF9F43]">
              {rankedPlayers.length}
            </span>
            <GlassButton
              icon={Plus}
              size="sm"
              variant="primary"
              ariaLabel="Create a club"
              onClick={onOpenCreateClub}
            />
          </div>
        </div>

        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8F83AB]"
            aria-hidden="true"
          />
          <label htmlFor="discover-search" className="sr-only">
            Search players
          </label>
          <input
            id="discover-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Handle, role, game"
            className="h-10 w-full rounded-xl border border-white/12 bg-[#0D091A]/80 pl-9 pr-9 text-xs text-white placeholder:text-[#6F6388] focus:border-[#22D3EE]/60"
          />
          {search ? (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#8F83AB] hover:text-white"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        {/* Game artwork rail */}
        <div className="hide-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          <button
            type="button"
            onClick={() => setGameFilter('all')}
            aria-pressed={gameFilter === 'all'}
            aria-label="All games"
            className={`liquid-glass flex h-[68px] w-[68px] shrink-0 flex-col items-center justify-center gap-1 rounded-2xl ${
              gameFilter === 'all' ? 'border-[#22D3EE]/70' : ''
            }`}
          >
            <GamepadAll className="h-4 w-4 text-[#A5F3FC]" />
            <span className="text-[9px] font-semibold text-white/80">All</span>
          </button>

          {games.loading
            ? [0, 1, 2].map((index) => (
                <div
                  key={`skeleton-${index}`}
                  className="h-[68px] w-[68px] shrink-0 animate-pulse rounded-2xl border border-white/10 bg-white/[0.05]"
                  aria-hidden="true"
                />
              ))
            : gameList.map((game) => (
                <button
                  key={game.id}
                  type="button"
                  onClick={() => setGameFilter((current) => (current === game.id ? 'all' : game.id))}
                  aria-pressed={gameFilter === game.id}
                  aria-label={game.name}
                  className="group w-[76px] shrink-0 rounded-2xl text-left"
                >
                  <GameArtwork game={game} size="sm" selected={gameFilter === game.id} />
                </button>
              ))}
        </div>

        {games.error ? (
          <button
            type="button"
            onClick={games.reload}
            className="w-full rounded-xl border border-[#FF3E8A]/30 bg-[#FF3E8A]/10 py-1.5 text-[11px] font-medium text-[#FF8AB8]"
          >
            {games.error} · retry
          </button>
        ) : null}

        {/* Status chips */}
        <div
          role="tablist"
          aria-label="Filter by status"
          className="hide-scrollbar flex gap-1.5 overflow-x-auto"
        >
          {STATUS_OPTIONS.map((option) => {
            const active = statusFilter === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatusFilter(option.id)}
                className={`liquid-glass h-8 shrink-0 rounded-xl px-3 text-[11px] font-semibold ${
                  active ? 'border-[#FF6B35]/60 text-white' : 'text-[#B5A9CE]'
                }`}
              >
                {option.label}
              </button>
            );
          })}
          {hasFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              aria-label="Reset filters"
              className="ml-auto inline-flex h-8 shrink-0 items-center gap-1 rounded-xl px-2 text-[11px] font-medium text-[#22D3EE]"
            >
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </section>

      {/* Incoming friend requests */}
      {friendRequests.length > 0 ? (
        <section className="glass-panel rounded-2xl p-3.5 space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold text-white">Requests</h2>
            <span className="font-mono tabular-nums text-xs font-semibold text-[#FF3E8A]">
              {friendRequests.length}
            </span>
          </div>

          <ul className="space-y-2">
            {friendRequests.map((request) => (
              <li
                key={request.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-[#120C24]/60 p-2"
              >
                <button
                  type="button"
                  onClick={() => onInspectPlayer(request.handle)}
                  className="flex min-w-0 items-center gap-2.5 text-left"
                >
                  <Avatar src={request.avatar} name={request.name} size="sm" />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-white">
                      {request.handle}
                    </span>
                    <span className="block truncate text-[11px] text-[#9B8FB8]">
                      {request.gameTag} · {request.timestamp}
                    </span>
                  </span>
                </button>

                <div className="flex shrink-0 items-center gap-1.5">
                  <GlassButton
                    icon={Check}
                    size="sm"
                    variant="cyan"
                    ariaLabel={`Accept ${request.handle}`}
                    onClick={() => onAcceptRequest(request)}
                  />
                  <GlassButton
                    icon={X}
                    size="sm"
                    variant="danger"
                    ariaLabel={`Decline ${request.handle}`}
                    onClick={() => onDeclineRequest(request)}
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* Matched players */}
      <section aria-label="Player matches" className="space-y-2.5">
        {rankedPlayers.length === 0 ? (
          <div className="glass-panel rounded-2xl p-6 text-center space-y-3">
            <p className="text-sm text-[#A79BC2]">No matches</p>
            <GlassButton
              icon={X}
              label="Reset"
              size="sm"
              variant="cyan"
              ariaLabel="Reset matchmaking filters"
              onClick={resetFilters}
            />
          </div>
        ) : (
          rankedPlayers.map(({ player, sharedClubs }) => {
            const status = STATUS_STYLE[player.status];
            return (
              <article
                key={player.id}
                className="glass-panel rounded-2xl p-3 transition-colors hover:border-white/[0.16]"
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onInspectPlayer(player.handle)}
                    aria-label={`Open ${player.handle}`}
                    className="flex min-w-0 items-center gap-2.5 text-left"
                  >
                    <span className="relative shrink-0">
                      <Avatar src={player.avatar} name={player.name} size="md" />
                      <span
                        aria-hidden="true"
                        className={`status-dot absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full ${status.dot}`}
                      />
                    </span>
                    <span className="min-w-0">
                      <span className="flex items-center gap-1.5">
                        <span className="truncate text-sm font-semibold text-white">
                          {player.handle}
                        </span>
                        <span className={`shrink-0 text-[10px] font-medium ${status.text}`}>
                          {status.label}
                        </span>
                      </span>
                      <span className="mt-0.5 flex min-w-0 items-center gap-1.5 text-[11px] text-[#9B8FB8]">
                        <span className="font-mono text-[#FF9F43]">{player.mainTag}</span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{player.role}</span>
                      </span>
                      <span className="mt-0.5 flex flex-wrap items-center gap-1">
                        {player.region ? (
                          <span className="rounded-md bg-white/[0.06] px-1.5 py-0.5 text-[9px] font-medium text-[#C2B7D9]">
                            {player.region}
                          </span>
                        ) : null}
                        {player.vibe ? (
                          <span className="rounded-md bg-[#FF6B35]/12 px-1.5 py-0.5 text-[9px] font-semibold text-[#FFBE76]">
                            {VIBE_LABEL[player.vibe]}
                          </span>
                        ) : null}
                        {sharedClubs > 0 ? (
                          <span className="rounded-md bg-[#22D3EE]/12 px-1.5 py-0.5 text-[9px] font-semibold text-[#A5F3FC]">
                            {sharedClubs} shared
                          </span>
                        ) : null}
                      </span>
                    </span>
                  </button>

                  <div className="flex shrink-0 items-center gap-1.5">
                    {player.friendship === 'friends' ? (
                      <GlassButton
                        icon={MessageCircle}
                        size="sm"
                        variant="cyan"
                        ariaLabel={`Message ${player.handle}`}
                        onClick={() => onMessageFriend(player.handle)}
                      />
                    ) : player.friendship === 'pending_incoming' ? (
                      <GlassButton
                        icon={Check}
                        size="sm"
                        variant="primary"
                        ariaLabel={`Accept ${player.handle}`}
                        onClick={() => onFriendAction(player.handle)}
                      />
                    ) : player.friendship === 'pending_outgoing' ? (
                      <span
                        aria-label={`Request pending for ${player.handle}`}
                        className="liquid-glass flex h-8 w-8 items-center justify-center rounded-2xl text-[#FFBE76]"
                      >
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    ) : (
                      <GlassButton
                        icon={UserPlus}
                        size="sm"
                        variant="primary"
                        ariaLabel={`Add ${player.handle}`}
                        onClick={() => onFriendAction(player.handle)}
                      />
                    )}

                    <GlassButton
                      icon={Users}
                      size="sm"
                      ariaLabel={`Invite ${player.handle} to a club`}
                      onClick={() => setInviteHandle(player.handle)}
                    />
                  </div>
                </div>
              </article>
            );
          })
        )}
      </section>

      {/* Clubs to join */}
      {discoverClubs.length > 0 ? (
        <section aria-label="Clubs to join" className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-xs font-semibold text-white">Open Clubs</h2>
            <span className="font-mono tabular-nums text-[11px] text-[#9B8FB8]">
              {discoverClubs.length}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {discoverClubs.map((club) => {
              const game = gameList.find((entry) => entry.id === club.gameId) ?? null;
              return (
                <article
                  key={club.id}
                  className="glass-panel flex items-center gap-3 rounded-2xl p-2.5"
                >
                  {game ? (
                    <button
                      type="button"
                      onClick={() => onOpenClubRoom(club.id)}
                      aria-label={`Open ${club.tag}`}
                      className="w-16 shrink-0"
                    >
                      <GameArtwork game={game} size="sm" />
                    </button>
                  ) : (
                    <span className="liquid-glass flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-[#FF9F43]">
                      <ClubIcon icon={club.icon} className="h-5 w-5" />
                    </span>
                  )}

                  <div className="min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => onOpenClubRoom(club.id)}
                      className="block w-full truncate text-left text-sm font-semibold text-white hover:text-[#FF9F43]"
                    >
                      {club.tag}
                    </button>
                    <p className="truncate text-[11px] text-[#9B8FB8]">
                      <span className="font-mono tabular-nums">{club.onlineCount}</span> online ·{' '}
                      <span className="font-mono tabular-nums">{club.memberCount}</span>
                    </p>
                  </div>

                  <GlassButton
                    icon={Plus}
                    size="sm"
                    variant="primary"
                    ariaLabel={`Join ${club.tag}`}
                    onClick={() => onToggleJoinClub(club.id)}
                  />
                </article>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* Invite-to-club sheet */}
      {inviteTarget ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
          <div
            onClick={() => setInviteHandle(null)}
            className="animate-backdrop-fade absolute inset-0 bg-[#07040F]/80 backdrop-blur-md"
          />
          <div className="sheet-rise liquid-glass relative z-10 w-full max-w-sm rounded-t-3xl border border-white/15 p-4 sm:rounded-3xl">
            <div className="relative z-10 mb-3 flex items-center justify-between">
              <p className="truncate text-sm font-semibold text-white">
                {inviteTarget.handle}
              </p>
              <GlassButton
                icon={X}
                size="sm"
                ariaLabel="Close invite"
                onClick={() => setInviteHandle(null)}
              />
            </div>

            <ul className="relative z-10 space-y-2">
              {joinedClubs
                .filter((club) => club.category !== 'general')
                .map((club) => (
                  <li key={club.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onInviteToClub(club.id, inviteTarget.handle);
                        setInviteHandle(null);
                      }}
                      className="liquid-glass flex h-11 w-full items-center justify-between gap-3 rounded-2xl px-3 text-left"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <ClubIcon icon={club.icon} className="h-4 w-4 text-[#FF9F43]" />
                        <span className="truncate text-xs font-semibold text-white">
                          {club.tag}
                        </span>
                      </span>
                      <Plus className="h-3.5 w-3.5 shrink-0 text-[#22D3EE]" aria-hidden="true" />
                    </button>
                  </li>
                ))}
            </ul>

            {joinedClubs.filter((club) => club.category !== 'general').length === 0 ? (
              <button
                type="button"
                onClick={() => {
                  setInviteHandle(null);
                  onOpenCreateClub();
                }}
                className="liquid-glass relative z-10 flex h-11 w-full items-center justify-center gap-2 rounded-2xl text-xs font-semibold text-white"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>New club</span>
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}

/** Neutral "all games" emblem so the rail has a clear reset affordance. */
function GamepadAll({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <rect x="2.5" y="6.5" width="19" height="12" rx="5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M7 10.5v4M5 12.5h4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="16" cy="11.5" r="1.1" fill="currentColor" />
      <circle cx="18.2" cy="14" r="1.1" fill="currentColor" />
    </svg>
  );
}
