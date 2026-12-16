// Client-side Pusher singleton. Subscribes to private channels with
// Bearer auth via /api/pusher/auth.
'use client';

import PusherJS from 'pusher-js';
import type { Channel } from 'pusher-js';

let _pusher: PusherJS | null = null;
let _warnedUnconfigured = false;

export function getPusherClient(getToken: () => Promise<string | null>): PusherJS | null {
  if (_pusher) return _pusher;

  const key = process.env.NEXT_PUBLIC_PUSHER_KEY;
  const cluster = process.env.NEXT_PUBLIC_PUSHER_CLUSTER || 'ap2';
  if (!key) {
    if (!_warnedUnconfigured) {
      _warnedUnconfigured = true;
      console.warn('[pusher-client] NEXT_PUBLIC_PUSHER_KEY is not configured — real-time updates are disabled');
    }
    return null;
  }

  _pusher = new PusherJS(key, {
    cluster,
    forceTLS: true,
    channelAuthorization: {
      endpoint: '/api/pusher/auth',
      transport: 'ajax',
      // pusher-js calls this for every authorize; we attach a fresh Clerk JWT.
      // It supports a customHandler for full control.
      customHandler: async ({ channelName, socketId }, callback) => {
        try {
          const token = await getToken();
          const res = await fetch('/api/pusher/auth', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded',
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: new URLSearchParams({ socket_id: socketId, channel_name: channelName }),
          });
          if (!res.ok) {
            callback(new Error(`auth failed ${res.status}`), null);
            return;
          }
          const data = await res.json();
          callback(null, data);
        } catch (err) {
          callback(err instanceof Error ? err : new Error('auth threw'), null);
        }
      },
    },
  });
  return _pusher;
}

export function subscribePrivate(
  client: PusherJS,
  channelName: string,
  events: Record<string, (data: unknown) => void>
): { channel: Channel; unsubscribe: () => void } {
  const channel = client.subscribe(channelName);
  const handlers: Array<{ name: string; fn: (d: unknown) => void }> = [];
  for (const [name, fn] of Object.entries(events)) {
    channel.bind(name, fn);
    handlers.push({ name, fn });
  }
  return {
    channel,
    unsubscribe: () => {
      handlers.forEach((h) => channel.unbind(h.name, h.fn));
      client.unsubscribe(channelName);
    },
  };
}
