'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useAuth, useUser } from '@clerk/nextjs';
import { Bell, Loader2 } from 'lucide-react';

interface Notification {
  id: string;
  type: string;
  title: string;
  body: string | null;
  link: string | null;
  isRead: boolean;
  createdAt: string;
}

export default function NotificationsBell() {
  const { isSignedIn } = useUser();
  const { getToken } = useAuth();
  const [open, setOpen] = useState(false);
  const [notifs, setNotifs] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const unreadCount = notifs.filter((n) => !n.isRead).length;

  // Click outside to close
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    if (open) document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [open]);

  // Fetch notifications when signed in (and poll every 60s)
  useEffect(() => {
    if (!isSignedIn) return;
    let cancelled = false;
    async function load() {
      try {
        const token = await getToken();
        const res = await fetch('/api/notifications', {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!res.ok) return;
        const data: Notification[] = await res.json();
        if (!cancelled) setNotifs(data);
      } catch {
        // silent — no toast for background refresh
      }
    }
    load();
    const interval = setInterval(load, 60000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [isSignedIn, getToken]);

  // When opening, mark all as read
  async function handleOpen() {
    setOpen(true);
    if (unreadCount === 0) return;
    setLoading(true);
    try {
      const token = await getToken();
      await fetch('/api/notifications', {
        method: 'PATCH',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      setNotifs((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } finally {
      setLoading(false);
    }
  }

  if (!isSignedIn) return null;

  return (
    <div ref={ref} className="relative">
      <button
        onClick={open ? () => setOpen(false) : handleOpen}
        className="relative p-2 rounded-full hover:bg-primary-700 text-white transition-colors"
        aria-label="Notifications"
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 min-w-[18px] h-[18px] rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center px-1">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl border border-neutral-200 z-50 max-h-[420px] overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-neutral-100 flex items-center justify-between">
            <h3 className="font-semibold text-sm text-neutral-800">Notifications</h3>
            {loading && <Loader2 className="w-3.5 h-3.5 animate-spin text-neutral-400" />}
          </div>

          <div className="flex-1 overflow-y-auto">
            {notifs.length === 0 ? (
              <div className="p-8 text-center text-sm text-neutral-500">
                You&apos;re all caught up.
              </div>
            ) : (
              <ul className="divide-y divide-neutral-100">
                {notifs.slice(0, 20).map((n) => (
                  <li key={n.id}>
                    {n.link ? (
                      <Link
                        href={n.link}
                        onClick={() => setOpen(false)}
                        className="block px-4 py-3 hover:bg-neutral-50"
                      >
                        <NotificationContent n={n} />
                      </Link>
                    ) : (
                      <div className="px-4 py-3">
                        <NotificationContent n={n} />
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function NotificationContent({ n }: { n: Notification }) {
  const ago = relativeTime(n.createdAt);
  return (
    <div>
      <p className="text-sm text-neutral-800 font-medium leading-tight">{n.title}</p>
      {n.body && <p className="text-xs text-neutral-600 mt-0.5 line-clamp-2">{n.body}</p>}
      <p className="text-[11px] text-neutral-400 mt-1">{ago}</p>
    </div>
  );
}

function relativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  const diff = Math.floor((Date.now() - then) / 1000);
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return new Date(iso).toLocaleDateString();
}
