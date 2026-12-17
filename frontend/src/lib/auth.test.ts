import { describe, expect, it, vi, beforeEach } from "vitest";

import { checkSession, isPublicRoute, PUBLIC_ROUTES } from "@/lib/auth";
import * as apiClient from "@/api/client";
import * as sessionLib from "@/lib/api";

describe("isPublicRoute", () => {
  it("[AC-009] treats sign-in and sign-up as the only public routes", () => {
    expect(PUBLIC_ROUTES).toEqual(["/sign-in", "/sign-up"]);
    expect(isPublicRoute("/sign-in")).toBe(true);
    expect(isPublicRoute("/sign-up")).toBe(true);
  });

  it("[AC-008] treats every other route as guarded", () => {
    expect(isPublicRoute("/shelves")).toBe(false);
    expect(isPublicRoute("/shelf-detail")).toBe(false);
    expect(isPublicRoute("/")).toBe(false);
  });
});

describe("checkSession", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("[AC-008] reports signed-out without calling the API when there is no token", async () => {
    vi.spyOn(sessionLib, "getSessionToken").mockReturnValue(null);
    const getSpy = vi.spyOn(apiClient.api, "GET");

    const result = await checkSession();

    expect(result).toBe(false);
    expect(getSpy).not.toHaveBeenCalled();
  });

  it("[AC-008] reports signed-in when /auth/me confirms the token", async () => {
    vi.spyOn(sessionLib, "getSessionToken").mockReturnValue(crypto.randomUUID());
    vi.spyOn(apiClient.api, "GET").mockResolvedValue({
      data: { id: "1", email: "susan.raya@quorq.ai" },
      error: undefined,
      response: new Response(),
    } as never);

    const result = await checkSession();

    expect(result).toBe(true);
  });

  it("[AC-008] reports signed-out when /auth/me returns an error", async () => {
    vi.spyOn(sessionLib, "getSessionToken").mockReturnValue(crypto.randomUUID());
    vi.spyOn(apiClient.api, "GET").mockResolvedValue({
      data: undefined,
      error: { message: "unauthorized" },
      response: new Response(),
    } as never);

    const result = await checkSession();

    expect(result).toBe(false);
  });

  it("[AC-008] reports signed-out when the call itself throws", async () => {
    vi.spyOn(sessionLib, "getSessionToken").mockReturnValue(crypto.randomUUID());
    vi.spyOn(apiClient.api, "GET").mockRejectedValue(new Error("network down"));

    const result = await checkSession();

    expect(result).toBe(false);
  });
});
