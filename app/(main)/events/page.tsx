'use client';

import { useEffect, useMemo, useState } from 'react';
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
        const data: Event[] = await res.json();
        if (!cancelled) setEvents(data);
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
    list.sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());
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
      const newEvent: Event = await res.json();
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
      if (!res.ok) throw new Error('RSVP failed');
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
      console.error(e);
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
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-1">Events</h1>
          <p className="text-gray-600">
            {events.length === 0
              ? 'No events scheduled yet. Be the first to organize!'
              : `Showing ${filtered.length} event${filtered.length === 1 ? '' : 's'}.`}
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
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          Create event
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6 flex flex-col md:flex-row gap-3 md:items-center">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            value={search}
            onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by title, location, or keywords…"
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => { setTypeFilter(e.target.value); setPage(1); }}
          className="px-3 py-2 rounded-lg border border-gray-300 text-sm bg-white"
        >
          <option value="">All types</option>
          <option value="meetup">Meetup</option>
          <option value="reunion">Reunion</option>
          <option value="webinar">Webinar</option>
          <option value="workshop">Workshop</option>
        </select>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-6">
          {error}
        </div>
      )}

      {!error && filtered.length === 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-10 text-center">
          <Calendar className="w-10 h-10 text-gray-400 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-gray-900 mb-1">No events found</h3>
          <p className="text-gray-600 text-sm max-w-md mx-auto mb-4">
            {events.length === 0
              ? 'No events have been scheduled yet. Be the first to organize one!'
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
  const endDate = event.endsAt ? new Date(event.endsAt) : null;

  const isSameDay = endDate && startDate.toDateString() === endDate.toDateString();

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
      {event.coverImageUrl && (
        <div className="h-40 bg-gradient-to-r from-blue-400 to-blue-600 overflow-hidden">
          <img
            src={event.coverImageUrl}
            alt={event.title}
            className="w-full h-full object-cover"
          />
        </div>
      )}
      <div className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">{event.title}</h3>
            <p className="text-sm text-gray-600 line-clamp-2">{event.description}</p>
          </div>
          <span className="text-xs px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 font-medium whitespace-nowrap">
            {event.eventType.charAt(0).toUpperCase() + event.eventType.slice(1)}
          </span>
        </div>

        <div className="space-y-2 text-sm text-gray-600 mb-4">
          <div className="flex items-center gap-1.5">
            <Clock className="w-4 h-4 flex-shrink-0" />
            <span>
              {startDate.toLocaleDateString()} at {startDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              {endDate && !isSameDay && ` - ${endDate.toLocaleDateString()}`}
            </span>
          </div>

          {event.isVirtual ? (
            <div className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 flex-shrink-0" />
              <span>Virtual</span>
            </div>
          ) : (
            event.city && (
              <div className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 flex-shrink-0" />
                <span>{event.city}{event.venue ? ` · ${event.venue}` : ''}</span>
              </div>
            )
          )}

          <div className="flex items-center gap-1.5">
            <Users className="w-4 h-4 flex-shrink-0" />
            <span>
              {event.rsvpCount} going{event.maxAttendees ? ` of ${event.maxAttendees}` : ''}
            </span>
          </div>
        </div>

        {event.organizer.name && (
          <p className="text-xs text-gray-500 mb-4">
            Organized by <strong>{event.organizer.name}</strong>
          </p>
        )}

        <button
          onClick={() => onRsvp(userRsvp === 'going' ? 'not_going' : 'going')}
          disabled={rsvpLoading}
          className={`w-full py-2 rounded-lg text-sm font-medium transition-colors ${
            userRsvp === 'going'
              ? 'bg-green-100 hover:bg-green-200 text-green-700 border border-green-300'
              : 'bg-blue-600 hover:bg-blue-700 text-white border border-blue-600'
          } disabled:opacity-50 flex items-center justify-center gap-2`}
        >
          {rsvpLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
          {userRsvp === 'going' ? 'Going' : 'RSVP Going'}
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
