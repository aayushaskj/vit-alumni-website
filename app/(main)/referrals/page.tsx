'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@clerk/nextjs';
import { Loader2, Handshake, Linkedin, Building2, Calendar } from 'lucide-react';
import { useAuthContext } from '@/components/AuthContext';

interface Referral {
  id: string;
  company: string;
  positionTitle: string | null;
  message: string;
  status: string;
  responseMessage: string | null;
  createdAt: string;
  respondedAt: string | null;
  resumeUrl?: string | null;
  // sent
  referrerName?: string | null;
  referrerCompany?: string | null;
  // received
  requesterName?: string | null;
  requesterBatch?: number | null;
  requesterCompany?: string | null;
  requesterLinkedin?: string | null;
  // legacy raw rows (pre-contract) — used only to split sent/received
  requesterId?: string;
  referrerId?: string;
}

type Tab = 'received' | 'sent';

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

export default function ReferralsPage() {
  const { getToken, isLoaded } = useAuth();
  const { user: me } = useAuthContext();

  const [tab, setTab] = useState<Tab>('received');
  const [sent, setSent] = useState<Referral[]>([]);
  const [received, setReceived] = useState<Referral[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [responseDrafts, setResponseDrafts] = useState<Record<string, string>>({});
  const [actingId, setActingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = await getToken();
      const res = await fetch('/api/referrals', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `Failed to load referrals (${res.status})`);
      }
      const data = await res.json();
      if (Array.isArray(data)) {
        // Legacy shape: raw rows. Split using my profile id if available.
        if (me?.id) {
          setSent(data.filter((r: Referral) => r.requesterId === me.id));
          setReceived(data.filter((r: Referral) => r.referrerId === me.id));
        } else {
          setSent([]);
          setReceived(data);
        }
      } else {
        setSent(Array.isArray(data.sent) ? data.sent : []);
        setReceived(Array.isArray(data.received) ? data.received : []);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load referrals');
    } finally {
      setLoading(false);
    }
  }, [getToken, me?.id]);

  useEffect(() => {
    if (!isLoaded) return;
    load();
  }, [isLoaded, load]);

  async function respond(referral: Referral, status: 'accepted' | 'declined') {
    setActingId(referral.id);
    setActionError(null);
    try {
      const token = await getToken();
      const responseMessage = (responseDrafts[referral.id] || '').trim();
      const res = await fetch(`/api/referrals/${referral.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          status,
          ...(responseMessage ? { responseMessage } : {}),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `Failed to respond (${res.status})`);
      setReceived((prev) =>
        prev.map((r) =>
          r.id === referral.id
            ? {
                ...r,
                status: data.status || status,
                responseMessage: data.responseMessage ?? (responseMessage || r.responseMessage),
                respondedAt: data.respondedAt ?? new Date().toISOString(),
              }
            : r
        )
      );
    } catch (e) {
      setActionError(e instanceof Error ? e.message : 'Failed to respond. Please try again.');
    } finally {
      setActingId(null);
    }
  }

  if (!isLoaded || loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#0A2A5E' }} />
      </div>
    );
  }

  const list = tab === 'received' ? received : sent;
  const pendingReceived = received.filter((r) => r.status === 'pending').length;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <div className="mb-5 sm:mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 mb-1">Referrals</h1>
        <p className="text-sm sm:text-base text-neutral-600">
          {pendingReceived > 0
            ? `${pendingReceived} request${pendingReceived === 1 ? '' : 's'} waiting for your response.`
            : 'Track referral requests you have received and sent.'}
        </p>
      </div>

      <div className="flex gap-2 mb-5">
        {(
          [
            { id: 'received', label: `Received (${received.length})` },
            { id: 'sent', label: `Sent (${sent.length})` },
          ] as { id: Tab; label: string }[]
        ).map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium border transition ${
              tab === t.id
                ? 'text-white border-transparent'
                : 'bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-50'
            }`}
            style={tab === t.id ? { backgroundColor: '#0A2A5E' } : undefined}
          >
            {t.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-6 flex items-center justify-between gap-3" role="alert">
          <span>{error}</span>
          <button onClick={load} className="font-medium underline hover:no-underline">
            Retry
          </button>
        </div>
      )}

      {actionError && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-6" role="alert">
          {actionError}
        </div>
      )}

      {!error && list.length === 0 && (
        <div className="bg-white rounded-xl border border-neutral-200 p-10 text-center">
          <Handshake className="w-10 h-10 text-neutral-400 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-neutral-900 mb-1">
            {tab === 'received' ? 'No referral requests received yet' : 'No referral requests sent yet'}
          </h3>
          <p className="text-neutral-600 text-sm max-w-md mx-auto mb-4">
            {tab === 'received'
              ? 'When a fellow VITian asks you for a referral, it will show up here.'
              : 'Find VITians who are open to referrals in the directory and ask them directly.'}
          </p>
          {tab === 'sent' && (
            <Link
              href="/network"
              className="inline-block px-5 py-2 rounded-lg text-white text-sm font-medium hover:opacity-90"
              style={{ backgroundColor: '#0A2A5E' }}
            >
              Browse the directory
            </Link>
          )}
        </div>
      )}

      <div className="space-y-4">
        {list.map((r) => (
          <div key={r.id} className="bg-white rounded-xl border border-neutral-200 p-5">
            <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
              <div>
                <h3 className="font-semibold text-neutral-900">
                  {r.positionTitle ? `${r.positionTitle} · ` : ''}
                  {r.company}
                </h3>
                <p className="text-sm text-neutral-600">
                  {tab === 'received' ? (
                    <>
                      From <strong>{r.requesterName || 'A fellow VITian'}</strong>
                      {r.requesterBatch ? ` · Class of ${r.requesterBatch}` : ''}
                      {r.requesterCompany ? ` · ${r.requesterCompany}` : ''}
                    </>
                  ) : (
                    <>
                      To <strong>{r.referrerName || 'A fellow VITian'}</strong>
                      {r.referrerCompany ? ` · ${r.referrerCompany}` : ''}
                    </>
                  )}
                </p>
              </div>
              {statusBadge(r.status)}
            </div>

            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-neutral-500 mb-3">
              {formatDate(r.createdAt) && (
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> Requested {formatDate(r.createdAt)}
                </span>
              )}
              {r.respondedAt && formatDate(r.respondedAt) && (
                <span>Responded {formatDate(r.respondedAt)}</span>
              )}
              {tab === 'received' && r.requesterLinkedin && (
                <a
                  href={r.requesterLinkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-neutral-600 hover:text-[#0A77B5]"
                >
                  <Linkedin className="w-3.5 h-3.5" /> LinkedIn
                </a>
              )}
              {r.resumeUrl && (
                <a
                  href={r.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-neutral-600 hover:text-neutral-900 underline"
                >
                  <Building2 className="w-3.5 h-3.5" /> Resume
                </a>
              )}
            </div>

            {r.message && (
              <p className="text-sm text-neutral-700 bg-neutral-50 border border-neutral-100 rounded-lg px-3 py-2 mb-3 whitespace-pre-wrap">
                {r.message}
              </p>
            )}

            {r.responseMessage && (
              <div className="text-sm rounded-lg px-3 py-2 mb-3 border bg-emerald-50 border-emerald-100 text-emerald-900">
                <span className="font-medium">{tab === 'received' ? 'Your response: ' : 'Their response: '}</span>
                {r.responseMessage}
              </div>
            )}

            {tab === 'received' && r.status === 'pending' && (
              <div className="pt-3 border-t border-neutral-100 space-y-3">
                <textarea
                  value={responseDrafts[r.id] || ''}
                  onChange={(e) =>
                    setResponseDrafts((prev) => ({ ...prev, [r.id]: e.target.value }))
                  }
                  placeholder="Optional message back (e.g. share your email, or what you need from them)…"
                  maxLength={2000}
                  rows={3}
                  className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2A5E] focus:border-transparent bg-white"
                />
                <div className="flex gap-3">
                  <button
                    onClick={() => respond(r, 'declined')}
                    disabled={actingId === r.id}
                    className="flex-1 px-4 py-2 rounded-lg border border-neutral-300 text-sm font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-50"
                  >
                    Decline
                  </button>
                  <button
                    onClick={() => respond(r, 'accepted')}
                    disabled={actingId === r.id}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
                    style={{ backgroundColor: '#0A2A5E' }}
                  >
                    {actingId === r.id ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                    Accept
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
