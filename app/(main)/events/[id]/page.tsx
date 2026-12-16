'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useAuth, useUser } from '@clerk/nextjs';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Loader2,
  MapPin,
  Users,
  Video,
  GraduationCap,
  Building2,
  CheckCircle2,
  Share2,
  ExternalLink,
} from 'lucide-react';

interface EventDetail {
  id: string;
  title: string;
  description: string | null;
  coverImageUrl: string | null;
  eventType: 'meetup' | 'reunion' | 'webinar' | 'workshop';
  city: string | null;
  venue: string | null;
  isVirtual: boolean;
  meetingUrl: string | null;
  startsAt: string;
  endsAt: string | null;
  maxAttendees: number | null;
  rsvpCount: number;
  myRsvp: string | null;
  organizer: {
    name: string | null;
    photo: string | null;
    company: string | null;
    position: string | null;
    batch: number | null;
    campus: string | null;
  };
}

export default function EventDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { isSignedIn, isLoaded } = useUser();
  const { getToken } = useAuth();

  const [event, setEvent] = useState<EventDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [rsvpBusy, setRsvpBusy] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = isSignedIn ? await getToken() : null;
      const res = await fetch(`/api/events/${id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.status === 404) {
        setError('Event not found.');
        return;
      }
      if (!res.ok) throw new Error(`API ${res.status}`);
      const data = await res.json();
      setEvent(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  }, [id, isSignedIn, getToken]);

  useEffect(() => { if (id && isLoaded) load(); }, [id, isLoaded, load]);

  async function rsvp(status: 'going' | 'maybe' | 'not_going') {
    if (!isSignedIn) {
      router.push(`/login?redirect_url=${encodeURIComponent(`/events/${id}`)}`);
      return;
    }
    if (!event || rsvpBusy) return;
    setRsvpBusy(true);
    const prev = event.myRsvp;
    // optimistic
    const wasGoing = prev === 'going';
    const nowGoing = status === 'going';
    setEvent({
      ...event,
      myRsvp: status,
      rsvpCount: Math.max(0, event.rsvpCount + (nowGoing ? 1 : 0) - (wasGoing ? 1 : 0)),
    });
    try {
      const token = await getToken();
      const res = await fetch(`/api/events/${event.id}/rsvp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error(`RSVP failed (${res.status})`);
    } catch (e) {
      // rollback
      setEvent({
        ...event,
        myRsvp: prev,
      });
      console.error(e);
    } finally {
      setRsvpBusy(false);
    }
  }

  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: event?.title, url });
        return;
      } catch {/* user cancelled */}
    }
    try {
      await navigator.clipboard.writeText(url);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 1800);
    } catch {/* ignore */}
  }

  if (loading || !isLoaded) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#0A2A5E' }} />
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <Calendar className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
        <h1 className="text-xl font-semibold text-neutral-900 mb-2">{error || 'Event not found'}</h1>
        <p className="text-sm text-neutral-600 mb-6">It may have been removed or never existed.</p>
        <Link
          href="/events"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-white text-sm font-semibold hover:opacity-90"
          style={{ backgroundColor: '#0A2A5E' }}
        >
          <ArrowLeft className="w-4 h-4" /> Back to events
        </Link>
      </div>
    );
  }

  const startDate = new Date(event.startsAt);
  const endDate = event.endsAt ? new Date(event.endsAt) : null;
  const dayLabel = startDate.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const startTime = startDate.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const endTime = endDate?.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const monthShort = startDate.toLocaleDateString([], { month: 'short' }).toUpperCase();
  const day = startDate.getDate();
  const isPast = startDate.getTime() < Date.now();
  const goingCapped = event.maxAttendees && event.rsvpCount >= event.maxAttendees;
  const canRsvp = !isPast && !(goingCapped && event.myRsvp !== 'going');

  return (
    <div className="bg-neutral-50 min-h-screen">
      {/* Cover */}
      <div className="relative h-48 sm:h-64" style={{ background: 'linear-gradient(135deg, #0A2A5E 0%, #082149 100%)' }}>
        {event.coverImageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={event.coverImageUrl} alt={event.title} className="w-full h-full object-cover opacity-70" />
        ) : (
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
              backgroundSize: '32px 32px',
            }}
          />
        )}
        <Link
          href="/events"
          className="absolute top-4 left-4 inline-flex items-center gap-1.5 text-xs font-semibold text-white/90 bg-black/30 backdrop-blur px-3 py-1.5 rounded-full hover:bg-black/50"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> All events
        </Link>
        <button
          onClick={share}
          className="absolute top-4 right-4 inline-flex items-center gap-1.5 text-xs font-semibold text-white/90 bg-black/30 backdrop-blur px-3 py-1.5 rounded-full hover:bg-black/50"
        >
          <Share2 className="w-3.5 h-3.5" /> {shareCopied ? 'Copied' : 'Share'}
        </button>
      </div>

      <div className="max-w-5xl mx-auto px-4 -mt-16 sm:-mt-20 relative z-10 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* MAIN */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm p-6 sm:p-8">
              <div className="flex items-start gap-4 mb-5">
                <div className="bg-white border-2 border-neutral-100 rounded-xl shadow-sm overflow-hidden text-center w-16 flex-shrink-0">
                  <div className="text-[11px] font-bold tracking-wider px-1.5 py-0.5 text-white" style={{ backgroundColor: '#0A2A5E' }}>
                    {monthShort}
                  </div>
                  <div className="text-2xl font-bold text-neutral-900 leading-tight pt-1">{day}</div>
                  <div className="text-[10px] text-neutral-500 uppercase pb-1.5">
                    {startDate.toLocaleDateString([], { weekday: 'short' })}
                  </div>
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-700">
                    {event.eventType}
                  </span>
                  {isPast && (
                    <span className="ml-2 text-xs font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-neutral-900 text-white">
                      Past
                    </span>
                  )}
                  <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 mt-2 leading-tight">
                    {event.title}
                  </h1>
                </div>
              </div>

              {event.description && (
                <div className="mt-7 pt-7 border-t border-neutral-100">
                  <p className="text-sm uppercase tracking-wider font-semibold text-neutral-500 mb-3">About this event</p>
                  <p className="text-base text-neutral-700 leading-relaxed whitespace-pre-wrap">
                    {event.description}
                  </p>
                </div>
              )}

              {/* Organizer */}
              {event.organizer.name && (
                <div className="mt-7 pt-7 border-t border-neutral-100">
                  <p className="text-sm uppercase tracking-wider font-semibold text-neutral-500 mb-3">Hosted by</p>
                  <div className="flex items-center gap-3">
                    {event.organizer.photo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={event.organizer.photo} alt={event.organizer.name} className="w-12 h-12 rounded-full object-cover flex-shrink-0" />
                    ) : (
                      <div className="w-12 h-12 rounded-full text-white flex items-center justify-center font-semibold flex-shrink-0" style={{ backgroundColor: '#0A2A5E' }}>
                        {event.organizer.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="font-semibold text-neutral-900">{event.organizer.name}</p>
                      <p className="text-sm text-neutral-600 truncate">
                        {[event.organizer.position, event.organizer.company].filter(Boolean).join(' · ')}
                      </p>
                      {(event.organizer.batch || event.organizer.campus) && (
                        <p className="text-xs text-neutral-500 flex items-center gap-1 mt-0.5">
                          <GraduationCap className="w-3 h-3" />
                          VIT {event.organizer.campus}
                          {event.organizer.batch ? ` · Class of ${event.organizer.batch}` : ''}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* SIDEBAR */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm p-6 lg:sticky lg:top-24">
              {/* Logistics */}
              <div className="space-y-4 mb-5">
                <div className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-neutral-400 mt-0.5 flex-shrink-0" />
                  <div className="text-sm">
                    <p className="font-semibold text-neutral-900">{dayLabel}</p>
                    <p className="text-neutral-600">{startTime}{endTime && ` – ${endTime}`} IST</p>
                  </div>
                </div>

                {event.isVirtual ? (
                  <div className="flex items-start gap-2.5">
                    <Video className="w-4 h-4 text-neutral-400 mt-0.5 flex-shrink-0" />
                    <div className="text-sm">
                      <p className="font-semibold text-neutral-900">Virtual event</p>
                      <p className="text-neutral-600">
                        {event.myRsvp === 'going' && event.meetingUrl ? (
                          <a href={event.meetingUrl} target="_blank" rel="noopener noreferrer" className="text-emerald-700 hover:underline inline-flex items-center gap-1">
                            Join link <ExternalLink className="w-3 h-3" />
                          </a>
                        ) : (
                          'Link sent on RSVP'
                        )}
                      </p>
                    </div>
                  </div>
                ) : (
                  (event.city || event.venue) && (
                    <div className="flex items-start gap-2.5">
                      <MapPin className="w-4 h-4 text-neutral-400 mt-0.5 flex-shrink-0" />
                      <div className="text-sm">
                        {event.venue && <p className="font-semibold text-neutral-900">{event.venue}</p>}
                        {event.city && <p className="text-neutral-600">{event.city}</p>}
                      </div>
                    </div>
                  )
                )}

                <div className="flex items-start gap-2.5">
                  <Users className="w-4 h-4 text-neutral-400 mt-0.5 flex-shrink-0" />
                  <div className="text-sm">
                    <p className="font-semibold text-neutral-900">{event.rsvpCount} going</p>
                    {event.maxAttendees && (
                      <p className="text-neutral-600">
                        {Math.max(0, event.maxAttendees - event.rsvpCount)} of {event.maxAttendees} spots left
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* RSVP */}
              <div className="pt-5 border-t border-neutral-100">
                {event.myRsvp === 'going' ? (
                  <div className="space-y-2">
                    <div className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold text-sm">
                      <CheckCircle2 className="w-4 h-4" /> You&apos;re going
                    </div>
                    <button
                      onClick={() => rsvp('not_going')}
                      disabled={rsvpBusy}
                      className="w-full text-xs text-neutral-500 hover:text-neutral-700 py-2"
                    >
                      Can&apos;t make it anymore?
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => rsvp('going')}
                    disabled={rsvpBusy || !canRsvp}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg text-white font-semibold text-sm disabled:opacity-50 hover:opacity-90"
                    style={{ backgroundColor: '#0A2A5E' }}
                  >
                    {rsvpBusy ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : isPast ? (
                      'Event ended'
                    ) : goingCapped ? (
                      'Sold out'
                    ) : !isSignedIn ? (
                      'Sign in to RSVP'
                    ) : (
                      <>RSVP — count me in</>
                    )}
                  </button>
                )}
                {event.myRsvp && event.myRsvp !== 'going' && !isPast && (
                  <p className="text-xs text-neutral-500 text-center mt-2">
                    You marked this as &ldquo;{event.myRsvp.replace('_', ' ')}&rdquo;
                  </p>
                )}
              </div>

              {event.organizer.company && (
                <div className="mt-5 pt-5 border-t border-neutral-100 flex items-center gap-2 text-xs text-neutral-500">
                  <Building2 className="w-3.5 h-3.5" />
                  Backed by VITians from {event.organizer.company}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
