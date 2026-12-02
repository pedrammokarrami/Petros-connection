import {
  Bell,
  Compass,
  Crosshair,
  Flame,
  Gamepad2,
  Home,
  MessageSquare,
  PenSquare,
  Plus,
  Settings,
  Shield,
  Sparkles,
  Trophy,
  Users,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import type { Club, ClubIconKey, NavSection } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

interface SidebarProps {
  activeSection: NavSection;
  activeClubFilter: string | null;
  socialUnread: number;
  alertCount: number;
  clubs: Club[];
  onNavigate: (section: NavSection) => void;
  onSelectClubFromSidebar: (club: Club) => void;
  onOpenCreatePost: () => void;
  onOpenCreateClub: () => void;
}

export function ClubIcon({ icon, className = 'h-4 w-4' }: { icon: ClubIconKey; className?: string }) {
  switch (icon) {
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
    case 'message':
      return <MessageSquare className={className} aria-hidden="true" />;
    default:
      return <Gamepad2 className={className} aria-hidden="true" />;
  }
}

export function Sidebar({
  activeSection,
  activeClubFilter,
  socialUnread,
  alertCount,
  clubs,
  onNavigate,
  onSelectClubFromSidebar,
  onOpenCreatePost,
  onOpenCreateClub,
}: SidebarProps) {
  const navItems: {
    id: NavSection;
    label: string;
    icon: LucideIcon;
    badge?: number;
  }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'explore', label: 'Explore', icon: Compass },
    { id: 'discover', label: 'Find', icon: Sparkles },
    { id: 'social', label: 'Social', icon: Users, badge: socialUnread },
    { id: 'alerts', label: 'Alerts', icon: Bell, badge: alertCount },
  ];

  const sidebarClubs = clubs.filter((c) => c.category !== 'general');

  return (
    <aside aria-label="Primary navigation" className="flex h-full flex-col gap-3">
      {/* Icon-first primary action */}
      <button
        type="button"
        onClick={onOpenCreatePost}
        aria-label="Create post"
        className="liquid-glass liquid-glass-primary group relative flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-2xl text-sm font-semibold text-white whitespace-nowrap"
      >
        <span aria-hidden="true" className="sheen-on-hover" />
        <PenSquare className="relative z-10 h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="relative z-10">Post</span>
      </button>

      {/* Primary navigation */}
      <nav className="glass-panel rounded-2xl p-2">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  aria-label={item.label}
                  className={`tactile-btn relative flex h-10 w-full items-center justify-between rounded-xl px-3 text-sm font-medium whitespace-nowrap ${
                    isActive
                      ? 'border border-[#FF6B35]/35 bg-gradient-to-r from-[#FF6B35]/20 via-[#FF3E8A]/14 to-transparent text-white'
                      : 'border border-transparent text-[#C2B7D9] hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? 'text-[#FF8C42]' : 'text-[#8F83AB]'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </span>
                  {item.badge && item.badge > 0 ? (
                    <span className="font-mono tabular-nums text-xs font-semibold text-[#FF3E8A]">
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Clubs rail */}
      <div className="glass-panel flex min-h-0 flex-1 flex-col rounded-2xl p-3">
        <div className="mb-2.5 flex items-center justify-between px-1.5">
          <h2 className="text-xs font-semibold tracking-wider text-[#9B8FB8]">Clubs</h2>
          <button
            type="button"
            onClick={onOpenCreateClub}
            aria-label="Create club"
            className="liquid-glass flex h-7 w-7 items-center justify-center rounded-xl text-[#A5F3FC]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <ul className="min-h-0 flex-1 space-y-1 overflow-y-auto pr-0.5">
          {sidebarClubs.map((club) => {
            const isSelected = activeSection === 'home' && activeClubFilter === club.tag;
            return (
              <li key={club.id}>
                <button
                  type="button"
                  onClick={() => onSelectClubFromSidebar(club)}
                  aria-label={`Open ${club.tag}`}
                  className={`tactile-btn flex h-9 w-full items-center justify-between rounded-xl px-2.5 text-sm whitespace-nowrap ${
                    isSelected
                      ? 'border border-[#22D3EE]/35 bg-[#22D3EE]/14 text-[#A5F3FC]'
                      : 'border border-transparent text-[#CFC6E3] hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5 truncate">
                    <ClubIcon
                      icon={club.icon}
                      className={`h-3.5 w-3.5 shrink-0 ${
                        isSelected ? 'text-[#22D3EE]' : 'text-[#FF8C42]/80'
                      }`}
                    />
                    <span className="truncate font-medium">{club.tag}</span>
                  </span>
                  <span className="ml-2 font-mono tabular-nums text-[11px] text-[#8D80AA]">
                    {club.onlineCount}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="mt-3 space-y-2 border-t border-white/[0.07] pt-2.5">
          <PWAInstallButton />
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            aria-current={activeSection === 'settings' ? 'page' : undefined}
            aria-label="Local settings"
            className={`tactile-btn flex h-9 w-full items-center gap-2.5 rounded-xl px-2.5 text-xs font-medium whitespace-nowrap ${
              activeSection === 'settings'
                ? 'border border-[#22D3EE]/35 bg-[#22D3EE]/14 text-[#A5F3FC]'
                : 'border border-transparent text-[#A79BC2] hover:bg-white/[0.06] hover:text-white'
            }`}
          >
            <Settings className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Local</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
