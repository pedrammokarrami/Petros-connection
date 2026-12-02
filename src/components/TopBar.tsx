import { Menu, Volume2, VolumeX, Wifi, WifiOff } from 'lucide-react';
import { Avatar } from './Avatar';
import { PWAInstallButton } from './PWAInstallButton';
import { CURRENT_USER } from '../data/seedData';
import type { NetworkMetrics } from '../utils/appLogic';

interface TopBarProps {
  activeSection: string;
  network: NetworkMetrics;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenProfile: () => void;
  onGoHome: () => void;
  onToggleMobileMenu: () => void;
}

export function TopBar({
  activeSection,
  network,
  soundEnabled,
  onToggleSound,
  onOpenProfile,
  onGoHome,
  onToggleMobileMenu,
}: TopBarProps) {
  const isOnline = network.label !== 'Offline';
  const isProfileActive = activeSection === 'profile';

  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#0D091A]/80 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-2.5 px-3.5 sm:gap-4 sm:px-6">
        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleMobileMenu}
            aria-label="Open menu"
            className="tactile-btn inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-[#F7F4FF] hover:bg-white/[0.09] lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={onGoHome}
            aria-label="AIGAMERIA home"
            className="group flex shrink-0 items-center gap-2.5 whitespace-nowrap text-left"
          >
            <span
              aria-hidden="true"
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#FF6B35] via-[#FF3E8A] to-[#22D3EE] text-sm font-bold text-[#0D091A] shadow-[0_6px_18px_-8px_rgba(255,62,138,0.9)]"
            >
              A
            </span>
            <span className="hidden bg-gradient-to-r from-[#FFF5F0] via-[#FF9F43] to-[#FF3E8A] bg-clip-text font-[var(--font-display)] text-xl font-bold tracking-[0.06em] text-transparent sm:inline">
              AIGAMERIA
            </span>
          </button>
        </div>

        {/* Live status: icon + numbers only */}
        <div
          aria-label={isOnline ? 'Online' : 'Offline'}
          className="hidden shrink-0 items-center gap-2 whitespace-nowrap text-xs text-[#C7BEDB] sm:flex"
        >
          <span className="liquid-glass flex h-8 items-center gap-1.5 rounded-xl px-2">
            {isOnline ? (
              <Wifi className="h-3.5 w-3.5 text-[#22D3EE]" aria-hidden="true" />
            ) : (
              <WifiOff className="h-3.5 w-3.5 text-[#FF6B35]" aria-hidden="true" />
            )}
            <span className="font-mono tabular-nums font-medium text-[#F7F4FF]">
              {network.estimatedPingMs}
            </span>
            <span className="text-[10px] text-[#8F83AB]">ms</span>
          </span>
          <span className="liquid-glass flex h-8 items-center gap-1 rounded-xl px-2">
            <span className="font-mono tabular-nums font-medium text-[#A5F3FC]">
              {network.activePeers}
            </span>
            <span className="text-[10px] text-[#8F83AB]">p2p</span>
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <PWAInstallButton compact />

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sounds' : 'Unmute sounds'}
            aria-pressed={soundEnabled}
            className={`liquid-glass inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
              soundEnabled ? 'liquid-glass-cyan text-[#A5F3FC]' : 'text-[#9B8FB8]'
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenProfile}
            aria-label={`Open profile ${CURRENT_USER.handle}`}
            aria-current={isProfileActive ? 'page' : undefined}
            className={`tactile-btn inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border ${
              isProfileActive
                ? 'border-[#FF6B35]/60 bg-[#FF6B35]/18'
                : 'border-white/10 bg-white/[0.04] hover:border-[#FF6B35]/40 hover:bg-white/[0.08]'
            }`}
          >
            <Avatar src={CURRENT_USER.avatar} name={CURRENT_USER.handle} size="xs" />
          </button>
        </div>
      </div>
    </header>
  );
}
