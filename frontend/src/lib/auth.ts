// AC-008, AC-009: a signed-out visitor may only reach Sign In and Sign Up. Everything
// else redirects to Sign In, and no shelf or book data is fetched or shown until the
// session is confirmed. Session state is restored by calling GET /auth/me with whatever
// bearer (if any) is on hand; the generated client already attaches it.
import { api } from "@/api/client";
import { getSessionToken } from "@/lib/api";

export type SessionStatus = "checking" | "signed-in" | "signed-out";

// Routes reachable without a session (AC-009). Everything else is guarded.
export const PUBLIC_ROUTES = ["/sign-in", "/sign-up"];

export function isPublicRoute(pathname: string): boolean {
  return PUBLIC_ROUTES.includes(pathname);
}

/**
 * Resolves the current session by asking the backend, not by trusting local
 * storage alone: a stored token can be stale or revoked. With no token at all
 * there is nothing to restore, so no call is made and the visitor is signed
 * out (AC-008).
 */
export async function checkSession(): Promise<boolean> {
  if (!getSessionToken()) return false;
  try {
    const { data, error } = await api.GET("/auth/me");
    return !error && !!data;
  } catch {
    return false;
  }
}
