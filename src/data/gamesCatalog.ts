import type { GameGlyphKey } from '../types';

/**
 * Static game + game-mode catalog.
 *
 * This is the single source of truth for the artwork tiles, emblems and mode
 * lists used by the club creation flow, club cards and matchmaking filters.
 * A real backend serves the same shape from `GET /games` (see src/api/services).
 */
export interface GameModeEntry {
  id: string;
  name: string;
  squad: string;
  intensity: 1 | 2 | 3;
  tagline: string;
}

export interface GameCatalogEntry {
  id: string;
  name: string;
  short: string;
  tag: string;
  glyph: GameGlyphKey;
  /** Two-stop gradient used by the artwork tile. */
  accent: [string, string];
  /** Glow color used for the atmospheric halo behind the tile. */
  glow: string;
  platforms: string[];
  onlineLabel: string;
  modes: GameModeEntry[];
}

export const GAME_CATALOG: GameCatalogEntry[] = [
  {
    id: 'cs2',
    name: 'Counter-Strike 2',
    short: 'CS2',
    tag: '#CS2',
    glyph: 'crosshair',
    accent: ['#FF6B35', '#7C2D12'],
    glow: 'rgba(255, 107, 53, 0.55)',
    platforms: ['Steam'],
    onlineLabel: '48k queued',
    modes: [
      {
        id: 'premier',
        name: 'Premier',
        squad: '5v5',
        intensity: 3,
        tagline: 'Ranked Elo ladder',
      },
      {
        id: 'competitive',
        name: 'Competitive',
        squad: '5v5',
        intensity: 2,
        tagline: 'Map veto · MR12',
      },
      {
        id: 'wingman',
        name: 'Wingman',
        squad: '2v2',
        intensity: 2,
        tagline: 'Short ranked sets',
      },
      {
        id: 'deathmatch',
        name: 'Deathmatch',
        squad: 'FFA',
        intensity: 1,
        tagline: 'Warmup aim grind',
      },
    ],
  },
  {
    id: 'call-of-duty',
    name: 'Call of Duty',
    short: 'CoD',
    tag: '#CallOfDuty',
    glyph: 'target',
    accent: ['#22D3EE', '#0E4C63'],
    glow: 'rgba(34, 211, 238, 0.5)',
    platforms: ['Steam', 'Battle.net', 'Xbox PC'],
    onlineLabel: '31k queued',
    modes: [
      {
        id: 'ranked-snd',
        name: 'Ranked S&D',
        squad: '4v4',
        intensity: 3,
        tagline: 'Search & Destroy',
      },
      {
        id: 'resurgence',
        name: 'Resurgence',
        squad: 'Quads',
        intensity: 3,
        tagline: 'Fast battle royale',
      },
      {
        id: 'warzone',
        name: 'Warzone BR',
        squad: 'Trios',
        intensity: 2,
        tagline: 'Full map loot run',
      },
      {
        id: 'loadout-lab',
        name: 'Loadout Lab',
        squad: 'Solo',
        intensity: 1,
        tagline: 'Tuning sessions',
      },
    ],
  },
  {
    id: 'fifa',
    name: 'EA FC Pro Clubs',
    short: 'EA FC',
    tag: '#FIFA',
    glyph: 'trophy',
    accent: ['#FF9F43', '#7A3B0B'],
    glow: 'rgba(255, 159, 67, 0.5)',
    platforms: ['EA App', 'Xbox PC', 'Steam'],
    onlineLabel: '22k queued',
    modes: [
      {
        id: 'pro-clubs',
        name: 'Pro Clubs',
        squad: '11v11',
        intensity: 3,
        tagline: 'Any-position rosters',
      },
      {
        id: 'ultimate-team',
        name: 'Ultimate Team',
        squad: '1v1',
        intensity: 2,
        tagline: 'Squad builder',
      },
      {
        id: 'seasons',
        name: 'Seasons',
        squad: '1v1',
        intensity: 2,
        tagline: 'Division ladder',
      },
      {
        id: 'practice',
        name: 'Practice Arena',
        squad: 'Solo',
        intensity: 1,
        tagline: 'Drills & set pieces',
      },
    ],
  },
  {
    id: 'valorant',
    name: 'VALORANT',
    short: 'VAL',
    tag: '#Valorant',
    glyph: 'flame',
    accent: ['#FF3E8A', '#5B1035'],
    glow: 'rgba(255, 62, 138, 0.52)',
    platforms: ['Riot Client'],
    onlineLabel: '36k queued',
    modes: [
      {
        id: 'competitive',
        name: 'Competitive',
        squad: '5v5',
        intensity: 3,
        tagline: 'Ranked queue',
      },
      {
        id: 'premier',
        name: 'Premier',
        squad: '5v5',
        intensity: 3,
        tagline: 'Team ladder',
      },
      {
        id: 'swiftplay',
        name: 'Swiftplay',
        squad: '5v5',
        intensity: 2,
        tagline: 'Short form rounds',
      },
      {
        id: 'deathmatch',
        name: 'Deathmatch',
        squad: 'FFA',
        intensity: 1,
        tagline: 'Aim warmup',
      },
    ],
  },
  {
    id: 'rocket-league',
    name: 'Rocket League',
    short: 'RL',
    tag: '#RocketLeague',
    glyph: 'rocket',
    accent: ['#67E8F9', '#12405C'],
    glow: 'rgba(103, 232, 249, 0.45)',
    platforms: ['Steam', 'Epic'],
    onlineLabel: '14k queued',
    modes: [
      {
        id: 'ranked-3v3',
        name: 'Ranked 3v3',
        squad: '3v3',
        intensity: 3,
        tagline: 'Standard ladder',
      },
      {
        id: 'ranked-2v2',
        name: 'Ranked 2v2',
        squad: '2v2',
        intensity: 3,
        tagline: 'Doubles ladder',
      },
      {
        id: 'hoops',
        name: 'Hoops',
        squad: '2v2',
        intensity: 2,
        tagline: 'Dunk variant',
      },
      {
        id: 'freeplay',
        name: 'Free Play',
        squad: 'Solo',
        intensity: 1,
        tagline: 'Mechanics drills',
      },
    ],
  },
  {
    id: 'apex',
    name: 'Apex Legends',
    short: 'APEX',
    tag: '#ApexLegends',
    glyph: 'shield',
    accent: ['#A78BFA', '#2B1758'],
    glow: 'rgba(167, 139, 250, 0.5)',
    platforms: ['Steam', 'EA App'],
    onlineLabel: '11k queued',
    modes: [
      {
        id: 'ranked-br',
        name: 'Ranked BR',
        squad: 'Trios',
        intensity: 3,
        tagline: 'RP grind',
      },
      {
        id: 'mixtape',
        name: 'Mixtape',
        squad: '6v6',
        intensity: 2,
        tagline: 'Rotating playlists',
      },
      {
        id: 'pubs',
        name: 'Pubs',
        squad: 'Duos',
        intensity: 2,
        tagline: 'Casual drops',
      },
      {
        id: 'firing-range',
        name: 'Firing Range',
        squad: 'Solo',
        intensity: 1,
        tagline: 'Recoil tuning',
      },
    ],
  },
  {
    id: 'fortnite',
    name: 'Fortnite',
    short: 'FN',
    tag: '#Fortnite',
    glyph: 'zap',
    accent: ['#FFD166', '#7A4C08'],
    glow: 'rgba(255, 209, 102, 0.45)',
    platforms: ['Epic'],
    onlineLabel: '27k queued',
    modes: [
      {
        id: 'zero-build',
        name: 'Zero Build',
        squad: 'Squads',
        intensity: 3,
        tagline: 'Pure gunplay',
      },
      {
        id: 'battle-royale',
        name: 'Battle Royale',
        squad: 'Duos',
        intensity: 3,
        tagline: 'Build fights',
      },
      {
        id: 'ranked-reload',
        name: 'Ranked Reload',
        squad: 'Duos',
        intensity: 2,
        tagline: 'Short ranked runs',
      },
      {
        id: 'creative',
        name: 'Creative',
        squad: 'Solo',
        intensity: 1,
        tagline: 'Custom maps',
      },
    ],
  },
  {
    id: 'league',
    name: 'League of Legends',
    short: 'LoL',
    tag: '#League',
    glyph: 'swords',
    accent: ['#22D3EE', '#0F3E58'],
    glow: 'rgba(34, 211, 238, 0.4)',
    platforms: ['Riot Client'],
    onlineLabel: '40k queued',
    modes: [
      {
        id: 'ranked-solo',
        name: 'Ranked Solo',
        squad: '5v5',
        intensity: 3,
        tagline: 'Solo queue ladder',
      },
      {
        id: 'flex',
        name: 'Flex',
        squad: '5v5',
        intensity: 3,
        tagline: 'Pre-made ladder',
      },
      {
        id: 'aram',
        name: 'ARAM',
        squad: '5v5',
        intensity: 2,
        tagline: 'All random',
      },
      {
        id: 'clash',
        name: 'Clash',
        squad: '5v5',
        intensity: 2,
        tagline: 'Weekend bracket',
      },
    ],
  },
];

export const GENERAL_GAME_ID = 'general';

export function getGameById(gameId: string | undefined): GameCatalogEntry | null {
  if (!gameId) return null;
  return GAME_CATALOG.find((game) => game.id === gameId) ?? null;
}

export function getGameModeById(
  gameId: string | undefined,
  modeId: string | undefined,
): GameModeEntry | null {
  const game = getGameById(gameId);
  if (!game || !modeId) return null;
  return game.modes.find((mode) => mode.id === modeId) ?? null;
}

export function gameTagFor(gameId: string | undefined): string | null {
  return getGameById(gameId)?.tag ?? null;
}

export function gameIdForTag(tag: string | undefined): string | null {
  if (!tag) return null;
  const normalized = tag.trim().toLowerCase();
  const match = GAME_CATALOG.find((game) => game.tag.toLowerCase() === normalized);
  return match?.id ?? null;
}
