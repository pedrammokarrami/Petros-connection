import {
  Crosshair,
  Crown,
  Flame,
  Gamepad2,
  Rocket,
  Shield,
  Swords,
  Target,
  Trophy,
  Zap,
} from 'lucide-react';
import type { GameCatalogEntry } from '../data/gamesCatalog';
import type { GameGlyphKey } from '../types';

interface GameEmblemProps {
  glyph: GameGlyphKey;
  className?: string;
}

export function GameEmblem({ glyph, className = 'h-4 w-4' }: GameEmblemProps) {
  switch (glyph) {
    case 'crosshair':
      return <Crosshair className={className} aria-hidden="true" />;
    case 'flame':
      return <Flame className={className} aria-hidden="true" />;
    case 'trophy':
      return <Trophy className={className} aria-hidden="true" />;
    case 'zap':
      return <Zap className={className} aria-hidden="true" />;
    case 'shield':
      return <Shield className={className} aria-hidden="true" />;
    case 'target':
      return <Target className={className} aria-hidden="true" />;
    case 'rocket':
      return <Rocket className={className} aria-hidden="true" />;
    case 'swords':
      return <Swords className={className} aria-hidden="true" />;
    case 'crown':
      return <Crown className={className} aria-hidden="true" />;
    default:
      return <Gamepad2 className={className} aria-hidden="true" />;
  }
}

const TILE_HEIGHTS = {
  sm: 'h-20',
  md: 'h-28',
  lg: 'h-36',
} as const;

interface GameArtworkProps {
  game: GameCatalogEntry;
  size?: keyof typeof TILE_HEIGHTS;
  selected?: boolean;
  dimmed?: boolean;
  className?: string;
}

/**
 * High-craft game artwork tile: layered gradient, glow, grid and emblem.
 * Pure CSS/3D depth so it stays crisp without shipping cover art.
 */
export function GameArtwork({
  game,
  size = 'md',
  selected = false,
  dimmed = false,
  className = 'w-full',
}: GameArtworkProps) {
  return (
    <div
      className={`art-tile ${TILE_HEIGHTS[size]} ${className} ${
        selected ? 'ring-2 ring-[#22D3EE]/80' : ''
      } ${dimmed ? 'opacity-45' : ''}`}
      style={{
        backgroundImage: `linear-gradient(155deg, ${game.accent[0]} 0%, ${game.accent[1]} 72%, #0D091A 100%)`,
        boxShadow: selected
          ? `0 0 0 1px rgba(34, 211, 238, 0.5), 0 18px 40px -22px ${game.glow}`
          : undefined,
      }}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.22]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
          backgroundSize: '26px 26px',
          maskImage: 'radial-gradient(70% 70% at 70% 20%, black, transparent 85%)',
          WebkitMaskImage: 'radial-gradient(70% 70% at 70% 20%, black, transparent 85%)',
        }}
      />
      <div
        aria-hidden="true"
        className="absolute -right-6 -top-8 h-24 w-24 rounded-full opacity-70 blur-2xl"
        style={{ background: game.glow }}
      />

      <div className="relative z-10 flex h-full flex-col justify-between p-2.5">
        <div className="flex items-start justify-between gap-2">
          <span className="art-emblem inline-flex h-8 w-8 items-center justify-center rounded-xl border border-white/25 bg-black/25 text-white backdrop-blur-sm">
            <GameEmblem glyph={game.glyph} className="h-4 w-4" />
          </span>
          {size === 'sm' ? null : (
            <span className="font-mono tabular-nums text-[9px] font-semibold text-white/80">
              {game.onlineLabel}
            </span>
          )}
        </div>

        <div className="flex items-end justify-between gap-1.5">
          <span className="font-[var(--font-display)] text-xs font-bold tracking-wide text-white drop-shadow">
            {game.short}
          </span>
          {size === 'sm' ? null : (
            <span className="truncate text-[10px] font-medium text-white/70">
              {game.modes.length} modes
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
