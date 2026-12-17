/// <reference types="vite/client" />
// Configurable, per-deployment limits. Baked in at build time (like API_BASE_URL in
// lib/api.ts), so the running app reflects whatever MAX_BOOKS_PER_SHELF the platform
// set for this deployment without a code change.
//
// AC-035: when the deployment sets nothing, the limit is 50.
// AC-036: when the deployment sets VITE_MAX_BOOKS_PER_SHELF to another number, that
// number is the limit the shelf is considered full at.
export const DEFAULT_MAX_BOOKS_PER_SHELF = 50;

function parseLimit(raw: string | undefined): number {
  if (raw === undefined || raw === "") return DEFAULT_MAX_BOOKS_PER_SHELF;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed <= 0) return DEFAULT_MAX_BOOKS_PER_SHELF;
  return parsed;
}

export const MAX_BOOKS_PER_SHELF: number = parseLimit(import.meta.env.VITE_MAX_BOOKS_PER_SHELF);
