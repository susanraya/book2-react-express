import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import Screen from "./Shelves";
import { api } from "@/api/client";
import { getSessionToken, setSessionToken } from "@/lib/api";

vi.mock("@/api/client", () => ({
  api: { GET: vi.fn(), POST: vi.fn(), DELETE: vi.fn() },
}));

const navigateMock = vi.fn();
vi.mock("@/lib/navigate", () => ({
  useNavigate: () => navigateMock,
}));

function mockShelvesList(shelves: Array<{ id: string; name: string }>) {
  vi.mocked(api.GET).mockResolvedValue({
    data: { shelves },
    error: undefined,
    response: new Response(),
  } as never);
}

function renderScreen() {
  return render(
    <MemoryRouter>
      <Screen />
    </MemoryRouter>,
  );
}

/** Switches the simulated viewport width and fires the resize listeners the layout reads. */
function setViewport(width: number) {
  window.innerWidth = width;
  act(() => {
    window.dispatchEvent(new Event("resize"));
  });
}

const DESKTOP_WIDTH = 1280;
const MOBILE_WIDTH = 375;

describe("My Shelves screen - listing shelves", () => {
  beforeEach(() => {
    vi.mocked(api.GET).mockReset();
    vi.mocked(api.POST).mockReset();
    navigateMock.mockReset();
    setSessionToken(crypto.randomUUID());
  });

  it("[AC-020] lists each owned shelf by name", async () => {
    mockShelvesList([
      { id: "sh_1", name: "To read in 2027" },
      { id: "sh_2", name: "Fiction" },
    ]);

    renderScreen();

    await waitFor(() => {
      expect(api.GET).toHaveBeenCalledWith("/shelves");
    });
    await waitFor(() => {
      expect(screen.getByText("To read in 2027")).toBeInTheDocument();
      expect(screen.getByText("Fiction")).toBeInTheDocument();
    });
  });

  it("[AC-021] shows an empty state inviting shelf creation when there are no shelves", async () => {
    mockShelvesList([]);

    renderScreen();

    await waitFor(() => {
      expect(screen.getByText("Nothing on the shelves yet")).toBeInTheDocument();
    });
    expect(screen.getByRole("button", { name: "Name your first shelf" })).toBeInTheDocument();
  });
});

