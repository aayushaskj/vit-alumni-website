'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useAuth, useUser } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import {
  Loader2,
  Search,
  Calendar,
  MapPin,
  Users,
  Plus,
  X,
  Clock,
} from 'lucide-react';

interface Event {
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
  createdAt: string;
  organizerId: string;
  organizer: {
    name: string | null;
    photo: string | null;
  };
  rsvpCount: number;
  isPublished: boolean;
  // Present when signed in and the API supports it: the viewer's own RSVP.
  userRsvp?: string | { status: string } | null;
  myRsvp?: string | null;
}

const PAGE_SIZE = 12;


function parseIntOrNull(v: string): number | null {
  if (!v) return null;
  const n = parseInt(v, 10);
  return Number.isFinite(n) ? n : null;
}

export default function EventsPage() {
  const { isLoaded, isSignedIn } = useUser();
  const { getToken } = useAuth();
  const router = useRouter();

  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [page, setPage] = useState(1);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createFormData, setCreateFormData] = useState({
    title: '',
    description: '',
    eventType: 'meetup' as const,
    city: '',
    venue: '',
    isVirtual: false,
    meetingUrl: '',
    startsAt: '',
    endsAt: '',
    maxAttendees: '',
  });
  const [createSubmitting, setCreateSubmitting] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const [rsvpLoading, setRsvpLoading] = useState<string | null>(null);
  const [rsvpError, setRsvpError] = useState<string | null>(null);
  const [userRsvps, setUserRsvps] = useState<Record<string, string>>({});

  // Removed forced redirect — now browsable when logged out

  useEffect(() => {
    if (!isLoaded) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const token = isSignedIn ? await getToken() : null;
        const res = await fetch('/api/events', {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!res.ok) throw new Error(`Failed to load events (${res.status})`);
        const data = await res.json();
        const list: Event[] = Array.isArray(data) ? data : Array.isArray(data?.events) ? data.events : [];
        if (!cancelled) {
          setEvents(list);
          // Hydrate the viewer's existing RSVPs when the API provides them.
          const mine: Record<string, string> = {};
          for (const ev of list) {
            const status = ev.myRsvp || (typeof ev.userRsvp === 'string' ? ev.userRsvp : ev.userRsvp?.status);
            if (status) mine[ev.id] = status;
          }
          setUserRsvps(mine);
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Failed to load events');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [isLoaded, isSignedIn, getToken]);

  const filtered = useMemo(() => {
    let list = events;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter((e) =>
        [e.title, e.description, e.city, e.venue]
          .filter(Boolean)
          .some((v) => v!.toLowerCase().includes(q))
      );
    }
    if (typeFilter) list = list.filter((e) => e.eventType === typeFilter);
    list = [...list].sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());
    return list;
  }, [events, search, typeFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateSubmitting(true);
    setCreateError(null);
    try {
      const token = await getToken();
      const res = await fetch('/api/events', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          title: createFormData.title.trim(),
          description: createFormData.description.trim() || null,
          eventType: createFormData.eventType,
          city: createFormData.city.trim() || null,
          venue: createFormData.venue.trim() || null,
          isVirtual: createFormData.isVirtual,
          meetingUrl: createFormData.isVirtual
            ? createFormData.meetingUrl.trim() || null
            : null,
          startsAt: new Date(createFormData.startsAt).toISOString(),
          endsAt: createFormData.endsAt ? new Date(createFormData.endsAt).toISOString() : null,
          maxAttendees: parseIntOrNull(createFormData.maxAttendees),
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `Failed to create event (${res.status})`);
      }
      const raw = await res.json();
      const newEvent: Event = {
        organizer: { name: null, photo: null },
        rsvpCount: 0,
        ...raw,
      };
      setEvents((prev) => [newEvent, ...prev]);
      setShowCreateModal(false);
      setCreateFormData({
        title: '',
        description: '',
        eventType: 'meetup',
        city: '',
        venue: '',
        isVirtual: false,
        meetingUrl: '',
        startsAt: '',
        endsAt: '',
        maxAttendees: '',
      });
    } catch (e) {
      setCreateError(e instanceof Error ? e.message : 'Failed to create event');
    } finally {
      setCreateSubmitting(false);
    }
  };

  const handleRsvp = async (eventId: string, status: string) => {
    if (!isSignedIn) {
      router.push(`/login?redirect_url=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    setRsvpLoading(eventId);
    setRsvpError(null);
    const previousStatus = userRsvps[eventId];
    try {
      const token = await getToken();
      const res = await fetch(`/api/events/${eventId}/rsvp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `RSVP failed (${res.status}). Please try again.`);
      }
      setUserRsvps((prev) => ({ ...prev, [eventId]: status }));

      // Optimistically adjust the rsvpCount on the event card so user sees feedback.
      // 'going' counts toward attendance; switching to/from it changes the count by ±1.
      const wasGoing = previousStatus === 'going';
      const nowGoing = status === 'going';
      const delta = (nowGoing ? 1 : 0) - (wasGoing ? 1 : 0);
      if (delta !== 0) {
        setEvents((prev) =>
          prev.map((e) =>
            e.id === eventId ? { ...e, rsvpCount: Math.max(0, e.rsvpCount + delta) } : e
          )
        );
      }
    } catch (e) {
      setRsvpError(e instanceof Error ? e.message : 'RSVP failed. Please try again.');
    } finally {
      setRsvpLoading(null);
    }
  };

  if (!isLoaded || loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <>
      {/* HERO */}
      <section
        className="relative text-white overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #0A2A5E 0%, #082149 60%, #0A1A36 100%)' }}
      >
        <div className="absolute -top-32 -right-32 w-[500px] h-[500px] rounded-full bg-amber-400/10 blur-3xl pointer-events-none" />
        <div
          className="absolute inset-0 opacity-[0.05] pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
        <div className="container-custom relative z-10 py-12 sm:py-16">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur border border-white/15 text-xs font-medium mb-4">
                <Calendar className="w-3.5 h-3.5 text-amber-300" />
                Events hosted by VIT alumni
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-tight mb-2 text-white">
                Events & meetups
              </h1>
              <p className="text-base sm:text-lg text-white/75 max-w-2xl">
                {events.length === 0
                  ? 'No upcoming events are scheduled right now. Host one in your city or online.'
                  : `${filtered.length} upcoming ${filtered.length === 1 ? 'event' : 'events'} listed — RSVP to let the host know you're coming.`}
              </p>
            </div>
            <button
              onClick={() => {
                if (!isSignedIn) {
                  router.push(`/login?redirect_url=${encodeURIComponent(window.location.pathname)}`);
                } else {
                  setShowCreateModal(true);
                }
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-neutral-900 hover:opacity-90 transition shadow-lg shadow-amber-500/20 self-start"
              style={{ backgroundColor: '#FBBF24' }}
            >
              <Plus className="w-4 h-4" />
              Host an event
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-white rounded-xl border border-neutral-200 p-3 sm:p-4 mb-6 flex flex-col md:flex-row gap-3 md:items-center">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="search"
            value={search}
            onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search title, city, or keyword…"
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2A5E]"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { id: '', label: 'All' },
            { id: 'meetup', label: 'Meetups' },
            { id: 'reunion', label: 'Reunions' },
            { id: 'webinar', label: 'Webinars' },
            { id: 'workshop', label: 'Workshops' },
          ].map((opt) => (
            <button
              key={opt.id}
              onClick={() => { setTypeFilter(opt.id); setPage(1); }}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                typeFilter === opt.id
                  ? 'text-white border-transparent'
                  : 'bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-50'
              }`}
              style={typeFilter === opt.id ? { backgroundColor: '#0A2A5E' } : undefined}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-6">
          {error}
        </div>
      )}

      {rsvpError && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-6 flex items-center justify-between gap-3" role="alert">
          <span>{rsvpError}</span>
          <button onClick={() => setRsvpError(null)} className="text-red-500 hover:text-red-700" aria-label="Dismiss">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {!error && filtered.length === 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-10 text-center">
          <Calendar className="w-10 h-10 text-gray-400 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-gray-900 mb-1">No events found</h3>
          <p className="text-gray-600 text-sm max-w-md mx-auto mb-4">
            {events.length === 0
              ? 'No upcoming events are scheduled right now. Be the first to organize one!'
              : 'Try a different search or filter.'}
          </p>
          <button
            onClick={() => {
              if (!isSignedIn) {
                router.push(`/login?redirect_url=${encodeURIComponent(window.location.pathname)}`);
              } else {
                setShowCreateModal(true);
              }
            }}
            className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg text-sm font-medium"
          >
            Create event
          </button>
        </div>
      )}

      {pageItems.length > 0 && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
            {pageItems.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                userRsvp={userRsvps[event.id] || ''}
                onRsvp={(status) => handleRsvp(event.id, status)}
                rsvpLoading={rsvpLoading === event.id}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-600">Page {page} of {totalPages}</p>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-3 py-1.5 rounded-lg border border-gray-300 text-sm disabled:opacity-50 hover:bg-gray-50"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-3 py-1.5 rounded-lg border border-gray-300 text-sm disabled:opacity-50 hover:bg-gray-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {showCreateModal && (
        <Modal onClose={() => setShowCreateModal(false)}>
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Create a new event</h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              {createError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                  {createError}
                </div>
              )}

              <FormField
                label="Event title *"
                value={createFormData.title}
                onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setCreateFormData({ ...createFormData, title: e.target.value })}
                placeholder="VIT Alumni Meetup 2026"
                required
              />

              <label className="block">
                <span className="text-sm font-medium text-gray-700 mb-1 block">Description</span>
                <textarea
                  value={createFormData.description}
                  onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setCreateFormData({ ...createFormData, description: e.target.value })}
                  placeholder="Tell alumni about the event…"
                  maxLength={5000}
                  className={`${inputCls} min-h-[100px]`}
                />
              </label>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="block">
                  <span className="text-sm font-medium text-gray-700 mb-1 block">Event type *</span>
                  <select
                    value={createFormData.eventType}
                    onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setCreateFormData({ ...createFormData, eventType: e.target.value as any })}
                    className={inputCls}
                  >
                    <option value="meetup">Meetup</option>
                    <option value="reunion">Reunion</option>
                    <option value="webinar">Webinar</option>
                    <option value="workshop">Workshop</option>
                  </select>
                </label>
                <label className="flex items-center gap-2 mt-6">
                  <input
                    type="checkbox"
                    checked={createFormData.isVirtual}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCreateFormData({ ...createFormData, isVirtual: e.target.checked })}
                    className="w-4 h-4 rounded border-gray-300"
                  />
                  <span className="text-sm font-medium text-gray-700">Virtual event</span>
                </label>
              </div>

              {createFormData.isVirtual ? (
                <FormField
                  label="Meeting URL *"
                  type="url"
                  value={createFormData.meetingUrl}
                  onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setCreateFormData({ ...createFormData, meetingUrl: e.target.value })}
                  placeholder="https://zoom.us/meeting/..."
                  required={createFormData.isVirtual}
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    label="City"
                    value={createFormData.city}
                    onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setCreateFormData({ ...createFormData, city: e.target.value })}
                    placeholder="Bangalore"
                  />
                  <FormField
                    label="Venue"
                    value={createFormData.venue}
                    onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setCreateFormData({ ...createFormData, venue: e.target.value })}
                    placeholder="Conference Hall XYZ"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  label="Start date & time *"
                  type="datetime-local"
                  value={createFormData.startsAt}
                  onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setCreateFormData({ ...createFormData, startsAt: e.target.value })}
                  required
                />
                <FormField
                  label="End date & time"
                  type="datetime-local"
                  value={createFormData.endsAt}
                  onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setCreateFormData({ ...createFormData, endsAt: e.target.value })}
                />
              </div>

              <FormField
                label="Max attendees"
                type="number"
                value={createFormData.maxAttendees}
                onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setCreateFormData({ ...createFormData, maxAttendees: e.target.value })}
                placeholder="100"
              />

              <div className="flex gap-3 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createSubmitting}
                  className="flex-1 inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium"
                >
                  {createSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  {createSubmitting ? 'Creating…' : 'Create event'}
                </button>
              </div>
            </form>
          </div>
        </Modal>
      )}
      </div>
    </>
  );
}

function EventCard({
  event,
  userRsvp,
  onRsvp,
  rsvpLoading,
}: {
  event: Event;
  userRsvp: string;
  onRsvp: (status: string) => void;
  rsvpLoading: boolean;
}) {
  const startDate = new Date(event.startsAt);
  const monthShort = startDate.toLocaleDateString([], { month: 'short' }).toUpperCase();
  const day = startDate.getDate();
  const weekday = startDate.toLocaleDateString([], { weekday: 'short' });
  const time = startDate.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

  const typeLabel = event.eventType.charAt(0).toUpperCase() + event.eventType.slice(1);

  const isPast = startDate.getTime() < Date.now();
  const goingCapped = event.maxAttendees && event.rsvpCount >= event.maxAttendees;

  return (
    <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden hover:shadow-lg hover:border-neutral-300 transition-all group">
      {/* Cover with date stamp overlay */}
      <div className="relative h-32 sm:h-36 overflow-hidden" style={{ background: 'linear-gradient(135deg, #0A2A5E 0%, #082149 100%)' }}>
        {event.coverImageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={event.coverImageUrl}
            alt={event.title}
            className="w-full h-full object-cover opacity-70 group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }}
          />
        )}
        <div className="absolute top-3 left-3 bg-white rounded-lg shadow-lg overflow-hidden text-center w-14">
          <div className="text-[10px] font-bold tracking-wider px-1.5 py-0.5 text-white" style={{ backgroundColor: '#0A2A5E' }}>
            {monthShort}
          </div>
          <div className="text-xl font-bold text-neutral-900 leading-tight pt-0.5">{day}</div>
          <div className="text-[9px] text-neutral-500 uppercase pb-1">{weekday}</div>
        </div>
        <span className="absolute top-3 right-3 text-[10px] px-2 py-0.5 rounded-full font-semibold uppercase tracking-wider bg-white/90 text-neutral-900">
          {typeLabel}
        </span>
        {isPast && (
          <span className="absolute bottom-3 right-3 text-[10px] px-2 py-0.5 rounded-full font-semibold uppercase tracking-wider bg-neutral-900/80 text-white">
            Past
          </span>
        )}
      </div>

      <div className="p-5">
        <Link href={`/events/${event.id}`} className="block hover:opacity-80 transition-opacity">
          <h3 className="text-lg font-semibold text-neutral-900 mb-1.5 leading-tight">{event.title}</h3>
        </Link>
        {event.description && (
          <p className="text-sm text-neutral-600 line-clamp-2 mb-4 leading-relaxed">
            {event.description.replace(/\s*\[seed:[a-z0-9-]+\]\s*$/i, '').trim()}
          </p>
        )}

        <div className="space-y-1.5 text-sm text-neutral-600 mb-4">
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 flex-shrink-0 text-neutral-400" />
            <span>{time}</span>
          </div>
          {event.isVirtual ? (
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 flex-shrink-0 text-neutral-400" />
              <span className="text-emerald-700 font-medium">Virtual event</span>
            </div>
          ) : event.city ? (
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 flex-shrink-0 text-neutral-400" />
              <span>{event.city}{event.venue ? ` · ${event.venue}` : ''}</span>
            </div>
          ) : null}
          <div className="flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 flex-shrink-0 text-neutral-400" />
            <span>
              {event.rsvpCount} going{event.maxAttendees ? ` · ${Math.max(0, event.maxAttendees - event.rsvpCount)} spots left` : ''}
            </span>
          </div>
        </div>

        {event.organizer.name && (
          <p className="text-xs text-neutral-500 mb-4 pt-3 border-t border-neutral-100">
            Hosted by <span className="font-semibold text-neutral-700">{event.organizer.name}</span>
          </p>
        )}

        <button
          onClick={() => onRsvp(userRsvp === 'going' ? 'not_going' : 'going')}
          disabled={rsvpLoading || isPast || (!!goingCapped && userRsvp !== 'going')}
          className={`w-full py-2.5 rounded-lg text-sm font-semibold transition disabled:opacity-50 flex items-center justify-center gap-2 ${
            userRsvp === 'going'
              ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200'
              : 'text-white border border-transparent hover:opacity-90'
          }`}
          style={userRsvp !== 'going' ? { backgroundColor: '#0A2A5E' } : undefined}
        >
          {rsvpLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : userRsvp === 'going' ? (
            <>✓ You&apos;re going</>
          ) : isPast ? (
            'Event ended'
          ) : goingCapped ? (
            'Sold out'
          ) : (
            'RSVP — count me in'
          )}
        </button>
      </div>
    </div>
  );
}

function Modal({
  onClose,
  children,
}: {
  onClose: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-xl shadow-xl p-6 max-h-[90vh] overflow-y-auto">
        {children}
      </div>
    </div>
  );
}

function FormField({
  label,
  ...props
}: {
  label: string;
  [key: string]: any;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-gray-700 mb-1 block">{label}</span>
      <input className={inputCls} {...props} />
    </label>
  );
}

const inputCls =
  'w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white';
