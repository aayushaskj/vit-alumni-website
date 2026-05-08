'use client';

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth, useUser } from '@clerk/nextjs';
import { ArrowLeft, Loader2, MessageSquare, Send, Search, CheckCheck, Building2 } from 'lucide-react';
import { useAuthContext } from '@/components/AuthContext';
import { getPusherClient, subscribePrivate } from '@/lib/pusher-client';

interface ConversationSummary {
  id: string;
  otherUser: {
    id: string;
    fullName: string;
    profileImageUrl?: string | null;
    currentCompany?: string | null;
    currentPosition?: string | null;
    batchYear?: number | null;
    lastActiveAt?: string | null;
  };
  lastMessage: { content: string; senderId: string; createdAt: string } | null;
  unreadCount: number;
  lastMessageAt: string | null;
  createdAt: string;
}

interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
}

export default function MessagesPage() {
  return (
    <Suspense fallback={<FullPageSpinner />}>
      <MessagesInner />
    </Suspense>
  );
}

function FullPageSpinner() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#0A2A5E' }} />
    </div>
  );
}

function MessagesInner() {
  const { isSignedIn, isLoaded } = useUser();
  const { getToken } = useAuth();
  const { user: me } = useAuthContext();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [convs, setConvs] = useState<ConversationSummary[]>([]);
  const [convsLoading, setConvsLoading] = useState(true);
  const [activeId, setActiveId] = useState<string | null>(searchParams.get('c'));
  const [creatingConvFor, setCreatingConvFor] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  // Auth gate
  useEffect(() => {
    if (isLoaded && !isSignedIn) router.replace('/login?redirect_url=/messages');
  }, [isLoaded, isSignedIn, router]);

  // Load conversations
  const loadConvs = useCallback(async () => {
    try {
      const token = await getToken();
      const res = await fetch('/api/conversations', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error(`API ${res.status}`);
      const data: ConversationSummary[] = await res.json();
      setConvs(data);
    } catch (err) {
      console.error(err);
    } finally {
      setConvsLoading(false);
    }
  }, [getToken]);

  useEffect(() => {
    if (!isSignedIn) return;
    loadConvs();
  }, [isSignedIn, loadConvs]);

  // ?to=<alumniId> — open or create the conversation
  useEffect(() => {
    if (!isSignedIn) return;
    const to = searchParams.get('to');
    if (!to || creatingConvFor === to) return;
    setCreatingConvFor(to);
    (async () => {
      try {
        const token = await getToken();
        const res = await fetch('/api/conversations', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({ participantId: to }),
        });
        if (!res.ok) throw new Error(`API ${res.status}`);
        const conv = await res.json();
        setActiveId(conv.id);
        await loadConvs();
        // Strip ?to from URL but keep ?c
        router.replace(`/messages?c=${conv.id}`);
      } catch (err) {
        console.error('open-or-create conv failed:', err);
      } finally {
        setCreatingConvFor(null);
      }
    })();
  }, [isSignedIn, searchParams, getToken, loadConvs, router, creatingConvFor]);

  // Subscribe to my user channel for inbox-level updates
  useEffect(() => {
    if (!isSignedIn || !me?.id) return;
    const client = getPusherClient(getToken);
    if (!client) return;
    const { unsubscribe } = subscribePrivate(client, `private-user-${me.id}`, {
      'inbox:new': () => { loadConvs(); },
      'inbox:read': () => { loadConvs(); },
    });
    return unsubscribe;
  }, [isSignedIn, me?.id, getToken, loadConvs]);

  const filtered = useMemo(() => {
    if (!search.trim()) return convs;
    const q = search.trim().toLowerCase();
    return convs.filter((c) =>
      [c.otherUser.fullName, c.otherUser.currentCompany, c.lastMessage?.content]
        .filter(Boolean)
        .some((v) => v!.toLowerCase().includes(q))
    );
  }, [convs, search]);

  const active = convs.find((c) => c.id === activeId);

  if (!isLoaded || !me) return <FullPageSpinner />;
  if (!isSignedIn) return null;

  return (
    <div className="max-w-7xl mx-auto px-0 sm:px-4 py-0 sm:py-6">
      <div
        className="bg-white sm:rounded-xl sm:border sm:border-neutral-200 overflow-hidden grid"
        style={{ height: 'calc(100vh - 80px)', gridTemplateColumns: 'minmax(0, 1fr)' }}
      >
        <div className="grid grid-cols-1 md:grid-cols-[340px_1fr] h-full min-h-0">
          {/* Sidebar — hide on mobile when a conversation is selected */}
          <aside
            className={`border-r border-neutral-200 flex flex-col min-h-0 ${activeId ? 'hidden md:flex' : 'flex'}`}
          >
            <div className="p-4 border-b border-neutral-200">
              <h1 className="text-lg font-semibold text-neutral-900 mb-3">Messages</h1>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search conversations…"
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2A5E] focus:border-transparent"
                />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto min-h-0">
              {convsLoading ? (
                <div className="p-8 flex justify-center">
                  <Loader2 className="w-5 h-5 animate-spin text-neutral-400" />
                </div>
              ) : filtered.length === 0 ? (
                <div className="p-6 text-center text-sm text-neutral-500">
                  {convs.length === 0 ? (
                    <>
                      <MessageSquare className="w-8 h-8 mx-auto mb-2 text-neutral-300" />
                      No messages yet. Find a VITian on the{' '}
                      <Link href="/network" className="text-[#0A2A5E] underline">network</Link> and say hi.
                    </>
                  ) : (
                    'No matches.'
                  )}
                </div>
              ) : (
                filtered.map((c) => (
                  <ConversationRow
                    key={c.id}
                    c={c}
                    active={c.id === activeId}
                    meId={me.id}
                    onClick={() => setActiveId(c.id)}
                  />
                ))
              )}
            </div>
          </aside>

          {/* Thread */}
          <main className={`flex flex-col min-h-0 ${activeId ? 'flex' : 'hidden md:flex'}`}>
            {activeId ? (
              <Thread
                key={activeId}
                conversationId={activeId}
                meId={me.id}
                onBack={() => setActiveId(null)}
                onMessageSent={loadConvs}
                otherUser={active?.otherUser || null}
              />
            ) : (
              <div className="flex-1 flex items-center justify-center text-neutral-400">
                <div className="text-center">
                  <MessageSquare className="w-10 h-10 mx-auto mb-2" />
                  <p className="text-sm">Pick a conversation to read</p>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

function ConversationRow({
  c,
  active,
  meId,
  onClick,
}: {
  c: ConversationSummary;
  active: boolean;
  meId: string;
  onClick: () => void;
}) {
  const initials = (c.otherUser.fullName || 'U')
    .split(' ').map((p) => p[0]).filter(Boolean).slice(0, 2).join('').toUpperCase();
  const lastIsMine = c.lastMessage && c.lastMessage.senderId === meId;
  return (
    <button
      onClick={onClick}
      className={`w-full text-left px-4 py-3 border-b border-neutral-100 hover:bg-neutral-50 flex items-start gap-3 ${
        active ? 'bg-neutral-50' : ''
      }`}
    >
      {c.otherUser.profileImageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={c.otherUser.profileImageUrl} alt={c.otherUser.fullName} className="w-11 h-11 rounded-full object-cover flex-shrink-0" />
      ) : (
        <div className="w-11 h-11 rounded-full text-white flex items-center justify-center text-sm font-semibold flex-shrink-0" style={{ backgroundColor: '#0A2A5E' }}>
          {initials}
        </div>
      )}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span className="font-medium text-neutral-900 text-sm truncate">{c.otherUser.fullName}</span>
          {c.lastMessageAt && (
            <span className="text-[11px] text-neutral-400 flex-shrink-0">{shortTime(c.lastMessageAt)}</span>
          )}
        </div>
        <div className="flex items-center justify-between gap-2 mt-0.5">
          <span className="text-xs text-neutral-500 truncate">
            {c.lastMessage ? `${lastIsMine ? 'You: ' : ''}${c.lastMessage.content}` : <em>No messages yet</em>}
          </span>
          {c.unreadCount > 0 && !lastIsMine && (
            <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full text-[11px] font-semibold text-white flex-shrink-0" style={{ backgroundColor: '#0A2A5E' }}>
              {c.unreadCount}
            </span>
          )}
        </div>
      </div>
    </button>
  );
}

function Thread({
  conversationId,
  meId,
  onBack,
  onMessageSent,
  otherUser,
}: {
  conversationId: string;
  meId: string;
  onBack: () => void;
  onMessageSent: () => void;
  otherUser: ConversationSummary['otherUser'] | null;
}) {
  const { getToken } = useAuth();
  const [messagesList, setMessagesList] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = useCallback(() => {
    requestAnimationFrame(() => {
      const el = scrollerRef.current;
      if (el) el.scrollTop = el.scrollHeight;
    });
  }, []);

  const markRead = useCallback(async () => {
    try {
      const token = await getToken();
      await fetch(`/api/conversations/${conversationId}/messages`, {
        method: 'PATCH',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
    } catch {/* ignore */}
  }, [getToken, conversationId]);

  // Initial load — render messages first, mark-read after (don't block on it).
  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const token = await getToken();
        const res = await fetch(`/api/conversations/${conversationId}/messages`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!res.ok) throw new Error(`API ${res.status}`);
        const data: Message[] = await res.json();
        if (cancelled) return;
        setMessagesList(data);
        scrollToBottom();
        // Fire mark-read in background. Pusher's 'inbox:read' will refresh
        // the parent's conversation list automatically; no need to call
        // onMessageSent here too.
        void markRead();
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Failed to load');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [conversationId, getToken, scrollToBottom, markRead]);

  // Live updates via Pusher
  useEffect(() => {
    const client = getPusherClient(getToken);
    if (!client) return;
    const { unsubscribe } = subscribePrivate(client, `private-conv-${conversationId}`, {
      'message:new': (data: unknown) => {
        const m = data as { id: string; senderId: string; content: string; createdAt: string };
        // Ignore echoes of messages WE sent — the POST response already
        // appended the real message to state, and Pusher fans out to the
        // sender too (it's a channel-wide event). Without this, our own
        // messages show up twice (once from POST, once from Pusher).
        if (m.senderId === meId) return;
        setMessagesList((prev) => {
          if (prev.some((p) => p.id === m.id)) return prev;
          return [
            ...prev,
            {
              id: m.id,
              conversationId,
              senderId: m.senderId,
              content: m.content,
              isRead: false,
              readAt: null,
              createdAt: m.createdAt,
            },
          ];
        });
        scrollToBottom();
        markRead().then(onMessageSent);
      },
      'message:read': (data: unknown) => {
        const { byUserId } = data as { byUserId: string };
        if (byUserId === meId) return;
        setMessagesList((prev) => prev.map((m) => (m.senderId === meId ? { ...m, isRead: true } : m)));
      },
    });
    return unsubscribe;
  }, [conversationId, getToken, meId, scrollToBottom, markRead, onMessageSent]);

  async function send() {
    const content = draft.trim();
    if (!content || sending) return;
    setSending(true);
    setError(null);
    const optimisticId = `tmp-${Date.now()}`;
    const optimistic: Message = {
      id: optimisticId,
      conversationId,
      senderId: meId,
      content,
      isRead: false,
      readAt: null,
      createdAt: new Date().toISOString(),
    };
    setMessagesList((prev) => [...prev, optimistic]);
    setDraft('');
    scrollToBottom();
    try {
      const token = await getToken();
      const res = await fetch(`/api/conversations/${conversationId}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ content }),
      });
      if (!res.ok) throw new Error(`Send failed (${res.status})`);
      const real: Message = await res.json();
      setMessagesList((prev) => prev.map((m) => (m.id === optimisticId ? real : m)));
      onMessageSent();
    } catch (e) {
      setMessagesList((prev) => prev.filter((m) => m.id !== optimisticId));
      setDraft(content);
      setError(e instanceof Error ? e.message : 'Send failed');
    } finally {
      setSending(false);
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  const initials = (otherUser?.fullName || 'U')
    .split(' ').map((p) => p[0]).filter(Boolean).slice(0, 2).join('').toUpperCase();

  return (
    <>
      {/* Thread header */}
      <div className="flex items-center gap-3 px-4 sm:px-5 h-14 border-b border-neutral-200 flex-shrink-0">
        <button onClick={onBack} className="md:hidden p-1.5 -ml-1.5 rounded hover:bg-neutral-100" aria-label="Back">
          <ArrowLeft className="w-5 h-5 text-neutral-700" />
        </button>
        {otherUser?.profileImageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={otherUser.profileImageUrl} alt={otherUser.fullName} className="w-9 h-9 rounded-full object-cover" />
        ) : (
          <div className="w-9 h-9 rounded-full text-white flex items-center justify-center text-xs font-semibold" style={{ backgroundColor: '#0A2A5E' }}>
            {initials}
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold text-neutral-900 truncate">{otherUser?.fullName || 'Conversation'}</div>
          {otherUser?.currentCompany && (
            <div className="text-xs text-neutral-500 truncate flex items-center gap-1">
              <Building2 className="w-3 h-3" />
              {[otherUser.currentPosition, otherUser.currentCompany].filter(Boolean).join(' · ')}
            </div>
          )}
        </div>
        {otherUser && (
          <Link
            href={`/network?focus=${otherUser.id}`}
            className="hidden sm:inline-block text-xs text-neutral-500 hover:text-neutral-800"
          >
            View profile
          </Link>
        )}
      </div>

      {/* Scrollable messages */}
      <div ref={scrollerRef} className="flex-1 overflow-y-auto min-h-0 bg-neutral-50 px-3 sm:px-5 py-4">
        {loading ? (
          <div className="flex justify-center py-10"><Loader2 className="w-5 h-5 animate-spin text-neutral-400" /></div>
        ) : messagesList.length === 0 ? (
          <div className="text-center text-sm text-neutral-500 py-10">
            Say hi to {otherUser?.fullName?.split(' ')[0] || 'them'} 👋
          </div>
        ) : (
          <div className="space-y-2 max-w-3xl mx-auto">
            {messagesList.map((m, i) => {
              const mine = m.senderId === meId;
              const prev = messagesList[i - 1];
              const showDay =
                !prev || new Date(prev.createdAt).toDateString() !== new Date(m.createdAt).toDateString();
              return (
                <div key={m.id}>
                  {showDay && (
                    <div className="text-center my-3">
                      <span className="text-[11px] uppercase tracking-wide text-neutral-400 px-2 py-0.5 bg-white rounded-full border border-neutral-200">
                        {dayLabel(m.createdAt)}
                      </span>
                    </div>
                  )}
                  <div className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[78%] sm:max-w-[65%] px-3 py-2 rounded-2xl text-sm leading-snug ${
                        mine ? 'text-white rounded-br-md' : 'bg-white border border-neutral-200 text-neutral-900 rounded-bl-md'
                      }`}
                      style={mine ? { backgroundColor: '#0A2A5E' } : undefined}
                    >
                      <div className="whitespace-pre-wrap break-words">{m.content}</div>
                      <div className={`mt-0.5 text-[10px] flex items-center gap-1 ${mine ? 'text-white/70 justify-end' : 'text-neutral-400'}`}>
                        {shortTime(m.createdAt)}
                        {mine && (m.isRead ? <CheckCheck className="w-3 h-3" /> : null)}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Composer */}
      <div className="border-t border-neutral-200 bg-white p-3 sm:p-4 flex-shrink-0">
        {error && <div className="text-xs text-red-600 mb-2">{error}</div>}
        <div className="flex items-end gap-2 max-w-3xl mx-auto">
          <textarea
            ref={composerRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Write a message…"
            rows={1}
            maxLength={5000}
            className="flex-1 resize-none px-3 py-2 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2A5E] focus:border-transparent min-h-[40px] max-h-32"
            style={{ height: Math.min(128, Math.max(40, draft.split('\n').length * 20 + 20)) }}
          />
          <button
            onClick={send}
            disabled={!draft.trim() || sending}
            className="inline-flex items-center justify-center w-10 h-10 rounded-full text-white disabled:opacity-50"
            style={{ backgroundColor: '#0A2A5E' }}
            aria-label="Send"
          >
            {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </>
  );
}

function shortTime(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  if (sameDay) return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const diff = (now.getTime() - d.getTime()) / 1000 / 60 / 60 / 24;
  if (diff < 7) return d.toLocaleDateString([], { weekday: 'short' });
  return d.toLocaleDateString([], { day: 'numeric', month: 'short' });
}

function dayLabel(iso: string): string {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'short' });
}
