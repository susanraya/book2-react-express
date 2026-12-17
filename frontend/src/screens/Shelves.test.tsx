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

describe("Shelves screen - create shelf", () => {
  beforeEach(() => {
    vi.mocked(api.POST).mockReset();
    navigateMock.mockReset();
    setSessionToken(crypto.randomUUID());
  });

  it("[AC-016] creates a shelf and shows it in the list on success", async () => {
    vi.mocked(api.POST).mockResolvedValue({
      data: { id: "sh_new_1", name: "Fiction" },
      error: undefined,
      response: new Response(null, { status: 201 }),
    } as never);

    renderScreen();
    fireEvent.change(screen.getByLabelText("Shelf name"), {
      target: { value: "Fiction" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create shelf" }));

    await waitFor(() => {
      expect(api.POST).toHaveBeenCalledWith("/shelves", { body: { name: "Fiction" } });
    });
    await waitFor(() => {
      expect(screen.getAllByText("Fiction").length).toBeGreaterThan(0);
    });
  });

  it("[AC-017] reports the name is taken and does not add the shelf", async () => {
    vi.mocked(api.POST).mockResolvedValue({
      data: undefined,
      error: { code: "SHELF_NAME_TAKEN", message: "Fiction is taken" },
      response: new Response(null, { status: 409 }),
    } as never);

    renderScreen();
    fireEvent.change(screen.getByLabelText("Shelf name"), {
      target: { value: "Fiction" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create shelf" }));

    await waitFor(() => {
      expect(
        screen.getByText("“Fiction” is taken. You already have a shelf with that name."),
      ).toBeInTheDocument();
    });
  });

  it("[AC-018] indicates the name may be at most 100 characters and does not call the API", () => {
    renderScreen();
    const longName = "a".repeat(101);
    fireEvent.change(screen.getByLabelText("Shelf name"), {
      target: { value: longName },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create shelf" }));

    expect(
      screen.getByText("Keep the name to 100 characters. This one is 101."),
    ).toBeInTheDocument();
    expect(api.POST).not.toHaveBeenCalled();
  });

  it("[AC-019] indicates a name is required and does not call the API", () => {
    renderScreen();
    fireEvent.click(screen.getByRole("button", { name: "Create shelf" }));

    expect(screen.getByText("A name is required.")).toBeInTheDocument();
    expect(api.POST).not.toHaveBeenCalled();
  });
});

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
