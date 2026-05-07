// Re-export the DB client for use in API routes.
// Centralized here so api/* files don't have to reach into ../db.

export { db } from '../../db';
export * from '../../db/schema';
