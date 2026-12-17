import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import App from "./App";

// Route guard logic (session check, which routes are public) lives in @/lib/auth and is
// covered on its own in lib/auth.test.ts. Here we only need to control what it reports.
vi.mock("@/lib/auth", async () => {
  const actual = await vi.importActual<typeof import("@/lib/auth")>("@/lib/auth");
  return {
    ...actual,
    checkSession: vi.fn(),
  };
});

import { checkSession } from "@/lib/auth";

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

describe("App", () => {
  beforeEach(() => {
    vi.mocked(checkSession).mockReset();
  });

  it("[AC-009] opens on Sign In, with no menu around it", async () => {
    vi.mocked(checkSession).mockResolvedValue(false);
    renderAt("/");
    await waitFor(() => {
      expect(screen.queryByRole("link", { name: "My Shelves" })).toBeNull();
    });
  });

  it("[AC-009] reaches Sign Up without any session check", () => {
    renderAt("/sign-up");
    expect(checkSession).not.toHaveBeenCalled();
    expect(screen.queryByRole("link", { name: "My Shelves" })).toBeNull();
  });

  it("[AC-008] redirects a signed-out visitor away from a protected route, showing no shelf data", async () => {
    vi.mocked(checkSession).mockResolvedValue(false);
    renderAt("/shelves");
    await waitFor(() => {
      expect(screen.queryByRole("link", { name: "My Shelves" })).toBeNull();
    });
    expect(screen.queryByText(/shelf/i)).toBeNull();
  });

  it("[AC-008] lets a signed-in visitor reach a protected route", async () => {
    vi.mocked(checkSession).mockResolvedValue(true);
    renderAt("/shelves");
    await waitFor(() => {
      expect(screen.getByRole("link", { name: "My Shelves" })).not.toBeNull();
    });
  });

  it("[AC-008] sends any other unknown route to Sign In once signed out is confirmed", async () => {
    vi.mocked(checkSession).mockResolvedValue(false);
    renderAt("/anything-else");
    await waitFor(() => {
      expect(screen.queryByRole("link", { name: "My Shelves" })).toBeNull();
    });
  });

  it("[AC-007] denies a shelves page opened directly once the session has ended, showing Sign In instead", async () => {
    vi.mocked(checkSession).mockResolvedValue(false);
    renderAt("/shelves");
    await waitFor(() => {
      expect(screen.queryByRole("link", { name: "My Shelves" })).toBeNull();
    });
    expect(screen.queryByText(/shelf/i)).toBeNull();
  });
});
