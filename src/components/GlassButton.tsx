import type { LucideIcon } from 'lucide-react';

export type GlassVariant = 'glass' | 'primary' | 'cyan' | 'danger';
export type GlassSize = 'sm' | 'md' | 'lg';

export interface GlassButtonProps {
  icon: LucideIcon;
  /** Optional micro-label. Icon-first controls can omit it entirely. */
  label?: string;
  badge?: string | number;
  variant?: GlassVariant;
  size?: GlassSize;
  active?: boolean;
  ariaLabel: string;
  onClick?: () => void;
  disabled?: boolean;
  type?: 'button' | 'submit';
  className?: string;
  fullWidth?: boolean;
}

const SIZE_CLASSES: Record<GlassSize, { box: string; icon: string; text: string; pad: string }> = {
  sm: { box: 'h-8 min-w-8', icon: 'h-3.5 w-3.5', text: 'text-[11px]', pad: 'px-2.5' },
  md: { box: 'h-10 min-w-10', icon: 'h-4 w-4', text: 'text-xs', pad: 'px-3' },
  lg: { box: 'h-12 min-w-12', icon: 'h-5 w-5', text: 'text-sm', pad: 'px-4' },
};

const VARIANT_CLASSES: Record<GlassVariant, string> = {
  glass: 'liquid-glass text-[#F7F4FF]',
  primary: 'liquid-glass liquid-glass-primary text-white',
  cyan: 'liquid-glass liquid-glass-cyan text-[#CFFAFE]',
  danger: 'liquid-glass liquid-glass-danger text-[#FFE4EE]',
};

/**
 * Icon-first liquid-glass control: translucent depth, specular rim,
 * tactile press physics and zero text unless a label is strictly needed.
 */
export function GlassButton({
  icon: Icon,
  label,
  badge,
  variant = 'glass',
  size = 'md',
  active = false,
  ariaLabel,
  onClick,
  disabled = false,
  type = 'button',
  className = '',
  fullWidth = false,
}: GlassButtonProps) {
  const sizing = SIZE_CLASSES[size];
  const hasBadge = badge !== undefined && badge !== null && badge !== 0 && badge !== '';

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      aria-pressed={active || undefined}
      title={label ?? ariaLabel}
      className={`group relative inline-flex ${sizing.box} ${
        label ? `${sizing.pad} gap-2` : ''
      } ${
        fullWidth ? 'w-full' : ''
      } shrink-0 items-center justify-center rounded-2xl font-semibold whitespace-nowrap ${sizing.text} ${
        VARIANT_CLASSES[variant]
      } ${
        active ? 'border-[#22D3EE]/70' : ''
      } ${disabled ? 'opacity-45 saturate-50' : ''} ${className}`}
    >
      <span aria-hidden="true" className="sheen-on-hover" />
      <Icon className={`relative z-10 shrink-0 ${sizing.icon}`} strokeWidth={1.85} aria-hidden="true" />
      {label ? <span className="relative z-10 truncate">{label}</span> : null}
      {hasBadge ? (
        <span className="relative z-10 font-mono tabular-nums text-[10px] text-[#CFFAFE]">
          {badge}
        </span>
      ) : null}
      {active ? (
        <span
          aria-hidden="true"
          className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#22D3EE] shadow-[0_0_10px_#22D3EE]"
        />
      ) : null}
    </button>
  );
}
