// Server-side Pusher (used in API route handlers to trigger events).
// All server-only env vars — never imported from client code.
import Pusher from 'pusher';

let _pusher: Pusher | null = null;

export function getPusherServer(): Pusher | null {
  if (_pusher) return _pusher;
  const appId = process.env.PUSHER_APP_ID;
  const key = process.env.NEXT_PUBLIC_PUSHER_KEY;
  const secret = process.env.PUSHER_SECRET;
  const cluster = process.env.NEXT_PUBLIC_PUSHER_CLUSTER || 'ap2';
  if (!appId || !key || !secret) return null;

  _pusher = new Pusher({
    appId,
    key,
    secret,
    cluster,
    useTLS: true,
  });
  return _pusher;
}

/** Channel name for a single user — used for inbox/notifications. */
export function userChannel(alumniId: string): string {
  return `private-user-${alumniId}`;
}

/** Channel name for one conversation — both participants subscribe. */
export function conversationChannel(conversationId: string): string {
  return `private-conv-${conversationId}`;
}

/** Safe-trigger: never throws back to caller. */
export async function triggerEvent(channel: string, event: string, data: unknown): Promise<void> {
  const p = getPusherServer();
  if (!p) {
    if (process.env.NODE_ENV !== 'production') {
      console.log(`[pusher] skipped trigger ${channel}/${event} (no creds)`);
    }
    return;
  }
  try {
    await p.trigger(channel, event, data);
  } catch (err) {
    console.error(`[pusher] trigger failed ${channel}/${event}:`, err);
  }
}
