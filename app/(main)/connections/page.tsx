'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@clerk/nextjs';
import { Loader2, Users, Calendar } from 'lucide-react';
import { useAuthContext } from '@/components/AuthContext';

interface Connection {
  id: string;
  requesterId: string;
  recipientId: string;
  status: string;
  message: string | null;
  createdAt: string;
  respondedAt: string | null;
  // Enriched by the API: direction + the other party's public summary.
  direction?: 'incoming' | 'outgoing';
  otherName?: string | null;
  otherPhoto?: string | null;
  otherCompany?: string | null;
  otherPosition?: string | null;
  otherBatch?: number | null;
  requesterName?: string | null;
  recipientName?: string | null;
  otherPartyName?: string | null;
}

function statusBadge(status: string) {
  const styles: Record<string, string> = {
    pending: 'bg-amber-50 text-amber-700 border-amber-200',
    accepted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    declined: 'bg-red-50 text-red-700 border-red-200',
  };
  const label = status.charAt(0).toUpperCase() + status.slice(1);
  return (
    <span
      className={`text-xs px-2 py-0.5 rounded-full border font-medium ${
        styles[status] || 'bg-neutral-50 text-neutral-700 border-neutral-200'
      }`}
    >
      {label}
    </span>
  );
}

function formatDate(iso: string | null) {
  if (!iso) return null;
  const d = new Date(iso);
  if (isNaN(d.getTime())) return null;
  return d.toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function ConnectionsPage() {
  const { getToken, isLoaded } = useAuth();
  const { user: me, loading: profileLoading } = useAuthContext();

  const [connections, setConnections] = useState<Connection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actingId, setActingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  async function respond(c: Connection, status: 'accepted' | 'declined') {
    setActingId(c.id);
    setActionError(null);
    try {
      const token = await getToken();
      const res = await fetch(`/api/connections/${c.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ status }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `Failed to respond (${res.status})`);
      setConnections((prev) =>
        prev.map((x) => (x.id === c.id ? { ...x, status: data.status || status } : x))
      );
    } catch (e) {
      setActionError(e instanceof Error ? e.message : 'Failed to respond. Please try again.');
    } finally {
      setActingId(null);
    }
  }

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = await getToken();
      const res = await fetch('/api/connections', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `Failed to load connections (${res.status})`);
      }
      const data = await res.json();
      // API returns a bare array of connection rows; tolerate wrapped shapes.
      const list: Connection[] = Array.isArray(data)
        ? data
        : Array.isArray(data?.connections)
          ? data.connections
          : [
              ...(Array.isArray(data?.sent) ? data.sent : []),
              ...(Array.isArray(data?.received) ? data.received : []),
            ];
      setConnections(list);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load connections');
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  useEffect(() => {
    if (!isLoaded) return;
    load();
  }, [isLoaded, load]);

  if (!isLoaded || loading || profileLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#0A2A5E' }} />
      </div>
    );
  }

  const received = connections.filter(
    (c) => c.direction === 'incoming' || (!c.direction && me?.id && c.recipientId === me.id)
  );
  const sent = connections.filter(
    (c) => c.direction === 'outgoing' || (!c.direction && me?.id && c.requesterId === me.id)
  );
  // If we couldn't classify, show everything in one list rather than
  // hiding real requests.
  const unclassified =
    received.length + sent.length === connections.length ? [] : connections;

  const renderList = (list: Connection[], direction: 'received' | 'sent' | 'all') => (
    <div className="space-y-3">
      {list.map((c) => {
        const otherName =
          c.otherName ||
          c.otherPartyName ||
          (direction === 'received'
            ? c.requesterName
            : direction === 'sent'
              ? c.recipientName
              : c.requesterId === me?.id
                ? c.recipientName
                : c.requesterName);
        return (
          <div key={c.id} className="bg-white rounded-xl border border-neutral-200 p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="font-semibold text-neutral-900">
                  {otherName || 'A fellow VITian'}
                </h3>
                {(c.otherPosition || c.otherCompany || c.otherBatch) && (
                  <p className="text-sm text-neutral-600">
                    {[c.otherPosition, c.otherCompany, c.otherBatch ? `Class of ${c.otherBatch}` : null]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                )}
                <p className="text-xs text-neutral-500 inline-flex items-center gap-1 mt-0.5">
                  <Calendar className="w-3.5 h-3.5" />
                  {direction === 'sent' ? 'Request sent' : 'Request received'}
                  {formatDate(c.createdAt) ? ` · ${formatDate(c.createdAt)}` : ''}
                </p>
              </div>
              {statusBadge(c.status)}
            </div>
            {c.message && (
              <p className="text-sm text-neutral-700 bg-neutral-50 border border-neutral-100 rounded-lg px-3 py-2 mt-3 whitespace-pre-wrap">
                {c.message}
              </p>
            )}
            {direction === 'received' && c.status === 'pending' && (
              <div className="flex gap-3 pt-3 mt-3 border-t border-neutral-100">
                <button
                  onClick={() => respond(c, 'declined')}
                  disabled={actingId === c.id}
                  className="flex-1 px-4 py-2 rounded-lg border border-neutral-300 text-sm font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-50"
                >
                  Decline
                </button>
                <button
                  onClick={() => respond(c, 'accepted')}
                  disabled={actingId === c.id}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
                  style={{ backgroundColor: '#0A2A5E' }}
                >
                  {actingId === c.id ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  Accept
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );

  const empty = connections.length === 0;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <div className="mb-5 sm:mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 mb-1">Connections</h1>
        <p className="text-sm sm:text-base text-neutral-600">
          Connection requests you have received and sent.
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-6 flex items-center justify-between gap-3" role="alert">
          <span>{error}</span>
          <button onClick={load} className="font-medium underline hover:no-underline">
            Retry
          </button>
        </div>
      )}

      {!error && empty && (
        <div className="bg-white rounded-xl border border-neutral-200 p-10 text-center">
          <Users className="w-10 h-10 text-neutral-400 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-neutral-900 mb-1">No connection requests yet</h3>
          <p className="text-neutral-600 text-sm max-w-md mx-auto mb-4">
            Browse the directory to find fellow VITians and reach out.
          </p>
          <Link
            href="/network"
            className="inline-block px-5 py-2 rounded-lg text-white text-sm font-medium hover:opacity-90"
            style={{ backgroundColor: '#0A2A5E' }}
          >
            Browse the directory
          </Link>
        </div>
      )}

      {!empty && (
        <>
          {actionError && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-6" role="alert">
              {actionError}
            </div>
          )}

          {unclassified.length > 0 ? (
            renderList(unclassified, 'all')
          ) : (
            <div className="space-y-8">
              <section>
                <h2 className="text-lg font-semibold text-neutral-900 mb-3">
                  Received ({received.length})
                </h2>
                {received.length === 0 ? (
                  <p className="text-sm text-neutral-500">No requests received yet.</p>
                ) : (
                  renderList(received, 'received')
                )}
              </section>
              <section>
                <h2 className="text-lg font-semibold text-neutral-900 mb-3">
                  Sent ({sent.length})
                </h2>
                {sent.length === 0 ? (
                  <p className="text-sm text-neutral-500">No requests sent yet.</p>
                ) : (
                  renderList(sent, 'sent')
                )}
              </section>
            </div>
          )}
        </>
      )}
    </div>
  );
}
