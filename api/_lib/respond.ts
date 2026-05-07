// Small helpers to keep API handlers consistent.

import type { VercelResponse } from '@vercel/node';

export function ok<T>(res: VercelResponse, data: T) {
  return res.status(200).json(data);
}

export function created<T>(res: VercelResponse, data: T) {
  return res.status(201).json(data);
}

export function noContent(res: VercelResponse) {
  return res.status(204).end();
}

export function badRequest(res: VercelResponse, message: string, details?: unknown) {
  return res.status(400).json({ error: message, details });
}

export function unauthorized(res: VercelResponse) {
  return res.status(401).json({ error: 'Unauthorized' });
}

export function forbidden(res: VercelResponse, message = 'Forbidden') {
  return res.status(403).json({ error: message });
}

export function notFound(res: VercelResponse, message = 'Not found') {
  return res.status(404).json({ error: message });
}

export function conflict(res: VercelResponse, message: string) {
  return res.status(409).json({ error: message });
}

export function serverError(res: VercelResponse, err: unknown) {
  // Log full error so it shows up in Vercel logs for debugging
  console.error('=== Server error ===');
  console.error(err);
  if (err instanceof Error) {
    console.error('Message:', err.message);
    console.error('Stack:', err.stack);
  }
  const msg = err instanceof Error ? err.message : 'Internal server error';
  return res.status(500).json({ error: msg, stack: err instanceof Error ? err.stack : undefined });
}

export function methodNotAllowed(res: VercelResponse, allowed: string[]) {
  res.setHeader('Allow', allowed.join(', '));
  return res.status(405).json({ error: 'Method not allowed' });
}
