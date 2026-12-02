import { ArrowUpRight, Bell, Check, CheckCheck, UserPlus, X } from 'lucide-react';
import { Avatar } from './Avatar';
import { GlassButton } from './GlassButton';
import type { FriendRequest, NotificationItem } from '../types';

interface NotificationsViewProps {
  friendRequests: FriendRequest[];
  notifications: NotificationItem[];
  onAcceptRequest: (request: FriendRequest) => void;
  onDeclineRequest: (request: FriendRequest) => void;
  onMarkAllRead: () => void;
  onOpenNotification: (item: NotificationItem) => void;
  onOpenDiscover: () => void;
}

export function NotificationsView({
  friendRequests,
  notifications,
  onAcceptRequest,
  onDeclineRequest,
  onMarkAllRead,
  onOpenNotification,
  onOpenDiscover,
}: NotificationsViewProps) {
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-4">
      <header className="glass-panel flex items-center justify-between gap-3 rounded-2xl p-4">
        <div className="flex items-center gap-2.5">
          <span className="liquid-glass flex h-9 w-9 items-center justify-center rounded-xl text-[#FF9F43]">
            <Bell className="h-4 w-4" aria-hidden="true" />
          </span>
          <h1 className="text-base font-bold text-white">Alerts</h1>
          {unreadCount > 0 ? (
            <span className="font-mono tabular-nums text-xs font-semibold text-[#FF3E8A]">
              {unreadCount}
            </span>
          ) : null}
        </div>

        <GlassButton
          icon={CheckCheck}
          size="sm"
          variant="cyan"
          ariaLabel="Mark all alerts as read"
          onClick={onMarkAllRead}
          disabled={unreadCount === 0}
        />
      </header>

      <section aria-label="Friend requests" className="glass-panel space-y-3 rounded-2xl p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <UserPlus className="h-3.5 w-3.5 text-[#FF9F43]" aria-hidden="true" />
            <h2 className="text-xs font-semibold text-white">Requests</h2>
          </div>
          <span className="font-mono tabular-nums text-xs text-[#9B8FB8]">
            {friendRequests.length}
          </span>
        </div>

        {friendRequests.length === 0 ? (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 py-2.5">
            <p className="text-xs text-[#9B8FB8]">No pending requests</p>
            <GlassButton
              icon={UserPlus}
              label="Find"
              size="sm"
              variant="primary"
              ariaLabel="Find squadmates"
              onClick={onOpenDiscover}
            />
          </div>
        ) : (
          <ul className="divide-y divide-white/[0.07]">
            {friendRequests.map((req) => (
              <li
                key={req.id}
                className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <Avatar src={req.avatar} name={req.name} size="sm" />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2">
                      <span className="truncate text-sm font-semibold text-white">
                        {req.handle}
                      </span>
                      <span className="text-[11px] font-medium text-[#FF9F43]">
                        {req.gameTag}
                      </span>
                      <span className="font-mono tabular-nums text-[11px] text-[#8F83AB]">
                        {req.timestamp}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-[#CFC6E3]">{req.note}</p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <GlassButton
                    icon={Check}
                    size="sm"
                    variant="primary"
                    ariaLabel={`Accept friend request from ${req.handle}`}
                    onClick={() => onAcceptRequest(req)}
                  />
                  <GlassButton
                    icon={X}
                    size="sm"
                    variant="danger"
                    ariaLabel={`Decline friend request from ${req.handle}`}
                    onClick={() => onDeclineRequest(req)}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section
        aria-label="Activity notifications"
        className="glass-panel divide-y divide-white/[0.07] overflow-hidden rounded-2xl"
      >
        {notifications.length === 0 ? (
          <div className="p-8 text-center">
            <Bell className="mx-auto h-6 w-6 text-[#8F83AB]" aria-hidden="true" />
            <p className="mt-2 text-sm text-[#A79BC2]">All caught up</p>
          </div>
        ) : (
          notifications.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onOpenNotification(item)}
              className={`tactile-btn flex w-full items-start justify-between gap-4 p-4 text-left hover:bg-white/[0.05] ${
                !item.read ? 'bg-[#FF6B35]/[0.06]' : ''
              }`}
            >
              <div className="flex min-w-0 items-start gap-3">
                <Avatar src={item.avatar} name={item.actor} size="sm" />
                <div className="min-w-0">
                  <p className="text-sm leading-snug text-[#EDE8F8]">
                    <strong className="font-semibold text-white">{item.actor}</strong>{' '}
                    {item.message}
                  </p>
                  <p className="mt-1 font-mono tabular-nums text-xs text-[#9B8FB8]">
                    {item.timestamp}
                    {!item.read ? <span className="text-[#FF3E8A]"> ·</span> : null}
                  </p>
                </div>
              </div>
              <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-[#8F83AB]" aria-hidden="true" />
            </button>
          ))
        )}
      </section>
    </div>
  );
}
