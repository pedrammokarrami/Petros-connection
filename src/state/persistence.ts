import {
  INITIAL_AUTOMATION_RULES,
  INITIAL_CHAT_MESSAGES,
  INITIAL_CLUBS,
  INITIAL_DIRECT_MESSAGES,
  INITIAL_DM_UNREAD,
  INITIAL_FRIEND_REQUESTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PLAYERS,
  INITIAL_POSTS,
  INITIAL_SETTINGS,
} from '../data/seedData';
import type {
  AutomationRule,
  ChatMessage,
  Club,
  DirectMessage,
  FriendRequest,
  LocalBridgeSettings,
  NavSection,
  NotificationItem,
  PlayerProfile,
  Post,
} from '../types';

export const STORAGE_KEY = 'aigameria_state_v2';
export const UNLOCK_STORAGE_KEY = 'aigameria_unlocked_v1';

/** Single shape for the persisted workspace — bootstrapped once in App. */
export interface AppState {
  posts: Post[];
  clubs: Club[];
  players: PlayerProfile[];
  friendRequests: FriendRequest[];
  messagesByClub: Record<string, ChatMessage[]>;
  directMessagesByHandle: Record<string, DirectMessage[]>;
  dmUnreadByHandle: Record<string, number>;
  settings: LocalBridgeSettings;
  rules: AutomationRule[];
  notifications: NotificationItem[];
}

/** Seed-backed defaults; arrays are copied so state updates never touch the seeds. */
export function createInitialState(): AppState {
  return {
    posts: [...INITIAL_POSTS],
    clubs: [...INITIAL_CLUBS],
    players: [...INITIAL_PLAYERS],
    friendRequests: [...INITIAL_FRIEND_REQUESTS],
    messagesByClub: { ...INITIAL_CHAT_MESSAGES },
    directMessagesByHandle: { ...INITIAL_DIRECT_MESSAGES },
    dmUnreadByHandle: { ...INITIAL_DM_UNREAD },
    settings: INITIAL_SETTINGS,
    rules: [...INITIAL_AUTOMATION_RULES],
    notifications: [...INITIAL_NOTIFICATIONS],
  };
}

/**
 * Reads the saved workspace, backfilling any collection that an older build
 * did not persist. Returns null when nothing usable is stored.
 */
export function loadPersistedState(): AppState | null {
  try {
    if (typeof window === 'undefined') return null;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!Array.isArray(parsed.posts) || !Array.isArray(parsed.clubs) || !parsed.settings) {
      return null;
    }

    const base = createInitialState();
    return {
      posts: parsed.posts,
      clubs: parsed.clubs,
      players: Array.isArray(parsed.players) ? parsed.players : base.players,
      friendRequests: Array.isArray(parsed.friendRequests)
        ? parsed.friendRequests
        : base.friendRequests,
      messagesByClub: parsed.messagesByClub ?? base.messagesByClub,
      directMessagesByHandle:
        parsed.directMessagesByHandle ?? base.directMessagesByHandle,
      dmUnreadByHandle: parsed.dmUnreadByHandle ?? base.dmUnreadByHandle,
      settings: parsed.settings,
      rules: Array.isArray(parsed.rules) ? parsed.rules : base.rules,
      notifications: Array.isArray(parsed.notifications)
        ? parsed.notifications
        : base.notifications,
    };
  } catch {
    return null;
  }
}

export function persistState(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage quota or private mode: the session keeps working in memory.
  }
}

export function loadInitialUnlockState(): boolean {
  try {
    if (typeof window === 'undefined') return false;
    if (new URLSearchParams(window.location.search).get('autostart') === '1') return true;
    const raw = window.localStorage.getItem(UNLOCK_STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { unlocked?: boolean };
    return parsed?.unlocked === true;
  } catch {
    return false;
  }
}

export function markUnlocked(channel: string, recipientNote?: string): void {
  try {
    window.localStorage.setItem(
      UNLOCK_STORAGE_KEY,
      JSON.stringify({
        unlocked: true,
        channel,
        recipientNote: recipientNote || undefined,
        unlockedAt: Date.now(),
      }),
    );
  } catch {
    // Ignore storage failures — the gate still opens for this session.
  }
}

export function getCurrentTimeLabel(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

const NAV_SECTIONS: NavSection[] = [
  'home',
  'explore',
  'discover',
  'social',
  'alerts',
  'profile',
  'settings',
];

/** Deep-link support: `?tab=discover` boots straight into a section. */
export function loadInitialNavSection(): NavSection {
  try {
    if (typeof window === 'undefined') return 'home';
    const tab = new URLSearchParams(window.location.search).get('tab');
    if (tab && (NAV_SECTIONS as string[]).includes(tab)) {
      return tab as NavSection;
    }
  } catch {
    // Fall through to the default section.
  }
  return 'home';
}