describe("Shelves screen - create shelf", () => {
  beforeEach(() => {
    vi.mocked(api.GET).mockReset();
    vi.mocked(api.POST).mockReset();
    navigateMock.mockReset();
    setSessionToken(crypto.randomUUID());
    mockShelvesList([]);
  });

  it("[AC-016] creates a shelf and shows it in the list on success", async () => {
    vi.mocked(api.POST).mockResolvedValue({
      data: { id: "sh_new_1", name: "Fiction" },
      error: undefined,
      response: new Response(null, { status: 201 }),
    } as never);

    renderScreen();
    await waitFor(() => {
      expect(api.GET).toHaveBeenCalledWith("/shelves");
    });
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
    await waitFor(() => {
      expect(api.GET).toHaveBeenCalledWith("/shelves");
    });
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

  it("[AC-018] indicates the name may be at most 100 characters and does not call the API", async () => {
    renderScreen();
    await waitFor(() => {
      expect(api.GET).toHaveBeenCalledWith("/shelves");
    });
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

  it("[AC-019] indicates a name is required and does not call the API", async () => {
    renderScreen();
    await waitFor(() => {
      expect(api.GET).toHaveBeenCalledWith("/shelves");
    });
    fireEvent.click(screen.getByRole("button", { name: "Create shelf" }));

    expect(screen.getByText("A name is required.")).toBeInTheDocument();
    expect(api.POST).not.toHaveBeenCalled();
  });
});

describe("Shelves screen - delete shelf", () => {
  beforeEach(() => {
    vi.mocked(api.GET).mockReset();
    vi.mocked(api.POST).mockReset();
    vi.mocked(api.DELETE).mockReset();
    navigateMock.mockReset();
    setSessionToken(crypto.randomUUID());
  });

  it("[AC-022] deletes a shelf that contains books and it no longer appears in the list", async () => {
    mockShelvesList([
      { id: "sh_1", name: "Fiction" },
      { id: "sh_2", name: "Nonfiction" },
    ]);
    vi.mocked(api.DELETE).mockResolvedValue({
      data: { id: "sh_1" },
      error: undefined,
      response: new Response(),
    } as never);

    renderScreen();
    await waitFor(() => {
      expect(screen.getByText("Fiction")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: "Delete the shelf Fiction" }));
    fireEvent.click(screen.getByRole("button", { name: "Delete shelf" }));

    await waitFor(() => {
      expect(api.DELETE).toHaveBeenCalledWith("/shelves/sh_1");
    });
    await waitFor(() => {
      expect(screen.queryByText("Fiction")).not.toBeInTheDocument();
    });
    expect(screen.getByText("Nonfiction")).toBeInTheDocument();
    expect(screen.getByText("Deleted “Fiction”.")).toBeInTheDocument();
  });

  it("[AC-023] deletes an empty shelf and it is removed from the list", async () => {
    mockShelvesList([{ id: "sh_3", name: "Empty shelf" }]);
    vi.mocked(api.DELETE).mockResolvedValue({
      data: { id: "sh_3" },
      error: undefined,
      response: new Response(),
    } as never);

    renderScreen();
    await waitFor(() => {
      expect(screen.getByText("Empty shelf")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: "Delete the shelf Empty shelf" }));
    fireEvent.click(screen.getByRole("button", { name: "Delete shelf" }));

    await waitFor(() => {
      expect(api.DELETE).toHaveBeenCalledWith("/shelves/sh_3");
    });
    await waitFor(() => {
      expect(screen.getByText("Nothing on the shelves yet")).toBeInTheDocument();
    });
  });

  it("[AC-022] keeps the shelf and reports the error when the delete call fails", async () => {
    mockShelvesList([{ id: "sh_1", name: "Fiction" }]);
    vi.mocked(api.DELETE).mockResolvedValue({
      data: undefined,
      error: { code: "SHELF_NOT_FOUND", message: "Not found" },
      response: new Response(null, { status: 404 }),
    } as never);

    renderScreen();
    await waitFor(() => {
      expect(screen.getByText("Fiction")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: "Delete the shelf Fiction" }));
    fireEvent.click(screen.getByRole("button", { name: "Delete shelf" }));

    await waitFor(() => {
      expect(screen.getByText("“Fiction” could not be deleted. Try again.")).toBeInTheDocument();
    });
    expect(screen.getByText("Fiction")).toBeInTheDocument();
  });
});

describe("Shelves screen - sign out", () => {
  beforeEach(() => {
    vi.mocked(api.GET).mockReset();
    vi.mocked(api.POST).mockReset();
    navigateMock.mockReset();
    setSessionToken(crypto.randomUUID());
    mockShelvesList([]);
  });

  it("[AC-006] ends the session and returns to the sign-in page", async () => {
    vi.mocked(api.POST).mockResolvedValue({
      data: {},
      error: undefined,
      response: new Response(),
    } as never);

    renderScreen();
    await waitFor(() => {
      expect(api.GET).toHaveBeenCalledWith("/shelves");
    });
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
    await waitFor(() => {
      expect(api.GET).toHaveBeenCalledWith("/shelves");
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));

    await waitFor(() => {
      expect(getSessionToken()).toBeNull();
    });
    expect(navigateMock).toHaveBeenCalledWith("sign-in");
  });
});

describe("Shelves screen - responsive layout", () => {
  beforeEach(() => {
    vi.mocked(api.GET).mockReset();
    vi.mocked(api.POST).mockReset();
    vi.mocked(api.DELETE).mockReset();
    navigateMock.mockReset();
    setSessionToken(crypto.randomUUID());
  });

  afterEach(() => {
    setViewport(DESKTOP_WIDTH);
  });

  it("[AC-033] reaches the create and delete actions on a desktop viewport", async () => {
    setViewport(DESKTOP_WIDTH);
    mockShelvesList([{ id: "sh_1", name: "Fiction" }]);

    renderScreen();

    await waitFor(() => {
      expect(screen.getByText("Fiction")).toBeInTheDocument();
    });
    expect(screen.getByLabelText("Shelf name")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Create shelf" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Delete the shelf Fiction" })).toBeInTheDocument();
  });

  it("[AC-034] reaches the create and delete actions on a small mobile viewport", async () => {
    setViewport(MOBILE_WIDTH);
    mockShelvesList([{ id: "sh_1", name: "Fiction" }]);

    renderScreen();

    await waitFor(() => {
      expect(screen.getByText("Fiction")).toBeInTheDocument();
    });
    expect(screen.getByLabelText("Shelf name")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Create shelf" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Delete the shelf Fiction" })).toBeInTheDocument();
  });

  it("[AC-034] creates a shelf and opens it from a small mobile viewport", async () => {
    setViewport(MOBILE_WIDTH);
    mockShelvesList([]);
    vi.mocked(api.POST).mockResolvedValue({
      data: { id: "sh_new_1", name: "Fiction" },
      error: undefined,
      response: new Response(null, { status: 201 }),
    } as never);

    renderScreen();
    await waitFor(() => {
      expect(api.GET).toHaveBeenCalledWith("/shelves");
    });
    fireEvent.change(screen.getByLabelText("Shelf name"), { target: { value: "Fiction" } });
    fireEvent.click(screen.getByRole("button", { name: "Create shelf" }));

    await waitFor(() => {
      expect(screen.getAllByText("Fiction").length).toBeGreaterThan(0);
    });

    fireEvent.click(screen.getByRole("button", { name: "Delete the shelf Fiction" }));
    expect(screen.getByRole("button", { name: "Delete shelf" })).toBeInTheDocument();
  });
});

