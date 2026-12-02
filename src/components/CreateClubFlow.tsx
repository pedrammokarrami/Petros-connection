import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Globe2,
  Lock,
  Search,
  Sparkles,
  Ticket,
  X,
  type LucideIcon,
} from 'lucide-react';
import { ClubIcon } from './Sidebar';
import { GameArtwork, GameEmblem } from './GameArt';
import { GlassButton } from './GlassButton';
import { api } from '../api';
import { useApiResource } from '../hooks/useApiResource';
import type { GameCatalogEntry } from '../data/gamesCatalog';
import type { ClubIconKey, ClubPrivacy, CreateClubDraft } from '../types';
import { formatClubTag, validateClubForm } from '../utils/appLogic';

interface CreateClubFlowProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateClub: (draft: CreateClubDraft) => void;
}

const TOTAL_STEPS = 5;

const EMBLEMS: ClubIconKey[] = ['gamepad', 'crosshair', 'flame', 'trophy', 'zap', 'shield'];

const PRIVACY_OPTIONS: { id: ClubPrivacy; label: string; icon: LucideIcon }[] = [
  { id: 'open', label: 'Open', icon: Globe2 },
  { id: 'invite', label: 'Invite', icon: Ticket },
  { id: 'private', label: 'Private', icon: Lock },
];

/**
 * Full create-club flow: emblem + name, privacy, game artwork picker,
 * game-mode picker and a one-tap create. Every step updates local state and
 * the club is committed immediately on finish.
 */
