import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import Screen from "./Shelves";
import { api } from "@/api/client";
import { getSessionToken, setSessionToken } from "@/lib/api";

vi.mock("@/api/client", () => ({
  api: { POST: vi.fn() },
}));

const navigateMock = vi.fn();
vi.mock("@/lib/navigate", () => ({
  useNavigate: () => navigateMock,
}));

function renderScreen() {
  return render(
    <MemoryRouter>
      <Screen />
    </MemoryRouter>,
  );
}

describe("Shelves screen - sign out", () => {
  beforeEach(() => {
    vi.mocked(api.POST).mockReset();
    navigateMock.mockReset();
    setSessionToken(crypto.randomUUID());
  });

  it("[AC-006] ends the session and returns to the sign-in page", async () => {
    vi.mocked(api.POST).mockResolvedValue({
      data: {},
      error: undefined,
      response: new Response(),
    } as never);

    renderScreen();
    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));

    await waitFor(() => {
      expect(api.POST).toHaveBeenCalledWith("/auth/signout");
    });
    await waitFor(() => {
      expect(getSessionToken()).toBeNull();
    });
    expect(navigateMock).toHaveBeenCalledWith("sign-in");
  });

  it("[AC-006] still clears the local session and returns to sign-in when the call fails", async () => {
    vi.mocked(api.POST).mockRejectedValue(new Error("network down"));

    renderScreen();
    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));

    await waitFor(() => {
      expect(getSessionToken()).toBeNull();
    });
    expect(navigateMock).toHaveBeenCalledWith("sign-in");
  });
});