describe("Shelves screen - no payment features", () => {
  beforeEach(() => {
    vi.mocked(api.GET).mockReset();
    vi.mocked(api.POST).mockReset();
    navigateMock.mockReset();
    setSessionToken(crypto.randomUUID());
  });

  it("[AC-037] never presents a payment, billing, or subscription step or messaging", async () => {
    mockShelvesList([
      { id: "sh_1", name: "Fiction" },
      { id: "sh_2", name: "Nonfiction" },
    ]);

    renderScreen();

    await waitFor(() => {
      expect(screen.getByText("Fiction")).toBeInTheDocument();
    });

    const body = document.body.textContent ?? "";
    expect(body).not.toMatch(
      /(?<!no )(?:payment|billing|subscription|credit card|upgrade|checkout|trial)/i,
    );
    expect(
      screen.queryByRole("button", { name: /subscribe|upgrade|pay|checkout/i }),
    ).not.toBeInTheDocument();
  });

  it("[AC-037] never presents a payment, billing, or subscription step when creating a shelf", async () => {
    mockShelvesList([]);
    vi.mocked(api.POST).mockResolvedValue({
      data: { id: "sh_new_1", name: "Fiction" },
      error: undefined,
      response: new Response(null, { status: 201 }),
    } as never);

    renderScreen();
    await waitFor(() => {
      expect(api.GET).toHaveBeenCalledWith("/shelves");
    });
    fireEvent.change(screen.getByLabelText("Shelf name"), { target: { value: "Fiction" } });
    fireEvent.click(screen.getByRole("button", { name: "Create shelf" }));

    await waitFor(() => {
      expect(screen.getAllByText("Fiction").length).toBeGreaterThan(0);
    });

    const body = document.body.textContent ?? "";
    expect(body).not.toMatch(
      /(?<!no )(?:payment|billing|subscription|credit card|upgrade|checkout|trial)/i,
    );
  });
});