export function CreateClubFlow({ isOpen, onClose, onCreateClub }: CreateClubFlowProps) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [emblem, setEmblem] = useState<ClubIconKey>('gamepad');
  const [privacy, setPrivacy] = useState<ClubPrivacy>('open');
  const [category, setCategory] = useState<'game' | 'event'>('game');
  const [gameId, setGameId] = useState('');
  const [gameModeId, setGameModeId] = useState('');
  const [gameSearch, setGameSearch] = useState('');
  const [error, setError] = useState<string | null>(null);

  const games = useApiResource<GameCatalogEntry[]>(
    (signal) => api.games.list(signal),
    [isOpen],
  );

  useEffect(() => {
    if (isOpen) {
      setStep(0);
      setError(null);
      setGameSearch('');
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const availableGames = games.data ?? [];
  const previewTag = formatClubTag(name) || '#NewClub';

  const filteredGames = useMemo(() => {
    const query = gameSearch.trim().toLowerCase();
    if (!query) return availableGames;
    return availableGames.filter(
      (game) =>
        game.name.toLowerCase().includes(query) ||
        game.short.toLowerCase().includes(query) ||
        game.tag.toLowerCase().includes(query),
    );
  }, [availableGames, gameSearch]);

  const selectedGame = availableGames.find((game) => game.id === gameId) ?? null;
  const selectedMode =
    selectedGame?.modes.find((mode) => mode.id === gameModeId) ?? null;

  if (!isOpen) return null;

  const canAdvance = (): boolean => {
    if (step === 0) return name.trim().length >= 2;
    if (step === 1) return true;
    if (step === 2) return Boolean(gameId);
    if (step === 3) return Boolean(gameModeId);
    return true;
  };

  const goNext = () => {
    if (step === 0) {
      const validationError = validateClubForm(name, description);
      if (validationError) {
        setError(validationError);
        return;
      }
      setError(null);
    }
    setStep((current) => Math.min(TOTAL_STEPS - 1, current + 1));
  };

  const goBack = () => {
    setError(null);
    setStep((current) => Math.max(0, current - 1));
  };

  const handleCreate = () => {
    if (!selectedGame || !selectedMode) {
      setError('Pick a game and a mode.');
      return;
    }
    onCreateClub({
      name: name.trim(),
      tag: previewTag,
      description:
        description.trim() ||
        `${selectedGame.short} · ${selectedMode.name} text lounge.`,
      icon: emblem,
      category,
      gameId: selectedGame.id,
      gameModeId: selectedMode.id,
      privacy,
    });
    setName('');
    setDescription('');
    setEmblem('gamepad');
    setPrivacy('open');
    setCategory('game');
    setGameId('');
    setGameModeId('');
    setError(null);
    setStep(0);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-club-flow-title"
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
    >
      <div
        onClick={onClose}
        className="animate-backdrop-fade absolute inset-0 bg-[#07040F]/80 backdrop-blur-md"
      />

      <div className="sheet-rise liquid-glass relative z-10 flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-white/15 sm:rounded-3xl">
        <div className="relative z-10 flex items-center justify-between gap-3 border-b border-white/[0.08] px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="liquid-glass flex h-9 w-9 items-center justify-center rounded-xl text-[#FF9F43]">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2 id="create-club-flow-title" className="text-sm font-bold text-white">
              New Club
            </h2>
          </div>

          <div className="flex items-center gap-1.5" aria-hidden="true">
            {Array.from({ length: TOTAL_STEPS }).map((_, index) => (
              <span
                key={index}
                className={`rounded-full transition-all duration-200 ${
                  index === step
                    ? 'step-dot-active h-1.5 w-5 bg-gradient-to-r from-[#FF6B35] to-[#FF3E8A]'
                    : index < step
                      ? 'h-1.5 w-1.5 bg-[#22D3EE]'
                      : 'h-1.5 w-1.5 bg-white/18'
                }`}
              />
            ))}
          </div>

          <GlassButton
            icon={X}
            size="sm"
            ariaLabel="Close create club"
            onClick={onClose}
          />
        </div>

        <div className="relative z-10 min-h-0 flex-1 overflow-y-auto px-4 py-4">
          {step === 0 ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="liquid-glass flex h-14 w-14 items-center justify-center rounded-2xl">
                  <ClubIcon icon={emblem} className="h-6 w-6 text-[#FF9F43]" />
                </span>
                <div className="min-w-0">
                  <p className="truncate font-mono text-base font-semibold text-[#22D3EE]">
                    {previewTag}
                  </p>
                  <p className="font-mono tabular-nums text-[11px] text-[#8F83AB]">
                    {name.trim().length}/28
                  </p>
                </div>
              </div>

              <label htmlFor="club-flow-name" className="sr-only">
                Club name
              </label>
              <input
                id="club-flow-name"
                type="text"
                maxLength={28}
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  if (error) setError(null);
                }}
                placeholder="Club name"
                className="h-12 w-full rounded-2xl border border-white/12 bg-[#0D091A]/85 px-4 text-base font-semibold text-white placeholder:text-[#6F6388] focus:border-[#22D3EE]/60"
              />

              <div
                role="radiogroup"
                aria-label="Club emblem"
                className="grid grid-cols-6 gap-2"
              >
                {EMBLEMS.map((option) => (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={emblem === option}
                    aria-label={`${option} emblem`}
                    onClick={() => setEmblem(option)}
                    className={`liquid-glass flex h-11 items-center justify-center rounded-xl ${
                      emblem === option ? 'border-[#22D3EE]/70 text-[#A5F3FC]' : 'text-[#FF9F43]/80'
                    }`}
                  >
                    <ClubIcon icon={option} className="h-4 w-4" />
                  </button>
                ))}
              </div>

              <label htmlFor="club-flow-topic" className="sr-only">
                Club topic
              </label>
              <input
                id="club-flow-topic"
                type="text"
                maxLength={120}
                value={description}
                onChange={(event) => {
                  setDescription(event.target.value);
                  if (error) setError(null);
                }}
                placeholder="Topic (optional)"
                className="h-10 w-full rounded-xl border border-white/12 bg-[#0D091A]/85 px-3.5 text-xs text-white placeholder:text-[#6F6388] focus:border-[#22D3EE]/60"
              />
            </div>
          ) : null}

          {step === 1 ? (
            <div className="space-y-3">
              <div role="radiogroup" aria-label="Club privacy" className="grid gap-2.5">
                {PRIVACY_OPTIONS.map((option) => {
                  const Icon = option.icon;
                  const active = privacy === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setPrivacy(option.id)}
                      className={`liquid-glass flex items-center justify-between gap-3 rounded-2xl px-3.5 py-3 ${
                        active ? 'border-[#22D3EE]/70' : ''
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <Icon
                          className={`h-4 w-4 ${active ? 'text-[#A5F3FC]' : 'text-[#FF9F43]'}`}
                          aria-hidden="true"
                        />
                        <span className="text-sm font-semibold text-white">{option.label}</span>
                      </span>
                      {active ? (
                        <Check className="h-4 w-4 text-[#22D3EE]" aria-hidden="true" />
                      ) : null}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2" role="radiogroup" aria-label="Club type">
                {(
                  [
                    { id: 'game', label: 'Game' },
                    { id: 'event', label: 'Event' },
                  ] as const
                ).map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={category === option.id}
                    onClick={() => setCategory(option.id)}
                    className={`liquid-glass h-9 flex-1 rounded-xl text-xs font-semibold ${
                      category === option.id
                        ? 'border-[#FF6B35]/60 text-white'
                        : 'text-[#B5A9CE]'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="space-y-3">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8F83AB]"
                  aria-hidden="true"
                />
                <label htmlFor="club-flow-game-search" className="sr-only">
                  Search games
                </label>
                <input
                  id="club-flow-game-search"
                  type="search"
                  value={gameSearch}
                  onChange={(event) => setGameSearch(event.target.value)}
                  placeholder="Search games"
                  className="h-10 w-full rounded-xl border border-white/12 bg-[#0D091A]/85 pl-9 pr-3 text-xs text-white placeholder:text-[#6F6388] focus:border-[#22D3EE]/60"
                />
              </div>

              {games.loading ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3" aria-hidden="true">
                  {[0, 1, 2, 3].map((index) => (
                    <div
                      key={index}
                      className="h-28 animate-pulse rounded-[18px] border border-white/10 bg-white/[0.05]"
                    />
                  ))}
                </div>
              ) : null}

              {!games.loading && games.error ? (
                <div className="flex flex-col items-center gap-2 py-6">
                  <p className="text-xs text-[#FF8AB8]">{games.error}</p>
                  <GlassButton
                    icon={ArrowRight}
                    label="Retry"
                    size="sm"
                    variant="cyan"
                    ariaLabel="Retry loading games"
                    onClick={games.reload}
                  />
                </div>
              ) : null}

              {!games.loading && !games.error && filteredGames.length === 0 ? (
                <p className="py-8 text-center text-xs text-[#9B8FB8]">No match</p>
              ) : null}

              {!games.loading && !games.error ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {filteredGames.map((game) => {
                    const active = gameId === game.id;
                    return (
                      <button
                        key={game.id}
                        type="button"
                        aria-pressed={active}
                        aria-label={`Select ${game.name}`}
                        onClick={() => {
                          setGameId(game.id);
                          setGameModeId(game.modes[0]?.id ?? '');
                          setError(null);
                        }}
                        className="relative rounded-[18px] text-left"
                      >
                        <GameArtwork game={game} selected={active} />
                        {active ? (
                          <span className="absolute right-1.5 top-1.5 z-20 flex h-5 w-5 items-center justify-center rounded-full bg-[#22D3EE] text-[#0D091A]">
                            <Check className="h-3 w-3" aria-hidden="true" />
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>
          ) : null}

          {step === 3 ? (
            <div className="space-y-3">
              {selectedGame ? (
                <div className="flex items-center gap-3">
                  <GameArtwork game={selectedGame} size="sm" className="w-24 shrink-0" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-white">{selectedGame.name}</p>
                    <p className="font-mono text-[11px] text-[#22D3EE]">{selectedGame.tag}</p>
                  </div>
                </div>
              ) : null}

              <div role="radiogroup" aria-label="Game mode" className="grid gap-2.5">
                {(selectedGame?.modes ?? []).map((mode) => {
                  const active = gameModeId === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setGameModeId(mode.id)}
                      className={`liquid-glass flex items-center justify-between gap-3 rounded-2xl p-3 text-left ${
                        active ? 'border-[#22D3EE]/70' : ''
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-black/30 text-[#FF9F43]">
                          <GameEmblem glyph={selectedGame?.glyph ?? 'gamepad'} className="h-4 w-4" />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold text-white">
                            {mode.name}
                          </span>
                          <span className="block truncate text-[11px] text-[#9B8FB8]">
                            {mode.tagline}
                          </span>
                        </span>
                      </span>
                      <span className="flex shrink-0 items-center gap-2">
                        <span className="font-mono text-[10px] font-semibold text-[#22D3EE]">
                          {mode.squad}
                        </span>
                        <span className="flex items-center gap-1" aria-hidden="true">
                          {[1, 2, 3].map((level) => (
                            <span
                              key={level}
                              className={`h-1.5 w-1.5 rounded-full ${
                                level <= mode.intensity ? 'bg-[#FF6B35]' : 'bg-white/15'
                              }`}
                            />
                          ))}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {step === 4 ? (
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                {selectedGame ? (
                  <GameArtwork game={selectedGame} size="md" className="w-28 shrink-0" />
                ) : null}
                <div className="min-w-0 space-y-1">
                  <p className="truncate text-base font-bold text-white">{name.trim()}</p>
                  <p className="font-mono text-xs font-semibold text-[#22D3EE]">{previewTag}</p>
                  <p className="truncate text-[11px] text-[#9B8FB8]">
                    {selectedGame?.short ?? '—'} · {selectedMode?.name ?? '—'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="liquid-glass inline-flex h-9 items-center gap-2 rounded-xl px-3 text-[11px] font-semibold text-[#EDE8F8]">
                  <ClubIcon icon={emblem} className="h-3.5 w-3.5 text-[#FF9F43]" />
                  <span className="capitalize">{privacy}</span>
                </span>
                <span className="liquid-glass inline-flex h-9 items-center gap-2 rounded-xl px-3 text-[11px] font-semibold text-[#EDE8F8]">
                  <span className="capitalize">{category}</span>
                </span>
              </div>
            </div>
          ) : null}

          {error ? (
            <p role="alert" className="mt-3 text-xs font-medium text-[#FF8AB8]">
              {error}
            </p>
          ) : null}
        </div>

        <div className="relative z-10 flex items-center justify-between gap-2 border-t border-white/[0.08] px-4 py-3">
          <GlassButton
            icon={ArrowLeft}
            size="md"
            ariaLabel="Previous step"
            onClick={goBack}
            disabled={step === 0}
          />

          {step < TOTAL_STEPS - 1 ? (
            <GlassButton
              icon={ArrowRight}
              label="Next"
              variant="primary"
              size="md"
              ariaLabel="Next step"
              onClick={goNext}
              disabled={!canAdvance()}
            />
          ) : (
            <GlassButton
              icon={Check}
              label="Create"
              variant="primary"
              size="md"
              ariaLabel="Create club"
              onClick={handleCreate}
            />
          )}
        </div>
      </div>
    </div>
  );
}
