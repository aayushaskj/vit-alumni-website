'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useAuth, useUser } from '@clerk/nextjs';
import { MessageSquare } from 'lucide-react';
import { useAuthContext } from './AuthContext';
import { getPusherClient, subscribePrivate } from '@/lib/pusher-client';

export default function MessagesIcon() {
  const { isSignedIn } = useUser();
  const { getToken } = useAuth();
  const { user: me } = useAuthContext();
  const [unread, setUnread] = useState(0);

  const refresh = useCallback(async () => {
    try {
      const token = await getToken();
      const res = await fetch('/api/conversations', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) return;
      const convs: { unreadCount: number }[] = await res.json();
      setUnread(convs.reduce((sum, c) => sum + (c.unreadCount || 0), 0));
    } catch {/* ignore */}
  }, [getToken]);

  // Poll every 60s as a fallback
  useEffect(() => {
    if (!isSignedIn) return;
    refresh();
    const id = setInterval(refresh, 60_000);
    return () => clearInterval(id);
  }, [isSignedIn, refresh]);

  // Live: any inbox event refreshes count
  useEffect(() => {
    if (!isSignedIn || !me?.id) return;
    const client = getPusherClient(getToken);
    if (!client) return;
    const { unsubscribe } = subscribePrivate(client, `private-user-${me.id}`, {
      'inbox:new': () => { refresh(); },
      'inbox:read': () => { refresh(); },
    });
    return unsubscribe;
  }, [isSignedIn, me?.id, getToken, refresh]);

  if (!isSignedIn) return null;

  return (
    <Link
      href="/messages"
      className="relative p-2 rounded-full hover:bg-primary-700 transition-colors text-white"
      aria-label="Messages"
      title="Messages"
    >
      <MessageSquare size={18} />
      {unread > 0 && (
        <span
          className="absolute -top-0.5 -right-0.5 inline-flex items-center justify-center min-w-[16px] h-4 px-1 rounded-full text-[10px] font-semibold bg-amber-400 text-neutral-900"
        >
          {unread > 9 ? '9+' : unread}
        </span>
      )}
    </Link>
  );
}
