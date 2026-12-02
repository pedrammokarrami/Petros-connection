import { useEffect, useState } from 'react';
import { Eye, Heart, PenSquare, Send, Sparkles, X } from 'lucide-react';
import { Avatar } from './Avatar';
import { GlassButton } from './GlassButton';
import { CURRENT_USER } from '../data/seedData';
import type { Club, Post } from '../types';
import { validatePostForm, validateRuleForm } from '../utils/appLogic';

function useEscapeClose(isOpen: boolean, onClose: () => void) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);
}

/* ==========================================================================
   1. New text post composer
   ========================================================================== */

interface CreatePostModalProps {
  isOpen: boolean;
  clubs: Club[];
  defaultTag?: string | null;
  onClose: () => void;
  onPublish: (data: { gameTag: string; content: string }) => void;
}

export function CreatePostModal({
  isOpen,
  clubs,
  defaultTag,
  onClose,
  onPublish,
}: CreatePostModalProps) {
  const availableTags = clubs.filter((c) => c.category !== 'general').map((c) => c.tag);
  const [gameTag, setGameTag] = useState(defaultTag || availableTags[0] || '#Games');
  const [content, setContent] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEscapeClose(isOpen, onClose);

  useEffect(() => {
    if (isOpen) {
      setGameTag(defaultTag || availableTags[0] || '#Games');
      setError(null);
      setShowPreview(false);
    }
  }, [isOpen, defaultTag]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validatePostForm(content, gameTag);
    if (validationError) {
      setError(validationError);
      return;
    }
    onPublish({ gameTag, content: content.trim() });
    setContent('');
    setError(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-post-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        onClick={onClose}
        className="animate-backdrop-fade fixed inset-0 bg-[#07040F]/75 backdrop-blur-md"
      />

      <div className="animate-modal-pop glass-panel-elevated relative z-10 w-full max-w-lg space-y-4 rounded-2xl p-5 shadow-2xl sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="liquid-glass flex h-9 w-9 items-center justify-center rounded-xl text-[#FF9F43]">
              <PenSquare className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2 id="create-post-title" className="text-base font-bold text-white">
              New Post
            </h2>
          </div>
          <GlassButton
            icon={X}
            size="sm"
            ariaLabel="Close post composer"
            onClick={onClose}
          />
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="space-y-1.5">
            <label htmlFor="post-game-tag" className="block text-xs font-medium text-[#C2B7D9]">
              Club tag
            </label>
            <select
              id="post-game-tag"
              value={gameTag}
              onChange={(e) => setGameTag(e.target.value)}
              className="h-10 w-full rounded-xl border border-white/12 bg-[#0D091A] px-3 text-sm text-white focus:border-[#22D3EE]/60"
            >
              {availableTags.map((tag) => (
                <option key={tag} value={tag} className="bg-[#140E27] text-white">
                  {tag}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="post-body" className="block text-xs font-medium text-[#C2B7D9]">
                Message
              </label>
              <button
                type="button"
                onClick={() => setShowPreview((prev) => !prev)}
                aria-pressed={showPreview}
                aria-label={showPreview ? 'Edit post text' : 'Preview post'}
                className="tactile-btn inline-flex items-center gap-1 rounded-lg px-1.5 py-1 text-xs font-medium text-[#22D3EE] hover:bg-[#22D3EE]/10"
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{showPreview ? 'Edit' : 'Preview'}</span>
              </button>
            </div>

            {showPreview ? (
              <div className="min-h-[124px] space-y-2.5 rounded-xl border border-white/10 bg-[#0D091A]/75 p-4">
                <div className="flex items-center gap-2.5">
                  <Avatar src={CURRENT_USER.avatar} name={CURRENT_USER.handle} size="sm" />
                  <div>
                    <p className="text-xs font-semibold text-white">{CURRENT_USER.handle}</p>
                    <p className="text-xs text-[#FF9F43]">{gameTag}</p>
                  </div>
                </div>
                <p className="whitespace-pre-line text-sm leading-relaxed text-[#EDE8F8]">
                  {content.trim() || 'Preview'}
                </p>
              </div>
            ) : (
              <textarea
                id="post-body"
                rows={4}
                maxLength={500}
                value={content}
                onChange={(e) => {
                  setContent(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Strategy, LFG callout, match takeaway…"
                className="w-full resize-none rounded-xl border border-white/12 bg-[#0D091A]/85 p-3.5 text-sm text-white placeholder:text-[#7E7299] focus:border-[#22D3EE]/60"
              />
            )}

            <div className="flex items-center justify-between text-xs">
              {error ? (
                <span role="alert" className="font-medium text-[#FF6DA6]">
                  {error}
                </span>
              ) : (
                <span className="text-[#8F83AB]">Text only</span>
              )}
              <span className="font-mono tabular-nums text-[#8F83AB]">{content.length}/500</span>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="tactile-btn h-10 rounded-xl border border-white/12 bg-white/[0.05] px-4 text-xs font-semibold text-[#D6CEE8] hover:bg-white/[0.1]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="tactile-btn h-10 rounded-xl bg-gradient-to-r from-[#FF6B35] to-[#FF3E8A] px-5 text-xs font-semibold text-white hover:brightness-110"
            >
              Publish
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ==========================================================================
   2. Reply thread drawer
   ========================================================================== */

interface ReplyDrawerProps {
  post: Post | null;
  onClose: () => void;
  onAddReply: (postId: string, content: string) => void;
  onToggleLikeReply: (postId: string, replyId: string) => void;
}

export function ReplyDrawer({
  post,
  onClose,
  onAddReply,
  onToggleLikeReply,
}: ReplyDrawerProps) {
  const [replyText, setReplyText] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEscapeClose(Boolean(post), onClose);

  useEffect(() => {
    setReplyText('');
    setError(null);
  }, [post?.id]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!post) return;
    if (!replyText.trim()) {
      setError('Write a reply first.');
      return;
    }
    onAddReply(post.id, replyText.trim());
    setReplyText('');
    setError(null);
  };

  if (!post) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reply-drawer-title"
      className="fixed inset-0 z-50 flex justify-end"
    >
      <div
        onClick={onClose}
        className="animate-backdrop-fade fixed inset-0 bg-[#07040F]/70 backdrop-blur-md"
      />

      <div className="animate-drawer-right glass-panel-elevated relative z-10 flex h-full w-full max-w-md flex-col border-l border-white/12 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
          <div>
            <h2 id="reply-drawer-title" className="text-base font-bold text-white">
              Thread
            </h2>
            <p className="font-mono tabular-nums text-xs text-[#9B8FB8]">
              {post.gameTag} · {post.replies.length}
            </p>
          </div>
          <GlassButton icon={X} size="sm" ariaLabel="Close reply thread" onClick={onClose} />
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          <div className="space-y-2.5 rounded-2xl border border-white/10 bg-[#0D091A]/75 p-4">
            <div className="flex items-center gap-2.5">
              <Avatar src={post.avatar} name={post.author} size="sm" />
              <div>
                <p className="text-sm font-semibold text-white">{post.handle}</p>
                <p className="font-mono tabular-nums text-xs text-[#9B8FB8]">
                  {post.gameTag} · {post.timestamp}
                </p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-[#EDE8F8]">{post.content}</p>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-[#9B8FB8]">Replies</h3>
            {post.replies.length === 0 ? (
              <p className="py-3 text-sm text-[#9B8FB8]">No replies yet</p>
            ) : (
              <ul className="space-y-3">
                {post.replies.map((reply) => (
                  <li
                    key={reply.id}
                    className="space-y-2 rounded-xl border border-white/[0.07] bg-white/[0.03] p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <Avatar src={reply.avatar} name={reply.author} size="xs" />
                        <span className="truncate text-xs font-semibold text-white">
                          {reply.handle}
                        </span>
                        <span className="font-mono tabular-nums text-[11px] text-[#8F83AB]">
                          {reply.timestamp}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleLikeReply(post.id, reply.id)}
                        aria-label={`Like reply by ${reply.handle}`}
                        aria-pressed={Boolean(reply.likedByMe)}
                        className={`tactile-btn inline-flex items-center gap-1 font-mono text-xs tabular-nums ${
                          reply.likedByMe
                            ? 'text-[#FF3E8A]'
                            : 'text-[#9B8FB8] hover:text-white'
                        }`}
                      >
                        <Heart className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{reply.likes}</span>
                      </button>
                    </div>
                    <p className="text-sm leading-relaxed text-[#E6E0F5]">{reply.content}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-2 border-t border-white/[0.08] bg-[#100A20]/85 p-4"
        >
          {error ? (
            <p role="alert" className="text-xs font-medium text-[#FF6DA6]">
              {error}
            </p>
          ) : null}
          <div className="flex items-center gap-2">
            <label htmlFor="reply-input" className="sr-only">
              Write a reply
            </label>
            <input
              id="reply-input"
              type="text"
              value={replyText}
              onChange={(e) => {
                setReplyText(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Reply…"
              className="h-11 flex-1 rounded-xl border border-white/12 bg-[#0D091A] px-3.5 text-sm text-white placeholder:text-[#7E7299] focus:border-[#22D3EE]/60"
            />
            <button
              type="submit"
              aria-label="Send reply"
              className="tactile-btn inline-flex h-11 items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#FF6B35] to-[#FF3E8A] px-4 text-xs font-semibold text-white"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Send</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ==========================================================================
   3. Automation rule modal
   ========================================================================== */

interface CreateRuleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateRule: (data: {
    name: string;
    trigger: string;
    action: string;
    messagePreview: string;
  }) => void;
}

const TRIGGERS = [
  'Player joins club',
  'Achievement unlocked',
  'Match starts',
  '15 mins before scheduled scrim',
  'Daily lobby reset',
];

const ACTIONS = [
  'Send welcome message',
  'Post summary to feed',
  'Notify squad chat',
  'Pin event reminder',
];

export function CreateRuleModal({ isOpen, onClose, onCreateRule }: CreateRuleModalProps) {
  const [name, setName] = useState('');
  const [trigger, setTrigger] = useState(TRIGGERS[0]);
  const [action, setAction] = useState(ACTIONS[0]);
  const [messagePreview, setMessagePreview] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEscapeClose(isOpen, onClose);

  useEffect(() => {
    if (isOpen) {
      setError(null);
    }
  }, [isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validateRuleForm(name, trigger, action, messagePreview);
    if (validationError) {
      setError(validationError);
      return;
    }
    onCreateRule({
      name: name.trim(),
      trigger,
      action,
      messagePreview: messagePreview.trim(),
    });
    setName('');
    setTrigger(TRIGGERS[0]);
    setAction(ACTIONS[0]);
    setMessagePreview('');
    setError(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-rule-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        onClick={onClose}
        className="animate-backdrop-fade fixed inset-0 bg-[#07040F]/75 backdrop-blur-md"
      />

      <div className="animate-modal-pop glass-panel-elevated relative z-10 w-full max-w-md space-y-4 rounded-2xl p-5 shadow-2xl sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="liquid-glass flex h-9 w-9 items-center justify-center rounded-xl text-[#22D3EE]">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2 id="create-rule-title" className="text-base font-bold text-white">
              New Rule
            </h2>
          </div>
          <GlassButton icon={X} size="sm" ariaLabel="Close rule modal" onClick={onClose} />
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="space-y-1.5">
            <label htmlFor="rule-name" className="block text-xs font-medium text-[#C2B7D9]">
              Name
            </label>
            <input
              id="rule-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Squad ready reminder"
              className="h-10 w-full rounded-xl border border-white/12 bg-[#0D091A] px-3.5 text-sm text-white placeholder:text-[#7E7299] focus:border-[#22D3EE]/60"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="rule-trigger" className="block text-xs font-medium text-[#C2B7D9]">
              Trigger
            </label>
            <select
              id="rule-trigger"
              value={trigger}
              onChange={(e) => setTrigger(e.target.value)}
              className="h-10 w-full rounded-xl border border-white/12 bg-[#0D091A] px-3 text-sm text-white focus:border-[#22D3EE]/60"
            >
              {TRIGGERS.map((option) => (
                <option key={option} value={option} className="bg-[#140E27] text-white">
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="rule-action" className="block text-xs font-medium text-[#C2B7D9]">
              Action
            </label>
            <select
              id="rule-action"
              value={action}
              onChange={(e) => setAction(e.target.value)}
              className="h-10 w-full rounded-xl border border-white/12 bg-[#0D091A] px-3 text-sm text-white focus:border-[#22D3EE]/60"
            >
              {ACTIONS.map((option) => (
                <option key={option} value={option} className="bg-[#140E27] text-white">
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="rule-message" className="block text-xs font-medium text-[#C2B7D9]">
              Message
            </label>
            <textarea
              id="rule-message"
              rows={3}
              value={messagePreview}
              onChange={(e) => {
                setMessagePreview(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Message to post automatically…"
              className="w-full resize-none rounded-xl border border-white/12 bg-[#0D091A] p-3 text-sm text-white placeholder:text-[#7E7299] focus:border-[#22D3EE]/60"
            />
          </div>

          {error ? (
            <p role="alert" className="text-xs font-medium text-[#FF6DA6]">
              {error}
            </p>
          ) : null}

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="tactile-btn h-10 rounded-xl border border-white/12 bg-white/[0.05] px-4 text-xs font-semibold text-[#D6CEE8] hover:bg-white/[0.1]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="tactile-btn h-10 rounded-xl bg-gradient-to-r from-[#FF6B35] to-[#FF3E8A] px-5 text-xs font-semibold text-white hover:brightness-110"
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
